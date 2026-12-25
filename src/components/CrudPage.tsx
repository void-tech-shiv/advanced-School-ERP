import { useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { Download, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { idPrefixes } from '../lib/modules'
import { useStore } from '../lib/store'
import { scopeRows } from '../lib/permissions'
import type { ModuleDef, Row } from '../lib/types'
import { Badge, Modal, Money, btnGhost, btnPrimary, inputCls, labelCls } from './ui'

interface Props {
  moduleKey: string
  def: ModuleDef
  /** Extra row actions, e.g. "Collect" on fee invoices. */
  rowAction?: (row: Row) => ReactNode
  /** Content rendered above the table (summary cards, banners). */
  headerExtra?: ReactNode
}

export default function CrudPage({ moduleKey, def, rowAction, headerExtra }: Props) {
  const { db, user, addRow, updateRow, deleteRow, showToast } = useStore()
  const rows = scopeRows(user, def.collection, db[def.collection], db as unknown as Record<string, Row[]>)
  const canWrite = !!user && def.writeRoles.includes(user.role)
  const canExport = !!user && ['admin','teacher','accountant'].includes(user.role)

  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState<Row | null>(null)
  const [creating, setCreating] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState<Row | null>(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return rows
    return rows.filter(r => [...def.searchKeys, ...def.columns.map(c=>c.key)].some(k => String(r[k] ?? '').toLowerCase().includes(q)))
  }, [rows, query, def.searchKeys])

  const exportCsv = () => {
    const cols = def.columns.map(c => c.key)
    const csv = ['\uFEFF' + cols.join(','), ...filtered.map(r => cols.map(c => `"${String(r[c] ?? '').replace(/"/g, '""')}"`).join(','))].join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    const a = document.createElement('a')
    a.href = url; a.download = `${moduleKey}.csv`; a.click()
    URL.revokeObjectURL(url)
    showToast(`${def.title} exported to CSV`)
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">{def.title}</h2>
          <p className="mt-0.5 text-sm text-slate-500">{def.description}</p>
        </div>
        <div className="flex gap-2">
          {canExport && <button className={btnGhost} onClick={exportCsv}><Download size={16} /> Export CSV</button>}
          {canWrite && (
            <button className={btnPrimary} onClick={() => setCreating(true)}>
              <Plus size={16} /> Add {def.singular}
            </button>
          )}
        </div>
      </div>

      {headerExtra}

      <div className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-3.5">
          <div className="relative w-full max-w-sm">
            <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={query} onChange={e => setQuery(e.target.value)} placeholder={`Search ${def.title.toLowerCase()}…`}
              className={`${inputCls} pl-10`} />
          </div>
          <p className="text-sm font-medium text-slate-400">{filtered.length} record{filtered.length === 1 ? '' : 's'}</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70">
                {def.columns.map(c => (
                  <th key={c.key} className="px-5 py-3 text-xs font-bold uppercase tracking-wider text-slate-400">{c.label}</th>
                ))}
                {(canWrite || rowAction) && <th className="px-5 py-3 text-right text-xs font-bold uppercase tracking-wider text-slate-400">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.map(row => (
                <tr key={row.id} className="border-b border-slate-50 transition last:border-0 hover:bg-indigo-50/40">
                  {def.columns.map(c => (
                    <td key={c.key} className="max-w-[260px] truncate px-5 py-3.5 text-slate-700" title={String(row[c.key] ?? '')}>
                      {c.badge ? <Badge value={String(row[c.key] ?? '—')} />
                        : c.money ? <Money value={Number(row[c.key] ?? 0)} />
                        : <span className={c.key === def.columns[0].key ? 'font-semibold text-slate-900' : ''}>{String(row[c.key] ?? '—')}</span>}
                    </td>
                  ))}
                  {(canWrite || rowAction) && (
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        {rowAction?.(row)}
                        {canWrite && (
                          <>
                            <button onClick={() => setEditing(row)} aria-label="Edit"
                              className="rounded-lg p-2 text-slate-400 transition hover:bg-indigo-100 hover:text-indigo-600"><Pencil size={16} /></button>
                            <button onClick={() => setConfirmDelete(row)} aria-label="Delete"
                              className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-100 hover:text-rose-600"><Trash2 size={16} /></button>
                          </>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={def.columns.length + 1} className="px-5 py-14 text-center text-slate-400">
                  No records found. {canWrite && <>Click “Add {def.singular}” to create one.</>}
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {(creating || editing) && (
        <RecordForm
          def={def}
          role={user?.role}
          initial={editing ?? undefined}
          onClose={() => { setCreating(false); setEditing(null) }}
          onSave={values => {
            if (editing) { updateRow(def.collection, editing.id, values); showToast(`${def.singular} updated`) }
            else { addRow(def.collection, values, idPrefixes[moduleKey] ?? 'REC'); showToast(`${def.singular} added`) }
            setCreating(false); setEditing(null)
          }}
        />
      )}

      {confirmDelete && (
        <Modal title={`Delete ${def.singular}?`} onClose={() => setConfirmDelete(null)}>
          <p className="text-sm text-slate-600">
            This will permanently delete <strong>{String(confirmDelete[def.columns[0].key] ?? confirmDelete.id)}</strong>. This action cannot be undone.
          </p>
          <div className="mt-6 flex justify-end gap-2">
            <button className={btnGhost} onClick={() => setConfirmDelete(null)}>Cancel</button>
            <button className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-rose-600/25 transition hover:bg-rose-500"
              onClick={() => { deleteRow(def.collection, confirmDelete.id); setConfirmDelete(null); showToast(`${def.singular} deleted`) }}>
              <Trash2 size={16} /> Delete
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}

function RecordForm({ def, initial, onClose, onSave, role }: {
  def: ModuleDef; initial?: Row; onClose: () => void; onSave: (v: Omit<Row, 'id'>) => void; role?: string
}) {
  const [error, setError] = useState<string | null>(null)
  const [values, setValues] = useState<Record<string, string>>(() => {
    const v: Record<string, string> = {}
    def.fields.forEach(fd => { v[fd.key] = initial ? String(initial[fd.key] ?? '') : (fd.options?.[0] ?? '') })
    return v
  })

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const out: Record<string, string | number> = {}
    def.fields.forEach(fd => {
      out[fd.key] = fd.type === 'number' ? Number(values[fd.key] || 0) : values[fd.key].trim()
    })
    const n = (k: string) => Number(out[k] ?? 0)
    // Cross-field validation + auto-computed fields (no inconsistent records)
    if (def.collection === 'feeInvoices') {
      if (n('paid') > n('total')) return setError('Paid amount cannot be more than total amount.')
      out.due = n('total') - n('paid')
      out.status = out.due === 0 ? 'Paid' : n('paid') > 0 ? 'Partially Paid' : 'Unpaid'
    }
    if (def.collection === 'payroll') out.net = n('basic') + n('allowances') - n('deductions')
    if (def.collection === 'results') {
      if (n('marks') > n('maxMarks')) return setError('Marks obtained cannot be more than max marks.')
      const pct = n('maxMarks') ? (n('marks') / n('maxMarks')) * 100 : 0
      out.grade = pct >= 90 ? 'A+' : pct >= 80 ? 'A' : pct >= 70 ? 'B' : pct >= 60 ? 'C' : pct >= 50 ? 'D' : 'F'
    }
    if (def.collection === 'books' && n('available') > n('copies')) return setError('Available copies cannot exceed total copies.')
    if (def.collection === 'inventory' && n('working') > n('quantity')) return setError('Working count cannot exceed quantity.')
    if (def.collection === 'assignments' && n('submissions') > n('totalStudents')) return setError('Submissions cannot exceed total students.')
    if (def.collection === 'classes' && n('strength') > n('capacity')) return setError('Strength cannot exceed capacity.')
    if (def.collection === 'transport' && n('students') > n('capacity')) return setError('Students cannot exceed vehicle capacity.')
    if ((def.collection === 'exams' || def.collection === 'leaves')) {
      const a = String(out.startDate ?? out.from ?? ''), b = String(out.endDate ?? out.to ?? '')
      if (a && b && b < a) return setError('End date cannot be before start date.')
      if (def.collection === 'leaves' && a && b)
        out.days = Math.round((new Date(b).getTime() - new Date(a).getTime()) / 86400000) + 1
    }
    if (def.collection === 'leaves' && role !== 'admin' && !initial) out.status = 'Pending'
    setError(null)
    onSave(out)
  }

  return (
    <Modal title={`${initial ? 'Edit' : 'Add'} ${def.singular}`} onClose={onClose} wide>
      <form onSubmit={submit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {def.fields.map(fd => (
          <div key={fd.key} className={fd.type === 'textarea' ? 'sm:col-span-2' : ''}>
            <label className={labelCls}>{fd.label}{fd.required && ' *'}</label>
            {fd.type === 'select' ? (
              <select required={fd.required} disabled={def.collection === 'leaves' && fd.key === 'status' && role !== 'admin'} value={values[fd.key]} onChange={e => setValues(v => ({ ...v, [fd.key]: e.target.value }))} className={inputCls}>
                {fd.options?.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            ) : fd.type === 'textarea' ? (
              <textarea required={fd.required} rows={3} value={values[fd.key]} placeholder={fd.placeholder}
                onChange={e => setValues(v => ({ ...v, [fd.key]: e.target.value }))} className={inputCls} />
            ) : (
              <input required={fd.required} type={fd.type ?? 'text'} min={fd.type === 'number' ? 0 : undefined} value={values[fd.key]} placeholder={fd.placeholder}
                onChange={e => setValues(v => ({ ...v, [fd.key]: e.target.value }))} className={inputCls} />
            )}
          </div>
        ))}
        {error && <p className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-600 sm:col-span-2">{error}</p>}
        <div className="flex justify-end gap-2 pt-2 sm:col-span-2">
          <button type="button" className={btnGhost} onClick={onClose}>Cancel</button>
          <button type="submit" className={btnPrimary}>{initial ? 'Save changes' : `Add ${def.singular}`}</button>
        </div>
      </form>
    </Modal>
  )
}
