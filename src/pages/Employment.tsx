import { useState } from 'react'
import { CAREERS } from '../data/careers'
import { isLocalTo, localRelevance } from '../data/locations'
import { useApp } from '../lib/store'
import { SignInPrompt } from './Auth'
import { Icon } from '../components/Icons'
import { DashboardSkeleton, useInitialLoading } from '../components/Skeletons'
import { navigate } from '../lib/router'
import { JobCard } from '../components/JobCard'

export function EmploymentPage() {
  const { user, opportunities, learner } = useApp()
  const [query, setQuery] = useState('')
  const loading = useInitialLoading()

  if (!user) {
    return (
      <SignInPrompt
        title="Your employment dashboard is one sign-in away."
        copy="Sign in to see local jobs and internships, save opportunities, apply and track every application."
        next="/employment"
      />
    )
  }

  if (loading) return <DashboardSkeleton />

  const visible = opportunities.filter((o) => o.published)
  const jobs = visible.filter((o) => o.kind === 'job')
  const internships = visible.filter((o) => o.kind === 'internship')
  const local = visible.filter((o) => isLocalTo(o, user))
  const savedJobs = learner.savedJobs
    .map((id) => visible.find((o) => o.id === id))
    .filter((o): o is NonNullable<typeof o> => Boolean(o))
  const applications = learner.applications
  const interviews = applications.filter((a) => a.status === 'Shortlisted' || a.status === 'Selected')

  const interestSet = new Set(user.interests)
  const recommended = visible
    .filter((o) => !applications.some((a) => a.opportunityId === o.id))
    .map((job) => {
      let score = 0
      if (interestSet.has(job.category)) score += 4
      score += localRelevance(job, user)
      if (job.skills.some((s) => user.skills.includes(s))) score += 3
      if (job.kind === 'internship') score += 0.5
      return { job, score }
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((row) => row.job)

  const skillCounts = new Map<string, number>()
  local.forEach((job) => job.skills.forEach((s) => skillCounts.set(s, (skillCounts.get(s) ?? 0) + 1)))
  const topSkills = Array.from(skillCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)

  function search(e: React.FormEvent) {
    e.preventDefault()
    navigate(`/jobs${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ''}`)
  }

  return (
    <>
      <section className="page-head employment-head">
        <div className="wrap">
          <p className="eyebrow">CONNECT – Employment Information</p>
          <div className="dash-head-row">
            <div>
              <h1 className="page-title">Work near {user.district}.</h1>
              <p className="lede">
                Local jobs, internships and career information — with the skills and courses that lead
                to them.
              </p>
            </div>
            <div className="dash-date">
              <span>
                <Icon name="pin" size={14} /> {user.district}
              </span>
              <span>
                <Icon name="briefcase" size={14} /> {jobs.length} jobs · {internships.length} internships
              </span>
            </div>
          </div>

          <form className="dash-search" onSubmit={search} role="search">
            <Icon name="search" size={19} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search jobs, internships, skills or employers"
              aria-label="Search opportunities"
            />
            <button type="submit" className="btn btn-primary btn-sm">
              Search
            </button>
          </form>
        </div>
      </section>

      <section className="section dash-section">
        <div className="wrap">
          <div className="stat-grid">
            <div className="stat">
              <span className="stat-label">Local opportunities</span>
              <strong>{local.length}</strong>
              <span className="stat-note">in {user.district} district</span>
            </div>
            <div className="stat">
              <span className="stat-label">Saved jobs</span>
              <strong>{savedJobs.length}</strong>
              <span className="stat-note">ready to apply</span>
            </div>
            <div className="stat">
              <span className="stat-label">My applications</span>
              <strong>{applications.length}</strong>
              <span className="stat-note">demo applications</span>
            </div>
            <div className="stat">
              <span className="stat-label">In progress</span>
              <strong>{interviews.length}</strong>
              <span className="stat-note">shortlisted or selected</span>
            </div>
          </div>

          <div className="dash-grid">
            <div className="dash-main">
              <div className="panel">
                <div className="panel-title-row">
                  <h2 className="panel-title">Recommended opportunities</h2>
                  <span className="panel-meta">Based on your interests and district</span>
                </div>
                <div className="job-grid job-grid-3">
                  {recommended.map((job) => (
                    <JobCard key={job.id} job={job} />
                  ))}
                </div>
              </div>

              <div className="panel">
                <div className="panel-title-row">
                  <h2 className="panel-title">Local opportunities</h2>
                  <a className="link-arrow" href={`#/jobs?district=${encodeURIComponent(user.district)}`}>
                    All local roles <Icon name="arrow" size={15} />
                  </a>
                </div>
                {local.length === 0 ? (
                  <p className="side-copy">
                    No roles in {user.district} yet. Remote and nearby-district opportunities are still
                    available.
                  </p>
                ) : (
                  <ul className="opportunity-list">
                    {local.slice(0, 5).map((job) => (
                      <li key={job.id}>
                        <span className={`mini-kind${job.kind === 'internship' ? ' is-internship' : ''}`}>
                          {job.kind === 'internship' ? 'Intern' : 'Job'}
                        </span>
                        <div>
                          <a href={`#/jobs/${job.id}`}>{job.title}</a>
                          <small>
                            {job.org} · {job.area}
                          </small>
                        </div>
                        <span className="opportunity-salary">{job.salaryLabel}</span>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="btn-row">
                  <a className="btn btn-primary btn-sm" href="#/jobs">
                    Browse all jobs
                  </a>
                  <a className="btn btn-ghost btn-sm" href="#/jobs?kind=internship">
                    Browse internships
                  </a>
                </div>
              </div>

              <div className="panel">
                <div className="panel-title-row">
                  <h2 className="panel-title">Career explorer</h2>
                  <a className="link-arrow" href="#/careers">
                    All careers <Icon name="arrow" size={15} />
                  </a>
                </div>
                <p className="panel-intro">
                  See what a role needs, then use “Develop These Skills” to connect straight to matching
                  courses.
                </p>
                <div className="career-grid career-grid-home">
                  {CAREERS.slice(0, 4).map((career) => (
                    <a key={career.id} className="career-tile" href={`#/careers/${career.id}`}>
                      <span className="career-tile-icon">
                        <Icon name="compass" size={18} />
                      </span>
                      <strong>{career.title}</strong>
                      <small>{career.salary}</small>
                      <span className="career-tile-link">
                        Explore <Icon name="arrow" size={13} />
                      </span>
                    </a>
                  ))}
                </div>
              </div>

              <div className="panel">
                <div className="panel-title-row">
                  <h2 className="panel-title">My applications</h2>
                  <a className="link-arrow" href="#/applications">
                    Track all <Icon name="arrow" size={15} />
                  </a>
                </div>
                {applications.length === 0 ? (
                  <div className="empty-inline">
                    <p>No applications yet. Open a role and apply through the demo form.</p>
                    <a className="btn btn-primary btn-sm" href="#/jobs">
                      Find an opportunity
                    </a>
                  </div>
                ) : (
                  <ul className="application-mini">
                    {applications.slice(0, 4).map((application) => {
                      const job = visible.find((o) => o.id === application.opportunityId)
                      return (
                        <li key={application.id}>
                          <div>
                            <a href={job ? `#/jobs/${job.id}` : '#/jobs'}>
                              {job?.title ?? 'Opportunity'}
                            </a>
                            <small>
                              {job?.org} · applied{' '}
                              {new Date(application.appliedAt).toLocaleDateString('en-GB')}
                            </small>
                          </div>
                          <span className={`status status-${application.status.toLowerCase().replace(/\s+/g, '-')}`}>
                            {application.status}
                          </span>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </div>
            </div>

            <aside className="dash-side">
              <div className="panel">
                <h2 className="panel-title">Skills employers ask for</h2>
                <p className="side-copy">Most requested skills in local listings.</p>
                <ul className="skill-frequency">
                  {topSkills.map(([skill, count]) => (
                    <li key={skill}>
                      <span>{skill}</span>
                      <span className="skill-bar">
                        <span style={{ width: `${(count / Math.max(1, topSkills[0][1])) * 100}%` }} />
                      </span>
                      <small>{count}</small>
                    </li>
                  ))}
                </ul>
                <a className="link-arrow" href="#/courses">
                  Find a course that teaches these <Icon name="arrow" size={14} />
                </a>
              </div>

              <div className="panel">
                <h2 className="panel-title">Saved jobs</h2>
                {savedJobs.length === 0 ? (
                  <p className="side-copy">Nothing saved yet. Use the star on an opportunity card.</p>
                ) : (
                  <ul className="saved-list">
                    {savedJobs.map((job) => (
                      <li key={job.id}>
                        <a href={`#/jobs/${job.id}`}>{job.title}</a>
                        <span>
                          {job.org} · {job.salaryLabel}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="panel employment-cta-panel">
                <span className="panel-icon">
                  <Icon name="graduation" size={18} />
                </span>
                <h2 className="panel-title">Missing a skill?</h2>
                <p className="side-copy">
                  Match a role to a course, take the assessment and build a learning path before you
                  apply.
                </p>
                <a className="btn btn-primary btn-sm btn-block" href="#/careers">
                  Open career explorer <Icon name="arrow" size={14} />
                </a>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  )
}