import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import express from 'express'
import { seedDatabase } from './seed.ts'
import { errorHandler } from './http.ts'
import { authRouter } from './routes/auth.ts'
import { catalogRouter } from './routes/catalog.ts'
import { learningRouter } from './routes/learning.ts'
import { employmentRouter } from './routes/employment.ts'
import { adminRouter } from './routes/admin.ts'
import { searchRouter } from './routes/search.ts'
import { datasetsRouter } from './routes/datasets.ts'
import { portalsRouter, seedPortalsFromEnv } from './routes/portals.ts'
import { roomsRouter } from './routes/rooms.ts'
import { governmentRouter } from './routes/government.ts'
import { updatesRouter } from './routes/updates.ts'
import { startScheduler } from './scheduler.ts'

// API_PORT wins so a locally polluted generic PORT variable cannot move the
// development server away from the Vite proxy target.
const PORT = Number(process.env.API_PORT ?? process.env.PORT ?? 8787)
const app = express()

app.disable('x-powered-by')
app.use(express.json({ limit: '1mb' }))

// Optional separate frontend origin (for example a Vite dev server on another
// port). Same-origin deployments need no CORS at all.
app.use((req, res, next) => {
  const allowed = (process.env.CORS_ORIGIN ?? '').split(',').map((item) => item.trim()).filter(Boolean)
  const origin = req.headers.origin
  if (origin && allowed.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin)
    res.setHeader('Access-Control-Allow-Credentials', 'true')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS')
  }
  if (req.method === 'OPTIONS') {
    res.sendStatus(204)
    return
  }
  next()
})

// API answers depend on the session and the live database, so no browser or
// service-worker cache may keep them.
app.use('/api', (_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store')
  next()
})

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'connect-api', time: Date.now() })
})

app.use('/api/auth', authRouter)
app.use('/api', catalogRouter)
app.use('/api', learningRouter)
app.use('/api', employmentRouter)
app.use('/api', searchRouter)
app.use('/api/rooms', roomsRouter)
app.use('/api/government', governmentRouter)
app.use('/api/admin/updates', updatesRouter)
app.use('/api/admin/portals', portalsRouter)
app.use('/api/admin', adminRouter)
app.use('/api/admin', datasetsRouter)

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Unknown API route.' })
})

// Production: serve the built SPA from the same origin, so the HttpOnly
// session cookie and /api calls need no CORS or absolute URLs.
const dist = resolve(import.meta.dir, '..', 'dist')
// Vite builds with base '/CONNECT/' so the same bundle works on GitHub Pages.
// The server therefore publishes it under the same sub-path.
const WEB_BASE = process.env.WEB_BASE ?? '/CONNECT'
if (existsSync(dist)) {
  const shell = resolve(dist, 'index.html')
  app.get('/', (_req, res) => res.redirect(`${WEB_BASE}/`))
  app.use(WEB_BASE, async (req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      next()
      return
    }
    try {
      const relative = decodeURIComponent(req.path).replace(/^\/+/, '')
      if (relative) {
        const target = resolve(dist, relative)
        // Never serve outside the build folder.
        if (target.startsWith(dist)) {
          const file = Bun.file(target)
          if (await file.exists()) {
            res.setHeader('Content-Type', file.type || 'application/octet-stream')
            res.setHeader('Cache-Control', relative.startsWith('assets/') ? 'public, max-age=31536000, immutable' : 'public, max-age=60')
            res.send(Buffer.from(await file.arrayBuffer()))
            return
          }
        }
      }
      res.setHeader('Content-Type', 'text/html; charset=utf-8')
      res.setHeader('Cache-Control', 'no-cache')
      res.send(await Bun.file(shell).text())
    } catch (error) {
      next(error)
    }
  })
}

app.use(errorHandler)

await seedDatabase()
seedPortalsFromEnv()
startScheduler()

app.listen({ port: PORT, hostname: '127.0.0.1' }, () => {
  console.log(`[connect-api] listening on http://127.0.0.1:${PORT}`)
})
