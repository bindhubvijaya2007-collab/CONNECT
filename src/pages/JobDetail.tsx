import { useState } from 'react'
import { useApp } from '../lib/store'
import { navigate } from '../lib/router'
import { Icon, categoryIcon } from '../components/Icons'

export function JobDetailPage({ id }: { id: string }) {
  const { opportunities, courses, user, learner, toggleSavedJob, applyToOpportunity } = useApp()
  const job = opportunities.find((o) => o.id === id)
  const [note, setNote] = useState('')
  const [confirmed, setConfirmed] = useState(false)
  const [error, setError] = useState('')
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)

  if (!job) {
    return (
      <section className="section">
        <div className="wrap narrow">
          <p className="eyebrow">Not found</p>
          <h1 className="page-title">That opportunity is no longer listed.</h1>
          <p className="lede">It may have closed. Browse the current openings instead.</p>
          <div className="btn-row">
            <a className="btn btn-primary" href="#/jobs">
              Browse opportunities
            </a>
          </div>
        </div>
      </section>
    )
  }

  const saved = learner.savedJobs.includes(job.id)
  const application = learner.applications.find((a) => a.opportunityId === job.id)
  const expired = job.availability === 'Expired' || job.availability === 'Closed' || Boolean(job.expiresAt && job.expiresAt < Date.now())
  const externalLink =
    job.applicationUrl && /^https?:\/\//i.test(job.applicationUrl)
      ? job.applicationUrl
      : job.sourceUrl && /^https?:\/\//i.test(job.sourceUrl)
        ? job.sourceUrl
        : ''
  const relatedCourses = job.relatedCourseIds
    .map((courseId) => courses.find((c) => c.id === courseId && c.published))
    .filter((c): c is NonNullable<typeof c> => Boolean(c))

  function requireUser() {
    if (!user) {
      navigate(`/login?next=${encodeURIComponent(`/jobs/${job!.id}`)}`)
      return false
    }
    return true
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!requireUser()) return
    if (!confirmed) {
      setError('Confirm that this is a demo application before submitting.')
      return
    }
    setBusy(true)
    const result = await applyToOpportunity(job!.id, note.trim())
    setBusy(false)
    if (!result.ok) {
      setError(result.error ?? 'Could not submit the application.')
      return
    }
    setError('')
    setOpen(false)
  }

  return (
    <>
      <section className="detail-head">
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb">
            <a href="#/jobs">Opportunities</a>
            <Icon name="chevron" size={13} />
            <span>{job.category}</span>
          </nav>

          <div className="detail-head-grid">
            <div>
              <p className="eyebrow">
                {job.kind === 'internship' ? 'Internship' : job.employment} ·{' '}
                {job.portalId ? 'portal listing' : 'demo listing'}
              </p>
              <div className="detail-title-row">
                <span className="course-icon course-icon-lg" aria-hidden="true">
                  <Icon name={categoryIcon(job.category)} size={26} />
                </span>
                <div>
                  <span className="course-cat">{job.category}</span>
                  <h1 className="page-title">{job.title}</h1>
                </div>
              </div>
              <p className="lede">{job.summary}</p>
              <ul className="detail-chips">
                <li className="chip chip-sage">
                  <Icon name="building" size={13} /> {job.org}
                </li>
                <li className="chip">
                  <Icon name="pin" size={13} />{' '}
                  {job.district ? `${job.area}, ${job.district}` : 'Location not confirmed'}
                </li>
                <li className="chip">
                  <Icon name="remote" size={13} /> {job.workMode}
                </li>
                <li className="chip">
                  <Icon name="cash" size={13} /> {job.salaryLabel}
                </li>
                <li className="chip">
                  <Icon name="calendar" size={13} /> Apply by {job.deadline}
                </li>
                {job.duration ? (
                  <li className="chip">
                    <Icon name="clock" size={13} /> {job.duration}
                  </li>
                ) : null}
                <li className="chip">{expired ? 'Expired / closed' : 'Open'}</li>
                {job.verification === 'sample-dataset' ? (
                  <li className="chip">Sample dataset listing</li>
                ) : job.verification === 'portal' ? (
                  <li className="chip chip-blue">Connected portal listing</li>
                ) : (
                  <li className="chip">Demo listing</li>
                )}
              </ul>
              {job.linkStatus === 'unreachable' ? (
                <p className="outdated-warning" role="status">
                  This listing may be outdated: the last automatic link check could not reach the application
                  or source page. The record is kept until it is checked again. Confirm it on the original portal.
                </p>
              ) : null}
            </div>

            <div className="enrol-card">
              <p className="enrol-label">Salary / stipend</p>
              <p className="enrol-price enrol-price-sm">{job.salaryLabel}</p>
              <p className="enrol-line">
                <Icon name="briefcase" size={15} /> {job.employment}
              </p>
              <p className="enrol-line">
                <Icon name="graduation" size={15} /> {job.qualification}
              </p>
              <p className="enrol-line">
                <Icon name="clock" size={15} /> {job.experience}
              </p>

              {application ? (
                <div className="applied-box">
                  <span className={`status status-${application.status.toLowerCase().replace(/\s+/g, '-')}`}>
                    {application.status}
                  </span>
                  <p>Applied on {new Date(application.appliedAt).toLocaleDateString('en-GB')}.</p>
                  <a className="link-arrow" href="#/applications">
                    Track application <Icon name="arrow" size={14} />
                  </a>
                </div>
              ) : expired ? (
                <span className="btn btn-ghost btn-block">This listing is closed</span>
              ) : externalLink ? (
                <a
                  className="btn btn-primary btn-block"
                  href={externalLink}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  Apply on the original portal
                </a>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary btn-block"
                  onClick={() => {
                    if (!requireUser()) return
                    setOpen((v) => !v)
                  }}
                >
                  Apply for this role
                </button>
              )}

              <button
                type="button"
                className={`btn btn-ghost btn-block${saved ? ' is-saved' : ''}`}
                onClick={() => {
                  if (!requireUser()) return
                  toggleSavedJob(job.id)
                }}
              >
                <Icon name="star" size={15} /> {saved ? 'Saved' : 'Save opportunity'}
              </button>
              {externalLink ? (
                <a className="btn btn-ghost btn-block" href={externalLink} target="_blank" rel="noreferrer noopener">
                  <Icon name="arrow" size={15} /> Open original application link
                </a>
              ) : null}
              <p className="enrol-note">
                {externalLink
                  ? 'Apply through the original portal link. CONNECT shows this as a sample or portal listing and does not collect the application.'
                  : expired
                    ? 'This listing is marked expired or closed. It stays visible for reference.'
                    : 'Demo application only. No real employer receives your details.'}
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
                <h2 className="panel-title">About the role</h2>
                <p className="detail-body">{job.description}</p>

                <h3 className="sub-title">Responsibilities</h3>
                <ul className="outcome-list">
                  {job.responsibilities.map((item) => (
                    <li key={item}>
                      <span className="outcome-tick">
                        <Icon name="check" size={14} />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>

                <h3 className="sub-title">Required skills</h3>
                <div className="skill-pills">
                  {job.skills.map((skill) => (
                    <span key={skill} className="skill-pill">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {open ? (
                <div className="panel apply-panel">
                  <h2 className="panel-title">Demo application</h2>
                  <p className="panel-intro">
                    Applying as <strong>{user?.name}</strong> ({user?.email}, {user?.phone}). This
                    form saves a demo application to your account only.
                  </p>
                  <form onSubmit={submit}>
                    {error ? (
                      <p className="form-error" role="alert">
                        {error}
                      </p>
                    ) : null}
                    <label className="field">
                      <span>Why are you a good fit? (optional)</span>
                      <textarea
                        rows={4}
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="Mention the course you completed, a relevant project, or your availability."
                      />
                    </label>
                    <label className="check-inline apply-check">
                      <input
                        type="checkbox"
                        checked={confirmed}
                        onChange={(e) => setConfirmed(e.target.checked)}
                      />
                      <span>I understand this is a demo application for the college presentation.</span>
                    </label>
                    <div className="btn-row">
                      <button type="submit" className="btn btn-primary" disabled={busy}>
                        {busy ? 'Submitting…' : 'Submit application'}
                      </button>
                      <button type="button" className="btn btn-ghost" onClick={() => setOpen(false)}>
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              ) : null}

              <div className="panel">
                <h2 className="panel-title">How to apply</h2>
                <ol className="application-steps">
                  {job.applicationSteps.map((step, i) => (
                    <li key={step}>
                      <span>{String(i + 1).padStart(2, '0')}</span>
                      {step}
                    </li>
                  ))}
                </ol>
                <p className="side-fine">
                  In a real process, keep a copy of your CV, certificates and references ready.
                </p>
              </div>
            </div>

            <aside className="detail-side">
              <div className="panel">
                <h2 className="panel-title">At a glance</h2>
                <dl className="meta-list">
                  <div>
                    <dt>Employer</dt>
                    <dd>{job.org}</dd>
                  </div>
                  <div>
                    <dt>Type</dt>
                    <dd>{job.employment}</dd>
                  </div>
                  <div>
                    <dt>Work mode</dt>
                    <dd>{job.workMode}</dd>
                  </div>
                  <div>
                    <dt>Qualification</dt>
                    <dd>{job.qualification}</dd>
                  </div>
                  <div>
                    <dt>Experience</dt>
                    <dd>{job.experience}</dd>
                  </div>
                  <div>
                    <dt>Deadline</dt>
                    <dd>{job.deadline}</dd>
                  </div>
                  {job.duration ? (
                    <div>
                      <dt>Duration</dt>
                      <dd>{job.duration}</dd>
                    </div>
                  ) : null}
                  <div>
                    <dt>Availability</dt>
                    <dd>{expired ? 'Expired / closed' : 'Open'}</dd>
                  </div>
                  <div>
                    <dt>Last verified</dt>
                    <dd>{job.lastVerified ?? 'Not recorded'}</dd>
                  </div>
                  {job.source ? (
                    <div>
                      <dt>Source</dt>
                      <dd>
                        {job.source}
                        {job.sourceUrl ? (
                          <>
                            {' · '}
                            <a href={job.sourceUrl} target="_blank" rel="noreferrer noopener">
                              Original posting
                            </a>
                          </>
                        ) : null}
                      </dd>
                    </div>
                  ) : null}
                </dl>
              </div>

              <div className="panel panel-quiet">
                <h2 className="panel-title">Close the skill gap</h2>
                <p>
                  These courses teach the skills this role asks for. Take the assessment to see which
                  level to start at.
                </p>
                {relatedCourses.length > 0 ? (
                  <ul className="related-course-list">
                    {relatedCourses.slice(0, 4).map((course) => (
                      <li key={course.id}>
                        <a href={`#/courses/${course.id}`}>{course.title}</a>
                        <span>
                          {course.mode} · {course.fee === 0 ? 'Free' : `₹${course.fee}`}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="side-copy">Browse all courses to find a matching skill area.</p>
                )}
                <a className="btn btn-primary btn-sm btn-block" href="#/courses">
                  Develop these skills
                </a>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  )
}