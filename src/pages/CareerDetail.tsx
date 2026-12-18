import { CAREERS } from '../data/careers'
import { roadmapFor, CAREER_JOB_PORTALS } from '../data/careerRoadmaps'
import { useApp } from '../lib/store'
import { CourseCard } from '../components/CourseCard'
import { Icon, categoryIcon } from '../components/Icons'

function RoadmapList({ items }: { items: string[] }) {
  return (
    <ul className="plain-list">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  )
}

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

  const roadmap = roadmapFor(career.id)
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
              <p className="eyebrow">Career explorer · Full roadmap</p>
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
                <li className="chip">
                  <Icon name="compass" size={13} /> 14-step roadmap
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
                <a className="btn btn-ghost" href="#roadmap">
                  Jump to roadmap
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
              <a className="btn btn-ghost btn-block" href="#/internships">
                Find internships
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="roadmap">
        <div className="wrap">
          <div className="detail-grid">
            <div className="detail-main">
              <div className="panel">
                <p className="eyebrow">Step 1</p>
                <h2 className="panel-title">Career introduction</h2>
                <p className="detail-body">{roadmap?.introduction ?? career.description}</p>

                <p className="eyebrow">Step 2</p>
                <h3 className="sub-title">Required educational qualifications</h3>
                <RoadmapList items={roadmap?.qualifications ?? career.qualifications} />

                <p className="eyebrow">Step 3</p>
                <h3 className="sub-title">Essential technical skills</h3>
                <div className="skill-pills">
                  {(roadmap?.technicalSkills ?? career.skills).map((skill) => (
                    <span key={skill} className="skill-pill">
                      {skill}
                    </span>
                  ))}
                </div>

                <p className="eyebrow">Step 4</p>
                <h3 className="sub-title">Essential soft skills</h3>
                <div className="skill-pills">
                  {(roadmap?.softSkills ?? []).map((skill) => (
                    <span key={skill} className="skill-pill is-tool">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="panel">
                <p className="eyebrow">Step 5</p>
                <h2 className="panel-title">Beginner-to-advanced learning sequence</h2>
                <ol className="growth-list">
                  {(roadmap?.learningSequence ?? []).map((step, index) => (
                    <li key={step.title}>
                      <span className="growth-num">{index + 1}</span>
                      <span>
                        <strong>{step.level}: {step.title}</strong>
                        <br />
                        {step.detail}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="panel">
                <p className="eyebrow">Step 6</p>
                <h2 className="panel-title">Recommended courses</h2>
                <p className="panel-intro">
                  These CONNECT courses match the skills this role needs. Demo courses are labelled; official platform links open the provider’s own page.
                </p>
                {related.length > 0 ? (
                  <div className="course-grid course-grid-3">
                    {related.map((course) => (
                      <CourseCard key={course.id} course={course} compact />
                    ))}
                  </div>
                ) : (
                  <p className="side-copy">No matching course is listed yet. Use the free resources below.</p>
                )}
                <div className="btn-row">
                  <a className="btn btn-primary btn-sm" href={`#/courses?ids=${career.relatedCourseIds.join(',')}`}>
                    Open matching courses
                  </a>
                  <a className="btn btn-ghost btn-sm" href={`#/courses?q=${encodeURIComponent(career.title.split(' ')[0])}`}>
                    Search more courses
                  </a>
                </div>
              </div>

              <div className="panel">
                <p className="eyebrow">Step 7</p>
                <h2 className="panel-title">Free learning resources</h2>
                <p className="panel-intro">
                  Real public links. CONNECT does not host these resources. Confirm fees and certificate details on the linked site.
                </p>
                <ul className="roadmap-resource-list">
                  {(roadmap?.freeResources ?? []).map((resource) => (
                    <li key={resource.url}>
                      <a href={resource.url} target="_blank" rel="noreferrer noopener">
                        {resource.title}
                      </a>
                      <span className="roadmap-source">{resource.source}</span>
                      <small>{resource.note}</small>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="panel">
                <p className="eyebrow">Step 8</p>
                <h2 className="panel-title">Relevant certifications</h2>
                <ul className="roadmap-resource-list">
                  {(roadmap?.certifications ?? []).map((cert) => (
                    <li key={`${cert.title}-${cert.url}`}>
                      <a href={cert.url} target="_blank" rel="noreferrer noopener">
                        {cert.title}
                      </a>
                      <span className="roadmap-source">{cert.provider}</span>
                      <small>{cert.note}</small>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="panel">
                <p className="eyebrow">Step 9</p>
                <h2 className="panel-title">Practical projects</h2>
                <RoadmapList items={roadmap?.projects ?? []} />
              </div>

              <div className="panel">
                <p className="eyebrow">Steps 10–13</p>
                <h2 className="panel-title">Internship, resume, interview and application preparation</h2>

                <h3 className="sub-title">Step 10 · Internship preparation</h3>
                <RoadmapList items={roadmap?.internshipPrep ?? []} />

                <h3 className="sub-title">Step 11 · Resume and portfolio preparation</h3>
                <RoadmapList items={roadmap?.resumePortfolio ?? []} />

                <h3 className="sub-title">Step 12 · Interview preparation</h3>
                <RoadmapList items={roadmap?.interviewPrep ?? []} />

                <h3 className="sub-title">Step 13 · Job application guidance</h3>
                <RoadmapList items={roadmap?.jobApplication ?? []} />

                <div className="roadmap-portal-row">
                  {CAREER_JOB_PORTALS.map((portal) => (
                    <a
                      key={portal.url}
                      className="roadmap-portal-link"
                      href={portal.url}
                      target="_blank"
                      rel="noreferrer noopener"
                    >
                      <Icon name="globe" size={14} /> {portal.source}
                    </a>
                  ))}
                </div>
              </div>

              <div className="panel">
                <p className="eyebrow">Step 14</p>
                <h2 className="panel-title">Career progression opportunities</h2>
                <ol className="growth-list">
                  {(roadmap?.progression ?? career.growth).map((step, index) => (
                    <li key={step}>
                      <span className="growth-num">{index + 1}</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="panel">
                <div className="panel-title-row">
                  <h2 className="panel-title">What the role involves</h2>
                </div>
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

                <h3 className="sub-title">Tools &amp; technologies</h3>
                <div className="skill-pills">
                  {career.tools.map((tool) => (
                    <span key={tool} className="skill-pill is-tool">
                      {tool}
                    </span>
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
                <a className="btn btn-ghost btn-sm btn-block" href="#/internships">
                  All internships
                </a>
              </div>

              <div className="panel panel-quiet">
                <h2 className="panel-title">How CONNECT connects this</h2>
                <ol className="mini-steps">
                  <li>Career page shows the skills a role needs.</li>
                  <li>“Develop These Skills” opens matching courses.</li>
                  <li>Assessment sets your level and builds a pathway.</li>
                  <li>Use the free resources and projects to build proof.</li>
                  <li>Finish the path, then apply to the role or internship.</li>
                </ol>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  )
}
