import { useState } from 'react'
import type { Course } from '../data/courses'
import { modulesForCourse } from '../data/courses'
import { useApp } from '../lib/store'
import { navigate } from '../lib/router'
import { Icon, categoryIcon } from './Icons'
import { Modal } from './Modal'

type Step = 'details' | 'confirm' | 'done'

export function CourseModal({ course, onClose }: { course: Course; onClose: () => void }) {
  const { user, learner, enrollmentFor, enrollCourse, toggleSavedCourse } = useApp()
  const [step, setStep] = useState<Step>('details')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const enrollment = enrollmentFor(course.id, 'course')
  const saved = learner.savedCourses.includes(course.id)
  const modules = modulesForCourse(course)
  const lessonTotal = modules.reduce((sum, module) => sum + module.lessons.length, 0)

  function requireUser(next: string) {
    if (!user) {
      onClose()
      navigate(`/login?next=${encodeURIComponent(next)}`)
      return false
    }
    return true
  }

  async function confirmEnrol() {
    if (!requireUser(`/courses/${course.id}`)) return
    setBusy(true)
    setError('')
    // Success is shown only after the server (or browser store) saves it.
    const result = await enrollCourse(course.id)
    setBusy(false)
    if (result.ok) setStep('done')
    else setError(result.error ?? 'The enrolment could not be saved.')
  }

  const footer =
    step === 'details' ? (
      <>
        <button
          type="button"
          className={`btn btn-ghost btn-sm${saved ? ' is-saved' : ''}`}
          onClick={() => (requireUser(`/courses/${course.id}`) ? toggleSavedCourse(course.id) : undefined)}
        >
          <Icon name="star" size={15} /> {saved ? 'Saved' : 'Save course'}
        </button>
        {enrollment ? (
          <a className="btn btn-primary btn-sm" href="#/learning">
            Continue learning
          </a>
        ) : (
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setStep('confirm')}>
            Enrol in this course
          </button>
        )}
      </>
    ) : step === 'confirm' ? (
      <>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setStep('details')} disabled={busy}>
          Back
        </button>
        <button type="button" className="btn btn-primary btn-sm" onClick={confirmEnrol} disabled={busy}>
          {busy ? 'Saving…' : 'Confirm enrolment'}
        </button>
      </>
    ) : (
      <>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
          Close
        </button>
        <a className="btn btn-primary btn-sm" href="#/learning">
          Go to My Learning
        </a>
      </>
    )

  return (
    <Modal
      open
      onClose={onClose}
      title={course.title}
      eyebrow={`${course.category} · ${course.mode}`}
      size="lg"
      footer={footer}
    >
      {step === 'details' ? (
        <div className="modal-course">
          <div className="modal-course-head">
            <span className="course-icon course-icon-lg" aria-hidden="true">
              <Icon name={categoryIcon(course.category)} size={24} />
            </span>
            <p>{course.summary}</p>
          </div>

          <dl className="modal-facts">
            <div>
              <dt>Provider</dt>
              <dd>{course.provider}</dd>
            </div>
            <div>
              <dt>Location</dt>
              <dd>
                {course.district
                  ? `${course.area}, ${course.district}`
                  : course.mode === 'Online'
                    ? 'Online · available across India'
                    : 'Location not confirmed'}
              </dd>
            </div>
            <div>
              <dt>Duration</dt>
              <dd>
                {course.weeks} weeks · {course.weeks * course.hoursPerWeek} hours
              </dd>
            </div>
            <div>
              <dt>Fees</dt>
              <dd>{course.fee === 0 ? 'Free' : `₹${course.fee.toLocaleString('en-IN')}`}</dd>
            </div>
            <div>
              <dt>Eligibility</dt>
              <dd>{course.eligibility}</dd>
            </div>
            <div>
              <dt>Level</dt>
              <dd>{course.level}</dd>
            </div>
            <div>
              <dt>Certificate</dt>
              <dd>{course.certificate ? 'Available' : 'Not offered'}</dd>
            </div>
            <div>
              <dt>Next batch</dt>
              <dd>{course.nextCohort}</dd>
            </div>
          </dl>

          <h3 className="sub-title">Skills taught</h3>
          <div className="skill-pills">
            {course.skills.map((skill) => (
              <span key={skill} className="skill-pill">
                {skill}
              </span>
            ))}
          </div>

          <h3 className="sub-title">Syllabus</h3>
          <ol className="modal-syllabus">
            {modules.map((module, index) => (
              <li key={module.title}>
                <strong>
                  {index + 1}. {module.title}
                </strong>
                <span>
                  {module.lessons.length} lessons · {lessonTotal > 0 ? module.summary : ''}
                </span>
              </li>
            ))}
          </ol>

          <p className="modal-source">
            <Icon name="book" size={14} /> Source: CONNECT demo course catalogue. Fees, seats and batch dates are
            sample data; confirm them with the provider.
          </p>
        </div>
      ) : null}

      {step === 'confirm' ? (
        <div className="modal-confirm">
          <h3 className="sub-title">Confirm enrolment</h3>
          <p>
            You are enrolling in <strong>{course.title}</strong> with {course.provider}.
          </p>
          <dl className="modal-facts">
            <div>
              <dt>Name</dt>
              <dd>{user?.name}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>{user?.email}</dd>
            </div>
            <div>
              <dt>District</dt>
              <dd>{user?.district || 'Not set'}</dd>
            </div>
            <div>
              <dt>Mode</dt>
              <dd>{course.mode}</dd>
            </div>
          </dl>
          <p className="modal-note">
            The enrolment is saved to your CONNECT account in the database. A demo provider does not receive it.
          </p>
          {error ? (
            <p className="form-error" role="alert">
              {error}
            </p>
          ) : null}
        </div>
      ) : null}

      {step === 'done' ? (
        <div className="modal-success">
          <span className="modal-success-mark">
            <Icon name="check" size={24} />
          </span>
          <h3>Enrolment saved.</h3>
          <p>
            {course.title} is now in My Learning. Your first module is ready to start.
          </p>
        </div>
      ) : null}

      {step === 'details' ? (
        <p className="modal-note">
          <a href={`#/courses/${course.id}`} onClick={onClose}>
            Open the full course page
          </a>
        </p>
      ) : null}
    </Modal>
  )
}
