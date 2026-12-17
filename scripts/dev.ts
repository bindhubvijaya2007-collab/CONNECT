/**
 * Starts the API and the Vite dev server together. Vite proxies /api to the
 * API, so the app behaves exactly as it does in production (same origin,
 * HttpOnly session cookie).
 */
const children = [
  Bun.spawn(['bun', 'run', 'dev:server'], { stdout: 'inherit', stderr: 'inherit' }),
  Bun.spawn(['bun', 'run', 'dev:web'], { stdout: 'inherit', stderr: 'inherit' }),
]

function shutdown() {
  for (const child of children) {
    try {
      child.kill()
    } catch {
      /* already stopped */
    }
  }
  process.exit(0)
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)

await Promise.race(children.map((child) => child.exited))
shutdown()
