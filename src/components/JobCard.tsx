import { useState } from 'react'
import type { Opportunity } from '../data/jobs'
import { useApp } from '../lib/store'
import { navigate } from '../lib/router'
import { Icon } from './Icons'
import { JobModal } from './JobModal'

export function jobHref(job: Opportunity) {
  return `/jobs/${job.id}`
}

export function JobCard({ job }: { job: Opportunity }) {
  const { learner, user, toggleSavedJob } = useApp()
  const [quickOpen, setQuickOpen] = useState(false)
  const saved = learner.savedJobs.includes(job.id)
  const applied = learner.applications.find((a) => a.opportunityId === job.id)
  const expired = job.availability === 'Expired' || job.availability === 'Closed' || Boolean(job.expiresAt && job.expiresAt < Date.now())
  const externalLink = job.applicationUrl && /^https?:\/\//i.test(job.applicationUrl) ? job.applicationUrl : job.sourceUrl && /^https?:\/\//i.test(job.sourceUrl) ? job.sourceUrl : ''

  function handleSave() {
    if (!user) {
      navigate(`/login?next=${encodeURIComponent(jobHref(job))}`)
      return
    }
    toggleSavedJob(job.id)
  }

  function handleApply() {
    if (!user) {
      navigate(`/login?next=${encodeURIComponent(jobHref(job))}`)
      return
    }
    setQuickOpen(true)
  }

  return (
    <article className="job-card">
      <div className="job-card-top">
        <span className={`job-kind ${job.kind === 'internship' ? 'is-internship' : ''}`}>
          {job.kind === 'internship' ? 'Internship' : job.employment}
        </span>
        {expired ? <span className="chip">Expired</span> : null}
        <button
          type="button"
          className={`save-btn${saved ? ' is-saved' : ''}`}
          aria-pressed={saved}
          aria-label={saved ? `Remove ${job.title} from saved` : `Save ${job.title}`}
          onClick={handleSave}
        >
          <Icon name="star" size={16} />
        </button>
      </div>

      <h3 className="job-title">
        <a href={`#${jobHref(job)}`}>{job.title}</a>
      </h3>
      <p className="job-org">
        <Icon name="building" size={14} /> {job.org}
      </p>

      <ul className="job-facts">
        <li>
          <Icon name="pin" size={14} />{' '}
          {job.district
            ? `${job.district}${job.area && job.area !== job.district ? ` · ${job.area}` : ''}`
            : 'Location not confirmed'}
        </li>
        <li>
          <Icon name={job.workMode === 'Remote' ? 'remote' : 'building'} size={14} /> {job.workMode}
        </li>
        <li>
          <Icon name="cash" size={14} /> {job.salaryLabel}
        </li>
        <li>
          <Icon name="calendar" size={14} /> Apply by {job.deadline}
        </li>
        {job.duration ? (
          <li>
            <Icon name="clock" size={14} /> {job.duration}
          </li>
        ) : null}
      </ul>

      <div className="skill-pills">
        {job.skills.slice(0, 4).map((skill) => (
          <span key={skill} className="skill-pill">
            {skill}
          </span>
        ))}
      </div>

      <div className="job-foot">
        <span className="job-qual">{job.qualification}</span>
        <span className="job-exp">{job.experience}</span>
      </div>

      <div className="card-actions">
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setQuickOpen(true)}>
          View details
        </button>
        {applied ? (
          <a className="btn btn-ghost btn-sm job-applied" href="#/applications">
            <Icon name="check" size={14} /> {applied.status}
          </a>
        ) : externalLink && expired ? (
          <span className="btn btn-ghost btn-sm">Closed</span>
        ) : externalLink ? (
          <a className="btn btn-primary btn-sm" href={externalLink} target="_blank" rel="noreferrer noopener">
            Apply on portal
          </a>
        ) : expired ? (
          <span className="btn btn-ghost btn-sm">Closed</span>
        ) : (
          <button type="button" className="btn btn-primary btn-sm" onClick={handleApply}>
            Apply
          </button>
        )}
      </div>
      <p className="demo-flag">
        {job.portalId
          ? `Connected portal listing · ${job.source ?? 'job portal'}`
          : job.verification === 'sample-dataset'
            ? `Sample dataset listing · ${job.source ?? 'public dataset'}`
            : 'Labelled demo listing for the CONNECT presentation'}
        {job.lastVerified ? ` · checked ${job.lastVerified}` : ''}
      </p>

      {quickOpen ? <JobModal job={job} onClose={() => setQuickOpen(false)} /> : null}
    </article>
  )
}