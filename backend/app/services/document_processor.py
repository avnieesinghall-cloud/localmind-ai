
from pathlib import Path
import pymupdf
from docx import Document


SUPPORTED_EXTENSIONS = {
    ".pdf", ".docx", ".txt", ".md",
    ".py", ".js", ".jsx", ".ts", ".tsx",
    ".html", ".css", ".java", ".cpp",
    ".c", ".h", ".json", ".xml", ".sql",
    ".ipynb", ".yml", ".yaml", ".sh",
    ".ps1", ".bat", ".csv"
}


def extract_pdf(file_path: Path):
    """Extract text from a PDF, retaining page numbers."""

    pages = []

    with pymupdf.open(file_path) as pdf:
        for page_number, page in enumerate(pdf, start=1):
            text = page.get_text("text")

            if text.strip():
                pages.append({
                    "text": text,
                    "page": page_number
                })

    return pages


def extract_docx(file_path: Path):
    """Extract paragraphs and tables from Word documents."""

    document = Document(file_path)
    content = []

    for paragraph in document.paragraphs:
        if paragraph.text.strip():
            content.append(paragraph.text)

    for table in document.tables:
        for row in table.rows:
            content.append(
                " | ".join(cell.text.strip() for cell in row.cells)
            )

    text = "\n".join(content)

    return [{"text": text, "page": None}] if text.strip() else []


def extract_text_file(file_path: Path):
    """Read text-based and code files."""

    for encoding in ("utf-8", "utf-8-sig", "cp1252"):
        try:
            text = file_path.read_text(encoding=encoding)
            break
        except UnicodeDecodeError:
            continue
    else:
        raise ValueError("Could not decode this file as text.")

    return [{"text": text, "page": None}] if text.strip() else []


def extract_document(file_path: str):
    """Extract content according to file extension."""

    path = Path(file_path)
    extension = path.suffix.lower()

    if extension not in SUPPORTED_EXTENSIONS:
        raise ValueError(
            f"Unsupported file type: {extension}"
        )

    if extension == ".pdf":
        return extract_pdf(path)

    if extension == ".docx":
        return extract_docx(path)

    return extract_text_file(path)


def chunk_text(text: str, chunk_size=1000, overlap=200):
    """Split text into overlapping chunks."""

    if chunk_size <= 0 or overlap < 0 or overlap >= chunk_size:
        raise ValueError("Invalid chunk size or overlap.")

    text = text.strip()

    if not text:
        return []

    chunks = []
    start = 0

    while start < len(text):
        end = min(start + chunk_size, len(text))

        # Avoid cutting words in half where possible.
        if end < len(text):
            boundary = text.rfind(" ", start, end)

            if boundary > start:
                end = boundary

        chunk = text[start:end].strip()

        if chunk:
            chunks.append(chunk)

        if end >= len(text):
            break

        start = max(0, end - overlap)

    return chunks


def process_document(file_path: str):
    """Extract and chunk a document while retaining source pages."""

    extracted_pages = extract_document(file_path)
    processed_chunks = []

    for page_data in extracted_pages:
        chunks = chunk_text(page_data["text"])

        for chunk in chunks:
            processed_chunks.append({
                "text": chunk,
                "page": page_data["page"]
            })

    return processed_chunks
