
import requests

from app.services.chroma_service import collection

OLLAMA_URL = "http://localhost:11434"


def get_system_status():
    # Check Ollama
    try:
        response = requests.get(
            f"{OLLAMA_URL}/api/tags",
            timeout=5
        )
        response.raise_for_status()

        models = response.json().get("models", [])

        ollama_status = "connected"
        model_names = [model["name"] for model in models]

    except requests.RequestException:
        ollama_status = "disconnected"
        model_names = []

    # Check ChromaDB
    try:
        document_chunks = collection.count()
        chroma_status = "connected"

    except Exception:
        document_chunks = 0
        chroma_status = "disconnected"

    return {
        "backend": "connected",
        "ollama": ollama_status,
        "ollama_models": model_names,
        "chroma": chroma_status,
        "indexed_chunks": document_chunks
    }
