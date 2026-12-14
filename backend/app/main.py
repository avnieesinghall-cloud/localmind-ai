
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes.upload import router as upload_router
from app.routes.chat import router as chat_router
from app.routes.conversations import router as conversations_router

from app.services.system_service import get_system_status


# Initialize FastAPI application
app = FastAPI(
    title="LocalMind AI API",
    description=(
        "Local-first AI Knowledge Base "
        "with document upload, RAG chat, citations "
        "and saved conversations."
    ),
    version="1.1.0"
)


# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://localmind-ai-frontend.onrender.com",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Register API routers
app.include_router(upload_router)
app.include_router(chat_router)
app.include_router(conversations_router)


# Root endpoint
@app.get("/")
def home():
    return {
        "message": "Welcome to LocalMind AI Backend!",
        "application": "LocalMind AI",
        "status": "running",
        "version": "1.1.0"
    }


# Health check endpoint
@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "application": "LocalMind AI",
        "backend": "FastAPI"
    }


# System status endpoint
@app.get("/api/system/status")
def system_status():
    return get_system_status()
