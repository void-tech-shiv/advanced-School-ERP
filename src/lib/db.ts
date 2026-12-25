// Database client: uses Neon Postgres via /api when DATABASE_URL is
// configured on Vercel; otherwise the app falls back to localStorage.
export async function dbStatus(): Promise<string> {
  try {
    const r = await fetch('/api/health')
    const j = await r.json()
    return j.database === 'connected' ? 'Neon Postgres connected' : 'Local demo data (database not connected yet)'
  } catch {
    return 'Local demo data (database not connected yet)'
  }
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

export async function dbLoad<T>(collection: string): Promise<T[] | null> {
  try {
    const r = await fetch(`/api/records?collection=${encodeURIComponent(collection)}`)
    if (!r.ok) return null
    const j = await r.json()
    return j.records as T[]
  } catch { return null }
}
