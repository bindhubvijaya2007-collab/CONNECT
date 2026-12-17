import { useEffect, useMemo, useState } from 'react'
import { ENTREPRENEURSHIP_RESOURCES, type EntrepreneurshipResource } from '../data/entrepreneurship'
import { api } from '../lib/api'
import { useApp } from '../lib/store'
import { Icon } from '../components/Icons'

const STEPS = [
  'Check the official scheme page for current eligibility, documents and dates.',
  'Register the business (for example Udyam) so banks and buyers can verify it.',
  'Prepare a simple costing sheet: material, labour, overheads, price and margin.',
  'Open a bank account in the business name and keep sales records from day one.',
  'Start with one product or service and a small set of customers in your area.',
  'Use local training and the courses in this portal to close the skills you still need.',
]

export function EntrepreneurshipPage() {
  const { backend, courses } = useApp()
  const [resources, setResources] = useState<EntrepreneurshipResource[]>(ENTREPRENEURSHIP_RESOURCES)
  const [category, setCategory] = useState('All')

  useEffect(() => {
    if (backend !== 'server') return
    let active = true
    api<{ resources: EntrepreneurshipResource[] }>('/entrepreneurship')
      .then((data) => {
        if (active && Array.isArray(data.resources) && data.resources.length > 0) setResources(data.resources)
      })
      .catch(() => undefined)
    return () => {
      active = false
    }
  }, [backend])

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(resources.map((item) => item.category))).sort()],
    [resources],
  )
  const rows = resources.filter((item) => (category === 'All' ? true : item.category === category))
  const businessCourses = courses.filter((course) =>
    ['Entrepreneurship', 'Accounting', 'Digital Marketing', 'Communication'].includes(course.category),
  )

  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <p className="eyebrow">Objective 4 · Entrepreneurship and self-employment</p>
          <div className="page-head-row">
            <div>
              <h1 className="page-title">Start something local.</h1>
              <p className="lede">
                Self-employment ideas, business skills and the official Government of India portals for
                registration, finance and training. Every link goes to the scheme's own website.
              </p>
            </div>
            <p className="head-note">Reference links only. CONNECT does not approve or fund any scheme.</p>
          </div>
        </div>
      </section>

      <section className="section section-tight">
        <div className="wrap">
          <div className="stat-grid">
            <div className="stat-card">
              <span className="stat-label">Local business ideas</span>
              <strong>Assignment, tailoring, food, repair, dairy, crafts</strong>
              <small>Start from a skill you already have</small>
            </div>
            <div className="stat-card">
              <span className="stat-label">Official scheme references</span>
              <strong>{resources.filter((item) => item.kind === 'scheme').length}</strong>
              <small>Linked to the government portal</small>
            </div>
            <div className="stat-card">
              <span className="stat-label">Business courses</span>
              <strong>{businessCourses.length}</strong>
              <small>Entrepreneurship, accounting, marketing</small>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-tight">
        <div className="wrap">
          <div className="interest-chips category-chips">
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                className={`interest-chip${category === item ? ' is-on' : ''}`}
                onClick={() => setCategory(item)}
              >
                {item === 'All' ? 'All references' : item}
              </button>
            ))}
          </div>

          <div className="skill-dir-grid">
            {rows.map((item) => (
              <article key={item.id} className="skill-dir-card">
                <div className="skill-dir-head">
                  <span className="chip chip-sage">{item.category}</span>
                  <span className="chip">{item.kind === 'scheme' ? 'Scheme' : 'Resource'}</span>
                </div>
                <h2>{item.title}</h2>
                <p>{item.summary}</p>
                <dl className="skill-dir-meta">
                  <div>
                    <dt>Who can apply</dt>
                    <dd>{item.eligibility}</dd>
                  </div>
                </dl>
                <div className="skill-dir-foot">
                  <span className="skill-dir-count">
                    <Icon name="globe" size={14} /> Official portal
                  </span>
                  <a
                    className="btn btn-primary btn-sm"
                    href={item.reference}
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    Open official page
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-tight">
        <div className="wrap">
          <div className="panel">
            <h2 className="panel-title">Six practical steps before you apply</h2>
            <ol className="path-preview">
              {STEPS.map((step, index) => (
                <li key={step}>
                  <span className="path-num">{String(index + 1).padStart(2, '0')}</span>
                  <div>
                    <strong>{step}</strong>
                  </div>
                </li>
              ))}
            </ol>
            <p className="side-fine">
              Details such as loan amounts, subsidy rates and closing dates change. Always confirm them on the
              official page linked above — never on a forwarded message.
            </p>
            <div className="btn-row">
              <a className="btn btn-primary btn-sm" href={`#/courses?category=${encodeURIComponent('Entrepreneurship')}`}>
                Entrepreneurship courses
              </a>
              <a className="btn btn-ghost btn-sm" href="#/jobs">
                Local opportunities
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
