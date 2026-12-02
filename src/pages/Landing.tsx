import { useApp } from '../lib/store'
import { Icon } from '../components/Icons'
import { navigate } from '../lib/router'

const PARTNER_COUNT = 16

export function Landing() {
  const { user, courses, opportunities } = useApp()
  const localCourses = courses.filter((c) => c.published).length
  const jobs = opportunities.filter((o) => o.kind === 'job' && o.published).length
  const internships = opportunities.filter((o) => o.kind === 'internship' && o.published).length

  const skillsHref = user ? '/skills' : '/login?next=%2Fskills'
  const employmentHref = user ? '/employment' : '/login?next=%2Femployment'

  return (
    <>
      <section className="home-hero">
        <div className="wrap home-hero-inner">
          <p className="hero-kicker">
            <span className="kicker-dot" aria-hidden="true" /> Local Skill Development and Employment Information Portal
          </p>
          <p className="hero-wordmark">CONNECT</p>
          <h1 className="home-title">
            Connect to Skills.
            <br />
            <em>Connect to Opportunities.</em>
          </h1>
          <p className="home-lede">
            Discover local skills, learn new skills and connect with opportunities.
          </p>
          <div className="home-meta">
            <span>
              <Icon name="book" size={15} /> {localCourses} local &amp; online courses
            </span>
            <span>
              <Icon name="briefcase" size={15} /> {jobs} jobs · {internships} internships
            </span>
            <span>
              <Icon name="building" size={15} /> {PARTNER_COUNT} training providers
            </span>
          </div>
        </div>
      </section>

      <section className="section portals-home">
        <div className="wrap">
          <div className="portal-pair">
            <article className="portal-card portal-skill">
              <div className="portal-card-head">
                <span className="portal-badge">
                  <Icon name="graduation" size={22} />
                </span>
                <span className="portal-index">Portal 01</span>
              </div>
              <h2>Skill Development Portal</h2>
              <p>
                Discover courses, local skills, assess your knowledge and follow a personalized
                learning path.
              </p>
              <ul className="portal-feature-list">
                <li>
                  <Icon name="check" size={15} /> Search and filter {localCourses} local and online courses
                </li>
                <li>
                  <Icon name="check" size={15} /> Skill assessments and level-based learning paths
                </li>
                <li>
                  <Icon name="check" size={15} /> Track lessons, progress and certificates
                </li>
              </ul>
              <button type="button" className="btn btn-primary btn-block" onClick={() => navigate(skillsHref)}>
                Enter Skill Development <Icon name="arrow" size={16} />
              </button>
              <a className="portal-sub-link" href="#/courses">
                Or browse the course catalogue first
              </a>
            </article>

            <article className="portal-card portal-employment">
              <div className="portal-card-head">
                <span className="portal-badge portal-badge-blue">
                  <Icon name="briefcase" size={22} />
                </span>
                <span className="portal-index">Portal 02</span>
              </div>
              <h2>Employment Information Portal</h2>
              <p>
                Explore local employment, internships, career options and required skills.
              </p>
              <ul className="portal-feature-list">
                <li>
                  <Icon name="check" size={15} /> {jobs} jobs and {internships} internships near you
                </li>
                <li>
                  <Icon name="check" size={15} /> Career explorer linked to matching courses
                </li>
                <li>
                  <Icon name="check" size={15} /> Save opportunities and track applications
                </li>
              </ul>
              <button type="button" className="btn btn-primary btn-block" onClick={() => navigate(employmentHref)}>
                Enter Employment Information <Icon name="arrow" size={16} />
              </button>
              <a className="portal-sub-link" href="#/careers">
                Or explore career options first
              </a>
            </article>
          </div>

          <p className="home-demo-note">
            <Icon name="award" size={15} /> Demonstration portal for a college project. Course,
            employer and learner records are illustrative demo data.
          </p>
        </div>
      </section>
    </>
  )
}