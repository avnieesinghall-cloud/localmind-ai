
import requests

OLLAMA_URL = "http://localhost:11434"

# Lightweight local model for answer generation
CHAT_MODEL = "qwen2.5:0.5b"

# Dedicated embedding model
EMBED_MODEL = "nomic-embed-text"


def generate_embedding(text: str):
    response = requests.post(
        f"{OLLAMA_URL}/api/embed",
        json={
            "model": EMBED_MODEL,
            "input": text
        },
        timeout=120
    )

    response.raise_for_status()

    return response.json()["embeddings"][0]


def generate_answer(prompt: str):
    response = requests.post(
        f"{OLLAMA_URL}/api/generate",
        json={
            "model": CHAT_MODEL,
            "prompt": prompt,
            "stream": False,
            "options": {
                "temperature": 0.2,
                "num_ctx": 4096,
                "num_predict": 400
            }
        },
        timeout=180
    )

    response.raise_for_status()

    result = response.json()

    answer = result.get("response", "").strip()

    if not answer:
        raise RuntimeError("The AI model returned an empty response.")

    return answer
