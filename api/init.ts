import { getSql, SCHEMA } from './_db.js'

// POST /api/init — creates schema (idempotent). Run once after connecting the database. Creates empty schema only — no seed/mock data.
export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' })
  const sql = getSql()
  if (!sql) return res.status(503).json({ error: 'DATABASE_URL not set. Connect a database in Vercel Storage.' })
  for (const stmt of SCHEMA.split(';').map(s => s.trim()).filter(Boolean)) {
    await sql.query(stmt)
  }
  return res.status(200).json({ ok: true, message: 'Schema ready' })
}
