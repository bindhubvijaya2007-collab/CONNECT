import { useState } from 'react'
import { SKILL_PATHS, pathFor, type SkillPath } from '../data/paths'
import type { SkillLevel } from '../data/assessment'
import { useApp } from '../lib/store'
import { navigate } from '../lib/router'
import { Icon } from './Icons'
import { Modal } from './Modal'

const LEVELS: SkillLevel[] = ['Beginner', 'Intermediate', 'Advanced']

/**
 * Browse a skill pathway, pick a level and start it. The start action is saved
 * to the backend, so the pathway appears in My Learning on every device.
 */
export function PathModal({
  onClose,
  initialPath,
}: {
  onClose: () => void
  initialPath?: SkillPath
}) {
  const { user, learner, startPath } = useApp()
  const [pathId, setPathId] = useState(initialPath?.id ?? SKILL_PATHS[0].id)
  const [level, setLevel] = useState<SkillLevel>('Beginner')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const path = SKILL_PATHS.find((item) => item.id === pathId) ?? SKILL_PATHS[0]
  const modules = pathFor(path.id, level)
  const enrollment = learner.enrollments.find((item) => item.refType === 'path' && item.refId === path.id)

  async function start() {
    if (!user) {
      onClose()
      navigate(`/login?next=${encodeURIComponent('/learning')}`)
      return
    }
    setBusy(true)
    setError('')
    const saved = await startPath(path.id, level)
    setBusy(false)
    if (saved.ok) {
      onClose()
      navigate('/learning')
    } else {
      setError(saved.error ?? 'The learning path could not be saved.')
    }
  }

  const footer = (
    <>
      <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} disabled={busy}>
        Close
      </button>
      {enrollment ? (
        <a className="btn btn-primary btn-sm" href="#/learning" onClick={onClose}>
          Continue in My Learning
        </a>
      ) : (
        <button type="button" className="btn btn-primary btn-sm" onClick={start} disabled={busy}>
          {busy ? 'Saving…' : user ? 'Start this learning path' : 'Sign in to start'} <Icon name="arrow" size={15} />
        </button>
      )}
    </>
  )

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      eyebrow="Learning paths"
      title={path.name}
      footer={footer}
    >
      <div className="modal-path">
        <label className="field">
          <span>Choose a skill pathway</span>
          <select value={path.id} onChange={(event) => setPathId(event.target.value)}>
            {SKILL_PATHS.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>

        <p className="lede">{path.blurb}</p>

        <div className="level-picker" role="group" aria-label="Path level">
          {LEVELS.map((option) => (
            <button
              key={option}
              type="button"
              className={`chip${level === option ? ' chip-sage is-active' : ''}`}
              aria-pressed={level === option}
              onClick={() => setLevel(option)}
            >
              {option}
            </button>
          ))}
        </div>

        <div className="panel-title-row">
          <h3 className="sub-title">{level} modules</h3>
          <span className="panel-meta">
            {modules.length} modules · {modules.length * 2} lessons
          </span>
        </div>
        <ol className="path-preview">
          {modules.map((module, i) => (
            <li key={module.title}>
              <span className="path-num">{String(i + 1).padStart(2, '0')}</span>
              <div>
                <strong>{module.title}</strong>
                <small>{module.summary}</small>
              </div>
              <span className={`chip ${module.level === level ? 'chip-sage' : ''}`}>{module.level}</span>
            </li>
          ))}
        </ol>

        {enrollment ? (
          <p className="modal-note">
            <Icon name="check" size={14} /> You are already on the {enrollment.level ?? 'Beginner'} pathway for{' '}
            {path.name}. Starting again switches the level.
          </p>
        ) : null}
        {error ? (
          <p className="form-error" role="alert">
            {error}
          </p>
        ) : null}
      </div>
    </Modal>
  )
}
