export type Role = 'admin' | 'teacher' | 'student' | 'parent' | 'accountant'

export interface User {
  id: string
  name: string
  email: string
  password: string // DEMO ONLY — hash passwords server-side in production
  role: Role
  avatarColor: string
  linkedId?: string // student/teacher id this login belongs to
}

/** Every ERP record is a flat object so the generic CRUD engine can handle all modules. */
export type Row = Record<string, string | number> & { id: string }

export type CollectionName =
  | 'students' | 'teachers' | 'classes' | 'subjects' | 'attendance'
  | 'timetable' | 'exams' | 'results' | 'feeInvoices' | 'payments'
  | 'books' | 'bookIssues' | 'transport' | 'hostel' | 'notices'
  | 'events' | 'assignments' | 'leaves' | 'payroll' | 'inventory'

export type DB = Record<CollectionName, Row[]>

export interface SchoolSettings {
  schoolName: string
  tagline: string
  academicYear: string
  currency: string
  email: string
  phone: string
  address: string
  principal: string
}

export interface FieldDef {
  key: string
  label: string
  type?: 'text' | 'number' | 'date' | 'select' | 'textarea' | 'email' | 'tel'
  options?: string[]
  required?: boolean
  placeholder?: string
}

export interface ModuleDef {
  collection: CollectionName
  title: string
  singular: string
  description: string
  columns: { key: string; label: string; badge?: boolean; money?: boolean }[]
  fields: FieldDef[]
  searchKeys: string[]
  roles: Role[] // roles that can view
  writeRoles: Role[] // roles that can add/edit/delete
}
