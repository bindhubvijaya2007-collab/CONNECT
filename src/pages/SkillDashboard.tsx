import { useState } from 'react'
import {
  CATEGORY_GROUPS,
  VOCATIONAL_CATEGORIES,
} from '../data/courses'
import { ASSESSMENTS } from '../data/assessment'
import { isLocalTo, localRelevance } from '../data/locations'
import { useApp, progressOf, nextLesson } from '../lib/store'
import { enrollmentCategory, enrollmentModules, enrollmentTitle } from '../lib/learning'
import { CourseCard } from '../components/CourseCard'
import { SignInPrompt } from './Auth'
import { Icon, categoryIcon } from '../components/Icons'
import { DashboardSkeleton, useInitialLoading } from '../components/Skeletons'
import { navigate } from '../lib/router'

function greeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

export function SkillDashboardPage() {
  const { user, courses, learner } = useApp()
  const [query, setQuery] = useState('')
  const loading = useInitialLoading()

  if (!user) {
    return (
      <SignInPrompt
        title="Your skill dashboard is one sign-in away."
        copy="Sign in to see local courses, your assessments, learning paths, saved courses and progress in one place."
        next="/skills"
      />
    )
  }

  if (loading) return <DashboardSkeleton />

  const published = courses.filter((c) => c.published)
  const enrollments = learner.enrollments
  const latest = learner.results[0]
  const latestAssessment = latest ? ASSESSMENTS.find((a) => a.id === latest.skillId) : undefined

  const progressRows = enrollments.map((enrollment) => {
    const modules = enrollmentModules(enrollment, published)
    return {
      enrollment,
      modules,
      title: enrollmentTitle(enrollment, published),
      category: enrollmentCategory(enrollment, published),
      progress: progressOf(enrollment, modules),
      next: nextLesson(enrollment, modules),
    }
  })

  const doneLessons = progressRows.reduce(
    (sum, row) => sum + row.enrollment.completed.length,
    0,
  )
  const overall = progressRows.length
    ? Math.round(progressRows.reduce((sum, row) => sum + row.progress, 0) / progressRows.length)
    : 0

  const interestSet = new Set(user.interests)
  const recommended = published
    .filter((c) => !enrollments.some((e) => e.refId === c.id))
    .map((course) => {
      let score = course.rating
      if (interestSet.has(course.category)) score += 4
      score += localRelevance(course, user)
      if (course.fee === 0) score += 0.5
      return { course, score }
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((row) => row.course)

  const localSkills = published
    .filter((c) => isLocalTo(c, user) && c.mode !== 'Online')
    .sort((a, b) => {
      const aVoc = VOCATIONAL_CATEGORIES.includes(a.category) ? 1 : 0
      const bVoc = VOCATIONAL_CATEGORIES.includes(b.category) ? 1 : 0
      if (aVoc !== bVoc) return bVoc - aVoc
      return b.rating - a.rating
    })
    .slice(0, 3)

  const saved = learner.savedCourses
    .map((id) => published.find((c) => c.id === id))
    .filter((c): c is NonNullable<typeof c> => Boolean(c))

  const viewed = learner.viewed
    .map((id) => published.find((c) => c.id === id))
    .filter((c): c is NonNullable<typeof c> => Boolean(c))
    .slice(0, 4)

  function search(e: React.FormEvent) {
    e.preventDefault()
    navigate(`/courses${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ''}`)
  }

  return (
    <>
      <section className="page-head dash-head">
        <div className="wrap">
          <div className="dash-head-row">
            <div>
              <p className="eyebrow">CONNECT – Skill Development</p>
              <h1 className="page-title">
                {greeting()}, {user.name.split(' ')[0]}.
              </h1>
              <p className="lede">
                What would you like to learn today? Search a course, pick a local skill, or continue where you left off.
              </p>
            </div>
            <div className="dash-date">
              <span>
                <Icon name="pin" size={14} /> {user.location}, {user.district}
              </span>
              <span className="dash-education">
                <Icon name="graduation" size={14} /> {user.education}
              </span>
            </div>
          </div>

          <form className="dash-search" onSubmit={search} role="search">
            <Icon name="search" size={19} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search courses, skills or training near you"
              aria-label="Search courses, skills or training near you"
            />
            <button type="submit" className="btn btn-primary btn-sm">
              Search
            </button>
          </form>
        </div>
      </section>

      <section className="section dash-section">
        <div className="wrap">
          <div className="stat-grid">
            <div className="stat">
              <span className="stat-label">My enrolments</span>
              <strong>{enrollments.length}</strong>
              <span className="stat-note">{enrollments.filter((e) => e.refType === 'path').length} learning paths</span>
            </div>
            <div className="stat">
              <span className="stat-label">Lessons complete</span>
              <strong>{doneLessons}</strong>
              <span className="stat-note">across your active courses</span>
            </div>
            <div className="stat">
              <span className="stat-label">Saved courses</span>
              <strong>{saved.length}</strong>
              <span className="stat-note">ready to compare</span>
            </div>
            <div className="stat">
              <span className="stat-label">Assessment level</span>
              <strong>{latest ? latest.level : '—'}</strong>
              <span className="stat-note">{latestAssessment ? latestAssessment.name : 'not taken yet'}</span>
            </div>
          </div>

          <div className="dash-grid">
            <div className="dash-main">
              <div className="panel">
                <div className="panel-title-row">
                  <h2 className="panel-title">Explore categories</h2>
                  <a className="link-arrow" href="#/courses">
                    All courses <Icon name="arrow" size={15} />
                  </a>
                </div>
                <div className="category-groups">
                  {CATEGORY_GROUPS.map((group) => (
                    <div key={group.name} className="category-group">
                      <div className="category-group-head">
                        <h3>{group.name}</h3>
                        <span>{group.categories.length} areas</span>
                      </div>
                      <div className="category-chips">
                        {group.categories.map((category) => (
                          <a
                            key={category}
                            className="category-chip"
                            href={`#/courses?category=${encodeURIComponent(category)}`}
                          >
                            <Icon name={categoryIcon(category)} size={15} />
                            {category}
                          </a>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="panel">
                <div className="panel-title-row">
                  <h2 className="panel-title">Continue learning</h2>
                  <a className="link-arrow" href="#/learning">
                    My learning <Icon name="arrow" size={15} />
                  </a>
                </div>
                {progressRows.length === 0 ? (
                  <div className="empty-inline">
                    <p>You have no active courses or learning paths yet.</p>
                    <div className="btn-row">
                      <a className="btn btn-primary btn-sm" href="#/courses">
                        Browse courses
                      </a>
                      <a className="btn btn-ghost btn-sm" href="#/assessment">
                        Take an assessment
                      </a>
                    </div>
                  </div>
                ) : (
                  <ul className="continue-list">
                    {progressRows.map((row) => (
                      <li key={`${row.enrollment.refType}-${row.enrollment.refId}`} className="continue-item">
                        <div className="continue-head">
                          <div>
                            <h3>
                              <a href={row.enrollment.refType === 'path' ? '#/learning' : `#/courses/${row.enrollment.refId}`}>
                                {row.title}
                              </a>
                            </h3>
                            <p>
                              {row.enrollment.refType === 'path'
                                ? `${row.enrollment.level} learning path · ${row.modules.length} modules`
                                : `${row.category} · ${row.modules.length} modules`}
                            </p>
                          </div>
                          <span className="continue-pct">{row.progress}%</span>
                        </div>
                        <div className="progress" aria-hidden="true">
                          <span style={{ width: `${row.progress}%` }} />
                        </div>
                        <div className="continue-foot">
                          <span>{row.next ? `Next up · ${row.next.title}` : 'All lessons complete — certificate ready'}</span>
                          <a className="link-arrow" href="#/learning">
                            Continue <Icon name="arrow" size={14} />
                          </a>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="panel">
                <div className="panel-title-row">
                  <h2 className="panel-title">Recommended courses</h2>
                  <span className="panel-meta">Based on your interests and district</span>
                </div>
                <div className="course-grid course-grid-3">
                  {recommended.map((course) => (
                    <CourseCard key={course.id} course={course} compact />
                  ))}
                </div>
              </div>

              <div className="panel">
                <div className="panel-title-row">
                  <h2 className="panel-title">Local skills near you</h2>
                  <span className="panel-meta">{user.district} district</span>
                </div>
                {localSkills.length === 0 ? (
                  <p className="side-copy">
                    No in-person courses listed in {user.district} yet. Online courses are available everywhere.
                  </p>
                ) : (
                  <div className="local-skill-list">
                    {localSkills.map((course) => (
                      <a key={course.id} className="local-skill-row" href={`#/courses/${course.id}`}>
                        <span className="local-skill-icon">
                          <Icon name={categoryIcon(course.category)} size={18} />
                        </span>
                        <span className="local-skill-main">
                          <strong>{course.title}</strong>
                          <small>{course.area} · {course.provider}</small>
                        </span>
                        <span className="local-skill-meta">
                          {course.fee === 0 ? 'Free' : `₹${course.fee}`}
                          <Icon name="chevron" size={14} />
                        </span>
                      </a>
                    ))}
                  </div>
                )}
              </div>

              <div className="panel">
                <div className="panel-title-row">
                  <h2 className="panel-title">Recently viewed</h2>
                  <span className="panel-meta">{viewed.length} courses</span>
                </div>
                {viewed.length === 0 ? (
                  <p className="side-copy">Courses you open will appear here for quick comparison.</p>
                ) : (
                  <ul className="recent-list">
                    {viewed.map((course) => (
                      <li key={course.id}>
                        <a href={`#/courses/${course.id}`}>{course.title}</a>
                        <span>{course.category}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <aside className="dash-side">
              <div className="panel profile-card">
                <span className="avatar" aria-hidden="true">
                  {user.name.split(' ').map((part) => part[0]).slice(0, 2).join('')}
                </span>
                <h2>{user.name}</h2>
                <p className="profile-email">{user.email}</p>
                <span className={`chip ${user.role === 'admin' ? 'chip-teal' : 'chip-sage'}`}>
                  {user.role === 'admin' ? 'Programme admin' : 'Learner'}
                </span>
                <dl className="meta-list profile-meta">
                  <div>
                    <dt>District</dt>
                    <dd>{user.district}</dd>
                  </div>
                  <div>
                    <dt>Education</dt>
                    <dd>{user.education}</dd>
                  </div>
                </dl>
                <a className="btn btn-ghost btn-block btn-sm" href="#/profile">
                  <Icon name="edit" size={14} /> Edit profile
                </a>
                {user.role === 'admin' ? (
                  <a className="btn btn-ghost btn-block btn-sm" href="#/admin">
                    Open admin dashboard
                  </a>
                ) : null}
              </div>

              <div className="panel progress-panel">
                <h2 className="panel-title">Learning progress</h2>
                <div className="overall-progress">
                  <div
                    className="score-ring score-ring-sm"
                    style={{ '--pct': `${overall * 3.6}deg` } as React.CSSProperties}
                  >
                    <div className="score-inner">
                      <strong>{overall}%</strong>
                      <span>average</span>
                    </div>
                  </div>
                  <div>
                    <p className="side-copy">
                      {progressRows.length
                        ? `${doneLessons} lessons complete across ${progressRows.length} active enrolments.`
                        : 'Enrol in a course to start tracking progress.'}
                    </p>
                  </div>
                </div>
                <a className="btn btn-primary btn-sm btn-block" href="#/learning">
                  Open My Learning
                </a>
              </div>

              <div className="panel">
                <h2 className="panel-title">Skill assessment</h2>
                {latest ? (
                  <>
                    <p className="side-result-band">{latest.level} · {latest.pct}%</p>
                    <p className="side-copy">
                      {latestAssessment?.name}. Strengths: {latest.strengths.slice(0, 2).join(', ') || 'keep practising'}.
                    </p>
                    <a className="link-arrow" href={`#/assessment?skill=${latest.skillId}`}>
                      Retake or choose another skill <Icon name="arrow" size={14} />
                    </a>
                  </>
                ) : (
                  <>
                    <p className="side-copy">
                      Not sure where to start? A six-question assessment sets your level and builds a pathway.
                    </p>
                    <a className="btn btn-primary btn-sm btn-block" href="#/assessment">
                      Take an assessment
                    </a>
                  </>
                )}
              </div>

              <div className="panel">
                <h2 className="panel-title">Saved courses</h2>
                {saved.length === 0 ? (
                  <p className="side-copy">Nothing saved yet. Use the star on any course card.</p>
                ) : (
                  <ul className="saved-list">
                    {saved.map((course) => (
                      <li key={course.id}>
                        <a href={`#/courses/${course.id}`}>{course.title}</a>
                        <span>{course.weeks} weeks · {course.district}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="panel employment-cta-panel">
                <span className="panel-icon">
                  <Icon name="briefcase" size={18} />
                </span>
                <h2 className="panel-title">Ready for work?</h2>
                <p className="side-copy">
                  Explore jobs and internships that ask for the skills you are building.
                </p>
                <a className="btn btn-primary btn-sm btn-block" href="#/employment">
                  Employment portal <Icon name="arrow" size={14} />
                </a>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  )
}