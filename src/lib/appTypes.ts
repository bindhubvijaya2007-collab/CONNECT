import { createContext } from 'react'
import { DISTRICTS, type Course, type Level, type Module } from '../data/courses'
import type { Opportunity } from '../data/jobs'
import type { AssessmentResult, SkillLevel } from '../data/assessment'

export type Role = 'learner' | 'admin'

export type User = {
  id: string
  name: string
  email: string
  phone: string
  country?: string
  state?: string
  /** City, town or manually entered village/locality. */
  location: string
  district: string
  city?: string
  village?: string
  education: string
  skills: string[]
  interests: string[]
  language?: string
  /** Browser demo mode only. The API never returns a password or its hash. */
  password?: string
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

export type Toast = { id: string; message: string; tone: 'default' | 'success' | 'error' }

export type StudyRoomLevel = 'All levels' | 'Beginner' | 'Intermediate' | 'Advanced'
export type StudyRoomMode = 'Online' | 'Offline' | 'Hybrid'
export type StudyRoomHostRole = 'Teacher' | 'Study group'

export type StudyRoom = {
  id: string
  title: string
  subject: string
  description: string
  level: StudyRoomLevel
  mode: StudyRoomMode
  schedule: string
  meetUrl?: string
  hostId?: string
  hostName: string
  hostRole: StudyRoomHostRole
  scheduledAt?: number
  sessionStatus?: 'scheduled' | 'live' | 'ended'
  createdAt: number
  memberCount: number
  postCount: number
  joined?: boolean
}

export type StudyRoomMember = {
  userId?: string
  name: string
  role: 'Host' | 'Learner'
  joinedAt: number
}

export type StudyRoomPost = {
  id: string
  roomId: string
  authorId?: string
  authorName: string
  kind: 'Message' | 'Note' | 'Resource'
  body: string
  createdAt: number
}

export type StudyRoomDetail = {
  room: StudyRoom
  members: StudyRoomMember[]
  posts: StudyRoomPost[]
}

export type NewStudyRoom = {
  title: string
  subject: string
  description: string
  level: StudyRoomLevel
  mode: StudyRoomMode
  schedule: string
  meetUrl: string
  hostRole: StudyRoomHostRole
  scheduledAt?: string
}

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

export type RegisterInput = {
  name: string
  email: string
  password: string
  phone: string
  country: string
  state: string
  location: string
  district: string
  city?: string
  village?: string
  education: string
  interests: string[]
  skills?: string[]
  language?: string
}

export type AppValue = {
  /** Which persistence layer answered this session. */
  backend: 'server' | 'browser'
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
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string; user?: User }>
  register: (input: RegisterInput) => Promise<{ ok: boolean; error?: string }>
  logout: () => void
  updateProfile: (
    input: Partial<
      Pick<User, 'name' | 'phone' | 'country' | 'state' | 'location' | 'district' | 'city' | 'village' | 'education' | 'skills' | 'interests' | 'language'>
    >,
  ) => void
  enrollCourse: (courseId: string) => Promise<{ ok: boolean; error?: string }>
  startPath: (skillId: string, level: SkillLevel) => Promise<{ ok: boolean; error?: string }>
  enrollmentFor: (refId: string, refType?: Enrollment['refType']) => Enrollment | undefined
  modulesFor: (enrollment: Enrollment) => Module[]
  toggleLesson: (enrollment: Enrollment, moduleIndex: number, lessonIndex: number) => void
  isEnrolled: (courseId: string) => boolean
  toggleSavedCourse: (courseId: string) => void
  toggleSavedJob: (jobId: string) => void
  markViewed: (courseId: string) => void
  saveResult: (skillId: string, answers: Record<number, number>) => Promise<Omit<AssessmentResult, 'takenAt'> | null>
  applyToOpportunity: (jobId: string, note: string) => Promise<{ ok: boolean; error?: string }>
  setApplicationStatus: (applicationId: string, status: ApplicationStatus) => void
  adminSetApplicationStatus: (userId: string, applicationId: string, status: ApplicationStatus) => void
  addCourse: (input: NewCourse) => Promise<{ ok: boolean; error?: string }>
  updateCourse: (courseId: string, input: NewCourse) => Promise<{ ok: boolean; error?: string }>
  toggleCoursePublished: (courseId: string) => void
  addJob: (input: NewJob) => Promise<{ ok: boolean; error?: string }>
  updateJob: (jobId: string, input: NewJob) => Promise<{ ok: boolean; error?: string }>
  toggleJobPublished: (jobId: string) => void
  setUserRole: (userId: string, role: Role) => void
  studyRooms: StudyRoom[]
  createStudyRoom: (input: NewStudyRoom) => Promise<{ ok: boolean; error?: string; roomId?: string }>
  joinStudyRoom: (roomId: string) => Promise<{ ok: boolean; error?: string }>
  leaveStudyRoom: (roomId: string) => Promise<{ ok: boolean; error?: string }>
  loadStudyRoom: (roomId: string) => Promise<StudyRoomDetail | null>
  postStudyRoomMessage: (
    roomId: string,
    body: string,
    kind: StudyRoomPost['kind'],
  ) => Promise<{ ok: boolean; error?: string }>
  setStudyRoomSession: (
    roomId: string,
    action: 'start' | 'end' | 'schedule',
    scheduledAt?: string,
  ) => Promise<{ ok: boolean; error?: string }>
  notify: (message: string, tone?: Toast['tone']) => void
  dismissToast: (id: string) => void
  refresh: () => void
}

export const AppContext = createContext<AppValue | null>(null)

export function emptyLearner(): LearnerData {
  return {
    enrollments: [],
    results: [],
    savedCourses: [],
    savedJobs: [],
    viewed: [],
    applications: [],
  }
}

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

export function districtsOf(course: Course): string {
  return course.district
}

export function districtAreas(name: string): string[] {
  return DISTRICTS.find((d) => d.name === name)?.areas ?? []
}
