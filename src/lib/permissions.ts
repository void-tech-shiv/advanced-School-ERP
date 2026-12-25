import type { Role } from './types'

/**
 * Central role-based access map. This is the single source of truth:
 * sidebar, page routing guard and dashboard widgets all check here.
 * A role can ONLY see/open the modules listed for it.
 */
export const ROLE_MODULES: Record<Role, string[]> = {
  admin: ['dashboard','students','teachers','classes','subjects','attendance','timetable','exams','results','reportCards','assignments','fees','payments','payroll','library','bookIssues','transport','hostel','inventory','notices','events','leaves','settings'],
  teacher: ['dashboard','students','classes','subjects','attendance','timetable','exams','results','reportCards','assignments','library','bookIssues','notices','events','leaves','settings'],
  student: ['dashboard','attendance','timetable','results','reportCards','assignments','fees','library','bookIssues','notices','events','settings'],
  parent: ['dashboard','attendance','results','reportCards','fees','payments','transport','notices','events','settings'],
  accountant: ['dashboard','fees','payments','payroll','inventory','settings'],
}

export function canAccess(moduleKey: string, role: Role): boolean {
  return ROLE_MODULES[role]?.includes(moduleKey) ?? false
}

export function rolesFor(moduleKey: string): Role[] {
  return (Object.keys(ROLE_MODULES) as Role[]).filter(r => ROLE_MODULES[r].includes(moduleKey))
}

import type { Row, User } from './types'

/** Data scoping: student/parent only own/child records; teacher only own classes. */
export function scopeRows(user: User | null, collection: string, rows: Row[], db: Record<string, Row[]>): Row[] {
  if (!user || user.role === 'admin' || user.role === 'accountant') return rows
  const ownStudent = db.students?.find(s => s.id === user.linkedId)
  if (user.role === 'student' || user.role === 'parent') {
    const name = ownStudent?.name
    const cls = ownStudent?.className
    if (['attendance','results','feeInvoices','payments','bookIssues','hostel'].includes(collection))
      return rows.filter(r => r.student === name)
    if (collection === 'students') return rows.filter(r => r.id === user.linkedId)
    if (['timetable','assignments'].includes(collection))
      return rows.filter(r => r.className === cls)
    if (collection === 'notices')
      return rows.filter(r => ['All', user.role === 'student' ? 'Students' : 'Parents'].includes(String(r.audience)))
    return rows // library catalogue, events, transport routes are school-wide
  }
  if (user.role === 'teacher') {
    const myClasses = (db.classes ?? []).filter(c => c.classTeacher === user.name).map(c => c.name)
    if (['students','attendance','results','timetable','assignments','exams'].includes(collection))
      return rows.filter(r => myClasses.includes(String(r.className)) || r.teacher === user.name)
    if (collection === 'classes') return rows.filter(r => myClasses.includes(String(r.name)))
    if (collection === 'leaves') return rows.filter(r => r.applicant === user.name)
    if (collection === 'notices') return rows.filter(r => ['All','Teachers','Staff'].includes(String(r.audience)))
    return rows
  }
  return rows
}
