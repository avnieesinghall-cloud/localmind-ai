# 🧠 LocalMind AI

### Your Private, Local-First AI Knowledge Workspace

LocalMind AI is a local-first AI-powered knowledge management system that allows users to upload documents, search their content using semantic search, and interact with their personal knowledge base through Retrieval-Augmented Generation (RAG).

Built with **React, FastAPI, Ollama, and ChromaDB**, LocalMind AI brings document intelligence and conversational AI into one workspace, with a focus on keeping processing on your own machine.

---

## ✨ Features

- **Document Upload:** Upload supported documents and source files to build your personal knowledge base.
- **Semantic Search:** Find relevant information based on meaning rather than exact keyword matches.
- **RAG-Powered AI Chat:** Ask questions about your uploaded documents and receive context-based answers.
- **Source Citations:** View supporting document evidence alongside AI-generated responses.
- **Saved Conversations:** Create, revisit, rename, and delete previous conversations.
- **Vector Database:** Store and retrieve document embeddings using ChromaDB.
- **Local AI Processing:** Use Ollama to run language and embedding models locally.
- **Modern Dashboard:** Monitor system status, indexed chunks, and AI model availability.

## 🛠️ Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, Tailwind CSS |
| UI & Animations | Lucide React, Motion |
| Backend | Python, FastAPI |
| AI / LLM | Ollama, Qwen 2.5 |
| Embeddings | nomic-embed-text |
| Vector Database | ChromaDB |
| Database | SQLite |
| API Communication | Axios |
| Document Processing | PyMuPDF, python-docx |

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[User] --> B[React Frontend]
    B --> C[FastAPI Backend]

    C --> D[Document Processor]
    D --> E[Text Chunking]
    E --> F[Ollama Embedding Model]
    F --> G[ChromaDB]

    B --> H[AI Chat]
    H --> C
    C --> I[Query Embedding]
    I --> G
    G --> J[Relevant Document Context]
    J --> K[Ollama LLM]
    K --> L[Generated Answer + Sources]
    L --> B

    C --> M[SQLite Conversation History]
```

## 📂 Project Structure

```text
localmind-ai/
│
├── backend/
│   ├── app/
│   │   ├── routes/
│   │   │   ├── chat.py
│   │   │   ├── upload.py
│   │   │   └── conversations.py
│   │   │
│   │   ├── services/
│   │   │   ├── chroma_service.py
│   │   │   ├── document_processor.py
│   │   │   ├── ollama_service.py
│   │   │   ├── summary_service.py
│   │   │   └── system_service.py
│   │   │
│   │   └── main.py
│   │
│   └── storage/
│
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── pages/
│       │   ├── Dashboard.jsx
│       │   ├── KnowledgeBase.jsx
│       │   ├── Chat.jsx
│       │   └── Settings.jsx
│       │
│       ├── services/
│       │   └── api.js
│       │
│       ├── App.jsx
│       └── main.jsx
│
├── .gitignore
└── README.md
```

## ⚙️ Getting Started

Follow these instructions to run LocalMind AI locally.

### 1. Prerequisites

Install the following:

- [Python 3.12+](https://www.python.org/downloads/)
- [Node.js](https://nodejs.org/)
- [Ollama](https://ollama.com/)
- [Git](https://git-scm.com/)

### 2. Clone the Repository

```bash
git clone https://github.com/avnieesinghall-cloud/localmind-ai.git

cd localmind-ai
```

### 3. Set Up Ollama

Download and install Ollama, then pull the required models:

```bash
ollama pull qwen2.5:0.5b

ollama pull nomic-embed-text
```

Make sure the Ollama service is running.

### 4. Set Up the Backend

Open a terminal:

```powershell
cd backend

python -m venv venv

.\venv\Scripts\Activate.ps1
```

Install backend dependencies:

```powershell
python -m pip install fastapi "uvicorn[standard]" python-multipart chromadb pymupdf python-docx python-dotenv requests
```

Start the FastAPI server:

```powershell
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Backend API:

`http://127.0.0.1:8000`

Interactive API documentation:

`http://127.0.0.1:8000/docs`

### 5. Set Up the Frontend

Open a second terminal:

```powershell
cd frontend

npm install

npm run dev
```

Open the application:

`http://localhost:5173`

**Keep the backend, frontend, and Ollama services running while using the application.**

## 🔄 How It Works

1. **Upload:** The user uploads documents through the React interface.
2. **Processing:** FastAPI processes the documents and extracts their text.
3. **Chunking:** Extracted text is divided into smaller passages.
4. **Embedding:** Ollama generates vector embeddings for the passages.
5. **Storage:** ChromaDB stores the embeddings and associated document metadata.
6. **Retrieval:** When a user asks a question, the system searches for relevant document passages.
7. **Generation:** Retrieved evidence is passed to the language model to generate a context-based answer.
8. **Citations:** Relevant source information is returned with the response.

## 🔐 Privacy-First Approach

LocalMind AI is designed around local-first AI processing.

- Language model inference runs through Ollama.
- Document embeddings are generated locally.
- ChromaDB stores the local vector index.
- SQLite stores conversation history.

The current application is designed for local use. External services or future deployment configurations may have different privacy characteristics.

## 🗺️ Roadmap

Potential future improvements:

- [ ] Advanced document organization and collections
- [ ] Improved retrieval ranking and filtering
- [ ] Multi-document summarization
- [ ] Streaming AI responses
- [ ] Enhanced document preview experience
- [ ] User authentication and workspace management
- [ ] More configurable local AI models
- [ ] Automated testing and deployment

## 📸 Screenshots

Screenshots of the application will be added here.

| Dashboard | Knowledge Base |
|---|---|
| Coming soon | Coming soon |

| AI Assistant | Settings |
|---|---|
| Coming soon | Coming soon |

## 👩‍💻 Author

**Avni Singhal**

B.Tech Computer Science & Engineering | Full Stack Developer

- GitHub: [@avnieesinghall-cloud](https://github.com/avnieesinghall-cloud)
- LinkedIn: [Avni Singhal](https://www.linkedin.com/in/avni-singhal-836b85381/)

---

## ⭐ Support

If you find this project interesting, consider giving it a star on GitHub!

**LocalMind AI — Your knowledge. Your workspace. Your control.**
