// Database client: Neon Postgres via /api when DATABASE_URL is configured
// on Vercel. The DB is the source of truth; localStorage is only a cache /
// offline fallback with the same minimal mock set.
import type { DB } from './types'

export async function dbStatus(): Promise<string> {
  try {
    const r = await fetch('/api/health')
    const j = await r.json()
    return j.database === 'connected' ? 'Neon Postgres connected' : 'Local mock data (database not connected yet)'
  } catch {
    return 'Local mock data (database not connected yet)'
  }
}

/** Load every collection from the DB. Returns null when DB is unavailable. */
export async function dbLoadAll(): Promise<DB | null> {
  try {
    const r = await fetch('/api/records')
    if (!r.ok) return null
    const j = await r.json()
    return (j.data ?? null) as DB | null
  } catch { return null }
}

/** Clear the DB and seed exactly the given dataset (minimal mock set). */
export async function dbReplaceAll(data: DB): Promise<boolean> {
  try {
    const r = await fetch('/api/records', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'replace-all', data }),
    })
    return r.ok
  } catch { return false }
}

export async function dbSave(collection: string, records: unknown[]): Promise<boolean> {
  try {
    const r = await fetch('/api/records', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ collection, records }),
    })
    return r.ok
  } catch { return false }
}

export async function dbDelete(collection: string, id: string): Promise<boolean> {
  try {
    const r = await fetch('/api/records', {
      method: 'DELETE', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ collection, id }),
    })
    return r.ok
  } catch { return false }
}

export async function dbLoad<T>(collection: string): Promise<T[] | null> {
  try {
    const r = await fetch(`/api/records?collection=${encodeURIComponent(collection)}`)
    if (!r.ok) return null
    const j = await r.json()
    return j.records as T[]
  } catch { return null }
}
