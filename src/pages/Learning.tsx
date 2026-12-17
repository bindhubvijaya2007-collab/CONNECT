import { useState } from 'react'
import { useRoute } from '../lib/router'
import { useApp, progressOf, nextLesson, countLessons, completedLessons } from '../lib/store'
import { enrollmentCategory, enrollmentModules, enrollmentTitle } from '../lib/learning'
import { ASSESSMENTS } from '../data/assessment'
import { pathById } from '../data/paths'
import { SignInPrompt } from './Auth'
import { Icon } from '../components/Icons'
import { PathModal } from '../components/PathModal'

function certificateHtml(name: string, title: string, kind: string) {
  const date = new Date().toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8" /><title>CONNECT certificate — ${title}</title>
<style>
  * { box-sizing: border-box; }
  body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #f8f5ee; font-family: Georgia, 'Times New Roman', serif; color: #1e2b28; padding: 32px; }
  .cert { width: 900px; max-width: 100%; background: #fffdf8; border: 1px solid #cdc2ae; padding: 64px 72px; position: relative; }
  .cert::before { content: ''; position: absolute; inset: 14px; border: 1px solid #e2dacb; pointer-events: none; }
  .brand { letter-spacing: .32em; font-size: 15px; font-weight: 700; color: #1e5a55; }
  .sub { font-family: Arial, sans-serif; font-size: 10px; letter-spacing: .16em; text-transform: uppercase; color: #6f7c75; margin-top: 6px; }
  h1 { font-size: 40px; margin: 44px 0 0; font-weight: 500; }
  .lead { font-family: Arial, sans-serif; font-size: 12px; letter-spacing: .14em; text-transform: uppercase; color: #7e9c82; margin-top: 18px; }
  .name { font-size: 34px; margin: 14px 0 0; border-bottom: 1px solid #e2dacb; display: inline-block; padding-bottom: 8px; }
  p { font-family: Arial, sans-serif; font-size: 14px; line-height: 1.7; color: #3d4b46; }
  .row { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 56px; font-family: Arial, sans-serif; font-size: 11px; color: #6f7c75; }
  .sig { border-top: 1px solid #cdc2ae; padding-top: 8px; width: 220px; }
  .note { margin-top: 40px; font-size: 10px; color: #8b968f; font-family: Arial, sans-serif; }
  @media print { body { background: #fff; padding: 0; } .cert { border-color: #cdc2ae; } }
</style></head>
<body><div class="cert">
  <div class="brand">CONNECT</div>
  <div class="sub">Local Skill Development and Employment Information Portal</div>
  <h1>Certificate of completion</h1>
  <div class="lead">This demo certificate is presented to</div>
  <div class="name">${name}</div>
  <p>for completing <strong>${title}</strong> — a ${kind} learning pathway on CONNECT, including all modules, lessons and the final practical project.</p>
  <div class="row">
    <div class="sig">Date · ${date}</div>
    <div class="sig">CONNECT learning record</div>
  </div>
  <p class="note">Demonstration certificate for a college project. It is not an accredited qualification. Course and learner records are illustrative demo data.</p>
</div></body></html>`
}

export function LearningPage() {
  const { user, courses, learner, toggleLesson, notify } = useApp()
  const route = useRoute()
  const requestedCourse = route.query.get('course')
  const [open, setOpen] = useState<string | null>(
    requestedCourse ? `course-${requestedCourse}` : null,
  )
  const [pathOpen, setPathOpen] = useState(false)

  if (!user) {
    return (
      <SignInPrompt
        title="Your learning lives here."
        copy="Sign in to see enrolled courses, current learning paths, completed lessons and your certificates."
        next="/learning"
      />
    )
  }

  const published = courses.filter((c) => c.published)
  const rows = learner.enrollments.map((enrollment) => {
    const modules = enrollmentModules(enrollment, published)
    return {
      enrollment,
      modules,
      title: enrollmentTitle(enrollment, published),
      category: enrollmentCategory(enrollment, published),
      progress: progressOf(enrollment, modules),
      next: nextLesson(enrollment, modules),
      total: countLessons(modules),
    }
  })
  const completedRows = rows.filter((row) => row.progress === 100)
  const activeRows = rows.filter((row) => row.progress < 100)
  const latest = learner.results[0]

  function printCertificate(title: string, kind: string) {
    const win = window.open('', '_blank', 'width=980,height=760')
    if (!win) {
      notify('Allow pop-ups to open the printable certificate.', 'error')
      return
    }
    win.document.write(certificateHtml(user!.name, title, kind))
    win.document.close()
    win.focus()
    window.setTimeout(() => win.print(), 400)
  }

  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <p className="eyebrow">CONNECT – Skill Development</p>
          <div className="page-head-row">
            <div>
              <h1 className="page-title">My Learning</h1>
              <p className="lede">
                Every course and learning path in one place. Mark lessons complete as you go and your
                progress updates automatically.
              </p>
            </div>
            <div className="learning-summary">
              <span>
                <strong>{learner.enrollments.length}</strong> enrolments
              </span>
              <span>
                <strong>{activeRows.length}</strong> in progress
              </span>
              <span>
                <strong>{completedRows.length}</strong> completed
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="section dash-section">
        <div className="wrap">
          {rows.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">
                <Icon name="book" size={22} />
              </span>
              <h2>No learning yet.</h2>
              <p>Enrol in a course or take an assessment to generate a personalised learning path.</p>
              <div className="btn-row">
                <a className="btn btn-primary" href="#/courses">
                  Browse courses
                </a>
                <a className="btn btn-ghost" href="#/assessment">
                  Take an assessment
                </a>
              </div>
            </div>
          ) : (
            <>
              {completedRows.length > 0 ? (
                <div className="completion-list">
                  {completedRows.map((row) => (
                    <div className="completion-banner" key={`${row.enrollment.refType}-${row.enrollment.refId}`}>
                      <span className="completion-icon">
                        <Icon name="award" size={26} />
                      </span>
                      <div className="completion-copy">
                        <p className="eyebrow">Pathway completed</p>
                        <h2>{row.title}</h2>
                        <p>
                          All {row.total} lessons are complete. Your demo certificate is ready to
                          download or print.
                        </p>
                      </div>
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => printCertificate(row.title, row.enrollment.refType === 'path' ? 'personalised' : 'course')}
                      >
                        <Icon name="download" size={15} /> Certificate
                      </button>
                    </div>
                  ))}
                </div>
              ) : null}

              <div className="learning-list">
                {rows.map((row) => {
                  const key = `${row.enrollment.refType}-${row.enrollment.refId}`
                  const isOpen = open === key
                  return (
                    <article className="learning-card" key={key}>
                      <div className="learning-card-head">
                        <div>
                          <span className="chip chip-sage">
                            {row.enrollment.refType === 'path' ? 'Learning path' : 'Course'}
                          </span>
                          {row.enrollment.level ? (
                            <span className="chip">{row.enrollment.level}</span>
                          ) : null}
                          <h2>{row.title}</h2>
                          <p className="learning-meta">
                            {row.category} · {row.modules.length} modules · {row.total} lessons
                          </p>
                        </div>
                        <div className="learning-progress">
                          <strong>{row.progress}%</strong>
                          <span>{row.total - completedLessons(row.enrollment, row.modules)} lessons left</span>
                        </div>
                      </div>

                      <div className="progress">
                        <span style={{ width: `${row.progress}%` }} />
                      </div>

                      <div className="learning-foot">
                        <span>
                          {row.next ? `Next up · ${row.next.title}` : 'All lessons complete'}
                        </span>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => setOpen(isOpen ? null : key)}
                        >
                          {isOpen ? 'Hide modules' : row.progress === 100 ? 'Review modules' : 'Continue learning'}
                        </button>
                      </div>

                      {isOpen ? (
                        <div className="learning-modules">
                          {row.modules.map((module, mi) => (
                            <div key={module.title} className="learning-module">
                              <div className="learning-module-head">
                                <span className="module-num">{String(mi + 1).padStart(2, '0')}</span>
                                <div>
                                  <h3>{module.title}</h3>
                                  <small>{module.lessons.length} lessons</small>
                                </div>
                              </div>
                              <ul className="lesson-check-list">
                                {module.lessons.map((lesson, li) => {
                                  const done = row.enrollment.completed.includes(`m${mi}l${li}`)
                                  return (
                                    <li key={lesson.title} className={done ? 'is-done' : ''}>
                                      <label className="lesson-check">
                                        <input
                                          type="checkbox"
                                          checked={done}
                                          onChange={() => toggleLesson(row.enrollment, mi, li)}
                                        />
                                        <span className="lesson-check-box" aria-hidden="true">
                                          <Icon name="check" size={12} />
                                        </span>
                                        <span className="lesson-check-title">{lesson.title}</span>
                                      </label>
                                      <span className={`lesson-kind kind-${lesson.kind.toLowerCase()}`}>
                                        {lesson.kind}
                                      </span>
                                      <small>{lesson.minutes} min</small>
                                    </li>
                                  )
                                })}
                              </ul>
                            </div>
                          ))}
                        </div>
                      ) : null}
                    </article>
                  )
                })}
              </div>
            </>
          )}

          <div className="learning-side-grid">
            <div className="panel">
              <h2 className="panel-title">Assessment levels</h2>
              {learner.results.length === 0 ? (
                <p className="side-copy">
                  No assessment results yet.{' '}
                  <a className="inline-link" href="#/assessment">
                    Take one
                  </a>{' '}
                  to set your level.
                </p>
              ) : (
                <ul className="result-list">
                  {learner.results.slice(0, 4).map((result) => {
                    const assessment = ASSESSMENTS.find((a) => a.id === result.skillId)
                    return (
                      <li key={`${result.skillId}-${result.takenAt}`}>
                        <span className={`chip chip-sage`}>{result.level}</span>
                        <div>
                          <strong>{assessment?.name ?? result.skillId}</strong>
                          <small>
                            {result.pct}% · {new Date(result.takenAt).toLocaleDateString('en-GB')}
                          </small>
                        </div>
                        <a className="link-btn" href={`#/assessment?skill=${result.skillId}`}>
                          Retake
                        </a>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>

            <div className="panel">
              <h2 className="panel-title">Upcoming lessons</h2>
              {activeRows.filter((row) => row.next).length === 0 ? (
                <p className="side-copy">Nothing pending — start a new course or pathway.</p>
              ) : (
                <ul className="upcoming-list">
                  {activeRows
                    .filter((row) => row.next)
                    .slice(0, 4)
                    .map((row) => (
                      <li key={`${row.enrollment.refType}-${row.enrollment.refId}`}>
                        <strong>{row.next?.title}</strong>
                        <span>{row.title}</span>
                        <small>{row.modules[row.next!.moduleIndex]?.title}</small>
                      </li>
                    ))}
                </ul>
              )}
            </div>

            <div className="panel panel-quiet">
              <h2 className="panel-title">Learn a local skill</h2>
              <p className="side-copy">
                Add a pathway in tailoring, agriculture, electrical work or another vocational skill —
                the assessment adjusts the curriculum to your level.
              </p>
              <div className="btn-row">
                <button type="button" className="btn btn-primary btn-sm" onClick={() => setPathOpen(true)}>
                  Browse learning paths <Icon name="arrow" size={15} />
                </button>
                <a className="btn btn-ghost btn-sm" href="#/assessment">
                  Skill assessment
                </a>
              </div>
              {latest?.skillId ? (
                <p className="side-fine">
                  Latest path available: {pathById(latest.skillId)?.name ?? latest.skillId} · {latest.level}
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      {pathOpen ? <PathModal onClose={() => setPathOpen(false)} /> : null}
    </>
  )
}