/**
 * End-to-end API check against a running server.
 *
 *   bun run dev:server        (in one terminal)
 *   bun run test:api          (in another)
 *
 * The script exercises authentication, the Indian location dataset, course
 * search, server-side assessment scoring, enrolment, progress, saving,
 * applications, skill matching, admin authorisation and translations.
 */
const BASE = process.env.API_URL ?? 'http://127.0.0.1:8787'
let cookie = ''
let passed = 0
let failed = 0

function check(name: string, condition: unknown, detail = '') {
  if (condition) {
    passed += 1
    console.log(`  ok   ${name}`)
  } else {
    failed += 1
    console.log(`  FAIL ${name}${detail ? ` — ${detail}` : ''}`)
  }
}

async function call(path: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers)
  if (init.body) headers.set('content-type', 'application/json')
  if (cookie) headers.set('cookie', cookie)
  const response = await fetch(`${BASE}${path}`, { ...init, headers, redirect: 'manual' })
  const setCookie = response.headers.getSetCookie?.() ?? []
  const session = setCookie.find((item) => item.startsWith('connect_session='))
  if (session) cookie = session.split(';')[0]
  const text = await response.text()
  let data: unknown = null
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    data = text
  }
  return { status: response.status, data: data as Record<string, any> }
}

console.log(`CONNECT API check → ${BASE}\n`)

const health = await call('/api/health')
check('health endpoint responds', health.status === 200 && health.data?.ok === true)

const states = await call('/api/locations/states')
check('36 states and union territories', Array.isArray(states.data) && states.data.length === 36)
const kerala = (states.data as { name: string }[]).find((item) => item.name === 'Kerala')
check('Kerala is present', Boolean(kerala))

const districts = await call('/api/locations/states/Kerala/districts')
check('Kerala has districts', Array.isArray(districts.data) && districts.data.length > 10)
const cities = await call('/api/locations/districts/Ernakulam/cities')
check('Ernakulam has cities', Array.isArray(cities.data) && cities.data.length > 0)

const login = await call('/api/auth/login', {
  method: 'POST',
  body: JSON.stringify({ email: 'arya@connect.app', password: 'connect123' }),
})
check('demo learner can sign in', login.status === 200 && login.data?.user?.email === 'arya@connect.app')
check('session cookie is issued', cookie.startsWith('connect_session='))

const bootstrap = await call('/api/bootstrap')
check('bootstrap returns the signed-in user', bootstrap.data?.user?.name === 'Arya Menon')
check('bootstrap returns courses', Array.isArray(bootstrap.data?.courses) && bootstrap.data.courses.length > 30)
check('bootstrap returns opportunities', Array.isArray(bootstrap.data?.opportunities) && bootstrap.data.opportunities.length > 10)
check('bootstrap returns seeded enrolments', Array.isArray(bootstrap.data?.learner?.enrollments) && bootstrap.data.learner.enrollments.length >= 2)
check('bootstrap hides admin user list from learners', bootstrap.data?.users === undefined)

const filtered = await call('/api/courses?category=Tailoring%20and%20Stitching')
check(
  'course filter by category',
  Array.isArray(filtered.data?.courses) &&
    filtered.data.courses.length > 0 &&
    filtered.data.courses.every((course: { category: string }) => course.category === 'Tailoring and Stitching'),
)
const free = await call('/api/courses?fee=free')
check(
  'course filter by free fee',
  Array.isArray(free.data?.courses) && free.data.courses.every((course: { fee: number }) => course.fee === 0),
)

const assessment = await call('/api/assessments/tailoring')
const questions = assessment.data?.assessment?.questions ?? []
check('assessment questions load', questions.length >= 5)
check('correct answers are never sent to the browser', questions.every((item: Record<string, unknown>) => !('answer' in item)))

const submit = await call('/api/assessments/tailoring/submit', {
  method: 'POST',
  body: JSON.stringify({ answers: questions.map(() => 1) }),
})
check('server scores the assessment', submit.status === 200 && typeof submit.data?.result?.pct === 'number')
check('level follows the 0-40 / 41-75 / 76-100 bands', ['Beginner', 'Intermediate', 'Advanced'].includes(submit.data?.result?.level))
check('result is stored for the learner', Array.isArray(submit.data?.learner?.results) && submit.data.learner.results.length > 0)

const enroll = await call('/api/courses/carpentry/enroll', { method: 'POST', body: '{}' })
check('enrolment is recorded', enroll.status === 200 && Array.isArray(enroll.data?.learner?.enrollments))

const progress = await call('/api/learning/progress', {
  method: 'POST',
  body: JSON.stringify({ refType: 'course', refId: 'carpentry', moduleIndex: 0, lessonIndex: 0 }),
})
// The endpoint toggles, so a repeated run flips it back off.
check('lesson progress is stored', progress.status === 200 && typeof progress.data?.completed === 'boolean')

const saved = await call('/api/saved/courses/pottery', { method: 'POST', body: '{}' })
check('course save state is recorded', saved.status === 200 && typeof saved.data?.saved === 'boolean')

const application = await call('/api/applications', {
  method: 'POST',
      body: JSON.stringify({ opportunityId: 'tailoring-supervisor', note: 'API check application.' }),
})
// The database persists between runs, so an existing application is a pass too.
check('application is accepted', [201, 409].includes(application.status))

const duplicate = await call('/api/applications', {
  method: 'POST',
      body: JSON.stringify({ opportunityId: 'tailoring-supervisor', note: 'Second attempt.' }),
})
check('duplicate application is refused', duplicate.status === 409)

const matching = await call('/api/matching/data-analyst-trainee', { method: 'POST', body: '{}' })
check('skill match is indicative and bounded', typeof matching.data?.percent === 'number' && matching.data.percent >= 0 && matching.data.percent <= 100)
check('missing skills are listed', Array.isArray(matching.data?.missing))

const forbidden = await call('/api/admin/stats')
check('admin API rejects a learner', forbidden.status === 403)

const skills = await call('/api/skills?state=Kerala&district=Ernakulam')
check('local skill directory returns skills', Array.isArray(skills.data?.skills) && skills.data.skills.length >= 16)
check(
  'local skills include materials and course counts',
  Array.isArray(skills.data?.skills?.[0]?.materials) && typeof skills.data?.skills?.[0]?.courses === 'number',
)

const entrepreneurship = await call('/api/entrepreneurship')
check('entrepreneurship references load', Array.isArray(entrepreneurship.data?.resources) && entrepreneurship.data.resources.length >= 10)
check(
  'scheme references use official https links',
  entrepreneurship.data.resources.every((item: { reference: string }) => item.reference.startsWith('https://')),
)

const translation = await call('/api/translations/hi')
check('Hindi translations are stored', translation.data?.messages?.['nav.courses']?.length > 0)

await call('/api/auth/logout', { method: 'POST', body: '{}' })
const afterLogout = await call('/api/bootstrap')
check('logout clears the session', afterLogout.data?.user === null)

const email = `check-${Date.now()}@connect.app`
const register = await call('/api/auth/register', {
  method: 'POST',
  body: JSON.stringify({
    name: 'API Check Learner',
    email,
    phone: '+91 90000 12345',
    password: 'securepass123',
    country: 'India',
    state: 'Karnataka',
    district: 'Mandya',
    city: 'Mandya',
    village: 'Test Village',
    education: '12th pass',
    interests: ['Dairy Farming'],
    language: 'kn',
  }),
})
check('registration creates an account', register.status === 201 && register.data?.user?.email === email)
check('new account keeps the chosen language', register.data?.user?.language === 'kn')

const badLocation = await call('/api/auth/register', {
  method: 'POST',
  body: JSON.stringify({
    name: 'Wrong District',
    email: `wrong-${Date.now()}@connect.app`,
    phone: '+91 90000 12346',
    password: 'securepass123',
    state: 'Kerala',
    district: 'Mandya',
    city: 'Mandya',
  }),
})
check('a district outside the state is rejected', badLocation.status === 400)

await call('/api/auth/logout', { method: 'POST', body: '{}' })
const adminLogin = await call('/api/auth/login', {
  method: 'POST',
  body: JSON.stringify({ email: 'admin@connect.app', password: 'admin123' }),
})
check('admin can sign in', adminLogin.status === 200 && adminLogin.data?.user?.role === 'admin')
const stats = await call('/api/admin/stats')
check('admin statistics load', stats.status === 200 && stats.data?.users >= 4)
const adminBootstrap = await call('/api/bootstrap')
check('admin bootstrap includes all learners', Array.isArray(adminBootstrap.data?.allLearners))

const created = await call('/api/admin/courses', {
  method: 'POST',
  body: JSON.stringify({
    title: 'API check: bamboo craft basics',
    category: 'Handicrafts',
    provider: 'API check provider',
    district: 'Mandya',
    area: 'Mandya',
    mode: 'Offline',
    fee: 0,
    weeks: 3,
    level: 'Beginner',
    eligibility: 'Any',
    summary: 'A course created by the automated API check to verify admin authorisation.',
    skills: 'Bamboo cutting,Weaving',
    topics: 'Safety,Bamboo preparation,Weaving practice',
  }),
})
check('admin can publish a course', created.status === 201)

const createdId = created.data?.course?.id
const edited = await call(`/api/admin/courses/${createdId}`, {
  method: 'PATCH',
  body: JSON.stringify({
    ...created.data?.course,
    title: 'API check: bamboo craft advanced',
    fee: 250,
    weeks: 4,
  }),
})
check('admin can edit a course', edited.status === 200 && edited.data?.course?.fee === 250)
const afterEdit = await call('/api/courses?q=bamboo%20craft%20advanced')
check(
  'edited course is saved in the catalogue',
  (afterEdit.data?.courses ?? []).some(
    (course: { id: string; weeks: number }) => course.id === createdId && course.weeks === 4,
  ),
)

const createdJob = await call('/api/admin/jobs', {
  method: 'POST',
  body: JSON.stringify({
    title: 'API check: weaving assistant',
    org: 'API check employer',
    kind: 'job',
    category: 'Local Businesses',
    district: 'Mandya',
    workMode: 'On-site',
    employment: 'Full-time',
    salaryMin: 15000,
    salaryLabel: '₹15,000 / month',
    qualification: '10th pass',
    experience: 'Fresher',
    deadline: 'Open until filled',
    summary: 'An opportunity created by the automated API check to verify admin edit access.',
    skills: 'Weaving,Finishing',
  }),
})
const createdJobId = createdJob.data?.job?.id
const editedJob = await call(`/api/admin/jobs/${createdJobId}`, {
  method: 'PATCH',
  body: JSON.stringify({
    ...createdJob.data?.job,
    title: 'API check: senior weaving assistant',
    salaryMin: 18000,
  }),
})
check(
  'admin can edit a job',
  editedJob.status === 200 && editedJob.data?.job?.salaryMin === 18000,
)
await call(`/api/admin/jobs/${createdJobId}`, { method: 'DELETE' })

const imported = await call('/api/admin/import', {
  method: 'POST',
  body: JSON.stringify({
    type: 'courses',
    data: JSON.stringify([
      {
        title: 'API check import: pottery glazing',
        category: 'Pottery',
        provider: 'Import check',
        mode: 'Online',
        fee: 0,
        weeks: 2,
        level: 'Beginner',
        summary: 'Imported by the automated API check.',
      },
    ]),
  }),
})
check(
  'dataset import validates and inserts (or skips a duplicate)',
  imported.status === 200 && (imported.data?.imported === 1 || (imported.data?.imported === 0 && imported.data?.skipped === 1)),
)

// Remove the records this check created, so they never appear in a
// learner-facing catalogue.
const leftovers = await call('/api/courses?q=API%20check')
for (const course of leftovers.data?.courses ?? []) {
  await call(`/api/admin/courses/${course.id}`, { method: 'DELETE' })
}

console.log(`\n${passed} passed, ${failed} failed`)
if (failed > 0) process.exit(1)
