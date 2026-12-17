import { randomBytes } from 'node:crypto'
import { Router } from 'express'
import { rows, run, row } from '../db.ts'
import { fail, int, oneOf, optionalStr, str, stringList } from '../http.ts'
import { requireAdmin } from '../auth.ts'
import { allCourses, allOpportunities, apiUser, learnerFor, type SessionUserRow } from '../serialize.ts'

export const adminRouter = Router()
adminRouter.use(requireAdmin)

const LEVELS = ['Beginner', 'Intermediate', 'Advanced'] as const
const MODES = ['Online', 'Offline', 'Hybrid'] as const
const STATUSES = ['Submitted', 'Under Review', 'Shortlisted', 'Selected', 'Rejected'] as const

function stateForDistrict(district: string | null): string | null {
  if (!district) return null
  return (
    row<{ name: string }>(
      'SELECT s.name FROM districts d JOIN states s ON s.id = d.state_id WHERE d.name = ? LIMIT 1',
      district,
    )?.name ?? null
  )
}

adminRouter.get('/stats', (_req, res) => {
  const one = (sql: string) => row<{ n: number }>(sql)?.n ?? 0
  res.json({
    users: one('SELECT COUNT(*) AS n FROM users'),
    learners: one("SELECT COUNT(*) AS n FROM users u JOIN roles r ON r.id = u.role_id WHERE r.name = 'learner'"),
    courses: one('SELECT COUNT(*) AS n FROM courses WHERE published = 1'),
    localCourses: one("SELECT COUNT(*) AS n FROM courses WHERE mode != 'Online' AND published = 1"),
    enrollments: one('SELECT COUNT(*) AS n FROM enrollments'),
    activeLearners: one('SELECT COUNT(DISTINCT user_id) AS n FROM enrollments'),
    completedPaths: one(
      `SELECT COUNT(*) AS n FROM enrollments e
        WHERE e.ref_type = 'path'
          AND (SELECT COUNT(*) FROM lesson_progress p WHERE p.enrollment_id = e.id) >
              (SELECT COUNT(*) FROM path_modules m JOIN path_lessons l ON l.module_id = m.id WHERE m.path_id = e.ref_id) - 1`,
    ),
    localSkills: one('SELECT COUNT(*) AS n FROM learning_paths'),
    jobs: one("SELECT COUNT(*) AS n FROM jobs WHERE kind = 'job' AND published = 1"),
    internships: one("SELECT COUNT(*) AS n FROM jobs WHERE kind = 'internship' AND published = 1"),
    applications: one('SELECT COUNT(*) AS n FROM applications'),
    assessmentsTaken: one('SELECT COUNT(*) AS n FROM assessment_results'),
    states: one('SELECT COUNT(*) AS n FROM states'),
    districts: one('SELECT COUNT(*) AS n FROM districts'),
    cities: one('SELECT COUNT(*) AS n FROM cities'),
  })
})

adminRouter.get('/users', (_req, res) => {
  const list = rows<SessionUserRow>(
    `SELECT u.id, u.name, u.email, u.phone, u.country, u.state, u.district, u.city, u.village,
            u.education, u.language, r.name AS role, u.created_at
       FROM users u JOIN roles r ON r.id = u.role_id ORDER BY u.created_at DESC`,
  )
  res.json(list.map((item) => ({ user: apiUser(item), learner: learnerFor(item.id) })))
})

adminRouter.patch('/users/:id/role', (req, res) => {
  const role = oneOf(req.body?.role, ['learner', 'admin'] as const, 'Role')
  const target = row<{ id: string }>('SELECT id FROM users WHERE id = ?', req.params.id)
  if (!target) fail(404, 'That user was not found.')
  const roleId = role === 'admin' ? 2 : 1
  run('UPDATE users SET role_id = ? WHERE id = ?', roleId, target.id)
  res.json({ ok: true })
})

adminRouter.get('/applications', (_req, res) => {
  const list = rows<{ id: string; user_id: string; name: string; email: string; opportunity_id: string; status: string; note: string; applied_at: number }>(
    `SELECT a.id, a.user_id, u.name, u.email, a.opportunity_id, a.status, a.note, a.applied_at
       FROM applications a JOIN users u ON u.id = a.user_id ORDER BY a.applied_at DESC`,
  )
  res.json(
    list.map((item) => ({
      id: item.id,
      userId: item.user_id,
      userName: item.name,
      userEmail: item.email,
      opportunityId: item.opportunity_id,
      status: item.status,
      note: item.note,
      appliedAt: item.applied_at,
    })),
  )
})

adminRouter.patch('/applications/:userId/:applicationId', (req, res) => {
  const status = oneOf(req.body?.status, STATUSES, 'Status')
  const application = row<{ id: string }>(
    'SELECT id FROM applications WHERE id = ? AND user_id = ?',
    req.params.applicationId,
    req.params.userId,
  )
  if (!application) fail(404, 'That application was not found.')
  run('UPDATE applications SET status = ? WHERE id = ?', status, application.id)
  res.json({ ok: true })
})

adminRouter.get('/results', (_req, res) => {
  res.json(
    rows<{ id: string; name: string; email: string; assessment_id: string; pct: number; level: string; taken_at: number }>(
      `SELECT r.id, u.name, u.email, r.assessment_id, r.pct, r.level, r.taken_at
         FROM assessment_results r JOIN users u ON u.id = r.user_id ORDER BY r.taken_at DESC`,
    ),
  )
})

function makeCoursePayload(body: Record<string, unknown>, id: string) {
  const title = str(body.title, 'Course title', { min: 3, max: 120 })
  const category = str(body.category, 'Category', { min: 2, max: 80 })
  const provider = str(body.provider, 'Provider', { min: 2, max: 120 })
  const district = optionalStr(body.district, 'District', 80) ?? 'Online'
  const area = optionalStr(body.area, 'Area', 120) ?? district
  const mode = oneOf(body.mode, MODES, 'Mode')
  const fee = int(body.fee, 'Fee', { min: 0, max: 1_000_000 })
  const weeks = int(body.weeks, 'Duration', { min: 1, max: 200 })
  const level = oneOf(body.level, LEVELS, 'Level')
  const eligibility = optionalStr(body.eligibility, 'Eligibility', 120) ?? 'Any'
  const summary = str(body.summary, 'Summary', { min: 10, max: 1200 })
  const skills = stringList(body.skills, 'Skills')
  const topics = stringList(body.topics, 'Topics')

  return {
    title,
    category,
    provider,
    district,
    area,
    mode,
    fee,
    weeks,
    level,
    eligibility,
    summary,
    skills,
    topics,
    id,
  }
}

adminRouter.post('/courses', (req, res) => {
  const id = `custom-course-${randomBytes(4).toString('hex')}`
  const base = makeCoursePayload(req.body ?? {}, id)
  const payload = {
    ...base,
    hoursPerWeek: 5,
    certificate: true,
    rating: 0,
    learners: 0,
    description: base.summary,
    nextCohort: 'Next month',
    seats: 20,
    published: true,
  }
  run(
    `INSERT INTO courses (id, title, category, provider, state, district, city, mode, fee, weeks, level, eligibility, certificate, published, source, updated_at, payload)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1, ?, ?, ?)`,
    id,
    payload.title,
    payload.category,
    payload.provider,
    stateForDistrict(payload.district),
    payload.district,
    payload.area,
    payload.mode,
    payload.fee,
    payload.weeks,
    payload.level,
    payload.eligibility,
    'Admin entry (unverified)',
    Date.now(),
    JSON.stringify(payload),
  )
  res.status(201).json({ ok: true, course: payload })
})

adminRouter.patch('/courses/:id', (req, res) => {
  const course = allCourses(true).find((item) => item.id === req.params.id)
  if (!course) fail(404, 'That course was not found.')
  const existing = row<{ source: string | null }>('SELECT source FROM courses WHERE id = ?', course.id)
  const base = makeCoursePayload({ ...course, ...(req.body ?? {}) }, course.id)
  const payload = {
    ...course,
    ...base,
    description: base.summary,
  }
  run(
    `UPDATE courses SET title = ?, category = ?, provider = ?, state = ?, district = ?, city = ?, mode = ?,
                        fee = ?, weeks = ?, level = ?, eligibility = ?, source = ?, updated_at = ?, payload = ?
      WHERE id = ?`,
    payload.title,
    payload.category,
    payload.provider,
    stateForDistrict(payload.district),
    payload.district,
    payload.area,
    payload.mode,
    payload.fee,
    payload.weeks,
    payload.level,
    payload.eligibility,
    existing?.source ?? 'Admin entry (edited)',
    Date.now(),
    JSON.stringify(payload),
    course.id,
  )
  res.json({ ok: true, course: payload })
})

adminRouter.patch('/courses/:id/publish', (req, res) => {
  const course = allCourses(true).find((item) => item.id === req.params.id)
  if (!course) fail(404, 'That course was not found.')
  const published = req.body?.published === undefined ? !course.published : Boolean(req.body.published)
  run('UPDATE courses SET published = ?, updated_at = ? WHERE id = ?', published ? 1 : 0, Date.now(), course.id)
  res.json({ ok: true, published })
})

adminRouter.delete('/courses/:id', (req, res) => {
  run('DELETE FROM courses WHERE id = ?', req.params.id)
  res.json({ ok: true })
})

function makeJobPayload(body: Record<string, unknown>, id: string) {
  const kind = oneOf(body.kind, ['job', 'internship'] as const, 'Kind')
  const title = str(body.title, 'Title', { min: 3, max: 120 })
  const org = str(body.org, 'Organisation', { min: 2, max: 120 })
  const category = str(body.category, 'Category', { min: 2, max: 80 })
  const district = optionalStr(body.district, 'District', 80) ?? 'Multiple locations'
  const workMode = oneOf(body.workMode, ['On-site', 'Remote', 'Hybrid'] as const, 'Work mode')
  const employment = oneOf(body.employment, ['Full-time', 'Part-time', 'Internship'] as const, 'Employment type')
  const salaryMin = int(body.salaryMin, 'Salary', { min: 0, max: 10_000_000 })
  const summary = str(body.summary, 'Summary', { min: 10, max: 1200 })

  return {
    id,
    kind,
    title,
    org,
    category,
    district,
    area: optionalStr(body.area, 'Area', 120) ?? district,
    workMode,
    employment,
    salaryMin,
    salaryLabel: optionalStr(body.salaryLabel, 'Salary label', 120) ?? 'As per company policy',
    qualification: optionalStr(body.qualification, 'Qualification', 120) ?? 'Any',
    experience: optionalStr(body.experience, 'Experience', 60) ?? 'Fresher',
    skills: stringList(body.skills, 'Skills'),
    deadline: optionalStr(body.deadline, 'Deadline', 60) ?? 'Open until filled',
    summary,
    description: summary,
    responsibilities: ['Details are shared by the employer during the selection process.'],
    applicationSteps: ['Apply through CONNECT (demo), then the employer contacts shortlisted candidates.'],
    published: true,
    relatedCourseIds: [],
  }
}

adminRouter.post('/jobs', (req, res) => {
  const id = `custom-job-${randomBytes(4).toString('hex')}`
  const payload = makeJobPayload(req.body ?? {}, id)
  run(
    `INSERT INTO jobs (id, kind, title, org, category, state, district, city, work_mode, employment, salary_min,
                       qualification, experience, deadline, published, source, updated_at, payload)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)`,
    id,
    payload.kind,
    payload.title,
    payload.org,
    payload.category,
    stateForDistrict(payload.district),
    payload.district,
    payload.area,
    payload.workMode,
    payload.employment,
    payload.salaryMin,
    payload.qualification,
    payload.experience,
    payload.deadline,
    'Admin entry (unverified)',
    Date.now(),
    JSON.stringify(payload),
  )
  run('INSERT OR IGNORE INTO organizations (id, name) VALUES (?, ?)', `org-${randomBytes(5).toString('hex')}`, payload.org)
  res.status(201).json({ ok: true, job: payload })
})

adminRouter.patch('/jobs/:id', (req, res) => {
  const job = allOpportunities(true).find((item) => item.id === req.params.id)
  if (!job) fail(404, 'That opportunity was not found.')
  const existing = row<{ source: string | null }>('SELECT source FROM jobs WHERE id = ?', job.id)
  const base = makeJobPayload({ ...job, ...(req.body ?? {}) }, job.id)
  const payload = { ...job, ...base, published: job.published, description: base.summary }
  run(
    `UPDATE jobs SET kind = ?, title = ?, org = ?, category = ?, state = ?, district = ?, city = ?,
                     work_mode = ?, employment = ?, salary_min = ?, qualification = ?, experience = ?,
                     deadline = ?, source = ?, updated_at = ?, payload = ?
      WHERE id = ?`,
    payload.kind,
    payload.title,
    payload.org,
    payload.category,
    stateForDistrict(payload.district),
    payload.district,
    payload.area,
    payload.workMode,
    payload.employment,
    payload.salaryMin,
    payload.qualification,
    payload.experience,
    payload.deadline,
    existing?.source ?? 'Admin entry (edited)',
    Date.now(),
    JSON.stringify(payload),
    job.id,
  )
  res.json({ ok: true, job: payload })
})

adminRouter.patch('/jobs/:id/publish', (req, res) => {
  const job = allOpportunities(true).find((item) => item.id === req.params.id)
  if (!job) fail(404, 'That opportunity was not found.')
  const published = req.body?.published === undefined ? !job.published : Boolean(req.body.published)
  run('UPDATE jobs SET published = ?, updated_at = ? WHERE id = ?', published ? 1 : 0, Date.now(), job.id)
  res.json({ ok: true, published })
})

adminRouter.delete('/jobs/:id', (req, res) => {
  run('DELETE FROM jobs WHERE id = ?', req.params.id)
  res.json({ ok: true })
})

/**
 * Dataset import. Accepts a JSON array (preferred) or a small CSV with a header
 * row. Every record is validated, duplicates are skipped and the source and
 * update time are stored with each row.
 */
adminRouter.post('/import', (req, res) => {
  const type = oneOf(req.body?.type, ['courses', 'jobs'] as const, 'Dataset type')
  let records: Record<string, unknown>[] = []

  if (typeof req.body?.data === 'string') {
    const text = String(req.body.data).trim()
    if (text.startsWith('[')) {
      records = JSON.parse(text) as Record<string, unknown>[]
    } else {
      const [headerLine, ...lines] = text.split(/\r?\n/).filter(Boolean)
      const headers = headerLine.split(',').map((item) => item.trim())
      records = lines.map((line) => {
        const values = line.split(',')
        const record: Record<string, unknown> = {}
        headers.forEach((header, index) => {
          record[header] = (values[index] ?? '').trim()
        })
        return record
      })
    }
  } else if (Array.isArray(req.body?.data)) {
    records = req.body.data as Record<string, unknown>[]
  } else {
    fail(400, 'Send a JSON array or CSV text in data.')
  }

  if (records.length === 0) fail(400, 'The import contained no records.')
  if (records.length > 500) fail(400, 'Import at most 500 records at a time.')

  let imported = 0
  let skipped = 0
  const errors: string[] = []

  records.forEach((record, index) => {
    try {
      if (type === 'courses') {
        const title = String(record.title ?? record.course ?? '').trim()
        if (!title) throw new Error('missing title')
        if (rows('SELECT 1 AS ok FROM courses WHERE title = ?', title).length > 0) {
          skipped += 1
          return
        }
        const id = `import-course-${randomBytes(4).toString('hex')}`
        const base = makeCoursePayload(
          {
            ...record,
            mode: record.mode ?? 'Online',
            fee: record.fee ?? 0,
            weeks: record.weeks ?? 4,
            level: record.level ?? 'Beginner',
            category: record.category ?? 'Computer Basics',
            provider: record.provider ?? 'Imported provider',
            summary: record.summary ?? title,
          },
          id,
        )
        const payload = {
          ...base,
          hoursPerWeek: 5,
          certificate: true,
          rating: 0,
          learners: 0,
          description: base.summary,
          nextCohort: 'To be announced',
          seats: 20,
          published: true,
        }
        run(
          `INSERT INTO courses (id, title, category, provider, state, district, city, mode, fee, weeks, level, eligibility, certificate, published, source, updated_at, payload)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1, ?, ?, ?)`,
          id,
          payload.title,
          payload.category,
          payload.provider,
          stateForDistrict(payload.district),
          payload.district,
          payload.area,
          payload.mode,
          payload.fee,
          payload.weeks,
          payload.level,
          payload.eligibility,
          'Imported dataset',
          Date.now(),
          JSON.stringify(payload),
        )
        imported += 1
      } else {
        const title = String(record.title ?? record.job ?? '').trim()
        if (!title) throw new Error('missing title')
        if (rows('SELECT 1 AS ok FROM jobs WHERE title = ?', title).length > 0) {
          skipped += 1
          return
        }
        const id = `import-job-${randomBytes(4).toString('hex')}`
        const payload = {
          id,
          kind: record.kind === 'internship' ? 'internship' : 'job',
          title,
          org: String(record.org ?? record.organisation ?? 'Imported organisation'),
          category: String(record.category ?? 'Local Businesses'),
          district: String(record.district ?? 'Multiple locations'),
          area: String(record.area ?? record.district ?? 'Multiple locations'),
          workMode: record.workMode === 'Remote' || record.workMode === 'Hybrid' ? record.workMode : 'On-site',
          employment: record.employment === 'Part-time' ? 'Part-time' : record.kind === 'internship' ? 'Internship' : 'Full-time',
          salaryMin: Number(record.salaryMin ?? 0) || 0,
          salaryLabel: String(record.salaryLabel ?? 'As per company policy'),
          qualification: String(record.qualification ?? 'Any'),
          experience: String(record.experience ?? 'Fresher'),
          skills: stringList(record.skills, 'Skills'),
          deadline: String(record.deadline ?? 'Open until filled'),
          summary: String(record.summary ?? title),
          description: String(record.summary ?? title),
          responsibilities: ['Shared by the employer during selection.'],
          applicationSteps: ['Apply through CONNECT (demo).'],
          published: true,
          relatedCourseIds: [],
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
          stateForDistrict(payload.district),
          payload.district,
          payload.area,
          payload.workMode,
          payload.employment,
          payload.salaryMin,
          payload.qualification,
          payload.experience,
          payload.deadline,
          'Imported dataset',
          Date.now(),
          JSON.stringify(payload),
        )
        imported += 1
      }
    } catch (error) {
      errors.push(`Row ${index + 1}: ${(error as Error).message}`)
    }
  })

  res.json({ imported, skipped, errors })
})

adminRouter.get('/locations', (_req, res) => {
  res.json(
    rows<{ state: string; type: string; district: string; city: string }>(
      `SELECT s.name AS state, s.type, d.name AS district, c.name AS city
         FROM states s
         JOIN districts d ON d.state_id = s.id
         LEFT JOIN cities c ON c.district_id = d.id
        ORDER BY s.name, d.name, c.name`,
    ),
  )
})

adminRouter.get('/translations', (req, res) => {
  const language = String(req.query.language ?? 'en')
  res.json(
    rows<{ id: number; language: string; key: string; value: string }>(
      'SELECT id, language, key, value FROM translations WHERE language = ? ORDER BY key',
      language,
    ),
  )
})

adminRouter.patch('/translations/:id', (req, res) => {
  const value = str(req.body?.value, 'Translation', { min: 1, max: 500 })
  const existing = row<{ id: number }>('SELECT id FROM translations WHERE id = ?', req.params.id)
  if (!existing) fail(404, 'That translation row was not found.')
  run('UPDATE translations SET value = ? WHERE id = ?', value, existing.id)
  res.json({ ok: true })
})

adminRouter.get('/export', (req, res) => {
  const type = String(req.query.type ?? 'courses')
  const data = type === 'jobs' ? allOpportunities(true) : allCourses(true)
  res.setHeader('Content-Disposition', `attachment; filename="connect-${type}.json"`)
  res.json(data)
})
