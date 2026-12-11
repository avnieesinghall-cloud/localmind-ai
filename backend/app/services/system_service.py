from app.services.chroma_service import collection
from app.services.gemini_service import check_gemini_status


def get_system_status():
    gemini_status, model_names, gemini_error = check_gemini_status()

    # Check ChromaDB
    try:
        document_chunks = collection.count()
        chroma_status = "connected"
    except Exception:
        document_chunks = 0
        chroma_status = "disconnected"

    return {
        "backend": "connected",
        "ai_provider": "gemini",
        "gemini": gemini_status,
        "gemini_models": model_names,
        "gemini_error": gemini_error,
        "ollama": gemini_status,
        "ollama_models": model_names,
        "chroma": chroma_status,
        "indexed_chunks": document_chunks,
    }
