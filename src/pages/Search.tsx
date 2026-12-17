import { useEffect, useMemo, useState } from 'react'
import { COURSES } from '../data/courses'
import { OPPORTUNITIES } from '../data/jobs'
import { LOCAL_SKILLS } from '../data/localSkills'
import { LEARNING_RESOURCES } from '../data/learningResources'
import { INDIA_STATES } from '../data/locations'
import { useApp } from '../lib/store'
import { useRoute } from '../lib/router'
import {
  SEARCH_TABS,
  clearRecentSearches,
  recentSearches,
  rememberSearch,
  runSearch,
  type SearchResponse,
  type SearchResult,
} from '../lib/search'
import { GlobalSearch } from '../components/GlobalSearch'
import { Icon } from '../components/Icons'

const PAGE_SIZE = 8

function emptyResponse(tab: string): SearchResponse {
  return {
    query: '',
    tab,
    total: 0,
    counts: { course: 0, skill: 0, job: 0, internship: 0, resource: 0, entrepreneurship: 0 },
    totalAll: 0,
    results: [],
    offset: 0,
    limit: PAGE_SIZE,
    hasMore: false,
    note: '',
  }
}

function localSearch(q: string, tab: string): SearchResponse {
  const needle = q.trim().toLowerCase()
  const word = (text: string) => text.toLowerCase().includes(needle)
  const results: SearchResult[] = []

  if (!needle) return emptyResponse(tab)
  const allowed = SEARCH_TABS.find((item) => item.key === tab)?.type

  if (!allowed || allowed === 'course') {
    COURSES.filter((course) => course.published && word(`${course.title} ${course.category} ${course.provider} ${course.skills.join(' ')} ${course.district}`)).forEach((course) => {
      results.push({
        type: 'course',
        id: course.id,
        title: course.title,
        description: course.summary,
        category: course.category,
        location: course.district || 'Location not confirmed',
        source: 'CONNECT demo course catalogue',
        href: `/courses/${course.id}`,
        reason: 'Title or skill matches your search',
        meta: {
          provider: course.provider,
          duration: `${course.weeks} weeks`,
          fee: course.fee,
          mode: course.mode,
        },
      })
    })
  }

  if (!allowed || allowed === 'skill') {
    LOCAL_SKILLS.filter((skill) => word(`${skill.name} ${skill.category} ${skill.description}`)).forEach((skill) => {
      results.push({
        type: 'skill',
        id: skill.id,
        title: skill.name,
        description: skill.description,
        category: skill.category,
        location: skill.states?.length ? skill.states.join(', ') : 'Across India',
        source: 'CONNECT local skill directory',
        href: '/local-skills',
        reason: 'Local skill in the directory',
        meta: { duration: skill.duration, level: skill.level },
      })
    })
  }

  if (!allowed || allowed === 'job' || allowed === 'internship') {
    OPPORTUNITIES.filter((job) => job.published && word(`${job.title} ${job.org} ${job.category} ${job.skills.join(' ')} ${job.district}`)).forEach((job) => {
      const type = job.kind === 'internship' ? 'internship' : 'job'
      if (allowed && allowed !== type) return
      results.push({
        type,
        id: job.id,
        title: job.title,
        description: job.summary,
        category: job.category,
        location: job.district || 'Location not confirmed',
        source: 'CONNECT demo opportunity board',
        href: `/jobs/${job.id}`,
        reason: 'Role or required skill matches',
        meta: { org: job.org, salary: job.salaryLabel, workMode: job.workMode },
      })
    })
  }

  if (!allowed || allowed === 'resource') {
    LEARNING_RESOURCES.filter((item) => word(`${item.title} ${item.category} ${item.topic} ${item.source}`)).forEach((item) => {
      results.push({
        type: 'resource',
        id: item.id,
        title: item.title,
        description: item.description,
        category: item.category,
        location: 'Online',
        source: item.source,
        url: item.url,
        reason: 'Learning resource on this topic',
        meta: { topic: item.topic, kind: item.kind, level: item.level, updated: item.updated },
      })
    })
  }

  const counts = { course: 0, skill: 0, job: 0, internship: 0, resource: 0, entrepreneurship: 0 }
  results.forEach((item) => {
    counts[item.type] += 1
  })
  return {
    ...emptyResponse(tab),
    query: q,
    counts,
    total: allowed ? counts[allowed] : results.length,
    totalAll: results.length,
    results,
    hasMore: false,
    note: 'Browser demo mode: results come from the bundled datasets. Start the API server for database search.',
  }
}

function feeLabel(value: unknown): string {
  const fee = Number(value ?? 0)
  return fee === 0 ? 'Free' : `₹${fee.toLocaleString('en-IN')}`
}

function metaValue(item: SearchResult, key: string): string {
  const value = item.meta[key]
  if (value === undefined || value === null || value === '') return ''
  if (typeof value === 'boolean') return value ? 'Yes' : 'No'
  return String(value)
}

function ResultCard({ item }: { item: SearchResult }) {
  const typeLabels: Record<string, string> = {
    course: 'Course',
    skill: 'Local skill',
    job: 'Job',
    internship: 'Internship',
    resource: 'Learning resource',
    entrepreneurship: 'Entrepreneurship',
  }
  return (
    <article className={`search-result search-result-${item.type}`}>
      <div className="search-result-head">
        <span className={`result-badge result-${item.type}`}>{typeLabels[item.type]}</span>
        <span className="result-cat">{item.category}</span>
      </div>
      <h3 className="result-title">
        {item.href ? <a href={`#${item.href}`}>{item.title}</a> : <a href={item.url} target="_blank" rel="noreferrer">{item.title}</a>}
      </h3>
      <p className="result-copy">{item.description}</p>

      <ul className="result-facts">
        {item.type === 'course' ? (
          <>
            <li>{metaValue(item, 'provider')}</li>
            <li>{metaValue(item, 'duration')}</li>
            <li>{feeLabel(item.meta.fee)}</li>
            <li>{metaValue(item, 'mode')}</li>
          </>
        ) : null}
        {item.type === 'job' || item.type === 'internship' ? (
          <>
            <li>{metaValue(item, 'org')}</li>
            <li>{metaValue(item, 'salary')}</li>
            <li>{metaValue(item, 'workMode')}</li>
          </>
        ) : null}
        {item.type === 'skill' ? (
          <>
            <li>{metaValue(item, 'duration')}</li>
            <li>{metaValue(item, 'level')}</li>
          </>
        ) : null}
        {item.type === 'resource' ? (
          <>
            <li>{metaValue(item, 'topic')}</li>
            <li>{metaValue(item, 'kind')}</li>
            <li>Updated {metaValue(item, 'updated')}</li>
          </>
        ) : null}
        {item.location ? (
          <li>
            <Icon name="pin" size={13} /> {item.location}
          </li>
        ) : null}
      </ul>

      <p className="result-reason">
        <Icon name="compass" size={13} /> {item.reason || 'Relevant to your search'}
      </p>
      <p className="result-source">Source: {item.source}</p>

      <div className="card-actions">
        {item.href ? (
          <a className="btn btn-ghost btn-sm" href={`#${item.href}`}>
            {item.type === 'resource' ? 'View details' : item.type === 'course' ? 'View course' : item.type === 'skill' ? 'Explore skill' : 'View opportunity'}
          </a>
        ) : null}
        {item.url ? (
          <a className="btn btn-primary btn-sm" href={item.url} target="_blank" rel="noreferrer">
            Open resource <Icon name="arrow" size={13} />
          </a>
        ) : null}
      </div>
    </article>
  )
}

export function SearchPage() {
  const route = useRoute()
  const { backend } = useApp()
  const initialQuery = route.query.get('q') ?? ''
  const initialTab = route.query.get('tab') ?? 'everything'
  const [q, setQ] = useState(initialQuery)
  const [tab, setTab] = useState(initialTab)
  const [state, setState] = useState('')
  const [district, setDistrict] = useState('')
  const [category, setCategory] = useState('')
  const [mode, setMode] = useState('')
  const [sort, setSort] = useState('relevance')
  const [data, setData] = useState<SearchResponse>(emptyResponse(initialTab))
  const [offset, setOffset] = useState(0)
  const [items, setItems] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [recent, setRecent] = useState<string[]>([])

  useEffect(() => {
    setRecent(recentSearches())
  }, [])

  useEffect(() => {
    const term = route.query.get('q') ?? ''
    const nextTab = route.query.get('tab') ?? 'everything'
    setQ(term)
    setTab(nextTab)
    setOffset(0)
    if (term.trim().length >= 2) {
      rememberSearch(term)
      setRecent(recentSearches())
    }
  }, [route.path, route.query])

  const stateNames = useMemo(() => INDIA_STATES.map((item) => item.name), [])
  const districts = useMemo(() => {
    const found = INDIA_STATES.find((item) => item.name === state)
    return found ? found.districts.map((item) => item.name) : []
  }, [state])

  useEffect(() => {
    const term = q.trim()
    if (term.length < 2) {
      setData(emptyResponse(tab))
      setItems([])
      setError('')
      return
    }
    setLoading(true)
    setError('')
    const params = { q: term, tab, state, district, category, mode, sort, offset, limit: PAGE_SIZE }
    if (backend === 'browser') {
      const response = localSearch(term, tab)
      setData(response)
      setItems(response.results.slice(0, PAGE_SIZE))
      setLoading(false)
      return
    }
    let alive = true
    runSearch(params)
      .then((response) => {
        if (!alive) return
        setData(response)
        setItems((previous) => (offset === 0 ? response.results : [...previous, ...response.results]))
      })
      .catch((err: Error) => {
        if (alive) setError(err.message)
      })
      .finally(() => {
        if (alive) setLoading(false)
      })
    return () => {
      alive = false
    }
  }, [q, tab, state, district, category, mode, sort, offset, backend])

  const categories = useMemo(() => {
    const set = new Set<string>()
    COURSES.forEach((item) => set.add(item.category))
    LOCAL_SKILLS.forEach((item) => set.add(item.category))
    LEARNING_RESOURCES.forEach((item) => set.add(item.category))
    return Array.from(set).sort((a, b) => a.localeCompare(b))
  }, [])

  const activeTabLabel = SEARCH_TABS.find((item) => item.key === tab)?.label ?? 'Everything'

  function resetFilters() {
    setState('')
    setDistrict('')
    setCategory('')
    setMode('')
    setSort('relevance')
    setOffset(0)
  }

  return (
    <>
      <section className="page-head search-head">
        <div className="wrap">
          <p className="eyebrow">Global search</p>
          <h1 className="page-title">
            {q.trim() ? 'Search results for: ' : 'Search everything in CONNECT.'}
            {q.trim() ? <span className="search-term">{q.trim()}</span> : null}
          </h1>
          <p className="lede">{data.note || 'Courses, skills, jobs, internships, learning resources and entrepreneurship support.'}</p>
          <div className="search-page-bar">
            <GlobalSearch
              initial={q}
              onSubmit={(value) => {
                setQ(value)
                setOffset(0)
                setItems([])
              }}
            />
          </div>
          {recent.length > 0 ? (
            <div className="recent-searches">
              <span className="recent-label">Recent searches</span>
              {recent.map((term) => (
                <button
                  key={term}
                  type="button"
                  className="chip-btn"
                  onClick={() => {
                    setQ(term)
                    setOffset(0)
                    setItems([])
                  }}
                >
                  {term}
                </button>
              ))}
              <button
                type="button"
                className="link-btn"
                onClick={() => {
                  clearRecentSearches()
                  setRecent([])
                }}
              >
                Clear history
              </button>
            </div>
          ) : null}
        </div>
      </section>

      <section className="section section-tight">
        <div className="wrap">
          <div className="tabs search-tabs" role="tablist" aria-label="Search result types">
            {SEARCH_TABS.map((item) => {
              const count = item.type ? data.counts[item.type] : data.totalAll
              return (
                <button
                  key={item.key}
                  type="button"
                  role="tab"
                  aria-selected={tab === item.key}
                  className={`tab${tab === item.key ? ' is-active' : ''}`}
                  onClick={() => {
                    setTab(item.key)
                    setOffset(0)
                    setItems([])
                  }}
                >
                  {item.label}
                  <span className="tab-count">{count ?? 0}</span>
                </button>
              )
            })}
          </div>

          <div className="search-filter-bar">
            <label className="field-inline">
              <span>State</span>
              <select
                value={state}
                onChange={(event) => {
                  setState(event.target.value)
                  setDistrict('')
                  setOffset(0)
                }}
              >
                <option value="">All states and UTs</option>
                {stateNames.map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </select>
            </label>
            <label className="field-inline">
              <span>District</span>
              <select
                value={district}
                onChange={(event) => {
                  setDistrict(event.target.value)
                  setOffset(0)
                }}
                disabled={!state}
              >
                <option value="">All districts</option>
                {districts.map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </select>
            </label>
            <label className="field-inline">
              <span>Category</span>
              <select
                value={category}
                onChange={(event) => {
                  setCategory(event.target.value)
                  setOffset(0)
                }}
              >
                <option value="">All categories</option>
                {categories.map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </select>
            </label>
            <label className="field-inline">
              <span>Mode</span>
              <select
                value={mode}
                onChange={(event) => {
                  setMode(event.target.value)
                  setOffset(0)
                }}
              >
                <option value="">Any mode</option>
                <option>Online</option>
                <option>Offline</option>
                <option>Hybrid</option>
              </select>
            </label>
            <label className="field-inline">
              <span>Sort</span>
              <select value={sort} onChange={(event) => setSort(event.target.value)}>
                <option value="relevance">Most relevant</option>
                <option value="title">Title A–Z</option>
                <option value="newest">Recently added</option>
              </select>
            </label>
            <button type="button" className="link-btn" onClick={resetFilters}>
              Clear filters
            </button>
          </div>

          <div className="results-bar">
            <p>
              <strong>{data.total}</strong> {data.total === 1 ? 'result' : 'results'} in {activeTabLabel.toLowerCase()}
              {q.trim() ? ` for “${q.trim()}”` : ''}
            </p>
            <span className="results-note">Searched across the CONNECT database</span>
          </div>

          {loading && items.length === 0 ? (
            <div className="search-loading">
              <span className="spinner" aria-hidden="true" />
              Searching courses, skills, jobs, internships and resources…
            </div>
          ) : null}

          {error ? (
            <div className="empty-state">
              <h2>Search could not run.</h2>
              <p>{error}</p>
            </div>
          ) : null}

          {!loading && !error && q.trim().length < 2 ? (
            <div className="empty-state">
              <span className="empty-icon">
                <Icon name="search" size={22} />
              </span>
              <h2>Type at least two letters to search.</h2>
              <p>Try Python, Data Structures, Tailoring, Agriculture or Bengaluru.</p>
            </div>
          ) : null}

          {!loading && !error && q.trim().length >= 2 && items.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">
                <Icon name="search" size={22} />
              </span>
              <h2>No results match that search.</h2>
              <p>
                Check the spelling, switch to <strong>Everything</strong>, or try a wider category such as Skills or
                Learning resources.
              </p>
              <div className="btn-row">
                <button type="button" className="btn btn-ghost" onClick={resetFilters}>
                  Clear filters
                </button>
                <a className="btn btn-primary" href="#/courses">
                  Browse courses
                </a>
              </div>
            </div>
          ) : null}

          {items.length > 0 ? (
            <div className="search-results">
              {items.map((item) => (
                <ResultCard key={`${item.type}-${item.id}`} item={item} />
              ))}
            </div>
          ) : null}

          {data.hasMore ? (
            <div className="load-more">
              <button
                type="button"
                className="btn btn-ghost"
                disabled={loading}
                onClick={() => setOffset((value) => value + PAGE_SIZE)}
              >
                {loading ? 'Loading…' : 'Load more results'}
              </button>
            </div>
          ) : null}

          <p className="search-disclaimer">
            Course and job records are labelled demo listings. Learning resources link to their real external source;
            CONNECT does not host or endorse them. Source names and update dates are shown on every result.
          </p>
        </div>
      </section>
    </>
  )
}
