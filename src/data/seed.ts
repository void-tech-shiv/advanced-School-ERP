import type { DB, Row, SchoolSettings, User } from '../lib/types'

export const demoUsers: User[] = [
  { id: 'u1', name: 'Dr. Ananya Sharma', email: 'admin@school.edu', password: 'admin123', role: 'admin', avatarColor: '#4f46e5' },
  { id: 'u2', name: 'Rahul Verma', email: 'teacher@school.edu', password: 'teacher123', role: 'teacher', avatarColor: '#0891b2', linkedId: 'TCH-001' },
  { id: 'u3', name: 'Aarav Patel', email: 'student@school.edu', password: 'student123', role: 'student', avatarColor: '#16a34a', linkedId: 'STU-001' },
  { id: 'u4', name: 'Meena Patel', email: 'parent@school.edu', password: 'parent123', role: 'parent', avatarColor: '#db2777', linkedId: 'STU-001' },
  { id: 'u5', name: 'Kiran Das', email: 'accounts@school.edu', password: 'accounts123', role: 'accountant', avatarColor: '#d97706' },
]

export const defaultSettings: SchoolSettings = {
  schoolName: 'EduCore International School',
  tagline: 'Learn • Grow • Lead',
  academicYear: '2026–27',
  currency: '₹',
  email: 'office@educore.school',
  phone: '+91 98765 43210',
  address: 'Knowledge Park, Sector 12, New Delhi',
  principal: 'Dr. Ananya Sharma',
}

const firstNames = ['Aarav','Diya','Kabir','Anaya','Vihaan','Ishita','Arjun','Myra','Advait','Sara','Rohan','Priya','Aditya','Kavya','Nikhil','Riya','Varun','Neha','Kunal','Pooja','Manav','Sneha','Dev','Anjali','Yash','Tanvi','Rahul','Shreya','Aman','Divya','Karan','Naina','Sahil','Gauri','Ritvik','Meera']
const lastNames = ['Patel','Sharma','Verma','Gupta','Singh','Kumar','Reddy','Iyer','Nair','Mehta','Joshi','Rao']
const classNames = ['Grade 1','Grade 2','Grade 3','Grade 4','Grade 5','Grade 6','Grade 7','Grade 8','Grade 9','Grade 10']
const sections = ['A','B','C']
const subjectsList = ['Mathematics','English','Science','Hindi','Social Studies','Computer Science','Art','Physical Education','Sanskrit','Music']

const pick = <T,>(arr: T[], i: number) => arr[i % arr.length]
const pad = (n: number) => String(n).padStart(3, '0')

function buildSeed(): DB {
  const classes: Row[] = []
  classNames.forEach((g, gi) => sections.forEach((s, si) => {
    classes.push({
      id: `CLS-${pad(gi * 3 + si + 1)}`, name: `${g} – ${s}`, grade: g, section: s,
      classTeacher: gi === 7 && si === 0 ? 'Rahul Verma' : `${pick(firstNames, gi * 3 + si + 5)} ${pick(lastNames, gi + si)}`,
      room: `Block ${String.fromCharCode(65 + (gi % 3))} · Room ${101 + gi * 3 + si}`,
      capacity: 40, strength: 28 + ((gi * 7 + si * 5) % 12),
    })
  }))

  const students: Row[] = firstNames.map((fn, i) => {
    const ln = pick(lastNames, i * 3 + 1)
    const cls = pick(classes, i * 7)
    return {
      id: `STU-${pad(i + 1)}`, name: i === 0 ? 'Aarav Patel' : `${fn} ${ln}`, className: cls.name, rollNo: (i % 35) + 1,
      gender: i % 2 ? 'Female' : 'Male',
      dob: `${2012 + (i % 8)}-${String((i % 12) + 1).padStart(2, '0')}-${String((i % 27) + 1).padStart(2, '0')}`,
      guardian: i === 0 ? 'Meena Patel' : `${pick(firstNames, i + 20)} ${ln}`, phone: `+91 98${String(10000000 + i * 137913).slice(0, 8)}`,
      email: `${fn.toLowerCase()}.${ln.toLowerCase()}@student.educore.school`,
      address: `${12 + i}, Green Valley, New Delhi`,
      bloodGroup: pick(['A+','B+','O+','AB+','A-','O-'], i),
      admissionDate: `202${3 + (i % 3)}-04-${String((i % 27) + 1).padStart(2, '0')}`,
      status: i % 17 === 16 ? 'Alumni' : 'Active',
    }
  })

  const teacherSubjects = [...subjectsList, 'Mathematics', 'English', 'Science']
  const teachers: Row[] = teacherSubjects.map((sub, i) => {
    const fn = pick(firstNames, i + 8), ln = pick(lastNames, i + 2)
    return {
      id: `TCH-${pad(i + 1)}`, name: i === 0 ? 'Rahul Verma' : `${fn} ${ln}`,
      subject: sub, qualification: pick(['M.Sc, B.Ed','M.A, B.Ed','M.Tech','Ph.D','B.Sc, B.Ed'], i),
      experience: 3 + (i * 2) % 18, phone: `+91 97${String(20000000 + i * 211317).slice(0, 8)}`,
      email: `${(i === 0 ? 'rahul' : fn.toLowerCase())}.${ln.toLowerCase()}@educore.school`,
      department: pick(['Primary','Middle School','Senior School','Co-curricular'], i),
      joiningDate: `20${16 + (i % 9)}-06-15`, salary: 42000 + (i % 8) * 6500,
      status: 'Active',
    }
  })

  const subjects: Row[] = subjectsList.map((s, i) => ({
    id: `SUB-${pad(i + 1)}`, name: s, code: s.slice(0, 3).toUpperCase() + (101 + i),
    department: pick(['Core','Languages','Sciences','Co-curricular'], i),
    periodsPerWeek: 3 + (i % 5), maxMarks: 100, type: i > 6 ? 'Elective' : 'Core',
  }))

  const today = new Date()
  const iso = (d: Date) => d.toISOString().slice(0, 10)
  const attendance: Row[] = []
  for (let day = 0; day < 14; day++) {
    const d = new Date(today); d.setDate(d.getDate() - day)
    if (d.getDay() === 0) continue
    students.slice(0, 24).forEach((s, i) => {
      const r = (i * 31 + day * 17) % 20
      attendance.push({
        id: `ATT-${pad(attendance.length + 1)}`, date: iso(d), student: s.name,
        className: s.className, status: r === 0 ? 'Absent' : r === 1 ? 'Late' : 'Present',
        markedBy: 'Rahul Verma',
      })
    })
  }

  const days = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
  const periods = ['08:00–08:45','08:45–09:30','09:45–10:30','10:30–11:15','11:30–12:15','12:15–13:00']
  const timetable: Row[] = []
  days.forEach((day, di) => periods.forEach((p, pi) => {
    timetable.push({
      id: `TT-${pad(timetable.length + 1)}`, className: 'Grade 8 – A', day, period: p,
      subject: pick(subjectsList, di * 2 + pi), teacher: pick(teachers, di + pi).name as string,
      room: 'Block B · Room 204',
    })
  }))

  const exams: Row[] = [
    { id: 'EXM-001', name: 'Unit Test 1', term: 'Term 1', className: 'All Classes', startDate: '2026-07-20', endDate: '2026-07-25', maxMarks: 50, status: 'Completed' },
    { id: 'EXM-002', name: 'Mid-Term Examination', term: 'Term 1', className: 'All Classes', startDate: '2026-09-14', endDate: '2026-09-22', maxMarks: 100, status: 'Completed' },
    { id: 'EXM-003', name: 'Unit Test 2', term: 'Term 2', className: 'All Classes', startDate: '2026-11-16', endDate: '2026-11-21', maxMarks: 50, status: 'Completed' },
    { id: 'EXM-004', name: 'Pre-Board Examination', term: 'Term 2', className: 'Grade 10', startDate: '2027-01-11', endDate: '2027-01-19', maxMarks: 100, status: 'Scheduled' },
    { id: 'EXM-005', name: 'Annual Examination', term: 'Term 2', className: 'All Classes', startDate: '2027-03-08', endDate: '2027-03-20', maxMarks: 100, status: 'Scheduled' },
  ]

  const results: Row[] = []
  students.slice(0, 18).forEach((s, si) => subjectsList.slice(0, 6).forEach((sub, i) => {
    const marks = 52 + ((si * 13 + i * 7) % 47)
    results.push({
      id: `RES-${pad(results.length + 1)}`, student: s.name, className: s.className,
      exam: 'Mid-Term Examination', subject: sub, marks, maxMarks: 100,
      grade: marks >= 90 ? 'A+' : marks >= 80 ? 'A' : marks >= 70 ? 'B' : marks >= 60 ? 'C' : 'D',
      remarks: marks >= 85 ? 'Excellent' : marks >= 70 ? 'Good' : 'Needs improvement',
    })
  }))

  const feeInvoices: Row[] = students.slice(0, 28).map((s, i) => {
    const total = 18500 + (i % 6) * 2500
    const paid = i % 4 === 3 ? 0 : i % 4 === 2 ? Math.round(total / 2) : total
    return {
      id: `INV-${pad(i + 1)}`, student: s.name, className: s.className,
      term: 'Term 2 · 2026–27', total, paid, due: total - paid,
      dueDate: '2027-01-15', status: paid === total ? 'Paid' : paid > 0 ? 'Partially Paid' : 'Unpaid',
    }
  })

  const payments: Row[] = feeInvoices.filter(f => Number(f.paid) > 0).map((f, i) => ({
    id: `PAY-${pad(i + 1)}`, invoice: f.id, student: f.student, amount: f.paid,
    method: pick(['UPI','Card','Net Banking','Cash','Cheque'], i),
    date: `2026-12-${String((i % 24) + 1).padStart(2, '0')}`,
    transactionId: `TXN${88410000 + i * 7919}`, status: 'Success',
    gateway: 'Mock Gateway (demo)',
  }))

  const bookTitles: [string, string][] = [
    ['Wings of Fire','A. P. J. Abdul Kalam'],['The Discovery of India','Jawaharlal Nehru'],
    ['Mathematics Class 10','R. D. Sharma'],['Physics Concepts Vol. 1','H. C. Verma'],
    ['Harry Potter and the Philosopher\'s Stone','J. K. Rowling'],['Panchatantra Tales','Vishnu Sharma'],
    ['A Brief History of Time','Stephen Hawking'],['English Grammar in Use','Raymond Murphy'],
    ['Chemistry Class 12','Pradeep Publications'],['The Alchemist','Paulo Coelho'],
    ['Computer Science with Python','Sumita Arora'],['Geography of India','Majid Husain'],
    ['Biology Class 11','NCERT'],['Atomic Habits','James Clear'],['Gitanjali','Rabindranath Tagore'],
  ]
  const books: Row[] = bookTitles.map(([title, author], i) => ({
    id: `BOK-${pad(i + 1)}`, title, author, isbn: `978-93-${10000 + i * 137}-${i % 10}`,
    category: pick(['Fiction','Science','Mathematics','Reference','Biography','Languages'], i),
    copies: 4 + (i % 9), available: 2 + (i % 6), shelf: `${String.fromCharCode(65 + (i % 6))}-${(i % 8) + 1}`,
  }))
  const bookIssues: Row[] = books.slice(0, 8).map((b, i) => ({
    id: `ISS-${pad(i + 1)}`, book: b.title, student: students[i * 2].name,
    issueDate: `2026-12-${String(3 + i).padStart(2, '0')}`,
    dueDate: `2026-12-${String(17 + i).padStart(2, '0')}`,
    returnDate: i % 3 === 0 ? `2026-12-${String(15 + i).padStart(2, '0')}` : '—',
    status: i % 3 === 0 ? 'Returned' : i === 5 ? 'Overdue' : 'Issued', fine: i === 5 ? 60 : 0,
  }))

  const transport: Row[] = ['Green Valley','Sector 12','Lake Town','Old City','Airport Road','University Campus'].map((area, i) => ({
    id: `BUS-${pad(i + 1)}`, route: `Route ${i + 1} · ${area}`, vehicle: `DL-1P-${4200 + i * 17}`,
    driver: `${pick(firstNames, i + 15)} ${pick(lastNames, i + 4)}`,
    phone: `+91 96${String(30000000 + i * 154321).slice(0, 8)}`,
    stops: 6 + i, students: 22 + i * 3, capacity: 45, status: i === 4 ? 'Maintenance' : 'Active',
  }))

  const hostel: Row[] = students.slice(20, 32).map((s, i) => ({
    id: `HST-${pad(i + 1)}`, student: s.name, block: i % 2 ? 'Girls Hostel · Block G' : 'Boys Hostel · Block B',
    room: `${(i % 4) + 1}0${(i % 9) + 1}`, bed: `Bed ${(i % 4) + 1}`,
    warden: i % 2 ? 'Sunita Rao' : 'Manoj Tiwari', messPlan: pick(['Veg','Non-Veg','Jain'], i),
    feeStatus: i % 3 === 2 ? 'Pending' : 'Paid',
  }))

  const notices: Row[] = [
    { id: 'NOT-001', title: 'Winter Break & Reopening', audience: 'All', date: '2026-12-24', priority: 'High', body: 'School will remain closed from 28 Dec to 4 Jan for winter break. Classes resume on 5 January at the usual time.' },
    { id: 'NOT-002', title: 'Annual Day Auditions', audience: 'Students', date: '2026-12-22', priority: 'Medium', body: 'Auditions for dance, music and drama for Annual Day 2027 begin next week in the auditorium.' },
    { id: 'NOT-003', title: 'Term 2 Fee Reminder', audience: 'Parents', date: '2026-12-20', priority: 'High', body: 'Term 2 fees are due by 15 January. Please pay via the parent portal or school office.' },
    { id: 'NOT-004', title: 'New Library Books Arrived', audience: 'All', date: '2026-12-18', priority: 'Low', body: 'Over 300 new titles have been added to the library, including a dedicated olympiad section.' },
    { id: 'NOT-005', title: 'Staff Training Workshop', audience: 'Teachers', date: '2026-12-15', priority: 'Medium', body: 'A workshop on digital classrooms will be held for all teaching staff on Saturday.' },
  ]

  const events: Row[] = [
    { id: 'EVT-001', title: 'Annual Sports Day', date: '2027-01-24', venue: 'Main Ground', type: 'Sports', organizer: 'PE Department' },
    { id: 'EVT-002', title: 'Science Exhibition', date: '2027-02-07', venue: 'Science Block', type: 'Academic', organizer: 'Science Club' },
    { id: 'EVT-003', title: 'Annual Day Celebration', date: '2027-02-21', venue: 'Auditorium', type: 'Cultural', organizer: 'Cultural Committee' },
    { id: 'EVT-004', title: 'Parent–Teacher Meeting', date: '2027-01-17', venue: 'Classrooms', type: 'Meeting', organizer: 'Administration' },
    { id: 'EVT-005', title: 'Republic Day Celebration', date: '2027-01-26', venue: 'Assembly Ground', type: 'National', organizer: 'Administration' },
    { id: 'EVT-006', title: 'Inter-School Debate', date: '2027-02-14', venue: 'Seminar Hall', type: 'Competition', organizer: 'Literary Club' },
  ]

  const assignments: Row[] = subjectsList.slice(0, 8).map((sub, i) => ({
    id: `ASG-${pad(i + 1)}`, title: pick(['Chapter exercises','Project work','Essay writing','Lab report','Revision worksheet','Presentation','Map work','Reading task'], i) + ` · ${sub}`,
    subject: sub, className: pick(classes, i * 3).name, teacher: pick(teachers, i).name,
    assignedDate: '2026-12-22', dueDate: `2027-01-${String(6 + i).padStart(2, '0')}`,
    submissions: 18 + i * 2, totalStudents: 34, status: i % 3 === 2 ? 'Closed' : 'Open',
  }))

  const leaves: Row[] = [
    { id: 'LEV-001', applicant: 'Rahul Verma', type: 'Casual Leave', from: '2027-01-08', to: '2027-01-09', days: 2, reason: 'Family function', status: 'Pending' },
    { id: 'LEV-002', applicant: 'Priya Nair', type: 'Sick Leave', from: '2026-12-19', to: '2026-12-20', days: 2, reason: 'Fever', status: 'Approved' },
    { id: 'LEV-003', applicant: 'Aarav Patel', type: 'Student Leave', from: '2027-01-12', to: '2027-01-12', days: 1, reason: 'Doctor appointment', status: 'Pending' },
    { id: 'LEV-004', applicant: 'Kiran Das', type: 'Earned Leave', from: '2026-12-29', to: '2027-01-02', days: 5, reason: 'Personal work', status: 'Approved' },
    { id: 'LEV-005', applicant: 'Manav Joshi', type: 'Casual Leave', from: '2026-12-16', to: '2026-12-16', days: 1, reason: 'Personal', status: 'Rejected' },
  ]

  const payroll: Row[] = teachers.map((t, i) => {
    const basic = Number(t.salary), allowances = Math.round(basic * 0.35), deductions = Math.round(basic * 0.12)
    return {
      id: `SAL-${pad(i + 1)}`, employee: t.name, role: 'Teacher', month: 'December 2026',
      basic, allowances, deductions, net: basic + allowances - deductions,
      status: i % 5 === 4 ? 'Pending' : 'Paid',
    }
  })

  const inventory: Row[] = [
    ['Projector (Smart Board)','Electronics',18,16,'Good'],['Desktop Computers','Electronics',64,58,'Good'],
    ['Science Lab Kits','Laboratory',40,37,'Good'],['Sports Equipment Set','Sports',25,21,'Fair'],
    ['Library Furniture','Furniture',120,118,'Good'],['School Bus (45-seater)','Transport',8,7,'Good'],
    ['Musical Instruments','Co-curricular',32,30,'Fair'],['CCTV Cameras','Security',86,84,'Good'],
    ['Water Purifiers','Facilities',14,13,'Good'],['Fire Extinguishers','Safety',42,42,'Good'],
  ].map(([item, category, qty, working, condition], i) => ({
    id: `INV-ITM-${pad(i + 1)}`, item, category, quantity: qty, working, condition,
    location: pick(['Block A','Block B','Block C','Main Building'], i),
    lastChecked: '2026-12-10',
  }))

  return {
    students, teachers, classes, subjects, attendance, timetable, exams, results,
    feeInvoices, payments, books, bookIssues, transport, hostel, notices, events,
    assignments, leaves, payroll, inventory,
  }
}

export const seedDB: DB = buildSeed()
