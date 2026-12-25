import { useMemo, useState, type ReactNode } from 'react'
import {
  BedDouble, BookCopy, BookOpen, Bus, CalendarDays, ClipboardCheck, ClipboardList,
  FileBarChart, GraduationCap, IndianRupee, LayoutDashboard, Library, LogOut, Megaphone,
  Menu, Package, Settings as SettingsIcon, Table2, UserCheck, Users, Wallet, X,
  type LucideIcon,
} from 'lucide-react'
import CrudPage from './components/CrudPage'
import { modules } from './lib/modules'
import { StoreProvider, useStore } from './lib/store'
import type { Role } from './lib/types'
import { canAccess } from './lib/permissions'
import Dashboard from './pages/Dashboard'
import FeesPage from './pages/Fees'
import Login from './pages/Login'
import ReportCards from './pages/ReportCards'
import SettingsPage from './pages/Settings'
import { AssignmentsCards, EventsCalendar, LibraryBooks, MyAttendance, MyBookIssues, WeeklyTimetable } from './pages/PersonalViews'

/**
 * Modules are unlocked version by version (see CHANGELOG.md):
 *  v0.1 core · v0.2 academics · v0.3 finance & facilities · v1.0 everything
 */
const ENABLED_MODULES: string[] = [
  'students', 'teachers', 'classes', 'subjects', 'attendance', 'timetable', 'exams', 'results', 'assignments', 'fees', 'payments', 'library', 'bookIssues', 'transport', 'hostel', 'notices', 'events', 'leaves', 'payroll', 'inventory',
]

interface NavItem { key: string; label: string; icon: LucideIcon; section: string }

const NAV: NavItem[] = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, section: 'Overview' },
  { key: 'students', label: 'Students', icon: GraduationCap, section: 'People' },
  { key: 'teachers', label: 'Teachers & Staff', icon: Users, section: 'People' },
  { key: 'classes', label: 'Classes & Sections', icon: Table2, section: 'People' },
  { key: 'subjects', label: 'Subjects', icon: BookOpen, section: 'People' },
  { key: 'attendance', label: 'Attendance', icon: UserCheck, section: 'Academics' },
  { key: 'timetable', label: 'Timetable', icon: CalendarDays, section: 'Academics' },
  { key: 'exams', label: 'Exams', icon: ClipboardList, section: 'Academics' },
  { key: 'results', label: 'Results', icon: FileBarChart, section: 'Academics' },
  { key: 'reportCards', label: 'Report Cards', icon: FileBarChart, section: 'Academics' },
  { key: 'assignments', label: 'Assignments', icon: ClipboardCheck, section: 'Academics' },
  { key: 'fees', label: 'Fees & Invoices', icon: IndianRupee, section: 'Finance' },
  { key: 'payments', label: 'Payments', icon: Wallet, section: 'Finance' },
  { key: 'payroll', label: 'Payroll', icon: Wallet, section: 'Finance' },
  { key: 'library', label: 'Library Books', icon: Library, section: 'Facilities' },
  { key: 'bookIssues', label: 'Book Issues', icon: BookCopy, section: 'Facilities' },
  { key: 'transport', label: 'Transport', icon: Bus, section: 'Facilities' },
  { key: 'hostel', label: 'Hostel', icon: BedDouble, section: 'Facilities' },
  { key: 'inventory', label: 'Inventory', icon: Package, section: 'Facilities' },
  { key: 'notices', label: 'Notice Board', icon: Megaphone, section: 'Communication' },
  { key: 'events', label: 'Events & Calendar', icon: CalendarDays, section: 'Communication' },
  { key: 'leaves', label: 'Leave Management', icon: ClipboardCheck, section: 'Communication' },
  { key: 'settings', label: 'Settings', icon: SettingsIcon, section: 'System' },
]


function canView(key: string, role: Role): boolean {
  return canAccess(key, role)
}

function Shell() {
  const { user, logout, settings, toast, dbReady } = useStore()
  const [page, setPage] = useState('dashboard')
  const [mobileOpen, setMobileOpen] = useState(false)

  const nav = useMemo(() => (user ? NAV.filter(n => canView(n.key, user.role)) : []), [user])
  const sections = useMemo(() => [...new Set(nav.map(n => n.section))], [nav])

  if (!user) return <Login />
  if (!dbReady) return <div className="flex min-h-screen items-center justify-center bg-slate-100 text-sm font-semibold text-slate-500">Loading school data…</div>

  const go = (p: string) => { if (canView(p, user.role)) setPage(p); setMobileOpen(false) }

  let content: ReactNode
  if (!canView(page, user.role)) {
    content = (
      <div className="mx-auto mt-16 max-w-md rounded-3xl border border-rose-200 bg-white p-8 text-center shadow-sm">
        <p className="text-4xl">🔒</p>
        <h2 className="mt-3 text-xl font-extrabold text-slate-900">Access Denied</h2>
        <p className="mt-2 text-sm text-slate-500">Your role (<span className="font-semibold capitalize">{user.role}</span>) does not have permission to open this module.</p>
        <button onClick={() => go('dashboard')} className="mt-5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-500">Back to Dashboard</button>
      </div>
    )
  }
  else if (page === 'dashboard') content = <Dashboard go={go} />
  else if (page === 'attendance' && (user.role === 'student' || user.role === 'parent')) content = <MyAttendance />
  else if (page === 'timetable' && user.role === 'student') content = <WeeklyTimetable />
  else if (page === 'assignments' && user.role === 'student') content = <AssignmentsCards />
  else if (page === 'library' && user.role === 'student') content = <LibraryBooks />
  else if (page === 'bookIssues' && user.role === 'student') content = <MyBookIssues />
  else if (page === 'events') content = <EventsCalendar />
  else if (page === 'fees') content = <FeesPage />
  else if (page === 'reportCards') content = <ReportCards />
  else if (page === 'settings') content = <SettingsPage />
  else if (modules[page]) content = <CrudPage moduleKey={page} def={modules[page]} />
  else content = <Dashboard go={go} />

  const sidebar = (
    <div className="flex h-full flex-col bg-slate-950 text-slate-300">
      <div className="flex items-center gap-3 px-5 py-6">
        <div className="rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 p-2.5 text-white shadow-lg shadow-indigo-600/40">
          <GraduationCap size={24} />
        </div>
        <div className="min-w-0">
          <p className="truncate font-extrabold text-white">EduCore ERP</p>
          <p className="truncate text-xs text-slate-400">{settings.schoolName}</p>
        </div>
        <button className="ml-auto rounded-lg p-1.5 text-slate-400 hover:bg-white/10 lg:hidden" onClick={() => setMobileOpen(false)} aria-label="Close menu">
          <X size={20} />
        </button>
      </div>
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 pb-4">
        {sections.map(section => (
          <div key={section}>
            <p className="px-3 pb-1.5 text-[11px] font-bold uppercase tracking-widest text-slate-500">{section}</p>
            <ul className="space-y-0.5">
              {nav.filter(n => n.section === section).map(n => (
                <li key={n.key}>
                  <button onClick={() => go(n.key)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                      page === n.key
                        ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-600/30'
                        : 'text-slate-400 hover:bg-white/5 hover:text-white'
                    }`}>
                    <n.icon size={18} /> {n.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <div className="border-t border-white/10 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-bold text-white" style={{ background: user.avatarColor }}>
            {user.name.split(' ').map(w => w[0]).slice(0, 2).join('')}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-white">{user.name}</p>
            <p className="truncate text-xs text-slate-400"><span className="capitalize">{user.role}</span> · {user.email}</p>
          </div>
          <button onClick={logout} aria-label="Sign out" className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-500/15 hover:text-rose-400">
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-slate-100">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 lg:block">{sidebar}</aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-slate-900/60" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72">{sidebar}</aside>
        </div>
      )}
      <div className="lg:pl-72 print:pl-0">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-slate-200/70 bg-white/85 px-4 py-3.5 backdrop-blur sm:px-6 print:hidden">
          <button className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open menu">
            <Menu size={20} />
          </button>
          <div className="min-w-0">
            <p className="truncate font-bold text-slate-900">{settings.schoolName}</p>
            <p className="truncate text-xs text-slate-400">Academic Year {settings.academicYear} · {settings.tagline}</p>
          </div>
          <span className="ml-auto rounded-full bg-indigo-100 px-3 py-1 text-xs font-bold capitalize text-indigo-700">{user.role}</span>
        </header>
        <main className="mx-auto max-w-[1400px] p-4 sm:p-6">{content}</main>
        <footer className="px-6 pb-8 text-center text-xs text-slate-400 print:hidden">
          EduCore Advanced School ERP · Minimal mock data in Neon database · Online payments: mock gateway (not yet integrated)
        </footer>
      </div>
      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-2xl print:hidden">
          {toast}
        </div>
      )}
    </div>
  )
}

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  )
}
