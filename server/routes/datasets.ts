import { randomBytes } from 'node:crypto'
import { Router } from 'express'
import { row, rows, run } from '../db.ts'
import { fail } from '../http.ts'
import { requireAdmin } from '../auth.ts'

export const datasetsRouter = Router()
datasetsRouter.use(requireAdmin)

const DATASETS = ['courses', 'skills', 'jobs', 'internships', 'resources', 'entrepreneurship'] as const
type Dataset = (typeof DATASETS)[number]

type ImportRow = Record<string, string>
type ImportResult = { imported: number; skipped: number; errors: string[]; total: number }

function splitCsvLine(line: string): string[] {
  const cells: string[] = []
  let current = ''
  let quoted = false
  for (let i = 0; i < line.length; i += 1) {
    const char = line[i]
    if (char === '"') {
      if (quoted && line[i + 1] === '"') {
        current += '"'
        i += 1
      } else {
        quoted = !quoted
      }
    } else if (char === ',' && !quoted) {
      cells.push(current.trim())
      current = ''
    } else {
      current += char
    }
  }
  cells.push(current.trim())
  return cells
}

function parseCsv(text: string): ImportRow[] {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
  if (lines.length < 2) return []
  const headers = splitCsvLine(lines[0]).map((header) => header.toLowerCase().replace(/\s+/g, '_'))
  return lines.slice(1).map((line) => {
    const cells = splitCsvLine(line)
    const record: ImportRow = {}
    headers.forEach((header, index) => {
      record[header] = cells[index] ?? ''
    })
    return record
  })
}

function parseRecords(body: Record<string, unknown>): { format: string; records: ImportRow[] } {
  if (Array.isArray(body.records)) {
    return {
      format: 'json',
      records: (body.records as unknown[]).filter((item): item is ImportRow => typeof item === 'object' && item !== null),
    }
  }
  const text = String(body.text ?? '').trim()
  if (!text) fail(400, 'Paste CSV or JSON records, or send a records array.')
  const format = String(body.format ?? (text.startsWith('[') || text.startsWith('{') ? 'json' : 'csv'))
  if (format === 'json') {
    try {
      const parsed = JSON.parse(text) as unknown
      const list = Array.isArray(parsed) ? parsed : (parsed as { records?: unknown[] }).records
      if (!Array.isArray(list)) fail(400, 'JSON must be an array of records or an object with a records array.')
      return { format: 'json', records: list as ImportRow[] }
    } catch {
      fail(400, 'The JSON could not be parsed. Check commas and quotes.')
    }
  }
  return { format: 'csv', records: parseCsv(text) }
}

function get(record: ImportRow, ...keys: string[]): string {
  for (const key of keys) {
    const value = record[key]
    if (value !== undefined && String(value).trim() !== '') return String(value).trim()
  }
  return ''
}

function numberOr(record: ImportRow, key: string, fallback: number): number {
  const value = Number(get(record, key))
  return Number.isFinite(value) && value >= 0 ? value : fallback
}

function listFrom(record: ImportRow, ...keys: string[]): string[] {
  return get(record, ...keys)
    .split(/[;|]/)
    .map((item) => item.trim())
    .filter(Boolean)
}

function stateForDistrict(district: string): string | null {
  if (!district) return null
  return (
    row<{ name: string }>(
      'SELECT s.name FROM districts d JOIN states s ON s.id = d.state_id WHERE d.name = ? LIMIT 1',
      district,
    )?.name ?? null
  )
}

function districtExists(district: string): boolean {
  return Boolean(row('SELECT 1 AS ok FROM districts WHERE name = ? LIMIT 1', district))
}

function duplicateExists(dataset: Dataset, record: ImportRow): boolean {
  if (dataset === 'courses') {
    const title = get(record, 'title', 'course_name', 'name')
    const provider = get(record, 'provider')
    return Boolean(
      row('SELECT 1 AS ok FROM courses WHERE lower(title) = lower(?) AND lower(provider) = lower(?)', title, provider),
    )
  }
  if (dataset === 'skills') {
    return Boolean(row('SELECT 1 AS ok FROM local_skills WHERE lower(name) = lower(?)', get(record, 'name', 'skill_name')))
  }
  if (dataset === 'resources') {
    return Boolean(row('SELECT 1 AS ok FROM learning_resources WHERE url = ?', get(record, 'url')))
  }
  if (dataset === 'entrepreneurship') {
    return Boolean(row('SELECT 1 AS ok FROM entrepreneurship_resources WHERE lower(title) = lower(?)', get(record, 'title')))
  }
  return Boolean(
    row(
      'SELECT 1 AS ok FROM jobs WHERE lower(title) = lower(?) AND lower(org) = lower(?) AND kind = ?',
      get(record, 'title'),
      get(record, 'org', 'organization', 'employer'),
      dataset === 'internships' ? 'internship' : 'job',
    ),
  )
}

function importOne(dataset: Dataset, record: ImportRow, source: string): string | null {
  if (dataset === 'courses') {
    const title = get(record, 'title', 'course_name', 'name')
    const category = get(record, 'category')
    const provider = get(record, 'provider')
    if (!title || !category || !provider) return 'Course needs title, category and provider.'
    const district = get(record, 'district')
    if (district && !districtExists(district)) return `District "${district}" is not in the India location dataset.`
    const mode = get(record, 'mode', 'learning_mode') || 'Offline'
    if (!['Online', 'Offline', 'Hybrid'].includes(mode)) return `Mode must be Online, Offline or Hybrid.`
    const level = get(record, 'level', 'difficulty') || 'Beginner'
    if (!['Beginner', 'Intermediate', 'Advanced'].includes(level)) return `Level must be Beginner, Intermediate or Advanced.`
    const id = `import-course-${randomBytes(4).toString('hex')}`
    const summary = get(record, 'summary', 'description') || title
    const payload = {
      id,
      title,
      category,
      provider,
      state: stateForDistrict(district) ?? undefined,
      district,
      area: get(record, 'city', 'area') || district,
      mode,
      fee: numberOr(record, 'fee', 0),
      weeks: Math.max(1, numberOr(record, 'weeks', 8)),
      hoursPerWeek: Math.max(1, numberOr(record, 'hours_per_week', 5)),
      level,
      eligibility: get(record, 'eligibility') || 'Any',
      certificate: ['yes', 'true', '1', 'y'].includes(get(record, 'certificate').toLowerCase()),
      rating: 0,
      learners: 0,
      summary,
      description: get(record, 'description') || summary,
      skills: listFrom(record, 'skills'),
      topics: listFrom(record, 'topics') || listFrom(record, 'skills'),
      nextCohort: get(record, 'next_cohort') || 'Contact provider',
      seats: Math.max(1, numberOr(record, 'seats', 20)),
      published: true,
      source,
      locationConfirmed: Boolean(district),
    }
    run(
      `INSERT INTO courses (id, title, category, provider, state, district, city, mode, fee, weeks, level, eligibility, certificate, published, source, updated_at, payload)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)`,
      id,
      title,
      category,
      provider,
      payload.state ?? null,
      district || null,
      payload.area,
      mode,
      payload.fee,
      payload.weeks,
      level,
      payload.eligibility,
      payload.certificate ? 1 : 0,
      source,
      Date.now(),
      JSON.stringify(payload),
    )
    return null
  }

  if (dataset === 'skills') {
    const name = get(record, 'name', 'skill_name')
    const category = get(record, 'category')
    if (!name || !category) return 'Skill needs name and category.'
    const states = listFrom(record, 'states', 'state')
    const id = `import-skill-${randomBytes(4).toString('hex')}`
    run(
      `INSERT OR REPLACE INTO local_skills
        (id, name, category, region, states, description, importance, applications, materials, tools, duration, level, related_category, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      id,
      name,
      category,
      get(record, 'region') || states.join(', '),
      JSON.stringify(states),
      get(record, 'description') || name,
      get(record, 'importance') || '',
      JSON.stringify(listFrom(record, 'applications')),
      JSON.stringify(listFrom(record, 'materials')),
      JSON.stringify(listFrom(record, 'tools')),
      get(record, 'duration') || 'Not stated',
      get(record, 'level') || 'Beginner',
      get(record, 'related_category') || category,
      Date.now(),
    )
    return null
  }

  if (dataset === 'resources') {
    const title = get(record, 'title')
    const url = get(record, 'url')
    if (!title || !url) return 'Resource needs title and URL.'
    if (!/^https?:\/\//.test(url)) return `Resource URL must start with http:// or https://.`
    run(
      `INSERT INTO learning_resources (id, title, description, category, topic, url, source, kind, level, updated_at, published)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
      `import-resource-${randomBytes(4).toString('hex')}`,
      title,
      get(record, 'description') || title,
      get(record, 'category') || 'Other Skills',
      get(record, 'topic') || '',
      url,
      source,
      get(record, 'kind') || 'Tutorial',
      get(record, 'level') || 'Beginner',
      Date.now(),
    )
    return null
  }

  if (dataset === 'entrepreneurship') {
    const title = get(record, 'title')
    if (!title) return 'Entrepreneurship record needs a title.'
    run(
      `INSERT INTO entrepreneurship_resources (id, title, category, summary, eligibility, reference, kind)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      `import-entre-${randomBytes(4).toString('hex')}`,
      title,
      get(record, 'category') || 'Business support',
      get(record, 'summary', 'description') || title,
      get(record, 'eligibility') || 'Check the official page',
      get(record, 'reference', 'url') || '',
      get(record, 'kind') || 'resource',
    )
    return null
  }

  const kind = dataset === 'internships' ? 'internship' : 'job'
  const title = get(record, 'title')
  const org = get(record, 'org', 'organization', 'employer')
  const category = get(record, 'category')
  if (!title || !org || !category) return 'Job needs title, organisation and category.'
  const district = get(record, 'district')
  if (district && !districtExists(district)) return `District "${district}" is not in the India location dataset.`
  const id = `import-${kind}-${randomBytes(4).toString('hex')}`
  const summary = get(record, 'summary', 'description') || title
  const payload = {
    id,
    kind,
    title,
    org,
    category,
    district,
    area: get(record, 'city', 'area') || district,
    workMode: get(record, 'work_mode', 'workmode') || 'On-site',
    employment: kind === 'internship' ? 'Internship' : get(record, 'employment') || 'Full-time',
    salaryMin: numberOr(record, 'salary_min', 0),
    salaryLabel: get(record, 'salary', 'stipend') || 'Not disclosed',
    qualification: get(record, 'qualification') || 'Any',
    experience: get(record, 'experience') || 'Fresher',
    skills: listFrom(record, 'skills'),
    deadline: get(record, 'deadline') || 'Open until filled',
    summary,
    description: get(record, 'description') || summary,
    responsibilities: listFrom(record, 'responsibilities'),
    applicationSteps: listFrom(record, 'application_steps'),
    published: true,
    relatedCourseIds: listFrom(record, 'related_course_ids'),
    locationConfirmed: Boolean(district),
    source,
  }
  run(
    `INSERT INTO jobs (id, kind, title, org, category, state, district, city, work_mode, employment, salary_min,
       qualification, experience, deadline, published, source, updated_at, payload)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)`,
    id,
    kind,
    title,
    org,
    category,
    stateForDistrict(district),
    district || null,
    payload.area,
    payload.workMode,
    payload.employment,
    payload.salaryMin,
    payload.qualification,
    payload.experience,
    payload.deadline,
    source,
    Date.now(),
    JSON.stringify(payload),
  )
  return null
}

datasetsRouter.get('/datasets', (_req, res) => {
  const one = (sql: string) => row<{ n: number }>(sql)?.n ?? 0
  res.json({
    counts: {
      courses: one('SELECT COUNT(*) AS n FROM courses WHERE published = 1'),
      skills: one('SELECT COUNT(*) AS n FROM local_skills'),
      jobs: one("SELECT COUNT(*) AS n FROM jobs WHERE kind = 'job' AND published = 1"),
      internships: one("SELECT COUNT(*) AS n FROM jobs WHERE kind = 'internship' AND published = 1"),
      resources: one('SELECT COUNT(*) AS n FROM learning_resources WHERE published = 1'),
      entrepreneurship: one('SELECT COUNT(*) AS n FROM entrepreneurship_resources'),
    },
    imports: rows<{
      id: string
      dataset: string
      format: string
      source: string
      total: number
      imported: number
      skipped: number
      errors: string
      created_at: number
    }>('SELECT * FROM dataset_imports ORDER BY created_at DESC LIMIT 20').map((item) => ({
      ...item,
      errors: JSON.parse(item.errors || '[]'),
    })),
    datasets: DATASETS,
  })
})

datasetsRouter.post('/datasets/import', (req, res) => {
  const body = (req.body ?? {}) as Record<string, unknown>
  const dataset = String(body.dataset ?? '') as Dataset
  if (!DATASETS.includes(dataset)) fail(400, 'Choose a supported dataset: courses, skills, jobs, internships, resources or entrepreneurship.')
  const source = String(body.source ?? 'Admin dataset import').slice(0, 200)
  const { format, records } = parseRecords(body)
  if (records.length === 0) fail(400, 'No records were found in the file.')
  if (records.length > 2000) fail(400, 'Import at most 2,000 records per file.')

  const result: ImportResult = { imported: 0, skipped: 0, errors: [], total: records.length }
  records.forEach((record, index) => {
    if (duplicateExists(dataset, record)) {
      result.skipped += 1
      return
    }
    const error = importOne(dataset, record, source)
    if (error) {
      result.errors.push(`Row ${index + 1}: ${error}`)
      return
    }
    result.imported += 1
  })

  const id = `import-${randomBytes(6).toString('hex')}`
  run(
    `INSERT INTO dataset_imports (id, dataset, format, source, total, imported, skipped, errors, created_at, created_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    id,
    dataset,
    format,
    source,
    result.total,
    result.imported,
    result.skipped,
    JSON.stringify(result.errors.slice(0, 50)),
    Date.now(),
    res.locals.user?.id ?? null,
  )
  res.status(201).json({ ok: true, id, ...result })
})

datasetsRouter.delete('/datasets/:dataset/:id', (req, res) => {
  const dataset = String(req.params.dataset)
  const id = String(req.params.id)
  const statements: Record<string, string> = {
    courses: 'DELETE FROM courses WHERE id = ?',
    skills: 'DELETE FROM local_skills WHERE id = ?',
    resources: 'DELETE FROM learning_resources WHERE id = ?',
    entrepreneurship: 'DELETE FROM entrepreneurship_resources WHERE id = ?',
    jobs: 'DELETE FROM jobs WHERE id = ?',
    internships: 'DELETE FROM jobs WHERE id = ?',
  }
  const statement = statements[dataset]
  if (!statement) fail(400, 'That dataset cannot be edited from this screen.')
  run(statement, id)
  res.json({ ok: true })
})
