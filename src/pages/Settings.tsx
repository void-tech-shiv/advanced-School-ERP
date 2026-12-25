import { useState, type FormEvent } from 'react'
import { Save, UserCircle2 } from 'lucide-react'
import { btnPrimary, inputCls, labelCls } from '../components/ui'
import { useStore } from '../lib/store'
import type { SchoolSettings } from '../lib/types'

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
  const { db, settings, saveSettings, showToast, user } = useStore()
  const [form, setForm] = useState<SchoolSettings>(settings)
  const isAdmin = user?.role === 'admin'

  if (!user) return null

  // Non-admin roles see THEIR OWN profile, not school administration settings.
  if (!isAdmin) {
    const student = db.students.find(s => s.id === user.linkedId)
    const teacher = db.teachers.find(t => t.id === user.linkedId)
    const rows: [string, string][] = [
      ['Name', user.name],
      ['Email', user.email],
      ['Role', user.role],
      ...(student ? [
        ['Student ID', student.id], ['Class', String(student.className)],
        ['Roll No.', String(student.rollNo)], ['Guardian', String(student.guardian)],
        ['Guardian phone', String(student.phone)], ['Blood group', String(student.bloodGroup)],
      ] as [string, string][] : []),
      ...(teacher ? [
        ['Teacher ID', teacher.id], ['Subject', String(teacher.subject)],
        ['Department', String(teacher.department)], ['Qualification', String(teacher.qualification)],
        ['Phone', String(teacher.phone)],
      ] as [string, string][] : []),
      ['School', settings.schoolName],
      ['Academic year', settings.academicYear],
    ]
    return (
      <div className="space-y-5">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">My Profile</h2>
          <p className="mt-0.5 text-sm text-slate-500">Your personal details in {settings.schoolName}.</p>
        </div>
        <section className="rounded-3xl border border-slate-200/70 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full text-xl font-extrabold text-white" style={{ background: user.avatarColor }}>
              {user.name.split(' ').map(w => w[0]).slice(0, 2).join('')}
            </div>
            <div>
              <h3 className="flex items-center gap-2 text-xl font-extrabold text-slate-900"><UserCircle2 size={20} className="text-indigo-500" />{user.name}</h3>
              <p className="text-sm text-slate-500"><span className="capitalize">{user.role}</span> · {user.email}</p>
            </div>
          </div>
          <dl className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {rows.map(([k, v]) => (
              <div key={k} className="rounded-2xl bg-slate-50 p-4">
                <dt className="text-xs font-bold uppercase tracking-wide text-slate-400">{k}</dt>
                <dd className="mt-1 font-semibold text-slate-800">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-5 text-sm text-slate-400">To update these details, please contact the school office.</p>
        </section>
      </div>
    )
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    saveSettings(form)
    showToast('School settings saved')
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">Settings</h2>
        <p className="mt-0.5 text-sm text-slate-500">School profile settings (admin only).</p>
      </div>
      <form onSubmit={submit} className="rounded-2xl border border-slate-200/70 bg-white p-6 shadow-sm">
        <h3 className="font-bold text-slate-900">School Profile</h3>
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {FIELDS.map(f => (
            <div key={f.key} className={f.key === 'address' ? 'sm:col-span-2' : ''}>
              <label className={labelCls}>{f.label}</label>
              <input value={form[f.key]} required
                onChange={e => setForm(v => ({ ...v, [f.key]: e.target.value }))} className={inputCls} />
            </div>
          ))}
        </div>
        <button type="submit" className={`${btnPrimary} mt-6`}><Save size={16} /> Save settings</button>
      </form>
    </div>
  )
}
