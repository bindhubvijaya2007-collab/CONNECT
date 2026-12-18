import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  COURSES as SEED_COURSES,
  DISTRICTS,
  modulesForCourse,
  type Course,
  type Module,
} from '../data/courses'
import { OPPORTUNITIES as SEED_JOBS, type Opportunity } from '../data/jobs'
import { ASSESSMENTS, scoreAssessment } from '../data/assessment'
import { pathFor } from '../data/paths'
import { loadJSON, saveJSON } from './storage'
import { uid } from './uid'
import {
  AppContext,
  countLessons,
  emptyLearner,
  lessonKey,
  type AppValue,
  type ApplicationStatus,
  type Enrollment,
  type LearnerData,
  type NewCourse,
  type NewJob,
  type NewStudyRoom,
  type RegisterInput,
  type Role,
  type StudyRoom,
  type StudyRoomDetail,
  type StudyRoomPost,
  type Toast,
  type User,
} from './appTypes'

type RoomRecord = {
  id: string
  title: string
  subject: string
  description: string
  level: StudyRoom['level']
  mode: StudyRoom['mode']
  schedule: string
  meetUrl?: string
  hostId?: string
  hostName: string
  hostRole: StudyRoom['hostRole']
  scheduledAt?: number
  sessionStatus?: StudyRoom['sessionStatus']
  createdAt: number
}

type RoomMemberRecord = {
  roomId: string
  userId: string
  name: string
  role: 'Host' | 'Learner'
  joinedAt: number
}

type DB = {
  users: User[]
  learners: Record<string, LearnerData>
  customCourses: Course[]
  customJobs: Opportunity[]
  hiddenCourses: string[]
  hiddenJobs: string[]
  studyRooms: RoomRecord[]
  studyRoomMembers: RoomMemberRecord[]
  studyRoomPosts: StudyRoomPost[]
}

function allLessonKeys(modules: Module[]): string[] {
  return modules.flatMap((module, mi) => module.lessons.map((_, li) => `m${mi}l${li}`))
}

const DB_KEY = 'connect.db.v3'
const SESSION_KEY = 'connect.session.v3'
const DAY = 86_400_000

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
    studyRooms: [
      {
        id: 'room-demo-english',
        title: 'Spoken English Practice Circle (demo room)',
        subject: 'Spoken English',
        description:
          'A demo study room for daily spoken English practice. Introduce yourself, post a question and practise with other learners.',
        level: 'Beginner',
        mode: 'Online',
        schedule: 'Daily, 7:00 pm (demo schedule)',
        hostId: arya.id,
        hostName: arya.name,
        hostRole: 'Study group',
        sessionStatus: 'scheduled',
        createdAt: now - 3 * DAY,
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
        hostId: admin.id,
        hostName: admin.name,
        hostRole: 'Teacher',
        sessionStatus: 'scheduled',
        createdAt: now - 2 * DAY,
      },
    ],
    studyRoomMembers: [
      { roomId: 'room-demo-english', userId: arya.id, name: arya.name, role: 'Host', joinedAt: now - 3 * DAY },
      { roomId: 'room-demo-english', userId: rahul.id, name: rahul.name, role: 'Learner', joinedAt: now - 2 * DAY },
      { roomId: 'room-demo-python', userId: admin.id, name: admin.name, role: 'Host', joinedAt: now - 2 * DAY },
    ],
    studyRoomPosts: [
      {
        id: 'post-room-demo-english-1',
        roomId: 'room-demo-english',
        authorId: arya.id,
        authorName: arya.name,
        kind: 'Note',
        body: 'Welcome! Today, write two sentences about your work or study goal and one question you want to ask in English.',
        createdAt: now - 3 * DAY,
      },
      {
        id: 'post-room-demo-english-2',
        roomId: 'room-demo-english',
        authorId: rahul.id,
        authorName: rahul.name,
        kind: 'Message',
        body: 'I am Rahul. I want to speak clearly in job interviews. Can we practise introducing ourselves?',
        createdAt: now - 2 * DAY,
      },
      {
        id: 'post-room-demo-python-1',
        roomId: 'room-demo-python',
        authorId: admin.id,
        authorName: admin.name,
        kind: 'Note',
        body: 'Lesson 1: variables, input() and print(). Post your first small program in this room and ask any doubt below.',
        createdAt: now - 2 * DAY,
      },
    ],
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
    studyRooms: Array.isArray(db.studyRooms) ? db.studyRooms : seedDB().studyRooms,
    studyRoomMembers: Array.isArray(db.studyRoomMembers) ? db.studyRoomMembers : seedDB().studyRoomMembers,
    studyRoomPosts: Array.isArray(db.studyRoomPosts) ? db.studyRoomPosts : seedDB().studyRoomPosts,
  }
}

export function LocalAppProvider({ children }: { children: ReactNode }) {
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

  const studyRooms = useMemo<StudyRoom[]>(
    () =>
      db.studyRooms
        .map((room) => ({
          ...room,
          memberCount: db.studyRoomMembers.filter((member) => member.roomId === room.id).length,
          postCount: db.studyRoomPosts.filter((post) => post.roomId === room.id).length,
          joined: Boolean(user && db.studyRoomMembers.some((member) => member.roomId === room.id && member.userId === user.id)),
        }))
        .sort((a, b) => b.createdAt - a.createdAt),
    [db.studyRooms, db.studyRoomMembers, db.studyRoomPosts, user],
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
    async (email, password) => {
      const found = db.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase())
      if (!found) return { ok: false, error: 'No account found with that email address.' }
      if (found.password !== password) return { ok: false, error: 'That password does not match.' }
      setSessionId(found.id)
      return { ok: true, user: found }
    },
    [db.users],
  )

  const register = useCallback<AppValue['register']>(
    async (input) => {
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
        skills: input.skills ?? [],
        interests: input.interests,
        city: input.city,
        village: input.village,
        language: input.language ?? 'en',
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
    async (courseId) => {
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
    async (skillId, level) => {
      if (!user) return { ok: false, error: 'Sign in to start a learning path.' }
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
      return { ok: true }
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
    async (skillId, answers) => {
      const assessment = ASSESSMENTS.find((item) => item.id === skillId)
      if (!assessment) return null
      const scored = scoreAssessment(assessment, answers)
      if (!user) return scored
      updateLearner(user.id, (current) => ({
        ...current,
        results: [{ ...scored, takenAt: Date.now() }, ...current.results].slice(0, 10),
      }))
      return scored
    },
    [updateLearner, user],
  )

  const applyToOpportunity = useCallback<AppValue['applyToOpportunity']>(
    async (jobId, note) => {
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
    async (input) => {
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
      return { ok: true }
    },
    [notify],
  )

  const updateCourse = useCallback<AppValue['updateCourse']>(
    async (courseId, input) => {
      const topics = input.topics
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
      const skillList = input.skills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
      setDb((prev) => {
        const existing = prev.customCourses.find((c) => c.id === courseId)
        const current = existing ?? catalogue.find((c) => c.id === courseId)
        if (!current) return prev
        const updated: Course = {
          ...current,
          title: input.title.trim(),
          category: input.category,
          provider: input.provider,
          district: input.district,
          area: input.area,
          mode: input.mode,
          fee: Math.max(0, input.fee),
          weeks: Math.max(1, input.weeks),
          level: input.level,
          eligibility: input.eligibility,
          summary: input.summary.trim(),
          description: input.summary.trim(),
          skills: skillList,
          topics: topics.length > 0 ? topics : current.topics,
        }
        // Seeded courses stay immutable; an edited copy replaces them and the
        // original is hidden so the catalogue never shows the record twice.
        const seeded = !existing
        return {
          ...prev,
          hiddenCourses:
            seeded && !prev.hiddenCourses.includes(courseId)
              ? [...prev.hiddenCourses, courseId]
              : prev.hiddenCourses,
          customCourses: existing
            ? prev.customCourses.map((c) => (c.id === courseId ? updated : c))
            : [updated, ...prev.customCourses],
        }
      })
      notify('Course updated.', 'success')
      return { ok: true }
    },
    [catalogue, notify],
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
    async (input) => {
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
      return { ok: true }
    },
    [notify],
  )

  const updateJob = useCallback<AppValue['updateJob']>(
    async (jobId, input) => {
      const skillList = input.skills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
      setDb((prev) => {
        const existing = prev.customJobs.find((j) => j.id === jobId)
        const current = existing ?? allOpportunities.find((j) => j.id === jobId)
        if (!current) return prev
        const updated: Opportunity = {
          ...current,
          kind: input.kind,
          title: input.title.trim(),
          org: input.org.trim(),
          category: input.category,
          district: input.district,
          area: input.district,
          workMode: input.workMode,
          employment: input.employment,
          salaryMin: Math.max(0, input.salaryMin),
          salaryLabel: input.salaryLabel.trim() || current.salaryLabel,
          qualification: input.qualification,
          experience: input.experience,
          skills: skillList,
          deadline: input.deadline.trim() || 'Open until filled',
          summary: input.summary.trim(),
          description: input.summary.trim(),
        }
        const seeded = !existing
        return {
          ...prev,
          hiddenJobs:
            seeded && !prev.hiddenJobs.includes(jobId)
              ? [...prev.hiddenJobs, jobId]
              : prev.hiddenJobs,
          customJobs: existing
            ? prev.customJobs.map((j) => (j.id === jobId ? updated : j))
            : [updated, ...prev.customJobs],
        }
      })
      notify('Opportunity updated.', 'success')
      return { ok: true }
    },
    [allOpportunities, notify],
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

  const createStudyRoom = useCallback<AppValue['createStudyRoom']>(
    async (input: NewStudyRoom) => {
      if (!user) return { ok: false, error: 'Sign in to create a study room.' }
      const title = input.title.trim()
      if (title.length < 3) return { ok: false, error: 'Room title must be at least 3 characters.' }
      if (input.subject.trim().length < 2) return { ok: false, error: 'Add a subject for the room.' }
      const meetUrl = input.meetUrl.trim()
      if (meetUrl && !/^https?:\/\//i.test(meetUrl)) {
        return { ok: false, error: 'Meeting link must start with http:// or https://.' }
      }
      const id = `room-${uid().slice(0, 8)}`
      const now = Date.now()
      const room: RoomRecord = {
        id,
        title,
        subject: input.subject.trim(),
        description: input.description.trim(),
        level: input.level,
        mode: input.mode,
        schedule: input.schedule.trim() || 'Flexible',
        meetUrl: meetUrl || undefined,
        hostId: user.id,
        hostName: user.name,
        hostRole: input.hostRole,
        scheduledAt: input.scheduledAt ? Date.parse(input.scheduledAt) || undefined : undefined,
        sessionStatus: 'scheduled',
        createdAt: now,
      }
      setDb((prev) => ({
        ...prev,
        studyRooms: [room, ...prev.studyRooms],
        studyRoomMembers: [
          ...prev.studyRoomMembers,
          { roomId: id, userId: user.id, name: user.name, role: 'Host', joinedAt: now },
        ],
      }))
      notify('Study room created.', 'success')
      return { ok: true, roomId: id }
    },
    [notify, user],
  )

  const joinStudyRoom = useCallback<AppValue['joinStudyRoom']>(
    async (roomId) => {
      if (!user) return { ok: false, error: 'Sign in to join a study room.' }
      const room = db.studyRooms.find((item) => item.id === roomId)
      if (!room) return { ok: false, error: 'That study room was not found.' }
      if (db.studyRoomMembers.some((member) => member.roomId === roomId && member.userId === user.id)) {
        return { ok: true }
      }
      setDb((prev) => ({
        ...prev,
        studyRoomMembers: [
          ...prev.studyRoomMembers,
          {
            roomId,
            userId: user.id,
            name: user.name,
            role: room.hostId === user.id ? 'Host' : 'Learner',
            joinedAt: Date.now(),
          },
        ],
      }))
      notify('Joined the study room.', 'success')
      return { ok: true }
    },
    [db.studyRoomMembers, db.studyRooms, notify, user],
  )

  const leaveStudyRoom = useCallback<AppValue['leaveStudyRoom']>(
    async (roomId) => {
      if (!user) return { ok: false, error: 'Sign in to manage study rooms.' }
      const room = db.studyRooms.find((item) => item.id === roomId)
      if (!room) return { ok: false, error: 'That study room was not found.' }
      if (room.hostId === user.id) return { ok: false, error: 'The host cannot leave their own room.' }
      setDb((prev) => ({
        ...prev,
        studyRoomMembers: prev.studyRoomMembers.filter(
          (member) => !(member.roomId === roomId && member.userId === user.id),
        ),
      }))
      notify('You left the room.', 'success')
      return { ok: true }
    },
    [db.studyRooms, notify, user],
  )

  const loadStudyRoom = useCallback<AppValue['loadStudyRoom']>(
    async (roomId) => {
      const room = db.studyRooms.find((item) => item.id === roomId)
      if (!room) return null
      const members = db.studyRoomMembers
        .filter((member) => member.roomId === roomId)
        .map((member) => ({
          userId: member.userId,
          name: member.name,
          role: member.role,
          joinedAt: member.joinedAt,
        }))
        .sort((a, b) => (a.role === b.role ? a.joinedAt - b.joinedAt : a.role === 'Host' ? -1 : 1))
      const posts = db.studyRoomPosts
        .filter((post) => post.roomId === roomId)
        .sort((a, b) => a.createdAt - b.createdAt)
      const detail: StudyRoomDetail = {
        room: {
          ...room,
          memberCount: members.length,
          postCount: posts.length,
          joined: Boolean(user && members.some((member) => member.userId === user.id)),
        },
        members,
        posts,
      }
      return detail
    },
    [db.studyRoomMembers, db.studyRoomPosts, db.studyRooms, user],
  )

  const postStudyRoomMessage = useCallback<AppValue['postStudyRoomMessage']>(
    async (roomId, body, kind: StudyRoomPost['kind']) => {
      if (!user) return { ok: false, error: 'Sign in to post in a study room.' }
      const room = db.studyRooms.find((item) => item.id === roomId)
      if (!room) return { ok: false, error: 'That study room was not found.' }
      const clean = body.trim()
      if (clean.length < 1) return { ok: false, error: 'Write a message first.' }
      if (clean.length > 1500) return { ok: false, error: 'Keep messages under 1500 characters.' }
      const now = Date.now()
      setDb((prev) => ({
        ...prev,
        studyRoomMembers: prev.studyRoomMembers.some(
          (member) => member.roomId === roomId && member.userId === user.id,
        )
          ? prev.studyRoomMembers
          : [
              ...prev.studyRoomMembers,
              {
                roomId,
                userId: user.id,
                name: user.name,
                role: room.hostId === user.id ? 'Host' : 'Learner',
                joinedAt: now,
              },
            ],
        studyRoomPosts: [
          ...prev.studyRoomPosts,
          {
            id: `post-${uid().slice(0, 10)}`,
            roomId,
            authorId: user.id,
            authorName: user.name,
            kind,
            body: clean,
            createdAt: now,
          },
        ],
      }))
      return { ok: true }
    },
    [db.studyRooms, user],
  )

  const setStudyRoomSession = useCallback<AppValue['setStudyRoomSession']>(
    async (roomId, action, scheduledAt) => {
      if (!user) return { ok: false, error: 'Sign in to manage a study session.' }
      const room = db.studyRooms.find((item) => item.id === roomId)
      if (!room) return { ok: false, error: 'That study room was not found.' }
      if (room.hostId !== user.id) return { ok: false, error: 'Only the host can start, end or schedule this session.' }
      let next: Partial<RoomRecord> = {}
      if (action === 'start') {
        next = { sessionStatus: 'live' }
      } else if (action === 'end') {
        next = { sessionStatus: 'ended' }
      } else {
        const when = scheduledAt ? Date.parse(scheduledAt) : NaN
        if (Number.isNaN(when)) return { ok: false, error: 'Enter a valid session date and time.' }
        next = {
          scheduledAt: when,
          schedule: new Date(when).toLocaleString('en-GB'),
          sessionStatus: 'scheduled',
        }
      }
      setDb((prev) => ({
        ...prev,
        studyRooms: prev.studyRooms.map((item) => (item.id === roomId ? { ...item, ...next } : item)),
      }))
      return { ok: true }
    },
    [db.studyRooms, user],
  )

  const value = useMemo<AppValue>(
    () => ({
      backend: 'browser' as const,
      refresh: () => undefined,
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
      updateCourse,
      toggleCoursePublished,
      addJob,
      updateJob,
      toggleJobPublished,
      setUserRole,
      studyRooms,
      createStudyRoom,
      joinStudyRoom,
      leaveStudyRoom,
      loadStudyRoom,
      postStudyRoomMessage,
      setStudyRoomSession,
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
      updateCourse,
      toggleCoursePublished,
      addJob,
      updateJob,
      toggleJobPublished,
      setUserRole,
      studyRooms,
      createStudyRoom,
      joinStudyRoom,
      leaveStudyRoom,
      loadStudyRoom,
      postStudyRoomMessage,
      setStudyRoomSession,
      notify,
      dismissToast,
    ],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

