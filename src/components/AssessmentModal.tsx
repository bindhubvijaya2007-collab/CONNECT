import { useState } from 'react'
import {
  scoreAssessment,
  type AssessmentResult,
  type SkillAssessment,
  type SkillLevel,
} from '../data/assessment'
import { pathFor } from '../data/paths'
import { useApp } from '../lib/store'
import { navigate } from '../lib/router'
import { Icon } from './Icons'
import { Modal } from './Modal'

type Step = 'intro' | 'quiz' | 'result'

const LEVEL_COPY: Record<SkillLevel, string> = {
  Beginner: 'Start with the fundamentals, guided examples and plenty of practice.',
  Intermediate: 'Skip the basics you already know and focus on practical, intermediate modules.',
  Advanced: 'Go straight to advanced concepts, real projects and additional resources.',
}

/**
 * Runs a whole skill assessment inside a dialog: instructions, one question at
 * a time, then the scored result and the matching learning path. Results and
 * the chosen pathway are saved through the app data layer to the backend.
 */
export function AssessmentModal({
  assessment,
  onClose,
}: {
  assessment: SkillAssessment
  onClose: () => void
}) {
  const { user, saveResult, startPath } = useApp()
  const [step, setStep] = useState<Step>('intro')
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<number, number>>({})
  const [result, setResult] = useState<Omit<AssessmentResult, 'takenAt'> | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const total = assessment.questions.length
  const question = assessment.questions[index]
  const chosen = answers[index]
  const last = index === total - 1
  const modules = result ? pathFor(assessment.id, result.level) : []

  function begin() {
    setStep('quiz')
    setIndex(0)
    setAnswers({})
    setResult(null)
    setError('')
  }

  async function finish() {
    const scored = scoreAssessment(assessment, answers)
    setResult(scored)
    setStep('result')
    setBusy(true)
    // The server re-scores from its stored answer key and returns the saved result.
    if (user) {
      const saved = await saveResult(assessment.id, answers)
      if (saved) setResult(saved)
    }
    setBusy(false)
  }

  function retake() {
    setStep('quiz')
    setIndex(0)
    setAnswers({})
    setResult(null)
    setError('')
  }

  async function beginPath() {
    if (!result) return
    setBusy(true)
    setError('')
    const saved = await startPath(assessment.id, result.level)
    setBusy(false)
    if (saved.ok) {
      onClose()
      navigate('/learning')
    } else {
      setError(saved.error ?? 'The learning path could not be saved.')
    }
  }

  const footer =
    step === 'intro' ? (
      <>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
          Choose another skill
        </button>
        <button type="button" className="btn btn-primary btn-sm" onClick={begin}>
          Begin assessment <Icon name="arrow" size={15} />
        </button>
      </>
    ) : step === 'quiz' ? (
      <>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => setIndex((i) => Math.max(0, i - 1))}
          disabled={index === 0}
        >
          Back
        </button>
        {last ? (
          <button type="button" className="btn btn-primary btn-sm" onClick={finish} disabled={busy}>
            {busy ? 'Scoring…' : 'See my result'} <Icon name="arrow" size={15} />
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => setIndex((i) => i + 1)}
            disabled={chosen === undefined}
          >
            Next question <Icon name="arrow" size={15} />
          </button>
        )}
      </>
    ) : (
      <>
        <button type="button" className="btn btn-ghost btn-sm" onClick={retake} disabled={busy}>
          Retake
        </button>
        {user ? (
          <button type="button" className="btn btn-primary btn-sm" onClick={beginPath} disabled={busy}>
            {busy ? 'Saving…' : 'Start this learning path'} <Icon name="arrow" size={15} />
          </button>
        ) : (
          <a
            className="btn btn-primary btn-sm"
            href={`#/login?next=${encodeURIComponent(`/assessment?skill=${assessment.id}`)}`}
            onClick={onClose}
          >
            Sign in to start this path
          </a>
        )}
      </>
    )

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      eyebrow={step === 'result' ? `${assessment.name} assessment` : assessment.category}
      title={
        step === 'intro'
          ? `${assessment.name} assessment`
          : step === 'quiz'
            ? `Question ${index + 1} of ${total}`
            : `${result?.level ?? 'Your'} level`
      }
      footer={footer}
    >
      {step === 'intro' ? (
        <div className="modal-assessment">
          <p className="lede">{assessment.blurb}</p>
          <ul className="instruction-list">
            <li>
              <span>01</span> {total} multiple-choice questions, one at a time.
            </li>
            <li>
              <span>02</span> There is no time limit — read each answer carefully.
            </li>
            <li>
              <span>03</span> You see your score, level, strengths and gaps immediately.
            </li>
            <li>
              <span>04</span> A personalised learning path is built from your result.
            </li>
          </ul>
          <p className="modal-note">
            {user
              ? 'Your result is saved to your profile when you finish.'
              : 'You can finish without signing in, but the result will not be saved to a profile.'}
          </p>
        </div>
      ) : null}

      {step === 'quiz' ? (
        <div className="modal-quiz">
          <div className="quiz-progress">
            <div className="progress" aria-hidden="true">
              <span style={{ width: `${((index + 1) / total) * 100}%` }} />
            </div>
            <span>{Object.keys(answers).length} answered</span>
          </div>
          <h3 className="modal-question">{question.prompt}</h3>
          <div className="quiz-options" role="radiogroup" aria-label={question.prompt}>
            {question.options.map((option, i) => (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={chosen === i}
                className={`option${chosen === i ? ' is-selected' : ''}`}
                onClick={() => setAnswers((prev) => ({ ...prev, [index]: i }))}
              >
                <span className="option-mark">{String.fromCharCode(65 + i)}</span>
                {option}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {step === 'result' && result ? (
        <div className="modal-result">
          <div className="modal-result-head">
            <div className="score-ring" style={{ '--pct': `${result.pct * 3.6}deg` } as React.CSSProperties}>
              <div className="score-inner">
                <strong>{result.pct}%</strong>
                <span>score</span>
              </div>
            </div>
            <div>
              <p className="eyebrow">Skill level</p>
              <h3 className="modal-result-level">{result.level}</h3>
              <p>
                You scored {result.score} of {result.total}. {LEVEL_COPY[result.level]}
              </p>
              {user ? (
                <p className="result-saved">
                  <Icon name="check" size={14} /> Saved to your profile
                </p>
              ) : (
                <p className="result-saved">Not saved — sign in to keep this result.</p>
              )}
            </div>
          </div>

          <div className="modal-result-lists">
            <div>
              <h4 className="sub-title">Strengths</h4>
              {result.strengths.length ? (
                <div className="skill-pills">
                  {result.strengths.map((area) => (
                    <span key={area} className="skill-pill is-strong">
                      <Icon name="check" size={12} /> {area}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="side-copy">The beginner path covers every area.</p>
              )}
            </div>
            <div>
              <h4 className="sub-title">Areas to improve</h4>
              {result.improvements.length ? (
                <div className="skill-pills">
                  {result.improvements.map((area) => (
                    <span key={area} className="skill-pill is-gap">
                      {area}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="side-copy">Full marks — go to the advanced project work.</p>
              )}
            </div>
          </div>

          <h4 className="sub-title">Your {result.level.toLowerCase()} path ({modules.length} modules)</h4>
          <ol className="path-preview">
            {modules.map((module, i) => (
              <li key={module.title}>
                <span className="path-num">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <strong>{module.title}</strong>
                  <small>{module.summary}</small>
                </div>
                <span className={`chip ${module.level === result.level ? 'chip-sage' : ''}`}>
                  {module.level}
                </span>
              </li>
            ))}
          </ol>

          <details className="modal-review">
            <summary>Review your answers</summary>
            <ol className="review-list">
              {assessment.questions.map((item, i) => {
                const picked = answers[i]
                const correct = picked === item.answer
                return (
                  <li key={item.prompt} className={`review-item${correct ? ' is-correct' : ' is-wrong'}`}>
                    <span className="review-mark">
                      <Icon name={correct ? 'check' : 'close'} size={12} />
                    </span>
                    <div>
                      <p className="review-q">{item.prompt}</p>
                      <p className="review-a">
                        <span>Your answer</span>{' '}
                        {picked !== undefined ? item.options[picked] : 'Not answered'}
                      </p>
                      {!correct ? (
                        <p className="review-a">
                          <span>Correct</span> {item.options[item.answer]}
                        </p>
                      ) : null}
                      <p className="review-note">{item.note}</p>
                    </div>
                  </li>
                )
              })}
            </ol>
          </details>

          {error ? (
            <p className="form-error" role="alert">
              {error}
            </p>
          ) : null}
          {!user ? (
            <p className="modal-note">
              <a href={`#/login?next=${encodeURIComponent(`/assessment?skill=${assessment.id}`)}`} onClick={onClose}>
                Sign in
              </a>{' '}
              to save this result and start the pathway.
            </p>
          ) : null}
        </div>
      ) : null}
    </Modal>
  )
}
