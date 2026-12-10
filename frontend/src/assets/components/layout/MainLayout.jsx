
import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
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
  Bell,
  ChevronRight,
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

export default function MainLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-all duration-200 ${
      isActive
        ? 'bg-violet-50 text-violet-700'
        : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
    }`

  return (
    <div className="min-h-screen bg-[#f7f8fc] text-slate-900">

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/30 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-slate-200 bg-white transition-transform duration-300 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0`}
      >
        {/* Logo */}
        <div className="flex h-[76px] items-center justify-between border-b border-slate-100 px-6">
          <NavLink
            to="/"
            className="flex items-center gap-3"
            onClick={() => setMobileOpen(false)}
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 text-white shadow-lg shadow-violet-200">
              <BrainCircuit size={23} />
            </div>

            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900">
                LocalMind<span className="text-violet-600">.</span>
              </h1>

              <p className="text-[10px] font-semibold tracking-[0.17em] text-slate-400">
                PRIVATE AI WORKSPACE
              </p>
            </div>
          </NavLink>

          <button
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        {/* Sidebar navigation */}
        <div className="flex-1 overflow-y-auto px-4 py-7">

          <p className="mb-3 px-3 text-[10px] font-bold tracking-[0.16em] text-slate-400">
            WORKSPACE
          </p>

          <nav className="space-y-1">
            {navigation.map(({ label, path, icon: Icon }) => (
              <NavLink
                key={path}
                to={path}
                end={path === '/'}
                className={linkClass}
                onClick={() => setMobileOpen(false)}
              >
                <Icon size={19} />

                <span>{label}</span>

                {path === '/knowledge' && (
                  <ChevronRight
                    size={15}
                    className="ml-auto opacity-50"
                  />
                )}
              </NavLink>
            ))}
          </nav>

          {/* Collections */}
          <div className="mb-3 mt-9 flex items-center justify-between px-3">
            <p className="text-[10px] font-bold tracking-[0.16em] text-slate-400">
              COLLECTIONS
            </p>

            <button
              title="Create collection"
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-violet-600"
              onClick={() =>
                alert('Collection creation will be added soon.')
              }
            >
              <Plus size={16} />
            </button>
          </div>

          <div className="space-y-3 px-3">
            <div className="flex items-center gap-3 text-sm text-slate-500">
              <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
              Research Papers
            </div>

            <div className="flex items-center gap-3 text-sm text-slate-500">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              Development
            </div>

            <div className="flex items-center gap-3 text-sm text-slate-500">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
              Study Materials
            </div>
          </div>

          {/* Privacy card */}
          <div className="mt-9 rounded-2xl border border-emerald-100 bg-emerald-50 p-4">
            <div className="mb-2 flex items-center gap-2 text-emerald-700">
              <ShieldCheck size={18} />

              <span className="text-xs font-bold">
                Privacy protected
              </span>
            </div>

            <p className="text-xs leading-5 text-emerald-700/80">
              Your knowledge stays on your device. Local AI processing is
              our priority.
            </p>
          </div>
        </div>

        {/* Sidebar footer */}
        <div className="border-t border-slate-100 p-4">
          <NavLink
            to="/settings"
            className={linkClass}
            onClick={() => setMobileOpen(false)}
          >
            <Settings size={19} />
            Settings
          </NavLink>

          <p className="mt-4 px-3 text-[10px] text-slate-400">
            © 2026 LocalMind AI
          </p>
        </div>
      </aside>

      {/* Main content area */}
      <div className="min-h-screen lg:pl-[260px]">

        {/* Top Navbar */}
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-slate-200 bg-white/90 px-5 backdrop-blur-xl sm:px-8">

          {/* Left section */}
          <div className="flex items-center gap-3">

            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-xl border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu size={20} />
            </button>

            <div>
              <p className="text-xs font-medium text-slate-400">
                LOCAL WORKSPACE
              </p>

              <p className="text-sm font-semibold text-slate-800">
                Overview
              </p>
            </div>
          </div>

          {/* Right section */}
          <div className="flex items-center gap-3">

            <button
              onClick={() => window.location.assign('/knowledge')}
              className="hidden items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700 sm:flex"
            >
              <Plus size={17} />
              Add documents
            </button>

            <button
              title="Search"
              onClick={() => window.location.assign('/knowledge')}
              className="rounded-xl border border-slate-200 p-2.5 text-slate-500 transition hover:bg-slate-50 hover:text-violet-600"
            >
              <Search size={19} />
            </button>

            <button
              title="Notifications"
              onClick={() =>
                alert('Notifications will be available soon.')
              }
              className="rounded-xl border border-slate-200 p-2.5 text-slate-500 transition hover:bg-slate-50 hover:text-violet-600"
            >
              <Bell size={19} />
            </button>

            {/* Workspace avatar */}
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-100 text-sm font-bold text-violet-700">
              LM
            </div>
          </div>
        </header>

        {/* Page content changes based on route */}
        <main className="min-h-[calc(100vh-76px)]">
          <Outlet />
        </main>

      </div>
    </div>
  )
}
