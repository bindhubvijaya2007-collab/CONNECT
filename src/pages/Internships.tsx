import { useEffect, useMemo, useState } from 'react'
import { JOB_CATEGORIES, jobSearchText, type Opportunity } from '../data/jobs'
import { DISTRICTS } from '../data/courses'
import { stateOfDistrict } from '../data/locations'
import { useApp } from '../lib/store'
import { useRoute } from '../lib/router'
import { JobCard } from '../components/JobCard'
import { Icon } from '../components/Icons'

const PAGE_SIZE = 50

type Sort = 'relevant' | 'stipend' | 'recent'

function isExpired(job: Opportunity): boolean {
  if (job.availability === 'Expired' || job.availability === 'Closed') return true
  return Boolean(job.expiresAt && job.expiresAt < Date.now())
}

export function InternshipsPage() {
  const { opportunities, user } = useApp()
  const route = useRoute()
  const params = route.query

  const [q, setQ] = useState(params.get('q') ?? '')
  const [category, setCategory] = useState(params.get('category') ?? 'All')
  const [stateFilter, setStateFilter] = useState(params.get('state') ?? '')
  const [district, setDistrict] = useState(params.get('district') ?? '')
  const [workMode, setWorkMode] = useState('All')
  const [qualification, setQualification] = useState('All')
  const [duration, setDuration] = useState('All')
  const [stipend, setStipend] = useState('All')
  const [availability, setAvailability] = useState(params.get('availability') ?? 'Open')
  const [sort, setSort] = useState<Sort>('relevant')
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)

  useEffect(() => {
    setQ(params.get('q') ?? '')
    setCategory(params.get('category') ?? 'All')
    setStateFilter(params.get('state') ?? '')
    setDistrict(params.get('district') ?? '')
    setAvailability(params.get('availability') ?? 'Open')
    setVisibleCount(PAGE_SIZE)
  }, [route.query.toString()])

  useEffect(() => {
    setVisibleCount(PAGE_SIZE)
  }, [q, category, stateFilter, district, workMode, qualification, duration, stipend, availability, sort])

  const published = opportunities.filter((o) => o.published && o.kind === 'internship')

  const states = useMemo(() => {
    const set = new Set<string>()
    published.forEach((job) => {
      const state = stateOfDistrict(job.district)
      if (state) set.add(state)
    })
    return Array.from(set).sort((a, b) => a.localeCompare(b))
  }, [published])

  const districtOptions = useMemo(() => {
    const set = new Set<string>()
    published.forEach((job) => {
      if (job.district && (!stateFilter || stateOfDistrict(job.district) === stateFilter)) set.add(job.district)
    })
    return Array.from(set).sort((a, b) => a.localeCompare(b))
  }, [published, stateFilter])

  const durationOptions = useMemo(
    () => Array.from(new Set(published.map((job) => job.duration).filter(Boolean) as string[])).sort(),
    [published],
  )

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase()
    const list = published.filter((job) => {
      if (category !== 'All' && job.category !== category) return false
      if (stateFilter && stateOfDistrict(job.district) !== stateFilter && job.workMode !== 'Remote') return false
      if (district && job.district !== district && job.workMode !== 'Remote') return false
      if (workMode !== 'All' && job.workMode !== workMode) return false
      if (qualification !== 'All' && job.qualification !== qualification) return false
      if (duration !== 'All' && job.duration !== duration) return false
      if (stipend === 'Under ₹8,000' && job.salaryMin >= 8000) return false
      if (stipend === '₹8,000–₹12,000' && (job.salaryMin < 8000 || job.salaryMin > 12000)) return false
      if (stipend === '₹12,000+' && job.salaryMin < 12000) return false
      if (availability === 'Open' && isExpired(job)) return false
      if (availability === 'Expired' && !isExpired(job)) return false
      if (!needle) return true
      return jobSearchText(job).includes(needle)
    })

    const activeDistrict = district || user?.district || ''
    return list.sort((a, b) => {
      if (sort === 'stipend') return b.salaryMin - a.salaryMin
      if (sort === 'recent') return b.id.localeCompare(a.id)
      const aLocal = activeDistrict && a.district === activeDistrict ? 1 : 0
      const bLocal = activeDistrict && b.district === activeDistrict ? 1 : 0
      if (aLocal !== bLocal) return bLocal - aLocal
      return b.salaryMin - a.salaryMin
    })
  }, [published, q, category, stateFilter, district, workMode, qualification, duration, stipend, availability, sort, user?.district])

  const visible = results.slice(0, visibleCount)
  const openCount = published.filter((job) => !isExpired(job)).length
  const expiredCount = published.length - openCount
  const remoteCount = published.filter((job) => job.workMode === 'Remote').length
  const filtered =
    q.trim() !== '' ||
    category !== 'All' ||
    stateFilter !== '' ||
    district !== '' ||
    workMode !== 'All' ||
    qualification !== 'All' ||
    duration !== 'All' ||
    stipend !== 'All' ||
    availability !== 'Open' ||
    sort !== 'relevant'

  function reset() {
    setQ('')
    setCategory('All')
    setStateFilter('')
    setDistrict('')
    setWorkMode('All')
    setQualification('All')
    setDuration('All')
    setStipend('All')
    setAvailability('Open')
    setSort('relevant')
    setVisibleCount(PAGE_SIZE)
  }

  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <p className="eyebrow">CONNECT – Employment Information</p>
          <div className="page-head-row">
            <div>
              <h1 className="page-title">Internships.</h1>
              <p className="lede">
                Find internships across Indian districts. Filter by location, skills, duration, stipend
                and work mode. Demo records are labelled clearly and show the CONNECT demo application
                link; sample-dataset records link to the original source when one exists.
              </p>
            </div>
            <dl className="head-stats">
              <div>
                <dt>Internships</dt>
                <dd>{published.length}</dd>
              </div>
              <div>
                <dt>Open</dt>
                <dd>{openCount}</dd>
              </div>
              <div>
                <dt>Remote</dt>
                <dd>{remoteCount}</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section className="section section-tight">
        <div className="wrap">
          <div className="filter-panel">
            <div className="filter-search">
              <Icon name="search" size={18} />
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search internship title, organisation, skill or district"
                aria-label="Search internships"
              />
            </div>

            <div className="filter-chips" role="group" aria-label="Internship category">
              <button
                type="button"
                className={`chip-btn${category === 'All' ? ' is-active' : ''}`}
                onClick={() => setCategory('All')}
              >
                All categories
              </button>
              {JOB_CATEGORIES.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`chip-btn${category === item ? ' is-active' : ''}`}
                  onClick={() => setCategory(item)}
                >
                  {item}
                </button>
              ))}
            </div>

            <div className="filter-controls">
              <label className="field-inline">
                <span>State / UT</span>
                <select
                  value={stateFilter}
                  onChange={(e) => {
                    setStateFilter(e.target.value)
                    setDistrict('')
                  }}
                >
                  <option value="">All states and UTs</option>
                  {states.map((name) => (
                    <option key={name}>{name}</option>
                  ))}
                </select>
              </label>

              <label className="field-inline">
                <span>District</span>
                <select value={district} onChange={(e) => setDistrict(e.target.value)}>
                  <option value="">All districts</option>
                  {districtOptions.map((name) => (
                    <option key={name}>{name}</option>
                  ))}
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
                <span>Eligibility</span>
                <select value={qualification} onChange={(e) => setQualification(e.target.value)}>
                  <option value="All">Any qualification</option>
                  <option>No formal qualification</option>
                  <option>10th pass</option>
                  <option>12th pass</option>
                  <option>ITI / Diploma</option>
                  <option>Graduate</option>
                </select>
              </label>

              <label className="field-inline">
                <span>Duration</span>
                <select value={duration} onChange={(e) => setDuration(e.target.value)}>
                  <option value="All">Any duration</option>
                  {durationOptions.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>

              <label className="field-inline">
                <span>Stipend</span>
                <select value={stipend} onChange={(e) => setStipend(e.target.value)}>
                  <option value="All">Any stipend</option>
                  <option>Under ₹8,000</option>
                  <option>₹8,000–₹12,000</option>
                  <option>₹12,000+</option>
                </select>
              </label>

              <label className="field-inline">
                <span>Availability</span>
                <select value={availability} onChange={(e) => setAvailability(e.target.value)}>
                  <option value="Open">Open only</option>
                  <option value="Expired">Expired / closed</option>
                  <option value="All">All records</option>
                </select>
              </label>

              <label className="field-inline">
                <span>Sort by</span>
                <select value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
                  <option value="relevant">Most relevant — closest first</option>
                  <option value="stipend">Highest stipend</option>
                  <option value="recent">Recently added</option>
                </select>
              </label>
            </div>
          </div>

          <div className="results-bar">
            <p>
              <strong>{results.length}</strong> {results.length === 1 ? 'internship' : 'internships'}
              {q.trim() ? ` matching “${q.trim()}”` : ''}
              {district ? ` · ${district}` : ''}
              {expiredCount > 0 && availability === 'All' ? ` · ${expiredCount} marked expired` : ''}
            </p>
            <div className="results-actions">
              {user ? <span className="results-note">Your district: {user.district}</span> : null}
              {filtered ? (
                <button type="button" className="link-btn" onClick={reset}>
                  Clear filters
                </button>
              ) : null}
            </div>
          </div>

          {visible.length > 0 ? (
            <>
              <div className="job-grid">
                {visible.map((job) => (
                  <JobCard key={job.id} job={job} />
                ))}
              </div>
              {results.length > visibleCount ? (
                <div className="load-more-row">
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
                  >
                    Load {Math.min(PAGE_SIZE, results.length - visibleCount)} more internships
                  </button>
                  <span className="results-note">
                    Showing {visible.length} of {results.length}
                  </span>
                </div>
              ) : null}
            </>
          ) : (
            <div className="empty-state">
              <span className="empty-icon">
                <Icon name="briefcase" size={22} />
              </span>
              <h2>No internships match those filters.</h2>
              <p>Try another district, work mode, duration or stipend range.</p>
              <button type="button" className="btn btn-ghost" onClick={reset}>
                Clear all filters
              </button>
            </div>
          )}

          <p className="jobs-demo-note">
            <Icon name="award" size={15} /> Internship records are labelled demo data unless they come
            from a public sample dataset or a connected portal. Demo records use the CONNECT demo
            application flow; they are not real vacancies.
          </p>
        </div>
      </section>
    </>
  )
}
