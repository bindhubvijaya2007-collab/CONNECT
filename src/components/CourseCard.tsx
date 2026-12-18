import { useState } from 'react'
import type { Course } from '../data/courses'
import { useApp, progressOf } from '../lib/store'
import { navigate } from '../lib/router'
import { categoryIcon, Icon } from './Icons'
import { CourseModal } from './CourseModal'

export function courseHref(course: Course) {
  return `/courses/${course.id}`
}

function feeLabel(course: Course) {
  return course.fee === 0 ? 'Free' : `₹${course.fee.toLocaleString('en-IN')}`
}

export function CourseCard({ course, compact = false }: { course: Course; compact?: boolean }) {
  const { learner, user, toggleSavedCourse, enrollmentFor, modulesFor, enrollCourse } = useApp()
  const [quickOpen, setQuickOpen] = useState(false)
  const saved = learner.savedCourses.includes(course.id)
  const enrollment = enrollmentFor(course.id, 'course')
  const progress = enrollment ? progressOf(enrollment, modulesFor(enrollment)) : 0

  function goToLogin() {
    navigate(`/login?next=${encodeURIComponent(courseHref(course))}`)
  }

  function handleEnrol() {
    if (!user) {
      goToLogin()
      return
    }
    void enrollCourse(course.id)
    navigate(`/learning?course=${course.id}`)
  }

  return (
    <article className={`course-card${compact ? ' is-compact' : ''}`}>
      <div className="course-card-top">
        <span className={`course-icon icon-${course.category.split(' ')[0].toLowerCase()}`} aria-hidden="true">
          <Icon name={categoryIcon(course.category)} size={22} />
        </span>
        <div className="course-card-flags">
          {course.certificate ? <span className="chip chip-sage">Certificate</span> : null}
          {course.verification === 'official-link' ? (
            <span className="chip chip-blue">Official link</span>
          ) : course.verification === 'demo' ? (
            <span className="chip">Demo listing</span>
          ) : null}
          <button
            type="button"
            className={`save-btn${saved ? ' is-saved' : ''}`}
            aria-pressed={saved}
            aria-label={saved ? `Remove ${course.title} from saved` : `Save ${course.title}`}
            title={saved ? 'Remove from saved' : 'Save course'}
            onClick={() => (user ? toggleSavedCourse(course.id) : goToLogin())}
          >
            <Icon name="star" size={16} />
          </button>
        </div>
      </div>

      <span className="course-cat">{course.category}</span>
      <h3 className="course-title">
        <a href={`#${courseHref(course)}`}>{course.title}</a>
      </h3>
      <p className="course-summary">{course.summary}</p>

      <ul className="course-facts">
        <li>
          <Icon name="pin" size={14} />{' '}
          {course.district
            ? `${course.district}${course.area && course.area !== course.district ? ` · ${course.area}` : ''}`
            : course.mode === 'Online'
              ? 'Online · available across India'
              : 'Location not confirmed'}
        </li>
        <li>
          <Icon name="clock" size={14} /> {course.weeks} weeks
        </li>
        <li>
          <Icon name={course.mode === 'Online' ? 'remote' : 'building'} size={14} /> {course.mode}
        </li>
        <li>
          <Icon name="graduation" size={14} /> {course.level}
        </li>
        <li>
          <Icon name="globe" size={14} /> {course.language ?? 'English'}
        </li>
      </ul>

      {course.applicationStatus ? (
        <p className="course-status-line">
          <Icon name="check" size={13} /> {course.applicationStatus}
          {course.lastVerified ? <span> · Checked {course.lastVerified}</span> : null}
        </p>
      ) : null}

      {enrollment ? (
        <div className="course-progress">
          <div className="progress-row">
            <span>Your progress</span>
            <strong>{progress}%</strong>
          </div>
          <div className="progress" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label={`${course.title} progress`}>
            <span style={{ width: `${progress}%` }} />
          </div>
        </div>
      ) : (
        <div className="course-foot">
          <span className={`course-cost${course.fee === 0 ? ' is-free' : ''}`}>{feeLabel(course)}</span>
          <span className="course-next">Next · {course.nextCohort}</span>
        </div>
      )}

      <div className="card-actions">
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setQuickOpen(true)}>
          View details
        </button>
        <button type="button" className="btn btn-primary btn-sm" onClick={handleEnrol}>
          {enrollment ? 'Continue' : 'Enrol'}
        </button>
      </div>

      {quickOpen ? <CourseModal course={course} onClose={() => setQuickOpen(false)} /> : null}
    </article>
  )
}

export function CourseGrid({ list }: { list: Course[] }) {
  return (
    <div className="course-grid">
      {list.map((course) => (
        <CourseCard key={course.id} course={course} />
      ))}
    </div>
  )
}