import { useEffect, useMemo, useState } from 'react'
import { GraduationCap, Printer } from 'lucide-react'
import { Badge, btnPrimary, inputCls, labelCls } from '../components/ui'
import { useStore } from '../lib/store'
import { scopeRows } from '../lib/permissions'
import type { Row } from '../lib/types'

export default function ReportCards() {
  const { db, user, settings } = useStore()
  const scopedResults = scopeRows(user, 'results', db.results, db as unknown as Record<string, Row[]>)
  const studentsWithResults = useMemo(
    () => [...new Set(scopedResults.map(r => String(r.student)))], [scopedResults])
  const ownOnly = user?.role === 'student' || user?.role === 'parent'
  const [student, setStudent] = useState('')
  const exams = useMemo(() => [...new Set(scopedResults.map(r => String(r.exam)))], [scopedResults])
  const [exam, setExam] = useState('')
  useEffect(() => { if (!studentsWithResults.includes(student)) setStudent(studentsWithResults[0] ?? '') }, [studentsWithResults, student])
  useEffect(() => { if (!exams.includes(exam)) setExam(exams[0] ?? '') }, [exams, exam])

  const rows = scopedResults.filter(r => r.student === student && (!exam || r.exam === exam))
  const total = rows.reduce((a, r) => a + Number(r.marks), 0)
  const max = rows.reduce((a, r) => a + Number(r.maxMarks), 0) || 1
  const pct = Math.round((total / max) * 1000) / 10
  const overall = pct >= 90 ? 'A+' : pct >= 80 ? 'A' : pct >= 70 ? 'B' : pct >= 60 ? 'C' : 'D'
  const profile = db.students.find(s => s.name === student)

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3 print:hidden">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">Report Cards</h2>
          <p className="mt-0.5 text-sm text-slate-500">Generate a printable report card from exam results.</p>
        </div>
        <button className={btnPrimary} onClick={() => window.print()}><Printer size={16} /> Print / Save PDF</button>
      </div>

      <div className="flex flex-wrap gap-4 print:hidden">
        {!ownOnly && (
          <div className="w-full max-w-sm">
            <label className={labelCls}>Select student</label>
            <select value={student} onChange={e => setStudent(e.target.value)} className={inputCls}>
              {studentsWithResults.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        )}
        <div className="w-full max-w-sm">
          <label className={labelCls}>Exam</label>
          <select value={exam} onChange={e => setExam(e.target.value)} className={inputCls}>
            {exams.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>
      {rows.length === 0 && <p className="rounded-2xl bg-white p-8 text-center text-slate-400">No results available yet for this exam.</p>}

      <div className="overflow-hidden rounded-3xl border border-slate-200/70 bg-white shadow-sm">
        <div className="bg-gradient-to-r from-indigo-700 to-violet-600 p-6 text-white sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="rounded-2xl bg-white/15 p-3"><GraduationCap size={30} /></div>
              <div>
                <h3 className="text-xl font-extrabold">{settings.schoolName}</h3>
                <p className="text-sm text-indigo-200">{settings.address} · {settings.phone}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs font-bold uppercase tracking-widest text-indigo-200">Report Card</p>
              <p className="font-bold">{exam || 'Report Card'} · {settings.academicYear}</p>
            </div>
          </div>
        </div>
        <div className="p-6 sm:p-8">
          <div className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
            {[['Student', student], ['Class', String(profile?.className ?? rows[0]?.className ?? '—')],
              ['Roll No.', String(profile?.rollNo ?? '—')], ['Student ID', String(profile?.id ?? '—')]].map(([k, v]) => (
              <div key={k} className="rounded-2xl bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase tracking-wide text-slate-400">{k}</p>
                <p className="mt-1 font-bold text-slate-900">{v}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  {['Subject', 'Marks', 'Out of', 'Percentage', 'Grade', 'Remarks'].map(h => (
                    <th key={h} className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-400">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map(r => (
                  <tr key={r.id} className="border-b border-slate-50 last:border-0">
                    <td className="px-4 py-3 font-semibold text-slate-800">{r.subject}</td>
                    <td className="px-4 py-3">{r.marks}</td>
                    <td className="px-4 py-3">{r.maxMarks}</td>
                    <td className="px-4 py-3">{Math.round((Number(r.marks) / Number(r.maxMarks)) * 100)}%</td>
                    <td className="px-4 py-3"><Badge value={String(r.grade)} /></td>
                    <td className="px-4 py-3 text-slate-500">{r.remarks}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-indigo-50 p-5">
            <div>
              <p className="text-sm font-medium text-slate-500">Overall</p>
              <p className="text-2xl font-extrabold text-slate-900">{total} / {max} · {pct}%</p>
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-slate-500">Grade</p>
              <p className="text-3xl font-extrabold text-indigo-600">{overall}</p>
            </div>
            <div className="text-right text-sm text-slate-500">
              <p>Principal</p>
              <p className="font-bold text-slate-800">{settings.principal}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
