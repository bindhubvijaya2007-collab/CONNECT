import { CAREERS } from '../data/careers'
import { useApp } from '../lib/store'
import { CourseCard } from '../components/CourseCard'
import { Icon, categoryIcon } from '../components/Icons'

export function CareerDetailPage({ id }: { id: string }) {
  const { courses, opportunities } = useApp()
  const career = CAREERS.find((c) => c.id === id)

  if (!career) {
    return (
      <section className="section">
        <div className="wrap narrow">
          <p className="eyebrow">Career not found</p>
          <h1 className="page-title">That career page isn’t here.</h1>
          <p className="lede">Browse the career explorer to see all available options.</p>
          <a className="btn btn-primary" href="#/careers">
            Open career explorer
          </a>
        </div>
      </section>
    )
  }

  const related = career.relatedCourseIds
    .map((courseId) => courses.find((c) => c.id === courseId && c.published))
    .filter((c): c is NonNullable<typeof c> => Boolean(c))
  const relatedJobs = opportunities
    .filter(
      (job) =>
        job.published &&
        (job.category === career.category ||
          job.skills.some((skill) => career.skills.includes(skill))),
    )
    .slice(0, 3)

  return (
    <>
      <section className="detail-head">
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb">
            <a href="#/careers">Career explorer</a>
            <Icon name="chevron" size={13} />
            <span>{career.category}</span>
          </nav>

          <div className="detail-head-grid">
            <div>
              <p className="eyebrow">Career explorer</p>
              <div className="detail-title-row">
                <span className="course-icon course-icon-lg">
                  <Icon name={categoryIcon(career.category)} size={26} />
                </span>
                <div>
                  <span className="course-cat">{career.category}</span>
                  <h1 className="page-title">{career.title}</h1>
                </div>
              </div>
              <p className="lede">{career.description}</p>
              <ul className="detail-chips">
                <li className="chip chip-sage">{career.demand}</li>
                <li className="chip">
                  <Icon name="cash" size={13} /> {career.salary}
                </li>
                <li className="chip">
                  <Icon name="graduation" size={13} /> {career.qualifications.length} qualification paths
                </li>
              </ul>
              <div className="btn-row">
                <a
                  className="btn btn-primary"
                  href={`#/courses?ids=${career.relatedCourseIds.join(',')}`}
                >
                  <Icon name="spark" size={16} /> Develop These Skills
                </a>
                <a className="btn btn-ghost" href={`#/assessment?skill=${career.skillId}`}>
                  Take the skill assessment
                </a>
              </div>
            </div>

            <div className="enrol-card">
              <p className="enrol-label">Entry roles</p>
              <ul className="entry-role-list">
                {career.entryRoles.map((role) => (
                  <li key={role}>
                    <Icon name="briefcase" size={14} /> {role}
                  </li>
                ))}
              </ul>
              <p className="enrol-label">Typical starting salary</p>
              <p className="enrol-price enrol-price-sm">{career.salary}</p>
              <a className="btn btn-ghost btn-block" href={`#/jobs?category=${encodeURIComponent(career.category)}`}>
                See related opportunities
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="detail-grid">
            <div className="detail-main">
              <div className="panel">
                <h2 className="panel-title">What the role involves</h2>
                <ul className="outcome-list">
                  {career.responsibilities.map((item) => (
                    <li key={item}>
                      <span className="outcome-tick">
                        <Icon name="check" size={14} />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>

                <h3 className="sub-title">Qualifications</h3>
                <ul className="plain-list">
                  {career.qualifications.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>

                <h3 className="sub-title">Skills required</h3>
                <div className="skill-pills">
                  {career.skills.map((skill) => (
                    <span key={skill} className="skill-pill">
                      {skill}
                    </span>
                  ))}
                </div>

                <h3 className="sub-title">Tools &amp; technologies</h3>
                <div className="skill-pills">
                  {career.tools.map((tool) => (
                    <span key={tool} className="skill-pill is-tool">
                      {tool}
                    </span>
                  ))}
                </div>
              </div>

              <div className="panel">
                <h2 className="panel-title">Career progression</h2>
                <ol className="growth-list">
                  {career.growth.map((step, i) => (
                    <li key={step}>
                      <span className="growth-num">{i + 1}</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="panel">
                <div className="panel-title-row">
                  <h2 className="panel-title">Required skills map to these courses</h2>
                  <a
                    className="link-arrow"
                    href={`#/assessment?skill=${career.skillId}`}
                  >
                    Assess your level <Icon name="arrow" size={14} />
                  </a>
                </div>
                <p className="panel-intro">
                  Use “Develop These Skills” above to open the course catalogue filtered to these
                  courses. Enrol, or take the assessment first to generate a pathway at the right level.
                </p>
                <div className="course-grid course-grid-3">
                  {related.map((course) => (
                    <CourseCard key={course.id} course={course} compact />
                  ))}
                </div>
              </div>
            </div>

            <aside className="detail-side">
              <div className="panel">
                <h2 className="panel-title">Related opportunities</h2>
                {relatedJobs.length === 0 ? (
                  <p className="side-copy">No current demo listings in this area.</p>
                ) : (
                  <ul className="related-job-list">
                    {relatedJobs.map((job) => (
                      <li key={job.id}>
                        <a href={`#/jobs/${job.id}`}>{job.title}</a>
                        <span>{job.org}</span>
                        <small>
                          {job.district} · {job.salaryLabel}
                        </small>
                      </li>
                    ))}
                  </ul>
                )}
                <a className="btn btn-ghost btn-sm btn-block" href="#/jobs">
                  All opportunities
                </a>
              </div>

              <div className="panel panel-quiet">
                <h2 className="panel-title">How CONNECT connects this</h2>
                <ol className="mini-steps">
                  <li>Career page shows the skills a role needs.</li>
                  <li>“Develop These Skills” opens matching courses.</li>
                  <li>Assessment sets your level and builds a pathway.</li>
                  <li>Finish the path, then apply to the role.</li>
                </ol>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  )
}