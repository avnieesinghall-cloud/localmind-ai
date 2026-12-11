
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";

import {
  BrainCircuit,
  Send,
  Plus,
  Sparkles,
  FileText,
  FileCode2,
  ChevronDown,
  ChevronRight,
  Check,
  Copy,
  AlertCircle,
  LoaderCircle,
  MessageSquare,
  PanelRightClose,
  PanelRightOpen,
  Gauge,
  Tag,
  Info,
  Search,
  ShieldCheck,
  Database,
  X,
  ExternalLink,
  Download,
  ChevronLeft,
  History,
  Pencil,
  Trash2,
  MessageCircle,
  Clock3,
  Menu,
  LockKeyhole,
  ArrowUpRight,
  BookOpen,
} from "lucide-react";

import {
  chatWithDocuments,
  getDocumentPreviewUrl,
  getDocumentDownloadUrl,
  getConversations,
  createConversation,
  getConversation,
  saveConversationMessage,
  renameConversation,
  deleteConversation,
} from "../services/api";

// --------------------------------------------------
// SUGGESTED QUESTIONS
// --------------------------------------------------

const suggestions = [
  {
    icon: FileText,
    title: "Explore my documents",
    description: "Discover important topics across your files.",
    question:
      "What are the most important topics in my uploaded documents?",
  },
  {
    icon: BrainCircuit,
    title: "Find technical skills",
    description: "Identify technologies, skills and projects.",
    question:
      "List the technical skills, programming languages, frameworks and projects mentioned in my uploaded resume.",
  },
  {
    icon: FileCode2,
    title: "Search my knowledge",
    description: "Retrieve useful information from your files.",
    question:
      "Find information about the main concepts covered in my documents.",
  },
];

// --------------------------------------------------
// UTILITIES
// --------------------------------------------------

function formatTime(date = new Date()) {
  return new Date(date).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatConversationDate(date) {
  if (!date) return "";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "";

  const now = new Date();

  if (parsed.toDateString() === now.toDateString()) {
    return "Today";
  }

  const yesterday = new Date();
  yesterday.setDate(now.getDate() - 1);

  if (parsed.toDateString() === yesterday.toDateString()) {
    return "Yesterday";
  }

  return parsed.toLocaleDateString([], {
    day: "numeric",
    month: "short",
  });
}

function getUniqueSources(sources = []) {
  const seen = new Set();

  return sources.filter((source) => {
    const normalizedSnippet = (source.snippet || "")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();

    const key = [
      (source.filename || "").toLowerCase(),
      source.page ?? "unknown",
      normalizedSnippet,
    ].join("::");

    if (seen.has(key)) return false;

    seen.add(key);
    return true;
  });
}

function getScoreLabel(score) {
  if (score >= 75) return "Strong match";
  if (score >= 55) return "Relevant match";
  if (score >= 35) return "Possible match";
  return "Low similarity";
}

function getScoreColor(score) {
  if (score >= 75) return "bg-emerald-500";
  if (score >= 55) return "bg-teal-500";
  if (score >= 35) return "bg-amber-500";
  return "bg-slate-400";
}

function getConversationTitle(title) {
  return title || "New conversation";
}

function renderAnswerWithCitations(answer, sources, onOpenSource) {
  const text = String(answer || "");
  const citationPattern = /\[Source\s+(\d+)\]/gi;
  const parts = [];

  let lastIndex = 0;
  let match;

  while ((match = citationPattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }

    const sourceNumber = Number(match[1]);

    const source = sources.find(
      (item, index) =>
        Number(item.id ?? index + 1) === sourceNumber
    );

    if (source) {
      parts.push(
        <button
          key={`citation-${match.index}-${sourceNumber}`}
          type="button"
          onClick={() => onOpenSource?.(source)}
          title={`Open ${source.filename || "source document"}`}
          className="mx-0.5 inline-flex items-center rounded-lg border border-teal-200 bg-teal-50 px-2 py-0.5 align-baseline text-xs font-bold text-teal-700 transition hover:border-teal-400 hover:bg-teal-100"
        >
          [Source {sourceNumber}]
        </button>
      );
    } else {
      parts.push(match[0]);
    }

    lastIndex = citationPattern.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts;
}

// --------------------------------------------------
// SOURCE EVIDENCE CARD
// --------------------------------------------------

function SourceCard({ source, index, onOpenSource }) {
  const [expanded, setExpanded] = useState(false);

  const filename = source.filename || "Unknown document";

  const page =
    source.page !== null && source.page !== undefined
      ? `Page ${source.page}`
      : "Page unavailable";

  const score = Number(source.similarity_score ?? 0);

  const matchedTerms = Array.isArray(source.matched_terms)
    ? source.matched_terms
    : [];

  const isPdf = filename.toLowerCase().endsWith(".pdf");

  return (
    <motion.div
      layout
      className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white transition hover:border-teal-200 hover:shadow-sm"
    >
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        aria-expanded={expanded}
        className="flex w-full items-center gap-3 p-3.5 text-left transition hover:bg-[#F8FAF8]"
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
          <FileText size={18} />
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-bold text-slate-800">
            {filename}
          </p>

          <div className="mt-1 flex flex-wrap items-center gap-2">
            <span className="text-[11px] text-slate-400">{page}</span>
            <span className="text-slate-300">·</span>
            <span className="text-[11px] font-semibold text-teal-700">
              Evidence {index + 1}
            </span>
          </div>
        </div>

        <div className="shrink-0 text-slate-400">
          {expanded ? (
            <ChevronDown size={17} />
          ) : (
            <ChevronRight size={17} />
          )}
        </div>
      </button>

      <div className="px-3.5 pb-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
            <Gauge size={13} />
            Retrieval similarity
          </span>

          <span className="text-xs font-bold tabular-nums text-slate-700">
            {score.toFixed(2)}%
          </span>
        </div>

        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
          <motion.div
            initial={{ width: 0 }}
            animate={{
              width: `${Math.max(0, Math.min(100, score))}%`,
            }}
            transition={{ duration: 0.6 }}
            className={`h-full rounded-full ${getScoreColor(score)}`}
          />
        </div>

        <p className="mt-1.5 text-[10px] text-slate-400">
          {getScoreLabel(score)} · Retrieval estimate, not answer confidence
        </p>
      </div>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="space-y-4 border-t border-slate-100 bg-[#F8FAF8] p-4">
              <div>
                <div className="mb-2 flex items-center gap-2">
                  <FileText size={14} className="text-teal-700" />
                  <p className="text-xs font-bold text-slate-700">
                    Retrieved passage
                  </p>
                </div>

                <p className="whitespace-pre-wrap break-words text-xs leading-6 text-slate-600">
                  {source.snippet || "No source preview available."}
                </p>

                {source.document_id && isPdf && (
                  <button
                    type="button"
                    onClick={() => onOpenSource?.(source)}
                    className="mt-3 inline-flex items-center gap-2 rounded-xl border border-teal-200 bg-white px-3 py-2 text-xs font-semibold text-teal-700 transition hover:bg-teal-50"
                  >
                    <FileText size={14} />
                    Open PDF at {source.page ? `page ${source.page}` : "document"}
                    <ExternalLink size={12} />
                  </button>
                )}
              </div>

              {matchedTerms.length > 0 && (
                <div>
                  <div className="mb-2 flex items-center gap-2">
                    <Tag size={14} className="text-teal-700" />
                    <p className="text-xs font-bold text-slate-700">
                      Matching keywords
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {matchedTerms.map((term, termIndex) => (
                      <span
                        key={`${term}-${termIndex}`}
                        className="rounded-lg border border-teal-100 bg-teal-50 px-2 py-1 text-[10px] font-medium text-teal-700"
                      >
                        {term}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {source.reason && (
                <div className="rounded-xl border border-slate-200 bg-white p-3">
                  <div className="mb-1.5 flex items-center gap-2">
                    <Info size={13} className="text-slate-400" />
                    <p className="text-[11px] font-semibold text-slate-600">
                      Why this source?
                    </p>
                  </div>

                  <p className="text-xs leading-5 text-slate-500">
                    {source.reason}
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// --------------------------------------------------
// MESSAGE BUBBLE
// --------------------------------------------------

function MessageBubble({ message, onOpenSource }) {
  const isUser = message.role === "user";
  const [copied, setCopied] = useState(false);

  const sources = getUniqueSources(message.sources || []);

  const copyAnswer = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch (error) {
      console.error("Copy failed:", error);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className={`flex gap-3 ${
        isUser ? "flex-row-reverse" : "flex-row"
      }`}
    >
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
          isUser
            ? "bg-slate-900 text-white"
            : "border border-teal-100 bg-teal-50 text-teal-700"
        }`}
      >
        {isUser ? (
          <MessageSquare size={16} />
        ) : (
          <BrainCircuit size={19} />
        )}
      </div>

      <div
        className={`flex min-w-0 max-w-[88%] flex-col ${
          isUser ? "items-end" : "items-start"
        }`}
      >
        <div className="mb-1.5 flex items-center gap-2">
          <span className="text-xs font-bold text-slate-700">
            {isUser ? "You" : "LocalMind AI"}
          </span>

          <span className="text-[10px] text-slate-400">
            {message.time}
          </span>
        </div>

        <div
          className={`whitespace-pre-wrap break-words rounded-2xl px-4 py-3 text-sm leading-7 ${
            isUser
              ? "rounded-tr-sm bg-[#087F72] text-white shadow-sm shadow-teal-900/10"
              : message.isError
                ? "rounded-tl-sm border border-red-200 bg-red-50 text-red-700"
                : "rounded-tl-sm border border-slate-200/80 bg-white text-slate-700 shadow-[0_2px_12px_rgba(15,23,42,0.035)]"
          }`}
        >
          {isUser
            ? message.content
            : renderAnswerWithCitations(
                message.content,
                sources,
                onOpenSource
              )}
        </div>

        {!isUser && (
          <div className="mt-2 flex items-center gap-3">
            <button
              type="button"
              onClick={copyAnswer}
              className="flex items-center gap-1.5 text-xs text-slate-400 transition hover:text-teal-700"
            >
              {copied ? <Check size={13} /> : <Copy size={13} />}
              {copied ? "Copied" : "Copy"}
            </button>

            {sources.length > 0 && (
              <span className="flex items-center gap-1 text-xs text-slate-400">
                <FileText size={13} />
                {sources.length} unique sources
              </span>
            )}
          </div>
        )}

        {!isUser && sources.length > 0 && (
          <div className="mt-4 w-full space-y-2">
            <div className="mb-3 flex items-center justify-between">
              <p className="flex items-center gap-2 text-xs font-bold text-slate-700">
                <ShieldCheck size={15} className="text-teal-700" />
                Retrieved evidence
              </p>

              <span className="text-[10px] text-slate-400">
                {sources.length} passages
              </span>
            </div>

            {sources.map((source, index) => (
              <SourceCard
                key={`${source.filename}-${source.page}-${source.snippet?.slice(0, 40)}-${index}`}
                source={source}
                index={index}
                onOpenSource={onOpenSource}
              />
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}

// --------------------------------------------------
// HISTORY SIDEBAR CONTENT
// --------------------------------------------------

function HistorySidebarContent({
  mobile = false,
  onClose,
  onNewChat,
  loading,
  saving,
  conversations,
  historyLoading,
  activeConversationId,
  onOpenConversation,
  onStartRename,
  onDeleteConversation,
  editingConversationId,
  editingTitle,
  onEditingTitleChange,
  onRename,
  onCancelRename,
}) {
  return (
    <div className="flex h-full flex-col bg-white">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-5">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <History size={16} />
            </div>

            <h3 className="text-sm font-bold text-slate-900">
              Chat history
            </h3>
          </div>

          <p className="mt-1.5 pl-10 text-[11px] text-slate-400">
            Your saved conversations
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          title="Close chat history"
          className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
        >
          <X size={16} />
        </button>
      </div>

      <button
        type="button"
        onClick={onNewChat}
        disabled={loading || saving}
        className="mx-4 mt-4 flex items-center justify-center gap-2 rounded-xl bg-[#087F72] px-4 py-3 text-xs font-bold text-white shadow-sm shadow-teal-900/10 transition hover:bg-[#066B61] disabled:opacity-50"
      >
        <Plus size={15} />
        New conversation
      </button>

      <div className="flex-1 overflow-y-auto p-3">
        <div className="mb-3 flex items-center justify-between px-2">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
            Recent chats
          </p>

          <span className="rounded-lg bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-500">
            {conversations.length}
          </span>
        </div>

        {historyLoading ? (
          <div className="flex items-center justify-center py-10">
            <LoaderCircle
              size={19}
              className="animate-spin text-teal-600"
            />
          </div>
        ) : conversations.length > 0 ? (
          <div className="space-y-1.5">
            {conversations.map((conversation) => (
              <div
                key={conversation.id}
                className={`group rounded-xl border transition ${
                  activeConversationId === conversation.id
                    ? "border-teal-200 bg-teal-50/80"
                    : "border-transparent hover:border-slate-200 hover:bg-slate-50"
                }`}
              >
                <div className="flex items-start gap-2 p-2.5">
                  <button
                    type="button"
                    onClick={() => onOpenConversation(conversation.id)}
                    className="min-w-0 flex-1 text-left"
                    disabled={loading || saving}
                  >
                    <div className="flex items-center gap-2">
                      <MessageCircle
                        size={14}
                        className={`shrink-0 ${
                          activeConversationId === conversation.id
                            ? "text-teal-700"
                            : "text-slate-400"
                        }`}
                      />

                      <span className="truncate text-xs font-semibold text-slate-700">
                        {getConversationTitle(conversation.title)}
                      </span>
                    </div>

                    <div className="mt-2 flex items-center gap-1.5 pl-5 text-[10px] text-slate-400">
                      <Clock3 size={10} />
                      {formatConversationDate(
                        conversation.updated_at ||
                          conversation.created_at
                      )}

                      {conversation.message_count !== undefined && (
                        <>
                          <span>·</span>
                          {conversation.message_count} messages
                        </>
                      )}
                    </div>
                  </button>

                  <div className="flex shrink-0 flex-col gap-1 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
                    <button
                      type="button"
                      onClick={() => onStartRename(conversation)}
                      title="Rename conversation"
                      className="rounded-md p-1.5 text-slate-400 hover:bg-white hover:text-teal-700"
                    >
                      <Pencil size={12} />
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteConversation(conversation.id)}
                      title="Delete conversation"
                      className="rounded-md p-1.5 text-slate-400 hover:bg-white hover:text-red-500"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>

                {editingConversationId === conversation.id && (
                  <div className="border-t border-slate-200 p-2">
                    <input
                      value={editingTitle}
                      onChange={(event) =>
                        onEditingTitleChange(event.target.value)
                      }
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          onRename(conversation.id);
                        }

                        if (event.key === "Escape") {
                          onCancelRename();
                        }
                      }}
                      autoFocus
                      maxLength={150}
                      className="w-full rounded-lg border border-teal-200 px-2 py-2 text-xs outline-none focus:ring-2 focus:ring-teal-100"
                    />

                    <div className="mt-2 flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={onCancelRename}
                        className="rounded-lg px-2 py-1 text-[10px] text-slate-500 hover:bg-slate-100"
                      >
                        Cancel
                      </button>

                      <button
                        type="button"
                        onClick={() => onRename(conversation.id)}
                        className="rounded-lg bg-teal-700 px-2 py-1 text-[10px] font-semibold text-white hover:bg-teal-800"
                      >
                        Save
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="px-3 py-10 text-center">
            <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <History size={18} />
            </div>

            <p className="text-xs font-semibold text-slate-700">
              No saved chats yet
            </p>

            <p className="mt-1 text-[11px] leading-5 text-slate-400">
              Your conversations will appear here automatically.
            </p>
          </div>
        )}
      </div>

      {!mobile && (
        <div className="border-t border-slate-100 p-4">
          <div className="flex items-start gap-2.5 rounded-xl border border-teal-100 bg-teal-50/70 p-3">
            <LockKeyhole
              size={15}
              className="mt-0.5 shrink-0 text-teal-700"
            />

            <p className="text-[10px] leading-5 text-slate-600">
              Your chat history is stored locally in your backend database.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

// --------------------------------------------------
// MAIN CHAT PAGE
// --------------------------------------------------

export default function Chat() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [showSources, setShowSources] = useState(true);
  const [showHistory, setShowHistory] = useState(true);
  const [mobileHistoryOpen, setMobileHistoryOpen] = useState(false);

  const [previewSource, setPreviewSource] = useState(null);

  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(null);

  const [historyLoading, setHistoryLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [editingConversationId, setEditingConversationId] = useState(null);
  const [editingTitle, setEditingTitle] = useState("");

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const nextMessageIdRef = useRef(1);

  const getNextMessageId = (prefix) => {
    const id = nextMessageIdRef.current;
    nextMessageIdRef.current += 1;
    return `${prefix}-${id}`;
  };

  const messagesRef = useRef(messages);
  const activeConversationIdRef = useRef(activeConversationId);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    activeConversationIdRef.current = activeConversationId;
  }, [activeConversationId]);

  const welcomeMessage = {
    id: "welcome",
    role: "assistant",
    content:
      "Hello! I'm your LocalMind assistant. I can search your indexed PDFs and documents, retrieve relevant passages and show you exactly where the information came from. Ask me something about your knowledge base to get started.",
    time: formatTime(),
    sources: [],
  };

  const lastAssistantMessage = [...messages]
    .reverse()
    .find((message) => message.role === "assistant");

  const currentSources = getUniqueSources(
    lastAssistantMessage?.sources || []
  );

  const hasUserMessages = messages.some(
    (message) => message.role === "user"
  );

  // --------------------------------------------------
  // LOAD CONVERSATION HISTORY
  // --------------------------------------------------

  const loadConversations = async () => {
    try {
      const response = await getConversations();

      const items = Array.isArray(response)
        ? response
        : response?.conversations || response?.items || [];

      setConversations(items);
    } catch (err) {
      console.error("Could not load conversations:", err);
      setError(
        "Could not load saved conversations. Check your backend connection."
      );
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    const initConversations = async () => {
      try {
        const response = await getConversations();
        const items = Array.isArray(response)
          ? response
          : response?.conversations || response?.items || [];

        if (active) {
          setConversations(items);
        }
      } catch (err) {
        console.error("Could not load conversations:", err);
        if (active) {
          setError(
            "Could not load saved conversations. Check your backend connection."
          );
        }
      } finally {
        if (active) {
          setHistoryLoading(false);
        }
      }
    };

    initConversations();

    return () => {
      active = false;
    };
  }, []);

  // --------------------------------------------------
  // SAVE MESSAGE
  // --------------------------------------------------

  const persistMessage = async (
    conversationId,
    role,
    content,
    sources = []
  ) => {
    if (!conversationId) return;

    try {
      await saveConversationMessage(
        conversationId,
        role,
        content,
        sources
      );
    } catch (err) {
      console.error("Message save failed:", err);
      setError(
        "Your message was generated, but saving it to chat history failed."
      );
    }
  };

  // --------------------------------------------------
  // CREATE CONVERSATION
  // --------------------------------------------------

  const ensureConversation = async (firstMessage) => {
    if (activeConversationIdRef.current) {
      return activeConversationIdRef.current;
    }

    const title =
      firstMessage.length > 48
        ? `${firstMessage.slice(0, 48).trim()}...`
        : firstMessage;

    const response = await createConversation(title);

    const conversation =
      response?.conversation ||
      response?.data?.conversation ||
      response?.data;

    const conversationId = conversation?.id;

    if (!conversationId) {
      throw new Error("The backend did not return a conversation ID.");
    }

    activeConversationIdRef.current = conversationId;
    setActiveConversationId(conversationId);

    setConversations((previous) => [
      conversation,
      ...previous.filter((item) => item.id !== conversationId),
    ]);

    return conversationId;
  };

  // --------------------------------------------------
  // OPEN EXISTING CONVERSATION
  // --------------------------------------------------

  const handleOpenConversation = async (conversationId) => {
    if (loading || saving) return;

    setError("");
    setSaving(true);

    try {
      const response = await getConversation(conversationId);

      const conversation =
        response?.conversation ||
        response?.data?.conversation ||
        response?.data;

      const storedMessages =
        conversation?.messages || response?.messages || [];

      const restoredMessages = storedMessages.map((message, index) => ({
        id: message.id || `restored-${index}`,
        role: message.role,
        content: message.content,
        time: formatTime(message.created_at || new Date()),
        sources: Array.isArray(message.sources)
          ? message.sources
          : typeof message.sources === "string"
            ? JSON.parse(message.sources || "[]")
            : [],
      }));

      activeConversationIdRef.current = conversationId;
      setActiveConversationId(conversationId);

      setMessages(
        restoredMessages.length > 0
          ? restoredMessages
          : [welcomeMessage]
      );

      setPreviewSource(null);
      setInput("");
      setMobileHistoryOpen(false);
    } catch (err) {
      console.error("Could not open conversation:", err);
      setError(
        err.response?.data?.detail ||
          err.message ||
          "Could not open this conversation."
      );
    } finally {
      setSaving(false);
    }
  };

  // --------------------------------------------------
  // NEW CHAT
  // --------------------------------------------------

  const handleNewChat = () => {
    if (loading || saving) return;

    activeConversationIdRef.current = null;
    setActiveConversationId(null);

    setMessages([]);
    setInput("");
    setError("");
    setPreviewSource(null);
    setMobileHistoryOpen(false);

    inputRef.current?.focus();
  };

  // --------------------------------------------------
  // RENAME CONVERSATION
  // --------------------------------------------------

  const startRename = (conversation) => {
    setEditingConversationId(conversation.id);
    setEditingTitle(conversation.title || "");
  };

  const handleRename = async (conversationId) => {
    const title = editingTitle.trim();

    if (!title) {
      setError("Conversation title cannot be empty.");
      return;
    }

    try {
      await renameConversation(conversationId, title);

      setConversations((previous) =>
        previous.map((item) =>
          item.id === conversationId
            ? { ...item, title }
            : item
        )
      );

      setEditingConversationId(null);
      setEditingTitle("");
    } catch (err) {
      console.error("Rename failed:", err);
      setError(
        err.response?.data?.detail ||
          err.message ||
          "Could not rename conversation."
      );
    }
  };

  // --------------------------------------------------
  // DELETE CONVERSATION
  // --------------------------------------------------

  const handleDeleteConversation = async (conversationId) => {
    const confirmed = window.confirm(
      "Delete this conversation permanently? This cannot be undone."
    );

    if (!confirmed) return;

    try {
      await deleteConversation(conversationId);

      setConversations((previous) =>
        previous.filter((item) => item.id !== conversationId)
      );

      if (activeConversationIdRef.current === conversationId) {
        handleNewChat();
      }
    } catch (err) {
      console.error("Delete failed:", err);
      setError(
        err.response?.data?.detail ||
          err.message ||
          "Could not delete conversation."
      );
    }
  };

  // --------------------------------------------------
  // OPEN SOURCE PDF PREVIEW
  // --------------------------------------------------

  const handleOpenSource = (source) => {
    if (!source?.document_id) {
      setError(
        "This source does not have an associated uploaded document ID."
      );
      return;
    }

    if (!(source.filename || "").toLowerCase().endsWith(".pdf")) {
      setError("PDF preview is currently available only for PDF documents.");
      return;
    }

    setPreviewSource(source);
  };

  const previewableSources = currentSources.filter(
    (source) =>
      source.document_id &&
      (source.filename || "").toLowerCase().endsWith(".pdf")
  );

  const previewSourceIndex = previewableSources.findIndex(
    (source) => String(source.id) === String(previewSource?.id)
  );

  const navigatePreview = (direction) => {
    if (!previewableSources.length) return;

    const currentIndex = previewSourceIndex >= 0 ? previewSourceIndex : 0;

    const nextIndex = Math.max(
      0,
      Math.min(
        previewableSources.length - 1,
        currentIndex + direction
      )
    );

    setPreviewSource(previewableSources[nextIndex]);
  };

  // --------------------------------------------------
  // AUTO SCROLL
  // --------------------------------------------------

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  // --------------------------------------------------
  // SEND QUESTION
  // --------------------------------------------------

  const handleSend = async (customQuestion) => {
    const question = (customQuestion ?? input).trim();

    if (!question || loading || saving) return;

    const userMessage = {
      id: getNextMessageId("user"),
      role: "user",
      content: question,
      time: formatTime(),
      sources: [],
    };

    setMessages((previous) => [
      ...previous.filter((message) => message.id !== "welcome"),
      userMessage,
    ]);

    setInput("");
    setError("");
    setLoading(true);

    let conversationId = null;

    try {
      conversationId = await ensureConversation(question);

      await persistMessage(
        conversationId,
        "user",
        question,
        []
      );

      const data = await chatWithDocuments(question);

      if (!data || data.success === false) {
        throw new Error(
          data?.detail ||
            data?.message ||
            "Unable to retrieve document evidence."
        );
      }

      const assistantMessage = {
        id: getNextMessageId("assistant"),
        role: "assistant",
        content:
          data.answer ||
          "The search completed, but no response text was returned.",
        time: formatTime(),
        sources: Array.isArray(data.sources)
          ? getUniqueSources(data.sources)
          : [],
        retrieval: data.retrieval || null,
      };

      setMessages((previous) => [
        ...previous,
        assistantMessage,
      ]);

      await persistMessage(
        conversationId,
        "assistant",
        assistantMessage.content,
        assistantMessage.sources
      );

      await loadConversations();
    } catch (err) {
      console.error("LocalMind chat error:", err);

      const errorMessage =
        err.response?.data?.detail ||
        err.response?.data?.message ||
        err.message ||
        "Something went wrong while searching your documents.";

      setError(errorMessage);

      const assistantError = {
        id: getNextMessageId("error"),
        role: "assistant",
        content:
          `I couldn't complete your document search.\n\n${errorMessage}\n\nPlease check that the FastAPI backend and Gemini API key are configured, then try again.`,
        time: formatTime(),
        sources: [],
        isError: true,
      };

      setMessages((previous) => [
        ...previous,
        assistantError,
      ]);

      if (conversationId) {
        await persistMessage(
          conversationId,
          "assistant",
          assistantError.content,
          []
        );

        await loadConversations();
      }
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  // --------------------------------------------------
  // KEYBOARD HANDLING
  // --------------------------------------------------

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  };

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <div className="relative flex h-[calc(100vh-64px)] min-h-[600px] overflow-hidden bg-[#F6F8F6]">

      {/* DESKTOP HISTORY SIDEBAR */}

      <AnimatePresence>
        {showHistory && (
          <motion.aside
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 260, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="hidden shrink-0 overflow-hidden border-r border-slate-200/80 bg-white lg:block"
          >
            <div className="h-full w-[260px]">
              <HistorySidebarContent
                onClose={() => setShowHistory(false)}
                onNewChat={handleNewChat}
                loading={loading}
                saving={saving}
                conversations={conversations}
                historyLoading={historyLoading}
                activeConversationId={activeConversationId}
                onOpenConversation={handleOpenConversation}
                onStartRename={startRename}
                onDeleteConversation={handleDeleteConversation}
                editingConversationId={editingConversationId}
                editingTitle={editingTitle}
                onEditingTitleChange={setEditingTitle}
                onRename={handleRename}
                onCancelRename={() => setEditingConversationId(null)}
              />
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* MOBILE HISTORY DRAWER */}

      <AnimatePresence>
        {mobileHistoryOpen && (
          <>
            <motion.button
              type="button"
              aria-label="Close chat history"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileHistoryOpen(false)}
              className="absolute inset-0 z-40 bg-slate-950/30 lg:hidden"
            />

            <motion.aside
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ duration: 0.22 }}
              className="absolute inset-y-0 left-0 z-50 w-[min(88vw,320px)] border-r border-slate-200 bg-white shadow-2xl lg:hidden"
            >
              <HistorySidebarContent
                mobile
                onClose={() => setMobileHistoryOpen(false)}
                onNewChat={handleNewChat}
                loading={loading}
                saving={saving}
                conversations={conversations}
                historyLoading={historyLoading}
                activeConversationId={activeConversationId}
                onOpenConversation={handleOpenConversation}
                onStartRename={startRename}
                onDeleteConversation={handleDeleteConversation}
                editingConversationId={editingConversationId}
                editingTitle={editingTitle}
                onEditingTitleChange={setEditingTitle}
                onRename={handleRename}
                onCancelRename={() => setEditingConversationId(null)}
              />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* MAIN CHAT AREA */}

      <div className="flex min-w-0 flex-1 flex-col">

        {/* HEADER */}

        <header className="z-10 flex min-h-[76px] items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-xl sm:px-7">
          <div className="flex min-w-0 items-center gap-3">
            {!showHistory && (
              <button
                type="button"
                onClick={() => setShowHistory(true)}
                title="Show chat history"
                className="hidden rounded-xl border border-slate-200 p-2.5 text-slate-500 transition hover:bg-slate-50 lg:flex"
              >
                <History size={17} />
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileHistoryOpen(true)}
              title="Open chat history"
              className="rounded-xl border border-slate-200 p-2.5 text-slate-500 transition hover:bg-slate-50 lg:hidden"
            >
              <Menu size={17} />
            </button>

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-teal-100 bg-teal-50 text-teal-700">
              <BrainCircuit size={21} />
            </div>

            <div className="min-w-0">
              <h1 className="truncate text-sm font-bold text-slate-900 sm:text-base">
                AI Assistant
              </h1>

              <div className="mt-1 flex flex-wrap items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-50" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                </span>

                <span className="text-[10px] text-slate-500 sm:text-xs">
                  Local document retrieval
                </span>

                <span className="hidden text-slate-300 sm:inline">·</span>

                <span className="hidden text-xs font-semibold text-teal-700 sm:inline">
                  Nomic Embeddings
                </span>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setShowSources(!showSources)}
              title="Toggle evidence panel"
              aria-label="Toggle evidence panel"
              className="hidden rounded-xl border border-slate-200 p-2.5 text-slate-500 transition hover:bg-slate-50 lg:flex"
            >
              {showSources ? (
                <PanelRightClose size={17} />
              ) : (
                <PanelRightOpen size={17} />
              )}
            </button>

            <button
              type="button"
              onClick={handleNewChat}
              disabled={loading || saving}
              className="flex items-center gap-2 rounded-xl bg-[#087F72] px-3 py-2.5 text-xs font-bold text-white shadow-sm shadow-teal-900/10 transition hover:bg-[#066B61] disabled:opacity-50 sm:px-4 sm:text-sm"
            >
              <Plus size={16} />
              <span className="hidden sm:inline">New chat</span>
              <span className="sm:hidden">New</span>
            </button>
          </div>
        </header>

        {/* CHAT MESSAGES */}

        <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-7">
          <div className="mx-auto max-w-4xl space-y-7">

            {/* WELCOME SCREEN */}

            {!hasUserMessages && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="py-6 sm:py-9"
              >
                <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-50 to-emerald-100 text-teal-700 shadow-sm">
                  <Sparkles size={27} />
                </div>

                <div className="inline-flex items-center gap-2 rounded-full border border-teal-100 bg-white px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.13em] text-teal-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-teal-500" />
                  Your private AI workspace
                </div>

                <h2 className="mt-5 max-w-2xl text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-4xl">
                  Your knowledge,
                  <span className="text-teal-700"> understood.</span>
                </h2>

                <p className="mt-4 max-w-xl text-sm leading-7 text-slate-500">
                  Ask questions about your uploaded documents. LocalMind
                  retrieves relevant passages from your knowledge base and
                  connects its answers to source evidence.
                </p>

                <div className="mt-6 flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-[11px] font-semibold text-emerald-700">
                    <ShieldCheck size={13} />
                    Local-first workflow
                  </span>

                  <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-100 bg-teal-50 px-3 py-1.5 text-[11px] font-semibold text-teal-700">
                    <Database size={13} />
                    ChromaDB search
                  </span>

                  <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-600">
                    <BookOpen size={13} />
                    Source references
                  </span>
                </div>

                <div className="mt-9">
                  <div className="mb-3 flex items-center justify-between">
                    <p className="text-xs font-bold text-slate-800">
                      Try asking
                    </p>

                    <span className="text-[10px] font-medium text-slate-400">
                      Suggested prompts
                    </span>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    {suggestions.map((suggestion, index) => {
                      const Icon = suggestion.icon;

                      return (
                        <motion.button
                          key={suggestion.title}
                          type="button"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.08 }}
                          onClick={() => handleSend(suggestion.question)}
                          disabled={loading || saving}
                          className="group rounded-2xl border border-slate-200/80 bg-white p-4 text-left shadow-[0_2px_12px_rgba(15,23,42,0.025)] transition hover:-translate-y-1 hover:border-teal-200 hover:shadow-md disabled:opacity-50"
                        >
                          <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700 transition group-hover:bg-teal-100">
                            <Icon size={18} />
                          </div>

                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-bold text-slate-800">
                              {suggestion.title}
                            </p>

                            <ArrowUpRight
                              size={15}
                              className="shrink-0 text-slate-300 transition group-hover:text-teal-700"
                            />
                          </div>

                          <p className="mt-2 text-xs leading-5 text-slate-500">
                            {suggestion.description}
                          </p>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-7 flex items-center gap-3 rounded-2xl border border-slate-200/70 bg-white/80 p-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                    <Info size={17} />
                  </div>

                  <p className="text-[11px] leading-5 text-slate-500">
                    Answers are generated using retrieved document evidence.
                    Check the cited passages to verify important information.
                  </p>
                </div>
              </motion.div>
            )}

            {/* MESSAGE LIST */}

            <AnimatePresence mode="popLayout">
              {messages.map((message) => (
                <MessageBubble
                  key={message.id}
                  message={message}
                  onOpenSource={handleOpenSource}
                />
              ))}
            </AnimatePresence>

            {/* LOADING INDICATOR */}

            {loading && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-start gap-3"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-teal-100 bg-teal-50 text-teal-700">
                  <BrainCircuit size={19} />
                </div>

                <div className="rounded-2xl rounded-tl-sm border border-slate-200 bg-white px-4 py-3 shadow-sm">
                  <div className="flex items-center gap-2">
                    <LoaderCircle
                      size={15}
                      className="animate-spin text-teal-700"
                    />

                    <span className="text-sm text-slate-600">
                      Searching your knowledge base...
                    </span>
                  </div>

                  <div className="mt-3 flex gap-1">
                    {[0, 1, 2].map((item) => (
                      <motion.span
                        key={item}
                        animate={{ opacity: [0.3, 1, 0.3] }}
                        transition={{
                          duration: 1,
                          repeat: Infinity,
                          delay: item * 0.2,
                        }}
                        className="h-1.5 w-1.5 rounded-full bg-teal-600"
                      />
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* ERROR NOTIFICATION */}

        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mx-auto mb-2 flex w-[calc(100%-32px)] max-w-4xl items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              <AlertCircle size={17} className="mt-0.5 shrink-0" />

              <p className="flex-1">{error}</p>

              <button
                type="button"
                onClick={() => setError("")}
                aria-label="Dismiss error"
                className="text-red-500 hover:text-red-700"
              >
                <X size={16} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* MESSAGE COMPOSER */}

        <div className="border-t border-slate-200/80 bg-white px-4 py-4 sm:px-7">
          <div className="mx-auto max-w-4xl">
            <div className="rounded-2xl border border-slate-200 bg-[#F8FAF8] p-2 shadow-sm transition focus-within:border-teal-300 focus-within:ring-4 focus-within:ring-teal-50">
              <div className="flex items-end gap-2">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask anything about your documents..."
                  rows={1}
                  disabled={loading || saving}
                  className="max-h-36 min-h-[46px] flex-1 resize-none bg-transparent px-3 py-3 text-sm text-slate-800 outline-none placeholder:text-slate-400 disabled:opacity-50"
                />

                <button
                  type="button"
                  onClick={() => handleSend()}
                  disabled={!input.trim() || loading || saving}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#087F72] text-white shadow-sm shadow-teal-900/10 transition hover:bg-[#066B61] disabled:cursor-not-allowed disabled:bg-slate-300"
                  title="Search documents"
                  aria-label="Send question"
                >
                  {loading ? (
                    <LoaderCircle
                      size={18}
                      className="animate-spin"
                    />
                  ) : (
                    <Send size={17} />
                  )}
                </button>
              </div>
            </div>

            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 px-1">
              <p className="flex items-center gap-1.5 text-[10px] text-slate-400 sm:text-xs">
                <ShieldCheck size={12} />
                <span className="font-bold text-teal-700">
                  LocalMind AI
                </span>
                <span>· Document-grounded answers</span>
              </p>

              <p className="text-[10px] text-slate-400 sm:text-xs">
                Enter to search · Shift + Enter for a new line
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT EVIDENCE SIDEBAR */}

      <AnimatePresence>
        {showSources && (
          <motion.aside
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 290, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="hidden shrink-0 overflow-hidden border-l border-slate-200/80 bg-white lg:block"
          >
            <div className="h-full w-[290px] overflow-y-auto p-5">
              <div className="mb-5">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                    <Search size={16} />
                  </div>

                  <h3 className="text-sm font-bold text-slate-900">
                    Retrieved evidence
                  </h3>
                </div>

                <p className="mt-2 text-xs leading-5 text-slate-500">
                  Relevant passages retrieved from your indexed documents.
                </p>
              </div>

              {currentSources.length > 0 ? (
                <div className="space-y-3">
                  {currentSources.map((source, index) => (
                    <SourceCard
                      key={`${source.filename}-${source.page}-${index}`}
                      source={source}
                      index={index}
                      onOpenSource={handleOpenSource}
                    />
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-200 bg-[#F8FAF8] p-5 text-center">
                  <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                    <MessageSquare size={19} />
                  </div>

                  <p className="text-sm font-semibold text-slate-700">
                    No evidence yet
                  </p>

                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    Ask a question to see relevant document passages from ChromaDB.
                  </p>
                </div>
              )}

              <div className="mt-7 rounded-2xl border border-teal-100 bg-teal-50/70 p-4">
                <div className="mb-2 flex items-center gap-2 text-teal-800">
                  <ShieldCheck size={17} />
                  <p className="text-xs font-bold">
                    Private AI workspace
                  </p>
                </div>

                <p className="text-xs leading-5 text-slate-600">
                  Document retrieval uses your FastAPI backend, Gemini
                  embedding model, and local ChromaDB services.
                </p>
              </div>

              <div className="mt-3 rounded-2xl border border-slate-200 bg-white p-4">
                <div className="mb-3 flex items-center gap-2 text-slate-700">
                  <Database size={15} />
                  <p className="text-xs font-bold">Search engine</p>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-400">Retrieval</span>
                    <span className="font-semibold text-slate-700">
                      Semantic
                    </span>
                  </div>

                  <div className="flex justify-between gap-2">
                    <span className="text-slate-400">Embeddings</span>
                    <span className="font-semibold text-slate-700">
                      Gemini
                    </span>
                  </div>

                  <div className="flex justify-between gap-2">
                    <span className="text-slate-400">Vector store</span>
                    <span className="font-semibold text-slate-700">
                      ChromaDB
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* PDF SOURCE PREVIEW MODAL */}

      <AnimatePresence>
        {previewSource && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/70 p-3 backdrop-blur-sm sm:p-6"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setPreviewSource(null);
              }
            }}
          >
            <motion.section
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              role="dialog"
              aria-modal="true"
              aria-label="PDF source preview"
              className="flex h-[92vh] max-h-[900px] w-full max-w-7xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
            >
              <div className="flex shrink-0 items-center gap-3 border-b border-slate-200 px-4 py-3 sm:px-5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                  <FileText size={18} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-slate-900">
                    {previewSource.filename || "Source document"}
                  </p>

                  <p className="mt-0.5 text-xs text-slate-500">
                    {previewSource.page
                      ? `Page ${previewSource.page}`
                      : "PDF preview"}

                    {previewableSources.length > 1
                      ? ` · Source ${previewSourceIndex + 1} of ${previewableSources.length}`
                      : ""}
                  </p>
                </div>

                <a
                  href={getDocumentDownloadUrl(previewSource.document_id)}
                  target="_blank"
                  rel="noreferrer"
                  className="hidden items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 sm:inline-flex"
                >
                  <Download size={14} />
                  Download
                </a>

                <button
                  type="button"
                  onClick={() => setPreviewSource(null)}
                  aria-label="Close PDF preview"
                  className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
                >
                  <X size={19} />
                </button>
              </div>

              <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px]">
                <div className="min-h-[45vh] bg-slate-100 lg:min-h-0">
                  <iframe
                    key={`${previewSource.document_id}-${previewSource.page || 1}`}
                    title={`PDF preview: ${previewSource.filename || "source"}`}
                    src={getDocumentPreviewUrl(
                      previewSource.document_id,
                      previewSource.page || 1
                    )}
                    className="h-full min-h-[45vh] w-full border-0 lg:min-h-0"
                  />
                </div>

                <aside className="flex min-h-0 flex-col border-t border-slate-200 bg-white lg:border-l lg:border-t-0">
                  <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wide text-slate-700">
                        Retrieved evidence
                      </p>

                      <p className="mt-1 text-[11px] text-slate-400">
                        From your indexed document
                      </p>
                    </div>

                    <span className="rounded-lg bg-teal-50 px-2 py-1 text-[10px] font-bold text-teal-700">
                      {previewSource.page
                        ? `Page ${previewSource.page}`
                        : "Source"}
                    </span>
                  </div>

                  <div className="min-h-0 flex-1 overflow-y-auto p-4">
                    <div className="rounded-xl border border-teal-100 bg-teal-50/70 p-4">
                      <p className="whitespace-pre-wrap break-words text-xs leading-6 text-slate-700">
                        {previewSource.snippet ||
                          "No retrieved passage is available for this source."}
                      </p>
                    </div>

                    <p className="mt-3 text-[11px] leading-5 text-slate-400">
                      The PDF viewer opens at the cited page. The retrieved
                      passage is shown here for comparison; exact text
                      highlighting inside the browser PDF viewer is not
                      supported yet.
                    </p>
                  </div>

                  {previewableSources.length > 1 && (
                    <div className="flex shrink-0 items-center justify-between border-t border-slate-100 p-3">
                      <button
                        type="button"
                        onClick={() => navigatePreview(-1)}
                        disabled={previewSourceIndex <= 0}
                        className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        <ChevronLeft size={15} />
                        Previous
                      </button>

                      <span className="text-[10px] text-slate-400">
                        {Math.max(1, previewSourceIndex + 1)} /{" "}
                        {previewableSources.length}
                      </span>

                      <button
                        type="button"
                        onClick={() => navigatePreview(1)}
                        disabled={
                          previewSourceIndex < 0 ||
                          previewSourceIndex >= previewableSources.length - 1
                        }
                        className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        Next
                        <ChevronRight size={15} />
                      </button>
                    </div>
                  )}
                </aside>
              </div>
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
