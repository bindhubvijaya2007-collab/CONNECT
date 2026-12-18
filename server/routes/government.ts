import { Router } from 'express'
import { fail } from '../http.ts'
import { GOVERNMENT_PLATFORMS } from '../../src/data/governmentPlatforms.ts'

/**
 * Government skill-development platforms.
 *
 * These are official public portals. CONNECT returns a curated catalogue of
 * official links and honestly reports whether the optional data.gov.in API
 * connector is configured. No API key is ever sent to the browser.
 */
export const governmentRouter = Router()

const DATA_GOV_IN_BASE = 'https://api.data.gov.in/resource'
const DEFAULT_RESOURCE_ID = '9ef84268-d588-465a-a308-a864a43d0070'
const DEFAULT_RESOURCE_NAME = 'Agmarknet daily commodity prices'

governmentRouter.get('/platforms', (_req, res) => {
  const key = (process.env.DATA_GOV_IN_API_KEY ?? '').trim()
  const resourceId = (process.env.DATA_GOV_IN_RESOURCE_ID ?? DEFAULT_RESOURCE_ID).trim()
  res.json({
    platforms: GOVERNMENT_PLATFORMS,
    total: GOVERNMENT_PLATFORMS.length,
    connector: {
      provider: 'data.gov.in',
      configured: Boolean(key),
      resourceId,
      datasetName: key ? (process.env.DATA_GOV_IN_RESOURCE_NAME ?? DEFAULT_RESOURCE_NAME) : null,
      note: key
        ? 'The optional data.gov.in connector is configured on the server. API keys are never sent to the browser.'
        : 'The optional data.gov.in connector is disabled. Set DATA_GOV_IN_API_KEY in the server environment to enable it.',
    },
  })
})

governmentRouter.get('/open-data', async (req, res) => {
  const key = (process.env.DATA_GOV_IN_API_KEY ?? '').trim()
  if (!key) {
    fail(503, 'The data.gov.in connector is not configured. Add DATA_GOV_IN_API_KEY to the server environment.')
  }
  const resourceId = (process.env.DATA_GOV_IN_RESOURCE_ID ?? DEFAULT_RESOURCE_ID).trim()
  const resourceName = process.env.DATA_GOV_IN_RESOURCE_NAME ?? DEFAULT_RESOURCE_NAME
  const limit = Math.min(Math.max(Number(req.query.limit) || 5, 1), 20)
  const state = String(req.query.state ?? '').trim()
  const params = new URLSearchParams({
    'api-key': key,
    format: 'json',
    limit: String(limit),
    offset: '0',
  })
  if (state) params.set('filters[state.keyword]', state)

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 12000)
  try {
    const response = await fetch(`${DATA_GOV_IN_BASE}/${encodeURIComponent(resourceId)}?${params.toString()}`, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    })
    if (!response.ok) {
      fail(502, `data.gov.in returned HTTP ${response.status}. The API key or resource may not be valid.`)
    }
    const body = (await response.json()) as { records?: Record<string, unknown>[]; total?: number; title?: string }
    res.json({
      ok: true,
      provider: 'data.gov.in',
      resourceId,
      resourceName,
      total: body.total ?? body.records?.length ?? 0,
      records: (body.records ?? []).slice(0, limit),
      fetchedAt: Date.now(),
      note: 'Live response from the official data.gov.in API. Verify the dataset fields on data.gov.in before relying on them.',
    })
  } catch (error) {
    if ((error as { status?: number }).status) throw error
    fail(502, `Could not reach data.gov.in: ${(error as Error).message}`)
  } finally {
    clearTimeout(timer)
  }
})
