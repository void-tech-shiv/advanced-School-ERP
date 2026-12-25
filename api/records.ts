import { getSql } from './_db.js'

// GET  /api/records?collection=students        -> list records
// POST /api/records {collection, records:[..]} -> upsert records (each needs id)
export default async function handler(req: any, res: any) {
  const sql = getSql()
  if (!sql) return res.status(503).json({ error: 'DATABASE_URL not set', fallback: 'localStorage' })
  if (req.method === 'GET') {
    const collection = String(req.query.collection || '')
    if (!collection) return res.status(400).json({ error: 'collection required' })
    const rows = await sql`SELECT data FROM erp_records WHERE collection = ${collection} ORDER BY updated_at`
    return res.status(200).json({ records: rows.map((r: any) => r.data) })
  }
  if (req.method === 'POST') {
    const { collection, records } = req.body || {}
    if (!collection || !Array.isArray(records)) return res.status(400).json({ error: 'collection and records[] required' })
    for (const rec of records) {
      if (!rec?.id) continue
      await sql`INSERT INTO erp_records (collection, id, data) VALUES (${collection}, ${String(rec.id)}, ${JSON.stringify(rec)}::jsonb)
                ON CONFLICT (collection, id) DO UPDATE SET data = EXCLUDED.data, updated_at = now()`
    }
    return res.status(200).json({ ok: true, saved: records.length })
  }
  return res.status(405).json({ error: 'GET or POST only' })
}
