// Role-access audit: parses src/lib/permissions.ts and asserts the matrix.
// Reference model: Fedena/OpenEduCat/Gibbon-style role permission matrices
// (admin=all, teacher=academics own classes, student/parent=own records,
//  accountant=finance only). Run: node scripts/audit-roles.mjs
import { readFileSync } from 'fs'
const src = readFileSync(new URL('../src/lib/permissions.ts', import.meta.url), 'utf8')
const matrix = {}
for (const role of ['admin','teacher','student','parent','accountant']) {
  const m = src.match(new RegExp(role + ": \\[([^\\]]+)\\]"))
  matrix[role] = [...m[1].matchAll(/'(\w+)'/g)].map(x => x[1])
}
const ALL = matrix.admin
const FORBIDDEN = {
  teacher: ['teachers','fees','payments','payroll','transport','hostel','inventory'],
  student: ['students','teachers','classes','subjects','exams','payments','payroll','transport','hostel','inventory','leaves'],
  parent: ['students','teachers','classes','subjects','timetable','exams','assignments','payroll','library','bookIssues','hostel','inventory','leaves'],
  accountant: ['students','teachers','classes','subjects','attendance','timetable','exams','results','reportCards','assignments','library','bookIssues','transport','hostel','notices','events','leaves'],
}
let fail = 0
console.log('| Role | Visible modules | Count |')
console.log('|---|---|---|')
for (const [role, mods] of Object.entries(matrix))
  console.log(`| ${role} | ${mods.join(', ')} | ${mods.length} |`)
for (const [role, forb] of Object.entries(FORBIDDEN))
  for (const f of forb)
    if (matrix[role].includes(f)) { console.error(`FAIL: ${role} can access forbidden ${f}`); fail++ }
if (ALL.length !== 23) { console.error(`FAIL: admin should see 23 modules, sees ${ALL.length}`); fail++ }
// dashboard widget rules mirrored from Dashboard.tsx
const widgets = {
  admin: ['students','teachers','attendance','finance','events','notices','payments'],
  teacher: ['students','attendance','events','notices'],
  student: ['attendance','events','notices'],
  parent: ['attendance','events','notices','payments'],
  accountant: ['finance','payments'],
}
console.log('\nDashboard widgets:', JSON.stringify(widgets, null, 1))
console.log(fail === 0 ? '\nAUDIT PASSED: no forbidden module accessible to any role.' : `\nAUDIT FAILED: ${fail} leaks`)
process.exit(fail ? 1 : 0)
