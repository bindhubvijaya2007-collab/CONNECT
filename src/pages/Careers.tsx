import { CAREERS } from '../data/careers'
import { useApp } from '../lib/store'
import { Icon, categoryIcon } from '../components/Icons'

export function CareersPage() {
  const { courses } = useApp()

  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <p className="eyebrow">Career explorer</p>
          <div className="page-head-row">
            <div>
              <h1 className="page-title">Where could your skills take you?</h1>
              <p className="lede">
                Each career page explains the qualifications, skills and tools a role needs, then
                connects you to matching courses and a skill assessment. This is the bridge between the
                two portals.
              </p>
            </div>
            <a className="btn btn-ghost" href="#/jobs">
              <Icon name="briefcase" size={16} /> Browse opportunities
            </a>
          </div>
        </div>
      </section>

      <section className="section section-tight">
        <div className="wrap">
          <div className="career-grid">
            {CAREERS.map((career) => {
              const related = career.relatedCourseIds.filter((id) =>
                courses.some((c) => c.id === id && c.published),
              )
              return (
                <article className="career-card" key={career.id}>
                  <div className="career-card-head">
                    <span className="career-icon">
                      <Icon name={categoryIcon(career.category)} size={21} />
                    </span>
                    <span className="chip chip-sage">{career.demand}</span>
                  </div>
                  <h2>
                    <a href={`#/careers/${career.id}`}>{career.title}</a>
                  </h2>
                  <p className="career-category">{career.category}</p>
                  <p className="career-desc">{career.description}</p>
                  <div className="skill-pills">
                    {career.skills.slice(0, 3).map((skill) => (
                      <span key={skill} className="skill-pill">
                        {skill}
                      </span>
                    ))}
                  </div>
                  <div className="career-card-foot">
                    <span>
                      <Icon name="cash" size={14} /> {career.salary}
                    </span>
                    <span>{related.length} related courses</span>
                  </div>
                  <a className="btn btn-primary btn-sm btn-block" href={`#/careers/${career.id}`}>
                    Explore this career <Icon name="arrow" size={14} />
                  </a>
                </article>
              )
            })}
          </div>

          <div className="panel panel-quiet career-cta">
            <div>
              <p className="eyebrow">Learning and work, connected</p>
              <h2 className="panel-title">Not sure which career fits?</h2>
              <p className="side-copy">
                Start with a skill assessment. It identifies your level and builds a learning path, and
                the career pages show where that skill can lead.
              </p>
            </div>
            <div className="btn-row">
              <a className="btn btn-primary" href="#/assessment">
                Take an assessment
              </a>
              <a className="btn btn-ghost" href="#/courses">
                Browse courses
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}