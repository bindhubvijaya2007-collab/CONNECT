import { useState } from 'react'
import { ASSESSMENTS } from '../data/assessment'
import { useApp } from '../lib/store'
import { useRoute } from '../lib/router'
import { Icon } from '../components/Icons'
import { AssessmentModal } from '../components/AssessmentModal'

export function AssessmentPage() {
  const { user } = useApp()
  const route = useRoute()
  const requested = route.query.get('skill')
  const [openId, setOpenId] = useState<string | null>(
    requested && ASSESSMENTS.some((item) => item.id === requested) ? requested : null,
  )
  const assessment = ASSESSMENTS.find((item) => item.id === openId)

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
                <button
                  type="button"
                  className="btn btn-primary btn-block"
                  onClick={() => setOpenId(item.id)}
                >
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
            {!user ? (
              <p className="side-fine">Sign in before you finish to save the result and pathway.</p>
            ) : null}
          </div>
        </div>
      </section>

      {assessment ? (
        <AssessmentModal assessment={assessment} onClose={() => setOpenId(null)} />
      ) : null}
    </>
  )
}
