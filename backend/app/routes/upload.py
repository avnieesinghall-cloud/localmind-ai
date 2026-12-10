
import uuid
from pathlib import Path

from fastapi import (
    APIRouter,
    UploadFile,
    File,
    HTTPException
)
from fastapi.responses import FileResponse

from app.services.document_processor import (
    SUPPORTED_EXTENSIONS,
    process_document
)

from app.services.ollama_service import generate_embedding

from app.services.chroma_service import add_document_chunks


router = APIRouter(
    prefix="/api/documents",
    tags=["Documents"]
)


# --------------------------------------------------
# UPLOAD STORAGE CONFIGURATION
# --------------------------------------------------

BASE_DIR = Path(__file__).resolve().parents[2]

UPLOAD_DIR = BASE_DIR / "storage" / "uploads"

UPLOAD_DIR.mkdir(
    parents=True,
    exist_ok=True
)

# Maximum upload size: 20 MB
MAX_FILE_SIZE = 20 * 1024 * 1024


# --------------------------------------------------
# HELPER: FIND DOCUMENT USING DOCUMENT ID
# --------------------------------------------------

def find_uploaded_document(document_id: str):

    # Validate UUID to prevent path manipulation
    try:
        validated_id = str(uuid.UUID(document_id))
    except (ValueError, TypeError, AttributeError):
        raise HTTPException(
            status_code=400,
            detail="Invalid document ID."
        )

    # Find the original file belonging to this document
    matching_files = list(
        UPLOAD_DIR.glob(f"{validated_id}_*")
    )

    if not matching_files:
        raise HTTPException(
            status_code=404,
            detail="Document not found."
        )

    file_path = matching_files[0].resolve()

    # Ensure the resolved path remains inside UPLOAD_DIR
    try:
        file_path.relative_to(UPLOAD_DIR.resolve())
    except ValueError:
        raise HTTPException(
            status_code=403,
            detail="Access to this file is not allowed."
        )

    if not file_path.is_file():
        raise HTTPException(
            status_code=404,
            detail="Document file not found."
        )

    return file_path


# --------------------------------------------------
# 1. UPLOAD AND INDEX DOCUMENT
# --------------------------------------------------

@router.post("/upload")
async def upload_document(file: UploadFile = File(...)):

    filename = Path(file.filename or "").name
    extension = Path(filename).suffix.lower()

    # Validate filename and extension
    if not filename or extension not in SUPPORTED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Unsupported file format."
        )

    document_id = str(uuid.uuid4())

    saved_path = UPLOAD_DIR / f"{document_id}_{filename}"

    try:

        # Read uploaded file
        content = await file.read()

        if not content:
            raise HTTPException(
                status_code=400,
                detail="Uploaded file is empty."
            )

        # Validate file size
        if len(content) > MAX_FILE_SIZE:
            raise HTTPException(
                status_code=413,
                detail="File exceeds the 20 MB upload limit."
            )

        # Save original document
        saved_path.write_bytes(content)

        # Extract text and divide into chunks
        chunks = process_document(str(saved_path))

        if not chunks:
            raise HTTPException(
                status_code=400,
                detail="No readable text found in this document."
            )

        # Generate local embeddings
        embeddings = [
            generate_embedding(chunk["text"])
            for chunk in chunks
        ]

        # Preserve PDF page numbers
        pages = [
            chunk.get("page")
            for chunk in chunks
        ]

        # Store chunks and metadata in ChromaDB
        stored_count = add_document_chunks(
            document_id=document_id,
            chunks=[
                chunk["text"]
                for chunk in chunks
            ],
            embeddings=embeddings,
            filename=filename,
            pages=pages
        )

        return {
            "success": True,
            "message": "Document uploaded and indexed successfully!",
            "document_id": document_id,
            "filename": filename,
            "file_type": extension,
            "total_chunks": stored_count,
            "status": "indexed"
        }

    except HTTPException:

        if saved_path.exists():
            saved_path.unlink()

        raise

    except Exception as error:

        if saved_path.exists():
            saved_path.unlink()

        raise HTTPException(
            status_code=500,
            detail=f"Document processing failed: {str(error)}"
        )

    finally:
        await file.close()


# --------------------------------------------------
# 2. PREVIEW ORIGINAL PDF
# --------------------------------------------------

@router.get("/{document_id}/preview")
async def preview_document(document_id: str):

    file_path = find_uploaded_document(document_id)

    # Only PDF files are supported by this preview endpoint
    if file_path.suffix.lower() != ".pdf":
        raise HTTPException(
            status_code=415,
            detail="Preview is currently available only for PDF files."
        )

    return FileResponse(
        path=str(file_path),
        media_type="application/pdf",
        filename=file_path.name,
        content_disposition_type="inline"
    )


# --------------------------------------------------
# 3. DOWNLOAD ORIGINAL DOCUMENT
# --------------------------------------------------

@router.get("/{document_id}/download")
async def download_document(document_id: str):

    file_path = find_uploaded_document(document_id)

    return FileResponse(
        path=str(file_path),
        filename=file_path.name,
        media_type="application/octet-stream",
        content_disposition_type="attachment"
    )
