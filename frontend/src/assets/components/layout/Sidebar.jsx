
import { NavLink } from 'react-router-dom'
import {
  BrainCircuit,
  LayoutDashboard,
  FolderOpen,
  MessageSquare,
  Settings,
  BookOpen,
  Code2,
  GraduationCap,
  ShieldCheck,
  X,
  Plus,
} from 'lucide-react'

const navigation = [
  {
    label: 'Overview',
    path: '/',
    icon: LayoutDashboard,
  },
  {
    label: 'My Knowledge',
    path: '/knowledge',
    icon: FolderOpen,
  },
  {
    label: 'AI Assistant',
    path: '/chat',
    icon: MessageSquare,
  },
]

const collections = [
  {
    name: 'Research Papers',
    icon: BookOpen,
    color: 'text-violet-600',
  },
  {
    name: 'Development',
    icon: Code2,
    color: 'text-blue-600',
  },
  {
    name: 'Study Materials',
    icon: GraduationCap,
    color: 'text-emerald-600',
  },
]

export default function Sidebar({ open, onClose }) {
  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-900/30 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col border-r border-slate-200 bg-white transition-transform duration-300 lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand */}
        <div className="flex h-[76px] items-center justify-between border-b border-slate-100 px-6">
          <NavLink
            to="/"
            onClick={onClose}
            className="flex items-center gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-200">
              <BrainCircuit size={22} />
            </div>

            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900">
                LocalMind<span className="text-violet-600">.</span>
              </h1>
              <p className="text-[9px] font-semibold tracking-[0.18em] text-slate-400">
                PRIVATE AI WORKSPACE
              </p>
            </div>
          </NavLink>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 lg:hidden"
          >
            <X size={19} />
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-4 py-6">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
            Workspace
          </p>

          <nav className="space-y-1">
            {navigation.map(({ label, path, icon: Icon }) => (
              <NavLink
                key={path}
                to={path}
                end={path === '/'}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                    isActive
                      ? 'bg-violet-50 text-violet-700'
                      : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                  }`
                }
              >
                <Icon size={19} />
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="mb-3 mt-9 flex items-center justify-between px-3">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
              Collections
            </p>
            <button
              type="button"
              title="Create collection"
              className="rounded-md p-1 text-slate-400 hover:bg-violet-50 hover:text-violet-600"
            >
              <Plus size={16} />
            </button>
          </div>

          <div className="space-y-1">
            {collections.map(({ name, icon: Icon, color }) => (
              <NavLink
                key={name}
                to="/knowledge"
                onClick={onClose}
                className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-500 transition hover:bg-slate-50 hover:text-slate-900"
              >
                <Icon size={18} className={color} />
                {name}
              </NavLink>
            ))}
          </div>
        </div>

        {/* Privacy */}
        <div className="mx-4 mb-4 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4">
          <div className="flex items-center gap-2 text-emerald-700">
            <ShieldCheck size={18} />
            <span className="text-xs font-semibold">Privacy protected</span>
          </div>
          <p className="mt-2 text-xs leading-5 text-emerald-700/75">
            Your knowledge stays on your device. Local AI processing is our
            priority.
          </p>
        </div>

        {/* Settings */}
        <div className="border-t border-slate-100 p-4">
          <NavLink
            to="/settings"
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                isActive
                  ? 'bg-violet-50 text-violet-700'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
              }`
            }
          >
            <Settings size={19} />
            Settings
          </NavLink>
          <p className="mt-4 px-3 text-[10px] text-slate-400">
            LocalMind AI · Your knowledge, your control.
          </p>
        </div>
      </aside>
    </>
  )
}

