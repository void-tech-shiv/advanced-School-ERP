import { getSql } from './_db.js'

const COLLECTIONS = ['students','teachers','classes','subjects','attendance','timetable','exams','results','feeInvoices','payments','books','bookIssues','transport','hostel','notices','events','assignments','leaves','payroll','inventory']

// GET    /api/records                          -> { data: {collection: records[]}, counts }
// GET    /api/records?collection=students      -> { records }
// POST   /api/records {collection, records}    -> upsert records (each needs id)
// POST   /api/records {action:'replace-all', data:{collection:records[]}}
//        -> clears ALL existing records, then inserts the given set
// DELETE /api/records {collection, id}         -> delete one record
export default async function handler(req: any, res: any) {
  const sql = getSql()
  if (!sql) return res.status(503).json({ error: 'DATABASE_URL not set', fallback: 'localStorage' })
  try {
    if (req.method === 'GET') {
      const collection = String(req.query.collection || '')
      if (collection && !COLLECTIONS.includes(collection)) return res.status(400).json({ error: 'unknown collection' })
      if (collection) {
        const rows = await sql`SELECT data FROM erp_records WHERE collection = ${collection} ORDER BY id`
        return res.status(200).json({ records: rows.map((r: any) => r.data) })
      }
      const rows = await sql`SELECT collection, data FROM erp_records ORDER BY collection, id`
      const data: Record<string, unknown[]> = Object.fromEntries(COLLECTIONS.map(c => [c, []]))
      for (const r of rows as any[]) (data[r.collection] ??= []).push(r.data)
      const counts = Object.fromEntries(Object.entries(data).map(([k, v]) => [k, v.length]))
      return res.status(200).json({ data, counts })
    }
    if (req.method === 'POST') {
      const body = req.body || {}
      if (body.action === 'replace-all') {
        const data = body.data || {}
        await sql`DELETE FROM erp_records`
        const counts: Record<string, number> = {}
        for (const [collection, records] of Object.entries(data)) {
          if (!COLLECTIONS.includes(collection) || !Array.isArray(records) || records.length > 500) continue
          counts[collection] = 0
          for (const rec of records as any[]) {
            if (!rec?.id) continue
            await sql`INSERT INTO erp_records (collection, id, data) VALUES (${collection}, ${String(rec.id)}, ${JSON.stringify(rec)}::jsonb)`
            counts[collection]++
          }
        }
        return res.status(200).json({ ok: true, counts })
      }
      const { collection, records } = body
      if (!COLLECTIONS.includes(collection) || !Array.isArray(records) || records.length > 500) return res.status(400).json({ error: 'valid collection and records[] (max 500) required' })
      for (const rec of records) {
        if (!rec?.id) continue
        await sql`INSERT INTO erp_records (collection, id, data) VALUES (${collection}, ${String(rec.id)}, ${JSON.stringify(rec)}::jsonb)
                  ON CONFLICT (collection, id) DO UPDATE SET data = EXCLUDED.data, updated_at = now()`
      }
      return res.status(200).json({ ok: true, saved: records.length })
    }
    if (req.method === 'DELETE') {
      const { collection, id } = req.body || {}
      if (!COLLECTIONS.includes(collection) || !id) return res.status(400).json({ error: 'valid collection and id required' })
      await sql`DELETE FROM erp_records WHERE collection = ${collection} AND id = ${String(id)}`
      return res.status(200).json({ ok: true })
    }
    return res.status(405).json({ error: 'GET, POST or DELETE only' })
  } catch (e: any) {
    return res.status(500).json({ error: String(e?.message || e) })
  }
}
