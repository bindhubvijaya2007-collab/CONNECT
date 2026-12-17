import { useState } from 'react'
import {
  CATEGORIES,
  DISTRICTS,
  ELIGIBILITY_OPTIONS,
  PROVIDERS,
  type Course,
  type Level,
  type Mode,
} from '../data/courses'
import { useApp, type NewCourse } from '../lib/store'
import { Icon } from './Icons'
import { Modal } from './Modal'

const MODES: Mode[] = ['Offline', 'Online', 'Hybrid']
const LEVELS: Level[] = ['Beginner', 'Intermediate', 'Advanced']

function blank(): NewCourse {
  return {
    title: '',
    category: CATEGORIES[0],
    provider: PROVIDERS[0],
    district: 'Online',
    area: 'Online',
    mode: 'Online',
    fee: 0,
    weeks: 8,
    level: 'Beginner',
    eligibility: 'No formal qualification',
    summary: '',
    skills: '',
    topics: '',
  }
}

function fromCourse(course: Course): NewCourse {
  return {
    title: course.title,
    category: course.category,
    provider: course.provider,
    district: course.district || 'Online',
    area: course.area || course.district || 'Online',
    mode: course.mode,
    fee: course.fee,
    weeks: course.weeks,
    level: course.level,
    eligibility: course.eligibility,
    summary: course.summary,
    skills: course.skills.join(', '),
    topics: course.topics.join('\n'),
  }
}

/**
 * Add or edit a course in a dialog. Both paths save to the backend and refresh
 * the catalogue, so the table and public pages show the saved record.
 */
export function AdminCourseModal({ course, onClose }: { course?: Course; onClose: () => void }) {
  const { addCourse, updateCourse } = useApp()
  const [form, setForm] = useState<NewCourse>(course ? fromCourse(course) : blank())
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const providers = PROVIDERS.includes(form.provider) ? PROVIDERS : [form.provider, ...PROVIDERS]
  // Keep an unconfirmed location visible instead of silently attaching a real district.
  const districtOptions = DISTRICTS.map((item) => item.name)
  const districts = districtOptions.includes(form.district)
    ? districtOptions
    : [form.district || 'Online', ...districtOptions]
  const areaOptions = DISTRICTS.find((item) => item.name === form.district)?.areas ?? []
  const areas = form.area && !areaOptions.includes(form.area) ? [form.area, ...areaOptions] : areaOptions

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    if (form.title.trim().length < 4) {
      setError('Give the course a title of at least four characters.')
      return
    }
    if (form.summary.trim().length < 20) {
      setError('Add a summary of at least 20 characters.')
      return
    }
    setBusy(true)
    setError('')
    const result = course
      ? await updateCourse(course.id, form)
      : await addCourse(form)
    setBusy(false)
    if (result.ok) onClose()
    else setError(result.error ?? 'The course could not be saved.')
  }

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      eyebrow={course ? 'Edit course' : 'New course'}
      title={course ? course.title : 'Add a course'}
      footer={
        <>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button type="submit" form="admin-course-form" className="btn btn-primary btn-sm" disabled={busy}>
            {busy ? 'Saving…' : course ? 'Save changes' : 'Add course'} <Icon name={course ? 'check' : 'plus'} size={15} />
          </button>
        </>
      }
    >
      <form id="admin-course-form" className="modal-form" onSubmit={submit}>
        <p className="modal-note">
          {course
            ? 'Changes are saved to the database immediately.'
            : 'New courses are published immediately and appear in the public catalogue.'}
        </p>

        {error ? (
          <p className="form-error" role="alert">
            {error}
          </p>
        ) : null}

        <label className="field">
          <span>Course title</span>
          <input
            value={form.title}
            onChange={(event) => setForm({ ...form, title: event.target.value })}
            placeholder="e.g. Bookkeeping for Small Shops"
            required
          />
        </label>

        <div className="field-pair">
          <label className="field">
            <span>Category</span>
            <select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>
              {CATEGORIES.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Provider</span>
            <select value={form.provider} onChange={(event) => setForm({ ...form, provider: event.target.value })}>
              {providers.map((provider) => (
                <option key={provider}>{provider}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="field-pair">
          <label className="field">
            <span>District</span>
            <select
              value={form.district}
              onChange={(event) => {
                const next = DISTRICTS.find((item) => item.name === event.target.value)
                setForm({ ...form, district: event.target.value, area: next?.areas[0] ?? '' })
              }}
            >
              {districts.map((name, index) => (
                <option key={`${name}-${index}`}>{name}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Area</span>
            <select value={form.area} onChange={(event) => setForm({ ...form, area: event.target.value })}>
              {areas.map((area) => (
                <option key={area}>{area}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="field-pair">
          <label className="field">
            <span>Mode</span>
            <select value={form.mode} onChange={(event) => setForm({ ...form, mode: event.target.value as Mode })}>
              {MODES.map((mode) => (
                <option key={mode}>{mode}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Level</span>
            <select value={form.level} onChange={(event) => setForm({ ...form, level: event.target.value as Level })}>
              {LEVELS.map((level) => (
                <option key={level}>{level}</option>
              ))}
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
              value={form.weeks}
              onChange={(event) => setForm({ ...form, weeks: Number(event.target.value) })}
            />
          </label>
          <label className="field">
            <span>Fee (₹, 0 = free)</span>
            <input
              type="number"
              min={0}
              step={100}
              value={form.fee}
              onChange={(event) => setForm({ ...form, fee: Number(event.target.value) })}
            />
          </label>
        </div>

        <label className="field">
          <span>Eligibility</span>
          <select value={form.eligibility} onChange={(event) => setForm({ ...form, eligibility: event.target.value })}>
            {ELIGIBILITY_OPTIONS.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Summary</span>
          <textarea
            rows={3}
            value={form.summary}
            onChange={(event) => setForm({ ...form, summary: event.target.value })}
            placeholder="What the learner will be able to do."
            required
          />
        </label>

        <label className="field">
          <span>Skills (comma separated)</span>
          <input
            value={form.skills}
            onChange={(event) => setForm({ ...form, skills: event.target.value })}
            placeholder="Measurements, Machine stitching, Finishing"
          />
        </label>

        <label className="field">
          <span>Modules / topics (one per line)</span>
          <textarea
            rows={4}
            value={form.topics}
            onChange={(event) => setForm({ ...form, topics: event.target.value })}
            placeholder={'Safety and tools\nCore technique\nGuided project'}
          />
        </label>
      </form>
    </Modal>
  )
}
