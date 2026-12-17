import { modulesForCourse, type Course, type Module } from '../src/data/courses.ts'
import type { Opportunity } from '../src/data/jobs.ts'
import type { AssessmentResult, SkillLevel } from '../src/data/assessment.ts'
import { row, rows } from './db.ts'

export type SessionUserRow = {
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
}

export type ApiUser = {
  id: string
  name: string
  email: string
  phone: string
  country: string
  state: string
  location: string
  district: string
  city: string
  village: string
  education: string
  skills: string[]
  interests: string[]
  language: string
  role: 'learner' | 'admin'
  createdAt: number
}

export type ApiEnrollment = {
  refId: string
  refType: 'course' | 'path'
  level?: SkillLevel
  startedAt: number
  completed: string[]
}

export type ApiApplication = {
  id: string
  opportunityId: string
  appliedAt: number
  status: string
  note: string
}

export type ApiLearner = {
  enrollments: ApiEnrollment[]
  results: AssessmentResult[]
  savedCourses: string[]
  savedJobs: string[]
  viewed: string[]
  applications: ApiApplication[]
}

export function apiUser(user: SessionUserRow): ApiUser {
  const skills = rows<{ skill: string }>('SELECT skill FROM user_skills WHERE user_id = ? ORDER BY skill', user.id)
  const interests = rows<{ interest: string }>(
    'SELECT interest FROM user_interests WHERE user_id = ? ORDER BY interest',
    user.id,
  )
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    country: user.country,
    state: user.state ?? '',
    location: user.village || user.city || '',
    district: user.district ?? '',
    city: user.city ?? '',
    village: user.village ?? '',
    education: user.education ?? '',
    skills: skills.map((item) => item.skill),
    interests: interests.map((item) => item.interest),
    language: user.language,
    role: user.role,
    createdAt: user.created_at,
  }
}

export function apiUserById(id: string): ApiUser | null {
  const found = row<SessionUserRow>(
    `SELECT u.id, u.name, u.email, u.phone, u.country, u.state, u.district, u.city, u.village,
            u.education, u.language, r.name AS role, u.created_at
       FROM users u JOIN roles r ON r.id = u.role_id WHERE u.id = ?`,
    id,
  )
  return found ? apiUser(found) : null
}

export function learnerFor(userId: string): ApiLearner {
  const enrollmentRows = rows<{
    id: string
    ref_id: string
    ref_type: 'course' | 'path'
    level: SkillLevel | null
    started_at: number
  }>('SELECT id, ref_id, ref_type, level, started_at FROM enrollments WHERE user_id = ? ORDER BY started_at DESC', userId)

  const enrollments: ApiEnrollment[] = enrollmentRows.map((enrollment) => {
    const progress = rows<{ module_index: number; lesson_index: number }>(
      'SELECT module_index, lesson_index FROM lesson_progress WHERE enrollment_id = ? ORDER BY module_index, lesson_index',
      enrollment.id,
    )
    return {
      refId: enrollment.ref_id,
      refType: enrollment.ref_type,
      level: enrollment.level ?? undefined,
      startedAt: enrollment.started_at,
      completed: progress.map((item) => `m${item.module_index}l${item.lesson_index}`),
    }
  })

  const results = rows<{
    assessment_id: string
    score: number
    total: number
    pct: number
    level: SkillLevel
    strengths: string
    improvements: string
    taken_at: number
  }>(
    `SELECT assessment_id, score, total, pct, level, strengths, improvements, taken_at
       FROM assessment_results WHERE user_id = ? ORDER BY taken_at DESC LIMIT 10`,
    userId,
  ).map<AssessmentResult>((result) => ({
    skillId: result.assessment_id,
    score: result.score,
    total: result.total,
    pct: result.pct,
    level: result.level,
    strengths: JSON.parse(result.strengths) as string[],
    improvements: JSON.parse(result.improvements) as string[],
    takenAt: result.taken_at,
  }))

  return {
    enrollments,
    results,
    savedCourses: rows<{ course_id: string }>(
      'SELECT course_id FROM saved_courses WHERE user_id = ? ORDER BY saved_at DESC',
      userId,
    ).map((item) => item.course_id),
    savedJobs: rows<{ opportunity_id: string }>(
      'SELECT opportunity_id FROM saved_opportunities WHERE user_id = ? ORDER BY saved_at DESC',
      userId,
    ).map((item) => item.opportunity_id),
    viewed: rows<{ course_id: string }>(
      'SELECT course_id FROM viewed_courses WHERE user_id = ? ORDER BY viewed_at DESC LIMIT 8',
      userId,
    ).map((item) => item.course_id),
    applications: rows<ApiApplication>(
      `SELECT id, opportunity_id AS opportunityId, applied_at AS appliedAt, status, note
         FROM applications WHERE user_id = ? ORDER BY applied_at DESC`,
      userId,
    ),
  }
}

export function allCourses(includeHidden = false): Course[] {
  const list = rows<{ payload: string; published: number }>(
    `SELECT payload, published FROM courses ${includeHidden ? '' : 'WHERE published = 1'} ORDER BY title`,
  )
  return list.map((item) => ({ ...(JSON.parse(item.payload) as Course), published: Boolean(item.published) }))
}

export function allOpportunities(includeHidden = false): Opportunity[] {
  const list = rows<{ payload: string; published: number }>(
    `SELECT payload, published FROM jobs ${includeHidden ? '' : 'WHERE published = 1'} ORDER BY title`,
  )
  return list.map((item) => ({
    ...(JSON.parse(item.payload) as Opportunity),
    published: Boolean(item.published),
  }))
}

export function courseById(id: string): Course | null {
  const found = row<{ payload: string; published: number }>('SELECT payload, published FROM courses WHERE id = ?', id)
  return found ? { ...(JSON.parse(found.payload) as Course), published: Boolean(found.published) } : null
}

export function opportunityById(id: string): Opportunity | null {
  const found = row<{ payload: string }>('SELECT payload FROM jobs WHERE id = ?', id)
  return found ? (JSON.parse(found.payload) as Opportunity) : null
}

export function modulesForCourseId(courseId: string): Module[] {
  const course = courseById(courseId)
  return course ? modulesForCourse(course) : []
}

export function pathModules(pathId: string, level: SkillLevel): Module[] {
  const modules = rows<{ id: number; title: string; level: SkillLevel; summary: string }>(
    'SELECT id, title, level, summary FROM path_modules WHERE path_id = ? ORDER BY position',
    pathId,
  )
  return modules
    .filter((module) => {
      if (level === 'Beginner') return true
      if (level === 'Intermediate') return module.level !== 'Beginner'
      return module.level === 'Advanced'
    })
    .map((module) => ({
      title: module.title,
      summary: module.summary,
      lessons: rows<{ title: string; kind: Module['lessons'][number]['kind']; minutes: number }>(
        'SELECT title, kind, minutes FROM path_lessons WHERE module_id = ? ORDER BY position',
        module.id,
      ),
    }))
}

export function allPathModules(pathId: string): { position: number; title: string; level: SkillLevel; summary: string; lessons: { title: string; kind: string; minutes: number }[] }[] {
  return rows<{ id: number; positive?: number; position: number; title: string; level: SkillLevel; summary: string }>(
    'SELECT id, position, title, level, summary FROM path_modules WHERE path_id = ? ORDER BY position',
    pathId,
  ).map((module) => ({
    position: module.position,
    title: module.title,
    level: module.level,
    summary: module.summary,
    lessons: rows<{ title: string; kind: string; minutes: number }>(
      'SELECT title, kind, minutes FROM path_lessons WHERE module_id = ? ORDER BY position',
      module.id,
    ),
  }))
}

/** Indicative skill overlap between a learner and an opportunity. */
export function skillMatch(user: ApiUser, job: Opportunity): {
  percent: number
  matched: string[]
  missing: string[]
} {
  const owned = new Set([
    ...user.skills.map((skill) => skill.toLowerCase()),
    ...user.interests.map((interest) => interest.toLowerCase()),
  ])
  const required = job.skills.filter(Boolean)
  const matched = required.filter((skill) =>
    [...owned].some((value) => value.includes(skill.toLowerCase()) || skill.toLowerCase().includes(value)),
  )
  const missing = required.filter((skill) => !matched.includes(skill))
  const percent = required.length === 0 ? 0 : Math.round((matched.length / required.length) * 100)
  return { percent, matched, missing }
}

export function stateForDistrict(district: string | null): string | null {
  if (!district) return null
  const found = row<{ name: string }>(
    'SELECT s.name FROM districts d JOIN states s ON s.id = d.state_id WHERE d.name = ? LIMIT 1',
    district,
  )
  return found?.name ?? null
}
