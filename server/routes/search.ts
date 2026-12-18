import { Router } from 'express'
import { rows } from '../db.ts'
import { allCourses, allOpportunities } from '../serialize.ts'
import { stateOfDistrict } from '../../src/data/locations.ts'

export const searchRouter = Router()

export type SearchType = 'course' | 'skill' | 'job' | 'internship' | 'resource' | 'entrepreneurship'

type SearchItem = {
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
  /** Fields used for matching and shown as a short relevance explanation. */
  haystack: { title: string; category: string; tags: string; body: string; place: string }
  state?: string
  district?: string
  city?: string
  mode?: string
  fee?: number
  level?: string
  states?: string[]
}

type ResourceRow = {
  id: string
  title: string
  description: string
  category: string
  topic: string
  url: string
  source: string
  kind: string
  level: string
  updated_at: number
}

type SkillRow = {
  id: string
  name: string
  category: string
  region: string | null
  states: string | null
  description: string
  duration: string | null
  level: string
  related_category: string | null
  materials: string
}

type EntrepreneurshipRow = {
  id: string
  title: string
  category: string
  summary: string
  eligibility: string | null
  reference: string | null
  kind: string
}

const TABS: Record<string, SearchType[]> = {
  everything: ['course', 'skill', 'job', 'internship', 'resource', 'entrepreneurship'],
  courses: ['course'],
  skills: ['skill'],
  jobs: ['job'],
  internships: ['internship'],
  resources: ['resource'],
  entrepreneurship: ['entrepreneurship'],
}

function norm(value: unknown): string {
  return String(value ?? '').toLowerCase()
}

function tokensFor(q: string): string[] {
  return norm(q)
    .split(/[^a-z0-9\u0900-\u097f]+/i)
    .map((token) => token.trim())
    .filter((token) => token.length > 1)
}

function matchesAll(item: SearchItem, tokens: string[]): boolean {
  if (tokens.length === 0) return true
  const text = `${item.haystack.title} ${item.haystack.category} ${item.haystack.tags} ${item.haystack.body} ${item.haystack.place}`
  return tokens.every((token) => text.includes(token))
}

function score(item: SearchItem, tokens: string[]): number {
  if (tokens.length === 0) return 1
  let total = 0
  tokens.forEach((token) => {
    if (item.haystack.title.includes(token)) total += 8
    if (item.haystack.category.includes(token)) total += 4
    if (item.haystack.tags.includes(token)) total += 3
    if (item.haystack.place.includes(token)) total += 3
    if (item.haystack.body.includes(token)) total += 1
  })
  return total
}

function buildItems(): SearchItem[] {
  const items: SearchItem[] = []

  allCourses().forEach((course) => {
    const place = [course.area, course.district, course.state].filter(Boolean).join(', ')
    items.push({
      type: 'course',
      id: course.id,
      title: course.title,
      description: course.summary,
      category: course.category,
      location: course.district ? place : 'Location not confirmed',
      source: 'CONNECT course catalogue (demo listing)',
      href: `/courses/${course.id}`,
      reason: '',
      meta: {
        provider: course.provider,
        duration: `${course.weeks} weeks`,
        fee: course.fee,
        level: course.level,
        mode: course.mode,
        district: course.district,
        state: course.state ?? stateOfDistrict(course.district) ?? '',
        eligibility: course.eligibility,
        certificate: course.certificate,
      },
      haystack: {
        title: norm(course.title),
        category: norm(course.category),
        tags: norm([...course.skills, ...course.topics, course.provider].join(' ')),
        body: norm(`${course.summary} ${course.description} ${course.level} ${course.mode} ${course.eligibility}`),
        place: norm(place),
      },
      state: course.state ?? stateOfDistrict(course.district) ?? '',
      district: course.district,
      city: course.area,
      mode: course.mode,
      fee: course.fee,
      level: course.level,
    })
  })

  rows<SkillRow>('SELECT * FROM local_skills ORDER BY name').forEach((skill) => {
    let states: string[] = []
    try {
      states = JSON.parse(skill.states ?? '[]') as string[]
    } catch {
      states = []
    }
    items.push({
      type: 'skill',
      id: skill.id,
      title: skill.name,
      description: skill.description,
      category: skill.category,
      location: states.length ? states.join(', ') : 'Across India',
      source: 'CONNECT local skill directory',
      href: `/local-skills`,
      reason: '',
      meta: {
        duration: skill.duration ?? 'Not stated',
        level: skill.level,
        states: states.join(', ') || 'All India',
        region: skill.region ?? '',
      },
      haystack: {
        title: norm(skill.name),
        category: norm(skill.category),
        tags: norm(`${skill.region ?? ''} ${skill.related_category ?? ''} ${skill.materials}`),
        body: norm(skill.description),
        place: norm(`${states.join(' ')} ${skill.region ?? ''}`),
      },
      states,
      level: skill.level,
    })
  })

  allOpportunities().forEach((job) => {
    const type: SearchType = job.kind === 'internship' ? 'internship' : 'job'
    const place = [job.area, job.district].filter(Boolean).join(', ')
    items.push({
      type,
      id: job.id,
      title: job.title,
      description: job.summary,
      category: job.category,
      location: job.district ? place : 'Location not confirmed',
      source: 'CONNECT opportunity board (demo listing)',
      href: `/jobs/${job.id}`,
      reason: '',
      meta: {
        org: job.org,
        salary: job.salaryLabel || 'Not disclosed',
        qualification: job.qualification,
        experience: job.experience,
        workMode: job.workMode,
        employment: job.employment,
        deadline: job.deadline,
      },
      haystack: {
        title: norm(job.title),
        category: norm(job.category),
        tags: norm(`${job.org} ${job.skills.join(' ')}`),
        body: norm(`${job.summary} ${job.description} ${job.qualification} ${job.experience} ${job.employment}`),
        place: norm(place),
      },
      state: stateOfDistrict(job.district) ?? '',
      district: job.district,
      city: job.area,
      level: job.experience,
    })
  })

  rows<ResourceRow>('SELECT * FROM learning_resources WHERE published = 1 ORDER BY title').forEach((item) => {
    items.push({
      type: 'resource',
      id: item.id,
      title: item.title,
      description: item.description,
      category: item.category,
      location: 'Online',
      source: item.source,
      url: item.url,
      reason: '',
      meta: {
        topic: item.topic,
        kind: item.kind,
        level: item.level,
        updated: new Date(item.updated_at).toISOString().slice(0, 10),
      },
      haystack: {
        title: norm(item.title),
        category: norm(item.category),
        tags: norm(`${item.topic} ${item.source} ${item.kind}`),
        body: norm(item.description),
        place: 'online',
      },
      level: item.level,
    })
  })

  rows<EntrepreneurshipRow>(
    'SELECT id, title, category, summary, eligibility, reference, kind FROM entrepreneurship_resources ORDER BY title',
  ).forEach((item) => {
    items.push({
      type: 'entrepreneurship',
      id: item.id,
      title: item.title,
      description: item.summary,
      category: item.category,
      location: 'India',
      source: item.reference ?? 'CONNECT entrepreneurship directory',
      url: item.reference ?? undefined,
      href: '/entrepreneurship',
      reason: '',
      meta: {
        kind: item.kind,
        eligibility: item.eligibility ?? 'Check the official page',
      },
      haystack: {
        title: norm(item.title),
        category: norm(item.category),
        tags: norm(`${item.kind} ${item.eligibility ?? ''}`),
        body: norm(item.summary),
        place: 'india',
      },
    })
  })

  return items
}

function filterItem(item: SearchItem, query: Record<string, string>): boolean {
  const category = query.category ?? ''
  const state = query.state ?? ''
  const district = query.district ?? ''
  const city = query.city ?? ''
  const mode = query.mode ?? ''
  const level = query.level ?? ''
  const fee = query.fee ?? ''

  if (category && item.category !== category) return false
  if (mode && item.mode && item.mode !== mode) return false
  if (level && item.level && item.level !== level) return false
  if (fee === 'free' && item.fee !== undefined && item.fee > 0) return false
  if (fee === 'paid' && item.fee !== undefined && item.fee === 0) return false
  if (district && item.district && item.district !== district) return false
  if (city && item.city && item.city !== city) return false
  if (state) {
    if (item.states) {
      if (item.states.length > 0 && !item.states.includes(state)) return false
    } else if (item.state && item.state !== state) return false
  }
  // Do not hide a record that has no location when a location filter is used
  // for a different content type (for example learning resources are online).
  return true
}

function appendReason(item: SearchItem, q: string, tokens: string[]) {
  if (!q) {
    item.reason = item.type === 'resource' ? 'Online learning resource' : 'Matches your current filters'
    return
  }
  const lower = norm(q)
  if (norm(item.title).includes(lower)) item.reason = 'Title matches your search'
  else if (norm(item.category).includes(lower)) item.reason = `Listed in the ${item.category} category`
  else if (tokens.every((token) => item.haystack.tags.includes(token))) item.reason = 'A related skill or provider matches'
  else if (norm(item.haystack.place).includes(lower)) item.reason = 'Located in the place you searched'
  else item.reason = 'Description matches your search'
}

searchRouter.get('/search', (req, res) => {
  const q = String(req.query.q ?? '').trim()
  const tokens = tokensFor(q)
  const tabKey = String(req.query.tab ?? 'everything')
  const allowed = TABS[tabKey] ?? TABS.everything
  const state = String(req.query.state ?? '')
  const district = String(req.query.district ?? '')
  const city = String(req.query.city ?? '')
  const category = String(req.query.category ?? '')
  const mode = String(req.query.mode ?? '')
  const level = String(req.query.level ?? '')
  const fee = String(req.query.fee ?? '')
  const sort = String(req.query.sort ?? 'relevance')
  const limit = Math.min(50, Math.max(1, Number(req.query.limit ?? 8)))
  const offset = Math.max(0, Number(req.query.offset ?? 0))

  const all = buildItems()
  const counts: Record<string, number> = { course: 0, skill: 0, job: 0, internship: 0, resource: 0, entrepreneurship: 0 }
  const matched: SearchItem[] = []

  all.forEach((item) => {
    if (!matchesAll(item, tokens)) return
    if (!filterItem(item, { state, district, city, category, mode, level, fee })) return
    counts[item.type] += 1
    if (!allowed.includes(item.type)) return
    const scored = item
    scored.reason = ''
    ;(scored as SearchItem & { score?: number }).score = score(scored, tokens)
    matched.push(scored)
  })

  matched.forEach((item) => appendReason(item, q, tokens))
  if (sort === 'title') matched.sort((a, b) => a.title.localeCompare(b.title))
  else if (sort === 'newest') matched.sort((a, b) => b.id.localeCompare(a.id))
  else
    matched.sort((a, b) => {
      const diff = ((b as SearchItem & { score?: number }).score ?? 0) - ((a as SearchItem & { score?: number }).score ?? 0)
      if (diff !== 0) return diff
      return a.title.localeCompare(b.title)
    })

  const total = matched.length
  const page = matched.slice(offset, offset + limit).map((item) => {
    const { haystack: _haystack, ...rest } = item as SearchItem & { score?: number; haystack: unknown }
    return rest
  })
  const everythingTotal = Object.values(counts).reduce((sum, value) => sum + value, 0)
  res.json({
    query: q,
    tab: tabKey,
    total: tabKey === 'everything' ? everythingTotal : (counts[allowed[0]] ?? total),
    counts,
    totalAll: everythingTotal,
    results: page,
    offset,
    limit,
    hasMore: offset + limit < total,
    note:
      'Results come from the CONNECT database. Course and job records are labelled demo listings; resources link to their real external source.',
  })
})

searchRouter.get('/search/suggest', (req, res) => {
  const q = String(req.query.q ?? '').trim()
  const tokens = tokensFor(q)
  if (tokens.length === 0) {
    res.json({ suggestions: [], categories: [], places: [] })
    return
  }
  const type = String(req.query.type ?? "")
  const items = buildItems()
    .filter((item) => matchesAll(item, tokens))
    .filter((item) => (type ? item.type === type : true))
  const scored = items
    .map((item) => ({ item, score: score(item, tokens) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
    .map(({ item }) => ({ type: item.type, id: item.id, title: item.title, category: item.category }))
  const categories = Array.from(new Set(items.map((item) => item.category))).slice(0, 6)
  const places = Array.from(
    new Set(
      items
        .map((item) => item.district || '')
        .filter(Boolean),
    ),
  ).slice(0, 5)
  res.json({ suggestions: scored, categories, places })
})

searchRouter.get('/resources', (req, res) => {
  const q = String(req.query.q ?? '').trim().toLowerCase()
  const category = String(req.query.category ?? '')
  const topic = String(req.query.topic ?? '')
  const list = rows<ResourceRow>('SELECT * FROM learning_resources WHERE published = 1 ORDER BY title')
    .filter((item) => (category ? item.category === category : true))
    .filter((item) => (topic ? item.topic === topic : true))
    .filter((item) =>
      q ? `${item.title} ${item.description} ${item.topic} ${item.source} ${item.category}`.toLowerCase().includes(q) : true,
    )
    .map((item) => ({
      id: item.id,
      title: item.title,
      description: item.description,
      category: item.category,
      topic: item.topic,
      url: item.url,
      source: item.source,
      kind: item.kind,
      level: item.level,
      updated: new Date(item.updated_at).toISOString().slice(0, 10),
    }))
  res.json({ resources: list, total: list.length })
})
