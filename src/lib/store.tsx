import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { defaultSettings, demoUsers, seedDB } from '../data/seed'
import type { CollectionName, DB, Row, SchoolSettings, User } from './types'
import { dbDelete, dbLoadAll, dbReplaceAll, dbSave } from './db'

const DB_KEY = 'educore-erp-db-v2' // v2: minimal mock set, DB-first
const USER_KEY = 'educore-erp-user-v1'
const SETTINGS_KEY = 'educore-erp-settings-v1'

interface Store {
  db: DB
  user: User | null
  settings: SchoolSettings
  login: (email: string, password: string) => string | null
  logout: () => void
  addRow: (c: CollectionName, row: Omit<Row, 'id'>, idPrefix: string) => Row
  updateRow: (c: CollectionName, id: string, patch: Partial<Row>) => void
  deleteRow: (c: CollectionName, id: string) => void
  saveSettings: (s: SchoolSettings) => void
  resetDemo: () => void
  dbReady: boolean
  toast: string | null
  showToast: (msg: string) => void
}

const Ctx = createContext<Store | null>(null)

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch { return fallback }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<DB>(() => load(DB_KEY, seedDB))
  const [user, setUser] = useState<User | null>(() => load(USER_KEY, null))
  const [settings, setSettings] = useState<SchoolSettings>(() => load(SETTINGS_KEY, defaultSettings))
  const [toast, setToast] = useState<string | null>(null)
  const [dbReady, setDbReady] = useState(false)

  useEffect(() => { localStorage.setItem(DB_KEY, JSON.stringify(db)) }, [db])

  // Database is the source of truth: load all collections from Neon on
  // startup. If the DB is connected but empty, seed the minimal mock set.
  useEffect(() => {
    localStorage.removeItem('educore-erp-db-v1') // drop the old large demo dataset
    let cancelled = false
    ;(async () => {
      const remote = await dbLoadAll()
      if (cancelled) return
      if (!remote) { setDbReady(true); return } // offline / no DB: keep minimal local mock
      const total = Object.values(remote).reduce((a, rows) => a + (rows?.length ?? 0), 0)
      if (total === 0) {
        if (await dbReplaceAll(seedDB)) { if (!cancelled) setDb(seedDB) }
      } else if (!cancelled) setDb({ ...seedDB, ...remote })
      if (!cancelled) setDbReady(true)
    })()
    return () => { cancelled = true }
  }, [])
  useEffect(() => { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)) }, [settings])

  const showToast = useCallback((msg: string) => {
    setToast(msg)
    window.setTimeout(() => setToast(null), 3200)
  }, [])

  const login = useCallback((email: string, password: string) => {
    const found = demoUsers.find(u => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password)
    if (!found) return 'Invalid email or password. Try a demo account below.'
    setUser(found)
    localStorage.setItem(USER_KEY, JSON.stringify(found))
    return null
  }, [])

  const logout = useCallback(() => { setUser(null); localStorage.removeItem(USER_KEY) }, [])

  const addRow = useCallback((c: CollectionName, row: Omit<Row, 'id'>, idPrefix: string) => {
    const created = { ...row, id: `${idPrefix}-${Date.now().toString(36).toUpperCase()}` } as Row
    setDb(prev => ({ ...prev, [c]: [created, ...prev[c]] }))
    void dbSave(c, [created])
    return created
  }, [])

  const updateRow = useCallback((c: CollectionName, id: string, patch: Partial<Row>) => {
    setDb(prev => {
      const next = prev[c].map(r => (r.id === id ? { ...r, ...patch } : r))
      const changed = next.find(r => r.id === id)
      if (changed) void dbSave(c, [changed])
      return { ...prev, [c]: next }
    })
  }, [])

  const deleteRow = useCallback((c: CollectionName, id: string) => {
    setDb(prev => ({ ...prev, [c]: prev[c].filter(r => r.id !== id) }))
    void dbDelete(c, id)
  }, [])

  const saveSettings = useCallback((s: SchoolSettings) => setSettings(s), [])
  const resetDemo = useCallback(() => { setDb(seedDB); setSettings(defaultSettings); void dbReplaceAll(seedDB) }, [])

  const value = useMemo<Store>(() => ({
    db, user, settings, dbReady, login, logout, addRow, updateRow, deleteRow, saveSettings, resetDemo, toast, showToast,
  }), [db, user, settings, dbReady, login, logout, addRow, updateRow, deleteRow, saveSettings, resetDemo, toast, showToast])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useStore(): Store {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}

export const fmtMoney = (n: number, currency = '₹') =>
  `${currency}${n.toLocaleString('en-IN')}`
