import { useEffect, useRef, useState } from 'react'
import { navigate } from '../lib/router'
import { rememberSearch, suggest, type Suggestion } from '../lib/search'
import { useApp } from '../lib/store'
import { Icon } from './Icons'

const PLACEHOLDER = 'Search courses, skills, jobs, internships and learning resources...'

export function GlobalSearch({
  variant = 'compact',
  initial = '',
  autoFocus = false,
  onSubmit,
}: {
  variant?: 'hero' | 'compact'
  initial?: string
  autoFocus?: boolean
  onSubmit?: (value: string) => void
}) {
  const { backend } = useApp()
  const [value, setValue] = useState(initial)
  const [suggestions, setSuggestions] = useState<Suggestion[]>([])
  const [categories, setCategories] = useState<string[]>([])
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const boxRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    setValue(initial)
  }, [initial])

  useEffect(() => {
    const term = value.trim()
    if (backend === 'browser' || term.length < 2) {
      setSuggestions([])
      setCategories([])
      return
    }
    let alive = true
    setLoading(true)
    const timer = window.setTimeout(() => {
      suggest(term)
        .then((data) => {
          if (!alive) return
          setSuggestions(data.suggestions)
          setCategories(data.categories)
        })
        .catch(() => undefined)
        .finally(() => alive && setLoading(false))
    }, 220)
    return () => {
      alive = false
      window.clearTimeout(timer)
    }
  }, [value, backend])

  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (boxRef.current && !boxRef.current.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  function submit(term = value) {
    const clean = term.trim()
    if (!clean) return
    rememberSearch(clean)
    setOpen(false)
    if (onSubmit) onSubmit(clean)
    else navigate(`/search?q=${encodeURIComponent(clean)}`)
  }

  return (
    <div ref={boxRef} className={`global-search global-search-${variant}`}>
      <form
        className="global-search-form"
        role="search"
        onSubmit={(event) => {
          event.preventDefault()
          submit()
        }}
      >
        <Icon name="search" size={variant === 'hero' ? 19 : 16} />
        <input
          type="search"
          value={value}
          autoFocus={autoFocus}
          onChange={(event) => {
            setValue(event.target.value)
            setOpen(true)
          }}
          onFocus={() => setOpen(true)}
          placeholder={PLACEHOLDER}
          aria-label="Search CONNECT"
          autoComplete="off"
        />
        <button type="submit" className="btn btn-primary btn-sm">
          Search
        </button>
      </form>

      {open && (suggestions.length > 0 || categories.length > 0 || loading) ? (
        <div className="search-suggestions">
          {loading && suggestions.length === 0 ? <p className="search-suggest-note">Searching…</p> : null}
          {categories.length > 0 ? (
            <p className="search-suggest-note">
              In categories: {categories.slice(0, 4).join(' · ')}
            </p>
          ) : null}
          {suggestions.map((item) => (
            <button
              key={`${item.type}-${item.id}`}
              type="button"
              className="search-suggestion"
              onClick={() => {
                setValue(item.title)
                submit(item.title)
              }}
            >
              <span className={`suggest-type suggest-${item.type}`}>{item.type}</span>
              <span>{item.title}</span>
              <small>{item.category}</small>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}
