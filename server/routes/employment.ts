import { randomBytes } from 'node:crypto'
import { Router } from 'express'
import { row, rows, run } from '../db.ts'
import { fail, oneOf, optionalStr, str } from '../http.ts'
import { requireUser, sessionUser } from '../auth.ts'
import {
  allCourses,
  allOpportunities,
  apiUserById,
  learnerFor,
  opportunityById,
  skillMatch,
  type ApiUser,
} from '../serialize.ts'

export const employmentRouter = Router()

const STATUSES = ['Submitted', 'Under Review', 'Shortlisted', 'Selected', 'Rejected'] as const

function localScore(
  user: ApiUser | null,
  job: { district: string; area: string; workMode: string },
): number {
  if (!user) return 0
  let score = 0
  if (job.district === user.district) score += 3
  if (job.area === (user.city || user.location)) score += 2
  if (job.workMode === 'Remote') score += 0.5
  return score
}

employmentRouter.get('/jobs', (req, res) => {
  const user = sessionUser(req)
  const viewer = user ? apiUserById(user.id) : null
  const q = String(req.query.q ?? '').trim().toLowerCase()
  const kind = String(req.query.kind ?? '')
  const category = String(req.query.category ?? '')
  const district = String(req.query.district ?? '')
  const workMode = String(req.query.workMode ?? '')
  const employment = String(req.query.employment ?? '')
  const qualification = String(req.query.qualification ?? '')
  const experience = String(req.query.experience ?? '')
  const skill = String(req.query.skill ?? '').toLowerCase()
  const minSalary = Number(req.query.minSalary ?? 0)

  let jobs = allOpportunities().filter((job) => {
    if (q) {
      const haystack = `${job.title} ${job.org} ${job.summary} ${job.skills.join(' ')} ${job.category}`.toLowerCase()
      if (!haystack.includes(q)) return false
    }
    if (kind && job.kind !== kind) return false
    if (category && job.category !== category) return false
    if (district && job.district !== district && job.workMode !== 'Remote') return false
    if (workMode && job.workMode !== workMode) return false
    if (employment && job.employment !== employment) return false
    if (qualification && job.qualification !== qualification) return false
    if (experience && job.experience !== experience) return false
    if (skill && !job.skills.some((item) => item.toLowerCase().includes(skill))) return false
    if (Number.isFinite(minSalary) && minSalary > 0 && job.salaryMin < minSalary) return false
    return true
  })

  jobs = jobs.sort((a, b) => {
    const diff = localScore(viewer, b) - localScore(viewer, a)
    if (diff !== 0) return diff
    return b.salaryMin - a.salaryMin
  })

  res.json({ jobs, total: jobs.length })
})

employmentRouter.get('/jobs/:id', (req, res) => {
  const job = opportunityById(String(req.params.id))
  if (!job) fail(404, 'That opportunity is no longer listed.')
  const user = sessionUser(req)
  const viewer = user ? apiUserById(user.id) : null
  const match = viewer ? skillMatch(viewer, job) : null
  res.json({ job, match })
})

employmentRouter.get('/applications', requireUser, (req, res) => {
  const user = res.locals.user as { id: string }
  const applications = learnerFor(user.id).applications.map((application) => ({
    ...application,
    opportunity: opportunityById(application.opportunityId),
  }))
  res.json({ applications })
})

employmentRouter.post('/applications', requireUser, (req, res) => {
  const user = res.locals.user as { id: string }
  const opportunityId = str(req.body?.opportunityId, 'Opportunity', { min: 1, max: 120 })
  const note = optionalStr(req.body?.note, 'Note', 600) ?? ''
  const job = opportunityById(opportunityId)
  if (!job) fail(404, 'That opportunity is no longer listed.')
  if (row('SELECT 1 AS ok FROM applications WHERE user_id = ? AND opportunity_id = ?', user.id, opportunityId)) {
    fail(409, 'You have already applied for this opportunity.')
  }
  run(
    'INSERT INTO applications (id, user_id, opportunity_id, note, status, applied_at) VALUES (?, ?, ?, ?, ?, ?)',
    `app-${randomBytes(8).toString('hex')}`,
    user.id,
    opportunityId,
    note,
    'Submitted',
    Date.now(),
  )
  res.status(201).json({ ok: true, learner: learnerFor(user.id) })
})

employmentRouter.patch('/applications/:id', requireUser, (req, res) => {
  const user = res.locals.user as { id: string }
  const status = oneOf(req.body?.status, STATUSES, 'Status')
  const application = row<{ id: string }>(
    'SELECT id FROM applications WHERE id = ? AND user_id = ?',
    String(req.params.id),
    user.id,
  )
  if (!application) fail(404, 'That application was not found.')
  // A learner can withdraw (Rejected) but only an administrator moves an
  // application forward through the review stages.
  if (user && status !== 'Rejected') fail(403, 'Only an administrator can change this status.')
  run('UPDATE applications SET status = ? WHERE id = ?', status, application.id)
  res.json({ ok: true, learner: learnerFor(user.id) })
})

employmentRouter.post('/matching/:jobId', requireUser, (req, res) => {
  const user = res.locals.user as { id: string }
  const job = opportunityById(String(req.params.jobId))
  if (!job) fail(404, 'That opportunity is no longer listed.')
  const viewer = apiUserById(user.id)
  if (!viewer) fail(401, 'Sign in to see your skill match.')
  const match = skillMatch(viewer, job)
  const missing = new Set(match.missing.map((item) => item.toLowerCase()))
  const courses = allCourses()
    .map((course) => ({
      course,
      score: course.skills.filter((skill) => missing.has(skill.toLowerCase())).length,
    }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map((item) => item.course)
  res.json({
    ...match,
    note: 'Indicative recommendation only. It is not a hiring prediction.',
    courses,
    path: job.skillId ?? null,
  })
})

employmentRouter.get('/entrepreneurship', (_req, res) => {
  const resources = rows<{
    id: string
    title: string
    category: string
    summary: string
    eligibility: string
    reference: string
    kind: string
  }>('SELECT id, title, category, summary, eligibility, reference, kind FROM entrepreneurship_resources ORDER BY category, title')
  const categories = Array.from(new Set(resources.map((item) => item.category)))
  res.json({
    resources,
    categories,
    disclaimer:
      'Reference links point to official Government of India portals. CONNECT does not approve, fund or guarantee any scheme. Verify current terms on the official page.',
  })
})

employmentRouter.get('/schemes', (_req, res) => {
  res.json(
    rows<{ id: string; title: string; summary: string; eligibility: string; reference: string }>(
      "SELECT id, title, summary, eligibility, reference FROM entrepreneurship_resources WHERE kind = 'scheme' ORDER BY title",
    ),
  )
})
