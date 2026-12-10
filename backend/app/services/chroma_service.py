
import re
import chromadb

from pathlib import Path


# --------------------------------------------------
# DATABASE CONFIGURATION
# --------------------------------------------------

BASE_DIR = Path(__file__).resolve().parents[2]

CHROMA_PATH = BASE_DIR / "storage" / "chroma"

client = chromadb.PersistentClient(
    path=str(CHROMA_PATH)
)

collection = client.get_or_create_collection(
    name="localmind_documents",
    metadata={"hnsw:space": "cosine"}
)


# --------------------------------------------------
# TEXT NORMALIZATION
# --------------------------------------------------

def normalize_text(text: str) -> str:
    """
    Normalize text for duplicate detection.
    """

    text = (text or "").lower()

    text = re.sub(r"\s+", " ", text)

    return text.strip()


# --------------------------------------------------
# ADD DOCUMENT CHUNKS
# --------------------------------------------------

def add_document_chunks(
    document_id: str,
    chunks: list[str],
    embeddings: list[list[float]],
    filename: str,
    pages: list[int | None] | None = None
):
    """
    Store document chunks, embeddings and metadata.
    """

    if len(chunks) != len(embeddings):
        raise ValueError(
            "The number of chunks must match the number of embeddings."
        )

    if pages is None:
        pages = [None] * len(chunks)

    if len(pages) != len(chunks):
        raise ValueError(
            "The number of page references must match the number of chunks."
        )

    ids = [
        f"{document_id}_{index}"
        for index in range(len(chunks))
    ]

    metadatas = []

    for index, page in enumerate(pages):

        metadata = {
            "document_id": str(document_id),
            "filename": str(filename),
            "chunk_index": index
        }

        # ChromaDB metadata cannot store None.
        if page is not None:
            metadata["page"] = int(page)

        metadatas.append(metadata)

    # Upsert prevents duplicate-ID errors when the same
    # document is indexed again using the same document ID.
    collection.upsert(
        ids=ids,
        documents=chunks,
        embeddings=embeddings,
        metadatas=metadatas
    )

    return len(chunks)


# --------------------------------------------------
# SEARCH DOCUMENTS
# --------------------------------------------------

def search_documents(
    query_embedding: list[float],
    results_count: int = 5,
    document_id: str | None = None,
    filename: str | None = None
):
    """
    Retrieve relevant document passages.

    Features:
    - Semantic similarity search
    - Optional document filtering
    - Duplicate passage removal
    - Stable retrieval ordering
    - Original ChromaDB distance preservation
    """

    total_chunks = collection.count()

    if total_chunks == 0:
        return []

    if not query_embedding:
        return []

    # Retrieve extra candidates so duplicate passages
    # do not unnecessarily reduce the final result count.
    candidate_count = min(
        max(results_count * 3, results_count),
        total_chunks
    )

    # Optional metadata filtering.
    filters = []

    if document_id:
        filters.append({
            "document_id": str(document_id)
        })

    if filename:
        filters.append({
            "filename": str(filename)
        })

    where = None

    if len(filters) == 1:
        where = filters[0]

    elif len(filters) > 1:
        where = {
            "$and": filters
        }

    query_arguments = {
        "query_embeddings": [query_embedding],
        "n_results": candidate_count,
        "include": [
            "documents",
            "metadatas",
            "distances"
        ]
    }

    if where:
        query_arguments["where"] = where

    results = collection.query(**query_arguments)

    documents = results.get("documents") or [[]]
    metadatas = results.get("metadatas") or [[]]
    distances = results.get("distances") or [[]]
    ids = results.get("ids") or [[]]

    if not documents or not documents[0]:
        return []

    matches = []

    seen = set()

    for index, document in enumerate(documents[0]):

        metadata = (
            metadatas[0][index]
            if metadatas and metadatas[0]
            else {}
        ) or {}

        distance = (
            distances[0][index]
            if distances and distances[0]
            else 1.0
        )

        chunk_id = (
            ids[0][index]
            if ids and ids[0]
            else None
        )

        # Build a stable duplicate key.
        normalized_text = normalize_text(document)

        duplicate_key = (
            str(metadata.get("document_id", "")),
            str(metadata.get("filename", "")),
            str(metadata.get("page", "")),
            normalized_text
        )

        # Skip duplicate passages.
        if duplicate_key in seen:
            continue

        seen.add(duplicate_key)

        matches.append({
            "id": chunk_id,
            "text": document,
            "metadata": metadata,
            "distance": float(distance)
        })

        if len(matches) >= results_count:
            break

    return matches


# --------------------------------------------------
# GET DOCUMENT CHUNKS
# --------------------------------------------------

def get_document_chunks(document_id: str):
    """
    Retrieve all chunks belonging to one document.
    """

    results = collection.get(
        where={
            "document_id": str(document_id)
        },
        include=[
            "documents",
            "metadatas"
        ]
    )

    documents = results.get("documents") or []
    metadatas = results.get("metadatas") or []
    ids = results.get("ids") or []

    chunks = []

    for index, document in enumerate(documents):

        metadata = (
            metadatas[index]
            if index < len(metadatas)
            else {}
        ) or {}

        chunks.append({
            "id": ids[index] if index < len(ids) else None,
            "text": document,
            "metadata": metadata
        })

    # Return chunks in their original document order.
    chunks.sort(
        key=lambda item: item["metadata"].get("chunk_index", 0)
    )

    return chunks


# --------------------------------------------------
# DATABASE STATISTICS
# --------------------------------------------------

def get_collection_stats():
    """
    Return basic ChromaDB collection information.
    """

    return {
        "collection_name": collection.name,
        "total_chunks": collection.count(),
        "storage_path": str(CHROMA_PATH)
    }
