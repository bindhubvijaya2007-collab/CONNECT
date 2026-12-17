import { createHash, randomBytes } from 'node:crypto'
import type { NextFunction, Request, Response } from 'express'
import { row, run } from './db.ts'

export type SessionUser = {
  id: string
  name: string
  email: string
  phone: string
  country: string
  state: string | null
  district: string | null
  city: string | null
  village: string | null
  education: string | null
  language: string
  role: 'learner' | 'admin'
  created_at: number
}

const COOKIE = 'connect_session'
const SESSION_DAYS = 7

function sha256(value: string): string {
  return createHash('sha256').update(value).digest('hex')
}

export async function hashPassword(password: string): Promise<string> {
  // Bun ships argon2id hashing; no plain-text password ever reaches the database.
  return Bun.password.hash(password, { algorithm: 'argon2id', memoryCost: 19_456, timeCost: 2 })
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  try {
    return await Bun.password.verify(password, hash)
  } catch {
    return false
  }
}

export function createSession(userId: string): { token: string; expiresAt: number } {
  const token = randomBytes(32).toString('base64url')
  const expiresAt = Date.now() + SESSION_DAYS * 86_400_000
  run(
    'INSERT INTO sessions (id, user_id, token_hash, created_at, expires_at) VALUES (?, ?, ?, ?, ?)',
    randomBytes(12).toString('hex'),
    userId,
    sha256(token),
    Date.now(),
    expiresAt,
  )
  return { token, expiresAt }
}

export function destroySession(token: string | undefined) {
  if (!token) return
  run('DELETE FROM sessions WHERE token_hash = ?', sha256(token))
}

export function readToken(req: Request): string | undefined {
  const header = req.get('authorization')
  if (header?.startsWith('Bearer ')) return header.slice(7).trim()
  const raw = req.headers.cookie ?? ''
  for (const part of raw.split(';')) {
    const [name, ...rest] = part.trim().split('=')
    if (name === COOKIE) return decodeURIComponent(rest.join('='))
  }
  return undefined
}

export function setSessionCookie(res: Response, token: string, maxAgeMs: number) {
  const parts = [
    `${COOKIE}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${Math.floor(maxAgeMs / 1000)}`,
  ]
  if (process.env.NODE_ENV === 'production') parts.push('Secure')
  res.append('Set-Cookie', parts.join('; '))
}

export function clearSessionCookie(res: Response) {
  res.append(
    'Set-Cookie',
    `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${process.env.NODE_ENV === 'production' ? '; Secure' : ''}`,
  )
}

export function sessionUser(req: Request): SessionUser | null {
  const token = readToken(req)
  if (!token) return null
  const found = row<SessionUser & { expires_at: number }>(
    `SELECT u.id, u.name, u.email, u.phone, u.country, u.state, u.district, u.city, u.village,
            u.education, u.language, r.name AS role, u.created_at, s.expires_at
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       JOIN roles r ON r.id = u.role_id
      WHERE s.token_hash = ?`,
    sha256(token),
  )
  if (!found) return null
  if (found.expires_at < Date.now()) {
    run('DELETE FROM sessions WHERE token_hash = ?', sha256(token))
    return null
  }
  return found
}

export function optionalUser(req: Request, _res: Response, next: NextFunction) {
  const user = sessionUser(req)
  if (user) _res.locals.user = user
  next()
}

export function requireUser(req: Request, res: Response, next: NextFunction) {
  const user = sessionUser(req)
  if (!user) {
    res.status(401).json({ error: 'Sign in to continue.' })
    return
  }
  res.locals.user = user
  next()
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const user = sessionUser(req)
  if (!user) {
    res.status(401).json({ error: 'Sign in to continue.' })
    return
  }
  if (user.role !== 'admin') {
    res.status(403).json({ error: 'Administrator access is required for this action.' })
    return
  }
  res.locals.user = user
  next()
}

/** Very small in-memory limiter for credential endpoints. */
const attempts = new Map<string, { count: number; resetAt: number }>()

export function rateLimit(key: string, limit = 12, windowMs = 10 * 60_000): boolean {
  const entry = attempts.get(key)
  const time = Date.now()
  if (!entry || entry.resetAt < time) {
    attempts.set(key, { count: 1, resetAt: time + windowMs })
    return true
  }
  entry.count += 1
  return entry.count <= limit
}

export function resetRateLimit(key: string) {
  attempts.delete(key)
}
