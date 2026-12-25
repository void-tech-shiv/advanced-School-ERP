import { neon } from '@neondatabase/serverless'
import { Pool } from 'pg'
import { Signer } from '@aws-sdk/rds-signer'
import { awsCredentialsProvider } from '@vercel/functions/oidc'
import { attachDatabasePool } from '@vercel/functions'

/**
 * Database access.
 * Preferred: Amazon Aurora PostgreSQL connected via Vercel Storage.
 * Its env vars are prefixed ST_ (ST_PGHOST, ST_PGUSER, ST_PGDATABASE,
 * ST_PGPORT, ST_AWS_REGION, ST_AWS_ROLE_ARN) because the plain PG* names
 * were already taken by the previous Neon integration. Aurora uses IAM
 * authentication via Vercel OIDC — there is no stored password; a
 * short-lived auth token is minted per connection.
 * Fallback: Neon via DATABASE_URL (only if Aurora vars are absent).
 */

type SqlFn = {
  (strings: TemplateStringsArray, ...values: unknown[]): Promise<any[]>
  query: (text: string, params?: unknown[]) => Promise<any[]>
}

let pool: Pool | null = null
export let provider = 'none'

function auroraPool(): Pool | null {
  const host = process.env.ST_PGHOST
  if (!host) return null
  if (pool) return pool
  const port = Number(process.env.ST_PGPORT || 5432)
  const user = process.env.ST_PGUSER || 'postgres'
  const region = process.env.ST_AWS_REGION
  const signer = new Signer({
    hostname: host,
    port,
    username: user,
    region,
    credentials: awsCredentialsProvider({
      roleArn: process.env.ST_AWS_ROLE_ARN,
      clientConfig: { region },
    }),
  })
  pool = new Pool({
    host,
    port,
    user,
    database: process.env.ST_PGDATABASE || 'postgres',
    password: () => signer.getAuthToken(),
    ssl: { rejectUnauthorized: false },
    max: 3,
  })
  try { attachDatabasePool(pool) } catch { /* not on Vercel runtime */ }
  provider = 'aurora-postgres'
  return pool
}

export function getSql(): SqlFn | null {
  const p = auroraPool()
  if (p) {
    const sql = (async (strings: TemplateStringsArray, ...values: unknown[]) => {
      let text = strings[0]
      values.forEach((_, i) => { text += `$${i + 1}` + strings[i + 1] })
      const r = await p.query(text, values as any[])
      return r.rows
    }) as SqlFn
    sql.query = async (text: string, params: unknown[] = []) => (await p.query(text, params as any[])).rows
    return sql
  }
  const url = process.env.DATABASE_URL
  if (!url) return null
  provider = 'neon-postgres'
  return neon(url) as unknown as SqlFn
}

export const SCHEMA = `
CREATE TABLE IF NOT EXISTS erp_records (
  collection TEXT NOT NULL,
  id TEXT NOT NULL,
  data JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (collection, id)
);
CREATE INDEX IF NOT EXISTS erp_records_collection_idx ON erp_records (collection);
`
