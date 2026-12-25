import { useEffect, useState, type FormEvent } from 'react'
import { Database, RotateCcw, Save, ShieldAlert } from 'lucide-react'
import { btnGhost, btnPrimary, inputCls, labelCls } from '../components/ui'
import { useStore } from '../lib/store'
import type { SchoolSettings } from '../lib/types'
import { dbStatus } from '../lib/db'

const FIELDS: { key: keyof SchoolSettings; label: string }[] = [
  { key: 'schoolName', label: 'School name' },
  { key: 'tagline', label: 'Tagline' },
  { key: 'academicYear', label: 'Academic year' },
  { key: 'currency', label: 'Currency symbol' },
  { key: 'principal', label: 'Principal' },
  { key: 'email', label: 'School email' },
  { key: 'phone', label: 'Phone' },
  { key: 'address', label: 'Address' },
]

export default function SettingsPage() {
  const { settings, saveSettings, resetDemo, showToast, user } = useStore()
  const [form, setForm] = useState<SchoolSettings>(settings)
  const isAdmin = user?.role === 'admin'
  const [db, setDb] = useState('Checking…')
  useEffect(() => { dbStatus().then(setDb) }, [])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    saveSettings(form)
    showToast('School settings saved')
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">Settings</h2>
        <p className="mt-0.5 text-sm text-slate-500">School profile, data and integration status.</p>
      </div>

      <form onSubmit={submit} className="rounded-2xl border border-slate-200/70 bg-white p-6 shadow-sm">
        <h3 className="font-bold text-slate-900">School Profile</h3>
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {FIELDS.map(f => (
            <div key={f.key} className={f.key === 'address' ? 'sm:col-span-2' : ''}>
              <label className={labelCls}>{f.label}</label>
              <input value={form[f.key]} disabled={!isAdmin}
                onChange={e => setForm(v => ({ ...v, [f.key]: e.target.value }))} className={inputCls} />
            </div>
          ))}
        </div>
        {isAdmin
          ? <button type="submit" className={`${btnPrimary} mt-6`}><Save size={16} /> Save settings</button>
          : <p className="mt-6 text-sm text-slate-400">Only admins can change school settings.</p>}
      </form>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200/70 bg-white p-6 shadow-sm">
          <h3 className="flex items-center gap-2 font-bold text-slate-900"><ShieldAlert size={18} className="text-amber-500" /> Payment Integration</h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-500">
            Online payments currently run on a <strong className="text-slate-700">mock gateway</strong> — the full
            checkout UI and flow exist, but <strong className="text-slate-700">no real payment gateway
            (Razorpay / Stripe / PayU) is integrated yet</strong> and no money moves.
          </p>
          <p className="mt-2 text-sm leading-relaxed text-slate-500">
            To go live, follow the TODO in <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs">src/lib/payment.ts</code>:
            create orders server-side, verify signatures/webhooks, and keep secret keys on the server only.
          </p>
          <span className="mt-4 inline-flex rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-700">Status: Mock / Demo</span>
        </section>

        <section className="rounded-2xl border border-slate-200/70 bg-white p-6 shadow-sm">
          <h3 className="flex items-center gap-2 font-bold text-slate-900"><Database size={18} className="text-indigo-500" /> Database: {db}</h3><p className="mt-2 text-sm text-slate-500">Connect Neon Postgres in Vercel (Storage → Create Database → Neon), then POST /api/init once. Until then demo data stays in this browser.</p><h3 className="mt-4 flex items-center gap-2 font-bold text-slate-900"><Database size={18} className="text-indigo-500" /> Data</h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-500">
            Demo data is stored in your browser (localStorage) so the app runs instantly with no backend.
            For production, connect the store in <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs">src/lib/store.tsx</code> to
            a real API + database (see README).
          </p>
          {isAdmin && (
            <button className={`${btnGhost} mt-4`} onClick={() => { resetDemo(); showToast('Demo data reset to seed') }}>
              <RotateCcw size={16} /> Reset demo data
            </button>
          )}
        </section>
      </div>
    </div>
  )
}
