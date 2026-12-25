import { getSql, provider } from './_db.js'

export default async function handler(_req: any, res: any) {
  const sql = getSql()
  if (!sql) return res.status(200).json({ database: 'not-configured', fallback: 'localStorage' })
  try {
    await sql`SELECT 1`
    return res.status(200).json({ database: 'connected', provider })
  } catch (e: any) {
    return res.status(200).json({ database: 'error', provider, error: String(e?.message || e).slice(0, 200) })
  }
}
