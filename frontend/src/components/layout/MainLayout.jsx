
import { useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'

import {
  BrainCircuit,
  LayoutDashboard,
  FolderOpen,
  MessageSquare,
  Settings,
  Menu,
  X,
  ShieldCheck,
  Plus,
  Search,
  ChevronRight,
  BookOpen,
  Code2,
  GraduationCap,
  Sparkles,
  Command,
} from 'lucide-react'

const navigation = [
  {
    label: 'Overview',
    path: '/',
    icon: LayoutDashboard,
    color: 'teal',
  },
  {
    label: 'My Knowledge',
    path: '/knowledge',
    icon: FolderOpen,
    color: 'blue',
  },
  {
    label: 'AI Assistant',
    path: '/chat',
    icon: MessageSquare,
    color: 'coral',
  },
]

const collections = [
  {
    label: 'Research Papers',
    icon: BookOpen,
    color: 'bg-blue-500',
  },
  {
    label: 'Development',
    icon: Code2,
    color: 'bg-emerald-500',
  },
  {
    label: 'Study Materials',
    icon: GraduationCap,
    color: 'bg-amber-500',
  },
]

const pageDetails = {
  '/': {
    eyebrow: 'YOUR WORKSPACE',
    title: 'Overview',
    description: 'Your knowledge workspace at a glance.',
  },
  '/knowledge': {
    eyebrow: 'DOCUMENT LIBRARY',
    title: 'My Knowledge',
    description: 'Manage and explore your documents.',
  },
  '/chat': {
    eyebrow: 'INTELLIGENT SEARCH',
    title: 'AI Assistant',
    description: 'Ask questions about your knowledge.',
  },
  '/settings': {
    eyebrow: 'PREFERENCES',
    title: 'Settings',
    description: 'Configure your LocalMind workspace.',
  },
}

export default function MainLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)

  const location = useLocation()
  const navigate = useNavigate()

  const currentPage =
    pageDetails[location.pathname] || pageDetails['/']

  const linkClass = ({ isActive }) =>
    `group relative flex items-center gap-3 rounded-xl px-3.5 py-3 text-[13px] font-semibold transition-all duration-200 ${
      isActive
        ? 'bg-[#E9F5F1] text-[#087F72] shadow-sm'
        : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
    }`

  const closeMobile = () => setMobileOpen(false)

  return (
    <div className="min-h-screen bg-[#F6F8F6] text-[#24332F]">

      {/* Mobile overlay */}
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          className="fixed inset-0 z-40 bg-slate-950/35 backdrop-blur-[2px] lg:hidden"
          onClick={closeMobile}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[272px] flex-col border-r border-[#E9EEEA] bg-white transition-transform duration-300 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0`}
      >

        {/* Brand */}
        <div className="flex h-[82px] shrink-0 items-center justify-between border-b border-[#F0F3F0] px-6">
          <NavLink
            to="/"
            onClick={closeMobile}
            className="flex items-center gap-3"
          >
            <div className="relative flex h-11 w-11 items-center justify-center rounded-[15px] bg-gradient-to-br from-[#0D9488] to-[#087F72] text-white shadow-lg shadow-teal-900/15">
              <BrainCircuit size={24} strokeWidth={2.1} />
              <span className="absolute -bottom-1 -right-1 h-3.5 w-3.5 rounded-full border-[3px] border-white bg-[#F2B65D]" />
            </div>

            <div>
              <h1 className="text-[20px] font-extrabold tracking-[-0.8px] text-[#20332D]">
                LocalMind<span className="text-[#0D9488]">.</span>
              </h1>
              <p className="mt-0.5 text-[9px] font-bold tracking-[0.19em] text-[#92A39B]">
                PRIVATE AI WORKSPACE
              </p>
            </div>
          </NavLink>

          <button
            type="button"
            aria-label="Close sidebar"
            onClick={closeMobile}
            className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-4 py-7">

          <div className="mb-3 flex items-center justify-between px-3">
            <p className="text-[10px] font-extrabold tracking-[0.17em] text-[#9AA9A1]">
              WORKSPACE
            </p>
            <Command size={13} className="text-[#B6C3BC]" />
          </div>

          <nav className="space-y-1.5">
            {navigation.map(({ label, path, icon: Icon }) => (
              <NavLink
                key={path}
                to={path}
                end={path === '/'}
                className={linkClass}
                onClick={closeMobile}
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-[10px] transition ${
                        isActive
                          ? 'bg-white text-[#087F72] shadow-sm'
                          : 'bg-transparent text-slate-400 group-hover:bg-white group-hover:text-slate-700'
                      }`}
                    >
                      <Icon size={18} strokeWidth={2} />
                    </span>

                    <span className="flex-1">{label}</span>

                    {isActive && (
                      <span className="h-1.5 w-1.5 rounded-full bg-[#0D9488]" />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Collections */}
          <div className="mb-4 mt-10 flex items-center justify-between px-3">
            <p className="text-[10px] font-extrabold tracking-[0.17em] text-[#9AA9A1]">
              COLLECTIONS
            </p>

            <span className="rounded-md bg-[#F2F5F2] px-2 py-0.5 text-[10px] font-bold text-[#8A9A91]">
              03
            </span>
          </div>

          <div className="space-y-1">
            {collections.map(({ label, icon: Icon, color }) => (
              <div
                key={label}
                className="flex cursor-default items-center gap-3 rounded-xl px-3.5 py-2.5 text-[12px] font-medium text-slate-500 transition hover:bg-slate-50 hover:text-slate-800"
              >
                <span className={`h-2.5 w-2.5 rounded-full ${color}`} />
                <Icon size={15} className="text-slate-400" />
                <span>{label}</span>
              </div>
            ))}
          </div>

          {/* Privacy card */}
          <div className="relative mt-10 overflow-hidden rounded-2xl border border-[#DCEFE7] bg-gradient-to-br from-[#F0F9F5] to-[#F8FBF7] p-4">
            <div className="absolute -right-5 -top-7 h-24 w-24 rounded-full bg-[#CDEBDD]/50 blur-2xl" />

            <div className="relative">
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#0D9488] shadow-sm">
                <ShieldCheck size={19} />
              </div>

              <p className="text-[12px] font-bold text-[#286B58]">
                Privacy comes first
              </p>

              <p className="mt-1.5 text-[11px] leading-[1.7] text-[#648578]">
                Designed around local-first AI processing and private knowledge management.
              </p>

              <div className="mt-3 flex items-center gap-1.5 text-[10px] font-bold text-[#27876C]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#36B68A]" />
                LOCAL-FIRST WORKSPACE
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar footer */}
        <div className="shrink-0 border-t border-[#F0F3F0] p-4">
          <NavLink
            to="/settings"
            className={linkClass}
            onClick={closeMobile}
          >
            {({ isActive }) => (
              <>
                <span className={`flex h-8 w-8 items-center justify-center rounded-[10px] ${
                  isActive ? 'bg-white text-[#087F72]' : 'text-slate-400'
                }`}>
                  <Settings size={18} />
                </span>
                <span className="flex-1">Settings</span>
                <ChevronRight size={15} className="text-slate-300" />
              </>
            )}
          </NavLink>

          <div className="mt-4 flex items-center justify-between px-3">
            <p className="text-[10px] font-medium text-[#A0ADA5]">
              © 2026 LocalMind AI
            </p>
            <Sparkles size={13} className="text-[#D6AE65]" />
          </div>
        </div>
      </aside>

      {/* Main area */}
      <div className="min-h-screen min-w-0 lg:pl-[272px]">

        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-[82px] items-center justify-between border-b border-[#E9EEEA] bg-white/90 px-4 backdrop-blur-xl sm:px-7 lg:px-9">

          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              aria-label="Open navigation"
              onClick={() => setMobileOpen(true)}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E9EEEA] text-slate-600 transition hover:bg-slate-50 lg:hidden"
            >
              <Menu size={20} />
            </button>

            <div className="min-w-0">
              <p className="text-[9px] font-extrabold tracking-[0.18em] text-[#94A49B]">
                {currentPage.eyebrow}
              </p>

              <h2 className="mt-0.5 truncate text-[17px] font-bold tracking-[-0.4px] text-[#243A31]">
                {currentPage.title}
              </h2>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">

            {/* Workspace indicator */}
            <div className="hidden items-center gap-2 rounded-full border border-[#E4EEE8] bg-[#F6FAF7] px-3 py-2 sm:flex">
              <span className="h-2 w-2 rounded-full bg-[#2FB889] shadow-[0_0_0_3px_#DDF4E9]" />
              <span className="text-[10px] font-bold text-[#668578]">
                Local workspace
              </span>
            </div>

            {/* Search */}
            <button
              type="button"
              title="Open document library"
              aria-label="Open document library"
              onClick={() => navigate('/knowledge')}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E9EEEA] bg-white text-slate-500 transition hover:border-[#B9DDD0] hover:bg-[#F1F8F4] hover:text-[#087F72]"
            >
              <Search size={18} />
            </button>

            {/* Add documents */}
            <button
              type="button"
              onClick={() => navigate('/knowledge')}
              className="flex h-10 items-center gap-2 rounded-xl bg-[#087F72] px-3.5 text-[12px] font-bold text-white shadow-sm shadow-teal-900/10 transition hover:-translate-y-0.5 hover:bg-[#066B60] sm:px-4"
            >
              <Plus size={16} />
              <span className="hidden sm:inline">Add documents</span>
              <span className="sm:hidden">Add</span>
            </button>

            {/* Profile */}
            <div
              title="LocalMind workspace"
              className="flex h-10 w-10 items-center justify-center rounded-full border-[3px] border-white bg-gradient-to-br from-[#D9F1E7] to-[#BCE4D5] text-[12px] font-extrabold text-[#087F72] shadow-sm ring-1 ring-[#E6EEE9]"
            >
              LM
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="min-h-[calc(100vh-82px)] min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
