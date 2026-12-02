import { APPLICATION_STATUSES } from '../lib/store'
import { useApp } from '../lib/store'
import { SignInPrompt } from './Auth'
import { Icon } from '../components/Icons'

export function ApplicationsPage() {
  const { user, learner, opportunities } = useApp()

  if (!user) {
    return (
      <SignInPrompt
        title="Track every application."
        copy="Sign in to see the opportunities you applied for, the date you applied and the current demo status."
        next="/applications"
      />
    )
  }

  const visible = opportunities.filter((o) => o.published)

  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <p className="eyebrow">CONNECT – Employment Information</p>
          <h1 className="page-title">My Applications</h1>
          <p className="lede">
            Every demo application in one place, with its current status. Statuses are updated by the
            programme admin in the admin dashboard.
          </p>
        </div>
      </section>

      <section className="section section-tight">
        <div className="wrap">
          <div className="status-legend">
            {APPLICATION_STATUSES.map((status) => (
              <span key={status} className={`status status-${status.toLowerCase().replace(/\s+/g, '-')}`}>
                {status}
              </span>
            ))}
          </div>

          {learner.applications.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">
                <Icon name="briefcase" size={22} />
              </span>
              <h2>No applications yet.</h2>
              <p>Find a job or internship that matches your skills and apply through the demo form.</p>
              <a className="btn btn-primary" href="#/jobs">
                Browse opportunities
              </a>
            </div>
          ) : (
            <div className="application-table">
              <div className="application-table-head">
                <span>Role</span>
                <span>Organization</span>
                <span>Applied</span>
                <span>Status</span>
                <span />
              </div>
              {learner.applications.map((application) => {
                const job = visible.find((o) => o.id === application.opportunityId)
                return (
                  <div className="application-row" key={application.id}>
                    <div className="application-role">
                      <strong>{job?.title ?? 'Opportunity removed'}</strong>
                      <small>{job?.district ?? '—'}{job?.kind === 'internship' ? ' · Internship' : ''}</small>
                    </div>
                    <span>{job?.org ?? '—'}</span>
                    <span>
                      {new Date(application.appliedAt).toLocaleDateString('en-GB', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                    <span>
                      <span className={`status status-${application.status.toLowerCase().replace(/\s+/g, '-')}`}>
                        {application.status}
                      </span>
                    </span>
                    <span>
                      {job ? (
                        <a className="link-btn" href={`#/jobs/${job.id}`}>
                          View role
                        </a>
                      ) : null}
                    </span>
                    {application.note ? (
                      <p className="application-note">
                        <strong>Your note:</strong> {application.note}
                      </p>
                    ) : null}
                  </div>
                )
              })}
            </div>
          )}

          <div className="panel panel-quiet applications-note">
            <h2 className="panel-title">About these statuses</h2>
            <p>
              Applications start as <strong>Submitted</strong>. The demo admin can move them to Under
              Review, Shortlisted, Selected or Rejected. Every application and status on this page is
              demo data for the CONNECT presentation — no real employer is involved.
            </p>
            <a className="link-arrow" href="#/employment">
              Back to employment dashboard <Icon name="arrow" size={15} />
            </a>
          </div>
        </div>
      </section>
    </>
  )
}