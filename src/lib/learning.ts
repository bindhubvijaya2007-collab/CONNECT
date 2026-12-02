import { modulesForCourse, type Course, type Level } from '../data/courses'
import { pathById, pathFor } from '../data/paths'
import type { SkillLevel } from '../data/assessment'
import type { Enrollment } from './store'

export function enrollmentTitle(enrollment: Enrollment, courses: Course[]): string {
  if (enrollment.refType === 'path') {
    return pathById(enrollment.refId)?.name ?? 'Learning path'
  }
  return courses.find((c) => c.id === enrollment.refId)?.title ?? 'Course'
}

export function enrollmentCategory(enrollment: Enrollment, courses: Course[]): string {
  if (enrollment.refType === 'path') {
    return pathById(enrollment.refId)?.category ?? 'Skill path'
  }
  return courses.find((c) => c.id === enrollment.refId)?.category ?? 'Course'
}

export function enrollmentModules(enrollment: Enrollment, courses: Course[]) {
  if (enrollment.refType === 'path') {
    const level: SkillLevel = enrollment.level ?? 'Beginner'
    return pathFor(enrollment.refId, level)
  }
  const course = courses.find((c) => c.id === enrollment.refId)
  return course ? modulesForCourse(course) : []
}

export function levelForCourse(level: Level): SkillLevel {
  return level
}