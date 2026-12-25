# EduCore — Advanced School ERP

A complete, advanced School ERP web app built with **React 19 + TypeScript + Vite + Tailwind CSS 4**.
Data lives in Neon Postgres (via `/api/records`) with only a minimal mock set —
4–5 records per module (`src/data/mock.json`). Re-seed/clear with `npm run seed:db`.

> **Payment note:** the fees/payment module is fully built (invoices, collect-payment
> checkout UI, receipts, payment history), but **no real online payment gateway is
> integrated yet** — by design. Checkout runs on a clearly-labelled **mock gateway**
> (`src/lib/payment.ts`) and no money moves. The file contains a step-by-step TODO
> for integrating Razorpay/Stripe/PayU later; the UI depends only on the
> `PaymentGateway` interface, so swapping in a real gateway is a one-file change.

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + production build into dist/
npm run preview    # preview the production build
```

## Demo logins

| Role       | Email                | Password     |
|------------|----------------------|--------------|
| Admin      | admin@school.edu     | admin123     |
| Teacher    | teacher@school.edu   | teacher123   |
| Student    | student@school.edu   | student123   |
| Parent     | parent@school.edu    | parent123    |
| Accountant | accounts@school.edu  | accounts123  |

Each role sees a different, permission-filtered set of modules (e.g. payroll is
admin/accountant only; students/parents cannot edit records).

## Modules (20+)

- **Overview:** Dashboard with KPI cards, weekly attendance chart, fee-collection
  donut, upcoming events, latest notices and recent payments.
- **People:** Students (admissions, guardians, blood group…), Teachers & Staff,
  Classes & Sections, Subjects.
- **Academics:** Attendance, Timetable, Exams, Results, printable **Report Cards**,
  Assignments/Homework with submission tracking.
- **Finance:** Fee invoices with dues, **Collect Payment** checkout (mock gateway),
  payment history with transaction IDs, Payroll (basic + allowances − deductions).
- **Facilities:** Library books + issue/return register with fines, Transport routes,
  Hostel allocation, Inventory & assets.
- **Communication:** Notice board, Events & calendar, Leave management with
  approval workflow.
- **System:** School settings, integration status, demo-data reset.

Every module supports **search, add, edit, delete and CSV export** (write access is
role-based). Records load from and persist to Neon Postgres; localStorage is only
an offline cache of the same minimal mock set.

## Screenshots (what you'll see)

- **Login:** split-screen indigo gradient panel with one-click demo accounts.
- **Dashboard:** gradient welcome banner, 4 KPI cards, bar/donut charts, notices.
- **Fees:** billed/collected/outstanding cards, invoice table, mock checkout modal
  with method picker (UPI/Card/Net Banking/Cash/Cheque) and receipt.
- **Report Card:** branded printable card with subject table, overall % and grade.

## Project structure

```
src/
  App.tsx               # shell, sidebar, role-based navigation, version unlocks
  lib/types.ts          # core types (Role, Row, ModuleDef…)
  lib/modules.ts        # declarative config for all 20 CRUD modules
  lib/store.tsx         # app state + localStorage persistence + auth
  lib/payment.ts        # PaymentGateway interface + MOCK gateway (TODO: real)
  data/seed.ts          # demo users + minimal mock set (data/mock.json, 4–5/module)
  components/ui.tsx     # badges, modals, stat cards, SVG charts
  components/CrudPage.tsx # generic searchable CRUD table + form engine
  pages/                # Dashboard, Login, Fees, ReportCards, Settings
```

## Connecting a real backend / database

The demo is intentionally frontend-only. For production:

1. Stand up an API (Node/Express, NestJS, Django, Laravel…) with a real DB
   (PostgreSQL/MySQL) and tables mirroring the collections in `src/lib/types.ts`.
2. Replace the `localStorage` load/save in `src/lib/store.tsx` with `fetch` calls
   to your API (`VITE_API_BASE_URL`, see `.env.example`); keep the same `Store`
   interface and no page code changes.
3. Move auth server-side: hashed passwords, JWT/session cookies, and enforce the
   role permissions from `src/lib/modules.ts` on the server too.
4. Integrate payments per the TODO in `src/lib/payment.ts` — create orders and
   verify signatures/webhooks **on the server**, secret keys in server env only.

## Versioning

Built and pushed version by version — see [CHANGELOG.md](CHANGELOG.md):
v0.1 core → v0.2 academics → v0.3 finance & facilities → v1.0 complete ERP.

## License

MIT — free to use for your school or as a portfolio project.

## Database (Neon Postgres)
The app ships with serverless API routes (`api/health.ts`, `api/init.ts`, `api/records.ts`)
using `@neondatabase/serverless`, reading `DATABASE_URL`. Schema: `db/schema.sql`
(generic JSONB `erp_records` table). Without `DATABASE_URL` the app falls back to
localStorage demo data. To connect: Vercel dashboard → project → Storage →
Create Database → Neon → connect to project (sets `DATABASE_URL`), redeploy,
then `POST /api/init` once to create the schema.
