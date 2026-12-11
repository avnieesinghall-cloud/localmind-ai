
import { useRef, useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import {
  Upload,
  FileText,
  FileCode2,
  File,
  FileType,
  FolderOpen,
  Search,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  CloudUpload,
  ShieldCheck,
  Database,
  Sparkles,
  Layers3,
  ArrowUpRight,
  HardDrive,
  FilePlus2,
  LockKeyhole,
} from 'lucide-react'

import { uploadDocument } from '../services/api'

const SUPPORTED_EXTENSIONS = [
  '.pdf', '.docx', '.txt', '.md',
  '.py', '.js', '.jsx', '.ts', '.tsx',
  '.html', '.css', '.java', '.cpp',
  '.c', '.h', '.json', '.xml', '.sql',
  '.ipynb', '.yml', '.yaml', '.sh',
  '.ps1', '.bat', '.csv',
]

const MAX_FILE_SIZE = 20 * 1024 * 1024

function getFileIcon(filename) {
  const extension = filename.split('.').pop()?.toLowerCase()

  if (['pdf', 'docx'].includes(extension)) return FileText

  if (
    ['py', 'js', 'jsx', 'ts', 'tsx', 'java', 'cpp', 'c', 'h'].includes(extension)
  ) {
    return FileCode2
  }

  if (['md', 'txt'].includes(extension)) return FileType

  return File
}

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

function getExtension(filename) {
  const lastDot = filename.lastIndexOf('.')
  return lastDot >= 0 ? filename.slice(lastDot).toLowerCase() : ''
}

function getErrorMessage(error) {
  const detail = error.response?.data?.detail

  if (typeof detail === 'string') return detail

  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg).join(', ')
  }

  if (error.code === 'ECONNABORTED') {
    return 'The upload is taking longer than expected. Check the backend and try again.'
  }

  if (error.message) {
    return error.message
  }

  if (!error.response) {
    return 'Cannot connect to LocalMind backend. Make sure FastAPI is running.'
  }

  return 'Something went wrong while processing this document.'
}

function StatCard({ icon: Icon, title, value, subtitle, accent }) {
  const accents = {
    teal: 'bg-[#E5F3EF] text-[#087F72]',
    coral: 'bg-[#FFF0E9] text-[#E47B55]',
    amber: 'bg-[#FFF5DE] text-[#B98724]',
  }

  return (
    <motion.div
      whileHover={{ y: -3 }}
      className="rounded-[22px] border border-[#E8ECE8] bg-white p-5 shadow-[0_4px_20px_rgba(25,55,45,0.035)]"
    >
      <div className="flex items-start justify-between">
        <div className={`flex h-11 w-11 items-center justify-center rounded-[14px] ${accents[accent]}`}>
          <Icon size={20} />
        </div>
        <ArrowUpRight size={17} className="text-[#B7C2BC]" />
      </div>

      <p className="mt-5 text-[28px] font-semibold tracking-tight text-[#203B33]">
        {value}
      </p>

      <p className="mt-1 text-sm font-medium text-[#52665D]">{title}</p>
      <p className="mt-1 text-xs text-[#9AA79F]">{subtitle}</p>
    </motion.div>
  )
}

export default function KnowledgeBase() {
  const fileInputRef = useRef(null)

  const [files, setFiles] = useState([])
  const [uploadedDocuments, setUploadedDocuments] = useState([])
  const [dragActive, setDragActive] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [search, setSearch] = useState('')
  const [notification, setNotification] = useState(null)
  const [indexedChunks, setIndexedChunks] = useState(0)
  const [uploadedCount, setUploadedCount] = useState(0)

  const validateFiles = (selectedFiles) => {
    const validFiles = []
    const errors = []

    Array.from(selectedFiles).forEach((file) => {
      const extension = getExtension(file.name)

      if (!SUPPORTED_EXTENSIONS.includes(extension)) {
        errors.push(`${file.name}: Unsupported file format.`)
        return
      }

      if (file.size === 0) {
        errors.push(`${file.name}: File is empty.`)
        return
      }

      if (file.size > MAX_FILE_SIZE) {
        errors.push(`${file.name}: File exceeds 20 MB.`)
        return
      }

      validFiles.push(file)
    })

    if (errors.length) {
      setNotification({
        type: 'error',
        message: errors.join(' '),
      })
    } else {
      setNotification(null)
    }

    if (validFiles.length) {
      setFiles((previous) => {
        const combined = [...previous, ...validFiles]

        return combined.filter(
          (file, index, array) =>
            array.findIndex(
              (item) =>
                item.name === file.name &&
                item.size === file.size &&
                item.lastModified === file.lastModified
            ) === index
        )
      })
    }
  }

  const handleFileSelect = (event) => {
    validateFiles(event.target.files)
    event.target.value = ''
  }

  const handleDrop = (event) => {
    event.preventDefault()
    setDragActive(false)
    validateFiles(event.dataTransfer.files)
  }

  const removeFile = (indexToRemove) => {
    setFiles((previous) =>
      previous.filter((_, index) => index !== indexToRemove)
    )
  }

  const handleUpload = async () => {
    if (!files.length || uploading) return

    setUploading(true)
    setNotification(null)

    const successfullyUploaded = []
    const failedUploads = []

    for (const file of files) {
      try {
        const result = await uploadDocument(file)

        successfullyUploaded.push({
          id: result.document_id,
          name: result.filename,
          size: formatFileSize(file.size),
          chunks: result.total_chunks,
          date: new Date().toLocaleString(),
          status: 'Indexed',
        })
      } catch (error) {
        console.error(`Upload failed for ${file.name}:`, error)
        failedUploads.push(`${file.name}: ${getErrorMessage(error)}`)
      }
    }

    if (successfullyUploaded.length) {
      setUploadedDocuments((previous) => [
        ...successfullyUploaded,
        ...previous,
      ])

      setUploadedCount((previous) => previous + successfullyUploaded.length)

      const newChunks = successfullyUploaded.reduce(
        (total, document) => total + document.chunks,
        0
      )

      setIndexedChunks((previous) => previous + newChunks)
    }

    setFiles((previous) =>
      previous.filter(
        (file) =>
          !successfullyUploaded.some((document) => document.name === file.name)
      )
    )

    if (failedUploads.length) {
      setNotification({
        type: 'error',
        message: failedUploads.join(' '),
      })
    } else {
      setNotification({
        type: 'success',
        message: `${successfullyUploaded.length} document(s) uploaded and indexed successfully!`,
      })
    }

    setUploading(false)
  }

  const filteredDocuments = uploadedDocuments.filter((document) =>
    document.name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="min-h-screen space-y-7 bg-[#F6F8F5] p-4 sm:p-6 lg:p-8">

      {/* Page heading */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center"
      >
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#DCECE5] bg-[#EAF4EF] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.13em] text-[#087F72]">
            <Sparkles size={13} />
            Knowledge management
          </div>

          <h1 className="text-3xl font-semibold tracking-tight text-[#203B33] sm:text-[38px]">
            My Knowledge<span className="text-[#087F72]">.</span>
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-6 text-[#78877E] sm:text-[15px]">
            Your personal space for documents, research and ideas.
            Everything organized in one private knowledge library.
          </p>
        </div>

        <button
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center justify-center gap-2 self-start rounded-xl bg-[#087F72] px-5 py-3 text-sm font-semibold text-white shadow-[0_6px_16px_rgba(8,127,114,0.16)] transition hover:-translate-y-0.5 hover:bg-[#066C61] sm:self-center"
        >
          <FilePlus2 size={17} />
          Add documents
        </button>
      </motion.div>

      {/* Notifications */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className={`flex items-start gap-3 rounded-2xl border p-4 ${
              notification.type === 'success'
                ? 'border-[#CBE8D8] bg-[#EDF8F0] text-[#28734B]'
                : 'border-[#F4D5D0] bg-[#FFF1EE] text-[#B64D42]'
            }`}
          >
            {notification.type === 'success' ? (
              <CheckCircle2 size={20} className="mt-0.5 shrink-0" />
            ) : (
              <AlertCircle size={20} className="mt-0.5 shrink-0" />
            )}

            <p className="flex-1 text-sm leading-6">
              {notification.message}
            </p>

            <button
              onClick={() => setNotification(null)}
              aria-label="Dismiss notification"
              className="rounded-lg p-1 transition hover:bg-black/5"
            >
              <X size={17} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          icon={FileText}
          title="Uploaded this session"
          value={uploadedCount}
          subtitle="Successfully processed documents"
          accent="teal"
        />

        <StatCard
          icon={Layers3}
          title="Newly indexed chunks"
          value={indexedChunks}
          subtitle="Text segments added to ChromaDB"
          accent="amber"
        />

        <StatCard
          icon={Database}
          title="Storage engine"
          value="ChromaDB"
          subtitle="Vector database"
          accent="coral"
        />
      </div>

      {/* Upload workspace */}
      <section className="overflow-hidden rounded-[26px] border border-[#E6ECE6] bg-white shadow-[0_5px_24px_rgba(25,55,45,0.035)]">

        <div className="flex flex-col justify-between gap-3 border-b border-[#EDF0EC] px-5 py-5 sm:flex-row sm:items-center sm:px-7">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E8F4EF] text-[#087F72]">
                <CloudUpload size={19} />
              </div>
              <h2 className="text-base font-semibold text-[#294239]">
                Upload your documents
              </h2>
            </div>

            <p className="mt-2 text-sm text-[#89968E]">
              Add files to your private local knowledge base.
            </p>
          </div>

          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#F0F7F2] px-3 py-1.5 text-xs font-medium text-[#528269]">
            <LockKeyhole size={13} />
            Private workspace
          </span>
        </div>

        <div className="p-5 sm:p-7">

          {/* Drop zone */}
          <div
            onDragOver={(event) => {
              event.preventDefault()
              setDragActive(true)
            }}
            onDragLeave={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) {
                setDragActive(false)
              }
            }}
            onDrop={handleDrop}
            className={`relative overflow-hidden rounded-[22px] border-2 border-dashed p-7 text-center transition-all duration-200 sm:p-12 ${
              dragActive
                ? 'border-[#087F72] bg-[#E9F5F0] scale-[0.995]'
                : 'border-[#D6E2D9] bg-[#FAFCF9] hover:border-[#91BFA9] hover:bg-[#F4F9F5]'
            }`}
          >
            <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-[#E6F3EB]/60 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-20 -left-12 h-48 w-48 rounded-full bg-[#FFF0E8]/70 blur-3xl" />

            <div className="relative z-10">
              <motion.div
                animate={dragActive ? { scale: 1.08, y: -4 } : { scale: 1, y: 0 }}
                className="mx-auto flex h-[72px] w-[72px] items-center justify-center rounded-[23px] bg-[#E6F3EC] text-[#087F72] shadow-sm"
              >
                <CloudUpload size={34} strokeWidth={1.7} />
              </motion.div>

              <h3 className="mt-6 text-lg font-semibold text-[#294239]">
                {dragActive
                  ? 'Drop your files here'
                  : 'Drag and drop your files here'}
              </h3>

              <p className="mt-2 text-sm text-[#89968E]">
                Or select documents from your computer.
              </p>

              <button
                onClick={() => fileInputRef.current?.click()}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#087F72] px-6 py-3 text-sm font-semibold text-white shadow-[0_5px_15px_rgba(8,127,114,0.14)] transition hover:-translate-y-0.5 hover:bg-[#066C61]"
              >
                <FolderOpen size={17} />
                Browse files
              </button>

              <div className="mx-auto mt-7 flex max-w-lg flex-wrap items-center justify-center gap-2">
                {['PDF', 'DOCX', 'TXT', 'MD', 'PY', 'JS', 'JAVA', 'JSON'].map((type) => (
                  <span
                    key={type}
                    className="rounded-lg border border-[#E8EDE8] bg-white/80 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-[#7F9085]"
                  >
                    {type}
                  </span>
                ))}
                <span className="text-[11px] text-[#9BA79F]">+ more</span>
              </div>

              <p className="mt-5 text-xs text-[#9BA79F]">
                Maximum file size: 20 MB per file
              </p>
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept={SUPPORTED_EXTENSIONS.join(',')}
            onChange={handleFileSelect}
            className="hidden"
          />

          {/* Selected files */}
          <AnimatePresence>
            {files.length > 0 && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-6 overflow-hidden"
              >
                <div className="rounded-2xl border border-[#E6ECE6] bg-[#FAFCFA] p-4 sm:p-5">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-[#294239]">
                        Selected files
                      </h3>
                      <p className="mt-1 text-xs text-[#93A097]">
                        {files.length} file(s) ready for indexing
                      </p>
                    </div>

                    <button
                      onClick={() => setFiles([])}
                      disabled={uploading}
                      className="text-xs font-semibold text-[#D16E60] transition hover:text-[#AE493F] disabled:opacity-50"
                    >
                      Clear all
                    </button>
                  </div>

                  <div className="max-h-64 space-y-2 overflow-y-auto">
                    {files.map((file, index) => {
                      const Icon = getFileIcon(file.name)

                      return (
                        <div
                          key={`${file.name}-${file.lastModified}-${index}`}
                          className="flex items-center justify-between gap-3 rounded-xl border border-[#EAEFEA] bg-white p-3"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E9F4EF] text-[#087F72]">
                              <Icon size={19} />
                            </div>

                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-[#40564B]">
                                {file.name}
                              </p>
                              <p className="mt-1 text-xs text-[#9BA79F]">
                                {formatFileSize(file.size)}
                              </p>
                            </div>
                          </div>

                          <button
                            onClick={() => removeFile(index)}
                            disabled={uploading}
                            aria-label={`Remove ${file.name}`}
                            className="rounded-lg p-2 text-[#9BA79F] transition hover:bg-[#FFF0EC] hover:text-[#D16E60] disabled:opacity-50"
                          >
                            <X size={17} />
                          </button>
                        </div>
                      )
                    })}
                  </div>

                  <button
                    onClick={handleUpload}
                    disabled={uploading}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#087F72] px-5 py-3.5 text-sm font-semibold text-white shadow-[0_5px_15px_rgba(8,127,114,0.14)] transition hover:bg-[#066C61] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {uploading ? (
                      <>
                        <Loader2 size={18} className="animate-spin" />
                        Processing and indexing...
                      </>
                    ) : (
                      <>
                        <Upload size={18} />
                        Upload and index documents
                      </>
                    )}
                  </button>

                  {uploading && (
                    <p className="mt-3 text-center text-xs text-[#91A097]">
                      Extracting text, generating embeddings and storing chunks locally.
                      Please keep this page open.
                    </p>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Document library */}
      <section>
        <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.13em] text-[#087F72]">
              <HardDrive size={14} />
              Your workspace
            </div>

            <h2 className="text-xl font-semibold tracking-tight text-[#294239]">
              Uploaded documents
            </h2>

            <p className="mt-1 text-sm text-[#89968E]">
              Documents uploaded during this session.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              size={17}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9AA79F]"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search your documents..."
              className="w-full rounded-xl border border-[#E4EAE4] bg-white py-3 pl-10 pr-4 text-sm text-[#40564B] outline-none transition placeholder:text-[#AAB4AD] focus:border-[#83B8A1] focus:ring-4 focus:ring-[#E8F3EC]"
            />
          </div>
        </div>

        <div className="overflow-hidden rounded-[22px] border border-[#E6ECE6] bg-white shadow-[0_4px_20px_rgba(25,55,45,0.03)]">
          {filteredDocuments.length > 0 ? (
            <div className="divide-y divide-[#EFF2EE]">
              {filteredDocuments.map((document, index) => {
                const Icon = getFileIcon(document.name)

                return (
                  <motion.div
                    key={document.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.04 }}
                    className="flex items-center justify-between gap-3 p-4 transition hover:bg-[#FAFCFA] sm:px-5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-[#E9F4EF] text-[#087F72]">
                        <Icon size={21} />
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#40564B]">
                          {document.name}
                        </p>
                        <p className="mt-1 text-xs text-[#9BA79F]">
                          {document.size} · {document.chunks} chunks · {document.date}
                        </p>
                      </div>
                    </div>

                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#EDF7F0] px-3 py-1.5 text-[11px] font-semibold text-[#43845C]">
                      <CheckCircle2 size={13} />
                      {document.status}
                    </span>
                  </motion.div>
                )
              })}
            </div>
          ) : (
            <div className="px-5 py-14 text-center">
              <div className="mx-auto flex h-[66px] w-[66px] items-center justify-center rounded-[21px] bg-[#EDF4EF] text-[#7B9D87]">
                {search ? <Search size={27} /> : <FolderOpen size={28} />}
              </div>

              <h3 className="mt-5 font-semibold text-[#40564B]">
                {search
                  ? 'No matching documents'
                  : 'Your knowledge library is empty'}
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#9AA79F]">
                {search
                  ? 'Try searching with a different document name.'
                  : 'Upload your first document to start building your personal knowledge base.'}
              </p>

              {!search && (
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl border border-[#CFE3D7] bg-[#F2F8F4] px-4 py-2.5 text-sm font-semibold text-[#087F72] transition hover:bg-[#E7F3EB]"
                >
                  <Upload size={16} />
                  Upload your first document
                </button>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Privacy card */}
      <div className="overflow-hidden rounded-[22px] border border-[#DDEBE0] bg-[#EEF6F0] p-5 sm:p-6">
        <div className="flex items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-white text-[#087F72] shadow-sm">
            <ShieldCheck size={22} />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-semibold text-[#315C43]">
                Your documents stay local
              </h3>

              <span className="rounded-full bg-[#DCEFE2] px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-[#47805B]">
                Local-first
              </span>
            </div>

            <p className="mt-2 max-w-3xl text-xs leading-6 text-[#698575]">
              LocalMind processes documents through your FastAPI backend,
              Gemini API, and local ChromaDB vector store. Uploaded files are stored in your
              project's local storage directory.
            </p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="flex flex-col items-center justify-between gap-3 border-t border-[#E4EAE4] pt-6 text-xs text-[#A0AAA3] sm:flex-row">
        <p>© 2026 LocalMind AI. Your knowledge, your control.</p>

        <p className="flex items-center gap-2">
          <ShieldCheck size={14} className="text-[#7EA78B]" />
          Local-first document processing
        </p>
      </footer>
    </div>
  )
}
