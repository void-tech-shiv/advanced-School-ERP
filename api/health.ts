import { getSql } from './_db.js'

export default async function handler(_req: any, res: any) {
  const sql = getSql()
  if (!sql) return res.status(200).json({ database: 'not-configured', fallback: 'localStorage' })
  try {
    await sql`SELECT 1`
    return res.status(200).json({ database: 'connected', provider: 'neon-postgres' })
  } catch {
    return res.status(200).json({ database: 'error', fallback: 'localStorage' })
  }
}
