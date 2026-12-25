# Changelog

## v1.4.0 — Amazon Aurora PostgreSQL + NO mock data
- Database switched from Neon to Amazon Aurora PostgreSQL (Vercel Storage,
  ST_* env vars, IAM auth via Vercel OIDC, pg driver). Neon is only a
  fallback if Aurora vars are absent.
- Removed ALL mock/seed data: app no longer auto-seeds an empty database,
  local cache starts empty, reset clears to empty. Empty DB = empty app.
- Includes v1.3.1 E2E fixes (fees description, email capitalization).

## v1.3.1 — Full browser E2E test pass (139+12 checks) + 2 cosmetic fixes
- Ran real headless-Chromium tests: every role login, every module page,
  leak checks, CRUD + DB persistence, mock fee collect, validation, CSV,
  search, API whitelist/health, mobile layout, logout.
- Fixed: student/parent Fees page no longer says 'Use Collect' (they cannot
  collect); email addresses no longer shown Capitalized in sidebar/profile.

## v1.3.0 — Student/parent clean read-only views + full self-audit fixes
- Student: attendance summary view, weekly timetable grid (days × periods),
  own report card (no student dropdown), assignment cards, library availability
  cards, borrowed-books return view with overdue highlight, monthly events
  calendar, My Profile settings. No Export CSV / collect / admin actions for
  student or parent; fee Collect is admin/accountant only.
- Settings: database/payment-integration sections removed for everyone;
  non-admin sees own profile, admin sees school profile.
- Audit fixes: dashboard widgets data-scoped (parent no longer sees all
  payments, student/teacher attendance scoped), notices filtered by audience,
  teacher sees only own leave requests and cannot self-approve, form validation
  (marks≤max, paid≤total with auto due/status, payroll net auto, copies/
  capacity limits, date order, no negatives), report card exam selector +
  stale-selection fix, print layout margin, modal Escape key, CSV Excel BOM,
  search across all columns, DB-load race gate, API collection whitelist.

## v1.2.0 — Minimal mock data in Neon DB
- Removed the large demo dataset. Only 4–5 mock records per collection
  (`src/data/mock.json`), enough for every role login/dashboard and
  role-scoping to be demonstrable.
- App is DB-first: loads all collections from Neon via `/api/records`,
  mutations (add/edit/delete) persist to the DB; localStorage is only a
  cache/offline fallback (old v1 cache is dropped).
- `POST /api/records {action:'replace-all'}` clears + re-seeds the DB;
  `npm run seed:db` does the same from the CLI. Settings reset re-seeds minimal set.

## v1.1.0 — Role-based access (strict)
- Central permission matrix (`src/lib/permissions.ts`, Fedena/OpenEduCat-style):
  admin=all 23 modules; teacher=16 (academics, own classes);
  student=12 (own records); parent=10 (child's records); accountant=6 (finance only).
- Sidebar, page guard (Access Denied) and dashboard widgets all enforce the matrix.
- Data scoping: student/parent see only own/child rows; teacher only own classes.
- Neon Postgres API layer (`api/`, `db/schema.sql`) with localStorage fallback.
- Automated audit: `node scripts/audit-roles.mjs`.


All notable changes to EduCore Advanced School ERP, built and pushed version by version.

## [1.0.0] — Complete ERP
- Remaining modules: Hostel, Notice Board, Events & Calendar, Leave Management,
  Payroll, Inventory & Assets, Settings.
- Polish: role-based navigation for all 5 roles, CSV export everywhere,
  printable report cards, toasts, mobile sidebar, print styles.
- README with setup, demo credentials, architecture and production roadmap.

## [0.3.0] — Finance & facilities
- Fees & invoices with billed/collected/outstanding summary.
- Collect-payment checkout on a **mock payment gateway** (no real gateway
  integrated yet — see `src/lib/payment.ts` TODO), receipts, payment history.
- Library books + issue/return register with fines; Transport routes.

## [0.2.0] — Academics
- Attendance tracking, weekly Timetable, Exams, Results and printable
  Report Cards, Assignments/Homework with submission tracking.

## [0.1.0] — Core
- Project scaffold (React 19 + TypeScript + Vite + Tailwind CSS 4).
- Role-based auth (admin/teacher/student/parent/accountant) with demo logins.
- Dashboard with KPI cards and SVG charts.
- Students, Teachers & Staff, Classes & Sections, Subjects (full CRUD + search).
- Seed/demo data + localStorage persistence.
