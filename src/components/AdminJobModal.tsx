import { useState } from 'react'
import { DISTRICTS } from '../data/courses'
import {
  EXPERIENCE_LEVELS,
  JOB_CATEGORIES,
  QUALIFICATION_LEVELS,
  type Opportunity,
} from '../data/jobs'
import { useApp, type NewJob } from '../lib/store'
import { Icon } from './Icons'
import { Modal } from './Modal'

function blank(): NewJob {
  return {
    title: '',
    org: '',
    kind: 'job',
    category: JOB_CATEGORIES[0],
    district: 'Multiple locations',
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
}

function fromJob(job: Opportunity): NewJob {
  return {
    title: job.title,
    org: job.org,
    kind: job.kind,
    category: job.category,
    district: job.district || 'Multiple locations',
    workMode: job.workMode,
    employment: job.employment,
    salaryMin: job.salaryMin,
    salaryLabel: job.salaryLabel,
    qualification: job.qualification,
    experience: job.experience,
    deadline: job.deadline,
    summary: job.summary,
    skills: job.skills.join(', '),
  }
}

/**
 * Add or edit a job or internship in a dialog. Saves to the backend and
 * refreshes the opportunity board.
 */
export function AdminJobModal({ job, onClose }: { job?: Opportunity; onClose: () => void }) {
  const { addJob, updateJob } = useApp()
  const [form, setForm] = useState<NewJob>(job ? fromJob(job) : blank())
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  // A demo listing without a confirmed district keeps that label as an option.
  const districtNames = DISTRICTS.map((item) => item.name)
  const districts = districtNames.includes(form.district)
    ? districtNames
    : [form.district, ...districtNames]

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    if (form.title.trim().length < 3) {
      setError('Give the opportunity a title.')
      return
    }
    if (form.org.trim().length < 2) {
      setError('Add the employer or organisation name.')
      return
    }
    if (form.summary.trim().length < 20) {
      setError('Add a summary of at least 20 characters.')
      return
    }
    setBusy(true)
    setError('')
    const result = job ? await updateJob(job.id, form) : await addJob(form)
    setBusy(false)
    if (result.ok) onClose()
    else setError(result.error ?? 'The opportunity could not be saved.')
  }

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      eyebrow={job ? 'Edit opportunity' : 'New opportunity'}
      title={job ? job.title : 'Add an opportunity'}
      footer={
        <>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button type="submit" form="admin-job-form" className="btn btn-primary btn-sm" disabled={busy}>
            {busy ? 'Saving…' : job ? 'Save changes' : 'Add opportunity'}{' '}
            <Icon name={job ? 'check' : 'plus'} size={15} />
          </button>
        </>
      }
    >
      <form id="admin-job-form" className="modal-form" onSubmit={submit}>
        <p className="modal-note">
          {job
            ? 'Changes are saved to the database immediately.'
            : 'Demo listings are labelled as demo throughout the portal.'}
        </p>

        {error ? (
          <p className="form-error" role="alert">
            {error}
          </p>
        ) : null}

        <label className="field">
          <span>Job title</span>
          <input
            value={form.title}
            onChange={(event) => setForm({ ...form, title: event.target.value })}
            placeholder="e.g. Accounts Assistant"
            required
          />
        </label>

        <label className="field">
          <span>Organization</span>
          <input
            value={form.org}
            onChange={(event) => setForm({ ...form, org: event.target.value })}
            placeholder="Local employer name"
            required
          />
        </label>

        <div className="field-pair">
          <label className="field">
            <span>Kind</span>
            <select
              value={form.kind}
              onChange={(event) =>
                setForm({
                  ...form,
                  kind: event.target.value as NewJob['kind'],
                  employment: event.target.value === 'internship' ? 'Internship' : 'Full-time',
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
              value={form.workMode}
              onChange={(event) => setForm({ ...form, workMode: event.target.value as NewJob['workMode'] })}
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
            <select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>
              {JOB_CATEGORIES.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>District</span>
            <select value={form.district} onChange={(event) => setForm({ ...form, district: event.target.value })}>
              {districts.map((name, index) => (
                <option key={`${name}-${index}`}>{name}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="field-pair">
          <label className="field">
            <span>Employment type</span>
            <select
              value={form.employment}
              onChange={(event) =>
                setForm({ ...form, employment: event.target.value as NewJob['employment'] })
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
              value={form.salaryMin}
              onChange={(event) => setForm({ ...form, salaryMin: Number(event.target.value) })}
            />
          </label>
        </div>

        <label className="field">
          <span>Salary label</span>
          <input
            value={form.salaryLabel}
            onChange={(event) => setForm({ ...form, salaryLabel: event.target.value })}
            placeholder="₹15,000–₹20,000 / month"
          />
        </label>

        <div className="field-pair">
          <label className="field">
            <span>Qualification</span>
            <select
              value={form.qualification}
              onChange={(event) => setForm({ ...form, qualification: event.target.value })}
            >
              {QUALIFICATION_LEVELS.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Experience</span>
            <select
              value={form.experience}
              onChange={(event) => setForm({ ...form, experience: event.target.value })}
            >
              {EXPERIENCE_LEVELS.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </label>
        </div>

        <label className="field">
          <span>Application deadline</span>
          <input value={form.deadline} onChange={(event) => setForm({ ...form, deadline: event.target.value })} />
        </label>

        <label className="field">
          <span>Summary</span>
          <textarea
            rows={3}
            value={form.summary}
            onChange={(event) => setForm({ ...form, summary: event.target.value })}
            required
          />
        </label>

        <label className="field">
          <span>Skills (comma separated)</span>
          <input
            value={form.skills}
            onChange={(event) => setForm({ ...form, skills: event.target.value })}
            placeholder="Customer service, Billing"
          />
        </label>
      </form>
    </Modal>
  )
}
