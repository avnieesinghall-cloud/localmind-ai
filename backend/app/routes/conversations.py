
import sqlite3
from pathlib import Path
from datetime import datetime, timezone
from uuid import uuid4

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field


router = APIRouter(
    prefix="/api/conversations",
    tags=["Conversations"]
)


# SQLite database location
BASE_DIR = Path(__file__).resolve().parents[2]
DATABASE_DIR = BASE_DIR / "storage"
DATABASE_DIR.mkdir(parents=True, exist_ok=True)

DATABASE_PATH = DATABASE_DIR / "conversations.db"


def get_connection():
    connection = sqlite3.connect(DATABASE_PATH, timeout=10)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    return connection


def initialize_database():
    with get_connection() as connection:
        connection.execute("""
            CREATE TABLE IF NOT EXISTS conversations (
                id TEXT PRIMARY KEY,
                title TEXT NOT NULL DEFAULT 'New conversation',
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )
        """)

        connection.execute("""
            CREATE TABLE IF NOT EXISTS messages (
                id TEXT PRIMARY KEY,
                conversation_id TEXT NOT NULL,
                role TEXT NOT NULL,
                content TEXT NOT NULL,
                sources TEXT NOT NULL DEFAULT '[]',
                created_at TEXT NOT NULL,
                FOREIGN KEY (conversation_id)
                    REFERENCES conversations(id)
                    ON DELETE CASCADE
            )
        """)

        connection.execute("""
            CREATE INDEX IF NOT EXISTS idx_messages_conversation
            ON messages(conversation_id, created_at)
        """)


initialize_database()


def current_time():
    return datetime.now(timezone.utc).isoformat()


# Request models
class CreateConversationRequest(BaseModel):
    title: str = Field(
        default="New conversation",
        min_length=1,
        max_length=150
    )


class RenameConversationRequest(BaseModel):
    title: str = Field(
        min_length=1,
        max_length=150
    )


class SaveMessageRequest(BaseModel):
    role: str = Field(pattern="^(user|assistant)$")
    content: str = Field(min_length=1, max_length=20000)
    sources: list[dict] = Field(default_factory=list)


# Create a new conversation
@router.post("/")
def create_conversation(request: CreateConversationRequest):
    conversation_id = str(uuid4())
    timestamp = current_time()

    with get_connection() as connection:
        connection.execute(
            """
            INSERT INTO conversations
            (id, title, created_at, updated_at)
            VALUES (?, ?, ?, ?)
            """,
            (
                conversation_id,
                request.title.strip() or "New conversation",
                timestamp,
                timestamp
            )
        )

    return {
        "success": True,
        "conversation": {
            "id": conversation_id,
            "title": request.title.strip() or "New conversation",
            "created_at": timestamp,
            "updated_at": timestamp
        }
    }


# Get all conversations
@router.get("/")
def get_conversations():
    with get_connection() as connection:
        rows = connection.execute(
            """
            SELECT
                c.id,
                c.title,
                c.created_at,
                c.updated_at,
                COUNT(m.id) AS message_count
            FROM conversations c
            LEFT JOIN messages m
                ON c.id = m.conversation_id
            GROUP BY c.id
            ORDER BY c.updated_at DESC
            """
        ).fetchall()

    return {
        "success": True,
        "conversations": [dict(row) for row in rows]
    }


# Get one conversation with its messages
@router.get("/{conversation_id}")
def get_conversation(conversation_id: str):
    with get_connection() as connection:
        conversation = connection.execute(
            """
            SELECT * FROM conversations WHERE id = ?
            """,
            (conversation_id,)
        ).fetchone()

        if not conversation:
            raise HTTPException(
                status_code=404,
                detail="Conversation not found."
            )

        messages = connection.execute(
            """
            SELECT id, role, content, sources, created_at
            FROM messages
            WHERE conversation_id = ?
            ORDER BY created_at ASC, rowid ASC
            """,
            (conversation_id,)
        ).fetchall()

    import json

    message_list = []

    for message in messages:
        item = dict(message)

        try:
            item["sources"] = json.loads(item["sources"])
        except (TypeError, json.JSONDecodeError):
            item["sources"] = []

        message_list.append(item)

    return {
        "success": True,
        "conversation": dict(conversation),
        "messages": message_list
    }


# Save a message
@router.post("/{conversation_id}/messages")
def save_message(
    conversation_id: str,
    request: SaveMessageRequest
):
    message_id = str(uuid4())
    timestamp = current_time()

    import json

    with get_connection() as connection:
        conversation = connection.execute(
            """
            SELECT id FROM conversations WHERE id = ?
            """,
            (conversation_id,)
        ).fetchone()

        if not conversation:
            raise HTTPException(
                status_code=404,
                detail="Conversation not found."
            )

        connection.execute(
            """
            INSERT INTO messages
            (id, conversation_id, role, content, sources, created_at)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (
                message_id,
                conversation_id,
                request.role,
                request.content,
                json.dumps(request.sources),
                timestamp
            )
        )

        connection.execute(
            """
            UPDATE conversations
            SET updated_at = ?
            WHERE id = ?
            """,
            (timestamp, conversation_id)
        )

    return {
        "success": True,
        "message": {
            "id": message_id,
            "conversation_id": conversation_id,
            "role": request.role,
            "content": request.content,
            "sources": request.sources,
            "created_at": timestamp
        }
    }


# Rename a conversation
@router.patch("/{conversation_id}")
def rename_conversation(
    conversation_id: str,
    request: RenameConversationRequest
):
    title = request.title.strip()

    if not title:
        raise HTTPException(
            status_code=400,
            detail="Conversation title cannot be empty."
        )

    timestamp = current_time()

    with get_connection() as connection:
        result = connection.execute(
            """
            UPDATE conversations
            SET title = ?, updated_at = ?
            WHERE id = ?
            """,
            (title, timestamp, conversation_id)
        )

        if result.rowcount == 0:
            raise HTTPException(
                status_code=404,
                detail="Conversation not found."
            )

    return {
        "success": True,
        "message": "Conversation renamed successfully.",
        "id": conversation_id,
        "title": title
    }


# Delete a conversation and its messages
@router.delete("/{conversation_id}")
def delete_conversation(conversation_id: str):
    with get_connection() as connection:
        result = connection.execute(
            """
            DELETE FROM conversations WHERE id = ?
            """,
            (conversation_id,)
        )

        if result.rowcount == 0:
            raise HTTPException(
                status_code=404,
                detail="Conversation not found."
            )

    return {
        "success": True,
        "message": "Conversation deleted successfully.",
        "id": conversation_id
    }
