
import { useState } from 'react'
import { motion } from 'motion/react'
import {
  Settings as SettingsIcon,
  BrainCircuit,
  Database,
  ShieldCheck,
  HardDrive,
  SlidersHorizontal,
  Server,
  RefreshCw,
  Save,
  CheckCircle2,
  AlertCircle,
  Download,
  Info,
  FileText,
  ChevronRight,
} from 'lucide-react'

import Button from '../components/common/Button'

const initialSettings = {
  chatModel: 'llama3.2',
  embeddingModel: 'nomic-embed-text',
  temperature: 0.7,
  chunkSize: 1000,
  chunkOverlap: 200,
  topK: 5,
  citations: true,
  localProcessing: true,
  conversationHistory: true,
  autoIndex: false,
  hybridSearch: true,
  reranking: false,
}

function SettingRow({ title, description, children }) {
  return (
    <div className="flex flex-col justify-between gap-4 border-b border-white/[0.06] py-5 last:border-0 sm:flex-row sm:items-center">
      <div className="max-w-md">
        <p className="text-xs font-medium text-slate-200">{title}</p>
        <p className="mt-1 text-[11px] leading-5 text-slate-500">
          {description}
        </p>
      </div>

      <div className="shrink-0">{children}</div>
    </div>
  )
}

function Toggle({ enabled, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      onClick={() => onChange(!enabled)}
      className={`relative h-6 w-11 rounded-full transition-colors ${
        enabled ? 'bg-violet-600' : 'bg-slate-700'
      }`}
    >
      <span
        className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition-transform ${
          enabled ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  )
}

function SectionCard({ icon: Icon, title, description, children }) {
  return (
    <section className="rounded-2xl border border-white/[0.07] bg-[#11111b] p-5 sm:p-6">
      <div className="mb-2 flex items-center gap-3">
        <div className="rounded-xl bg-violet-500/10 p-2.5">
          <Icon size={19} className="text-violet-400" />
        </div>

        <div>
          <h2 className="text-sm font-semibold text-white">{title}</h2>
          <p className="mt-1 text-[10px] text-slate-500">{description}</p>
        </div>
      </div>

      {children}
    </section>
  )
}

export default function Settings() {
  const [settings, setSettings] = useState(initialSettings)
  const [saved, setSaved] = useState(false)
  const [showAdvanced, setShowAdvanced] = useState(false)

  const updateSetting = (key, value) => {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }))

    setSaved(false)
  }

  const saveSettings = () => {
    try {
      localStorage.setItem('localmind-settings', JSON.stringify(settings))
      setSaved(true)
    } catch {
      setSaved(false)
    }
  }

  const resetSettings = () => {
    setSettings(initialSettings)
    setSaved(false)
  }

  return (
    <div className="space-y-8">

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
      >
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs text-violet-400">
            <SettingsIcon size={15} />
            WORKSPACE / SETTINGS
          </div>

          <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Settings
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Configure your AI models, privacy and knowledge workspace.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={resetSettings}>
            <RefreshCw size={15} />
            Reset
          </Button>

          <Button onClick={saveSettings}>
            {saved ? <CheckCircle2 size={16} /> : <Save size={16} />}
            {saved ? 'Saved' : 'Save changes'}
          </Button>
        </div>
      </motion.div>

      {/* Local environment status */}
      <section className="relative overflow-hidden rounded-2xl border border-violet-500/15 bg-gradient-to-r from-[#20163a] to-[#11111b] p-5 sm:p-6">
        <div className="absolute -right-10 -top-16 h-48 w-48 rounded-full bg-violet-500/10 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-500/15">
              <BrainCircuit size={25} className="text-violet-400" />
            </div>

            <div>
              <h2 className="text-sm font-semibold text-white">
                Local AI environment
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                Configure your private AI infrastructure.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-amber-500/15 bg-amber-500/[0.06] px-4 py-3">
            <AlertCircle size={16} className="text-amber-400" />

            <div>
              <p className="text-[10px] font-medium text-amber-400">
                Backend not connected
              </p>
              <p className="mt-1 text-[9px] text-slate-500">
                Setup required
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* AI configuration */}
      <SectionCard
        icon={BrainCircuit}
        title="AI model configuration"
        description="Choose the models that will power your knowledge assistant."
      >
        <div className="mt-4">
          <SettingRow
            title="Chat model"
            description="Model responsible for generating answers from retrieved context."
          >
            <select
              value={settings.chatModel}
              onChange={(e) => updateSetting('chatModel', e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#1a1a27] px-3 py-2.5 text-xs text-slate-200 outline-none focus:border-violet-500/40 sm:w-52"
            >
              <option value="llama3.2">Llama 3.2</option>
              <option value="mistral">Mistral</option>
              <option value="gemma2">Gemma 2</option>
              <option value="phi3">Phi 3</option>
            </select>
          </SettingRow>

          <SettingRow
            title="Embedding model"
            description="Converts document text into vectors for semantic search."
          >
            <select
              value={settings.embeddingModel}
              onChange={(e) => updateSetting('embeddingModel', e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#1a1a27] px-3 py-2.5 text-xs text-slate-200 outline-none focus:border-violet-500/40 sm:w-52"
            >
              <option value="nomic-embed-text">Nomic Embed Text</option>
              <option value="all-minilm">All-MiniLM</option>
              <option value="mxbai-embed-large">Mxbai Embed Large</option>
            </select>
          </SettingRow>

          <SettingRow
            title="Temperature"
            description="Controls the creativity of AI-generated responses."
          >
            <div className="w-52">
              <div className="mb-2 flex justify-between text-[10px] text-slate-500">
                <span>Precise</span>
                <span className="font-semibold text-violet-400">
                  {settings.temperature.toFixed(1)}
                </span>
                <span>Creative</span>
              </div>

              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={settings.temperature}
                onChange={(e) =>
                  updateSetting('temperature', Number(e.target.value))
                }
                className="w-full accent-violet-500"
              />
            </div>
          </SettingRow>
        </div>
      </SectionCard>

      {/* RAG configuration */}
      <SectionCard
        icon={SlidersHorizontal}
        title="RAG pipeline settings"
        description="Control how documents are divided, retrieved and searched."
      >
        <div className="mt-4">
          <SettingRow
            title="Chunk size"
            description="Maximum approximate text characters in each document chunk."
          >
            <input
              type="number"
              min="100"
              max="5000"
              value={settings.chunkSize}
              onChange={(e) =>
                updateSetting('chunkSize', Number(e.target.value))
              }
              className="w-28 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-xs text-white outline-none focus:border-violet-500/40"
            />
          </SettingRow>

          <SettingRow
            title="Chunk overlap"
            description="Overlapping characters retained between adjacent chunks."
          >
            <input
              type="number"
              min="0"
              max="1000"
              value={settings.chunkOverlap}
              onChange={(e) =>
                updateSetting('chunkOverlap', Number(e.target.value))
              }
              className="w-28 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-xs text-white outline-none focus:border-violet-500/40"
            />
          </SettingRow>

          <SettingRow
            title="Top-K retrieval"
            description="Number of relevant document chunks retrieved for each question."
          >
            <select
              value={settings.topK}
              onChange={(e) => updateSetting('topK', Number(e.target.value))}
              className="w-28 rounded-xl border border-white/10 bg-[#1a1a27] px-3 py-2.5 text-xs text-slate-200 outline-none"
            >
              {[3, 5, 8, 10, 15].map((value) => (
                <option key={value} value={value}>
                  {value} chunks
                </option>
              ))}
            </select>
          </SettingRow>

          <SettingRow
            title="Hybrid search"
            description="Combine semantic and keyword-based retrieval."
          >
            <Toggle
              enabled={settings.hybridSearch}
              onChange={(value) => updateSetting('hybridSearch', value)}
            />
          </SettingRow>

          <SettingRow
            title="Reranking"
            description="Reorder retrieved passages by relevance before generating an answer."
          >
            <Toggle
              enabled={settings.reranking}
              onChange={(value) => updateSetting('reranking', value)}
            />
          </SettingRow>

          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="mt-4 flex items-center gap-2 text-xs font-medium text-violet-400 hover:text-violet-300"
          >
            <ChevronRight
              size={15}
              className={`transition-transform ${showAdvanced ? 'rotate-90' : ''}`}
            />
            {showAdvanced ? 'Hide advanced settings' : 'Show advanced settings'}
          </button>

          {showAdvanced && (
            <div className="mt-3 rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
              <p className="text-xs font-medium text-white">
                Advanced retrieval configuration
              </p>

              <p className="mt-2 text-[10px] leading-5 text-slate-500">
                Advanced settings will be passed to the retrieval service
                when the backend is connected. Actual retrieval behavior
                is not configured by this frontend yet.
              </p>
            </div>
          )}
        </div>
      </SectionCard>

      {/* Privacy settings */}
      <SectionCard
        icon={ShieldCheck}
        title="Privacy and security"
        description="Control how your documents and conversations are handled."
      >
        <div className="mt-4">
          <SettingRow
            title="Local processing preference"
            description="Prefer local AI processing rather than external AI APIs."
          >
            <Toggle
              enabled={settings.localProcessing}
              onChange={(value) => updateSetting('localProcessing', value)}
            />
          </SettingRow>

          <SettingRow
            title="Show source citations"
            description="Enable source references in AI responses."
          >
            <Toggle
              enabled={settings.citations}
              onChange={(value) => updateSetting('citations', value)}
            />
          </SettingRow>

          <SettingRow
            title="Conversation history"
            description="Keep chat history in your local workspace."
          >
            <Toggle
              enabled={settings.conversationHistory}
              onChange={(value) =>
                updateSetting('conversationHistory', value)
              }
            />
          </SettingRow>

          <SettingRow
            title="Automatic indexing"
            description="Automatically index supported files after they are uploaded."
          >
            <Toggle
              enabled={settings.autoIndex}
              onChange={(value) => updateSetting('autoIndex', value)}
            />
          </SettingRow>
        </div>
      </SectionCard>

      {/* Storage information */}
      <div className="grid gap-5 lg:grid-cols-2">

        <SectionCard
          icon={HardDrive}
          title="Storage information"
          description="Overview of your local knowledge storage."
        >
          <div className="mt-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs text-slate-400">
                Storage usage
              </span>

              <span className="text-xs font-semibold text-white">
                Not available
              </span>
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
              <div className="h-full w-0 rounded-full bg-violet-500" />
            </div>

            <div className="mt-4 space-y-4">
              {[
                { icon: FileText, label: 'Documents', value: 'Not connected' },
                { icon: Database, label: 'Vector database', value: 'Not connected' },
                { icon: Server, label: 'Local model storage', value: 'Not connected' },
              ].map((item) => {
                const Icon = item.icon

                return (
                  <div key={item.label} className="flex items-center gap-3">
                    <Icon size={16} className="text-slate-500" />

                    <span className="flex-1 text-xs text-slate-400">
                      {item.label}
                    </span>

                    <span className="text-[10px] text-slate-600">
                      {item.value}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        </SectionCard>

        <SectionCard
          icon={Server}
          title="System information"
          description="Your LocalMind installation overview."
        >
          <div className="mt-5 space-y-4">
            {[
              ['Application', 'LocalMind AI'],
              ['Frontend', 'React + Vite'],
              ['Styling', 'Tailwind CSS'],
              ['Animations', 'Motion'],
              ['Backend', 'FastAPI · Pending'],
              ['AI runtime', 'Ollama · Pending'],
              ['Vector database', 'ChromaDB · Pending'],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between gap-3">
                <span className="text-xs text-slate-500">{label}</span>
                <span className="text-right text-[10px] text-slate-300">
                  {value}
                </span>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      {/* Data management */}
      <SectionCard
        icon={Database}
        title="Data management"
        description="Manage your workspace information and configuration."
      >
        <div className="mt-4">
          <SettingRow
            title="Export configuration"
            description="Download your current LocalMind frontend settings as JSON."
          >
            <Button
              variant="secondary"
              onClick={() => {
                const blob = new Blob(
                  [JSON.stringify(settings, null, 2)],
                  { type: 'application/json' }
                )

                const url = URL.createObjectURL(blob)
                const link = document.createElement('a')
                link.href = url
                link.download = 'localmind-settings.json'
                link.click()
                URL.revokeObjectURL(url)
              }}
            >
              <Download size={14} />
              Export
            </Button>
          </SettingRow>

          <SettingRow
            title="Reset preferences"
            description="Restore the default settings for this interface."
          >
            <Button variant="secondary" onClick={resetSettings}>
              <RefreshCw size={14} />
              Restore defaults
            </Button>
          </SettingRow>
        </div>
      </SectionCard>

      {/* Information */}
      <div className="flex items-start gap-3 rounded-xl border border-blue-500/10 bg-blue-500/[0.04] p-4">
        <Info size={17} className="mt-0.5 shrink-0 text-blue-400" />

        <div>
          <p className="text-xs font-medium text-blue-300">
            Configuration note
          </p>

          <p className="mt-1 text-[10px] leading-5 text-slate-500">
            These are frontend preferences stored in your browser.
            They do not install AI models, configure Ollama, change
            ChromaDB or modify backend processing yet. We will connect
            these settings to the Python backend during integration.
          </p>
        </div>
      </div>

      {/* Save bar */}
      <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-white/[0.07] bg-[#11111b] p-4 sm:flex-row sm:items-center sm:px-6">
        <div>
          <p className="text-xs font-semibold text-white">
            Workspace preferences
          </p>

          <p className="mt-1 text-[10px] text-slate-500">
            Save your changes to browser storage.
          </p>
        </div>

        <Button onClick={saveSettings}>
          <Save size={15} />
          {saved ? 'Changes saved' : 'Save preferences'}
        </Button>
      </div>
    </div>
  )
}
