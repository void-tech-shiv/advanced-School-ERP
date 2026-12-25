import type { DB, SchoolSettings, User } from '../lib/types'
import mock from './mock.json'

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

/**
 * Minimal mock dataset: only 4–5 records per collection.
 * Source of truth in production is Neon Postgres (seeded from this file
 * via `npm run seed:db`); this copy is the offline/first-run fallback.
 */
export const seedDB = mock as unknown as DB

/** Empty database shape — the app starts with NO mock data. */
export const emptyDB: DB = Object.fromEntries(
  Object.keys(mock).map(k => [k, []]),
) as unknown as DB
