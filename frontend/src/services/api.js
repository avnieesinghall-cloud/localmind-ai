
import axios from "axios";

// ==========================================
// LOCALMIND AI - API SERVICE
// ==========================================

// API CONFIGURATION
const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 300000,
  headers: {
    Accept: "application/json",
  },
});

// ==========================================
// CENTRALIZED ERROR HANDLER
// ==========================================

const handleApiError = (error) => {
  console.error("LocalMind API Error:", error);

  if (error.response) {
    const message =
      error.response.data?.detail ||
      error.response.data?.message ||
      `Server error: ${error.response.status}`;

    throw new Error(
      typeof message === "string"
        ? message
        : JSON.stringify(message)
    );
  }

  if (error.request) {
    throw new Error(
      "Cannot connect to LocalMind backend. Check FastAPI on port 8000."
    );
  }

  throw new Error(error.message || "Unexpected API error.");
};

// ==========================================
// SYSTEM STATUS
// ==========================================

export const getSystemStatus = async () => {
  try {
    const response = await api.get("/api/system/status");
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};

export const checkBackendHealth = async () => {
  try {
    const response = await api.get("/api/health");
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};

// ==========================================
// DOCUMENT UPLOAD
// ==========================================

export const uploadDocument = async (file, onUploadProgress) => {
  try {
    if (!file) {
      throw new Error("Please select a document.");
    }

    const formData = new FormData();
    formData.append("file", file);

    const response = await api.post(
      "/api/documents/upload",
      formData,
      {
        onUploadProgress: (event) => {
          if (onUploadProgress && event.total) {
            const progress = Math.round(
              (event.loaded / event.total) * 100
            );

            onUploadProgress(progress);
          }
        },
      }
    );

    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};

// ==========================================
// MULTIPLE DOCUMENT UPLOAD
// ==========================================

export const uploadMultipleDocuments = async (
  files,
  onFileProgress
) => {
  const results = [];

  for (let index = 0; index < files.length; index++) {
    try {
      const result = await uploadDocument(
        files[index],
        (progress) => {
          onFileProgress?.(index, progress);
        }
      );

      results.push({
        success: true,
        filename: files[index].name,
        ...result,
      });
    } catch (error) {
      results.push({
        success: false,
        filename: files[index].name,
        error: error.message,
      });
    }
  }

  return results;
};

// ==========================================
// DOCUMENT MANAGEMENT
// ==========================================

export const getDocuments = async () => {
  try {
    const response = await api.get("/api/documents/");
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};

export const deleteDocument = async (documentId) => {
  try {
    if (!documentId) {
      throw new Error("Document ID is required.");
    }

    const response = await api.delete(
      `/api/documents/${encodeURIComponent(documentId)}`
    );

    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};

// ==========================================
// PDF PREVIEW
// ==========================================

export const getDocumentPreviewUrl = (
  documentId,
  page = 1
) => {
  if (!documentId) {
    throw new Error("Document ID is required.");
  }

  const safePage = Math.max(1, Number(page) || 1);

  return (
    `${API_BASE_URL}/api/documents/` +
    `${encodeURIComponent(documentId)}/preview` +
    `#page=${safePage}`
  );
};

// ==========================================
// DOCUMENT DOWNLOAD
// ==========================================

export const getDocumentDownloadUrl = (documentId) => {
  if (!documentId) {
    throw new Error("Document ID is required.");
  }

  return (
    `${API_BASE_URL}/api/documents/` +
    `${encodeURIComponent(documentId)}/download`
  );
};

// ==========================================
// AI CHAT - RAG
// ==========================================

export const chatWithDocuments = async (question) => {
  try {
    const cleanedQuestion = question?.trim();

    if (!cleanedQuestion) {
      throw new Error("Please enter a question.");
    }

    const response = await api.post("/api/chat/", {
      question: cleanedQuestion,
    });

    if (!response.data) {
      throw new Error("The AI returned an empty response.");
    }

    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};

// ==========================================
// SMART DOCUMENT SUMMARIZER
// ==========================================

export const summarizeDocument = async (
  documentId,
  summaryType = "short"
) => {
  try {
    if (!documentId) {
      throw new Error("Document ID is required.");
    }

    const supportedTypes = [
      "short",
      "detailed",
      "chapter_wise",
      "key_takeaways",
      "conclusion",
    ];

    if (!supportedTypes.includes(summaryType)) {
      throw new Error("Invalid summary type.");
    }

    const response = await api.post(
      `/api/documents/${encodeURIComponent(documentId)}/summarize`,
      {
        summary_type: summaryType,
      }
    );

    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};

// ==========================================
// CHAT HISTORY - CONVERSATIONS
// ==========================================

// Get all saved conversations
export const getConversations = async () => {
  try {
    const response = await api.get("/api/conversations/");
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};

// Create a new conversation
export const createConversation = async (
  title = "New conversation"
) => {
  try {
    const response = await api.post("/api/conversations/", {
      title,
    });

    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};

// Get one conversation with its messages
export const getConversation = async (conversationId) => {
  try {
    if (!conversationId) {
      throw new Error("Conversation ID is required.");
    }

    const response = await api.get(
      `/api/conversations/${encodeURIComponent(conversationId)}`
    );

    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};

// Save a user or assistant message
export const saveConversationMessage = async (
  conversationId,
  role,
  content,
  sources = []
) => {
  try {
    if (!conversationId) {
      throw new Error("Conversation ID is required.");
    }

    if (!["user", "assistant"].includes(role)) {
      throw new Error("Invalid message role.");
    }

    if (!content?.trim()) {
      throw new Error("Message content cannot be empty.");
    }

    const response = await api.post(
      `/api/conversations/${encodeURIComponent(conversationId)}/messages`,
      {
        role,
        content,
        sources,
      }
    );

    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};

// Rename a saved conversation
export const renameConversation = async (
  conversationId,
  title
) => {
  try {
    if (!conversationId) {
      throw new Error("Conversation ID is required.");
    }

    if (!title?.trim()) {
      throw new Error("Conversation title cannot be empty.");
    }

    const response = await api.patch(
      `/api/conversations/${encodeURIComponent(conversationId)}`,
      {
        title: title.trim(),
      }
    );

    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};

// Delete a saved conversation
export const deleteConversation = async (conversationId) => {
  try {
    if (!conversationId) {
      throw new Error("Conversation ID is required.");
    }

    const response = await api.delete(
      `/api/conversations/${encodeURIComponent(conversationId)}`
    );

    return response.data;
  } catch (error) {
    handleApiError(error);
  }
};

// ==========================================
// API UTILITIES
// ==========================================

export const getApiBaseUrl = () => API_BASE_URL;

export const isApiAvailable = async () => {
  try {
    await api.get("/api/health");
    return true;
  } catch {
    return false;
  }
};

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default api;
