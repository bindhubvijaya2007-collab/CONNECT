import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  COURSES as SEED_COURSES,
  DISTRICTS,
  modulesForCourse,
  type Course,
  type Level,
  type Module,
} from '../data/courses'
import { OPPORTUNITIES as SEED_JOBS, type Opportunity } from '../data/jobs'
import { pathFor } from '../data/paths'
import type { AssessmentResult, SkillLevel } from '../data/assessment'
import { loadJSON, saveJSON } from './storage'
import { uid } from './uid'

export type Role = 'learner' | 'admin'

export type User = {
  id: string
  name: string
  email: string
  password: string
  phone: string
  country?: string
  state?: string
  location: string
  district: string
  education: string
  skills: string[]
  interests: string[]
  role: Role
  createdAt: number
}

export type Enrollment = {
  refId: string
  refType: 'course' | 'path'
  level?: SkillLevel
  startedAt: number
  completed: string[]
}

export const APPLICATION_STATUSES = [
  'Submitted',
  'Under Review',
  'Shortlisted',
  'Selected',
  'Rejected',
] as const

export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number]

export type Application = {
  id: string
  opportunityId: string
  appliedAt: number
  status: ApplicationStatus
  note: string
}

export type LearnerData = {
  enrollments: Enrollment[]
  results: AssessmentResult[]
  savedCourses: string[]
  savedJobs: string[]
  viewed: string[]
  applications: Application[]
}

type DB = {
  users: User[]
  learners: Record<string, LearnerData>
  customCourses: Course[]
  customJobs: Opportunity[]
  hiddenCourses: string[]
  hiddenJobs: string[]
}

const DB_KEY = 'connect.db.v2'
const SESSION_KEY = 'connect.session.v2'
const DAY = 86_400_000

const emptyLearner = (): LearnerData => ({
  enrollments: [],
  results: [],
  savedCourses: [],
  savedJobs: [],
  viewed: [],
  applications: [],
})

function allLessonKeys(modules: Module[]): string[] {
  return modules.flatMap((module, mi) => module.lessons.map((_, li) => `m${mi}l${li}`))
}

function seedDB(): DB {
  const now = Date.now()

  const arya: User = {
    id: 'u-arya',
    name: 'Arya Menon',
    email: 'arya@connect.app',
    password: 'connect123',
    phone: '+91 98470 11223',
    location: 'Riverside East',
    district: 'Riverside',
    education: '12th pass',
    skills: ['Basic computer use', 'Spoken English'],
    interests: ['Web Development', 'Tailoring and Stitching', 'Digital Marketing'],
    role: 'learner',
    createdAt: now - 46 * DAY,
  }

  const rahul: User = {
    id: 'u-rahul',
    name: 'Rahul Das',
    email: 'rahul@connect.app',
    password: 'connect123',
    phone: '+91 98470 44551',
    location: 'Meridian',
    district: 'Southbank',
    education: '10th pass',
    skills: ['Patient handling basics'],
    interests: ['Healthcare Assistance', 'Communication'],
    role: 'learner',
    createdAt: now - 21 * DAY,
  }

  const priya: User = {
    id: 'u-priya',
    name: 'Priya Thomas',
    email: 'priya@connect.app',
    password: 'connect123',
    phone: '+91 98470 77882',
    location: 'Hillcrest Village',
    district: 'Hillcrest',
    education: 'No formal qualification',
    skills: ['Farming', 'Seed selection'],
    interests: ['Agriculture and Organic Farming', 'Dairy Farming'],
    role: 'learner',
    createdAt: now - 12 * DAY,
  }

  const admin: User = {
    id: 'u-admin',
    name: 'Meera Nair',
    email: 'admin@connect.app',
    password: 'admin123',
    phone: '+91 98470 90011',
    location: 'Civic Quarter',
    district: 'Northfield',
    education: 'Graduate',
    skills: ['Programme management'],
    interests: ['Skill development'],
    role: 'admin',
    createdAt: now - 320 * DAY,
  }

  const agriPath = pathFor('agriculture', 'Beginner')
  const agriKeys = allLessonKeys(agriPath)

  return {
    users: [arya, rahul, priya, admin],
    learners: {
      [arya.id]: {
        enrollments: [
          {
            refId: 'web-development',
            refType: 'course',
            startedAt: now - 26 * DAY,
            completed: ['m0l0', 'm0l1', 'm1l0', 'm1l1'],
          },
          {
            refId: 'tailoring',
            refType: 'path',
            level: 'Intermediate',
            startedAt: now - 14 * DAY,
            completed: ['m0l0', 'm0l1', 'm1l0'],
          },
        ],
        results: [
          {
            skillId: 'web-development',
            score: 4,
            total: 6,
            pct: 67,
            level: 'Intermediate',
            strengths: ['HTML', 'CSS layout'],
            improvements: ['Deployment', 'Accessibility'],
            takenAt: now - 25 * DAY,
          },
        ],
        savedCourses: ['graphic-design', 'data-analytics'],
        savedJobs: ['data-analyst-trainee'],
        viewed: ['web-development', 'tailoring', 'graphic-design', 'organic-farming'],
        applications: [
          {
            id: 'app-seed-1',
            opportunityId: 'digital-marketing-intern',
            appliedAt: now - 5 * DAY,
            status: 'Under Review',
            note: 'Applied with three sample posts. Demo application for the presentation.',
          },
        ],
      },
      [rahul.id]: {
        enrollments: [
          {
            refId: 'healthcare-assistance',
            refType: 'course',
            startedAt: now - 11 * DAY,
            completed: ['m0l0', 'm0l1'],
          },
        ],
        results: [],
        savedCourses: ['communication'],
        savedJobs: ['healthcare-assistant'],
        viewed: ['healthcare-assistance'],
        applications: [],
      },
      [priya.id]: {
        enrollments: [
          {
            refId: 'agriculture',
            refType: 'path',
            level: 'Beginner',
            startedAt: now - 40 * DAY,
            completed: agriKeys,
          },
          {
            refId: 'organic-farming',
            refType: 'course',
            startedAt: now - 30 * DAY,
            completed: ['m0l0', 'm0l1', 'm1l0'],
          },
        ],
        results: [
          {
            skillId: 'agriculture',
            score: 6,
            total: 6,
            pct: 100,
            level: 'Advanced',
            strengths: ['Soil health', 'Composting', 'Crop planning', 'Pest management', 'Records'],
            improvements: [],
            takenAt: now - 41 * DAY,
          },
        ],
        savedCourses: ['dairy-farming', 'food-processing'],
        savedJobs: ['agriculture-field-intern'],
        viewed: ['organic-farming', 'dairy-farming'],
        applications: [
          {
            id: 'app-seed-2',
            opportunityId: 'agriculture-field-intern',
            appliedAt: now - 8 * DAY,
            status: 'Selected',
            note: 'Demo application — accepted for the three-month field internship.',
          },
        ],
      },
      [admin.id]: emptyLearner(),
    },
    customCourses: [],
    customJobs: [],
    hiddenCourses: [],
    hiddenJobs: [],
  }
}

function loadDB(): DB {
  const db = loadJSON<DB>(DB_KEY, seedDB())
  return {
    users: Array.isArray(db.users) && db.users.length > 0 ? db.users : seedDB().users,
    learners: db.learners && typeof db.learners === 'object' ? db.learners : {},
    customCourses: Array.isArray(db.customCourses) ? db.customCourses : [],
    customJobs: Array.isArray(db.customJobs) ? db.customJobs : [],
    hiddenCourses: Array.isArray(db.hiddenCourses) ? db.hiddenCourses : [],
    hiddenJobs: Array.isArray(db.hiddenJobs) ? db.hiddenJobs : [],
  }
}

export type Toast = { id: string; message: string; tone: 'default' | 'success' | 'error' }

export type NewCourse = {
  title: string
  category: string
  provider: string
  district: string
  area: string
  mode: Course['mode']
  fee: number
  weeks: number
  level: Level
  eligibility: string
  summary: string
  skills: string
  topics: string
}

export type NewJob = {
  title: string
  org: string
  kind: Opportunity['kind']
  category: string
  district: string
  workMode: Opportunity['workMode']
  employment: Opportunity['employment']
  salaryMin: number
  salaryLabel: string
  qualification: string
  experience: string
  deadline: string
  summary: string
  skills: string
}

type AppValue = {
  courses: Course[]
  catalogue: Course[]
  opportunities: Opportunity[]
  allOpportunities: Opportunity[]
  hiddenCourses: string[]
  hiddenJobs: string[]
  user: User | null
  users: User[]
  learner: LearnerData
  allLearners: { user: User; learner: LearnerData }[]
  toasts: Toast[]
  login: (email: string, password: string) => { ok: boolean; error?: string; user?: User }
  register: (input: {
    name: string
    email: string
    password: string
    phone: string
    country: string
    state: string
    location: string
    district: string
    education: string
    interests: string[]
  }) => { ok: boolean; error?: string }
  logout: () => void
  updateProfile: (input: Partial<Pick<User, 'name' | 'phone' | 'country' | 'state' | 'location' | 'district' | 'education' | 'skills' | 'interests'>>) => void
  enrollCourse: (courseId: string) => { ok: boolean; error?: string }
  startPath: (skillId: string, level: SkillLevel) => void
  enrollmentFor: (refId: string, refType?: Enrollment['refType']) => Enrollment | undefined
  modulesFor: (enrollment: Enrollment) => Module[]
  toggleLesson: (enrollment: Enrollment, moduleIndex: number, lessonIndex: number) => void
  isEnrolled: (courseId: string) => boolean
  toggleSavedCourse: (courseId: string) => void
  toggleSavedJob: (jobId: string) => void
  markViewed: (courseId: string) => void
  saveResult: (result: Omit<AssessmentResult, 'takenAt'>) => void
  applyToOpportunity: (jobId: string, note: string) => { ok: boolean; error?: string }
  setApplicationStatus: (applicationId: string, status: ApplicationStatus) => void
  adminSetApplicationStatus: (
    userId: string,
    applicationId: string,
    status: ApplicationStatus,
  ) => void
  addCourse: (input: NewCourse) => void
  toggleCoursePublished: (courseId: string) => void
  addJob: (input: NewJob) => void
  toggleJobPublished: (jobId: string) => void
  setUserRole: (userId: string, role: Role) => void
  notify: (message: string, tone?: Toast['tone']) => void
  dismissToast: (id: string) => void
}

const AppContext = createContext<AppValue | null>(null)

export function lessonKey(moduleIndex: number, lessonIndex: number): string {
  return `m${moduleIndex}l${lessonIndex}`
}

export function countLessons(modules: Module[]): number {
  return modules.reduce((sum, module) => sum + module.lessons.length, 0)
}

export function completedLessons(enrollment: Enrollment | undefined, modules: Module[]): number {
  if (!enrollment) return 0
  return modules.reduce(
    (sum, module, mi) =>
      sum + module.lessons.filter((_, li) => enrollment.completed.includes(lessonKey(mi, li))).length,
    0,
  )
}

export function progressOf(enrollment: Enrollment | undefined, modules: Module[]): number {
  const total = countLessons(modules)
  if (!enrollment || total === 0) return 0
  return Math.round((completedLessons(enrollment, modules) / total) * 100)
}

export function nextLesson(
  enrollment: Enrollment | undefined,
  modules: Module[],
): { moduleIndex: number; lessonIndex: number; title: string } | null {
  for (let mi = 0; mi < modules.length; mi += 1) {
    for (let li = 0; li < modules[mi].lessons.length; li += 1) {
      if (!enrollment?.completed.includes(lessonKey(mi, li))) {
        return { moduleIndex: mi, lessonIndex: li, title: modules[mi].lessons[li].title }
      }
    }
  }
  return null
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<DB>(loadDB)
  const [sessionId, setSessionId] = useState<string>(() => loadJSON<string>(SESSION_KEY, ''))
  const [toasts, setToasts] = useState<Toast[]>([])

  useEffect(() => {
    saveJSON(DB_KEY, db)
  }, [db])

  useEffect(() => {
    saveJSON(SESSION_KEY, sessionId)
  }, [sessionId])

  const user = useMemo(() => db.users.find((u) => u.id === sessionId) ?? null, [db.users, sessionId])

  const learner = useMemo(
    () => (user ? db.learners[user.id] ?? emptyLearner() : emptyLearner()),
    [db.learners, user],
  )

  const catalogue = useMemo(
    () => [...SEED_COURSES, ...db.customCourses],
    [db.customCourses],
  )

  const courses = useMemo(
    () => catalogue.filter((c) => !db.hiddenCourses.includes(c.id)),
    [catalogue, db.hiddenCourses],
  )

  const allOpportunities = useMemo(
    () => [...SEED_JOBS, ...db.customJobs],
    [db.customJobs],
  )

  const opportunities = useMemo(
    () => allOpportunities.filter((j) => !db.hiddenJobs.includes(j.id)),
    [allOpportunities, db.hiddenJobs],
  )

  const allLearners = useMemo(
    () => db.users.map((u) => ({ user: u, learner: db.learners[u.id] ?? emptyLearner() })),
    [db.users, db.learners],
  )

  const notify = useCallback<AppValue['notify']>((message, tone = 'default') => {
    setToasts((prev) => [...prev.slice(-2), { id: uid(), message, tone }])
  }, [])

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  useEffect(() => {
    if (toasts.length === 0) return
    const timers = toasts.map((t) =>
      window.setTimeout(() => setToasts((prev) => prev.filter((x) => x.id !== t.id)), 5200),
    )
    return () => timers.forEach(clearTimeout)
  }, [toasts])

  const login = useCallback<AppValue['login']>(
    (email, password) => {
      const found = db.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase())
      if (!found) return { ok: false, error: 'No account found with that email address.' }
      if (found.password !== password) return { ok: false, error: 'That password does not match.' }
      setSessionId(found.id)
      return { ok: true, user: found }
    },
    [db.users],
  )

  const register = useCallback<AppValue['register']>(
    (input) => {
      const email = input.email.trim().toLowerCase()
      if (db.users.some((u) => u.email.toLowerCase() === email)) {
        return { ok: false, error: 'An account with this email already exists. Try signing in.' }
      }
      const id = uid()
      const newUser: User = {
        id,
        name: input.name.trim(),
        email,
        password: input.password,
        phone: input.phone.trim(),
        country: input.country,
        state: input.state,
        location: input.location.trim(),
        district: input.district,
        education: input.education,
        skills: [],
        interests: input.interests,
        role: 'learner',
        createdAt: Date.now(),
      }
      setDb((prev) => ({
        ...prev,
        users: [...prev.users, newUser],
        learners: { ...prev.learners, [id]: emptyLearner() },
      }))
      setSessionId(id)
      return { ok: true }
    },
    [db.users],
  )

  const logout = useCallback(() => setSessionId(''), [])

  const updateLearner = useCallback(
    (userId: string, updater: (current: LearnerData) => LearnerData) => {
      setDb((prev) => {
        const current = prev.learners[userId] ?? emptyLearner()
        return { ...prev, learners: { ...prev.learners, [userId]: updater(current) } }
      })
    },
    [],
  )

  const updateProfile = useCallback<AppValue['updateProfile']>(
    (input) => {
      if (!user) return
      setDb((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === user.id ? { ...u, ...input } : u)),
      }))
      notify('Profile updated.', 'success')
    },
    [notify, user],
  )

  const enrollmentFor = useCallback<AppValue['enrollmentFor']>(
    (refId, refType) =>
      learner.enrollments.find((e) => e.refId === refId && (!refType || e.refType === refType)),
    [learner.enrollments],
  )

  const modulesFor = useCallback<AppValue['modulesFor']>(
    (enrollment) => {
      if (enrollment.refType === 'path') {
        const level = enrollment.level ?? 'Beginner'
        return pathFor(enrollment.refId, level)
      }
      const course = courses.find((c) => c.id === enrollment.refId)
      return course ? modulesForCourse(course) : []
    },
    [courses],
  )

  const enrollCourse = useCallback<AppValue['enrollCourse']>(
    (courseId) => {
      if (!user) return { ok: false, error: 'Sign in to enrol in a course.' }
      if (learner.enrollments.some((e) => e.refId === courseId && e.refType === 'course')) {
        return { ok: true }
      }
      updateLearner(user.id, (current) => ({
        ...current,
        enrollments: [
          ...current.enrollments,
          { refId: courseId, refType: 'course', startedAt: Date.now(), completed: [] },
        ],
      }))
      notify('Enrolled. Your first module is ready in My Learning.', 'success')
      return { ok: true }
    },
    [learner.enrollments, notify, updateLearner, user],
  )

  const startPath = useCallback<AppValue['startPath']>(
    (skillId, level) => {
      if (!user) return
      updateLearner(user.id, (current) => {
        const existing = current.enrollments.find(
          (e) => e.refType === 'path' && e.refId === skillId && e.level === level,
        )
        if (existing) return current
        return {
          ...current,
          enrollments: [
            ...current.enrollments.filter((e) => !(e.refType === 'path' && e.refId === skillId)),
            { refId: skillId, refType: 'path', level, startedAt: Date.now(), completed: [] },
          ],
        }
      })
      notify(`Your ${level} learning path has been added to My Learning.`, 'success')
    },
    [notify, updateLearner, user],
  )

  const toggleLesson = useCallback<AppValue['toggleLesson']>(
    (enrollment, moduleIndex, lessonIndex) => {
      if (!user) return
      const modules = modulesFor(enrollment)
      const key = lessonKey(moduleIndex, lessonIndex)
      const total = countLessons(modules)
      const before = enrollment.completed.length
      const willComplete = !enrollment.completed.includes(key) && before + 1 >= total

      updateLearner(user.id, (current) => ({
        ...current,
        enrollments: current.enrollments.map((e) => {
          if (e.refId !== enrollment.refId || e.refType !== enrollment.refType) return e
          const set = new Set(e.completed)
          if (set.has(key)) set.delete(key)
          else set.add(key)
          return { ...e, completed: Array.from(set) }
        }),
      }))

      if (willComplete)
        notify(
          enrollment.refType === 'path'
            ? 'Pathway complete — your certificate is ready.'
            : 'Course complete — your certificate is ready.',
          'success',
        )
    },
    [modulesFor, notify, updateLearner, user],
  )

  const isEnrolled = useCallback(
    (courseId: string) => learner.enrollments.some((e) => e.refId === courseId && e.refType === 'course'),
    [learner.enrollments],
  )

  const toggleSavedCourse = useCallback<AppValue['toggleSavedCourse']>(
    (courseId) => {
      if (!user) {
        notify('Sign in to save courses.', 'error')
        return
      }
      updateLearner(user.id, (current) => ({
        ...current,
        savedCourses: current.savedCourses.includes(courseId)
          ? current.savedCourses.filter((id) => id !== courseId)
          : [...current.savedCourses, courseId],
      }))
    },
    [notify, updateLearner, user],
  )

  const toggleSavedJob = useCallback<AppValue['toggleSavedJob']>(
    (jobId) => {
      if (!user) {
        notify('Sign in to save opportunities.', 'error')
        return
      }
      updateLearner(user.id, (current) => ({
        ...current,
        savedJobs: current.savedJobs.includes(jobId)
          ? current.savedJobs.filter((id) => id !== jobId)
          : [...current.savedJobs, jobId],
      }))
    },
    [notify, updateLearner, user],
  )

  const markViewed = useCallback<AppValue['markViewed']>(
    (courseId) => {
      if (!user) return
      updateLearner(user.id, (current) => ({
        ...current,
        viewed: [courseId, ...current.viewed.filter((id) => id !== courseId)].slice(0, 8),
      }))
    },
    [updateLearner, user],
  )

  const saveResult = useCallback<AppValue['saveResult']>(
    (result) => {
      if (!user) return
      updateLearner(user.id, (current) => ({
        ...current,
        results: [{ ...result, takenAt: Date.now() }, ...current.results].slice(0, 10),
      }))
    },
    [updateLearner, user],
  )

  const applyToOpportunity = useCallback<AppValue['applyToOpportunity']>(
    (jobId, note) => {
      if (!user) return { ok: false, error: 'Sign in to apply for opportunities.' }
      const job = opportunities.find((o) => o.id === jobId)
      if (!job) return { ok: false, error: 'That opportunity is no longer listed.' }
      if (learner.applications.some((a) => a.opportunityId === jobId)) {
        return { ok: false, error: 'You have already applied for this opportunity.' }
      }
      updateLearner(user.id, (current) => ({
        ...current,
        applications: [
          { id: uid(), opportunityId: jobId, appliedAt: Date.now(), status: 'Submitted', note },
          ...current.applications,
        ],
      }))
      notify('Application submitted. Track it under My Applications.', 'success')
      return { ok: true }
    },
    [learner.applications, notify, opportunities, updateLearner, user],
  )

  const setApplicationStatus = useCallback<AppValue['setApplicationStatus']>(
    (applicationId, status) => {
      if (!user) return
      updateLearner(user.id, (current) => ({
        ...current,
        applications: current.applications.map((a) =>
          a.id === applicationId ? { ...a, status } : a,
        ),
      }))
      notify(`Application marked ${status.toLowerCase()}.`, 'success')
    },
    [notify, updateLearner, user],
  )

  const adminSetApplicationStatus = useCallback<AppValue['adminSetApplicationStatus']>(
    (userId, applicationId, status) => {
      setDb((prev) => {
        const current = prev.learners[userId] ?? emptyLearner()
        return {
          ...prev,
          learners: {
            ...prev.learners,
            [userId]: {
              ...current,
              applications: current.applications.map((a) =>
                a.id === applicationId ? { ...a, status } : a,
              ),
            },
          },
        }
      })
      notify(`Application marked ${status.toLowerCase()}.`, 'success')
    },
    [notify],
  )

  const addCourse = useCallback<AppValue['addCourse']>(
    (input) => {
      const topics = input.topics
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
      const newCourse: Course = {
        id: `custom-course-${uid().slice(0, 8)}`,
        title: input.title.trim(),
        category: input.category,
        provider: input.provider,
        district: input.district,
        area: input.area,
        mode: input.mode,
        fee: Math.max(0, input.fee),
        weeks: Math.max(1, input.weeks),
        hoursPerWeek: 5,
        level: input.level,
        eligibility: input.eligibility,
        certificate: true,
        rating: 0,
        learners: 0,
        summary: input.summary.trim(),
        description: input.summary.trim(),
        skills: input.skills
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        topics: topics.length > 0 ? topics : ['Orientation', 'Core skills', 'Guided practice'],
        nextCohort: 'Next month',
        seats: 20,
        published: true,
      }
      setDb((prev) => ({ ...prev, customCourses: [newCourse, ...prev.customCourses] }))
      notify('Course added and published.', 'success')
    },
    [notify],
  )

  const toggleCoursePublished = useCallback<AppValue['toggleCoursePublished']>(
    (courseId) => {
      setDb((prev) => {
        const seeded = SEED_COURSES.some((c) => c.id === courseId)
        if (!seeded) {
          return {
            ...prev,
            customCourses: prev.customCourses.map((c) =>
              c.id === courseId ? { ...c, published: !c.published } : c,
            ),
          }
        }
        return {
          ...prev,
          hiddenCourses: prev.hiddenCourses.includes(courseId)
            ? prev.hiddenCourses.filter((id) => id !== courseId)
            : [...prev.hiddenCourses, courseId],
        }
      })
      notify('Catalogue visibility updated.', 'success')
    },
    [notify],
  )

  const addJob = useCallback<AppValue['addJob']>(
    (input) => {
      const newJob: Opportunity = {
        id: `custom-job-${uid().slice(0, 8)}`,
        kind: input.kind,
        title: input.title.trim(),
        org: input.org.trim(),
        category: input.category,
        district: input.district,
        area: input.district,
        workMode: input.workMode,
        employment: input.employment,
        salaryMin: Math.max(0, input.salaryMin),
        salaryLabel: input.salaryLabel.trim() || 'Stipend as per company policy',
        qualification: input.qualification,
        experience: input.experience,
        skills: input.skills
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        deadline: input.deadline.trim() || 'Open until filled',
        summary: input.summary.trim(),
        description: input.summary.trim(),
        responsibilities: ['Responsibilities will be explained during the interview.'],
        applicationSteps: ['Apply through CONNECT (demo), then the employer will contact shortlisted candidates.'],
        published: true,
        relatedCourseIds: [],
      }
      setDb((prev) => ({ ...prev, customJobs: [newJob, ...prev.customJobs] }))
      notify('Opportunity added and published.', 'success')
    },
    [notify],
  )

  const toggleJobPublished = useCallback<AppValue['toggleJobPublished']>(
    (jobId) => {
      setDb((prev) => {
        const seeded = SEED_JOBS.some((j) => j.id === jobId)
        if (!seeded) {
          return {
            ...prev,
            customJobs: prev.customJobs.map((j) =>
              j.id === jobId ? { ...j, published: !j.published } : j,
            ),
          }
        }
        return {
          ...prev,
          hiddenJobs: prev.hiddenJobs.includes(jobId)
            ? prev.hiddenJobs.filter((id) => id !== jobId)
            : [...prev.hiddenJobs, jobId],
        }
      })
      notify('Opportunity visibility updated.', 'success')
    },
    [notify],
  )

  const setUserRole = useCallback<AppValue['setUserRole']>(
    (userId, role) => {
      setDb((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === userId ? { ...u, role } : u)),
      }))
      notify('User role updated.', 'success')
    },
    [notify],
  )

  const value = useMemo<AppValue>(
    () => ({
      courses,
      catalogue,
      opportunities,
      allOpportunities,
      hiddenCourses: db.hiddenCourses,
      hiddenJobs: db.hiddenJobs,
      user,
      users: db.users,
      learner,
      allLearners,
      toasts,
      login,
      register,
      logout,
      updateProfile,
      enrollCourse,
      startPath,
      enrollmentFor,
      modulesFor,
      toggleLesson,
      isEnrolled,
      toggleSavedCourse,
      toggleSavedJob,
      markViewed,
      saveResult,
      applyToOpportunity,
      setApplicationStatus,
      adminSetApplicationStatus,
      addCourse,
      toggleCoursePublished,
      addJob,
      toggleJobPublished,
      setUserRole,
      notify,
      dismissToast,
    }),
    [
      courses,
      catalogue,
      opportunities,
      allOpportunities,
      db.hiddenCourses,
      db.hiddenJobs,
      user,
      db.users,
      learner,
      allLearners,
      toasts,
      login,
      register,
      logout,
      updateProfile,
      enrollCourse,
      startPath,
      enrollmentFor,
      modulesFor,
      toggleLesson,
      isEnrolled,
      toggleSavedCourse,
      toggleSavedJob,
      markViewed,
      saveResult,
      applyToOpportunity,
      setApplicationStatus,
      adminSetApplicationStatus,
      addCourse,
      toggleCoursePublished,
      addJob,
      toggleJobPublished,
      setUserRole,
      notify,
      dismissToast,
    ],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp(): AppValue {
  const value = useContext(AppContext)
  if (!value) throw new Error('useApp must be used inside AppProvider')
  return value
}

export function districtsOf(course: Course): string {
  return course.district
}

export function districtAreas(name: string): string[] {
  return DISTRICTS.find((d) => d.name === name)?.areas ?? []
}