/**
 * Thin client for the CONNECT API. Requests are same-origin by default, which
 * is what the HttpOnly session cookie needs. For a separately hosted API set
 * VITE_API_BASE_URL (for example https://connect-api.example.com).
 */
const BASE = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '')

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers)
  if (init.body && !headers.has('content-type')) headers.set('content-type', 'application/json')
  const response = await fetch(`${BASE}/api${path}`, {
    credentials: 'include',
    ...init,
    headers,
  })
  const text = await response.text()
  let data: unknown = null
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = null
    }
  }
  if (!response.ok) {
    const message =
      (data as { error?: string } | null)?.error ?? `The server returned ${response.status}.`
    throw new ApiError(response.status, message)
  }
  return data as T
}

export const apiBase = BASE

/** True when the CONNECT API answers. Used to choose the data layer. */
export async function probeApi(): Promise<boolean> {
  try {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 2500)
    const response = await fetch(`${BASE}/api/health`, {
      credentials: 'include',
      signal: controller.signal,
    })
    clearTimeout(timer)
    if (!response.ok) return false
    const data = (await response.json()) as { service?: string }
    return data?.service === 'connect-api'
  } catch {
    return false
  }
}
