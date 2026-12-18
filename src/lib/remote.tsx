import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { modulesForCourse, type Course, type Module } from '../data/courses'
import type { Opportunity } from '../data/jobs'
import { pathFor } from '../data/paths'
import type { AssessmentResult } from '../data/assessment'
import { api } from './api'
import {
  AppContext,
  emptyLearner,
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
import { uid } from './uid'

type Bootstrap = {
  user: User | null
  learner: LearnerData | null
  courses: Course[]
  opportunities: Opportunity[]
  users?: User[]
  allLearners?: { user: User; learner: LearnerData }[]
}

/**
 * API-backed data layer. Every write goes to the Express/SQLite server; the
 * server returns the updated learner record so the UI never has to guess.
 */
export function RemoteProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [learner, setLearner] = useState<LearnerData>(emptyLearner)
  const [courses, setCourses] = useState<Course[]>([])
  const [opportunities, setOpportunities] = useState<Opportunity[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [allLearners, setAllLearners] = useState<{ user: User; learner: LearnerData }[]>([])
  const [studyRooms, setStudyRooms] = useState<StudyRoom[]>([])
  const [ready, setReady] = useState(false)
  const [toasts, setToasts] = useState<Toast[]>([])
  const mounted = useRef(true)

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  const notify = useCallback<AppValue['notify']>((message, tone = 'default') => {
    setToasts((prev) => [...prev.slice(-2), { id: uid(), message, tone }])
  }, [])

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id))
  }, [])

  useEffect(() => {
    if (toasts.length === 0) return
    const timers = toasts.map((toast) =>
      window.setTimeout(() => setToasts((prev) => prev.filter((item) => item.id !== toast.id)), 5200),
    )
    return () => timers.forEach(clearTimeout)
  }, [toasts])

  const apply = useCallback((data: Bootstrap) => {
    if (!mounted.current) return
    setUser(data.user ?? null)
    setLearner(data.learner ?? emptyLearner())
    setCourses(data.courses ?? [])
    setOpportunities(data.opportunities ?? [])
    setUsers(data.users ?? [])
    setAllLearners(data.allLearners ?? [])
  }, [])

  const refresh = useCallback(() => {
    void api<Bootstrap>('/bootstrap')
      .then(apply)
      .catch(() => undefined)
  }, [apply])

  const refreshRooms = useCallback(() => {
    void api<{ rooms: StudyRoom[] }>('/rooms')
      .then((data) => {
        if (mounted.current) setStudyRooms(data.rooms ?? [])
      })
      .catch(() => undefined)
  }, [])

  useEffect(() => {
    api<Bootstrap>('/bootstrap')
      .then(apply)
      .catch((error: Error) => notify(error.message, 'error'))
      .finally(() => setReady(true))
    refreshRooms()
  }, [apply, notify, refreshRooms])

  const login = useCallback<AppValue['login']>(
    async (email, password) => {
      try {
        const data = await api<{ user: User; learner: LearnerData }>('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password }),
        })
        setUser(data.user)
        setLearner(data.learner)
        void api<Bootstrap>('/bootstrap').then(apply).catch(() => undefined)
        return { ok: true, user: data.user }
      } catch (error) {
        return { ok: false, error: (error as Error).message }
      }
    },
    [apply],
  )

  const register = useCallback<AppValue['register']>(
    async (input: RegisterInput) => {
      try {
        const data = await api<{ user: User; learner: LearnerData }>('/auth/register', {
          method: 'POST',
          body: JSON.stringify(input),
        })
        setUser(data.user)
        setLearner(data.learner)
        void api<Bootstrap>('/bootstrap').then(apply).catch(() => undefined)
        return { ok: true }
      } catch (error) {
        return { ok: false, error: (error as Error).message }
      }
    },
    [apply],
  )

  const logout = useCallback(() => {
    void api('/auth/logout', { method: 'POST', body: '{}' }).catch(() => undefined)
    setUser(null)
    setLearner(emptyLearner())
    setUsers([])
    setAllLearners([])
  }, [])

  const updateProfile = useCallback<AppValue['updateProfile']>(
    (input) => {
      const body: Record<string, unknown> = { ...input }
      if (input.location !== undefined) {
        body.village = input.location
      }
      delete body.location
      void api<{ user: User; learner: LearnerData }>('/auth/me', {
        method: 'PATCH',
        body: JSON.stringify(body),
      })
        .then((data) => {
          setUser(data.user)
          setLearner(data.learner)
          notify('Profile updated.', 'success')
        })
        .catch((error: Error) => notify(error.message, 'error'))
    },
    [notify],
  )

  const enrollCourse = useCallback<AppValue['enrollCourse']>(
    async (courseId) => {
      try {
        const data = await api<{ learner: LearnerData }>(`/courses/${encodeURIComponent(courseId)}/enroll`, {
          method: 'POST',
          body: '{}',
        })
        setLearner(data.learner)
        notify('Enrolled. Your first module is ready in My Learning.', 'success')
        return { ok: true }
      } catch (error) {
        const message = (error as Error).message
        notify(message, 'error')
        return { ok: false, error: message }
      }
    },
    [notify],
  )

  const startPath = useCallback<AppValue['startPath']>(
    async (skillId, level) => {
      try {
        const data = await api<{ learner: LearnerData }>('/learning/paths', {
          method: 'POST',
          body: JSON.stringify({ skillId, level }),
        })
        setLearner(data.learner)
        notify(`Your ${level} learning path has been added to My Learning.`, 'success')
        return { ok: true }
      } catch (error) {
        const message = (error as Error).message
        notify(message, 'error')
        return { ok: false, error: message }
      }
    },
    [notify],
  )

  const toggleLesson = useCallback<AppValue['toggleLesson']>(
    (enrollment, moduleIndex, lessonIndex) => {
      void api<{ learner: LearnerData; completed: boolean }>('/learning/progress', {
        method: 'POST',
        body: JSON.stringify({
          refType: enrollment.refType,
          refId: enrollment.refId,
          moduleIndex,
          lessonIndex,
        }),
      })
        .then((data) => {
          setLearner(data.learner)
          if (data.completed) notify('Lesson marked complete.', 'success')
        })
        .catch((error: Error) => notify(error.message, 'error'))
    },
    [notify],
  )

  const toggleSavedCourse = useCallback<AppValue['toggleSavedCourse']>(
    (courseId) => {
      void api<{ learner: LearnerData; saved: boolean }>(`/saved/courses/${encodeURIComponent(courseId)}`, {
        method: 'POST',
        body: '{}',
      })
        .then((data) => {
          setLearner(data.learner)
          notify(data.saved ? 'Course saved.' : 'Course removed from saved.', 'success')
        })
        .catch((error: Error) => notify(error.message, 'error'))
    },
    [notify],
  )

  const toggleSavedJob = useCallback<AppValue['toggleSavedJob']>(
    (jobId) => {
      void api<{ learner: LearnerData; saved: boolean }>(`/saved/jobs/${encodeURIComponent(jobId)}`, {
        method: 'POST',
        body: '{}',
      })
        .then((data) => setLearner(data.learner))
        .catch((error: Error) => notify(error.message, 'error'))
    },
    [notify],
  )

  const markViewed = useCallback((courseId: string) => {
    void api(`/courses/${encodeURIComponent(courseId)}/view`, { method: 'POST', body: '{}' })
      .then(() => api<Bootstrap>('/bootstrap'))
      .then((data) => {
        if (mounted.current) setLearner(data.learner ?? emptyLearner())
      })
      .catch(() => undefined)
  }, [])

  const saveResult = useCallback<AppValue['saveResult']>(
    async (skillId, answers) => {
      try {
        const data = await api<{ result: Omit<AssessmentResult, 'takenAt'>; learner: LearnerData }>(
          `/assessments/${encodeURIComponent(skillId)}/submit`,
          { method: 'POST', body: JSON.stringify({ answers }) },
        )
        setLearner(data.learner)
        return data.result
      } catch (error) {
        notify((error as Error).message, 'error')
        return null
      }
    },
    [notify],
  )

  const applyToOpportunity = useCallback<AppValue['applyToOpportunity']>(
    async (jobId, note) => {
      try {
        const data = await api<{ learner: LearnerData }>('/applications', {
          method: 'POST',
          body: JSON.stringify({ opportunityId: jobId, note }),
        })
        setLearner(data.learner)
        notify('Application submitted. Track it under My Applications.', 'success')
        return { ok: true }
      } catch (error) {
        return { ok: false, error: (error as Error).message }
      }
    },
    [notify],
  )

  const setApplicationStatus = useCallback<AppValue['setApplicationStatus']>(
    (applicationId, status) => {
      void api(`/applications/${encodeURIComponent(applicationId)}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      })
        .then(() => api<Bootstrap>('/bootstrap'))
        .then((data) => setLearner(data.learner ?? emptyLearner()))
        .catch((error: Error) => notify(error.message, 'error'))
    },
    [notify],
  )

  const adminSetApplicationStatus = useCallback<AppValue['adminSetApplicationStatus']>(
    (userId, applicationId, status) => {
      void api(`/admin/applications/${encodeURIComponent(userId)}/${encodeURIComponent(applicationId)}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      })
        .then(() => api<Bootstrap>('/bootstrap'))
        .then(apply)
        .then(() => notify(`Application marked ${status.toLowerCase()}.`, 'success'))
        .catch((error: Error) => notify(error.message, 'error'))
    },
    [apply, notify],
  )

  const addCourse = useCallback<AppValue['addCourse']>(
    async (input: NewCourse) => {
      try {
        await api('/admin/courses', { method: 'POST', body: JSON.stringify(input) })
        apply(await api<Bootstrap>('/bootstrap'))
        notify('Course added and published.', 'success')
        return { ok: true }
      } catch (error) {
        const message = (error as Error).message
        notify(message, 'error')
        return { ok: false, error: message }
      }
    },
    [apply, notify],
  )

  const updateCourse = useCallback<AppValue['updateCourse']>(
    async (courseId, input) => {
      try {
        await api(`/admin/courses/${encodeURIComponent(courseId)}`, {
          method: 'PATCH',
          body: JSON.stringify(input),
        })
        apply(await api<Bootstrap>('/bootstrap'))
        notify('Course updated.', 'success')
        return { ok: true }
      } catch (error) {
        const message = (error as Error).message
        notify(message, 'error')
        return { ok: false, error: message }
      }
    },
    [apply, notify],
  )

  const toggleCoursePublished = useCallback<AppValue['toggleCoursePublished']>(
    (courseId) => {
      const current = courses.find((course) => course.id === courseId)
      void api(`/admin/courses/${encodeURIComponent(courseId)}/publish`, {
        method: 'PATCH',
        body: JSON.stringify({ published: !(current?.published ?? true) }),
      })
        .then(() => api<Bootstrap>('/bootstrap'))
        .then((data) => {
          apply(data)
          notify('Catalogue visibility updated.', 'success')
        })
        .catch((error: Error) => notify(error.message, 'error'))
    },
    [apply, courses, notify],
  )

  const addJob = useCallback<AppValue['addJob']>(
    async (input: NewJob) => {
      try {
        await api('/admin/jobs', { method: 'POST', body: JSON.stringify(input) })
        apply(await api<Bootstrap>('/bootstrap'))
        notify('Opportunity added and published.', 'success')
        return { ok: true }
      } catch (error) {
        const message = (error as Error).message
        notify(message, 'error')
        return { ok: false, error: message }
      }
    },
    [apply, notify],
  )

  const updateJob = useCallback<AppValue['updateJob']>(
    async (jobId, input) => {
      try {
        await api(`/admin/jobs/${encodeURIComponent(jobId)}`, {
          method: 'PATCH',
          body: JSON.stringify(input),
        })
        apply(await api<Bootstrap>('/bootstrap'))
        notify('Opportunity updated.', 'success')
        return { ok: true }
      } catch (error) {
        const message = (error as Error).message
        notify(message, 'error')
        return { ok: false, error: message }
      }
    },
    [apply, notify],
  )

  const toggleJobPublished = useCallback<AppValue['toggleJobPublished']>(
    (jobId) => {
      const current = opportunities.find((job) => job.id === jobId)
      void api(`/admin/jobs/${encodeURIComponent(jobId)}/publish`, {
        method: 'PATCH',
        body: JSON.stringify({ published: !(current?.published ?? true) }),
      })
        .then(() => api<Bootstrap>('/bootstrap'))
        .then((data) => {
          apply(data)
          notify('Opportunity visibility updated.', 'success')
        })
        .catch((error: Error) => notify(error.message, 'error'))
    },
    [apply, opportunities, notify],
  )

  const setUserRole = useCallback<AppValue['setUserRole']>(
    (userId, role: Role) => {
      void api(`/admin/users/${encodeURIComponent(userId)}/role`, {
        method: 'PATCH',
        body: JSON.stringify({ role }),
      })
        .then(() => api<Bootstrap>('/bootstrap'))
        .then((data) => {
          apply(data)
          notify('User role updated.', 'success')
        })
        .catch((error: Error) => notify(error.message, 'error'))
    },
    [apply, notify],
  )

  const createStudyRoom = useCallback<AppValue['createStudyRoom']>(
    async (input: NewStudyRoom) => {
      try {
        const data = await api<{ ok: boolean; roomId: string }>('/rooms', {
          method: 'POST',
          body: JSON.stringify(input),
        })
        refreshRooms()
        notify('Study room created.', 'success')
        return { ok: true, roomId: data.roomId }
      } catch (error) {
        const message = (error as Error).message
        notify(message, 'error')
        return { ok: false, error: message }
      }
    },
    [notify, refreshRooms],
  )

  const joinStudyRoom = useCallback<AppValue['joinStudyRoom']>(
    async (roomId) => {
      try {
        await api(`/rooms/${encodeURIComponent(roomId)}/join`, { method: 'POST', body: '{}' })
        refreshRooms()
        notify('Joined the study room.', 'success')
        return { ok: true }
      } catch (error) {
        const message = (error as Error).message
        notify(message, 'error')
        return { ok: false, error: message }
      }
    },
    [notify, refreshRooms],
  )

  const leaveStudyRoom = useCallback<AppValue['leaveStudyRoom']>(
    async (roomId) => {
      try {
        await api(`/rooms/${encodeURIComponent(roomId)}/leave`, { method: 'POST', body: '{}' })
        refreshRooms()
        notify('You left the room.', 'success')
        return { ok: true }
      } catch (error) {
        const message = (error as Error).message
        notify(message, 'error')
        return { ok: false, error: message }
      }
    },
    [notify, refreshRooms],
  )

  const loadStudyRoom = useCallback<AppValue['loadStudyRoom']>(
    async (roomId) => {
      try {
        return await api<StudyRoomDetail>(`/rooms/${encodeURIComponent(roomId)}`)
      } catch {
        return null
      }
    },
    [],
  )

  const postStudyRoomMessage = useCallback<AppValue['postStudyRoomMessage']>(
    async (roomId, body, kind: StudyRoomPost['kind']) => {
      try {
        await api(`/rooms/${encodeURIComponent(roomId)}/posts`, {
          method: 'POST',
          body: JSON.stringify({ body, kind }),
        })
        refreshRooms()
        return { ok: true }
      } catch (error) {
        const message = (error as Error).message
        notify(message, 'error')
        return { ok: false, error: message }
      }
    },
    [notify, refreshRooms],
  )

  const setStudyRoomSession = useCallback<AppValue['setStudyRoomSession']>(
    async (roomId, action, scheduledAt) => {
      try {
        await api(`/rooms/${encodeURIComponent(roomId)}/session`, {
          method: 'POST',
          body: JSON.stringify({ action, scheduledAt }),
        })
        refreshRooms()
        return { ok: true }
      } catch (error) {
        const message = (error as Error).message
        notify(message, 'error')
        return { ok: false, error: message }
      }
    },
    [notify, refreshRooms],
  )

  const modulesFor = useCallback<AppValue['modulesFor']>(
    (enrollment: Enrollment): Module[] => {
      if (enrollment.refType === 'path') {
        return pathFor(enrollment.refId, enrollment.level ?? 'Beginner')
      }
      const course = courses.find((item) => item.id === enrollment.refId)
      return course ? modulesForCourse(course) : []
    },
    [courses],
  )

  const enrolmentFor = useCallback<AppValue['enrollmentFor']>(
    (refId, refType) =>
      learner.enrollments.find(
        (enrollment) => enrollment.refId === refId && (!refType || enrollment.refType === refType),
      ),
    [learner.enrollments],
  )

  const isEnrolled = useCallback(
    (courseId: string) =>
      learner.enrollments.some((item) => item.refId === courseId && item.refType === 'course'),
    [learner.enrollments],
  )

  const value = useMemo<AppValue>(
    () => ({
      backend: 'server',
      courses,
      catalogue: courses,
      opportunities,
      allOpportunities: opportunities,
      hiddenCourses: [],
      hiddenJobs: [],
      user,
      users,
      learner,
      allLearners: allLearners.length
        ? allLearners
        : users.map((item) => ({ user: item, learner: emptyLearner() })),
      toasts,
      login,
      register,
      logout,
      updateProfile,
      enrollCourse,
      startPath,
      enrollmentFor: enrolmentFor,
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
      refresh,
    }),
    [
      courses,
      opportunities,
      user,
      users,
      learner,
      allLearners,
      toasts,
      login,
      register,
      logout,
      updateProfile,
      enrollCourse,
      startPath,
      enrolmentFor,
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
      refresh,
    ],
  )

  if (!ready) {
    return (
      <div className="app-boot" role="status" aria-live="polite">
        <span className="app-boot-mark" aria-hidden="true">
          C
        </span>
        <p>Loading CONNECT</p>
        <small>Connecting to your local skills and opportunities…</small>
      </div>
    )
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export type { ApplicationStatus }
