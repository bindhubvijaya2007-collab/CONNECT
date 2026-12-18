import { useEffect, useState } from 'react'
import { modulesForCourse } from '../data/courses'
import { useApp, progressOf } from '../lib/store'
import { navigate } from '../lib/router'
import { CourseCard } from '../components/CourseCard'
import { Icon, categoryIcon } from '../components/Icons'

export function CourseDetailPage({ id }: { id: string }) {
  const {
    courses,
    user,
    learner,
    enrollCourse,
    enrollmentFor,
    toggleSavedCourse,
    markViewed,
  } = useApp()
  const [openModule, setOpenModule] = useState(0)
  const course = courses.find((c) => c.id === id)

  useEffect(() => {
    if (course) markViewed(course.id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [course?.id])

  if (!course) {
    return (
      <section className="section">
        <div className="wrap narrow">
          <p className="eyebrow">Course not found</p>
          <h1 className="page-title">That course is no longer listed.</h1>
          <p className="lede">The provider may have closed the cohort. Browse the current catalogue instead.</p>
          <div className="btn-row">
            <a className="btn btn-primary" href="#/courses">
              Browse all courses
            </a>
          </div>
        </div>
      </section>
    )
  }

  const modules = modulesForCourse(course)
  const enrollment = enrollmentFor(course.id, 'course')
  const progress = enrollment ? progressOf(enrollment, modules) : 0
  const saved = learner.savedCourses.includes(course.id)
  const related = courses
    .filter((c) => c.published && c.id !== course.id && c.category === course.category)
    .slice(0, 3)
  const lessonTotal = modules.reduce((sum, m) => sum + m.lessons.length, 0)

  function handleEnrol() {
    if (!user) {
      navigate(`/login?next=${encodeURIComponent(`/courses/${course!.id}`)}`)
      return
    }
    enrollCourse(course!.id)
    navigate(`/learning?course=${course!.id}`)
  }

  return (
    <>
      <section className="detail-head">
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb">
            <a href="#/courses">Explore Courses</a>
            <Icon name="chevron" size={13} />
            <span>{course.category}</span>
          </nav>

          <div className="detail-head-grid">
            <div>
              <p className="eyebrow">CONNECT – Skill Development</p>
              <div className="detail-title-row">
                <span className="course-icon course-icon-lg" aria-hidden="true">
                  <Icon name={categoryIcon(course.category)} size={26} />
                </span>
                <div>
                  <span className="course-cat">{course.category}</span>
                  <h1 className="page-title">{course.title}</h1>
                </div>
              </div>
              <p className="lede">{course.summary}</p>
              <ul className="detail-chips">
                <li className="chip chip-sage">{course.level}</li>
                <li className="chip">{course.mode}</li>
                <li className="chip">
                  <Icon name="clock" size={13} /> {course.weeks} weeks · {course.weeks * course.hoursPerWeek} hrs
                </li>
                <li className="chip">
                  <Icon name="pin" size={13} />{' '}
                  {course.district
                    ? `${course.area}, ${course.district}`
                    : course.mode === 'Online'
                      ? 'Online · available across India'
                      : 'Location not confirmed'}
                </li>
                <li className="chip">
                  <Icon name="award" size={13} /> {course.certificate ? 'Certificate' : 'No certificate'}
                </li>
                <li className="chip">
                  <Icon name="globe" size={13} /> {course.language ?? 'English'}
                </li>
                {course.verification === 'official-link' ? (
                  <li className="chip chip-blue">Official platform link</li>
                ) : (
                  <li className="chip">Demo listing</li>
                )}
                {course.rating > 0 ? (
                  <li className="chip">
                    <Icon name="star" size={13} /> {course.rating.toFixed(1)} · {course.learners} learners
                  </li>
                ) : null}
              </ul>
              {course.linkStatus === 'unreachable' ? (
                <p className="outdated-warning" role="status">
                  This listing may be outdated: the last automatic link check could not reach the registration
                  page. The record is kept until the provider is checked again. Confirm details on the official site.
                </p>
              ) : null}
            </div>

            <div className="enrol-card">
              <p className="enrol-label">{course.fee === 0 ? 'No course fee' : 'Course fee'}</p>
              <p className="enrol-price">
                {course.fee === 0 ? 'Free' : `₹${course.fee.toLocaleString('en-IN')}`}
                {course.fee === 0 ? <span className="chip chip-sage">Funded</span> : null}
              </p>
              <p className="enrol-line">
                <Icon name="clock" size={15} /> Next cohort · {course.nextCohort}
              </p>
              <p className="enrol-line">
                <Icon name="user" size={15} /> {course.seats} seats · {course.mode}
              </p>
              <p className="enrol-line">
                <Icon name="building" size={15} /> {course.provider}
              </p>

              {enrollment ? (
                <>
                  <div className="progress-row">
                    <span>Your progress</span>
                    <strong>{progress}%</strong>
                  </div>
                  <div className="progress" aria-hidden="true">
                    <span style={{ width: `${progress}%` }} />
                  </div>
                  <a className="btn btn-primary btn-block" href="#/learning">
                    Continue in My Learning
                  </a>
                </>
              ) : (
                <button type="button" className="btn btn-primary btn-block" onClick={handleEnrol}>
                  {user ? 'Enrol in this course' : 'Sign in to enrol'}
                </button>
              )}

              <button
                type="button"
                className={`btn btn-ghost btn-block${saved ? ' is-saved' : ''}`}
                onClick={() => {
                  if (!user) {
                    navigate(`/login?next=${encodeURIComponent(`/courses/${course.id}`)}`)
                    return
                  }
                  toggleSavedCourse(course.id)
                }}
              >
                <Icon name="star" size={15} /> {saved ? 'Saved to your list' : 'Save for later'}
              </button>

              {course.registrationUrl && course.verification === 'official-link' ? (
                <a
                  className="btn btn-primary btn-block"
                  href={course.registrationUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  <Icon name="globe" size={15} /> Open official registration page
                </a>
              ) : null}

              {course.skillId ? (
                <a className="skill-link" href={`#/assessment?skill=${course.skillId}`}>
                  <Icon name="award" size={15} /> Take the matching skill assessment
                </a>
              ) : null}

              <p className="enrol-note">
                {course.verification === 'official-link'
                  ? 'This is an official platform link. CONNECT does not host the course and has not live-checked fees, dates or certificates. Confirm details on the official platform.'
                  : 'Demo listing for the CONNECT presentation. The provider, fee and batch are sample data. Enrolment is recorded in your CONNECT account for the demo.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="detail-grid">
            <div className="detail-main">
              <div className="panel">
                <h2 className="panel-title">About this course</h2>
                <p className="detail-body">{course.description}</p>

                <h3 className="sub-title">Skills learned</h3>
                <div className="skill-pills">
                  {course.skills.map((skill) => (
                    <span key={skill} className="skill-pill">
                      {skill}
                    </span>
                  ))}
                </div>

                <h3 className="sub-title">Eligibility</h3>
                <p className="detail-body">
                  {course.eligibility}. {course.level === 'Beginner'
                    ? 'No prior knowledge of the subject is required.'
                    : course.level === 'Intermediate'
                      ? 'Some familiarity with the basics is expected; a short refresher is included.'
                      : 'Previous study or practical experience in this area is expected.'}
                </p>
              </div>

              <div className="panel" id="modules">
                <div className="panel-title-row">
                  <h2 className="panel-title">Syllabus &amp; modules</h2>
                  <span className="panel-meta">
                    {modules.length} modules · {lessonTotal} lessons
                  </span>
                </div>
                <p className="panel-intro">
                  Every module includes reading, a guided practice task and a short check. Enrol to tick
                  lessons off and track your progress.
                </p>

                <ol className="module-list syllabus-list">
                  {modules.map((module, index) => {
                    const open = openModule === index
                    const doneCount = enrollment
                      ? module.lessons.filter((_, li) => enrollment.completed.includes(`m${index}l${li}`)).length
                      : 0
                    return (
                      <li key={module.title} className={`syllabus-module${open ? ' is-open' : ''}`}>
                        <button
                          type="button"
                          className="syllabus-head"
                          aria-expanded={open}
                          onClick={() => setOpenModule(open ? -1 : index)}
                        >
                          <span className="module-num">{String(index + 1).padStart(2, '0')}</span>
                          <span className="syllabus-head-text">
                            <strong>{module.title}</strong>
                            <small>
                              {module.lessons.length} lessons
                              {enrollment ? ` · ${doneCount} complete` : ''}
                            </small>
                          </span>
                          <Icon name="chevron" size={16} />
                        </button>
                        {open ? (
                          <div className="syllabus-body">
                            <p>{module.summary}</p>
                            <ul className="lesson-list">
                              {module.lessons.map((lesson, li) => (
                                <li key={lesson.title}>
                                  <span className={`lesson-kind kind-${lesson.kind.toLowerCase()}`}>
                                    {lesson.kind}
                                  </span>
                                  <span>{lesson.title}</span>
                                  <small>{lesson.minutes} min</small>
                                  {enrollment?.completed.includes(`m${index}l${li}`) ? (
                                    <span className="lesson-done">
                                      <Icon name="check" size={13} /> Done
                                    </span>
                                  ) : null}
                                </li>
                              ))}
                            </ul>
                          </div>
                        ) : null}
                      </li>
                    )
                  })}
                </ol>
              </div>

              <div className="panel">
                <h2 className="panel-title">Certification</h2>
                {course.certificate ? (
                  <p className="detail-body">
                    A course completion certificate is issued by {course.provider} after attendance and
                    the final assessment. In this demo, finishing every lesson unlocks a printable demo
                    certificate in My Learning.
                  </p>
                ) : (
                  <p className="detail-body">This course does not currently offer a certificate.</p>
                )}
              </div>
            </div>

            <aside className="detail-side">
              <div className="panel">
                <h2 className="panel-title">Training provider</h2>
                <p className="centre-name">{course.provider}</p>
                <p className="centre-meta">
                  {course.area}, {course.district} district
                </p>
                <dl className="meta-list">
                  <div>
                    <dt>Learning mode</dt>
                    <dd>{course.mode}</dd>
                  </div>
                  <div>
                    <dt>Duration</dt>
                    <dd>
                      {course.weeks} weeks · {course.hoursPerWeek} hrs/week
                    </dd>
                  </div>
                  <div>
                    <dt>Eligibility</dt>
                    <dd>{course.eligibility}</dd>
                  </div>
                  <div>
                    <dt>Next cohort</dt>
                    <dd>{course.nextCohort}</dd>
                  </div>
                  <div>
                    <dt>Seats</dt>
                    <dd>{course.seats}</dd>
                  </div>
                  <div>
                    <dt>Certificate</dt>
                    <dd>{course.certificate ? 'Yes' : 'No'}</dd>
                  </div>
                  <div>
                    <dt>Course language</dt>
                    <dd>{course.language ?? 'English'}</dd>
                  </div>
                  <div>
                    <dt>Application status</dt>
                    <dd>{course.applicationStatus ?? 'Check with provider'}</dd>
                  </div>
                  <div>
                    <dt>Last verified</dt>
                    <dd>{course.lastVerified ?? 'Not recorded'}</dd>
                  </div>
                </dl>
              </div>

              <div className="panel panel-quiet">
                <h2 className="panel-title">Not sure about the level?</h2>
                <p>
                  A short assessment suggests whether to start with a beginner course or skip ahead.
                  It also builds a learning path you can follow.
                </p>
                <a className="link-arrow" href="#/assessment">
                  Take an assessment <Icon name="arrow" size={15} />
                </a>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {related.length > 0 ? (
        <section className="section section-tight">
          <div className="wrap">
            <div className="section-head section-head-split">
              <div>
                <p className="eyebrow">Same skill area</p>
                <h2 className="section-title">Other courses to compare.</h2>
              </div>
              <a className="link-arrow" href="#/courses">
                All courses <Icon name="arrow" size={16} />
              </a>
            </div>
            <div className="course-grid">
              {related.map((item) => (
                <CourseCard key={item.id} course={item} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  )
}