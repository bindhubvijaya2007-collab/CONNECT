import { useMemo, useState } from 'react'
import {
  EXPERIENCE_LEVELS,
  JOB_CATEGORIES,
  QUALIFICATION_LEVELS,
  jobSearchText,
  type OpportunityKind,
} from '../data/jobs'
import { DISTRICTS } from '../data/courses'
import { useApp } from '../lib/store'
import { useRoute } from '../lib/router'
import { JobCard } from '../components/JobCard'
import { Icon } from '../components/Icons'

type KindFilter = 'all' | OpportunityKind

export function JobsPage() {
  const { opportunities, user } = useApp()
  const route = useRoute()
  const params = route.query

  const [q, setQ] = useState(params.get('q') ?? '')
  const [kind, setKind] = useState<KindFilter>(
    params.get('kind') === 'internship' ? 'internship' : params.get('kind') === 'job' ? 'job' : 'all',
  )
  const [category, setCategory] = useState(params.get('category') ?? 'All')
  const [district, setDistrict] = useState(params.get('district') ?? '')
  const [qualification, setQualification] = useState('All')
  const [experience, setExperience] = useState('All')
  const [employment, setEmployment] = useState('All')
  const [workMode, setWorkMode] = useState('All')
  const [salary, setSalary] = useState('All')

  const published = opportunities.filter((o) => o.published)
  const activeDistrict = district || (user ? user.district : '')

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return published
      .filter((job) => {
        if (kind !== 'all' && job.kind !== kind) return false
        if (category !== 'All' && job.category !== category) return false
        if (qualification !== 'All' && job.qualification !== qualification) return false
        if (experience !== 'All' && job.experience !== experience) return false
        if (employment !== 'All' && job.employment !== employment) return false
        if (workMode !== 'All' && job.workMode !== workMode) return false
        if (salary === 'Under ₹10,000' && job.salaryMin >= 10000) return false
        if (salary === '₹10,000–₹20,000' && (job.salaryMin < 10000 || job.salaryMin > 20000)) return false
        if (salary === '₹20,000+' && job.salaryMin < 20000) return false
        if (district && job.district !== district && job.workMode !== 'Remote') return false
        if (!needle) return true
        return jobSearchText(job).includes(needle)
      })
      .sort((a, b) => {
        const aLocal = activeDistrict && a.district === activeDistrict ? 1 : 0
        const bLocal = activeDistrict && b.district === activeDistrict ? 1 : 0
        if (aLocal !== bLocal) return bLocal - aLocal
        return b.salaryMin - a.salaryMin
      })
  }, [
    published,
    kind,
    category,
    qualification,
    experience,
    employment,
    workMode,
    salary,
    activeDistrict,
    district,
    q,
  ])

  const filtered =
    q.trim() !== '' ||
    kind !== 'all' ||
    category !== 'All' ||
    district !== '' ||
    qualification !== 'All' ||
    experience !== 'All' ||
    employment !== 'All' ||
    workMode !== 'All' ||
    salary !== 'All'

  function reset() {
    setQ('')
    setKind('all')
    setCategory('All')
    setDistrict('')
    setQualification('All')
    setExperience('All')
    setEmployment('All')
    setWorkMode('All')
    setSalary('All')
  }

  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <p className="eyebrow">CONNECT – Employment Information</p>
          <div className="page-head-row">
            <div>
              <h1 className="page-title">Jobs &amp; internships.</h1>
              <p className="lede">
                Search jobs and internships from local employers and connected job portals. Filter by what
                you can do and where you can travel. Portal listings link to the original posting.
              </p>
            </div>
            <dl className="head-stats">
              <div>
                <dt>Jobs</dt>
                <dd>{published.filter((o) => o.kind === 'job').length}</dd>
              </div>
              <div>
                <dt>Internships</dt>
                <dd>{published.filter((o) => o.kind === 'internship').length}</dd>
              </div>
              <div>
                <dt>Remote</dt>
                <dd>{published.filter((o) => o.workMode === 'Remote').length}</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section className="section section-tight">
        <div className="wrap">
          <div className="tabs job-tabs" role="tablist" aria-label="Opportunity type">
            {(
              [
                ['all', 'All opportunities'],
                ['job', 'Jobs'],
                ['internship', 'Internships'],
              ] as [KindFilter, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={kind === key}
                className={`tab${kind === key ? ' is-active' : ''}`}
                onClick={() => setKind(key)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="filter-panel">
            <div className="filter-search">
              <Icon name="search" size={18} />
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search job title, employer, skill or location"
                aria-label="Search opportunities"
              />
            </div>

            <div className="filter-controls">
              <label className="field-inline">
                <span>Category</span>
                <select value={category} onChange={(e) => setCategory(e.target.value)}>
                  <option value="All">All categories</option>
                  {JOB_CATEGORIES.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>

              <label className="field-inline">
                <span>District</span>
                <select value={district} onChange={(e) => setDistrict(e.target.value)}>
                  <option value="">All districts</option>
                  {DISTRICTS.map((d) => (
                    <option key={d.name}>{d.name}</option>
                  ))}
                </select>
              </label>

              <label className="field-inline">
                <span>Qualification</span>
                <select value={qualification} onChange={(e) => setQualification(e.target.value)}>
                  <option value="All">Any qualification</option>
                  {QUALIFICATION_LEVELS.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>

              <label className="field-inline">
                <span>Experience</span>
                <select value={experience} onChange={(e) => setExperience(e.target.value)}>
                  <option value="All">Any experience</option>
                  {EXPERIENCE_LEVELS.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>

              <label className="field-inline">
                <span>Job type</span>
                <select value={employment} onChange={(e) => setEmployment(e.target.value)}>
                  <option value="All">Any type</option>
                  <option>Full-time</option>
                  <option>Part-time</option>
                  <option>Internship</option>
                </select>
              </label>

              <label className="field-inline">
                <span>Work mode</span>
                <select value={workMode} onChange={(e) => setWorkMode(e.target.value)}>
                  <option value="All">Any mode</option>
                  <option>On-site</option>
                  <option>Hybrid</option>
                  <option>Remote</option>
                </select>
              </label>

              <label className="field-inline">
                <span>Salary / stipend</span>
                <select value={salary} onChange={(e) => setSalary(e.target.value)}>
                  <option value="All">Any salary</option>
                  <option>Under ₹10,000</option>
                  <option>₹10,000–₹20,000</option>
                  <option>₹20,000+</option>
                </select>
              </label>
            </div>
          </div>

          <div className="results-bar">
            <p>
              <strong>{results.length}</strong>{' '}
              {results.length === 1 ? 'opportunity' : 'opportunities'}
              {activeDistrict ? (district ? ` · in ${activeDistrict}` : ` · prioritising ${activeDistrict}`) : ''}
            </p>
            {filtered ? (
              <button type="button" className="link-btn" onClick={reset}>
                Clear filters
              </button>
            ) : null}
          </div>

          {results.length > 0 ? (
            <div className="job-grid">
              {results.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <span className="empty-icon">
                <Icon name="briefcase" size={22} />
              </span>
              <h2>No opportunities match those filters.</h2>
              <p>Try another district, a wider salary range, or clear the qualification filter.</p>
              <button type="button" className="btn btn-ghost" onClick={reset}>
                Clear all filters
              </button>
            </div>
          )}

          <p className="jobs-demo-note">
            <Icon name="award" size={15} /> Demo listings are labelled for the CONNECT college
            presentation. Listings synced from connected job portals show their portal source and a link to
            the original posting.
          </p>
        </div>
      </section>
    </>
  )
}