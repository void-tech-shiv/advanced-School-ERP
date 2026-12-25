import { useState, type FormEvent } from 'react'
import { GraduationCap, Lock, Mail, ShieldCheck } from 'lucide-react'
import { demoUsers } from '../data/seed'
import { useStore } from '../lib/store'
import { btnPrimary, inputCls, labelCls } from '../components/ui'

export default function Login() {
  const { login, settings } = useStore()
  const [email, setEmail] = useState('admin@school.edu')
  const [password, setPassword] = useState('admin123')
  const [error, setError] = useState<string | null>(null)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setError(login(email, password))
  }

  return (
    <div className="flex min-h-screen bg-slate-100">
      <div className="relative hidden w-1/2 overflow-hidden bg-gradient-to-br from-indigo-800 via-indigo-600 to-violet-600 lg:block">
        <div className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-white/10" />
        <div className="absolute -bottom-32 -right-16 h-[28rem] w-[28rem] rounded-full bg-white/10" />
        <div className="relative flex h-full flex-col justify-between p-12 text-white">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-white/15 p-3 backdrop-blur"><GraduationCap size={28} /></div>
            <div>
              <p className="text-xl font-extrabold">EduCore ERP</p>
              <p className="text-sm text-indigo-200">{settings.tagline}</p>
            </div>
          </div>
          <div>
            <h1 className="text-4xl font-extrabold leading-tight">One platform for your entire school.</h1>
            <p className="mt-4 max-w-md text-indigo-100">
              Students, teachers, attendance, exams, fees, library, transport, hostel, payroll and more —
              with role-based access for admins, teachers, students, parents and accountants.
            </p>
            <ul className="mt-8 space-y-3 text-sm font-medium">
              {['20+ integrated modules', 'Role-based dashboards', 'Fees with mock payment checkout', 'Report cards, timetable & analytics'].map(t => (
                <li key={t} className="flex items-center gap-2.5"><ShieldCheck size={18} className="text-emerald-300" /> {t}</li>
              ))}
            </ul>
          </div>
          <p className="text-sm text-indigo-200">{settings.schoolName} · {settings.academicYear}</p>
        </div>
      </div>

      <div className="flex w-full items-center justify-center p-6 lg:w-1/2">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="rounded-2xl bg-indigo-600 p-3 text-white"><GraduationCap size={26} /></div>
            <p className="text-xl font-extrabold text-slate-900">EduCore ERP</p>
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">Welcome back</h2>
          <p className="mt-1.5 text-sm text-slate-500">Sign in to {settings.schoolName}</p>

          <form onSubmit={submit} className="mt-8 space-y-4 rounded-3xl border border-slate-200/70 bg-white p-6 shadow-sm">
            <div>
              <label className={labelCls}>Email</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type="email" required value={email} onChange={e => setEmail(e.target.value)} className={`${inputCls} pl-10`} placeholder="you@school.edu" />
              </div>
            </div>
            <div>
              <label className={labelCls}>Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type="password" required value={password} onChange={e => setPassword(e.target.value)} className={`${inputCls} pl-10`} placeholder="••••••••" />
              </div>
            </div>
            {error && <p className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-600">{error}</p>}
            <button type="submit" className={`${btnPrimary} w-full py-3`}>Sign in</button>
          </form>

          <div className="mt-6 rounded-3xl border border-dashed border-indigo-200 bg-indigo-50/60 p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-indigo-500">Demo accounts — click to fill</p>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {demoUsers.map(u => (
                <button key={u.id} onClick={() => { setEmail(u.email); setPassword(u.password); setError(null) }}
                  className="rounded-xl bg-white px-3.5 py-2.5 text-left shadow-sm transition hover:ring-2 hover:ring-indigo-300">
                  <span className="block text-sm font-bold capitalize text-slate-800">{u.role}</span>
                  <span className="block truncate text-xs text-slate-500">{u.email} · {u.password}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
