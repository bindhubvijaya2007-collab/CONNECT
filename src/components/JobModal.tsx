import { useState } from 'react'
import type { Opportunity } from '../data/jobs'
import { useApp } from '../lib/store'
import { navigate } from '../lib/router'
import { Icon } from './Icons'
import { Modal } from './Modal'

type Step = 'details' | 'apply' | 'done'

export function JobModal({ job, onClose }: { job: Opportunity; onClose: () => void }) {
  const { user, learner, toggleSavedJob, applyToOpportunity } = useApp()
  const [step, setStep] = useState<Step>('details')
  const [note, setNote] = useState('')
  const [confirmed, setConfirmed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const saved = learner.savedJobs.includes(job.id)
  const application = learner.applications.find((item) => item.opportunityId === job.id)
  const href = `/jobs/${job.id}`

  function requireUser() {
    if (!user) {
      onClose()
      navigate(`/login?next=${encodeURIComponent(href)}`)
      return false
    }
    return true
  }

  async function submit() {
    if (!confirmed) {
      setError('Confirm that this is a demo application before submitting.')
      return
    }
    setBusy(true)
    setError('')
    const result = await applyToOpportunity(job.id, note.trim())
    setBusy(false)
    if (result.ok) setStep('done')
    else setError(result.error ?? 'The application could not be saved.')
  }

  const footer =
    step === 'details' ? (
      <>
        <button
          type="button"
          className={`btn btn-ghost btn-sm${saved ? ' is-saved' : ''}`}
          onClick={() => (requireUser() ? toggleSavedJob(job.id) : undefined)}
        >
          <Icon name="star" size={15} /> {saved ? 'Saved' : 'Save job'}
        </button>
        {application ? (
          <a className="btn btn-primary btn-sm" href="#/applications">
            Track application
          </a>
        ) : (
          <button type="button" className="btn btn-primary btn-sm" onClick={() => (requireUser() ? setStep('apply') : undefined)}>
            Apply now
          </button>
        )}
      </>
    ) : step === 'apply' ? (
      <>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setStep('details')} disabled={busy}>
          Back
        </button>
        <button type="button" className="btn btn-primary btn-sm" onClick={submit} disabled={busy}>
          {busy ? 'Submitting…' : 'Submit application'}
        </button>
      </>
    ) : (
      <>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
          Close
        </button>
        <a className="btn btn-primary btn-sm" href="#/applications">
          View my applications
        </a>
      </>
    )

  return (
    <Modal open onClose={onClose} title={job.title} eyebrow={`${job.org} · ${job.kind === 'internship' ? 'Internship' : job.employment}`} size="lg" footer={footer}>
      {step === 'details' ? (
        <div className="modal-job">
          <p className="detail-body">{job.summary}</p>
          <dl className="modal-facts">
            <div>
              <dt>Organisation</dt>
              <dd>{job.org}</dd>
            </div>
            <div>
              <dt>Location</dt>
              <dd>{job.district ? `${job.area}, ${job.district}` : 'Location not confirmed'}</dd>
            </div>
            <div>
              <dt>Work mode</dt>
              <dd>{job.workMode}</dd>
            </div>
            <div>
              <dt>Salary / stipend</dt>
              <dd>{job.salaryLabel || 'Not disclosed'}</dd>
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
              <dt>Apply by</dt>
              <dd>{job.deadline}</dd>
            </div>
            <div>
              <dt>Source</dt>
              <dd>CONNECT demo opportunity board</dd>
            </div>
          </dl>

          <h3 className="sub-title">Required skills</h3>
          <div className="skill-pills">
            {job.skills.map((skill) => (
              <span key={skill} className="skill-pill">
                {skill}
              </span>
            ))}
          </div>

          <h3 className="sub-title">About the role</h3>
          <p className="detail-body">{job.description}</p>

          <h3 className="sub-title">How to apply</h3>
          <ol className="modal-syllabus">
            {job.applicationSteps.map((item) => (
              <li key={item}>
                <span>{item}</span>
              </li>
            ))}
          </ol>
          <p className="modal-source">
            <Icon name="award" size={14} /> Demo listing. No real employer receives your details.
          </p>
        </div>
      ) : null}

      {step === 'apply' ? (
        <div className="modal-apply">
          <h3 className="sub-title">Review your profile</h3>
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
              <dt>Phone</dt>
              <dd>{user?.phone}</dd>
            </div>
            <div>
              <dt>District</dt>
              <dd>{user?.district || 'Not set'}</dd>
            </div>
          </dl>

          <label className="field">
            <span>Why are you a good fit? (optional)</span>
            <textarea
              rows={4}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="Mention a relevant course, project or your availability."
            />
          </label>
          <p className="modal-note">
            Resume upload is not connected in this prototype. Your profile and note are saved to the database.
          </p>
          <label className="check-inline">
            <input type="checkbox" checked={confirmed} onChange={(event) => setConfirmed(event.target.checked)} />
            <span>I understand this is a demo application for the college presentation.</span>
          </label>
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
          <h3>Application submitted.</h3>
          <p>Your demo application for {job.title} is saved. Track its status from My Applications.</p>
        </div>
      ) : null}

      {step === 'details' ? (
        <p className="modal-note">
          <a href={`#${href}`} onClick={onClose}>
            Open the full opportunity page
          </a>
        </p>
      ) : null}
    </Modal>
  )
}
