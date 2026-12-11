import os
from pathlib import Path

import requests
from dotenv import load_dotenv


BASE_DIR = Path(__file__).resolve().parents[2]
load_dotenv(BASE_DIR / ".env")

GEMINI_API_BASE = "https://generativelanguage.googleapis.com/v1beta"
CHAT_MODEL = os.getenv("GEMINI_CHAT_MODEL", "gemini-2.5-flash").strip() or "gemini-2.5-flash"
EMBED_MODEL = os.getenv("GEMINI_EMBED_MODEL", "gemini-embedding-001").strip() or "gemini-embedding-001"
EMBED_DIMENSIONS = 768


def get_gemini_api_key() -> str:
    """Return the configured Gemini API key from environment or backend/.env."""
    load_dotenv(BASE_DIR / ".env", override=False)
    api_key = (
        os.getenv("GEMINI_API_KEY")
        or os.getenv("GOOGLE_API_KEY")
        or ""
    ).strip().strip('"').strip("'")

    if not api_key or api_key == "your_gemini_api_key_here":
        raise RuntimeError(
            "GEMINI_API_KEY is not configured. Add it to backend/.env."
        )

    return api_key


def _format_gemini_error(response: requests.Response) -> str:
    """Extract a readable error message from a Gemini API error response."""
    try:
        payload = response.json()
        error = payload.get("error") or {}
        message = error.get("message") or response.text
        status = error.get("status")
        if status:
            return f"Gemini API error ({response.status_code} {status}): {message}"
        return f"Gemini API error ({response.status_code}): {message}"
    except ValueError:
        return f"Gemini API error ({response.status_code}): {response.text}"


def _headers(api_key: str) -> dict[str, str]:
    return {
        "Content-Type": "application/json",
        "x-goog-api-key": api_key,
    }


def generate_embedding(text: str) -> list[float]:
    """Generate a 768-dimensional embedding vector using the Gemini API."""
    api_key = get_gemini_api_key()
    model_name = EMBED_MODEL.removeprefix("models/")

    payload: dict = {
        "model": f"models/{model_name}",
        "content": {
            "parts": [{"text": text}],
        },
    }

    if model_name.startswith("gemini-embedding"):
        payload["outputDimensionality"] = EMBED_DIMENSIONS

    response = requests.post(
        f"{GEMINI_API_BASE}/models/{model_name}:embedContent",
        headers=_headers(api_key),
        json=payload,
        timeout=120,
    )

    if not response.ok:
        raise RuntimeError(_format_gemini_error(response))

    data = response.json()
    values = (data.get("embedding") or {}).get("values")
    if not values:
        raise RuntimeError("Gemini API returned an empty embedding.")

    return values


def generate_answer(prompt: str) -> str:
    """Generate a response from Gemini for the given prompt."""
    api_key = get_gemini_api_key()
    model_name = CHAT_MODEL.removeprefix("models/")

    response = requests.post(
        f"{GEMINI_API_BASE}/models/{model_name}:generateContent",
        headers=_headers(api_key),
        json={
            "contents": [
                {
                    "role": "user",
                    "parts": [{"text": prompt}],
                }
            ],
            "generationConfig": {
                "temperature": 0.2,
                "maxOutputTokens": 1024,
            },
        },
        timeout=180,
    )

    if not response.ok:
        raise RuntimeError(_format_gemini_error(response))

    data = response.json()
    candidates = data.get("candidates") or []
    if not candidates:
        raise RuntimeError("Gemini API returned no response candidates.")

    parts = (candidates[0].get("content") or {}).get("parts") or []
    answer = "\n".join(
        part.get("text", "")
        for part in parts
        if isinstance(part, dict) and part.get("text")
    ).strip()

    if not answer:
        raise RuntimeError("Gemini API returned an empty response.")

    return answer


def check_gemini_status() -> tuple[str, list[str], str | None]:
    """Check whether the Gemini API is reachable and the API key is accepted."""
    try:
        api_key = get_gemini_api_key()
    except RuntimeError as error:
        return "disconnected", [], str(error)

    try:
        response = requests.get(
            f"{GEMINI_API_BASE}/models",
            headers={"x-goog-api-key": api_key},
            params={"pageSize": 20},
            timeout=5,
        )

        if not response.ok:
            return "disconnected", [], _format_gemini_error(response)

        models = response.json().get("models", [])
        model_names = [
            model["name"].removeprefix("models/")
            for model in models
            if model.get("name")
        ]
        if not model_names:
            model_names = [CHAT_MODEL, EMBED_MODEL]

        return "connected", model_names, None
    except requests.RequestException as error:
        return "disconnected", [], str(error)
