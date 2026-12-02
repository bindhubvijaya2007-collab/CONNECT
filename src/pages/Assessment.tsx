import { useMemo, useState } from 'react'
import {
  ASSESSMENTS,
  scoreAssessment,
  type AssessmentResult,
  type SkillLevel,
} from '../data/assessment'
import { pathFor } from '../data/paths'
import { useApp } from '../lib/store'
import { useRoute } from '../lib/router'
import { CourseCard } from '../components/CourseCard'
import { Icon } from '../components/Icons'

type Phase = 'choose' | 'intro' | 'quiz' | 'result'

const LEVEL_COPY: Record<SkillLevel, string> = {
  Beginner: 'Start with the fundamentals, guided examples and plenty of practice.',
  Intermediate: 'Skip the basics you already know and focus on practical, intermediate modules.',
  Advanced: 'Go straight to advanced concepts, real projects and additional resources.',
}

export function AssessmentPage() {
  const { courses, user, saveResult, startPath } = useApp()
  const route = useRoute()
  const requested = route.query.get('skill')
  const initial = requested ? ASSESSMENTS.find((a) => a.id === requested) : undefined

  const [assessmentId, setAssessmentId] = useState<string | null>(initial?.id ?? null)
  const [phase, setPhase] = useState<Phase>(initial ? 'intro' : 'choose')
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<number, number>>({})
  const [result, setResult] = useState<Omit<AssessmentResult, 'takenAt'> | null>(null)

  const assessment = useMemo(
    () => ASSESSMENTS.find((a) => a.id === assessmentId),
    [assessmentId],
  )

  function choose(id: string) {
    setAssessmentId(id)
    setPhase('intro')
    setIndex(0)
    setAnswers({})
    setResult(null)
    window.scrollTo({ top: 0 })
  }

  function begin() {
    setPhase('quiz')
    setIndex(0)
    setAnswers({})
    setResult(null)
    window.scrollTo({ top: 0 })
  }

  function finish() {
    if (!assessment) return
    const scored = scoreAssessment(assessment, answers)
    setResult(scored)
    setPhase('result')
    if (user) saveResult(scored)
    window.scrollTo({ top: 0 })
  }

  function retake() {
    setPhase('quiz')
    setIndex(0)
    setAnswers({})
    setResult(null)
    window.scrollTo({ top: 0 })
  }

  if (phase === 'choose' || !assessment) {
    return (
      <>
        <section className="page-head">
          <div className="wrap">
            <p className="eyebrow">Objective 2 · Skill development</p>
            <div className="page-head-row">
              <div>
                <h1 className="page-title">Find your starting point.</h1>
                <p className="lede">
                  Choose a skill for a short multiple-choice assessment. Each one has 6 questions,
                  takes about five minutes and suggests a personalised learning path.
                </p>
              </div>
              <p className="head-note">
                No account is needed to take an assessment. Sign in to save your score and start the
                matching pathway.
              </p>
            </div>
          </div>
        </section>

        <section className="section section-tight">
          <div className="wrap">
            <div className="track-grid">
              {ASSESSMENTS.map((item) => (
                <article key={item.id} className="track-card">
                  <div className="track-head">
                    <span className="chip chip-sage">{item.minutes} minutes</span>
                    <span className="track-count">{item.questions.length} questions</span>
                  </div>
                  <h2>{item.name}</h2>
                  <p>{item.blurb}</p>
                  <p className="track-outcome">
                    <Icon name="award" size={15} /> {item.outcomes}
                  </p>
                  <button type="button" className="btn btn-primary btn-block" onClick={() => choose(item.id)}>
                    Start assessment
                  </button>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section section-tight">
          <div className="wrap narrow">
            <div className="panel panel-quiet">
              <h2 className="panel-title">How scoring works</h2>
              <p>
                Your score is calculated automatically as a percentage. <strong>0–40%</strong> is
                Beginner, <strong>41–75%</strong> is Intermediate and <strong>76–100%</strong> is
                Advanced. Every answer is explained, so the result teaches something even if you
                score low. Results are guidance, not certification.
              </p>
            </div>
          </div>
        </section>
      </>
    )
  }

  if (phase === 'intro') {
    return (
      <section className="section">
        <div className="wrap narrow">
          <button type="button" className="link-btn" onClick={() => setPhase('choose')}>
            ← All assessments
          </button>
          <div className="panel intro-panel">
            <p className="eyebrow">{assessment.category}</p>
            <h1 className="page-title">{assessment.name} assessment</h1>
            <p className="lede">{assessment.blurb}</p>

            <ul className="instruction-list">
              <li>
                <span>01</span> {assessment.questions.length} multiple-choice questions, one at a time.
              </li>
              <li>
                <span>02</span> There is no time limit — read each answer carefully.
              </li>
              <li>
                <span>03</span> You will see your score, level, strengths and gaps immediately.
              </li>
              <li>
                <span>04</span> A personalised learning path is generated from your result.
              </li>
            </ul>

            <div className="btn-row">
              <button type="button" className="btn btn-primary" onClick={begin}>
                Begin assessment <Icon name="arrow" size={16} />
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => setPhase('choose')}>
                Choose another skill
              </button>
            </div>
            {!user ? (
              <p className="intro-note">
                You can complete this without signing in, but the result will not be saved to a profile.
              </p>
            ) : null}
          </div>
        </div>
      </section>
    )
  }

  if (phase === 'result' && result) {
    const level = result.level
    const modules = pathFor(assessment.id, level)
    const matching = courses
      .filter((c) => c.published && c.category === assessment.category)
      .slice(0, 3)
    const matchingFallback = matching.length
      ? matching
      : courses.filter((c) => c.published && c.skillId === assessment.id).slice(0, 3)

    return (
      <>
        <section className="page-head">
          <div className="wrap">
            <p className="eyebrow">{assessment.name} assessment</p>
            <h1 className="page-title">{level} level.</h1>
            <p className="lede">
              You scored {result.score} of {result.total} ({result.pct}%). {LEVEL_COPY[level]}
            </p>
          </div>
        </section>

        <section className="section section-tight">
          <div className="wrap">
            <div className="result-grid">
              <div className="result-card">
                <div className="score-ring" style={{ '--pct': `${result.pct * 3.6}deg` } as React.CSSProperties}>
                  <div className="score-inner">
                    <strong>{result.pct}%</strong>
                    <span>score</span>
                  </div>
                </div>
                <div>
                  <p className="eyebrow">Skill level</p>
                  <h2>{level}</h2>
                  <p>{LEVEL_COPY[level]}</p>
                  {user ? (
                    <p className="result-saved">
                      <Icon name="check" size={15} /> Saved to your profile
                    </p>
                  ) : (
                    <p className="result-saved">
                      <a href={`#/login?next=${encodeURIComponent(`/assessment?skill=${assessment.id}`)}`}>
                        Sign in
                      </a>{' '}
                      to save this result and start the pathway.
                    </p>
                  )}
                </div>
              </div>

              <div className="result-side">
                <div className="panel">
                  <h2 className="panel-title">Strengths</h2>
                  {result.strengths.length ? (
                    <div className="skill-pills">
                      {result.strengths.map((area) => (
                        <span key={area} className="skill-pill is-strong">
                          <Icon name="check" size={12} /> {area}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="side-copy">No strengths identified yet — the beginner path covers all areas.</p>
                  )}
                </div>
                <div className="panel">
                  <h2 className="panel-title">Areas to improve</h2>
                  {result.improvements.length ? (
                    <div className="skill-pills">
                      {result.improvements.map((area) => (
                        <span key={area} className="skill-pill is-gap">
                          {area}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="side-copy">Full marks — move straight to the advanced project work.</p>
                  )}
                </div>
              </div>
            </div>

            <div className="panel result-path">
              <div className="panel-title-row">
                <h2 className="panel-title">Your personalised {level.toLowerCase()} path</h2>
                <span className="panel-meta">{modules.length} modules · {modules.length * 2} lessons</span>
              </div>
              <p className="side-copy">
                Generated from your assessment level. The pathway includes reading, practice,
                projects and progress tracking in My Learning.
              </p>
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
              <div className="btn-row">
                {user ? (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => {
                      startPath(assessment.id, level)
                      window.location.hash = '/learning'
                    }}
                  >
                    Start this learning path <Icon name="arrow" size={16} />
                  </button>
                ) : (
                  <a
                    className="btn btn-primary"
                    href={`#/login?next=${encodeURIComponent(`/assessment?skill=${assessment.id}`)}`}
                  >
                    Sign in to start this path
                  </a>
                )}
                <button type="button" className="btn btn-ghost" onClick={retake}>
                  Retake assessment
                </button>
                <button type="button" className="btn btn-ghost" onClick={() => setPhase('choose')}>
                  Try another skill
                </button>
              </div>
            </div>

            <div className="panel review-panel">
              <h2 className="panel-title">Answer review</h2>
              <ol className="review-list">
                {assessment.questions.map((question, i) => {
                  const chosen = answers[i]
                  const correct = chosen === question.answer
                  return (
                    <li key={question.prompt} className={`review-item${correct ? ' is-correct' : ' is-wrong'}`}>
                      <span className="review-mark">
                        <Icon name={correct ? 'check' : 'close'} size={13} />
                      </span>
                      <div>
                        <p className="review-q">{question.prompt}</p>
                        <p className="review-a">
                          <span>Your answer</span>{' '}
                          {chosen !== undefined ? question.options[chosen] : 'Not answered'}
                        </p>
                        {!correct ? (
                          <p className="review-a">
                            <span>Correct</span> {question.options[question.answer]}
                          </p>
                        ) : null}
                        <p className="review-note">{question.note}</p>
                      </div>
                    </li>
                  )
                })}
              </ol>
            </div>

            {matchingFallback.length > 0 ? (
              <>
                <div className="section-head section-head-split recommended-head">
                  <div>
                    <p className="eyebrow">Courses matched to your result</p>
                    <h2 className="section-title">Start learning locally.</h2>
                  </div>
                  <a className="link-arrow" href={`#/courses?category=${encodeURIComponent(assessment.category)}`}>
                    All matching courses <Icon name="arrow" size={16} />
                  </a>
                </div>
                <div className="course-grid">
                  {matchingFallback.map((course) => (
                    <CourseCard key={course.id} course={course} />
                  ))}
                </div>
              </>
            ) : null}
          </div>
        </section>
      </>
    )
  }

  const question = assessment.questions[index]
  const chosen = answers[index]
  const last = index === assessment.questions.length - 1
  const answeredCount = Object.keys(answers).length

  return (
    <section className="section">
      <div className="wrap quiz-wrap">
        <div className="quiz-head">
          <div>
            <p className="eyebrow">{assessment.name}</p>
            <h1 className="page-title quiz-title">
              Question {index + 1} of {assessment.questions.length}
            </h1>
          </div>
          <button type="button" className="link-btn" onClick={() => setPhase('choose')}>
            Exit assessment
          </button>
        </div>

        <div className="quiz-progress">
          <div className="progress" aria-hidden="true">
            <span style={{ width: `${((index + 1) / assessment.questions.length) * 100}%` }} />
          </div>
          <span>{answeredCount} answered</span>
        </div>

        <div className="quiz-card">
          <h2>{question.prompt}</h2>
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

          <div className="quiz-foot">
            <button
              type="button"
              className="btn btn-ghost"
              disabled={index === 0}
              onClick={() => setIndex((i) => Math.max(0, i - 1))}
            >
              Back
            </button>
            {last ? (
              <button type="button" className="btn btn-primary" onClick={finish}>
                See my result <Icon name="arrow" size={16} />
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-primary"
                disabled={chosen === undefined}
                onClick={() => setIndex((i) => i + 1)}
              >
                Next question <Icon name="arrow" size={16} />
              </button>
            )}
          </div>
        </div>

        <div className="quiz-tip">
          <Icon name="spark" size={16} />
          <span>
            Answer from what you know — guessing gives a less useful learning path, not a better score.
          </span>
        </div>
      </div>
    </section>
  )
}