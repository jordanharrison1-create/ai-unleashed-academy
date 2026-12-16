import { DatabaseSync } from 'node:sqlite'
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { randomBytes } from 'node:crypto'

// SQLite keeps the pilot simple: one file, no database service to pay for.
// Every query goes through this module, so moving to Postgres later is one file.

export type Db = DatabaseSync

export function openDb(path: string): Db {
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true })
  const db = new DatabaseSync(path)
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS teachers (
      id TEXT PRIMARY KEY, provider TEXT NOT NULL, sub TEXT NOT NULL, email TEXT, name TEXT,
      created_at INTEGER NOT NULL, UNIQUE (provider, sub)
    );
    CREATE TABLE IF NOT EXISTS classes (
      id TEXT PRIMARY KEY, teacher_id TEXT NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
      name TEXT NOT NULL, code TEXT NOT NULL UNIQUE, settings TEXT NOT NULL, retain_until TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS students (
      id TEXT PRIMARY KEY, class_id TEXT NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
      name TEXT NOT NULL, provider TEXT, sub_hash TEXT, comeback TEXT NOT NULL,
      progress TEXT, progress_at INTEGER, last_seen INTEGER, nudge TEXT, created_at INTEGER NOT NULL,
      UNIQUE (class_id, sub_hash)
    );
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY, kind TEXT NOT NULL, user_id TEXT NOT NULL, expires_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS oauth_states (
      state TEXT PRIMARY KEY, verifier TEXT NOT NULL, provider TEXT NOT NULL, intent TEXT NOT NULL, created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS ai_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT, class_id TEXT NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
      student_id TEXT REFERENCES students(id) ON DELETE CASCADE, feature TEXT NOT NULL,
      prompt TEXT NOT NULL, reply TEXT NOT NULL, flags TEXT NOT NULL, created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS ai_usage (student_id TEXT NOT NULL, day TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (student_id, day));
  `)
  if (!db.prepare('SELECT v FROM meta WHERE k = ?').get('salt'))
    db.prepare('INSERT INTO meta (k, v) VALUES (?, ?)').run('salt', randomBytes(32).toString('hex'))
  return db
}

export const salt = (db: Db) => (db.prepare('SELECT v FROM meta WHERE k = ?').get('salt') as { v: string }).v

/**
 * GDPR storage limitation: a class's student data is deleted once its school year ends
 * (31 August after the class was made), plus 30 days for teachers to export portfolios.
 */
export function purgeExpired(db: Db, now = new Date()) {
  const day = now.toISOString().slice(0, 10)
  const r = db.prepare('DELETE FROM classes WHERE retain_until < ?').run(day)
  db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(now.getTime())
  db.prepare('DELETE FROM oauth_states WHERE created_at < ?').run(now.getTime() - 15 * 60_000)
  return Number(r.changes)
}

export function retainUntil(now = new Date()) {
  const y = now.getMonth() >= 8 ? now.getFullYear() + 1 : now.getFullYear()
  return `${y}-09-30`
}
