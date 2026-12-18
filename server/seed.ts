import { randomBytes } from 'node:crypto'
import { COURSES, CATEGORY_GROUPS, PROVIDERS } from '../src/data/courses.ts'
import { OPPORTUNITIES } from '../src/data/jobs.ts'
import { ASSESSMENTS } from '../src/data/assessment.ts'
import { SKILL_PATHS } from '../src/data/paths.ts'
import { CAREERS } from '../src/data/careers.ts'
import { INDIA_STATES, stateOfDistrict } from '../src/data/locations.ts'
import { LANGUAGES, MESSAGES } from '../src/i18n/translations.ts'
import { hashPassword } from './auth.ts'
import { count, db, rows, run } from './db.ts'
import { ENTREPRENEURSHIP_RESOURCES } from './resources.ts'
import { LOCAL_SKILLS } from '../src/data/localSkills.ts'
import { LEARNING_RESOURCES } from '../src/data/learningResources.ts'

const id = (prefix: string) => `${prefix}-${randomBytes(6).toString('hex')}`
const stamp = () => Date.now()

function seedReferenceData() {
  if (count('roles') === 0) {
    run('INSERT INTO roles (id, name) VALUES (1, ?)', 'learner')
    run('INSERT INTO roles (id, name) VALUES (2, ?)', 'admin')
  }

  if (count('languages') === 0) {
    LANGUAGES.forEach((language) => {
      run(
        'INSERT INTO languages (code, name, native_name, is_default) VALUES (?, ?, ?, ?)',
        language.code,
        language.name,
        language.nativeName,
        language.code === 'en' ? 1 : 0,
      )
      const catalogue = MESSAGES[language.code]
      Object.entries(catalogue).forEach(([key, value]) => {
        run(
          'INSERT INTO translations (language, namespace, key, value) VALUES (?, ?, ?, ?)',
          language.code,
          'ui',
          key,
          value,
        )
      })
    })
  }

  if (count('states') === 0) {
    const insertState = db.prepare('INSERT INTO states (name, type) VALUES (?, ?)')
    const insertDistrict = db.prepare('INSERT INTO districts (state_id, name) VALUES (?, ?)')
    const insertCity = db.prepare('INSERT INTO cities (district_id, name) VALUES (?, ?)')
    db.transaction(() => {
      INDIA_STATES.forEach((state) => {
        const stateRow = insertState.run(state.name, state.type)
        const stateId = Number(stateRow.lastInsertRowid)
        state.districts.forEach((district) => {
          const districtRow = insertDistrict.run(stateId, district.name)
          const districtId = Number(districtRow.lastInsertRowid)
          const seen = new Set<string>()
          district.cities.forEach((city) => {
            if (seen.has(city)) return
            seen.add(city)
            insertCity.run(districtId, city)
          })
        })
      })
    })()
  }

  CATEGORY_GROUPS.forEach((group) => {
    group.categories.forEach((name) => {
      run('INSERT OR IGNORE INTO categories (name, grp, blurb) VALUES (?, ?, ?)', name, group.name, group.blurb)
    })
  })

  PROVIDERS.forEach((name) => {
    run('INSERT OR IGNORE INTO providers (name) VALUES (?)', name)
  })

  // Insert only missing rows, so new dataset entries appear on an existing
  // database without resetting admin edits or learner data.
  {
    const insert = db.prepare(
      `INSERT OR IGNORE INTO courses
        (id, title, category, provider, state, district, city, mode, fee, weeks, level, eligibility, certificate, published, source, updated_at, payload)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    db.transaction(() => {
      COURSES.forEach((course) => {
        insert.run(
          course.id,
          course.title,
          course.category,
          course.provider,
          course.state ?? stateOfDistrict(course.district) ?? null,
          course.district,
          course.area,
          course.mode,
          course.fee,
          course.weeks,
          course.level,
          course.eligibility,
          course.certificate ? 1 : 0,
          course.published ? 1 : 0,
          'CONNECT labelled demo dataset',
          stamp(),
          JSON.stringify(course),
        )
      })
    })()
  }

  if (count('learning_paths') === 0) {
    const insertPath = db.prepare('INSERT INTO learning_paths (id, name, category, blurb) VALUES (?, ?, ?, ?)')
    const insertModule = db.prepare(
      'INSERT INTO path_modules (path_id, position, title, level, summary) VALUES (?, ?, ?, ?, ?)',
    )
    const insertLesson = db.prepare(
      'INSERT INTO path_lessons (module_id, position, title, kind, minutes) VALUES (?, ?, ?, ?, ?)',
    )
    db.transaction(() => {
      SKILL_PATHS.forEach((path) => {
        insertPath.run(path.id, path.name, path.category, path.blurb)
        path.modules.forEach((module, position) => {
          const moduleRow = insertModule.run(path.id, position, module.title, module.level, module.summary)
          const moduleId = Number(moduleRow.lastInsertRowid)
          module.lessons.forEach((lesson, lessonPosition) => {
            insertLesson.run(moduleId, lessonPosition, lesson.title, lesson.kind, lesson.minutes)
          })
        })
      })
    })()
  }

  if (count('assessments') === 0) {
    const insertAssessment = db.prepare(
      'INSERT INTO assessments (id, name, category, blurb, minutes, outcomes) VALUES (?, ?, ?, ?, ?, ?)',
    )
    const insertQuestion = db.prepare(
      'INSERT INTO assessment_questions (assessment_id, position, prompt, options, answer, note, area) VALUES (?, ?, ?, ?, ?, ?, ?)',
    )
    db.transaction(() => {
      ASSESSMENTS.forEach((assessment) => {
        insertAssessment.run(
          assessment.id,
          assessment.name,
          assessment.category,
          assessment.blurb,
          assessment.minutes,
          assessment.outcomes,
        )
        assessment.questions.forEach((question, position) => {
          insertQuestion.run(
            assessment.id,
            position,
            question.prompt,
            JSON.stringify(question.options),
            question.answer,
            question.note,
            question.area,
          )
        })
      })
    })()
  }

  {
    const insertOrg = db.prepare('INSERT OR IGNORE INTO organizations (id, name) VALUES (?, ?)')
    const insertJob = db.prepare(
      `INSERT OR IGNORE INTO jobs
        (id, kind, title, org, category, state, district, city, work_mode, employment, salary_min,
         qualification, experience, deadline, published, source, updated_at, payload)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    db.transaction(() => {
      OPPORTUNITIES.forEach((job) => {
        insertOrg.run(`org-${job.org.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`, job.org)
        insertJob.run(
          job.id,
          job.kind,
          job.title,
          job.org,
          job.category,
          stateOfDistrict(job.district) ?? null,
          job.district,
          job.area,
          job.workMode,
          job.employment,
          job.salaryMin,
          job.qualification,
          job.experience,
          job.deadline,
          job.published ? 1 : 0,
          'CONNECT labelled demo dataset',
          stamp(),
          JSON.stringify(job),
        )
      })
    })()
  }

  // Insert or refresh every career page so new entries appear on an existing
  // database without resetting learner data.
  CAREERS.forEach((career) => {
    run(
      `INSERT INTO careers (id, title, category, updated_at, payload) VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET title = excluded.title, category = excluded.category, payload = excluded.payload, updated_at = excluded.updated_at`,
      career.id,
      career.title,
      career.category,
      stamp(),
      JSON.stringify(career),
    )
  })

  // Two clearly labelled demo study rooms, so the room list and join flow can
  // be tried straight away. Real rooms are created by users.
  if (count('study_rooms') === 0) {
    const now = Date.now()
    const demoRooms = [
      {
        id: 'room-demo-english',
        title: 'Spoken English Practice Circle (demo room)',
        subject: 'Spoken English',
        description:
          'A demo study room for daily spoken English practice. Introduce yourself, post a question and practise with other learners.',
        level: 'Beginner',
        mode: 'Online',
        schedule: 'Daily, 7:00 pm (demo schedule)',
        hostId: 'u-arya',
        hostName: 'Arya Menon',
        hostRole: 'Study group',
        members: ['u-arya', 'u-rahul'],
        posts: [
          {
            authorId: 'u-arya',
            authorName: 'Arya Menon',
            kind: 'Note',
            body: 'Welcome! Today, write two sentences about your work or study goal and one question you want to ask in English.',
          },
          {
            authorId: 'u-rahul',
            authorName: 'Rahul Das',
            kind: 'Message',
            body: 'I am Rahul. I want to speak clearly in job interviews. Can we practise introducing ourselves?',
          },
        ],
      },
      {
        id: 'room-demo-python',
        title: 'Python and Data Basics Class (demo room)',
        subject: 'Python',
        description:
          'A demo teaching room. The host posts short lessons and notes; learners join, ask questions and share practice links.',
        level: 'Beginner',
        mode: 'Online',
        schedule: 'Saturdays, 11:00 am (demo schedule)',
        hostId: 'u-admin',
        hostName: 'Meera Nair',
        hostRole: 'Teacher',
        members: ['u-admin'],
        posts: [
          {
            authorId: 'u-admin',
            authorName: 'Meera Nair',
            kind: 'Note',
            body: 'Lesson 1: variables, input() and print(). Post your first small program in this room and ask any doubt below.',
          },
        ],
      },
    ]
    demoRooms.forEach((room) => {
      run(
        `INSERT OR IGNORE INTO study_rooms (id, title, subject, description, level, mode, schedule, meet_url, host_id, host_name, host_role, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, NULL, ?, ?, ?, ?)`,
        room.id,
        room.title,
        room.subject,
        room.description,
        room.level,
        room.mode,
        room.schedule,
        room.hostId,
        room.hostName,
        room.hostRole,
        now,
      )
      room.members.forEach((memberId, index) => {
        const member = DEMO_USERS.find((item) => item.id === memberId)
        if (!member) return
        run(
          'INSERT OR IGNORE INTO study_room_members (room_id, member_key, name, role, joined_at) VALUES (?, ?, ?, ?, ?)',
          room.id,
          member.id,
          member.name,
          member.id === room.hostId ? 'Host' : 'Learner',
          now + index,
        )
      })
      room.posts.forEach((post, index) => {
        run(
          'INSERT OR IGNORE INTO study_room_posts (id, room_id, author_key, author_name, kind, body, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
          `post-${room.id}-${index + 1}`,
          room.id,
          post.authorId,
          post.authorName,
          post.kind,
          post.body,
          now + index + 1,
        )
      })
    })
  }

  {
    LOCAL_SKILLS.forEach((skill) => {
      run(
        `INSERT OR REPLACE INTO local_skills
          (id, name, category, region, states, description, importance, applications, materials, tools, duration, level, related_category, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        skill.id,
        skill.name,
        skill.category,
        skill.region,
        JSON.stringify(skill.states ?? []),
        skill.description,
        skill.importance,
        JSON.stringify(skill.applications),
        JSON.stringify(skill.materials),
        JSON.stringify(skill.tools),
        skill.duration,
        skill.level,
        skill.relatedCategory,
        stamp(),
      )
    })
  }

  {
    const insert = db.prepare(
      `INSERT OR IGNORE INTO learning_resources
        (id, title, description, category, topic, url, source, kind, level, updated_at, published)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
    )
    db.transaction(() => {
      LEARNING_RESOURCES.forEach((item) => {
        insert.run(
          item.id,
          item.title,
          item.description,
          item.category,
          item.topic,
          item.url,
          item.source,
          item.kind,
          item.level,
          Date.parse(item.updated) || stamp(),
        )
      })
    })()
  }

  if (count('entrepreneurship_resources') === 0) {
    ENTREPRENEURSHIP_RESOURCES.forEach((resource) => {
      run(
        `INSERT INTO entrepreneurship_resources (id, title, category, summary, eligibility, reference, kind)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        resource.id,
        resource.title,
        resource.category,
        resource.summary,
        resource.eligibility,
        resource.reference,
        resource.kind,
      )
    })
  }
}

type DemoUser = {
  id: string
  name: string
  email: string
  password: string
  phone: string
  state: string | null
  district: string | null
  city: string | null
  village: string | null
  education: string
  role: 'learner' | 'admin'
  skills: string[]
  interests: string[]
  daysAgo: number
}

const DEMO_USERS: DemoUser[] = [
  {
    id: 'u-arya',
    name: 'Arya Menon',
    email: 'arya@connect.app',
    password: 'connect123',
    phone: '+91 98470 11223',
    state: 'Kerala',
    district: 'Ernakulam',
    city: 'Kochi',
    village: 'Riverside East',
    education: '12th pass',
    role: 'learner',
    skills: ['Basic computer use', 'Spoken English'],
    interests: ['Web Development', 'Tailoring and Stitching', 'Digital Marketing'],
    daysAgo: 46,
  },
  {
    id: 'u-rahul',
    name: 'Rahul Das',
    email: 'rahul@connect.app',
    password: 'connect123',
    phone: '+91 98470 44551',
    state: 'West Bengal',
    district: 'Kolkata',
    city: 'Kolkata',
    village: 'Meridian',
    education: '10th pass',
    role: 'learner',
    skills: ['Patient handling basics'],
    interests: ['Healthcare Assistance', 'Communication'],
    daysAgo: 21,
  },
  {
    id: 'u-priya',
    name: 'Priya Thomas',
    email: 'priya@connect.app',
    password: 'connect123',
    phone: '+91 98470 77882',
    state: 'Karnataka',
    district: 'Mandya',
    city: 'Mandya',
    village: 'Hillcrest Village',
    education: 'No formal qualification',
    role: 'learner',
    skills: ['Farming', 'Seed selection'],
    interests: ['Agriculture and Organic Farming', 'Dairy Farming'],
    daysAgo: 12,
  },
  {
    id: 'u-admin',
    name: 'Meera Nair',
    email: 'admin@connect.app',
    password: 'admin123',
    phone: '+91 98470 90011',
    state: 'Kerala',
    district: 'Thiruvananthapuram',
    city: 'Thiruvananthapuram',
    village: 'Civic Quarter',
    education: 'Graduate',
    role: 'admin',
    skills: ['Programme management'],
    interests: ['Skill development'],
    daysAgo: 320,
  },
]

function lessonKeysForPath(skillId: string): string[] {
  const path = SKILL_PATHS.find((item) => item.id === skillId)
  if (!path) return []
  return path.modules.flatMap((module, mi) => module.lessons.map((_, li) => `m${mi}l${li}`))
}

function insertEnrollment(
  userId: string,
  refType: 'course' | 'path',
  refId: string,
  level: string | null,
  startedAt: number,
  completed: string[],
) {
  const enrollmentId = id('enr')
  run(
    'INSERT INTO enrollments (id, user_id, ref_type, ref_id, level, started_at) VALUES (?, ?, ?, ?, ?, ?)',
    enrollmentId,
    userId,
    refType,
    refId,
    level,
    startedAt,
  )
  completed.forEach((key) => {
    const match = /^m(\d+)l(\d+)$/.exec(key)
    if (!match) return
    run(
      'INSERT INTO lesson_progress (enrollment_id, module_index, lesson_index, completed_at) VALUES (?, ?, ?, ?)',
      enrollmentId,
      Number(match[1]),
      Number(match[2]),
      startedAt + 86_400_000,
    )
  })
}

async function seedUsers() {
  if (count('users') > 0) return
  const day = 86_400_000

  for (const user of DEMO_USERS) {
    const hash = await hashPassword(user.password)
    run(
      `INSERT INTO users (id, name, email, password_hash, phone, country, state, district, city, village, education, language, role_id, created_at)
       VALUES (?, ?, ?, ?, ?, 'India', ?, ?, ?, ?, ?, 'en', ?, ?)`,
      user.id,
      user.name,
      user.email,
      hash,
      user.phone,
      user.state,
      user.district,
      user.city,
      user.village,
      user.education,
      user.role === 'admin' ? 2 : 1,
      Date.now() - user.daysAgo * day,
    )
    user.skills.forEach((skill) => run('INSERT INTO user_skills (user_id, skill) VALUES (?, ?)', user.id, skill))
    user.interests.forEach((interest) =>
      run('INSERT INTO user_interests (user_id, interest) VALUES (?, ?)', user.id, interest),
    )
  }

  insertEnrollment('u-arya', 'course', 'web-development', null, Date.now() - 26 * day, [
    'm0l0',
    'm0l1',
    'm1l0',
    'm1l1',
  ])
  insertEnrollment('u-arya', 'path', 'tailoring', 'Intermediate', Date.now() - 14 * day, [
    'm0l0',
    'm0l1',
    'm1l0',
  ])
  insertEnrollment('u-rahul', 'course', 'healthcare-assistance', null, Date.now() - 11 * day, ['m0l0', 'm0l1'])
  insertEnrollment('u-priya', 'path', 'agriculture', 'Beginner', Date.now() - 40 * day, lessonKeysForPath('agriculture'))
  insertEnrollment('u-priya', 'course', 'organic-farming', null, Date.now() - 30 * day, ['m0l0', 'm0l1', 'm1l0'])

  run(
    'INSERT INTO saved_courses (user_id, course_id, saved_at) VALUES (?, ?, ?)',
    'u-arya',
    'graphic-design',
    Date.now() - 5 * day,
  )
  run(
    'INSERT INTO saved_courses (user_id, course_id, saved_at) VALUES (?, ?, ?)',
    'u-arya',
    'data-analytics',
    Date.now() - 4 * day,
  )
  run(
    'INSERT INTO saved_opportunities (user_id, opportunity_id, saved_at) VALUES (?, ?, ?)',
    'u-arya',
    'data-analyst-trainee',
    Date.now() - 3 * day,
  )
  run(
    'INSERT INTO saved_courses (user_id, course_id, saved_at) VALUES (?, ?, ?)',
    'u-rahul',
    'communication',
    Date.now() - 6 * day,
  )
  run(
    'INSERT INTO saved_opportunities (user_id, opportunity_id, saved_at) VALUES (?, ?, ?)',
    'u-rahul',
    'healthcare-assistant',
    Date.now() - 6 * day,
  )
  run(
    'INSERT INTO saved_courses (user_id, course_id, saved_at) VALUES (?, ?, ?)',
    'u-priya',
    'dairy-farming',
    Date.now() - 9 * day,
  )

  ;['web-development', 'tailoring', 'graphic-design', 'organic-farming'].forEach((courseId, index) => {
    run(
      'INSERT INTO viewed_courses (user_id, course_id, viewed_at) VALUES (?, ?, ?)',
      'u-arya',
      courseId,
      Date.now() - (index + 1) * day,
    )
  })

  run(
    `INSERT INTO assessment_results (id, user_id, assessment_id, score, total, pct, level, strengths, improvements, taken_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    id('res'),
    'u-arya',
    'web-development',
    4,
    6,
    67,
    'Intermediate',
    JSON.stringify(['HTML', 'CSS layout']),
    JSON.stringify(['Deployment', 'Accessibility']),
    Date.now() - 25 * day,
  )
  run(
    `INSERT INTO assessment_results (id, user_id, assessment_id, score, total, pct, level, strengths, improvements, taken_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    id('res'),
    'u-priya',
    'agriculture',
    6,
    6,
    100,
    'Advanced',
    JSON.stringify(['Soil health', 'Composting', 'Crop planning', 'Pest management', 'Records']),
    JSON.stringify([]),
    Date.now() - 41 * day,
  )

  run(
    `INSERT INTO applications (id, user_id, opportunity_id, note, status, applied_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    'app-seed-1',
    'u-arya',
    'digital-marketing-intern',
    'Applied with three sample posts. Demo application for the presentation.',
    'Under Review',
    Date.now() - 5 * day,
  )
  run(
    `INSERT INTO applications (id, user_id, opportunity_id, note, status, applied_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    'app-seed-2',
    'u-priya',
    'agriculture-field-intern',
    'Demo application — accepted for the three-month field internship.',
    'Selected',
    Date.now() - 8 * day,
  )
}

const OLD_FICTIONAL_DISTRICTS = [
  'Northfield',
  'Southbank',
  'Eastport',
  'Riverside',
  'Hillcrest',
  'Old Town',
]

/**
 * Older builds seeded demo rows with invented districts. Clear those fields
 * in place and flag the payload, so no fictional place is shown. Learner data
 * and admin edits are kept.
 */
function sanitizeDemoLocations() {
  // Automated API checks must never appear in a learner-facing catalogue.
  run("DELETE FROM courses WHERE title LIKE 'API check%' OR provider IN ('API check provider', 'Import check')")
  const marks = OLD_FICTIONAL_DISTRICTS.map(() => '?').join(', ')
  const tables: { table: 'courses' | 'jobs'; areaColumn: 'city' }[] = [
    { table: 'courses', areaColumn: 'city' },
    { table: 'jobs', areaColumn: 'city' },
  ]
  tables.forEach(({ table, areaColumn }) => {
    const list = rows<{ id: string; payload: string }>(
      `SELECT id, payload FROM ${table} WHERE district IN (${marks})`,
      ...OLD_FICTIONAL_DISTRICTS,
    )
    list.forEach((item) => {
      let payload: Record<string, unknown> = {}
      try {
        payload = JSON.parse(item.payload) as Record<string, unknown>
      } catch {
        payload = {}
      }
      payload.district = ''
      payload.area = ''
      payload.state = undefined
      payload.locationConfirmed = false
      run(
        `UPDATE ${table} SET district = '', ${areaColumn} = '', state = NULL, payload = ? WHERE id = ?`,
        JSON.stringify(payload),
        item.id,
      )
    })
  })
}

/**
 * Older databases seeded the original demo courses with blank locations. Now
 * that those courses point to real districts, fill in any row that is still
 * blank. Admin edits and learner data are kept.
 */
function syncLegacyCourseLocations() {
  const find = db.prepare('SELECT payload FROM courses WHERE id = ?')
  const update = db.prepare('UPDATE courses SET state = ?, district = ?, city = ?, payload = ? WHERE id = ?')
  db.transaction(() => {
    COURSES.forEach((course) => {
      if (!course.district && course.mode !== 'Online') return
      const existing = find.get(course.id) as { payload: string } | undefined
      if (!existing) return
      let payload: Record<string, unknown>
      try {
        payload = JSON.parse(existing.payload) as Record<string, unknown>
      } catch {
        return
      }
      if (payload.district) return
      if (!course.district && payload.locationConfirmed !== false) return
      const state = course.state ?? stateOfDistrict(course.district) ?? null
      update.run(
        state,
        course.district || '',
        course.area,
        JSON.stringify({
          ...payload,
          state: state ?? undefined,
          district: course.district,
          area: course.area,
          locationConfirmed: true,
        }),
        course.id,
      )
    })
  })()
}

/**
 * Existing databases may hold rows seeded before later fields were added
 * (language, verification, application link, availability and so on). Add
 * only the missing fields so admin edits, expiry state, link-check results and
 * hidden duplicate flags are preserved.
 */
function syncBundledListingFields() {
  const today = new Date().toISOString().slice(0, 10)
  const defaultExpiry = Date.parse('2027-03-31T23:59:59+05:30')

  const findCourse = db.prepare('SELECT payload FROM courses WHERE id = ?')
  const updateCourse = db.prepare('UPDATE courses SET payload = ?, updated_at = ? WHERE id = ?')
  db.transaction(() => {
    COURSES.forEach((course) => {
      const existing = findCourse.get(course.id) as { payload: string } | undefined
      if (!existing) return
      let payload: Record<string, unknown>
      try {
        payload = JSON.parse(existing.payload) as Record<string, unknown>
      } catch {
        return
      }
      let changed = false
      const fill = (key: string, value: unknown) => {
        if ((payload[key] === undefined || payload[key] === null || payload[key] === '') && value !== undefined) {
          payload[key] = value
          changed = true
        }
      }
      const official = course.verification === 'official-link'
      fill('language', course.language ?? 'English')
      fill('registrationUrl', course.registrationUrl ?? `#/courses/${course.id}`)
      fill('applicationStatus', course.applicationStatus ?? 'Open - contact provider')
      fill('lastVerified', course.lastVerified ?? today)
      fill('verification', course.verification ?? 'demo')
      fill('demo', course.demo ?? !official)
      if (changed) updateCourse.run(JSON.stringify(payload), stamp(), course.id)
    })
  })()

  const findJob = db.prepare('SELECT payload FROM jobs WHERE id = ?')
  const updateJob = db.prepare('UPDATE jobs SET source = COALESCE(NULLIF(source, \'\'), ?), payload = ?, updated_at = ? WHERE id = ?')
  db.transaction(() => {
    OPPORTUNITIES.forEach((job) => {
      const existing = findJob.get(job.id) as { payload: string } | undefined
      if (!existing) return
      let payload: Record<string, unknown>
      try {
        payload = JSON.parse(existing.payload) as Record<string, unknown>
      } catch {
        return
      }
      let changed = false
      const fill = (key: string, value: unknown) => {
        if ((payload[key] === undefined || payload[key] === null || payload[key] === '') && value !== undefined) {
          payload[key] = value
          changed = true
        }
      }
      const verification = job.verification ?? (job.portalId ? 'portal' : 'demo')
      fill('source', job.source)
      fill('applicationUrl', job.applicationUrl ?? job.sourceUrl ?? `#/jobs/${job.id}`)
      fill('availability', job.availability ?? 'Open')
      fill('lastVerified', job.lastVerified ?? today)
      fill('verification', verification)
      fill('demo', job.demo ?? verification === 'demo')
      fill('expiresAt', job.expiresAt ?? defaultExpiry)
      fill('duration', job.duration)
      if (changed) updateJob.run(job.source ?? 'CONNECT labelled demo dataset', JSON.stringify(payload), stamp(), job.id)
    })
  })()
}

export async function seedDatabase() {
  sanitizeDemoLocations()
  seedReferenceData()
  syncLegacyCourseLocations()
  syncBundledListingFields()
  await seedUsers()
}
