import { Database } from 'bun:sqlite'
import { mkdirSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'

/**
 * SQLite connection for the local server. Every query in `server/` uses the
 * small helper functions below, so switching to the PostgreSQL schema in
 * `server/db/schema.postgres.sql` only touches this file.
 */
const file = resolve(process.env.DATABASE_FILE ?? 'server/data/connect.db')
mkdirSync(dirname(file), { recursive: true })

export const db = new Database(file, { create: true })
db.exec('PRAGMA journal_mode = WAL;')
db.exec('PRAGMA foreign_keys = ON;')
db.exec(readFileSync(new URL('./db/schema.sql', import.meta.url), 'utf8'))

// Small in-place migrations for databases created by an older build.
const skillColumns = db.query('PRAGMA table_info(local_skills)').all() as { name: string }[]
if (!skillColumns.some((column) => column.name === 'states')) {
  db.exec("ALTER TABLE local_skills ADD COLUMN states TEXT NOT NULL DEFAULT '[]'")
}

// Study room scheduling and live-session state (added for the virtual study
// space). Existing databases receive the columns in place.
const roomColumns = db.query('PRAGMA table_info(study_rooms)').all() as { name: string }[]
if (!roomColumns.some((column) => column.name === 'scheduled_at')) {
  db.exec('ALTER TABLE study_rooms ADD COLUMN scheduled_at INTEGER')
}
if (!roomColumns.some((column) => column.name === 'session_status')) {
  db.exec("ALTER TABLE study_rooms ADD COLUMN session_status TEXT NOT NULL DEFAULT 'scheduled'")
}

export function rows<T>(sql: string, ...params: unknown[]): T[] {
  return db.query(sql).all(...(params as never[])) as T[]
}

export function row<T>(sql: string, ...params: unknown[]): T | null {
  return (db.query(sql).get(...(params as never[])) as T | undefined) ?? null
}

export function run(sql: string, ...params: unknown[]) {
  return db.query(sql).run(...(params as never[]))
}

export function count(table: string): number {
  const result = row<{ n: number }>(`SELECT COUNT(*) AS n FROM ${table}`)
  return result?.n ?? 0
}

export function now(): number {
  return Date.now()
}
