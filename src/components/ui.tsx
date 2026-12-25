import { X } from 'lucide-react'
import { useEffect, type ReactNode } from 'react'
import { fmtMoney, useStore } from '../lib/store'

export function Badge({ value }: { value: string }) {
  const v = value.toLowerCase()
  const cls =
    /paid|present|active|approved|success|returned|good|completed|open/.test(v) && !/partially|unpaid/.test(v)
      ? 'bg-emerald-100 text-emerald-700'
      : /pending|partially|late|medium|maintenance|processing|issued|scheduled|fair/.test(v)
        ? 'bg-amber-100 text-amber-700'
        : /absent|unpaid|overdue|rejected|failed|high|damaged|poor|suspended/.test(v)
          ? 'bg-rose-100 text-rose-700'
          : 'bg-indigo-100 text-indigo-700'
  return <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${cls}`}>{value}</span>
}

export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose])
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-sm sm:items-center sm:p-4" onClick={onClose}>
      <div
        className={`max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl ${wide ? 'sm:max-w-2xl' : 'sm:max-w-lg'}`}
        onClick={e => e.stopPropagation()}
      >
        <div className="sticky top-0 flex items-center justify-between border-b border-slate-100 bg-white px-6 py-4">
          <h3 className="text-lg font-bold text-slate-900">{title}</h3>
          <button onClick={onClose} className="rounded-full p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700" aria-label="Close">
            <X size={20} />
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  )
}

export function StatCard({ label, value, sub, icon, gradient }: { label: string; value: string; sub: string; icon: ReactNode; gradient: string }) {
  return (
    <div className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">{value}</p>
          <p className="mt-1 text-xs font-medium text-slate-400">{sub}</p>
        </div>
        <div className={`rounded-xl bg-gradient-to-br p-3 text-white shadow-lg ${gradient}`}>{icon}</div>
      </div>
    </div>
  )
}

export function BarChart({ data, color = '#6366f1' }: { data: { label: string; value: number }[]; color?: string }) {
  const max = Math.max(...data.map(d => d.value), 1)
  return (
    <div className="flex h-44 items-end gap-2 sm:gap-3">
      {data.map(d => (
        <div key={d.label} className="group flex flex-1 flex-col items-center gap-2">
          <span className="text-xs font-bold text-slate-600 opacity-0 transition group-hover:opacity-100">{d.value}</span>
          <div
            className="w-full max-w-10 rounded-t-lg transition-all duration-500 group-hover:opacity-80"
            style={{ height: `${Math.max(6, (d.value / max) * 120)}px`, background: `linear-gradient(180deg, ${color}, ${color}99)` }}
            title={`${d.label}: ${d.value}`}
          />
          <span className="text-[11px] font-medium text-slate-400">{d.label}</span>
        </div>
      ))}
    </div>
  )
}

export function Donut({ segments }: { segments: { label: string; value: number; color: string }[] }) {
  const total = segments.reduce((a, s) => a + s.value, 0) || 1
  let acc = 0
  const r = 52, c = 2 * Math.PI * r
  return (
    <div className="flex items-center gap-5">
      <svg width="140" height="140" viewBox="0 0 140 140" className="-rotate-90">
        <circle cx="70" cy="70" r={r} fill="none" stroke="#e2e8f0" strokeWidth="18" />
        {segments.map(s => {
          const frac = s.value / total
          const el = (
            <circle key={s.label} cx="70" cy="70" r={r} fill="none" stroke={s.color} strokeWidth="18"
              strokeDasharray={`${frac * c} ${c}`} strokeDashoffset={-acc * c} strokeLinecap="butt" />
          )
          acc += frac
          return el
        })}
      </svg>
      <ul className="space-y-2 text-sm">
        {segments.map(s => (
          <li key={s.label} className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full" style={{ background: s.color }} />
            <span className="text-slate-600">{s.label}</span>
            <span className="font-bold text-slate-900">{Math.round((s.value / total) * 100)}%</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function Money({ value }: { value: number }) {
  const { settings } = useStore()
  return <span className="font-semibold text-slate-800">{fmtMoney(value, settings.currency)}</span>
}

export const inputCls =
  'w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100'
export const labelCls = 'mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500'
export const btnPrimary =
  'inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60'
export const btnGhost =
  'inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50'
