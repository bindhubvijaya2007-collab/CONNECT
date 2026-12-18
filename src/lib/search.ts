import { api } from './api'
import { COURSES } from '../data/courses'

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
  return api<SuggestResponse>(`/search/suggest?q=${encodeURIComponent(term)}&type=course`)
}

/**
 * Course suggestion lookup for browser demo mode (static hosting without the
 * API). It searches the same bundled course catalogue as Explore Courses, so
 * the search bar dropdown opens everywhere, not only with the API server.
 */
export function localSuggest(term: string): SuggestResponse {
  const needle = term.trim().toLowerCase()
  if (needle.length < 2) return { suggestions: [], categories: [], places: [] }
  const words = needle.split(/\s+/).filter(Boolean)
  const hit = (text: string) => {
    const lower = text.toLowerCase()
    return words.every((word) => lower.includes(word))
  }
  const matched = COURSES.filter((course) => course.published).filter((course) =>
    hit(
      `${course.title} ${course.category} ${course.provider} ${course.skills.join(' ')} ${course.topics.join(' ')} ${course.state ?? ''} ${course.district} ${course.area} ${course.summary}`,
    ),
  )
  const rank = (course: { title: string; category: string }) =>
    course.title.toLowerCase().includes(needle) ? 3 : course.category.toLowerCase().includes(needle) ? 2 : 1
  const suggestions = [...matched]
    .sort((a, b) => rank(b) - rank(a) || a.title.localeCompare(b.title))
    .slice(0, 8)
    .map((course) => ({ type: 'course' as const, id: course.id, title: course.title, category: course.category }))
  const categories = Array.from(new Set(matched.map((course) => course.category))).slice(0, 6)
  const places = Array.from(new Set(matched.map((course) => course.district).filter(Boolean))).slice(0, 5)
  return { suggestions, categories, places }
}
