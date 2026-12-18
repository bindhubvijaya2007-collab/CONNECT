/**
 * Exports the CONNECT course catalogue and India location hierarchy to a
 * snapshot that the Python evaluation pipeline uses. Run this before
 * scripts/evaluation/run_evaluation.py, or use `bun run evaluation`.
 */
import { writeFileSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { CATEGORY_GROUPS, COURSES } from '../../src/data/courses'
import { INDIA_STATES } from '../../src/data/locations'

const output = resolve(import.meta.dir, 'catalog_snapshot.json')

const snapshot = {
  country: 'India',
  courses: COURSES.map((course) => ({
    id: course.id,
    title: course.title,
    category: course.category,
    provider: course.provider,
    state: course.state ?? '',
    district: course.district,
    area: course.area,
    mode: course.mode,
    fee: course.fee,
    weeks: course.weeks,
    hoursPerWeek: course.hoursPerWeek,
    level: course.level,
    eligibility: course.eligibility,
    certificate: course.certificate,
    skills: course.skills,
  })),
  categoryGroups: CATEGORY_GROUPS.map((group) => ({
    name: group.name,
    categories: group.categories,
  })),
  states: INDIA_STATES.map((state) => ({
    name: state.name,
    type: state.type,
    districts: state.districts.map((district) => ({
      name: district.name,
      cities: district.cities,
    })),
  })),
}

mkdirSync(dirname(output), { recursive: true })
writeFileSync(output, JSON.stringify(snapshot, null, 2) + '\n', 'utf8')

console.log(
  `Exported ${snapshot.courses.length} courses and ${snapshot.states.length} states/UTs (${snapshot.states.reduce((n, state) => n + state.districts.length, 0)} districts) to ${output}`,
)
