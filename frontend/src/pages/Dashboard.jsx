
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  BrainCircuit,
  Cpu,
  Database,
  FileCode2,
  FileText,
  FolderOpen,
  Layers3,
  MessageSquare,
  MoreHorizontal,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  UploadCloud,
  Zap,
} from "lucide-react";

import { getSystemStatus } from "../services/api";

// Demo content: replace with live document and collection API data later.
const recentDocuments = [
  {
    name: "Research Paper",
    description: "Research Materials",
    type: "PDF",
    color: "bg-rose-50 text-rose-600",
    icon: FileText,
  },
  {
    name: "Development Notes",
    description: "Development",
    type: "DOCX",
    color: "bg-sky-50 text-sky-600",
    icon: FileCode2,
  },
  {
    name: "Study Materials",
    description: "Academic Resources",
    type: "PDF",
    color: "bg-amber-50 text-amber-600",
    icon: BookOpen,
  },
];

const collections = [
  {
    name: "Research Papers",
    description: "Academic research and references",
    count: "01",
    color: "bg-rose-50 text-rose-600",
    icon: BookOpen,
  },
  {
    name: "Development",
    description: "Code, documentation and ideas",
    count: "02",
    color: "bg-sky-50 text-sky-600",
    icon: FileCode2,
  },
  {
    name: "Study Materials",
    description: "Notes and learning resources",
    count: "03",
    color: "bg-amber-50 text-amber-600",
    icon: Layers3,
  },
];

// --------------------------------------------------
// SECTION HEADING
// --------------------------------------------------

function SectionHeading({ eyebrow, title, action }) {
  return (
    <div className="mb-5 flex items-end justify-between gap-3">
      <div>
        {eyebrow && (
          <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.19em] text-[#89958F]">
            {eyebrow}
          </p>
        )}

        <h2 className="text-lg font-semibold tracking-tight text-[#20342F]">
          {title}
        </h2>
      </div>

      {action}
    </div>
  );
}

// --------------------------------------------------
// STAT CARD
// --------------------------------------------------

function StatCard({
  label,
  value,
  detail,
  icon: Icon,
  accent,
  delay = 0,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay }}
      className="group rounded-2xl border border-[#E9EEEA] bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#C9DDD5] hover:shadow-[0_16px_35px_rgba(31,65,53,0.07)]"
    >
      <div className="flex items-start justify-between">
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl ${accent}`}
        >
          <Icon size={19} />
        </div>

        <MoreHorizontal size={19} className="text-[#B1BBB5]" />
      </div>

      <div className="mt-6">
        <p className="text-sm font-medium text-[#84918A]">{label}</p>

        <p className="mt-1 text-3xl font-semibold tracking-tight text-[#20342F]">
          {value}
        </p>

        <p className="mt-2 text-xs text-[#96A19B]">{detail}</p>
      </div>
    </motion.div>
  );
}

// --------------------------------------------------
// SYSTEM STATUS ITEM
// --------------------------------------------------

function ServiceStatus({ name, description, status, icon: Icon }) {
  const connected = status === "connected";
  const checking = status === null || status === undefined;

  return (
    <div className="flex items-center justify-between gap-3 py-3">
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F2F6F3] text-[#58766B]">
          <Icon size={17} />
        </div>

        <div className="min-w-0">
          <p className="text-sm font-medium text-[#34463F]">{name}</p>
          <p className="truncate text-xs text-[#96A19B]">
            {description}
          </p>
        </div>
      </div>

      <span
        className={`flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
          connected
            ? "bg-emerald-50 text-emerald-700"
            : checking
              ? "bg-amber-50 text-amber-700"
              : "bg-rose-50 text-rose-600"
        }`}
      >
        <span
          className={`h-1.5 w-1.5 rounded-full ${
            connected
              ? "bg-emerald-500"
              : checking
                ? "bg-amber-500"
                : "bg-rose-500"
          }`}
        />

        {connected
          ? "Connected"
          : checking
            ? "Checking"
            : "Offline"}
      </span>
    </div>
  );
}

// --------------------------------------------------
// DOCUMENT ITEM
// --------------------------------------------------

function DocumentItem({ document, index }) {
  const Icon = document.icon;

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.07 }}
      className="group flex items-center gap-3 rounded-xl px-3 py-3 transition hover:bg-[#F7F9F7]"
    >
      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${document.color}`}
      >
        <Icon size={19} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-[#34463F]">
          {document.name}
        </p>

        <p className="mt-0.5 text-xs text-[#96A19B]">
          {document.description}
        </p>
      </div>

      <span className="rounded-md bg-[#F3F6F3] px-2 py-1 text-[9px] font-bold tracking-wide text-[#89958F]">
        {document.type}
      </span>

      <button
        type="button"
        aria-label={`More options for ${document.name}`}
        className="text-[#B0BBB4] opacity-0 transition group-hover:opacity-100"
      >
        <MoreHorizontal size={18} />
      </button>
    </motion.div>
  );
}

// --------------------------------------------------
// COLLECTION CARD
// --------------------------------------------------

function CollectionCard({ collection, index }) {
  const Icon = collection.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08 }}
      className="group rounded-2xl border border-[#E9EEEA] bg-white p-4 transition-all duration-300 hover:-translate-y-1 hover:border-[#CBDDD4] hover:shadow-[0_14px_30px_rgba(31,65,53,0.06)]"
    >
      <div className="flex items-start justify-between">
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl ${collection.color}`}
        >
          <Icon size={19} />
        </div>

        <MoreHorizontal size={18} className="text-[#B0BBB4]" />
      </div>

      <h3 className="mt-5 text-sm font-semibold text-[#34463F]">
        {collection.name}
      </h3>

      <p className="mt-1 text-xs text-[#96A19B]">
        {collection.description}
      </p>

      <div className="mt-4 flex items-center justify-between border-t border-[#F0F3F0] pt-3">
        <span className="text-[11px] text-[#96A19B]">
          Documents
        </span>

        <span className="text-xs font-semibold text-[#34463F]">
          {collection.count}
        </span>
      </div>
    </motion.div>
  );
}

// --------------------------------------------------
// DASHBOARD
// --------------------------------------------------

export default function Dashboard() {
  const [systemStatus, setSystemStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Fetch actual backend status.
  const fetchStatus = useCallback(async (manual = false) => {
    if (manual) setRefreshing(true);

    try {
      const response = await getSystemStatus();

      // Handles both direct JSON and Axios-style responses.
      setSystemStatus(response?.data ?? response);
    } catch (error) {
      console.error("Unable to fetch system status:", error);
      setSystemStatus(null);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Initial load and automatic refresh.
  useEffect(() => {
    let active = true;

    const loadStatus = async () => {
      try {
        const response = await getSystemStatus();
        if (active) {
          setSystemStatus(response?.data ?? response);
        }
      } catch (error) {
        console.error("Unable to fetch system status:", error);
        if (active) {
          setSystemStatus(null);
        }
      } finally {
        if (active) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    };

    loadStatus();

    const interval = setInterval(() => {
      loadStatus();
    }, 10000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  // Filter documents.
  const filteredDocuments = useMemo(() => {
    return recentDocuments.filter((document) =>
      document.name
        .toLowerCase()
        .includes(searchQuery.toLowerCase())
    );
  }, [searchQuery]);

  // ------------------------------------------------
  // CORRECT API STATUS MAPPING
  // Backend returns strings, not nested objects.
  // Example: { backend: "connected" }
  // ------------------------------------------------

  const backendConnected = systemStatus?.backend === "connected";
  const aiConnected =
    (systemStatus?.gemini ?? systemStatus?.ollama) === "connected";
  const chromaConnected = systemStatus?.chroma === "connected";

  const indexedChunks = systemStatus?.indexed_chunks ?? "—";

  const modelNames =
    systemStatus?.gemini_models ?? systemStatus?.ollama_models ?? [];

  const modelCount = Array.isArray(modelNames)
    ? modelNames.length
    : 0;

  const onlineServices = [
    backendConnected,
    aiConnected,
    chromaConnected,
  ].filter(Boolean).length;

  const servicePercentage = (onlineServices / 3) * 100;

  return (
    <main className="min-h-screen bg-[#F6F8F5] px-4 py-6 text-[#20342F] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1450px] space-y-8">

        {/* HEADER */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#87958D]">
              <span className="h-2 w-2 rounded-full bg-[#8BCB9E]" />
              Private AI Workspace
            </div>

            <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
              Workspace overview
            </h1>

            <p className="mt-1 text-sm text-[#89968F]">
              Your knowledge, connected and ready to explore.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => fetchStatus(true)}
              disabled={refreshing}
              className="flex h-10 items-center gap-2 rounded-xl border border-[#E3EAE4] bg-white px-3 text-xs font-semibold text-[#61746A] transition hover:bg-[#F1F6F1] disabled:opacity-50"
            >
              <RefreshCw
                size={14}
                className={refreshing ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <Link
              to="/knowledge"
              className="flex h-10 items-center gap-2 rounded-xl bg-[#087F72] px-4 text-xs font-semibold text-white shadow-sm transition hover:bg-[#066B60]"
            >
              <Plus size={15} />
              Add documents
            </Link>
          </div>
        </header>

        {/* HERO SECTION */}
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative isolate overflow-hidden rounded-[28px] border border-[#E3EDE5] bg-gradient-to-br from-[#E6F5ED] via-[#F3F8F0] to-[#FFF0E7] p-6 sm:p-9"
        >
          <div className="pointer-events-none absolute -right-10 -top-24 -z-10 h-72 w-72 rounded-full bg-[#B7E8D0]/60 blur-3xl" />

          <div className="pointer-events-none absolute -bottom-32 right-1/4 -z-10 h-64 w-64 rounded-full bg-[#FFD5BD]/60 blur-3xl" />

          <div className="relative grid items-center gap-8 lg:grid-cols-[1fr_300px]">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/70 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#42836A]">
                <Sparkles size={13} />
                Your personal knowledge engine
              </div>

              <h2 className="mt-5 max-w-xl text-3xl font-semibold leading-[1.12] tracking-[-0.045em] text-[#203B32] sm:text-5xl">
                Think clearly.
                <br />
                <span className="text-[#087F72]">
                  Find everything.
                </span>
              </h2>

              <p className="mt-4 max-w-lg text-sm leading-7 text-[#71857A]">
                Bring your documents into one private workspace.
                Ask questions, discover connections and get answers
                grounded in your own knowledge.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  to="/chat"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#087F72] px-5 py-3 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(8,127,114,0.18)] transition hover:-translate-y-0.5 hover:bg-[#066B60]"
                >
                  <MessageSquare size={16} />
                  Open AI Assistant
                  <ArrowUpRight size={15} />
                </Link>

                <Link
                  to="/knowledge"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/90 bg-white/75 px-5 py-3 text-sm font-semibold text-[#48685A] transition hover:bg-white"
                >
                  <UploadCloud size={16} />
                  Upload files
                </Link>
              </div>
            </div>

            {/* AI ARTWORK */}
            <div className="relative hidden lg:block">
              <div className="relative mx-auto flex h-60 w-60 items-center justify-center">
                <div className="absolute inset-2 rounded-full border border-[#A9D9C2]/60" />

                <div className="absolute inset-8 rounded-full border border-[#A9D9C2]/60" />

                <div className="absolute inset-14 rounded-full bg-white/50 shadow-inner" />

                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{
                    duration: 35,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                  className="absolute inset-0"
                >
                  <span className="absolute left-1/2 top-0 h-3 w-3 rounded-full bg-[#F28A69]" />

                  <span className="absolute bottom-7 right-5 h-2.5 w-2.5 rounded-full bg-[#D6A943]" />

                  <span className="absolute bottom-10 left-3 h-2 w-2 rounded-full bg-[#087F72]" />
                </motion.div>

                <div className="relative flex h-24 w-24 items-center justify-center rounded-[28px] bg-[#087F72] text-white shadow-[0_18px_40px_rgba(8,127,114,0.25)]">
                  <BrainCircuit size={46} strokeWidth={1.35} />
                </div>

                <div className="absolute -right-2 top-9 rounded-xl border border-white bg-white/90 px-3 py-2 shadow-lg">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#48685A]">
                    <Zap size={13} className="text-[#D6A943]" />
                    Local AI
                  </div>
                </div>

                <div className="absolute -bottom-1 left-0 rounded-xl border border-white bg-white/90 px-3 py-2 shadow-lg">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#48685A]">
                    <ShieldCheck size={13} className="text-[#087F72]" />
                    Private by design
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.section>

        {/* STATISTICS */}
        <section>
          <SectionHeading
            eyebrow="Your workspace"
            title="At a glance"
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Indexed chunks"
              value={indexedChunks}
              detail="Knowledge stored in your database"
              icon={Layers3}
              accent="bg-[#E3F3EA] text-[#087F72]"
              delay={0.05}
            />

            <StatCard
              label="Collections"
              value="03"
              detail="Organize your knowledge"
              icon={FolderOpen}
              accent="bg-[#FFF0E6] text-[#DC805B]"
              delay={0.1}
            />

            <StatCard
              label="AI models"
              value={loading ? "..." : modelCount}
              detail="Models detected by the system"
              icon={Cpu}
              accent="bg-[#EEF0FC] text-[#737CC0]"
              delay={0.15}
            />

            <StatCard
              label="Services online"
              value={`${onlineServices}/3`}
              detail="Backend · AI · Vector database"
              icon={Activity}
              accent="bg-[#FFF5DC] text-[#B58B35]"
              delay={0.2}
            />
          </div>
        </section>

        {/* DOCUMENTS AND SYSTEM HEALTH */}
        <div className="grid gap-7 xl:grid-cols-[1.55fr_0.85fr]">

          {/* RECENT DOCUMENTS */}
          <section className="rounded-2xl border border-[#E9EEEA] bg-white p-5 sm:p-6">
            <SectionHeading
              eyebrow="Knowledge library"
              title="Recent documents"
              action={
                <Link
                  to="/knowledge"
                  className="flex items-center gap-1 text-xs font-semibold text-[#087F72] hover:underline"
                >
                  View library
                  <ArrowRight size={14} />
                </Link>
              }
            />

            <div className="relative mb-4">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A0AAA3]"
              />

              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search recent documents..."
                className="h-11 w-full rounded-xl border border-[#E9EEEA] bg-[#FAFCFA] pl-10 pr-4 text-sm text-[#34463F] outline-none transition placeholder:text-[#ADB7B0] focus:border-[#8BC6AE] focus:ring-2 focus:ring-[#DDF1E5]"
              />
            </div>

            <div className="divide-y divide-[#F0F3F0]">
              {filteredDocuments.length > 0 ? (
                filteredDocuments.map((document, index) => (
                  <DocumentItem
                    key={document.name}
                    document={document}
                    index={index}
                  />
                ))
              ) : (
                <div className="py-10 text-center text-sm text-[#96A19B]">
                  No matching sample documents.
                </div>
              )}
            </div>

            <Link
              to="/knowledge"
              className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-dashed border-[#C8DAD0] bg-[#F8FBF8] py-3 text-xs font-semibold text-[#668376] transition hover:border-[#087F72] hover:text-[#087F72]"
            >
              <Plus size={15} />
              Add another document
            </Link>
          </section>

          {/* SYSTEM HEALTH */}
          <section className="rounded-2xl border border-[#E9EEEA] bg-white p-5 sm:p-6">
            <SectionHeading
              eyebrow="Infrastructure"
              title="System health"
              action={
                <button
                  type="button"
                  onClick={() => fetchStatus(true)}
                  disabled={refreshing}
                  aria-label="Refresh system health"
                  className="rounded-lg p-2 text-[#91A098] transition hover:bg-[#F1F6F1] hover:text-[#087F72]"
                >
                  <RefreshCw
                    size={16}
                    className={refreshing ? "animate-spin" : ""}
                  />
                </button>
              }
            />

            <div className="divide-y divide-[#F0F3F0]">
              <ServiceStatus
                name="FastAPI Backend"
                description="Application server"
                status={
                  loading
                    ? null
                    : systemStatus?.backend ?? "disconnected"
                }
                icon={Database}
              />

              <ServiceStatus
                name="Gemini AI"
                description="Gemini language & embedding models"
                status={
                  loading
                    ? null
                    : (systemStatus?.gemini ?? systemStatus?.ollama) ?? "disconnected"
                }
                icon={Cpu}
              />

              <ServiceStatus
                name="ChromaDB"
                description="Vector storage and retrieval"
                status={
                  loading
                    ? null
                    : systemStatus?.chroma ?? "disconnected"
                }
                icon={Database}
              />
            </div>

            <div className="mt-5 rounded-xl bg-[#F5F8F5] p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#64766C]">
                  Local AI infrastructure
                </span>

                <span className="text-[10px] text-[#95A29A]">
                  Auto refresh · 10s
                </span>
              </div>

              <div className="mt-3 flex items-center gap-2">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#E4EBE5]">
                  <div
                    className="h-full rounded-full bg-[#087F72] transition-all duration-500"
                    style={{
                      width: `${servicePercentage}%`,
                    }}
                  />
                </div>

                <span className="text-xs font-bold text-[#58766B]">
                  {onlineServices}/3
                </span>
              </div>
            </div>

            {/* MODEL LIST */}
            <div className="mt-5">
              <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.16em] text-[#89958F]">
                Detected models
              </p>

              <div className="space-y-2">
                {modelNames.length > 0 ? (
                  modelNames.map((model) => (
                    <div
                      key={model}
                      className="flex items-center gap-2 rounded-lg bg-[#FAFCFA] px-3 py-2"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-[#087F72]" />

                      <span className="text-xs font-medium text-[#61746A]">
                        {model}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-[#A0AAA3]">
                    No models detected.
                  </p>
                )}
              </div>
            </div>
          </section>
        </div>

        {/* COLLECTIONS */}
        <section>
          <SectionHeading
            eyebrow="Organize your knowledge"
            title="Your collections"
            action={
              <Link
                to="/knowledge"
                className="flex items-center gap-1 text-xs font-semibold text-[#087F72] hover:underline"
              >
                Explore collections
                <ArrowRight size={14} />
              </Link>
            }
          />

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {collections.map((collection, index) => (
              <CollectionCard
                key={collection.name}
                collection={collection}
                index={index}
              />
            ))}
          </div>
        </section>

        {/* AI ASSISTANT BANNER */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-2xl border border-[#DCECE3] bg-[#EAF5EF] p-6 sm:p-8"
        >
          <div className="absolute -right-16 -top-24 h-64 w-64 rounded-full bg-[#B8E4CE]/60 blur-3xl" />

          <div className="relative flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div className="max-w-xl">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#48816B]">
                <Sparkles size={14} />
                Meet your AI assistant
              </div>

              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-[#203B32]">
                Your documents have answers.
              </h2>

              <p className="mt-2 text-sm leading-6 text-[#74877D]">
                Ask questions about your uploaded documents and get
                contextual responses with supporting source citations.
              </p>
            </div>

            <Link
              to="/chat"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#087F72] px-5 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-[#066B60]"
            >
              Start a conversation
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </motion.section>

        {/* FOOTER */}
        <footer className="flex flex-col items-center justify-between gap-3 border-t border-[#E6ECE7] py-5 text-center sm:flex-row sm:text-left">
          <div className="flex items-center gap-2 text-xs text-[#87958D]">
            <ShieldCheck size={16} className="text-[#087F72]" />
            Your knowledge stays on your device.
          </div>

          <div className="flex items-center gap-4 text-[11px] text-[#A0AAA3]">
            <span>LocalMind AI</span>
            <span>•</span>
            <span>Private by design</span>
            <span>•</span>
            <span>Built for focused work</span>
          </div>
        </footer>
      </div>
    </main>
  );
}
