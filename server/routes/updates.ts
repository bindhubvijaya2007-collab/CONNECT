import { Router } from 'express'
import { rows } from '../db.ts'
import { fail } from '../http.ts'
import { requireAdmin } from '../auth.ts'
import { listUpdateRuns, runDailyUpdate, serializeUpdateRun, type UpdateRunRow } from '../scheduler.ts'
import { GOVERNMENT_PLATFORMS } from '../../src/data/governmentPlatforms.ts'

/**
 * Admin monitoring for the daily data-update automation.
 * Every route requires an admin session.
 */
export const updatesRouter = Router()
updatesRouter.use(requireAdmin)

function parsePayload(value: string): Record<string, unknown> | null {
  try {
    return JSON.parse(value) as Record<string, unknown>
  } catch {
    return null
  }
}

function overview() {
  const runs = listUpdateRuns(20)
  const lastSuccessRow = rows<UpdateRunRow>(
    "SELECT * FROM update_runs WHERE status IN ('ok', 'partial') ORDER BY started_at DESC LIMIT 1",
  )[0]
  const lastFullSuccessRow = rows<UpdateRunRow>(
    "SELECT * FROM update_runs WHERE status = 'ok' ORDER BY started_at DESC LIMIT 1",
  )[0]
  const lastRunRow = rows<UpdateRunRow>('SELECT * FROM update_runs ORDER BY started_at DESC LIMIT 1')[0]

  let officialCourses = 0
  let demoCourses = 0
  let courseUnreachable = 0
  let courseLatestVerified = ''
  const courseRows = rows<{ payload: string }>('SELECT payload FROM courses WHERE published = 1')
  for (const item of courseRows) {
    const payload = parsePayload(item.payload)
    if (!payload) continue
    if (payload.verification === 'official-link' || payload.verification === 'verified') officialCourses += 1
    if (payload.verification === 'demo') demoCourses += 1
    if (payload.linkStatus === 'unreachable') courseUnreachable += 1
    if (typeof payload.lastVerified === 'string' && payload.lastVerified > courseLatestVerified) {
      courseLatestVerified = payload.lastVerified
    }
  }

  let liveJobs = 0
  let demoJobs = 0
  let sampleJobs = 0
  let portalJobs = 0
  let expiredJobs = 0
  let jobUnreachable = 0
  let jobLatestVerified = ''
  let internships = 0
  let employment = 0
  const jobRows = rows<{ kind: string; payload: string }>('SELECT kind, payload FROM jobs WHERE published = 1')
  for (const item of jobRows) {
    const payload = parsePayload(item.payload)
    if (!payload) continue
    if (item.kind === 'internship') internships += 1
    else employment += 1
    if (payload.portalId) {
      portalJobs += 1
      liveJobs += 1
    } else if (payload.verification === 'sample-dataset') {
      sampleJobs += 1
    } else if (payload.verification === 'demo') {
      demoJobs += 1
    }
    if (payload.availability === 'Expired' || payload.availability === 'Closed' || payload.availability === 'Filled') {
      expiredJobs += 1
    }
    if (payload.linkStatus === 'unreachable') jobUnreachable += 1
    if (typeof payload.lastVerified === 'string' && payload.lastVerified > jobLatestVerified) {
      jobLatestVerified = payload.lastVerified
    }
  }

  const portals = rows<{
    id: string
    name: string
    provider: string
    enabled: number
    last_sync_at: number | null
    last_status: string | null
    last_message: string | null
  }>('SELECT id, name, provider, enabled, last_sync_at, last_status, last_message FROM job_portals ORDER BY created_at DESC').map(
    (item) => ({
      id: item.id,
      name: item.name,
      provider: item.provider,
      enabled: Boolean(item.enabled),
      lastSyncAt: item.last_sync_at,
      lastStatus: item.last_status,
      lastMessage: item.last_message,
    }),
  )

  const dataGovKey = (process.env.DATA_GOV_IN_API_KEY ?? '').trim()

  return {
    runs,
    lastRun: lastRunRow ? serializeUpdateRun(lastRunRow) : null,
    lastSuccessfulUpdate: lastSuccessRow ? serializeUpdateRun(lastSuccessRow) : null,
    lastFullySuccessfulUpdate: lastFullSuccessRow ? serializeUpdateRun(lastFullSuccessRow) : null,
    totals: {
      courses: courseRows.length,
      officialCourses,
      demoCourses,
      courseUnreachable,
      courseLatestVerified: courseLatestVerified || null,
      opportunities: jobRows.length,
      employment,
      internships,
      liveJobs,
      portalJobs,
      sampleJobs,
      demoJobs,
      expiredJobs,
      jobUnreachable,
      jobLatestVerified: jobLatestVerified || null,
    },
    portals,
    governmentPlatforms: {
      total: GOVERNMENT_PLATFORMS.length,
      mode: 'official-links',
      note: 'Government portals are curated official links. No public self-serve API is claimed for them.',
    },
    dataGovIn: {
      configured: Boolean(dataGovKey),
      resourceId: (process.env.DATA_GOV_IN_RESOURCE_ID ?? '9ef84268-d588-465a-a308-a864a43d0070').trim(),
      note: dataGovKey
        ? 'The optional data.gov.in API connector is configured on the server.'
        : 'Set DATA_GOV_IN_API_KEY in the server environment to enable the optional data.gov.in connector.',
    },
    scheduler: {
      enabled: (process.env.SCHEDULER_ENABLED ?? 'true').toLowerCase() !== 'false',
      schedule: 'Daily around 02:00 local server time',
      catchupDelayMs: Number(process.env.SCHEDULER_CATCHUP_DELAY_MS ?? 5 * 60 * 1000),
    },
  }
}

updatesRouter.get('/', (_req, res) => {
  res.json(overview())
})

updatesRouter.post('/run', async (_req, res) => {
  try {
    const run = await runDailyUpdate('manual')
    res.json({ ok: true, run, overview: overview() })
  } catch (error) {
    const status = (error as { status?: number }).status
    if (status === 409) fail(409, (error as Error).message)
    fail(500, (error as Error).message)
  }
})
