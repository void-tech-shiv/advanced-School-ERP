// Clears the Neon DB and seeds ONLY the minimal mock set (4-5 records/entity).
// Usage: BASE_URL=https://advanced-school-erp-one.vercel.app npm run seed:db
import { readFileSync } from 'fs'
const base = (process.env.BASE_URL || 'https://advanced-school-erp-one.vercel.app').replace(/\/$/, '')
const data = JSON.parse(readFileSync(new URL('../src/data/mock.json', import.meta.url), 'utf8'))
await fetch(`${base}/api/init`, { method: 'POST' })
const r = await fetch(`${base}/api/records`, {
  method: 'POST', headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ action: 'replace-all', data }),
})
console.log(r.status, await r.text())
const check = await (await fetch(`${base}/api/records`)).json()
console.log('counts:', check.counts)
