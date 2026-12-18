import { randomBytes } from 'node:crypto'
import { Router } from 'express'
import { row, rows, run } from '../db.ts'
import { fail, oneOf, optionalStr, str } from '../http.ts'
import { requireAdmin } from '../auth.ts'
import { DISTRICTS } from '../../src/data/courses.ts'

/**
 * Job portal connectors.
 *
 * Supported providers (both have self-serve API keys for India):
 *  - Adzuna: app_id + app_key, GET https://api.adzuna.com/v1/api/jobs/in/search/1
 *  - Jooble: API key in the path, POST https://in.jooble.org/api/{key}
 *
 * LinkedIn, Indeed and Naukri do not offer open self-serve APIs for job
 * listings; their partner feeds need a commercial agreement. Imported sample
 * datasets from those boards already live in the course/job catalogue.
 *
 * API keys are stored on the server. The browser only ever sees a masked hint.
 */
export const portalsRouter = Router()
portalsRouter.use(requireAdmin)

type Provider = 'adzuna' | 'jooble'

export type PortalRow = {
  id: string
  name: string
  provider: Provider
  api_key: string
  app_id: string
  keywords: string
  location: string
  enabled: number
  last_sync_at: number | null
  last_status: string | null
  last_message: string | null
  created_at: number
  updated_at: number
}

type NormalJob = {
  externalId: string
  title: string
  company: string
  location: string
  description: string
  url: string
  salaryLabel: string
  employment: 'Full-time' | 'Part-time' | 'Internship'
  kind: 'job' | 'internship'
  workMode: 'On-site' | 'Remote' | 'Hybrid'
}

const PLACE_INDEX: { key: string; district: string; area: string }[] = []
DISTRICTS.forEach((district) => {
  if (district.name) PLACE_INDEX.push({ key: district.name.toLowerCase(), district: district.name, area: district.name })
  ;(district.areas ?? []).forEach((area) => {
    if (area) PLACE_INDEX.push({ key: area.toLowerCase(), district: district.name, area })
  })
})
PLACE_INDEX.sort((a, b) => b.key.length - a.key.length)

function matchPlace(location: string): { district: string; area: string } | null {
  const hay = location.toLowerCase().trim()
  if (!hay) return null
  for (const item of PLACE_INDEX) {
    if (item.key.length >= 3 && hay.includes(item.key)) {
      return { district: item.district, area: item.area }
    }
  }
  return null
}

function stripHtml(value: string): string {
  return value
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim()
}

const CATEGORY_RULES: [string, string[]][] = [
  ['AI and Data Science', ['data analyst', 'data science', 'machine learning', 'analytics', 'artificial intelligence']],
  ['IT', ['developer', 'software', 'programmer', 'python', 'java', 'react', 'node', 'full stack', 'frontend', 'backend', 'web', 'devops', 'cloud', 'cyber', 'qa', 'tester', 'it support', 'mobile app', 'data entry']],
  ['Design', ['designer', 'graphic', 'ui/ux', 'ux', 'video edit', 'animation']],
  ['Marketing', ['marketing', 'seo', 'social media', 'content writer', 'content creator']],
  ['Banking', ['bank', 'finance', 'account', 'tally', 'audit', 'insurance']],
  ['Healthcare', ['nurse', 'healthcare', 'pharma', 'medical', 'lab technician', 'caregiver']],
  ['Education', ['teacher', 'tutor', 'teaching', 'trainer', 'faculty']],
  ['Agriculture', ['farm', 'agri', 'dairy', 'horticulture']],
  ['Manufacturing', ['factory', 'production', 'cnc', 'machine operator', 'assembly', 'warehouse']],
  ['Skilled Trades', ['electrician', 'plumber', 'welder', 'mechanic', 'technician', 'repair', 'carpenter']],
  ['Sales', ['sales', 'business development', 'retail', 'customer support', 'customer service', 'call centre', 'call center']],
  ['Engineering', ['civil engineer', 'mechanical engineer', 'electrical engineer', 'site engineer']],
]

function guessCategory(text: string): string {
  const lower = text.toLowerCase()
  for (const [category, words] of CATEGORY_RULES) {
    if (words.some((word) => lower.includes(word))) return category
  }
  return 'Local Businesses'
}

const SKILL_RULES: [string, string[]][] = [
  ['Communication', ['communication', 'customer']],
  ['Spoken English', ['english']],
  ['Excel', ['excel', 'spreadsheet']],
  ['SQL', ['sql']],
  ['Python', ['python']],
  ['JavaScript', ['javascript', 'react', 'node']],
  ['HTML and CSS', ['html', 'css']],
  ['Sales', ['sales', 'retail']],
  ['Marketing', ['marketing', 'seo', 'social media']],
  ['Tally', ['tally', 'accounting', 'bookkeeping']],
  ['Electrical', ['electrical', 'electrician', 'wiring']],
  ['Welding', ['welding']],
  ['Tailoring', ['tailoring', 'stitching']],
  ['Driving', ['driving', 'driver']],
  ['Data Entry', ['data entry', 'typing']],
  ['Customer Service', ['customer service', 'support']],
]

function guessSkills(text: string): string[] {
  const lower = text.toLowerCase()
  return SKILL_RULES.filter(([, words]) => words.some((word) => lower.includes(word)))
    .map(([skill]) => skill)
    .slice(0, 6)
}

function guessWorkMode(text: string): 'On-site' | 'Remote' | 'Hybrid' {
  const lower = text.toLowerCase()
  if (lower.includes('remote') || lower.includes('work from home') || lower.includes('wfh')) return 'Remote'
  if (lower.includes('hybrid')) return 'Hybrid'
  return 'On-site'
}

function guessEmployment(text: string): 'Full-time' | 'Part-time' | 'Internship' {
  const lower = text.toLowerCase()
  if (lower.includes('intern')) return 'Internship'
  if (lower.includes('part-time') || lower.includes('part time')) return 'Part-time'
  return 'Full-time'
}

async function fetchAdzuna(portal: PortalRow): Promise<NormalJob[]> {
  const params = new URLSearchParams({
    app_id: portal.app_id,
    app_key: portal.api_key,
    results_per_page: '20',
    'content-type': 'application/json',
  })
  if (portal.keywords) params.set('what', portal.keywords)
  if (portal.location && portal.location.toLowerCase() !== 'india') params.set('where', portal.location)
  const response = await fetch(`https://api.adzuna.com/v1/api/jobs/in/search/1?${params.toString()}`)
  if (!response.ok) {
    const detail = (await response.text()).slice(0, 160)
    throw new Error(`Adzuna returned ${response.status}. Check the App ID and App Key. ${detail}`)
  }
  const data = (await response.json()) as {
    results?: {
      id?: string | number
      title?: string
      company?: { display_name?: string }
      location?: { display_name?: string; area?: string[] }
      description?: string
      redirect_url?: string
      salary_min?: number
      salary_max?: number
      salary_is_predicted?: string
      contract_time?: string
      contract_type?: string
    }[]
  }
  return (data.results ?? []).map((item, index) => {
    const description = stripHtml(item.description ?? '')
    const title = stripHtml(item.title ?? '').slice(0, 140)
    const location = stripHtml(item.location?.display_name ?? item.location?.area?.join(', ') ?? '')
    const salaryKnown =
      item.salary_is_predicted !== '1' && (Number(item.salary_min) > 0 || Number(item.salary_max) > 0)
    const min = Number(item.salary_min) > 0 ? Number(item.salary_min) : Number(item.salary_max) > 0 ? Number(item.salary_max) : 0
    const max = Number(item.salary_max) > 0 ? Number(item.salary_max) : min
    const salaryLabel = salaryKnown
      ? `₹${Math.round(min).toLocaleString('en-IN')}${max !== min ? `–₹${Math.round(max).toLocaleString('en-IN')}` : ''} (as listed by portal)`
      : 'Not disclosed'
    const employment = guessEmployment(`${title} ${item.contract_time ?? ''} ${item.contract_type ?? ''}`)
    return {
      externalId: String(item.id ?? `${title}-${index}`),
      title,
      company: stripHtml(item.company?.display_name ?? '') || 'Employer on Adzuna',
      location,
      description,
      url: item.redirect_url ?? '',
      salaryLabel,
      employment,
      kind: employment === 'Internship' ? 'internship' : 'job',
      workMode: guessWorkMode(`${location} ${description}`),
    }
  })
}

async function fetchJooble(portal: PortalRow): Promise<NormalJob[]> {
  const base = (process.env.JOOBLE_BASE_URL ?? 'https://in.jooble.org/api').replace(/\/$/, '')
  const response = await fetch(`${base}/${encodeURIComponent(portal.api_key)}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ keywords: portal.keywords || 'jobs', location: portal.location || 'India', page: '1' }),
  })
  if (!response.ok) {
    const detail = (await response.text()).slice(0, 160)
    throw new Error(`Jooble returned ${response.status}. Check the India API key. ${detail}`)
  }
  const data = (await response.json()) as {
    jobs?: {
      id?: string | number
      title?: string
      location?: string
      company?: string
      salary?: string
      type?: string
      link?: string
      snippet?: string
      source?: string
    }[]
  }
  return (data.jobs ?? []).map((item, index) => {
    const description = stripHtml(item.snippet ?? '')
    const title = stripHtml(item.title ?? '').slice(0, 140)
    const location = stripHtml(item.location ?? '')
    const salary = stripHtml(item.salary ?? '')
    const employment = guessEmployment(`${title} ${item.type ?? ''}`)
    return {
      externalId: String(item.id ?? `${title}-${index}`),
      title,
      company: stripHtml(item.company ?? '') || stripHtml(item.source ?? '') || 'Employer on Jooble',
      location,
      description,
      url: item.link ?? '',
      salaryLabel: salary || 'Not disclosed',
      employment,
      kind: employment === 'Internship' ? 'internship' : 'job',
      workMode: guessWorkMode(`${location} ${description}`),
    }
  })
}

function stateForDistrict(district: string): string | null {
  return (
    row<{ name: string }>(
      'SELECT s.name FROM districts d JOIN states s ON s.id = d.state_id WHERE d.name = ? LIMIT 1',
      district,
    )?.name ?? null
  )
}

export async function runSync(portal: PortalRow) {
  const jobs = portal.provider === 'adzuna' ? await fetchAdzuna(portal) : await fetchJooble(portal)
  const existingRows = rows<{ payload: string }>('SELECT payload FROM jobs')
  const seen = new Set<string>()
  existingRows.forEach((item) => {
    try {
      const payload = JSON.parse(item.payload) as { sourceUrl?: string; title?: string; org?: string }
      if (payload.sourceUrl) seen.add(`url:${payload.sourceUrl}`)
      if (payload.title && payload.org) seen.add(`name:${payload.title.toLowerCase()}|${payload.org.toLowerCase()}`)
    } catch {
      // Ignore a damaged payload; it cannot match a new listing.
    }
  })

  let imported = 0
  let skipped = 0
  let unmatched = 0
  const source = `${portal.name} live listing (${portal.provider} API)`
  jobs.forEach((job) => {
    if (!job.title || !job.company) {
      skipped += 1
      return
    }
    const place = matchPlace(job.location)
    if (!place) {
      unmatched += 1
      skipped += 1
      return
    }
    const nameKey = `name:${job.title.toLowerCase()}|${job.company.toLowerCase()}`
    const urlKey = job.url ? `url:${job.url}` : ''
    if (seen.has(nameKey) || (urlKey && seen.has(urlKey))) {
      skipped += 1
      return
    }
    const id = `portal-${portal.provider}-${randomBytes(4).toString('hex')}`
    const category = guessCategory(`${job.title} ${job.description}`)
    const summary = job.description ? job.description.slice(0, 240) : `${job.title} at ${job.company}. See the original posting for details.`
    const description = job.description || summary
    const payload = {
      id,
      kind: job.kind,
      title: job.title,
      org: job.company,
      category,
      district: place.district,
      area: place.area,
      workMode: job.workMode,
      employment: job.employment,
      salaryMin: 0,
      salaryLabel: job.salaryLabel,
      qualification: 'Any',
      experience: 'Fresher',
      skills: guessSkills(`${job.title} ${description}`),
      deadline: 'Open until filled',
      summary,
      description,
      responsibilities: ['Full responsibilities are listed on the original portal posting.'],
      applicationSteps: [
        'Open the original posting on the job portal to apply.',
        `Source: ${portal.name}. CONNECT shows this listing as a portal feed and does not collect the application.`,
      ],
      published: true,
      relatedCourseIds: [],
      locationConfirmed: true,
      source,
      sourceUrl: job.url || undefined,
      portalId: portal.id,
      importedAt: Date.now(),
    }
    run(
      `INSERT INTO jobs (id, kind, title, org, category, state, district, city, work_mode, employment, salary_min,
                         qualification, experience, deadline, published, source, updated_at, payload)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)`,
      id,
      payload.kind,
      payload.title,
      payload.org,
      payload.category,
      stateForDistrict(place.district),
      place.district,
      place.area,
      payload.workMode,
      payload.employment,
      0,
      payload.qualification,
      payload.experience,
      payload.deadline,
      source,
      Date.now(),
      JSON.stringify(payload),
    )
    seen.add(nameKey)
    if (urlKey) seen.add(urlKey)
    imported += 1
  })
  const message =
    `Fetched ${jobs.length} listings from ${portal.provider}. Added ${imported}. ` +
    `Skipped ${skipped} (duplicates or location not matched to a real Indian district${unmatched ? `, ${unmatched} unmatched` : ''}).`
  run(
    'UPDATE job_portals SET last_sync_at = ?, last_status = ?, last_message = ?, updated_at = ? WHERE id = ?',
    Date.now(),
    'ok',
    message,
    Date.now(),
    portal.id,
  )
  return { imported, skipped, total: jobs.length, message }
}

function publicPortal(portal: PortalRow) {
  return {
    id: portal.id,
    name: portal.name,
    provider: portal.provider,
    appId: portal.app_id,
    keyHint: portal.api_key ? `•••• ${portal.api_key.slice(-4)}` : '',
    hasKey: Boolean(portal.api_key),
    configured: portal.provider === 'adzuna' ? Boolean(portal.app_id && portal.api_key) : Boolean(portal.api_key),
    keywords: portal.keywords,
    location: portal.location,
    enabled: Boolean(portal.enabled),
    lastSyncAt: portal.last_sync_at,
    lastStatus: portal.last_status,
    lastMessage: portal.last_message,
    createdAt: portal.created_at,
  }
}

portalsRouter.get('/', (_req, res) => {
  const list = rows<PortalRow>('SELECT * FROM job_portals ORDER BY created_at DESC')
  res.json({
    portals: list.map(publicPortal),
    providers: [
      {
        id: 'adzuna',
        name: 'Adzuna',
        needsAppId: true,
        keyLabel: 'App Key',
        signupUrl: 'https://developer.adzuna.com/signup',
        note: 'Free self-serve API key. Searches Adzuna India job listings.',
      },
      {
        id: 'jooble',
        name: 'Jooble',
        needsAppId: false,
        keyLabel: 'API Key',
        signupUrl: 'https://in.jooble.org/api/about',
        note: 'Request an India API key from Jooble. Free plan has daily request limits.',
      },
    ],
    unsupported: ['LinkedIn', 'Indeed', 'Naukri.com'],
    unsupportedNote:
      'LinkedIn, Indeed and Naukri do not offer open self-serve job APIs. Sample listings from those boards are already in the catalogue.',
  })
})

portalsRouter.post('/', (req, res) => {
  const provider = oneOf(req.body?.provider, ['adzuna', 'jooble'] as const, 'Provider') as Provider
  const name = str(req.body?.name, 'Portal name', { min: 2, max: 60 })
  const apiKey = str(req.body?.apiKey, 'API key', { min: 4, max: 200 })
  const appId = optionalStr(req.body?.appId, 'App ID', 120) ?? ''
  if (provider === 'adzuna' && !appId) fail(400, 'Adzuna needs both an App ID and an App Key.')
  const keywords = optionalStr(req.body?.keywords, 'Keywords', 100) ?? 'jobs'
  const location = optionalStr(req.body?.location, 'Location', 80) ?? 'India'
  const id = `portal-${randomBytes(5).toString('hex')}`
  const now = Date.now()
  run(
    `INSERT INTO job_portals (id, name, provider, api_key, app_id, keywords, location, enabled, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`,
    id,
    name,
    provider,
    apiKey,
    appId,
    keywords,
    location,
    now,
    now,
  )
  res.status(201).json({ ok: true, id })
})

portalsRouter.post('/sync', async (req, res) => {
  const list = rows<PortalRow>('SELECT * FROM job_portals WHERE enabled = 1')
  if (list.length === 0) fail(400, 'No enabled job portals. Add a portal with its API key first.')
  const results: { id: string; name: string; ok: boolean; imported: number; skipped: number; message: string }[] = []
  for (const portal of list) {
    try {
      const result = await runSync(portal)
      results.push({ id: portal.id, name: portal.name, ok: true, ...result })
    } catch (error) {
      const message = (error as Error).message
      run(
        'UPDATE job_portals SET last_sync_at = ?, last_status = ?, last_message = ?, updated_at = ? WHERE id = ?',
        Date.now(),
        'error',
        message,
        Date.now(),
        portal.id,
      )
      results.push({ id: portal.id, name: portal.name, ok: false, imported: 0, skipped: 0, message })
    }
  }
  res.json({ results })
})

portalsRouter.post('/:id/sync', async (req, res) => {
  const portal = row<PortalRow>('SELECT * FROM job_portals WHERE id = ?', req.params.id)
  if (!portal) fail(404, 'That job portal was not found.')
  if (!portal.enabled) fail(400, 'Enable this portal before syncing.')
  try {
    const result = await runSync(portal)
    res.json({ ok: true, ...result })
  } catch (error) {
    const message = (error as Error).message
    run(
      'UPDATE job_portals SET last_sync_at = ?, last_status = ?, last_message = ?, updated_at = ? WHERE id = ?',
      Date.now(),
      'error',
      message,
      Date.now(),
      portal.id,
    )
    fail(502, message)
  }
})

portalsRouter.patch('/:id', (req, res) => {
  const portal = row<PortalRow>('SELECT * FROM job_portals WHERE id = ?', req.params.id)
  if (!portal) fail(404, 'That job portal was not found.')
  const name = req.body?.name === undefined ? portal.name : str(req.body.name, 'Portal name', { min: 2, max: 60 })
  const apiKey =
    req.body?.apiKey === undefined || req.body.apiKey === ''
      ? portal.api_key
      : str(req.body.apiKey, 'API key', { min: 4, max: 200 })
  const appId = req.body?.appId === undefined ? portal.app_id : (optionalStr(req.body.appId, 'App ID', 120) ?? '')
  if (portal.provider === 'adzuna' && !appId) fail(400, 'Adzuna needs both an App ID and an App Key.')
  const keywords =
    req.body?.keywords === undefined ? portal.keywords : (optionalStr(req.body.keywords, 'Keywords', 100) ?? 'jobs')
  const location =
    req.body?.location === undefined ? portal.location : (optionalStr(req.body.location, 'Location', 80) ?? 'India')
  const enabled = req.body?.enabled === undefined ? portal.enabled : req.body.enabled ? 1 : 0
  run(
    `UPDATE job_portals SET name = ?, api_key = ?, app_id = ?, keywords = ?, location = ?, enabled = ?, updated_at = ?
      WHERE id = ?`,
    name,
    apiKey,
    appId,
    keywords,
    location,
    enabled,
    Date.now(),
    portal.id,
  )
  res.json({ ok: true })
})

portalsRouter.delete('/:id', (req, res) => {
  const portal = row<PortalRow>('SELECT * FROM job_portals WHERE id = ?', req.params.id)
  if (!portal) fail(404, 'That job portal was not found.')
  run('DELETE FROM job_portals WHERE id = ?', portal.id)
  res.json({ ok: true })
})

function upsertEnvPortal(
  id: string,
  name: string,
  provider: Provider,
  apiKey: string,
  appId: string,
  keywords: string,
  location: string,
) {
  const now = Date.now()
  const existing = row<{ id: string }>('SELECT id FROM job_portals WHERE id = ?', id)
  if (existing) {
    run(
      'UPDATE job_portals SET api_key = ?, app_id = ?, keywords = ?, location = ?, updated_at = ? WHERE id = ?',
      apiKey,
      appId,
      keywords,
      location,
      now,
      id,
    )
    return
  }
  run(
    `INSERT INTO job_portals (id, name, provider, api_key, app_id, keywords, location, enabled, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`,
    id,
    name,
    provider,
    apiKey,
    appId,
    keywords,
    location,
    now,
    now,
  )
}

/** Creates or refreshes portals from optional .env keys on server start. */
export function seedPortalsFromEnv() {
  const adzunaId = (process.env.ADZUNA_APP_ID ?? '').trim()
  const adzunaKey = (process.env.ADZUNA_APP_KEY ?? '').trim()
  if (adzunaId && adzunaKey) {
    upsertEnvPortal(
      'env-adzuna',
      'Adzuna India',
      'adzuna',
      adzunaKey,
      adzunaId,
      (process.env.ADZUNA_WHAT ?? 'jobs').trim() || 'jobs',
      (process.env.ADZUNA_WHERE ?? 'India').trim() || 'India',
    )
  }
  const joobleKey = (process.env.JOOBLE_API_KEY ?? '').trim()
  if (joobleKey) {
    upsertEnvPortal(
      'env-jooble',
      'Jooble India',
      'jooble',
      joobleKey,
      '',
      (process.env.JOOBLE_KEYWORDS ?? 'jobs').trim() || 'jobs',
      (process.env.JOOBLE_LOCATION ?? 'India').trim() || 'India',
    )
  }
}

