import { Router } from 'express'
import { row, rows } from '../db.ts'
import { fail } from '../http.ts'
import {
  allCourses,
  allOpportunities,
  apiUser,
  learnerFor,
  type ApiUser,
} from '../serialize.ts'
import { sessionUser } from '../auth.ts'
import { LANGUAGES } from '../../src/i18n/translations.ts'

export const catalogRouter = Router()

function localScore(user: ApiUser | null, item: { district: string; area?: string; city?: string; state?: string | null; mode?: string }) {
  if (!user) return 0
  let score = 0
  if (item.district && item.district === user.district) score += 3
  if ((item.city ?? item.area) && (item.city ?? item.area) === (user.city || user.location)) score += 2
  if (item.state && item.state === user.state) score += 1
  if (item.mode === 'Online') score += 0.5
  return score
}

/** Everything the app needs on first paint: session, learner data and catalogues. */
catalogRouter.get('/bootstrap', (req, res) => {
  const user = sessionUser(req)
  const courses = allCourses()
  const opportunities = allOpportunities()
  const payload: Record<string, unknown> = {
    user: user ? apiUser(user) : null,
    learner: user ? learnerFor(user.id) : null,
    courses,
    opportunities,
    categories: rows<{ name: string }>('SELECT name FROM categories ORDER BY grp, name').map((item) => item.name),
    providers: rows<{ name: string }>('SELECT name FROM providers ORDER BY name').map((item) => item.name),
    languages: LANGUAGES,
    serverTime: Date.now(),
  }
  if (user?.role === 'admin') {
    const admins = rows<{
      id: string
      name: string
      email: string
      phone: string
      country: string
      state: string | null
      district: string | null
      city: string | null
      village: string | null
      education: string | null
      language: string
      role: 'learner' | 'admin'
      created_at: number
    }>(
      `SELECT u.id, u.name, u.email, u.phone, u.country, u.state, u.district, u.city, u.village,
              u.education, u.language, r.name AS role, u.created_at
         FROM users u JOIN roles r ON r.id = u.role_id ORDER BY u.created_at DESC`,
    )
    payload.users = admins.map(apiUser)
    payload.allLearners = admins.map((item) => ({ user: apiUser(item), learner: learnerFor(item.id) }))
    payload.hiddenCourses = []
    payload.hiddenJobs = []
  }
  res.json(payload)
})

catalogRouter.get('/categories', (_req, res) => {
  res.json(rows<{ name: string; grp: string; blurb: string }>('SELECT name, grp, blurb FROM categories ORDER BY grp, name'))
})

catalogRouter.get('/providers', (_req, res) => {
  res.json(rows<{ name: string }>('SELECT name FROM providers ORDER BY name'))
})

catalogRouter.get('/languages', (_req, res) => {
  res.json(LANGUAGES)
})

catalogRouter.get('/translations/:language', (req, res) => {
  const language = req.params.language
  if (!row('SELECT 1 AS ok FROM languages WHERE code = ?', language)) fail(404, 'That language is not available.')
  const messages: Record<string, string> = {}
  rows<{ key: string; value: string }>('SELECT key, value FROM translations WHERE language = ? AND namespace = ?', language, 'ui').forEach(
    (item) => {
      messages[item.key] = item.value
    },
  )
  res.json({ language, messages })
})

catalogRouter.get('/locations/states', (_req, res) => {
  res.json(
    rows<{ name: string; type: string; districts: number }>(
      `SELECT s.name, s.type, COUNT(d.id) AS districts
         FROM states s LEFT JOIN districts d ON d.state_id = s.id
        GROUP BY s.id ORDER BY s.name`,
    ),
  )
})

catalogRouter.get('/locations/states/:state/districts', (req, res) => {
  const list = rows<{ name: string; cities: number }>(
    `SELECT d.name, COUNT(c.id) AS cities
       FROM districts d JOIN states s ON s.id = d.state_id
       LEFT JOIN cities c ON c.district_id = d.id
      WHERE s.name = ? GROUP BY d.id ORDER BY d.name`,
    req.params.state,
  )
  if (list.length === 0) fail(404, 'That state or union territory is not in the dataset.')
  res.json(list)
})

catalogRouter.get('/locations/districts/:district/cities', (req, res) => {
  const list = rows<{ name: string }>(
    `SELECT c.name FROM cities c JOIN districts d ON d.id = c.district_id
      WHERE d.name = ? ORDER BY c.name`,
    req.params.district,
  )
  res.json(list)
})

catalogRouter.get('/courses', (req, res) => {
  const user = sessionUser(req)
  const viewer = user ? apiUser(user) : null
  const q = String(req.query.q ?? '').trim().toLowerCase()
  const category = String(req.query.category ?? '')
  const state = String(req.query.state ?? '')
  const district = String(req.query.district ?? '')
  const city = String(req.query.city ?? '')
  const mode = String(req.query.mode ?? '')
  const level = String(req.query.level ?? '')
  const fee = String(req.query.fee ?? '')
  const certificate = String(req.query.certificate ?? '')
  const eligibility = String(req.query.eligibility ?? '')
  const maxWeeks = Number(req.query.maxWeeks ?? 0)
  const sort = String(req.query.sort ?? 'local')

  let courses = allCourses().filter((course) => {
    if (q) {
      const haystack = `${course.title} ${course.summary} ${course.skills.join(' ')} ${course.provider} ${course.category}`.toLowerCase()
      if (!haystack.includes(q)) return false
    }
    if (category && course.category !== category) return false
    if (district && course.district !== district) return false
    if (city && course.area !== city) return false
    if (mode && course.mode !== mode) return false
    if (level && course.level !== level) return false
    if (eligibility && course.eligibility !== eligibility && course.eligibility !== 'Any') return false
    if (fee === 'free' && course.fee > 0) return false
    if (fee === 'paid' && course.fee === 0) return false
    if (Number.isFinite(maxWeeks) && maxWeeks > 0 && course.weeks > maxWeeks) return false
    if (certificate === '1' && !course.certificate) return false
    if (state) {
      const stateMatch = row<{ name: string }>(
        'SELECT s.name FROM courses c JOIN states s ON s.name = c.state WHERE c.id = ?',
        course.id,
      )
      if (stateMatch?.name !== state) return false
    }
    return true
  })

  if (sort === 'fee') courses = courses.sort((a, b) => a.fee - b.fee)
  else if (sort === 'duration') courses = courses.sort((a, b) => a.weeks - b.weeks)
  else if (sort === 'title') courses = courses.sort((a, b) => a.title.localeCompare(b.title))
  else
    courses = courses.sort((a, b) => {
      const diff = localScore(viewer, { ...b, state: null }) - localScore(viewer, { ...a, state: null })
      if (diff !== 0) return diff
      return a.fee - b.fee
    })

  res.json({ courses, total: courses.length })
})

catalogRouter.get('/courses/recommended', (req, res) => {
  const user = sessionUser(req)
  if (!user) fail(401, 'Sign in for personalised recommendations.')
  const viewer = apiUser(user)
  const interests = viewer.interests.map((item) => item.toLowerCase())
  const scored = allCourses()
    .map((course) => {
      let score = localScore(viewer, { ...course, state: null })
      if (interests.some((interest) => interest.includes(course.category.toLowerCase()))) score += 4
      if (course.mode === 'Online') score += 0.5
      score += Math.min(course.rating, 5) / 5
      return { course, score }
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
  res.json({ courses: scored.map((item) => item.course) })
})

catalogRouter.get('/courses/:id', (req, res) => {
  const course = allCourses().find((item) => item.id === req.params.id)
  if (!course) fail(404, 'That course is not in the catalogue.')
  res.json({ course })
})

type LocalSkillRow = {
  id: string
  name: string
  category: string
  region: string | null
  states: string | null
  description: string
  importance: string | null
  applications: string
  materials: string
  tools: string
  duration: string | null
  level: string
  related_category: string | null
}

/** Local skill directory with live counts of related courses and jobs. */
catalogRouter.get('/skills', (req, res) => {
  const state = String(req.query.state ?? '')
  const district = String(req.query.district ?? '')
  const category = String(req.query.category ?? '')
  const q = String(req.query.q ?? '').trim().toLowerCase()

  const list = rows<LocalSkillRow>('SELECT * FROM local_skills ORDER BY name')
    .filter((skill) => (category ? skill.category === category : true))
    .filter((skill) =>
      q
        ? `${skill.name} ${skill.category} ${skill.description} ${skill.region ?? ''}`.toLowerCase().includes(q)
        : true,
    )
    .filter((skill) => {
      if (!state) return true
      const states = JSON.parse(skill.states ?? '[]') as string[]
      return states.length === 0 || states.includes(state)
    })
    .map((skill) => {
      const related = skill.related_category ?? skill.category
      const countFor = (scope: 'district' | 'state' | 'all') => {
        if (scope === 'district' && district) {
          return row<{ n: number }>(
            "SELECT COUNT(*) AS n FROM courses WHERE published = 1 AND category = ? AND district = ?",
            related,
            district,
          )?.n ?? 0
        }
        if (scope === 'state' && state) {
          return row<{ n: number }>(
            'SELECT COUNT(*) AS n FROM courses WHERE published = 1 AND category = ? AND state = ?',
            related,
            state,
          )?.n ?? 0
        }
        return row<{ n: number }>(
          'SELECT COUNT(*) AS n FROM courses WHERE published = 1 AND category = ?',
          related,
        )?.n ?? 0
      }
      const districtCourses = countFor('district')
      const stateCourses = countFor('state')
      const totalCourses = countFor('all')
      const jobs = row<{ n: number }>(
        'SELECT COUNT(*) AS n FROM jobs WHERE published = 1 AND category = ?',
        related,
      )?.n ?? 0
      return {
        id: skill.id,
        name: skill.name,
        category: skill.category,
        region: skill.region,
        states: JSON.parse(skill.states ?? '[]') as string[],
        description: skill.description,
        importance: skill.importance,
        applications: JSON.parse(skill.applications) as string[],
        materials: JSON.parse(skill.materials) as string[],
        tools: JSON.parse(skill.tools) as string[],
        duration: skill.duration,
        level: skill.level,
        relatedCategory: related,
        courses: districtCourses || stateCourses || totalCourses,
        scope: districtCourses ? 'district' : stateCourses ? 'state' : 'all',
        jobs,
      }
    })

  res.json({ skills: list, total: list.length })
})

catalogRouter.get('/skills/:id', (req, res) => {
  const found = row<LocalSkillRow>('SELECT * FROM local_skills WHERE id = ?', req.params.id)
  if (!found) fail(404, 'That local skill is not in the directory.')
  res.json({
    ...found,
    states: JSON.parse(found.states ?? '[]'),
    applications: JSON.parse(found.applications),
    materials: JSON.parse(found.materials),
    tools: JSON.parse(found.tools),
  })
})

catalogRouter.get('/careers', (_req, res) => {
  res.json(rows<{ payload: string }>('SELECT payload FROM careers ORDER BY title').map((item) => JSON.parse(item.payload)))
})

catalogRouter.get('/careers/:id', (req, res) => {
  const found = row<{ payload: string }>('SELECT payload FROM careers WHERE id = ?', req.params.id)
  if (!found) fail(404, 'That career page is not available.')
  res.json(JSON.parse(found.payload))
})
