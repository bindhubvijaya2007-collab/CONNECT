import { randomBytes } from 'node:crypto'
import { count, row, rows, run } from './db.ts'
import { seedDatabase } from './seed.ts'
import { runSync, type PortalRow } from './routes/portals.ts'

export type UpdateRunRow = {
  id: string
  started_at: number
  finished_at: number | null
  trigger: string
  status: string
  total_courses: number
  total_jobs: number
  new_listings: number
  updated_records: number
  expired_listings: number
  duplicates_removed: number
  failed_connections: number
  verified_links: number
  summary: string
  errors: string
}

export type UpdateRun = {
  id: string
  startedAt: number
  finishedAt: number | null
  trigger: string
  status: string
  totalCourses: number
  totalJobs: number
  newListings: number
  updatedRecords: number
  expiredListings: number
  duplicatesRemoved: number
  failedConnections: number
  verifiedLinks: number
  summary: {
    portalSyncs?: number
    linkCheck?: { checked: number; ok: number; unreachable: number }
    unreachableLinks?: number
    details?: { source: string; ok: boolean; message: string }[]
    note?: string
  }
  errors: string[]
  durationMs: number | null
}

const MAX_LINK_CHECKS = Math.max(Number(process.env.UPDATE_LINK_CHECK_LIMIT ?? 30), 0)
const LINK_TIMEOUT_MS = 6000
let activeRun = false

function parseJson<T>(value: string, fallback: T): T {
  try {
    return JSON.parse(value) as T
  } catch {
    return fallback
  }
}

export function serializeUpdateRun(item: UpdateRunRow): UpdateRun {
  return {
    id: item.id,
    startedAt: item.started_at,
    finishedAt: item.finished_at,
    trigger: item.trigger,
    status: item.status,
    totalCourses: item.total_courses,
    totalJobs: item.total_jobs,
    newListings: item.new_listings,
    updatedRecords: item.updated_records,
    expiredListings: item.expired_listings,
    duplicatesRemoved: item.duplicates_removed,
    failedConnections: item.failed_connections,
    verifiedLinks: item.verified_links,
    summary: parseJson(item.summary, {}),
    errors: parseJson<string[]>(item.errors, []),
    durationMs: item.finished_at ? item.finished_at - item.started_at : null,
  }
}

export function updateRunById(id: string): UpdateRun | null {
  const item = row<UpdateRunRow>('SELECT * FROM update_runs WHERE id = ?', id)
  return item ? serializeUpdateRun(item) : null
}

export function listUpdateRuns(limit = 20): UpdateRun[] {
  return rows<UpdateRunRow>('SELECT * FROM update_runs ORDER BY started_at DESC LIMIT ?', limit).map(
    serializeUpdateRun,
  )
}

function fetchJsonRow(table: 'courses' | 'jobs', id: string): Record<string, unknown> | null {
  const item = row<{ payload: string }>(`SELECT payload FROM ${table} WHERE id = ?`, id)
  if (!item) return null
  return parseJson<Record<string, unknown> | null>(item.payload, null)
}

function patchPayload(table: 'courses' | 'jobs', id: string, payload: Record<string, unknown>, patch: Record<string, unknown>) {
  const next = { ...payload, ...patch }
  run(`UPDATE ${table} SET payload = ?, updated_at = ? WHERE id = ?`, JSON.stringify(next), Date.now(), id)
}

async function checkLink(url: string): Promise<boolean> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), LINK_TIMEOUT_MS)
  try {
    const response = await fetch(url, {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'user-agent': 'CONNECT-link-check/1.0 (official link verification)',
        accept: 'text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8',
      },
    })
    await response.body?.cancel().catch(() => undefined)
    // 403 and 429 usually mean the site is reachable but blocks automated
    // clients. Treat those as reachable and keep the last verified state.
    return response.status < 500
  } catch {
    return false
  } finally {
    clearTimeout(timer)
  }
}

type LinkCandidate = {
  table: 'courses' | 'jobs'
  id: string
  url: string
  priority: number
  payload: Record<string, unknown>
}

function normalise(value: string) {
  return value.toLowerCase().replace(/\s+/g, ' ').trim()
}

/**
 * Daily data-maintenance run.
 *
 * Steps: sync the bundled catalogue, sync enabled job portals, mark expired
 * opportunities unavailable, hide duplicate listings, and verify external
 * registration/application links. A failed source never deletes a record: the
 * last verified information stays in place and the link is marked unreachable.
 */
export async function runDailyUpdate(trigger: 'scheduled' | 'manual' = 'scheduled'): Promise<UpdateRun> {
  if (activeRun) {
    const error = new Error('An update run is already in progress. Try again when it finishes.') as Error & { status?: number }
    error.status = 409
    throw error
  }
  activeRun = true
  const runId = `update-${randomBytes(5).toString('hex')}`
  const startedAt = Date.now()
  const errors: string[] = []
  const details: { source: string; ok: boolean; message: string }[] = []
  let status: 'ok' | 'partial' | 'failed' = 'ok'
  let newListings = 0
  let updatedRecords = 0
  let expiredListings = 0
  let duplicatesRemoved = 0
  let failedConnections = 0
  let verifiedLinksCount = 0
  let linkOk = 0
  let linkUnreachable = 0
  let linkChecked = 0
  const today = new Date().toISOString().slice(0, 10)

  run(
    "INSERT INTO update_runs (id, started_at, trigger, status, summary, errors) VALUES (?, ?, ?, 'running', '{}', '[]')",
    runId,
    startedAt,
    trigger,
  )

  try {
    // 1. Sync the bundled catalogue (idempotent: only missing rows are added).
    try {
      const beforeCourses = count('courses')
      const beforeJobs = count('jobs')
      await seedDatabase()
      const addedCourses = Math.max(0, count('courses') - beforeCourses)
      const addedJobs = Math.max(0, count('jobs') - beforeJobs)
      newListings += addedCourses + addedJobs
      details.push({
        source: 'CONNECT catalogue',
        ok: true,
        message: `Catalogue sync complete. Added ${addedCourses} courses and ${addedJobs} opportunities from the bundled datasets.`,
      })
    } catch (error) {
      status = 'partial'
      const message = (error as Error).message
      errors.push(`Catalogue sync: ${message}`)
      details.push({ source: 'CONNECT catalogue', ok: false, message })
    }

    // 2. Sync enabled job portal connectors (Adzuna / Jooble).
    const portalList = rows<PortalRow>('SELECT * FROM job_portals WHERE enabled = 1')
    for (const portal of portalList) {
      try {
        const result = await runSync(portal)
        newListings += result.imported
        details.push({ source: `${portal.name} (${portal.provider})`, ok: true, message: result.message })
      } catch (error) {
        failedConnections += 1
        status = 'partial'
        const message = (error as Error).message
        errors.push(`Job portal ${portal.name}: ${message}`)
        details.push({ source: `${portal.name} (${portal.provider})`, ok: false, message })
        run(
          'UPDATE job_portals SET last_sync_at = ?, last_status = ?, last_message = ?, updated_at = ? WHERE id = ?',
          Date.now(),
          'error',
          message,
          Date.now(),
          portal.id,
        )
      }
    }
    if (portalList.length === 0) {
      details.push({
        source: 'Job portals',
        ok: true,
        message: 'No external job portal is enabled. Add an Adzuna or Jooble key in Admin → Job portals to receive live listings.',
      })
    }

    // 3. Mark expired, filled or closed opportunities unavailable (never delete).
    const jobRows = rows<{ id: string; payload: string }>('SELECT id, payload FROM jobs')
    const now = Date.now()
    for (const item of jobRows) {
      const payload = parseJson<Record<string, unknown> | null>(item.payload, null)
      if (!payload) continue
      const availability = String(payload.availability ?? 'Open')
      if (availability === 'Expired' || availability === 'Closed' || availability === 'Filled') continue
      let expired = false
      if (typeof payload.expiresAt === 'number' && payload.expiresAt < now) expired = true
      const deadline = typeof payload.deadline === 'string' ? payload.deadline.trim() : ''
      const dateMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(deadline)
      if (dateMatch) {
        const endOfDay = new Date(`${dateMatch[1]}-${dateMatch[2]}-${dateMatch[3]}T23:59:59`).getTime()
        if (!Number.isNaN(endOfDay) && endOfDay < now) expired = true
      }
      if (expired) {
        patchPayload('jobs', item.id, payload, { availability: 'Expired', statusUpdatedAt: today })
        expiredListings += 1
        updatedRecords += 1
      }
    }

    // 4. Detect duplicates by exact title + provider (courses) or title + org + district (jobs).
    const courseSeen = new Map<string, string>()
    const courseRows = rows<{ id: string; title: string; provider: string; published: number; payload: string }>(
      'SELECT id, title, provider, published, payload FROM courses ORDER BY rowid ASC',
    )
    for (const item of courseRows) {
      const key = normalise(`${item.title}|${item.provider}`)
      const keep = courseSeen.get(key)
      if (!keep) {
        courseSeen.set(key, item.id)
        continue
      }
      if (item.published) {
        const payload = parseJson<Record<string, unknown> | null>(item.payload, null)
        if (payload) patchPayload('courses', item.id, payload, { duplicateOf: keep })
        run('UPDATE courses SET published = 0 WHERE id = ?', item.id)
        duplicatesRemoved += 1
        updatedRecords += 1
      }
    }

    const jobSeen = new Map<string, string>()
    const dupJobRows = rows<{ id: string; title: string; org: string; district: string | null; published: number; payload: string }>(
      'SELECT id, title, org, district, published, payload FROM jobs ORDER BY rowid ASC',
    )
    for (const item of dupJobRows) {
      const key = normalise(`${item.title}|${item.org}|${item.district ?? ''}`)
      const keep = jobSeen.get(key)
      if (!keep) {
        jobSeen.set(key, item.id)
        continue
      }
      if (item.published) {
        const payload = parseJson<Record<string, unknown> | null>(item.payload, null)
        if (payload) patchPayload('jobs', item.id, payload, { duplicateOf: keep })
        run('UPDATE jobs SET published = 0 WHERE id = ?', item.id)
        duplicatesRemoved += 1
        updatedRecords += 1
      }
    }

    // 5. Verify external registration and application links.
    const candidates: LinkCandidate[] = []
    const courseRowsForLinks = rows<{ id: string; payload: string }>('SELECT id, payload FROM courses WHERE published = 1')
    for (const item of courseRowsForLinks) {
      const payload = parseJson<Record<string, unknown> | null>(item.payload, null)
      if (!payload) continue
      const url = typeof payload.registrationUrl === 'string' ? payload.registrationUrl.trim() : ''
      if (!/^https?:\/\//i.test(url)) continue
      if (payload.verification === 'demo') continue
      candidates.push({
        table: 'courses',
        id: item.id,
        url,
        priority: payload.verification === 'official-link' ? 0 : 1,
        payload,
      })
    }
    const jobRowsForLinks = rows<{ id: string; payload: string }>('SELECT id, payload FROM jobs WHERE published = 1')
    for (const item of jobRowsForLinks) {
      const payload = parseJson<Record<string, unknown> | null>(item.payload, null)
      if (!payload) continue
      if (payload.verification === 'demo' || payload.verification === 'sample-dataset') {
        // Sample datasets are labelled as snapshots. Only portal listings with
        // an original application URL are verified live.
        if (payload.verification === 'sample-dataset' && payload.sourceUrl && /^https?:\/\//i.test(String(payload.sourceUrl))) {
          // The board homepage is reachable enough to verify the source exists;
          // the individual sample record is still labelled as a sample.
        } else {
          continue
        }
      }
      const url =
        typeof payload.applicationUrl === 'string' && /^https?:\/\//i.test(payload.applicationUrl)
          ? payload.applicationUrl.trim()
          : typeof payload.sourceUrl === 'string' && /^https?:\/\//i.test(payload.sourceUrl)
            ? payload.sourceUrl.trim()
            : ''
      if (!url) continue
      candidates.push({
        table: 'jobs',
        id: item.id,
        url,
        priority: payload.portalId ? 0 : 2,
        payload,
      })
    }

    candidates.sort((a, b) => a.priority - b.priority)
    const uniqueUrls = Array.from(new Set(candidates.map((item) => item.url))).slice(0, MAX_LINK_CHECKS)
    const urlResults = new Map<string, boolean>()
    for (let i = 0; i < uniqueUrls.length; i += 4) {
      const chunk = uniqueUrls.slice(i, i + 4)
      const results = await Promise.all(chunk.map(async (url) => [url, await checkLink(url)] as const))
      results.forEach(([url, ok]) => urlResults.set(url, ok))
    }
    linkChecked = uniqueUrls.length
    for (const [url, ok] of urlResults) {
      if (ok) linkOk += 1
      else linkUnreachable += 1
      void url
    }

    for (const candidate of candidates) {
      const result = urlResults.get(candidate.url)
      if (result === undefined) continue
      if (result) {
        patchPayload(candidate.table, candidate.id, candidate.payload, {
          lastVerified: today,
          linkStatus: 'ok',
        })
        verifiedLinksCount += 1
      } else {
        patchPayload(candidate.table, candidate.id, candidate.payload, {
          linkStatus: 'unreachable',
        })
      }
      updatedRecords += 1
    }

    if (linkUnreachable > 0) {
      errors.push(
        `${linkUnreachable} external link(s) could not be reached. Their records kept the last verified date and are marked as possibly outdated.`,
      )
    }

    details.push({
      source: 'Link verification',
      ok: linkUnreachable === 0,
      message:
        linkChecked === 0
          ? 'No external verification links were available to check in this run.'
          : `Checked ${linkChecked} unique external links: ${linkOk} reachable, ${linkUnreachable} unreachable. Records with unreachable links keep their last verified date.`,
    })

    const finishedAt = Date.now()
    const summary = {
      portalSyncs: portalList.length,
      linkCheck: { checked: linkChecked, ok: linkOk, unreachable: linkUnreachable },
      unreachableLinks: linkUnreachable,
      details,
      note: 'Failed sources never delete records. Existing listings keep their last verified date and are shown as possibly outdated when their link is unreachable.',
    }
    run(
      `UPDATE update_runs
          SET finished_at = ?, status = ?, total_courses = ?, total_jobs = ?, new_listings = ?,
              updated_records = ?, expired_listings = ?, duplicates_removed = ?, failed_connections = ?,
              verified_links = ?, summary = ?, errors = ?
        WHERE id = ?`,
      finishedAt,
      status,
      count('courses'),
      count('jobs'),
      newListings,
      updatedRecords,
      expiredListings,
      duplicatesRemoved,
      failedConnections,
      verifiedLinksCount,
      JSON.stringify(summary),
      JSON.stringify(errors),
      runId,
    )
  } catch (error) {
    const message = (error as Error).message
    errors.push(message)
    run(
      `UPDATE update_runs
          SET finished_at = ?, status = 'failed', total_courses = ?, total_jobs = ?, new_listings = ?,
              updated_records = ?, expired_listings = ?, duplicates_removed = ?, failed_connections = ?,
              verified_links = ?, summary = ?, errors = ?
        WHERE id = ?`,
      Date.now(),
      count('courses'),
      count('jobs'),
      newListings,
      updatedRecords,
      expiredListings,
      duplicatesRemoved,
      failedConnections,
      verifiedLinksCount,
      JSON.stringify({ details, note: 'The update run failed before finishing. Existing data was kept.' }),
      JSON.stringify(errors),
      runId,
    )
  } finally {
    activeRun = false
  }

  return updateRunById(runId) as UpdateRun
}

export function startScheduler() {
  if ((process.env.SCHEDULER_ENABLED ?? 'true').toLowerCase() === 'false') {
    console.log('[connect-scheduler] disabled by SCHEDULER_ENABLED=false')
    return
  }
  const scheduleNext = () => {
    const now = new Date()
    const next = new Date(now)
    next.setHours(2, 0, 0, 0)
    if (next.getTime() <= now.getTime()) next.setDate(next.getDate() + 1)
    const delay = Math.max(next.getTime() - now.getTime(), 60_000)
    const timer = setTimeout(() => {
      void runDailyUpdate('scheduled')
        .then((result) => {
          console.log(
            `[connect-scheduler] daily update ${result.status}: +${result.newListings} new, ${result.expiredListings} expired, ${result.updatedRecords} updated, ${result.failedConnections} failed connections`,
          )
        })
        .catch((error) => console.error('[connect-scheduler] daily update failed:', (error as Error).message))
        .finally(scheduleNext)
    }, delay)
    timer.unref?.()
  }

  // Catch up after a restart if no run has happened in the last 24 hours.
  // The short delay keeps server boot fast and lets manual runs start first.
  const last = row<{ started_at: number }>('SELECT started_at FROM update_runs ORDER BY started_at DESC LIMIT 1')
  if (!last || Date.now() - last.started_at > 24 * 60 * 60 * 1000) {
    const delay = Number(process.env.SCHEDULER_CATCHUP_DELAY_MS ?? 5 * 60 * 1000)
    const catchup = setTimeout(() => {
      void runDailyUpdate('scheduled')
        .then((result) => console.log(`[connect-scheduler] catch-up update ${result.status}`))
        .catch((error) => console.error('[connect-scheduler] catch-up update failed:', (error as Error).message))
    }, Math.max(delay, 10_000))
    catchup.unref?.()
  }
  scheduleNext()
  console.log('[connect-scheduler] daily update scheduled for about 02:00 local time')
}
