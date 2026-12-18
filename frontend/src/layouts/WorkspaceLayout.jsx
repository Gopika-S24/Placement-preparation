import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  Award,
  BarChart3,
  Bell,
  BrainCircuit,
  ChevronDown,
  Code2,
  FolderGit2,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareCode,
  Target,
  UserCircle2,
  UserCog,
  X,
} from 'lucide-react'
import { BrandMark } from '../components/Navbar'
import { useAuth } from '../context/useAuth'

const WORKSPACE_NAV_ITEMS = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'DSA Tracker', to: '/dsa', icon: Code2 },
  { label: 'Projects', to: '/projects', icon: FolderGit2 },
  { label: 'Skills', to: '/skills', icon: Award },
  { label: 'Mock Interviews', to: '/interviews', icon: MessageSquareCode },
  { label: 'Aptitude', to: '/aptitude', icon: BrainCircuit },
  { label: 'Goals', to: '/goals', icon: Target },
  { label: 'Analytics', to: '/analytics', icon: BarChart3 },
  { label: 'My Profile', to: '/profile', icon: UserCircle2 },
]

const INITIAL_NOTIFICATIONS = [
  {
    id: 'notif-contract',
    title: 'Flask & MySQL API connected',
    detail:
      'Your workspace modules are synced with your authenticated Flask API and MySQL database.',
    time: 'System',
    unread: true,
  },
  {
    id: 'notif-profile',
    title: 'Profile Setup ready',
    detail:
      'You can review or update your onboarding profile fields anytime from Profile Setup or My Profile.',
    time: 'Onboarding',
    unread: true,
  },
]

function SidebarNavList({ onItemClick }) {
  return (
    <nav aria-label="Workspace navigation" className="space-y-1">
      {WORKSPACE_NAV_ITEMS.map((item) => {
        const Icon = item.icon
        return (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onItemClick}
            className={({ isActive }) =>
              `group flex items-center justify-between rounded-lg border px-3 py-2.5 text-xs font-medium transition-colors ${
                isActive
                  ? 'border-[#3B82F6]/35 bg-[#2563EB]/15 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]'
                  : 'border-transparent text-slate-400 hover:border-white/[0.06] hover:bg-white/[0.03] hover:text-slate-100'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span className="flex items-center gap-2.5">
                  <Icon
                    className={`h-4 w-4 shrink-0 transition-colors ${
                      isActive
                        ? 'text-[#60A5FA]'
                        : 'text-slate-500 group-hover:text-slate-300'
                    }`}
                  />
                  <span>{item.label}</span>
                </span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-[#14B8A6]"
                  />
                )}
              </>
            )}
          </NavLink>
        )
      })}
    </nav>
  )
}

export function WorkspaceLayout({
  title = 'Dashboard',
  subtitle = '',
  children,
}) {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, logout, profileCompleted } = useAuth()

  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS)
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  const profileMenuRef = useRef(null)
  const notifMenuRef = useRef(null)

  const unreadCount = notifications.filter((n) => n.unread).length
  const displayName = user?.full_name || user?.username || 'Student'
  const handleLabel = user?.username ? `@${user.username}` : 'Authenticated'
  const avatarInitial = displayName.charAt(0).toUpperCase()

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMobileNavOpen(false)
        setProfileMenuOpen(false)
        setNotifOpen(false)
      }
    }
    const handleClickOutside = (e) => {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(e.target)
      ) {
        setProfileMenuOpen(false)
      }
      if (notifMenuRef.current && !notifMenuRef.current.contains(e.target)) {
        setNotifOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  const closeAllMenus = () => {
    setMobileNavOpen(false)
    setProfileMenuOpen(false)
    setNotifOpen(false)
  }

  const handleLogout = async () => {
    setIsLoggingOut(true)
    try {
      await logout()
      navigate('/login', { replace: true })
    } finally {
      setIsLoggingOut(false)
    }
  }

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
  }

  return (
    <div className="min-h-screen bg-[#070A10] text-[#F4F6FA]">
      <div className="flex min-h-screen">
        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-white/[0.07] bg-[#080C15] lg:sticky lg:top-0 lg:flex lg:h-screen">
          <div className="flex flex-col overflow-y-auto p-4">
            <Link
              to="/"
              className="flex items-center gap-2.5 px-2 py-1.5 text-sm font-semibold tracking-tight text-white"
            >
              <BrandMark />
              <span>Cadence</span>
              <span className="ml-auto rounded border border-white/[0.08] bg-[#0E1422] px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                OS
              </span>
            </Link>

            <div className="mt-6">
              <p className="mb-2 px-3 font-mono text-[10px] uppercase tracking-[0.14em] text-slate-500">
                Workspace
              </p>
              <SidebarNavList />
            </div>
          </div>

          <div className="border-t border-white/[0.07] p-4">
            <div className="rounded-xl border border-white/[0.07] bg-[#0B101C] p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                  Session Status
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#14B8A6]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#14B8A6]" />
                  JWT Active
                </span>
              </div>
              <p className="mt-1.5 truncate text-xs font-medium text-white">
                {displayName}
              </p>
              <p className="mt-0.5 font-mono text-[11px] text-slate-500">
                {profileCompleted === true
                  ? 'Profile verified'
                  : 'Profile status pending'}
              </p>
            </div>
          </div>
        </aside>

        {/* Mobile / Tablet Slide-Over Drawer */}
        {mobileNavOpen && (
          <div
            className="fixed inset-0 z-50 flex lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile workspace navigation"
          >
            <div
              className="fixed inset-0 bg-black/75 backdrop-blur-xs"
              onClick={() => setMobileNavOpen(false)}
            />
            <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col justify-between border-r border-white/[0.08] bg-[#080C15] p-4 shadow-2xl">
              <div className="overflow-y-auto">
                <div className="flex items-center justify-between px-1 pb-4">
                  <Link
                    to="/"
                    className="flex items-center gap-2.5 text-sm font-semibold text-white"
                  >
                    <BrandMark />
                    <span>Cadence</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => setMobileNavOpen(false)}
                    aria-label="Close navigation menu"
                    className="rounded-md p-1.5 text-slate-400 hover:bg-white/[0.06] hover:text-white cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <p className="mb-2 px-3 font-mono text-[10px] uppercase tracking-[0.14em] text-slate-500">
                  Navigation
                </p>
                <SidebarNavList onItemClick={() => setMobileNavOpen(false)} />
              </div>

              <div className="border-t border-white/[0.07] pt-3">
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/[0.12] bg-[#0B101C] px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-white/25 hover:text-white cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>{isLoggingOut ? 'Signing out...' : 'Sign Out'}</span>
                </button>
              </div>
            </aside>
          </div>
        )}

        {/* Right Column: Top Navbar + Main Content */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#070A10]/85 backdrop-blur-md">
            <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
              <div className="flex min-w-0 items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(true)}
                  aria-label="Open navigation menu"
                  aria-expanded={mobileNavOpen}
                  className="inline-flex items-center justify-center rounded-md border border-white/[0.1] bg-[#0B101C] p-2 text-slate-300 transition-colors hover:border-white/20 hover:text-white lg:hidden cursor-pointer"
                >
                  <Menu className="h-4 w-4" />
                </button>

                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h1 className="truncate text-sm font-semibold tracking-tight text-white sm:text-base">
                      {title}
                    </h1>
                    <span className="hidden rounded border border-white/[0.08] bg-[#0B101C] px-2 py-0.5 font-mono text-[10px] text-slate-400 sm:inline-block">
                      {location.pathname}
                    </span>
                  </div>
                  {subtitle && (
                    <p className="hidden truncate text-xs text-slate-400 sm:block">
                      {subtitle}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2.5 sm:gap-3">
                {/* Notification Bell & Interface */}
                <div ref={notifMenuRef} className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setNotifOpen((prev) => !prev)
                      setProfileMenuOpen(false)
                    }}
                    aria-label="Toggle notifications"
                    aria-expanded={notifOpen}
                    className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.1] bg-[#0B101C] text-slate-300 transition-colors hover:border-white/20 hover:text-white cursor-pointer"
                  >
                    <Bell className="h-4 w-4" />
                    {unreadCount > 0 && (
                      <span
                        aria-label={`${unreadCount} unread notifications`}
                        className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#3B82F6] ring-2 ring-[#0B101C]"
                      />
                    )}
                  </button>

                  {notifOpen && (
                    <div
                      role="region"
                      aria-label="Notifications"
                      className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-xl border border-white/[0.1] bg-[#0B101C] p-3 shadow-2xl"
                    >
                      <div className="flex items-center justify-between border-b border-white/[0.07] pb-2.5">
                        <span className="text-xs font-semibold text-white">
                          Notifications
                        </span>
                        {unreadCount > 0 ? (
                          <button
                            type="button"
                            onClick={markAllRead}
                            className="font-mono text-[10px] text-[#60A5FA] hover:text-[#93C5FD] cursor-pointer"
                          >
                            Mark all read
                          </button>
                        ) : (
                          <span className="font-mono text-[10px] text-slate-500">
                            All caught up
                          </span>
                        )}
                      </div>

                      <ul className="mt-2 space-y-2">
                        {notifications.map((item) => (
                          <li
                            key={item.id}
                            className={`rounded-lg border p-2.5 text-xs ${
                              item.unread
                                ? 'border-[#2563EB]/30 bg-[#0E1629]'
                                : 'border-white/[0.06] bg-[#080C15]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-medium text-slate-200">
                                {item.title}
                              </span>
                              <span className="font-mono text-[10px] text-slate-500">
                                {item.time}
                              </span>
                            </div>
                            <p className="mt-1 leading-relaxed text-slate-400">
                              {item.detail}
                            </p>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Student Profile Dropdown */}
                <div ref={profileMenuRef} className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen((prev) => !prev)
                      setNotifOpen(false)
                    }}
                    aria-label="Open student profile menu"
                    aria-expanded={profileMenuOpen}
                    className="inline-flex items-center gap-2 rounded-lg border border-white/[0.1] bg-[#0B101C] py-1.5 pr-2.5 pl-1.5 text-xs transition-colors hover:border-white/20 cursor-pointer"
                  >
                    <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#2563EB]/25 font-mono text-xs font-semibold text-[#93C5FD]">
                      {avatarInitial}
                    </span>
                    <span className="hidden max-w-[120px] truncate font-medium text-slate-200 sm:inline">
                      {displayName}
                    </span>
                    <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                  </button>

                  {profileMenuOpen && (
                    <div
                      role="menu"
                      aria-label="Student account menu"
                      className="absolute right-0 mt-2 w-56 rounded-xl border border-white/[0.1] bg-[#0B101C] p-1.5 shadow-2xl"
                    >
                      <div className="border-b border-white/[0.07] px-3 py-2">
                        <p className="truncate text-xs font-semibold text-white">
                          {displayName}
                        </p>
                        <p className="truncate font-mono text-[11px] text-slate-400">
                          {handleLabel}
                        </p>
                      </div>

                      <div className="py-1">
                        <Link
                          to="/profile"
                          role="menuitem"
                          onClick={closeAllMenus}
                          className="flex items-center gap-2 rounded-md px-3 py-2 text-xs text-slate-300 transition-colors hover:bg-white/[0.05] hover:text-white"
                        >
                          <UserCircle2 className="h-3.5 w-3.5 text-slate-400" />
                          <span>My Profile</span>
                        </Link>
                        <Link
                          to="/profile-setup"
                          role="menuitem"
                          onClick={closeAllMenus}
                          className="flex items-center gap-2 rounded-md px-3 py-2 text-xs text-slate-300 transition-colors hover:bg-white/[0.05] hover:text-white"
                        >
                          <UserCog className="h-3.5 w-3.5 text-slate-400" />
                          <span>Profile Setup</span>
                        </Link>
                        <Link
                          to="/"
                          role="menuitem"
                          onClick={closeAllMenus}
                          className="flex items-center gap-2 rounded-md px-3 py-2 text-xs text-slate-300 transition-colors hover:bg-white/[0.05] hover:text-white"
                        >
                          <LayoutDashboard className="h-3.5 w-3.5 text-slate-400" />
                          <span>Public Homepage</span>
                        </Link>
                      </div>

                      <div className="border-t border-white/[0.07] pt-1">
                        <button
                          type="button"
                          role="menuitem"
                          onClick={handleLogout}
                          disabled={isLoggingOut}
                          className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-xs text-rose-300 transition-colors hover:bg-rose-500/10 hover:text-rose-200 cursor-pointer"
                        >
                          <LogOut className="h-3.5 w-3.5" />
                          <span>{isLoggingOut ? 'Signing out...' : 'Sign Out'}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </header>

          {/* Main Content Container */}
          <main className="flex-1 bg-architectural-grid">
            <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
              {children}
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}
