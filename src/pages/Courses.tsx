import { useEffect, useMemo, useState } from 'react'
import { CATEGORIES, CATEGORY_GROUPS, ELIGIBILITY_OPTIONS, courseSearchText, type Course } from '../data/courses'
import { stateOfDistrict } from '../data/locations'
import { useApp } from '../lib/store'
import { useRoute } from '../lib/router'
import { CourseCard } from '../components/CourseCard'
import { Icon } from '../components/Icons'

type Sort = 'local' | 'popular' | 'latest' | 'rating' | 'shortest' | 'cheapest' | 'beginner'

const PAGE_SIZE = 50

function relevanceScore(course: Course, needle: string): number {
  if (!needle) return 0
  const title = course.title.toLowerCase()
  const category = course.category.toLowerCase()
  const skills = course.skills.join(' ').toLowerCase()
  let score = 0
  if (title === needle) score += 100
  if (title.startsWith(needle)) score += 40
  if (title.includes(needle)) score += 25
  if (category.includes(needle)) score += 12
  if (skills.includes(needle)) score += 8
  return score + course.rating
}

export function CoursesPage() {
  const { courses, user } = useApp()
  const route = useRoute()
  const params = route.query
  const queryString = params.toString()

  const [q, setQ] = useState(params.get('q') ?? '')
  const [category, setCategory] = useState(params.get('category') ?? 'All')
  const [stateFilter, setStateFilter] = useState(params.get('state') ?? '')
  const [district, setDistrict] = useState(params.get('district') ?? '')
  const [city, setCity] = useState('')
  const [provider, setProvider] = useState('')
  const [mode, setMode] = useState(params.get('mode') ?? 'All')
  const [fee, setFee] = useState('All')
  const [duration, setDuration] = useState('All')
  const [level, setLevel] = useState('All')
  const [eligibility, setEligibility] = useState('All')
  const [certificateOnly, setCertificateOnly] = useState(false)
  const [localOnly, setLocalOnly] = useState(params.get('local') === '1')
  const [languageFilter, setLanguageFilter] = useState('All')
  const [verificationFilter, setVerificationFilter] = useState('All')
  const [sort, setSort] = useState<Sort>('local')
  const [showFilters, setShowFilters] = useState(false)
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)

  // Keep this page in sync when the top search bar, an old /search link or a
  // link from another page opens Explore Courses with a new query.
  useEffect(() => {
    const next = new URLSearchParams(queryString)
    setQ(next.get('q') ?? '')
    setCategory(next.get('category') ?? 'All')
    setStateFilter(next.get('state') ?? '')
    setDistrict(next.get('district') ?? '')
    setCity('')
    setProvider('')
    setMode(next.get('mode') ?? 'All')
    setFee('All')
    setDuration('All')
    setLevel(next.get('level') ?? 'All')
    setEligibility(next.get('eligibility') ?? 'All')
    setCertificateOnly(false)
    setLocalOnly(next.get('local') === '1')
    setLanguageFilter('All')
    setVerificationFilter('All')
    setSort('local')
    setVisibleCount(PAGE_SIZE)
  }, [queryString])

  const idsParam = params.get('ids')
  const ids = idsParam ? idsParam.split(',') : null

  // Reflect the active search and filters in the URL without adding history
  // entries, so a course visit and Back keep the same Explore Courses view.
  useEffect(() => {
    const next = new URLSearchParams()
    if (idsParam) next.set('ids', idsParam)
    if (q.trim()) next.set('q', q.trim())
    if (category !== 'All') next.set('category', category)
    if (stateFilter) next.set('state', stateFilter)
    if (district) next.set('district', district)
    if (mode !== 'All') next.set('mode', mode)
    if (localOnly) next.set('local', '1')
    const query = next.toString()
    const target = `#/courses${query ? `?${query}` : ''}`
    if (window.location.hash !== target) {
      window.history.replaceState(null, '', target)
    }
  }, [q, category, stateFilter, district, mode, idsParam, localOnly])

  useEffect(() => {
    setVisibleCount(PAGE_SIZE)
  }, [q, category, stateFilter, district, city, provider, mode, fee, duration, level, eligibility, certificateOnly, localOnly, languageFilter, verificationFilter, sort])

  const published = courses.filter((c) => c.published)
  const activeDistrict = district || user?.district || ''

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase()
    const words = needle.split(/\s+/).filter(Boolean)
    const matchesQuery = (course: (typeof published)[number]) => {
      if (words.length === 0) return true
      const text = courseSearchText(course)
      return words.every((word) => text.includes(word))
    }
    const filtered = published.filter((course) => {
      if (ids && !ids.includes(course.id)) return false
      if (category !== 'All' && course.category !== category) return false
      if (provider && course.provider !== provider) return false
      const courseState = course.state ?? stateOfDistrict(course.district) ?? ''
      if (stateFilter && courseState !== stateFilter && course.mode !== 'Online') return false
      if (district && course.district !== district && course.mode !== 'Online') return false
      if (city && course.area !== city && course.mode !== 'Online') return false
      if (mode !== 'All' && course.mode !== mode) return false
      if (level !== 'All' && course.level !== level) return false
      if (eligibility !== 'All' && course.eligibility !== eligibility) return false
      if (certificateOnly && !course.certificate) return false
      if (languageFilter !== 'All' && (course.language ?? 'English') !== languageFilter) return false
      if (verificationFilter === 'official' && course.verification !== 'official-link') return false
      if (verificationFilter === 'demo' && course.verification === 'official-link') return false
      if (fee === 'Free' && course.fee !== 0) return false
      if (fee === 'Paid' && course.fee === 0) return false
      if (fee === 'Under ₹2,000' && course.fee > 2000) return false
      if (duration === 'Under 4 weeks' && course.weeks >= 4) return false
      if (duration === '4–8 weeks' && (course.weeks < 4 || course.weeks > 8)) return false
      if (duration === '9–12 weeks' && (course.weeks < 9 || course.weeks > 12)) return false
      if (duration === '12+ weeks' && course.weeks < 12) return false

      if (localOnly && course.mode === 'Online') return false
      const scope = district || (localOnly && user ? user.district : '')
      if (scope && course.mode !== 'Online' && course.district !== scope) return false

      return matchesQuery(course)
    })

    return [...filtered].sort((a, b) => {
      if (sort === 'local' && needle) {
        const diff = relevanceScore(b, needle) - relevanceScore(a, needle)
        if (diff !== 0) return diff
      }
      if (sort === 'popular') return b.learners - a.learners || b.rating - a.rating
      if (sort === 'latest') return b.id.localeCompare(a.id)
      if (sort === 'rating') return b.rating - a.rating
      if (sort === 'shortest') return a.weeks - b.weeks
      if (sort === 'cheapest') return a.fee - b.fee
      if (sort === 'beginner') {
        const rank = (levelName: string) => (levelName === 'Beginner' ? 0 : levelName === 'Intermediate' ? 1 : 2)
        return rank(a.level) - rank(b.level) || b.rating - a.rating
      }
      const aLocal = activeDistrict && a.district === activeDistrict && a.mode !== 'Online' ? 1 : 0
      const bLocal = activeDistrict && b.district === activeDistrict && b.mode !== 'Online' ? 1 : 0
      if (aLocal !== bLocal) return bLocal - aLocal
      return b.rating - a.rating
    })
  }, [
    published,
    ids,
    q,
    category,
    provider,
    stateFilter,
    city,
    mode,
    level,
    eligibility,
    certificateOnly,
    fee,
    duration,
    languageFilter,
    verificationFilter,
    activeDistrict,
    district,
    localOnly,
    sort,
    user,
  ])

  const districtOptions = useMemo(() => {
    const names = Array.from(
      new Set([...published.map((course) => course.district), user?.district ?? ''].filter(Boolean)),
    ).sort((a, b) => a.localeCompare(b))
    return names.map((name) => ({ name, state: stateOfDistrict(name) }))
  }, [published, user?.district])

  const stateOptions = useMemo(() => {
    const names = new Set<string>()
    published.forEach((course) => {
      const name = course.state ?? stateOfDistrict(course.district)
      if (name) names.add(name)
    })
    if (user?.state) names.add(user.state)
    return Array.from(names).sort((a, b) => a.localeCompare(b))
  }, [published, user?.state])

  const cityOptions = useMemo(() => {
    const names = new Set<string>()
    published.forEach((course) => {
      if (course.district === district && course.area) names.add(course.area)
    })
    return Array.from(names).sort((a, b) => a.localeCompare(b))
  }, [published, district])

  const providerOptions = useMemo(
    () => Array.from(new Set(published.map((course) => course.provider))).sort((a, b) => a.localeCompare(b)),
    [published],
  )

  const languageOptions = useMemo(
    () => Array.from(new Set(published.map((course) => course.language ?? 'English'))).sort((a, b) => a.localeCompare(b)),
    [published],
  )

  const visibleResults = results.slice(0, visibleCount)
  const resultIds = new Set(results.map((course) => course.id))
  const otherCourses = published
    .filter((course) => !resultIds.has(course.id))
    .map((course) => ({
      course,
      score:
        (category !== 'All' && course.category === category ? 6 : 0) +
        (course.mode === 'Online' ? 1 : 0) +
        course.rating +
        (user?.district && course.district === user.district ? 2 : 0),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 50)
    .map((item) => item.course)

  const localMatches = district
    ? results.filter((c) => c.district === district && c.mode !== 'Online')
    : []
  const noLocal = district !== '' && localMatches.length === 0
  const onlineAlternatives = published
    .filter((c) => {
      if (c.mode !== 'Online') return false
      if (category !== 'All' && c.category !== category) return false
      const needle = q.trim().toLowerCase()
      return !needle || courseSearchText(c).includes(needle)
    })
    .slice(0, 3)
  const filtered =
    q.trim() !== '' ||
    category !== 'All' ||
    stateFilter !== '' ||
    provider !== '' ||
    city !== '' ||
    district !== '' ||
    mode !== 'All' ||
    fee !== 'All' ||
    duration !== 'All' ||
    level !== 'All' ||
    eligibility !== 'All' ||
    certificateOnly ||
    localOnly ||
    languageFilter !== 'All' ||
    verificationFilter !== 'All' ||
    sort !== 'local' ||
    ids !== null

  function reset() {
    setQ('')
    setCategory('All')
    setStateFilter('')
    setDistrict('')
    setCity('')
    setProvider('')
    setMode('All')
    setFee('All')
    setDuration('All')
    setLevel('All')
    setEligibility('All')
    setCertificateOnly(false)
    setLocalOnly(false)
    setLanguageFilter('All')
    setVerificationFilter('All')
    setSort('local')
    setVisibleCount(PAGE_SIZE)
  }

  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <p className="eyebrow">Skill development · Explore Courses</p>
          <div className="page-head-row">
            <div>
              <h1 className="page-title">Explore Courses</h1>
              <p className="lede">
                Search all {published.length} local and online courses by name, category, skill or Indian district.
                Filter by location, eligibility, fees, duration and difficulty level.
              </p>
            </div>
            <dl className="head-stats">
              <div>
                <dt>Courses</dt>
                <dd>{published.length}</dd>
              </div>
              <div>
                <dt>Skill areas</dt>
                <dd>{CATEGORIES.length}</dd>
              </div>
              <div>
                <dt>No fee</dt>
                <dd>{published.filter((c) => c.fee === 0).length}</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section className="section section-tight">
        <div className="wrap">
          <div className="filter-panel">
            <div className="filter-search-row">
              <div className="filter-search">
                <Icon name="search" size={18} />
                <input
                  type="search"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search by course name, category, skill or Indian district"
                  aria-label="Search courses by name, category, skill or Indian district"
                />
              </div>
              <button
                type="button"
                className={`btn btn-ghost filter-toggle${showFilters ? ' is-on' : ''}`}
                aria-expanded={showFilters}
                onClick={() => setShowFilters((v) => !v)}
              >
                <Icon name="filter" size={16} /> Filters
              </button>
            </div>

            <div className="filter-chips" role="group" aria-label="Course category">
              <button
                type="button"
                className={`chip-btn${category === 'All' ? ' is-active' : ''}`}
                onClick={() => setCategory('All')}
              >
                All categories
              </button>
              {CATEGORIES.map((item) => (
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

            <div className={`filter-controls filter-collapsible${showFilters ? ' is-open' : ''}`}>
              <label className="field-inline">
                <span>State / UT</span>
                <select
                  value={stateFilter}
                  onChange={(e) => {
                    setStateFilter(e.target.value)
                    setDistrict('')
                    setCity('')
                  }}
                >
                  <option value="">All states and UTs</option>
                  {stateOptions.map((name) => (
                    <option key={name}>{name}</option>
                  ))}
                </select>
              </label>

              <label className="field-inline">
                <span>District</span>
                <select
                  value={district}
                  onChange={(e) => {
                    setDistrict(e.target.value)
                    setCity('')
                  }}
                >
                  <option value="">All districts</option>
                  {districtOptions
                    .filter((option) => !stateFilter || option.state === stateFilter)
                    .map((option) => (
                      <option key={`${option.state}-${option.name}`} value={option.name}>
                        {option.state ? `${option.name} — ${option.state}` : option.name}
                      </option>
                    ))}
                </select>
              </label>

              <label className="field-inline">
                <span>City / town</span>
                <select value={city} onChange={(e) => setCity(e.target.value)} disabled={!district}>
                  <option value="">All cities</option>
                  {cityOptions.map((name) => (
                    <option key={name}>{name}</option>
                  ))}
                </select>
              </label>

              <label className="field-inline">
                <span>Provider</span>
                <select value={provider} onChange={(e) => setProvider(e.target.value)}>
                  <option value="">All providers</option>
                  {providerOptions.map((name) => (
                    <option key={name}>{name}</option>
                  ))}
                </select>
              </label>

              <label className="field-inline">
                <span>Mode</span>
                <select value={mode} onChange={(e) => setMode(e.target.value)}>
                  <option value="All">All modes</option>
                  <option>Online</option>
                  <option>Offline</option>
                  <option>Hybrid</option>
                </select>
              </label>

              <label className="field-inline">
                <span>Fees</span>
                <select value={fee} onChange={(e) => setFee(e.target.value)}>
                  <option value="All">Any fee</option>
                  <option>Free</option>
                  <option>Paid</option>
                  <option>Under ₹2,000</option>
                </select>
              </label>

              <label className="field-inline">
                <span>Duration</span>
                <select value={duration} onChange={(e) => setDuration(e.target.value)}>
                  <option value="All">Any duration</option>
                  <option>Under 4 weeks</option>
                  <option>4–8 weeks</option>
                  <option>9–12 weeks</option>
                  <option>12+ weeks</option>
                </select>
              </label>

              <label className="field-inline">
                <span>Difficulty</span>
                <select value={level} onChange={(e) => setLevel(e.target.value)}>
                  <option value="All">Any level</option>
                  <option>Beginner</option>
                  <option>Intermediate</option>
                  <option>Advanced</option>
                </select>
              </label>

              <label className="field-inline">
                <span>Eligibility</span>
                <select value={eligibility} onChange={(e) => setEligibility(e.target.value)}>
                  <option value="All">Any eligibility</option>
                  {ELIGIBILITY_OPTIONS.map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </select>
              </label>

              <label className="field-inline">
                <span>Course language</span>
                <select value={languageFilter} onChange={(e) => setLanguageFilter(e.target.value)}>
                  <option value="All">Any language</option>
                  {languageOptions.map((name) => (
                    <option key={name}>{name}</option>
                  ))}
                </select>
              </label>

              <label className="field-inline">
                <span>Listing type</span>
                <select value={verificationFilter} onChange={(e) => setVerificationFilter(e.target.value)}>
                  <option value="All">All listings</option>
                  <option value="official">Official platform links</option>
                  <option value="demo">Demo listings</option>
                </select>
              </label>

              <label className="field-inline">
                <span>Sort by</span>
                <select value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
                  <option value="local">Relevance — closest first</option>
                  <option value="popular">Popularity — most learners</option>
                  <option value="latest">Latest added</option>
                  <option value="beginner">Beginner friendly</option>
                  <option value="rating">Highest rated</option>
                  <option value="shortest">Shortest duration</option>
                  <option value="cheapest">Lowest fee</option>
                </select>
              </label>

              <div className="filter-toggles">
                <label className="check-inline">
                  <input
                    type="checkbox"
                    checked={certificateOnly}
                    onChange={(e) => setCertificateOnly(e.target.checked)}
                  />
                  <span>Certificate available</span>
                </label>
                <label className="check-inline">
                  <input
                    type="checkbox"
                    checked={localOnly}
                    onChange={(e) => setLocalOnly(e.target.checked)}
                  />
                  <span>Local / nearby only</span>
                </label>
              </div>
            </div>
          </div>

          <div className="results-bar">
            <p>
              <strong>{results.length}</strong> {results.length === 1 ? 'course' : 'courses'}
              {q.trim() ? ` matching “${q.trim()}”` : ''}
              {category !== 'All' ? ` in ${category}` : ''}
              {district ? ` · ${district}` : ''}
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

          {noLocal ? (
            <div className="local-notice">
              <Icon name="pin" size={18} />
              <div>
                <strong>No in-person course in {district} matches this search.</strong>
                <p>
                  {results.length > 0
                    ? 'Online courses are available everywhere and are included in the results below.'
                    : 'Try another district or clear the category filter to see all local options.'}
                </p>
              </div>
            </div>
          ) : null}

          {results.length > 0 ? (
            <>
              <div className="course-grid">
                {visibleResults.map((course) => (
                  <CourseCard key={course.id} course={course} />
                ))}
              </div>
              {results.length > visibleCount ? (
                <div className="load-more-row">
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
                  >
                    Load {Math.min(PAGE_SIZE, results.length - visibleCount)} more courses
                  </button>
                  <span className="results-note">
                    Showing {visibleResults.length} of {results.length}
                  </span>
                </div>
              ) : null}
            </>
          ) : (
            <div className="empty-state">
              <span className="empty-icon">
                <Icon name="search" size={22} />
              </span>
              <h2>No courses match your search.</h2>
              <p>Try another course name, category, skill or Indian district, or clear a filter. You can still browse other courses below.</p>
              <button type="button" className="btn btn-ghost" onClick={reset}>
                Clear all filters
              </button>
            </div>
          )}

          {otherCourses.length > 0 && (q.trim() !== '' || filtered) ? (
            <div className="other-courses">
              <div className="section-head section-head-split">
                <div>
                  <p className="eyebrow">Keep exploring</p>
                  <h2 className="section-title">Other courses you can explore</h2>
                </div>
                <span className="results-note">Up to 50 related courses</span>
              </div>
              <div className="course-grid">
                {otherCourses.map((course) => (
                  <CourseCard key={course.id} course={course} />
                ))}
              </div>
            </div>
          ) : null}

          <div className="category-browse">
            <h2 className="panel-title">Browse by skill group</h2>
            <div className="category-groups">
              {CATEGORY_GROUPS.map((group) => (
                <div key={group.name} className="category-group">
                  <div className="category-group-head">
                    <h3>{group.name}</h3>
                    <span>{group.blurb}</span>
                  </div>
                  <div className="category-chips">
                    {group.categories.map((item) => (
                      <button
                        key={item}
                        type="button"
                        className={`category-chip${category === item ? ' is-active' : ''}`}
                        onClick={() => {
                          setCategory(item)
                          setShowFilters(true)
                          window.scrollTo({ top: 0, behavior: 'smooth' })
                        }}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
