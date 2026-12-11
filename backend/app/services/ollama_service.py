"""Compatibility shim forwarding legacy Ollama imports to Gemini."""

from app.services.gemini_service import (
    CHAT_MODEL,
    EMBED_MODEL,
    check_gemini_status,
    generate_answer,
    generate_embedding,
)

__all__ = [
    "CHAT_MODEL",
    "EMBED_MODEL",
    "check_gemini_status",
    "generate_answer",
    "generate_embedding",
]
