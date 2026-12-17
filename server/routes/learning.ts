import { randomBytes } from 'node:crypto'
import { Router } from 'express'
import { row, rows, run } from '../db.ts'
import { fail, int, oneOf, str } from '../http.ts'
import { requireUser, sessionUser } from '../auth.ts'
import { allCourses, allPathModules, courseById, learnerFor } from '../serialize.ts'
import { classify, type SkillLevel } from '../../src/data/assessment.ts'

export const learningRouter = Router()

const LEVELS = ['Beginner', 'Intermediate', 'Advanced'] as const

learningRouter.get('/assessments', (_req, res) => {
  const list = rows<{
    id: string
    name: string
    category: string
    blurb: string
    minutes: number
    outcomes: string
    questions: number
  }>(
    `SELECT a.id, a.name, a.category, a.blurb, a.minutes, a.outcomes, COUNT(q.id) AS questions
       FROM assessments a LEFT JOIN assessment_questions q ON q.assessment_id = a.id
      GROUP BY a.id ORDER BY a.name`,
  )
  res.json(list)
})

learningRouter.get('/assessments/:id', (req, res) => {
  const assessment = row<{ id: string; name: string; category: string; blurb: string; minutes: number; outcomes: string }>(
    'SELECT id, name, category, blurb, minutes, outcomes FROM assessments WHERE id = ?',
    req.params.id,
  )
  if (!assessment) fail(404, 'That assessment is not available.')
  const questions = rows<{ position: number; prompt: string; options: string; note: string; area: string }>(
    'SELECT position, prompt, options, note, area FROM assessment_questions WHERE assessment_id = ? ORDER BY position',
    req.params.id,
  ).map((question) => ({
    prompt: question.prompt,
    options: JSON.parse(question.options) as string[],
    note: question.note,
    area: question.area,
  }))
  // The correct answers stay on the server; they are never part of this response.
  res.json({ assessment: { ...assessment, questions } })
})

learningRouter.post('/assessments/:id/submit', requireUser, (req, res) => {
  const assessment = row<{ id: string; name: string }>('SELECT id, name FROM assessments WHERE id = ?', req.params.id)
  if (!assessment) fail(404, 'That assessment is not available.')

  const answers = Array.isArray(req.body?.answers) ? req.body.answers : []
  const questions = rows<{ position: number; answer: number; area: string }>(
    'SELECT position, answer, area FROM assessment_questions WHERE assessment_id = ? ORDER BY position',
    assessment.id,
  )

  let score = 0
  const areas = new Map<string, { correct: number; total: number }>()
  questions.forEach((question) => {
    const entry = areas.get(question.area) ?? { correct: 0, total: 0 }
    entry.total += 1
    if (Number(answers[question.position]) === question.answer) {
      score += 1
      entry.correct += 1
    }
    areas.set(question.area, entry)
  })

  const total = questions.length
  const pct = total === 0 ? 0 : Math.round((score / total) * 100)
  const strengths: string[] = []
  const improvements: string[] = []
  areas.forEach((value, area) => {
    if (value.correct / value.total >= 0.67) strengths.push(area)
    else improvements.push(area)
  })

  const user = res.locals.user as { id: string }
  const takenAt = Date.now()
  run(
    `INSERT INTO assessment_results (id, user_id, assessment_id, score, total, pct, level, strengths, improvements, taken_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    `res-${randomBytes(8).toString('hex')}`,
    user.id,
    assessment.id,
    score,
    total,
    pct,
    classify(pct),
    JSON.stringify(strengths),
    JSON.stringify(improvements),
    takenAt,
  )

  res.json({
    result: {
      skillId: assessment.id,
      score,
      total,
      pct,
      level: classify(pct),
      strengths,
      improvements,
      takenAt,
    },
    learner: learnerFor(user.id),
  })
})

learningRouter.get('/paths', (_req, res) => {
  res.json(
    rows<{ id: string; name: string; category: string; blurb: string; modules: number }>(
      `SELECT p.id, p.name, p.category, p.blurb, COUNT(m.id) AS modules
         FROM learning_paths p LEFT JOIN path_modules m ON m.path_id = p.id
        GROUP BY p.id ORDER BY p.name`,
    ),
  )
})

learningRouter.get('/paths/:id', (req, res) => {
  const path = row<{ id: string; name: string; category: string; blurb: string }>(
    'SELECT id, name, category, blurb FROM learning_paths WHERE id = ?',
    req.params.id,
  )
  if (!path) fail(404, 'That learning path is not available.')
  const level = (LEVELS.includes(req.query.level as SkillLevel) ? req.query.level : 'Beginner') as SkillLevel
  res.json({ path, level, modules: allPathModules(path.id) })
})

learningRouter.get('/saved', requireUser, (_req, res) => {
  const user = res.locals.user as { id: string }
  res.json(learnerFor(user.id))
})

learningRouter.post('/courses/:id/view', (req, res) => {
  const user = sessionUser(req)
  if (!user) {
    res.json({ ok: true })
    return
  }
  const course = courseById(String(req.params.id))
  if (!course) fail(404, 'That course is not in the catalogue.')
  run(
    `INSERT INTO viewed_courses (user_id, course_id, viewed_at) VALUES (?, ?, ?)
     ON CONFLICT(user_id, course_id) DO UPDATE SET viewed_at = excluded.viewed_at`,
    user.id,
    req.params.id,
    Date.now(),
  )
  res.json({ ok: true })
})

learningRouter.post('/courses/:id/enroll', requireUser, (req, res) => {
  const user = res.locals.user as { id: string }
  const course = allCourses().find((item) => item.id === req.params.id)
  if (!course) fail(404, 'That course is not in the catalogue.')
  const existing = row<{ id: string }>(
    'SELECT id FROM enrollments WHERE user_id = ? AND ref_type = ? AND ref_id = ?',
    user.id,
    'course',
    course.id,
  )
  if (!existing) {
    run(
      'INSERT INTO enrollments (id, user_id, ref_type, ref_id, level, started_at) VALUES (?, ?, ?, ?, NULL, ?)',
      `enr-${randomBytes(8).toString('hex')}`,
      user.id,
      'course',
      course.id,
      Date.now(),
    )
  }
  res.json({ ok: true, learner: learnerFor(user.id) })
})

learningRouter.post('/learning/paths', requireUser, (req, res) => {
  const user = res.locals.user as { id: string }
  const skillId = str(req.body?.skillId, 'Skill', { min: 1, max: 80 })
  const level = oneOf(req.body?.level, LEVELS, 'Level')
  if (!row('SELECT 1 AS ok FROM learning_paths WHERE id = ?', skillId)) {
    fail(404, 'That learning path is not available.')
  }
  const existing = row<{ id: string }>(
    'SELECT id FROM enrollments WHERE user_id = ? AND ref_type = ? AND ref_id = ?',
    user.id,
    'path',
    skillId,
  )
  if (existing) {
    run(
      "UPDATE enrollments SET level = ?, started_at = ? WHERE id = ? AND level != ?",
      level,
      Date.now(),
      existing.id,
      level,
    )
  } else {
    run(
      'INSERT INTO enrollments (id, user_id, ref_type, ref_id, level, started_at) VALUES (?, ?, ?, ?, ?, ?)',
      `enr-${randomBytes(8).toString('hex')}`,
      user.id,
      'path',
      skillId,
      level,
      Date.now(),
    )
  }
  res.json({ ok: true, learner: learnerFor(user.id) })
})

learningRouter.post('/learning/progress', requireUser, (req, res) => {
  const user = res.locals.user as { id: string }
  const refType = oneOf(req.body?.refType, ['course', 'path'] as const, 'Enrollment type')
  const refId = str(req.body?.refId, 'Enrollment', { min: 1, max: 120 })
  const moduleIndex = int(req.body?.moduleIndex, 'Module', { min: 0, max: 100 })
  const lessonIndex = int(req.body?.lessonIndex, 'Lesson', { min: 0, max: 100 })

  const enrollment = row<{ id: string }>(
    'SELECT id FROM enrollments WHERE user_id = ? AND ref_type = ? AND ref_id = ?',
    user.id,
    refType,
    refId,
  )
  if (!enrollment) fail(404, 'You are not enrolled in this item.')

  const existing = row<{ ok: number }>(
    'SELECT 1 AS ok FROM lesson_progress WHERE enrollment_id = ? AND module_index = ? AND lesson_index = ?',
    enrollment.id,
    moduleIndex,
    lessonIndex,
  )
  if (existing) {
    run(
      'DELETE FROM lesson_progress WHERE enrollment_id = ? AND module_index = ? AND lesson_index = ?',
      enrollment.id,
      moduleIndex,
      lessonIndex,
    )
  } else {
    run(
      'INSERT INTO lesson_progress (enrollment_id, module_index, lesson_index, completed_at) VALUES (?, ?, ?, ?)',
      enrollment.id,
      moduleIndex,
      lessonIndex,
      Date.now(),
    )
  }
  res.json({ ok: true, completed: !existing, learner: learnerFor(user.id) })
})

function toggleSaved(table: 'saved_courses' | 'saved_opportunities', column: string, userId: string, itemId: string) {
  const existing = row<{ ok: number }>(`SELECT 1 AS ok FROM ${table} WHERE user_id = ? AND ${column} = ?`, userId, itemId)
  if (existing) {
    run(`DELETE FROM ${table} WHERE user_id = ? AND ${column} = ?`, userId, itemId)
    return false
  }
  run(`INSERT INTO ${table} (user_id, ${column}, saved_at) VALUES (?, ?, ?)`, userId, itemId, Date.now())
  return true
}

learningRouter.post('/saved/courses/:id', requireUser, (req, res) => {
  const user = res.locals.user as { id: string }
  const course = courseById(String(req.params.id))
  if (!course) fail(404, 'That course is not in the catalogue.')
  const saved = toggleSaved('saved_courses', 'course_id', user.id, course.id)
  res.json({ ok: true, saved, learner: learnerFor(user.id) })
})

learningRouter.post('/saved/jobs/:id', requireUser, (req, res) => {
  const user = res.locals.user as { id: string }
  const saved = toggleSaved('saved_opportunities', 'opportunity_id', user.id, String(req.params.id))
  res.json({ ok: true, saved, learner: learnerFor(user.id) })
})
