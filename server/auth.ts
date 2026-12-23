import { randomBytes, scryptSync, timingSafeEqual, createHash } from 'node:crypto'
import { db } from './db.ts'

const SESSION_DAYS = 365
export const SESSION_COOKIE = 'gym_session'
export const SESSION_MAX_AGE = SESSION_DAYS * 24 * 60 * 60

export function hashPassword(password: string): string {
  const salt = randomBytes(16)
  const hash = scryptSync(password, salt, 64)
  return `${salt.toString('hex')}:${hash.toString('hex')}`
}

export function verifyPassword(password: string, stored: string): boolean {
  const [saltHex, hashHex] = stored.split(':')
  const expected = Buffer.from(hashHex, 'hex')
  const actual = scryptSync(password, Buffer.from(saltHex, 'hex'), expected.length)
  return timingSafeEqual(actual, expected)
}

// only a hash of the token is stored, so a leaked DB can't be used to log in
const hashToken = (token: string) => createHash('sha256').update(token).digest('hex')

export function createSession(userId: number): string {
  const token = randomBytes(32).toString('hex')
  db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)')
    .run(hashToken(token), userId, Date.now() + SESSION_MAX_AGE * 1000)
  return token
}

export function getSessionUserId(token: string): number | null {
  const row = db.prepare('SELECT user_id, expires_at FROM sessions WHERE token_hash = ?')
    .get(hashToken(token)) as { user_id: number, expires_at: number } | undefined
  if (!row) return null
  if (row.expires_at < Date.now()) {
    deleteSession(token)
    return null
  }
  return row.user_id
}

// ---------- failed login limits ----------

export const FAILURES_BEFORE_HINT = 3    // then suggest asking the admin for a password reset
export const FAILURES_BEFORE_LOCK = 10   // then lock the username for a while
const FIRST_LOCK_MS = 15 * 60 * 1000     // 15 minutes, doubling with each further failure
const MAX_LOCK_MS = 24 * 60 * 60 * 1000  // capped at a day

// ms left before this username can try again, or 0 if it isn't locked
export function lockRemaining(username: string): number {
  const row = db.prepare('SELECT locked_until FROM login_failures WHERE username = ?')
    .get(username) as { locked_until: number } | undefined
  return Math.max(0, (row?.locked_until ?? 0) - Date.now())
}

// records a failed login and returns the failure count and any lock it caused (ms, 0 if none)
export function recordFailure(username: string): { failures: number, lockMs: number } {
  const row = db.prepare('SELECT failures FROM login_failures WHERE username = ?')
    .get(username) as { failures: number } | undefined
  const failures = (row?.failures ?? 0) + 1
  // exponential backoff: every failure from the 10th on locks for twice as long as the one before
  const lockMs = failures >= FAILURES_BEFORE_LOCK
    ? Math.min(FIRST_LOCK_MS * 2 ** (failures - FAILURES_BEFORE_LOCK), MAX_LOCK_MS)
    : 0
  db.prepare(`
    INSERT INTO login_failures (username, failures, locked_until) VALUES (?, ?, ?)
    ON CONFLICT (username) DO UPDATE SET failures = excluded.failures, locked_until = excluded.locked_until
  `).run(username, failures, lockMs ? Date.now() + lockMs : 0)
  return { failures, lockMs }
}

export function clearFailures(username: string): void {
  db.prepare('DELETE FROM login_failures WHERE username = ?').run(username)
}

export function deleteSession(token: string): void {
  db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(hashToken(token))
}
