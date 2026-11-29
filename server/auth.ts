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

export function deleteSession(token: string): void {
  db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(hashToken(token))
}
