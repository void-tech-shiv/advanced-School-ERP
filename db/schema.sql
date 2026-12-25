-- Advanced School ERP — Neon Postgres schema
-- Generic JSONB record store: one table for every ERP collection
-- (students, teachers, fees, attendance, ...). Run via POST /api/init
-- or paste into the Neon SQL editor.
CREATE TABLE IF NOT EXISTS erp_records (
  collection TEXT NOT NULL,
  id TEXT NOT NULL,
  data JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (collection, id)
);
CREATE INDEX IF NOT EXISTS erp_records_collection_idx ON erp_records (collection);
