import { useState } from 'react'
import { CATEGORIES, DISTRICTS, PROVIDERS, type Course } from '../data/courses'
import type { Opportunity } from '../data/jobs'
import {
  APPLICATION_STATUSES,
  progressOf,
  useApp,
  type ApplicationStatus,
  type Role,
} from '../lib/store'
import { enrollmentModules, enrollmentTitle } from '../lib/learning'
import { ASSESSMENTS } from '../data/assessment'
import { SignInPrompt } from './Auth'
import { Icon } from '../components/Icons'
import { AdminCourseModal } from '../components/AdminCourseModal'
import { AdminJobModal } from '../components/AdminJobModal'
import { AdminDatasets } from './AdminDatasets'
import { AdminPortals } from './AdminPortals'
import { AdminUpdates } from './AdminUpdates'

type Tab = 'overview' | 'courses' | 'jobs' | 'datasets' | 'portals' | 'updates' | 'users' | 'enrolments' | 'applications' | 'assessments'

const TABS: [Tab, string][] = [
  ['overview', 'Overview'],
  ['courses', 'Courses'],
  ['jobs', 'Jobs & internships'],
  ['portals', 'Job portals'],
  ['updates', 'Daily updates'],
  ['datasets', 'Datasets'],
  ['users', 'Users'],
  ['enrolments', 'Enrolments'],
  ['applications', 'Applications'],
  ['assessments', 'Assessments'],
]

export function AdminPage() {
  const {
    user,
    users,
    catalogue,
    allOpportunities,
    hiddenCourses,
    hiddenJobs,
    allLearners: learners,
    toggleCoursePublished,
    toggleJobPublished,
    setUserRole,
    adminSetApplicationStatus,
    notify,
  } = useApp()
  const [tab, setTab] = useState<Tab>('overview')
  const [courseModal, setCourseModal] = useState<{ open: boolean; course?: Course }>({ open: false })
  const [jobModal, setJobModal] = useState<{ open: boolean; job?: Opportunity }>({ open: false })

  if (!user) {
    return (
      <SignInPrompt
        title="Admin dashboard"
        copy="Sign in with the demo admin account to manage the catalogue, opportunities, learners and applications."
        next="/admin"
      />
    )
  }

  if (user.role !== 'admin') {
    return (
      <section className="section">
        <div className="wrap narrow">
          <div className="prompt-card">
            <span className="prompt-icon">
              <Icon name="lock" size={22} />
            </span>
            <p className="eyebrow">Restricted</p>
            <h1 className="page-title">This dashboard is for programme staff.</h1>
            <p className="lede">
              You are signed in as {user.name} ({user.role}). Use the demo admin account to preview
              management tools.
            </p>
            <div className="btn-row">
              <a className="btn btn-primary" href="#/skills">
                Back to your dashboard
              </a>
              <a className="btn btn-ghost" href="#/login?next=%2Fadmin">
                Switch account
              </a>
            </div>
            <p className="prompt-hint">Demo admin: admin@connect.app / admin123</p>
          </div>
        </div>
      </section>
    )
  }

  const jobs = allOpportunities.filter((o) => o.kind === 'job')
  const internships = allOpportunities.filter((o) => o.kind === 'internship')
  const allEnrolments = learners.flatMap(({ user: learnerUser, learner }) =>
    learner.enrollments.map((enrollment) => {
      const modules = enrollmentModules(enrollment, catalogue)
      return {
        learnerUser,
        enrollment,
        modules,
        title: enrollmentTitle(enrollment, catalogue),
        progress: progressOf(enrollment, modules),
      }
    }),
  )
  const allApplications = learners.flatMap(({ user: learnerUser, learner }) =>
    learner.applications.map((application) => ({ learnerUser, application })),
  )
  const allResults = learners.flatMap(({ user: learnerUser, learner }) =>
    learner.results.map((result) => ({ learnerUser, result })),
  )
  const activeLearners = learners.filter(({ learner }) => learner.enrollments.length > 0).length
  const completed = allEnrolments.filter((row) => row.progress === 100).length
  const localCourses = catalogue.filter((c) => c.mode !== 'Online').length

  const categoryCounts = CATEGORIES.map((category) => ({
    category,
    count: catalogue.filter((c) => c.category === category).length,
  }))
    .filter((row) => row.count > 0)
    .sort((a, b) => b.count - a.count)
  const maxCategory = Math.max(1, ...categoryCounts.map((row) => row.count))

  const districtCounts = DISTRICTS.map((d) => ({
    district: d.name,
    courses: catalogue.filter((c) => c.district === d.name && c.mode !== 'Online').length,
  }))

  function changeUserRole(targetId: string, role: Role) {
    if (targetId === user!.id) {
      notify('You cannot change your own role in this demo.', 'error')
      return
    }
    setUserRole(targetId, role)
  }

  return (
    <>
      <section className="page-head admin-head">
        <div className="wrap">
          <p className="eyebrow">CONNECT · Programme admin</p>
          <div className="page-head-row">
            <div>
              <h1 className="page-title">Admin dashboard</h1>
              <p className="lede">
                Manage courses, learning catalogues, opportunities, learners, enrolments and
                applications. All records are demo data for the presentation.
              </p>
            </div>
            <div className="admin-id">
              <span className="avatar avatar-sm">
                {user.name.split(' ').map((p) => p[0]).slice(0, 2).join('')}
              </span>
              <div>
                <strong>{user.name}</strong>
                <small>{user.email}</small>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section dash-section">
        <div className="wrap">
          <div className="stat-grid admin-stat-grid">
            <div className="stat">
              <span className="stat-label">Total users</span>
              <strong>{users.length}</strong>
              <span className="stat-note">{activeLearners} active learners</span>
            </div>
            <div className="stat">
              <span className="stat-label">Total courses</span>
              <strong>{catalogue.length}</strong>
              <span className="stat-note">{localCourses} local / in-person</span>
            </div>
            <div className="stat">
              <span className="stat-label">Enrolments</span>
              <strong>{allEnrolments.length}</strong>
              <span className="stat-note">{completed} courses / paths completed</span>
            </div>
            <div className="stat">
              <span className="stat-label">Jobs &amp; internships</span>
              <strong>{jobs.length + internships.length}</strong>
              <span className="stat-note">{jobs.length} jobs · {internships.length} internships</span>
            </div>
            <div className="stat">
              <span className="stat-label">Applications</span>
              <strong>{allApplications.length}</strong>
              <span className="stat-note">demo applications</span>
            </div>
          </div>

          <div className="tabs admin-tabs" role="tablist" aria-label="Admin sections">
            {TABS.map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={tab === key}
                className={`tab${tab === key ? ' is-active' : ''}`}
                onClick={() => setTab(key)}
              >
                {label}
              </button>
            ))}
          </div>

          {tab === 'datasets' ? <AdminDatasets /> : null}
          {tab === 'portals' ? <AdminPortals /> : null}
          {tab === 'updates' ? <AdminUpdates /> : null}

          {tab === 'overview' ? (
            <div className="admin-overview">
              <div className="panel">
                <div className="panel-title-row">
                  <h2 className="panel-title">Catalogue by category</h2>
                  <span className="panel-meta">{categoryCounts.length} active categories</span>
                </div>
                <ul className="bar-chart">
                  {categoryCounts.map((row) => (
                    <li key={row.category}>
                      <span className="bar-label">{row.category}</span>
                      <span className="bar-track">
                        <span style={{ width: `${(row.count / maxCategory) * 100}%` }} />
                      </span>
                      <span className="bar-value">{row.count}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="admin-overview-side">
                <div className="panel">
                  <h2 className="panel-title">Local coverage</h2>
                  <ul className="coverage-list">
                    {districtCounts.map((row, index) => (
                      <li key={`${row.district}-${index}`}>
                        <span>{row.district}</span>
                        <strong>{row.courses}</strong>
                        <small>in-person courses</small>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="panel">
                  <h2 className="panel-title">Providers &amp; locations</h2>
                  <p className="side-copy">
                    {PROVIDERS.length} course providers across {DISTRICTS.length} districts. Providers and
                    locations are managed through the course form.
                  </p>
                  <div className="skill-pills">
                    {PROVIDERS.slice(0, 8).map((provider) => (
                      <span key={provider} className="skill-pill">
                        {provider}
                      </span>
                    ))}
                  </div>
                  <p className="side-fine">
                    {DISTRICTS.length} districts · {DISTRICTS.reduce((n, d) => n + d.areas.length, 0)} areas
                  </p>
                </div>

                <div className="panel">
                  <h2 className="panel-title">Quick actions</h2>
                  <div className="quick-actions">
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => setCourseModal({ open: true })}
                    >
                      <Icon name="plus" size={14} /> Add a course
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => setJobModal({ open: true })}
                    >
                      <Icon name="plus" size={14} /> Add a job
                    </button>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => setTab('applications')}>
                      Review applications
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          {tab === 'courses' ? (
            <div className="admin-layout">
              <div className="panel">
                <div className="panel-title-row">
                  <h2 className="panel-title">Course catalogue</h2>
                  <span className="panel-meta">{catalogue.length} total</span>
                </div>
                <div className="table-wrap">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Course</th>
                        <th>Category</th>
                        <th>District</th>
                        <th>Fee</th>
                        <th>Visible</th>
                        <th />
                      </tr>
                    </thead>
                    <tbody>
                      {catalogue.map((course) => {
                        const visible = !hiddenCourses.includes(course.id) && course.published
                        return (
                          <tr key={course.id}>
                            <td>
                              <a className="table-link" href={`#/courses/${course.id}`}>
                                {course.title}
                              </a>
                              <span className="table-sub">
                                {course.level} · {course.weeks} weeks · {course.mode}
                              </span>
                            </td>
                            <td>{course.category}</td>
                            <td>{course.district}</td>
                            <td>{course.fee === 0 ? 'Free' : `₹${course.fee}`}</td>
                            <td>
                              <button
                                type="button"
                                role="switch"
                                aria-checked={visible}
                                aria-label={`${visible ? 'Hide' : 'Publish'} ${course.title}`}
                                className={`switch${visible ? ' is-on' : ''}`}
                                onClick={() => toggleCoursePublished(course.id)}
                              >
                                <span />
                              </button>
                            </td>
                            <td>
                              <button
                                type="button"
                                className="link-btn"
                                onClick={() => setCourseModal({ open: true, course })}
                                aria-label={`Edit ${course.title}`}
                              >
                                Edit
                              </button>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="admin-side">
                <div className="panel">
                  <h2 className="panel-title">Course catalogue actions</h2>
                  <p className="side-copy">
                    Add a course or edit any record. Changes save to the database and the public
                    catalogue updates at once.
                  </p>
                  <button
                    type="button"
                    className="btn btn-primary btn-block"
                    onClick={() => setCourseModal({ open: true })}
                  >
                    <Icon name="plus" size={16} /> Add a course
                  </button>
                  <p className="side-fine">
                    {catalogue.length} courses · {localCourses} in-person ·{' '}
                    {catalogue.filter((c) => c.mode === 'Online').length} online
                  </p>
                </div>
              </div>
            </div>
          ) : null}

          {tab === 'jobs' ? (
            <div className="admin-layout">
              <div className="panel">
                <div className="panel-title-row">
                  <h2 className="panel-title">Jobs &amp; internships</h2>
                  <span className="panel-meta">{allOpportunities.length} total</span>
                </div>
                <div className="table-wrap">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Role</th>
                        <th>Category</th>
                        <th>Type</th>
                        <th>District</th>
                        <th>Visible</th>
                        <th />
                      </tr>
                    </thead>
                    <tbody>
                      {allOpportunities.map((job) => {
                        const visible = !hiddenJobs.includes(job.id) && job.published
                        return (
                          <tr key={job.id}>
                            <td>
                              <a className="table-link" href={`#/jobs/${job.id}`}>
                                {job.title}
                              </a>
                              <span className="table-sub">{job.org}</span>
                            </td>
                            <td>{job.category}</td>
                            <td>{job.kind === 'internship' ? 'Internship' : job.employment}</td>
                            <td>{job.district}</td>
                            <td>
                              <button
                                type="button"
                                role="switch"
                                aria-checked={visible}
                                aria-label={`${visible ? 'Hide' : 'Publish'} ${job.title}`}
                                className={`switch${visible ? ' is-on' : ''}`}
                                onClick={() => toggleJobPublished(job.id)}
                              >
                                <span />
                              </button>
                            </td>
                            <td>
                              <button
                                type="button"
                                className="link-btn"
                                onClick={() => setJobModal({ open: true, job })}
                                aria-label={`Edit ${job.title}`}
                              >
                                Edit
                              </button>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="admin-side">
                <div className="panel">
                  <h2 className="panel-title">Opportunity actions</h2>
                  <p className="side-copy">
                    Add a job or internship, or edit an existing listing. Demo listings stay
                    labelled as demo throughout the portal.
                  </p>
                  <button
                    type="button"
                    className="btn btn-primary btn-block"
                    onClick={() => setJobModal({ open: true })}
                  >
                    <Icon name="plus" size={16} /> Add an opportunity
                  </button>
                  <p className="side-fine">
                    {jobs.length} jobs · {internships.length} internships
                  </p>
                </div>
              </div>
            </div>
          ) : null}

          {tab === 'users' ? (
            <div className="panel">
              <div className="panel-title-row">
                <h2 className="panel-title">User accounts</h2>
                <span className="panel-meta">{users.length} users</span>
              </div>
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>District</th>
                      <th>Education</th>
                      <th>Enrolments</th>
                      <th>Role</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => {
                      const data = learners.find((row) => row.user.id === u.id)?.learner
                      return (
                        <tr key={u.id}>
                          <td>
                            <strong className="table-strong">{u.name}</strong>
                            <span className="table-sub">
                              Joined{' '}
                              {new Date(u.createdAt).toLocaleDateString('en-GB', {
                                month: 'short',
                                year: 'numeric',
                              })}
                            </span>
                          </td>
                          <td>{u.email}</td>
                          <td>{u.district}</td>
                          <td>{u.education}</td>
                          <td>{data?.enrollments.length ?? 0}</td>
                          <td>
                            <span className={`chip ${u.role === 'admin' ? 'chip-teal' : 'chip-sage'}`}>
                              {u.role}
                            </span>
                          </td>
                          <td>
                            <button
                              type="button"
                              className="link-btn"
                              disabled={u.id === user.id}
                              onClick={() =>
                                changeUserRole(u.id, u.role === 'admin' ? 'learner' : 'admin')
                              }
                            >
                              {u.id === user.id
                                ? 'You'
                                : u.role === 'admin'
                                  ? 'Make learner'
                                  : 'Make admin'}
                            </button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : null}

          {tab === 'enrolments' ? (
            <div className="panel">
              <div className="panel-title-row">
                <h2 className="panel-title">Enrolments &amp; progress</h2>
                <span className="panel-meta">{allEnrolments.length} enrolments</span>
              </div>
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Learner</th>
                      <th>Course / path</th>
                      <th>Type</th>
                      <th>Started</th>
                      <th>Progress</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allEnrolments.map((row) => (
                      <tr key={`${row.learnerUser.id}-${row.enrollment.refType}-${row.enrollment.refId}`}>
                        <td>
                          <strong className="table-strong">{row.learnerUser.name}</strong>
                          <span className="table-sub">{row.learnerUser.district}</span>
                        </td>
                        <td>{row.title}</td>
                        <td>
                          <span className={`chip ${row.enrollment.refType === 'path' ? 'chip-blue' : ''}`}>
                            {row.enrollment.refType === 'path'
                              ? `${row.enrollment.level ?? 'Beginner'} path`
                              : 'Course'}
                          </span>
                        </td>
                        <td>
                          {new Date(row.enrollment.startedAt).toLocaleDateString('en-GB', {
                            day: 'numeric',
                            month: 'short',
                          })}
                        </td>
                        <td>
                          <div className="table-progress">
                            <div className="progress">
                              <span style={{ width: `${row.progress}%` }} />
                            </div>
                            <span>{row.progress}%</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : null}

          {tab === 'applications' ? (
            <div className="panel">
              <div className="panel-title-row">
                <h2 className="panel-title">Applications</h2>
                <span className="panel-meta">{allApplications.length} demo applications</span>
              </div>
              {allApplications.length === 0 ? (
                <p className="side-copy">No applications yet.</p>
              ) : (
                <div className="table-wrap">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Applicant</th>
                        <th>Role</th>
                        <th>Organization</th>
                        <th>Applied</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {allApplications.map(({ learnerUser, application }) => {
                        const job = allOpportunities.find((o) => o.id === application.opportunityId)
                        return (
                          <tr key={application.id}>
                            <td>
                              <strong className="table-strong">{learnerUser.name}</strong>
                              <span className="table-sub">{learnerUser.email}</span>
                            </td>
                            <td>{job?.title ?? 'Removed opportunity'}</td>
                            <td>{job?.org ?? '—'}</td>
                            <td>
                              {new Date(application.appliedAt).toLocaleDateString('en-GB', {
                                day: 'numeric',
                                month: 'short',
                              })}
                            </td>
                            <td>
                              <select
                                className="status-select"
                                value={application.status}
                                aria-label={`Status for ${learnerUser.name}'s application`}
                                onChange={(e) =>
                                  adminSetApplicationStatus(
                                    learnerUser.id,
                                    application.id,
                                    e.target.value as ApplicationStatus,
                                  )
                                }
                              >
                                {APPLICATION_STATUSES.map((status) => (
                                  <option key={status}>{status}</option>
                                ))}
                              </select>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ) : null}

          {tab === 'assessments' ? (
            <div className="panel">
              <div className="panel-title-row">
                <h2 className="panel-title">Assessment results</h2>
                <span className="panel-meta">{allResults.length} results</span>
              </div>
              {allResults.length === 0 ? (
                <p className="side-copy">No assessment results yet.</p>
              ) : (
                <div className="table-wrap">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Learner</th>
                        <th>Skill</th>
                        <th>Score</th>
                        <th>Level</th>
                        <th>Taken</th>
                      </tr>
                    </thead>
                    <tbody>
                      {allResults.map(({ learnerUser, result }) => {
                        const assessment = ASSESSMENTS.find((a) => a.id === result.skillId)
                        return (
                          <tr key={`${learnerUser.id}-${result.skillId}-${result.takenAt}`}>
                            <td>
                              <strong className="table-strong">{learnerUser.name}</strong>
                              <span className="table-sub">{learnerUser.district}</span>
                            </td>
                            <td>{assessment?.name ?? result.skillId}</td>
                            <td>{result.pct}%</td>
                            <td>
                              <span className="chip chip-sage">{result.level}</span>
                            </td>
                            <td>
                              {new Date(result.takenAt).toLocaleDateString('en-GB', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              })}
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ) : null}
        </div>
      </section>

      {courseModal.open ? (
        <AdminCourseModal course={courseModal.course} onClose={() => setCourseModal({ open: false })} />
      ) : null}
      {jobModal.open ? (
        <AdminJobModal job={jobModal.job} onClose={() => setJobModal({ open: false })} />
      ) : null}
    </>
  )
}
