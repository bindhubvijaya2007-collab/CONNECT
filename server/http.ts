import type { NextFunction, Request, Response } from 'express'

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

export function fail(status: number, message: string): never {
  throw new ApiError(status, message)
}

export function str(value: unknown, field: string, { min = 1, max = 500 } = {}): string {
  if (typeof value !== 'string') fail(400, `${field} is required.`)
  const trimmed = value.trim()
  if (trimmed.length < min) fail(400, `${field} is too short.`)
  if (trimmed.length > max) fail(400, `${field} is too long.`)
  return trimmed
}

export function optionalStr(value: unknown, field: string, max = 500): string | null {
  if (value === undefined || value === null || value === '') return null
  if (typeof value !== 'string') fail(400, `${field} must be text.`)
  const trimmed = value.trim()
  if (trimmed.length > max) fail(400, `${field} is too long.`)
  return trimmed || null
}

export function email(value: unknown): string {
  const input = str(value, 'Email address', { min: 5, max: 160 }).toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input)) fail(400, 'Enter a valid email address.')
  return input
}

export function phone(value: unknown): string {
  const input = str(value, 'Phone number', { min: 8, max: 20 })
  if (!/^[+\d][\d\s-]{7,18}$/.test(input)) fail(400, 'Enter a valid phone number.')
  return input
}

export function int(value: unknown, field: string, { min = 0, max = 1_000_000 } = {}): number {
  const n = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(n)) fail(400, `${field} must be a number.`)
  if (n < min || n > max) fail(400, `${field} is out of range.`)
  return Math.round(n)
}

export function oneOf<T extends string>(value: unknown, allowed: readonly T[], field: string): T {
  if (typeof value !== 'string' || !allowed.includes(value as T)) {
    fail(400, `${field} must be one of: ${allowed.join(', ')}.`)
  }
  return value as T
}

export function stringList(value: unknown, field: string, max = 40): string[] {
  if (value === undefined || value === null) return []
  if (typeof value === 'string') {
    return value
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, max)
  }
  if (!Array.isArray(value)) fail(400, `${field} must be a list.`)
  return value
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, max)
}

export function asyncRoute(
  handler: (req: Request, res: Response) => Promise<unknown> | unknown,
) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(handler(req, res)).catch(next)
  }
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ApiError) {
    res.status(err.status).json({ error: err.message })
    return
  }
  console.error('[api] unhandled error', err)
  res.status(500).json({ error: 'The server could not complete this request.' })
}
