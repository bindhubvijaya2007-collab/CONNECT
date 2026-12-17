import { api } from './api'

export type SearchType = 'course' | 'skill' | 'job' | 'internship' | 'resource' | 'entrepreneurship'

export type SearchResult = {
  type: SearchType
  id: string
  title: string
  description: string
  category: string
  location: string
  source: string
  url?: string
  href?: string
  reason: string
  meta: Record<string, string | number | boolean>
}

export type SearchResponse = {
  query: string
  tab: string
  total: number
  counts: Record<SearchType, number>
  totalAll: number
  results: SearchResult[]
  offset: number
  limit: number
  hasMore: boolean
  note: string
}

export type Suggestion = { type: SearchType; id: string; title: string; category: string }

export type SuggestResponse = { suggestions: Suggestion[]; categories: string[]; places: string[] }

export const SEARCH_TABS: { key: string; label: string; type?: SearchType }[] = [
  { key: 'everything', label: 'Everything' },
  { key: 'courses', label: 'Courses', type: 'course' },
  { key: 'skills', label: 'Skills', type: 'skill' },
  { key: 'jobs', label: 'Jobs', type: 'job' },
  { key: 'internships', label: 'Internships', type: 'internship' },
  { key: 'resources', label: 'Learning resources', type: 'resource' },
  { key: 'entrepreneurship', label: 'Entrepreneurship', type: 'entrepreneurship' },
]

const RECENT_KEY = 'connect.recentSearches'

export function recentSearches(): string[] {
  try {
    const value = JSON.parse(window.localStorage.getItem(RECENT_KEY) ?? '[]') as unknown
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string').slice(0, 8) : []
  } catch {
    return []
  }
}

export function rememberSearch(term: string) {
  const clean = term.trim()
  if (clean.length < 2) return
  const next = [clean, ...recentSearches().filter((item) => item.toLowerCase() !== clean.toLowerCase())].slice(0, 8)
  try {
    window.localStorage.setItem(RECENT_KEY, JSON.stringify(next))
  } catch {
    // Storage may be disabled; search still works.
  }
}

export function clearRecentSearches() {
  try {
    window.localStorage.removeItem(RECENT_KEY)
  } catch {
    // Ignore.
  }
}

export function searchQuery(params: {
  q: string
  tab: string
  state?: string
  district?: string
  city?: string
  category?: string
  mode?: string
  level?: string
  fee?: string
  sort?: string
  offset?: number
  limit?: number
}): string {
  const query = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== '') query.set(key, String(value))
  })
  return query.toString()
}

export function runSearch(params: Parameters<typeof searchQuery>[0]): Promise<SearchResponse> {
  return api<SearchResponse>(`/search?${searchQuery(params)}`)
}

export function suggest(term: string): Promise<SuggestResponse> {
  return api<SuggestResponse>(`/search/suggest?q=${encodeURIComponent(term)}`)
}
