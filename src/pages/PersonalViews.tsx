import { useMemo, useState, type FormEvent } from 'react'
import { BookOpen, CalendarDays, CheckCircle2, ClipboardCheck, Clock, Library, RotateCcw, TriangleAlert } from 'lucide-react'
import { Badge, Modal, btnPrimary, inputCls, labelCls } from '../components/ui'
import { scopeRows } from '../lib/permissions'
import { useStore } from '../lib/store'
import type { Row } from '../lib/types'

const scoped = (user: any, c: string, db: any) => scopeRows(user, c, db[c], db)
const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']

export function MyAttendance() {
  const { db, user } = useStore()
  const rows = [...scoped(user, 'attendance', db)].sort((a,b)=>String(b.date).localeCompare(String(a.date)))
  const present = rows.filter(r=>r.status==='Present'||r.status==='Late').length
  const pct = rows.length ? Math.round(present/rows.length*100) : 0
  return <div className="space-y-5">
    <div><h2 className="text-2xl font-extrabold text-slate-900">My Attendance</h2><p className="text-sm text-slate-500">Your attendance summary and day-wise record.</p></div>
    <div className="grid gap-4 sm:grid-cols-3">
      {[['Attendance',`${pct}%`],['Present / Late',`${present} of ${rows.length} days`],['Absent',String(rows.filter(r=>r.status==='Absent').length)]].map(([k,v])=>
      <div key={k} className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">{k}</p><p className="mt-1 text-3xl font-extrabold text-slate-900">{v}</p></div>)}
    </div>
    <div className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm">
      <div className="h-3 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-emerald-500" style={{width:`${pct}%`}}/></div>
      <ul className="mt-5 divide-y divide-slate-50">{rows.map(r=><li key={r.id} className="flex items-center justify-between py-3 text-sm"><span className="font-semibold text-slate-800">{r.date}</span><span className="text-slate-500">{r.className}</span><Badge value={String(r.status)}/></li>)}
      {rows.length===0&&<li className="py-8 text-center text-slate-400">No attendance records yet.</li>}</ul>
    </div></div>
}

export function WeeklyTimetable() {
  const { db, user } = useStore()
  const rows = scoped(user, 'timetable', db)
  const periods = [...new Set(rows.map(r=>String(r.period)))].sort()
  const cls = rows[0]?.className ?? ''
  return <div className="space-y-5">
    <div><h2 className="text-2xl font-extrabold text-slate-900">Weekly Timetable</h2><p className="text-sm text-slate-500">{cls ? `Class ${cls} · Monday to Saturday` : 'Your class timetable'}</p></div>
    <div className="overflow-x-auto rounded-2xl border border-slate-200/70 bg-white shadow-sm">
      <table className="w-full min-w-[820px] text-left text-sm">
        <thead><tr className="bg-indigo-600 text-white"><th className="px-4 py-3">Period</th>{DAYS.map(d=><th key={d} className="px-4 py-3">{d}</th>)}</tr></thead>
        <tbody>{periods.map(p=><tr key={p} className="border-b border-slate-50"><td className="whitespace-nowrap px-4 py-3 font-bold text-slate-700">{p}</td>
          {DAYS.map(d=>{const r=rows.find(x=>x.day===d&&x.period===p);return <td key={d} className="px-4 py-3">{r?<div className="rounded-xl bg-indigo-50 px-3 py-2"><p className="font-bold text-indigo-800">{r.subject}</p><p className="text-xs text-slate-500">{r.teacher} · {r.room}</p></div>:<span className="text-slate-300">—</span>}</td>})}
        </tr>)}{periods.length===0&&<tr><td colSpan={7} className="px-4 py-12 text-center text-slate-400">No timetable published yet.</td></tr>}</tbody>
      </table></div></div>
}

export function AssignmentsCards() {
  const { db, user } = useStore()
  const rows = [...scoped(user,'assignments',db)].sort((a,b)=>String(a.dueDate).localeCompare(String(b.dueDate)))
  return <div className="space-y-5">
    <div><h2 className="text-2xl font-extrabold text-slate-900">My Assignments</h2><p className="text-sm text-slate-500">Homework and assignments for your class.</p></div>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{rows.map(r=>
      <article key={r.id} className="rounded-3xl border border-slate-200/70 bg-white p-5 shadow-sm">
        <div className="flex items-start justify-between gap-3"><span className="rounded-xl bg-indigo-100 p-2.5 text-indigo-600"><ClipboardCheck size={20}/></span><Badge value={String(r.status)}/></div>
        <p className="mt-4 text-xs font-bold uppercase tracking-wide text-indigo-500">{r.subject}</p>
        <h3 className="mt-1 font-extrabold text-slate-900">{r.title}</h3>
        <p className="mt-2 text-sm text-slate-500">By {r.teacher} · {r.className}</p>
        <p className="mt-3 flex items-center gap-1.5 text-sm font-semibold text-amber-600"><Clock size={15}/> Due {r.dueDate}</p>
      </article>)}
      {rows.length===0&&<p className="rounded-2xl bg-white p-10 text-center text-slate-400 sm:col-span-2 xl:col-span-3">No assignments right now. 🎉</p>}
    </div></div>
}

export function LibraryBooks() {
  const { db } = useStore()
  const [q,setQ]=useState('')
  const rows=db.books.filter(b=>`${b.title} ${b.author} ${b.category}`.toLowerCase().includes(q.toLowerCase()))
  return <div className="space-y-5">
    <div><h2 className="text-2xl font-extrabold text-slate-900">Library Books</h2><p className="text-sm text-slate-500">Books available in the school library.</p></div>
    <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search title, author or category…" className={`${inputCls} max-w-md bg-white`}/>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{rows.map(b=>{const avail=Number(b.available)>0;return (
      <article key={b.id} className="rounded-3xl border border-slate-200/70 bg-white p-5 shadow-sm">
        <span className="inline-flex rounded-xl bg-violet-100 p-2.5 text-violet-600"><Library size={20}/></span>
        <h3 className="mt-3 font-extrabold text-slate-900">{b.title}</h3><p className="text-sm text-slate-500">{b.author} · {b.category}</p>
        <p className="mt-3 text-sm text-slate-500">Shelf {b.shelf} · {b.available} of {b.copies} copies available</p>
        <span className={`mt-3 inline-flex rounded-full px-3 py-1 text-xs font-bold ${avail?'bg-emerald-100 text-emerald-700':'bg-rose-100 text-rose-700'}`}>{avail?'Available':'Not available'}</span>
      </article>)})}
      {rows.length===0&&<p className="rounded-2xl bg-white p-10 text-center text-slate-400 sm:col-span-2 xl:col-span-3">No books found.</p>}
    </div></div>
}

export function MyBookIssues() {
  const { db, user } = useStore()
  const rows=[...scoped(user,'bookIssues',db)].sort((a,b)=>String(a.dueDate).localeCompare(String(b.dueDate)))
  const today=new Date().toISOString().slice(0,10)
  const toReturn=rows.filter(r=>r.status!=='Returned')
  return <div className="space-y-5">
    <div><h2 className="text-2xl font-extrabold text-slate-900">My Borrowed Books</h2><p className="text-sm text-slate-500">Books you borrowed and what you must return.</p></div>
    {toReturn.length>0&&<div className="flex gap-3 rounded-2xl bg-amber-50 p-4 text-sm font-medium text-amber-800"><RotateCcw className="shrink-0" size={20}/> You have {toReturn.length} book{toReturn.length>1?'s':''} to return.</div>}
    <div className="grid gap-4 sm:grid-cols-2">{rows.map(r=>{const overdue=r.status==='Overdue'||(r.status!=='Returned'&&String(r.dueDate)<today);return (
      <article key={r.id} className={`rounded-3xl border bg-white p-5 shadow-sm ${overdue?'border-rose-300 ring-2 ring-rose-100':'border-slate-200/70'}`}>
        <div className="flex items-start justify-between gap-3"><span className="rounded-xl bg-indigo-100 p-2.5 text-indigo-600"><BookOpen size={20}/></span><Badge value={overdue?'Overdue':String(r.status)}/></div>
        <h3 className="mt-3 font-extrabold text-slate-900">{r.book}</h3>
        <p className="mt-2 text-sm text-slate-500">Issued {r.issueDate} · <span className={overdue?'font-bold text-rose-600':''}>Return by {r.dueDate}</span></p>
        {r.status==='Returned'?<p className="mt-2 flex items-center gap-1 text-sm font-semibold text-emerald-600"><CheckCircle2 size={15}/> Returned {r.returnDate}</p>
        :overdue?<p className="mt-2 flex items-center gap-1 text-sm font-bold text-rose-600"><TriangleAlert size={15}/> Overdue — please return soon{Number(r.fine)>0?` · Fine ₹${r.fine}`:''}</p>
        :<p className="mt-2 text-sm font-semibold text-amber-600">Please return by the due date.</p>}
      </article>)})}
      {rows.length===0&&<p className="rounded-2xl bg-white p-10 text-center text-slate-400 sm:col-span-2">You have not borrowed any books.</p>}
    </div></div>
}

export function EventsCalendar() {
  const { db, user, addRow, showToast } = useStore()
  const canAdd = user?.role==='admin'||user?.role==='teacher'
  const [adding,setAdding]=useState(false)
  const [form,setForm]=useState({title:'',date:'',venue:'',type:'Academic',organizer:''})
  const events=[...db.events].sort((a,b)=>String(a.date).localeCompare(String(b.date)))
  const months=useMemo(()=>{const m=new Map<string,Row[]>();events.forEach(e=>{const k=String(e.date).slice(0,7);m.set(k,[...(m.get(k)??[]),e])});return [...m.entries()]},[db.events])
  const submit=(e:FormEvent)=>{e.preventDefault();addRow('events',form,'EVT');setAdding(false);showToast('Event added')}
  return <div className="space-y-6">
    <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-2xl font-extrabold text-slate-900">Events & Calendar</h2><p className="text-sm text-slate-500">School events, month by month.</p></div>
    {canAdd&&<button className={btnPrimary} onClick={()=>setAdding(true)}>+ Add Event</button>}</div>
    {months.map(([month,rows])=>{const [y,m]=month.split('-').map(Number);const first=new Date(y,m-1,1);const days=new Date(y,m,0).getDate();const start=(first.getDay()+6)%7
      return <section key={month} className="rounded-3xl border border-slate-200/70 bg-white p-5 shadow-sm">
        <h3 className="flex items-center gap-2 font-extrabold text-slate-900"><CalendarDays className="text-indigo-500" size={20}/>{first.toLocaleString('en-IN',{month:'long',year:'numeric'})}</h3>
        <div className="mt-4 grid grid-cols-7 gap-1.5 text-center text-xs font-bold text-slate-400">{['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=><span key={d} className="py-1">{d}</span>)}
          {Array.from({length:start}).map((_,i)=><span key={'x'+i}/>)}
          {Array.from({length:days}).map((_,i)=>{const day=i+1;const iso=`${month}-${String(day).padStart(2,'0')}`;const evs=rows.filter(r=>r.date===iso)
            return <div key={day} className={`min-h-16 rounded-xl p-1.5 text-left align-top ${evs.length?'bg-indigo-50 ring-1 ring-indigo-200':'bg-slate-50/60'}`}><span className="text-xs font-bold text-slate-600">{day}</span>
            {evs.map(e=><p key={e.id} title={`${e.title} · ${e.venue}`} className="mt-1 truncate rounded-md bg-indigo-600 px-1.5 py-0.5 text-[10px] font-bold text-white">{e.title}</p>)}</div>})}
        </div>
        <ul className="mt-4 divide-y divide-slate-50">{rows.map(e=><li key={e.id} className="flex flex-wrap items-center gap-3 py-2.5 text-sm"><span className="font-bold text-indigo-600">{e.date}</span><span className="font-semibold text-slate-800">{e.title}</span><span className="text-slate-500">{e.venue} · {e.organizer}</span><span className="ml-auto"><Badge value={String(e.type)}/></span></li>)}</ul>
      </section>})}
    {events.length===0&&<p className="rounded-2xl bg-white p-10 text-center text-slate-400">No events scheduled.</p>}
    {adding&&<Modal title="Add Event" onClose={()=>setAdding(false)}><form onSubmit={submit} className="space-y-4">
      {(['title','date','venue','organizer'] as const).map(k=><div key={k}><label className={labelCls}>{k}</label><input required={k!=='organizer'} type={k==='date'?'date':'text'} value={form[k]} onChange={e=>setForm({...form,[k]:e.target.value})} className={inputCls}/></div>)}
      <div><label className={labelCls}>Type</label><select value={form.type} onChange={e=>setForm({...form,type:e.target.value})} className={inputCls}>{['Academic','Sports','Cultural','Meeting','National','Competition','Holiday'].map(t=><option key={t}>{t}</option>)}</select></div>
      <button className={`${btnPrimary} w-full`} type="submit">Add Event</button></form></Modal>}
  </div>
}
