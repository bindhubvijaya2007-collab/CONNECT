import { useState } from 'react'
import {
  CATEGORIES,
  DISTRICTS,
  ELIGIBILITY_OPTIONS,
  PROVIDERS,
  type Course,
} from '../data/courses'
import {
  EXPERIENCE_LEVELS,
  JOB_CATEGORIES,
  QUALIFICATION_LEVELS,
} from '../data/jobs'
import {
  APPLICATION_STATUSES,
  progressOf,
  useApp,
  type ApplicationStatus,
  type NewCourse,
  type NewJob,
  type Role,
} from '../lib/store'
import { enrollmentModules, enrollmentTitle } from '../lib/learning'
import { ASSESSMENTS } from '../data/assessment'
import { SignInPrompt } from './Auth'
import { Icon } from '../components/Icons'

type Tab = 'overview' | 'courses' | 'jobs' | 'users' | 'enrolments' | 'applications' | 'assessments'

const TABS: [Tab, string][] = [
  ['overview', 'Overview'],
  ['courses', 'Courses'],
  ['jobs', 'Jobs & internships'],
  ['users', 'Users'],
  ['enrolments', 'Enrolments'],
  ['applications', 'Applications'],
  ['assessments', 'Assessments'],
]

const emptyCourse: NewCourse = {
  title: '',
  category: CATEGORIES[0],
  provider: PROVIDERS[0],
  district: DISTRICTS[0].name,
  area: DISTRICTS[0].areas[0],
  mode: 'Offline',
  fee: 0,
  weeks: 8,
  level: 'Beginner',
  eligibility: 'No formal qualification',
  summary: '',
  skills: '',
  topics: '',
}

const emptyJob: NewJob = {
  title: '',
  org: '',
  kind: 'job',
  category: JOB_CATEGORIES[0],
  district: DISTRICTS[0].name,
  workMode: 'On-site',
  employment: 'Full-time',
  salaryMin: 15000,
  salaryLabel: '',
  qualification: '12th pass',
  experience: 'Fresher',
  deadline: 'Open until filled',
  summary: '',
  skills: '',
}

export function AdminPage() {
  const {
    user,
    users,
    catalogue,
    allOpportunities,
    hiddenCourses,
    hiddenJobs,
    allLearners: learners,
    addCourse,
    toggleCoursePublished,
    addJob,
    toggleJobPublished,
    setUserRole,
    adminSetApplicationStatus,
    notify,
  } = useApp()
  const [tab, setTab] = useState<Tab>('overview')
  const [courseForm, setCourseForm] = useState<NewCourse>(emptyCourse)
  const [jobForm, setJobForm] = useState<NewJob>(emptyJob)
  const [courseError, setCourseError] = useState('')
  const [jobError, setJobError] = useState('')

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

  function submitCourse(e: React.FormEvent) {
    e.preventDefault()
    if (courseForm.title.trim().length < 4) {
      setCourseError('Give the course a title of at least four characters.')
      return
    }
    if (courseForm.summary.trim().length < 20) {
      setCourseError('Add a summary of at least 20 characters.')
      return
    }
    addCourse(courseForm)
    setCourseForm(emptyCourse)
    setCourseError('')
  }

  function submitJob(e: React.FormEvent) {
    e.preventDefault()
    if (jobForm.title.trim().length < 3) {
      setJobError('Give the opportunity a title.')
      return
    }
    if (jobForm.org.trim().length < 2) {
      setJobError('Add the employer or organisation name.')
      return
    }
    if (jobForm.summary.trim().length < 20) {
      setJobError('Add a summary of at least 20 characters.')
      return
    }
    addJob(jobForm)
    setJobForm(emptyJob)
    setJobError('')
  }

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
                    {districtCounts.map((row) => (
                      <li key={row.district}>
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
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => setTab('courses')}>
                      <Icon name="plus" size={14} /> Add a course
                    </button>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => setTab('jobs')}>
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
                      </tr>
                    </thead>
                    <tbody>
                      {catalogue.map((course) => {
                        const visible =
                          !hiddenCourses.includes(course.id) && course.published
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
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="admin-side">
                <form className="panel" onSubmit={submitCourse}>
                  <h2 className="panel-title">Add a course</h2>
                  <p className="side-copy">
                    New courses are published immediately and appear in the public catalogue.
                  </p>

                  {courseError ? (
                    <p className="form-error" role="alert">
                      {courseError}
                    </p>
                  ) : null}

                  <label className="field">
                    <span>Course title</span>
                    <input
                      value={courseForm.title}
                      onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })}
                      placeholder="e.g. Bookkeeping for Small Shops"
                      required
                    />
                  </label>

                  <label className="field">
                    <span>Category</span>
                    <select
                      value={courseForm.category}
                      onChange={(e) => setCourseForm({ ...courseForm, category: e.target.value })}
                    >
                      {CATEGORIES.map((category) => (
                        <option key={category}>{category}</option>
                      ))}
                    </select>
                  </label>

                  <label className="field">
                    <span>Provider</span>
                    <select
                      value={courseForm.provider}
                      onChange={(e) => setCourseForm({ ...courseForm, provider: e.target.value })}
                    >
                      {PROVIDERS.map((provider) => (
                        <option key={provider}>{provider}</option>
                      ))}
                    </select>
                  </label>

                  <div className="field-pair">
                    <label className="field">
                      <span>District</span>
                      <select
                        value={courseForm.district}
                        onChange={(e) => {
                          const next = DISTRICTS.find((d) => d.name === e.target.value)
                          setCourseForm({
                            ...courseForm,
                            district: e.target.value,
                            area: next?.areas[0] ?? '',
                          })
                        }}
                      >
                        {DISTRICTS.map((d) => (
                          <option key={d.name}>{d.name}</option>
                        ))}
                      </select>
                    </label>
                    <label className="field">
                      <span>Area</span>
                      <select
                        value={courseForm.area}
                        onChange={(e) => setCourseForm({ ...courseForm, area: e.target.value })}
                      >
                        {(DISTRICTS.find((d) => d.name === courseForm.district)?.areas ?? []).map((area) => (
                          <option key={area}>{area}</option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <div className="field-pair">
                    <label className="field">
                      <span>Mode</span>
                      <select
                        value={courseForm.mode}
                        onChange={(e) =>
                          setCourseForm({ ...courseForm, mode: e.target.value as Course['mode'] })
                        }
                      >
                        <option>Offline</option>
                        <option>Online</option>
                        <option>Hybrid</option>
                      </select>
                    </label>
                    <label className="field">
                      <span>Level</span>
                      <select
                        value={courseForm.level}
                        onChange={(e) =>
                          setCourseForm({ ...courseForm, level: e.target.value as Course['level'] })
                        }
                      >
                        <option>Beginner</option>
                        <option>Intermediate</option>
                        <option>Advanced</option>
                      </select>
                    </label>
                  </div>

                  <div className="field-pair">
                    <label className="field">
                      <span>Weeks</span>
                      <input
                        type="number"
                        min={1}
                        max={52}
                        value={courseForm.weeks}
                        onChange={(e) =>
                          setCourseForm({ ...courseForm, weeks: Number(e.target.value) })
                        }
                      />
                    </label>
                    <label className="field">
                      <span>Fee (₹, 0 = free)</span>
                      <input
                        type="number"
                        min={0}
                        step={100}
                        value={courseForm.fee}
                        onChange={(e) =>
                          setCourseForm({ ...courseForm, fee: Number(e.target.value) })
                        }
                      />
                    </label>
                  </div>

                  <label className="field">
                    <span>Eligibility</span>
                    <select
                      value={courseForm.eligibility}
                      onChange={(e) => setCourseForm({ ...courseForm, eligibility: e.target.value })}
                    >
                      {ELIGIBILITY_OPTIONS.map((option) => (
                        <option key={option}>{option}</option>
                      ))}
                    </select>
                  </label>

                  <label className="field">
                    <span>Summary</span>
                    <textarea
                      rows={3}
                      value={courseForm.summary}
                      onChange={(e) => setCourseForm({ ...courseForm, summary: e.target.value })}
                      placeholder="What the learner will be able to do."
                      required
                    />
                  </label>

                  <label className="field">
                    <span>Skills (comma separated)</span>
                    <input
                      value={courseForm.skills}
                      onChange={(e) => setCourseForm({ ...courseForm, skills: e.target.value })}
                      placeholder="Measurements, Machine stitching, Finishing"
                    />
                  </label>

                  <label className="field">
                    <span>Modules / topics (one per line)</span>
                    <textarea
                      rows={4}
                      value={courseForm.topics}
                      onChange={(e) => setCourseForm({ ...courseForm, topics: e.target.value })}
                      placeholder={'Safety and tools\nCore technique\nGuided project'}
                    />
                  </label>

                  <button type="submit" className="btn btn-primary btn-block">
                    <Icon name="plus" size={16} /> Add course
                  </button>
                </form>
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
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="admin-side">
                <form className="panel" onSubmit={submitJob}>
                  <h2 className="panel-title">Add an opportunity</h2>
                  <p className="side-copy">
                    Demo listings are labelled as demo throughout the portal.
                  </p>

                  {jobError ? (
                    <p className="form-error" role="alert">
                      {jobError}
                    </p>
                  ) : null}

                  <label className="field">
                    <span>Job title</span>
                    <input
                      value={jobForm.title}
                      onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })}
                      placeholder="e.g. Accounts Assistant"
                      required
                    />
                  </label>

                  <label className="field">
                    <span>Organization</span>
                    <input
                      value={jobForm.org}
                      onChange={(e) => setJobForm({ ...jobForm, org: e.target.value })}
                      placeholder="Local employer name"
                      required
                    />
                  </label>

                  <div className="field-pair">
                    <label className="field">
                      <span>Kind</span>
                      <select
                        value={jobForm.kind}
                        onChange={(e) =>
                          setJobForm({
                            ...jobForm,
                            kind: e.target.value as NewJob['kind'],
                            employment: e.target.value === 'internship' ? 'Internship' : 'Full-time',
                          })
                        }
                      >
                        <option value="job">Job</option>
                        <option value="internship">Internship</option>
                      </select>
                    </label>
                    <label className="field">
                      <span>Work mode</span>
                      <select
                        value={jobForm.workMode}
                        onChange={(e) =>
                          setJobForm({ ...jobForm, workMode: e.target.value as NewJob['workMode'] })
                        }
                      >
                        <option>On-site</option>
                        <option>Hybrid</option>
                        <option>Remote</option>
                      </select>
                    </label>
                  </div>

                  <div className="field-pair">
                    <label className="field">
                      <span>Category</span>
                      <select
                        value={jobForm.category}
                        onChange={(e) => setJobForm({ ...jobForm, category: e.target.value })}
                      >
                        {JOB_CATEGORIES.map((category) => (
                          <option key={category}>{category}</option>
                        ))}
                      </select>
                    </label>
                    <label className="field">
                      <span>District</span>
                      <select
                        value={jobForm.district}
                        onChange={(e) => setJobForm({ ...jobForm, district: e.target.value })}
                      >
                        {DISTRICTS.map((d) => (
                          <option key={d.name}>{d.name}</option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <div className="field-pair">
                    <label className="field">
                      <span>Employment type</span>
                      <select
                        value={jobForm.employment}
                        onChange={(e) =>
                          setJobForm({
                            ...jobForm,
                            employment: e.target.value as NewJob['employment'],
                          })
                        }
                      >
                        <option>Full-time</option>
                        <option>Part-time</option>
                        <option>Internship</option>
                      </select>
                    </label>
                    <label className="field">
                      <span>Salary / stipend (₹ min)</span>
                      <input
                        type="number"
                        min={0}
                        step={500}
                        value={jobForm.salaryMin}
                        onChange={(e) =>
                          setJobForm({ ...jobForm, salaryMin: Number(e.target.value) })
                        }
                      />
                    </label>
                  </div>

                  <label className="field">
                    <span>Salary label</span>
                    <input
                      value={jobForm.salaryLabel}
                      onChange={(e) => setJobForm({ ...jobForm, salaryLabel: e.target.value })}
                      placeholder="₹15,000–₹20,000 / month"
                    />
                  </label>

                  <div className="field-pair">
                    <label className="field">
                      <span>Qualification</span>
                      <select
                        value={jobForm.qualification}
                        onChange={(e) => setJobForm({ ...jobForm, qualification: e.target.value })}
                      >
                        {QUALIFICATION_LEVELS.map((option) => (
                          <option key={option}>{option}</option>
                        ))}
                      </select>
                    </label>
                    <label className="field">
                      <span>Experience</span>
                      <select
                        value={jobForm.experience}
                        onChange={(e) => setJobForm({ ...jobForm, experience: e.target.value })}
                      >
                        {EXPERIENCE_LEVELS.map((option) => (
                          <option key={option}>{option}</option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <label className="field">
                    <span>Application deadline</span>
                    <input
                      value={jobForm.deadline}
                      onChange={(e) => setJobForm({ ...jobForm, deadline: e.target.value })}
                    />
                  </label>

                  <label className="field">
                    <span>Summary</span>
                    <textarea
                      rows={3}
                      value={jobForm.summary}
                      onChange={(e) => setJobForm({ ...jobForm, summary: e.target.value })}
                      required
                    />
                  </label>

                  <label className="field">
                    <span>Skills (comma separated)</span>
                    <input
                      value={jobForm.skills}
                      onChange={(e) => setJobForm({ ...jobForm, skills: e.target.value })}
                      placeholder="Customer service, Billing"
                    />
                  </label>

                  <button type="submit" className="btn btn-primary btn-block">
                    <Icon name="plus" size={16} /> Add opportunity
                  </button>
                </form>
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
    </>
  )
}