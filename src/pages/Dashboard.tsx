import { BookOpen, CalendarDays, GraduationCap, IndianRupee, Megaphone, UserCheck, Users, Wallet } from 'lucide-react'
import { Badge, BarChart, Donut, StatCard } from '../components/ui'
import { fmtMoney, useStore } from '../lib/store'
import { canAccess, scopeRows } from '../lib/permissions'
import type { Row } from '../lib/types'

export default function Dashboard({ go }: { go: (page: string) => void }) {
  const { db, user, settings } = useStore()
  const role = user?.role ?? 'student'
  const showPeople = canAccess('students', role)
  const showTeachers = canAccess('teachers', role)
  const showAttendance = canAccess('attendance', role)
  const showFinance = role === 'admin' || role === 'accountant'
  const showEvents = canAccess('events', role)
  const showNotices = canAccess('notices', role)
  const showPayments = canAccess('payments', role)
  const scoped = (c: string) => scopeRows(user, c, (db as unknown as Record<string, Row[]>)[c], db as unknown as Record<string, Row[]>)
  const myStudents = scoped('students')
  const myAttendance = scoped('attendance')
  const myNotices = scoped('notices')
  const myPayments = scoped('payments')
  const activeStudents = myStudents.filter(s => s.status === 'Active').length
  const collected = db.feeInvoices.reduce((a, f) => a + Number(f.paid), 0)
  const due = db.feeInvoices.reduce((a, f) => a + Number(f.due), 0)
  const todayStr = new Date().toISOString().slice(0, 10)
  const latestDate = myAttendance.reduce((m, a) => (String(a.date) > m ? String(a.date) : m), '')
  const todays = myAttendance.filter(a => a.date === (myAttendance.some(a => a.date === todayStr) ? todayStr : latestDate))
  const presentPct = todays.length
    ? Math.round((todays.filter(a => a.status === 'Present' || a.status === 'Late').length / todays.length) * 100)
    : 0

  const byDay = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((label, i) => {
    const rows = myAttendance.filter(a => new Date(a.date as string).getDay() === i + 1)
    const pct = rows.length ? Math.round((rows.filter(a => a.status !== 'Absent').length / rows.length) * 100) : 0
    return { label, value: pct }
  })

  const feeSegments = [
    { label: 'Collected', value: collected, color: '#10b981' },
    { label: 'Outstanding', value: due, color: '#f59e0b' },
  ]

  return (
    <div className="space-y-6">
      <div className="overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-700 via-indigo-600 to-violet-600 p-6 text-white shadow-xl shadow-indigo-600/25 sm:p-8">
        <p className="text-sm font-medium text-indigo-200">{settings.schoolName} · Academic Year {settings.academicYear}</p>
        <h2 className="mt-1 text-2xl font-extrabold sm:text-3xl">Welcome back, {user?.name.split(' ').slice(-2).join(' ') ?? 'there'} 👋</h2>
        <p className="mt-2 max-w-xl text-sm text-indigo-100">
          Here is what is happening at school today — attendance, fees, events and announcements at a glance.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {showPeople && <StatCard label="Active Students" value={String(activeStudents)} sub={role === 'teacher' ? 'in your class' : `${db.classes.length} classes · ${db.students.length} total records`}
          icon={<GraduationCap size={22} />} gradient="from-indigo-500 to-violet-500" />}
        {showTeachers && <StatCard label="Teachers & Staff" value={String(db.teachers.length)} sub={`${db.subjects.length} subjects offered`}
          icon={<Users size={22} />} gradient="from-cyan-500 to-sky-500" />}
        {showAttendance && <StatCard label="Attendance Today" value={`${presentPct}%`} sub={todays.length ? `${todays.length} marked today` : 'Latest available day'}
          icon={<UserCheck size={22} />} gradient="from-emerald-500 to-teal-500" />}
        {showFinance && <StatCard label="Fees Collected" value={fmtMoney(collected, settings.currency)} sub={`${fmtMoney(due, settings.currency)} outstanding`}
          icon={<Wallet size={22} />} gradient="from-amber-500 to-orange-500" />}
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        {showAttendance && <section className="rounded-2xl border border-slate-200/70 bg-white p-6 shadow-sm xl:col-span-1">
          <h3 className="font-bold text-slate-900">Weekly Attendance %</h3>
          <p className="mb-4 text-xs text-slate-400">Present + late, by weekday</p>
          <BarChart data={byDay} />
        </section>}
        {showFinance && <section className="rounded-2xl border border-slate-200/70 bg-white p-6 shadow-sm">
          <h3 className="font-bold text-slate-900">Fee Collection</h3>
          <p className="mb-4 text-xs text-slate-400">Term 2 · 2026–27</p>
          <Donut segments={feeSegments} />
          <button onClick={() => go('fees')} className="mt-4 text-sm font-semibold text-indigo-600 hover:text-indigo-500">
            Manage fees →
          </button>
        </section>}
        {showEvents && <section className="rounded-2xl border border-slate-200/70 bg-white p-6 shadow-sm">
          <h3 className="flex items-center gap-2 font-bold text-slate-900"><CalendarDays size={18} className="text-indigo-500" /> Upcoming Events</h3>
          <ul className="mt-4 space-y-3">
            {db.events.slice(0, 4).map(e => (
              <li key={e.id} className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-800">{e.title}</p>
                  <p className="text-xs text-slate-400">{e.date} · {e.venue}</p>
                </div>
                <Badge value={String(e.type)} />
              </li>
            ))}
          </ul>
        </section>}
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {showNotices && <section className="rounded-2xl border border-slate-200/70 bg-white p-6 shadow-sm">
          <h3 className="flex items-center gap-2 font-bold text-slate-900"><Megaphone size={18} className="text-indigo-500" /> Latest Notices</h3>
          <ul className="mt-4 space-y-4">
            {myNotices.slice(0, 3).map(n => (
              <li key={n.id} className="border-l-4 border-indigo-200 pl-4">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-slate-800">{n.title}</p>
                  <Badge value={String(n.priority)} />
                </div>
                <p className="mt-0.5 line-clamp-2 text-sm text-slate-500">{n.body}</p>
                <p className="mt-1 text-xs text-slate-400">{n.date} · For {n.audience}</p>
              </li>
            ))}
          </ul>
        </section>}
        {showPayments && <section className="rounded-2xl border border-slate-200/70 bg-white p-6 shadow-sm">
          <h3 className="flex items-center gap-2 font-bold text-slate-900"><IndianRupee size={18} className="text-indigo-500" /> Recent Payments</h3>
          <ul className="mt-4 space-y-3">
            {myPayments.slice(0, 5).map(p => (
              <li key={p.id} className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-800">{p.student}</p>
                  <p className="text-xs text-slate-400">{p.date} · {p.method} · {p.transactionId}</p>
                </div>
                <span className="font-bold text-emerald-600">+{fmtMoney(Number(p.amount), settings.currency)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 flex items-center gap-2 rounded-xl bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-700">
            <BookOpen size={14} /> Online payments run on a mock gateway for now — no real gateway is integrated yet.
          </p>
        </section>}
      </div>
    </div>
  )
}
