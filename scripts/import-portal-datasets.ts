/**
 * Build the Naukri, TimesJobs and Internshala sample opportunity datasets.
 *
 * Input files are public Kaggle CSV exports:
 *   bun scripts/import-portal-datasets.ts <naukri.csv> <timesjobs.csv> <internshala.csv>
 *
 *  - Naukri.com tech jobs (shree0910/india-tech-job-market-2026-23k-records, CC BY-SA 4.0)
 *  - TimesJobs jobs data (bishop36/jobs-data, Apache 2.0)
 *  - Internshala internships (ghosh153/internshala-internship-dataset, CC0)
 *
 * Every city is matched to a real district in src/data/locations.ts. Records
 * that cannot be matched are skipped, so no listing claims a made-up place.
 * These are sample listings for the CONNECT presentation, not live vacancies.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { DISTRICTS } from '../src/data/courses.ts'
import type { Opportunity } from '../src/data/jobs.ts'

const [naukriPath, timesPath, internPath] = process.argv.slice(2)
if (!naukriPath || !timesPath || !internPath) {
  console.error('Usage: bun scripts/import-portal-datasets.ts <naukri.csv> <timesjobs.csv> <internshala.csv>')
  process.exit(1)
}

function parseCsv(text: string): Record<string, string>[] {
  const rows: string[][] = []
  let row: string[] = []
  let cell = ''
  let quoted = false
  const src = text.replace(/^\uFEFF/, '')
  for (let i = 0; i < src.length; i += 1) {
    const ch = src[i]
    if (quoted) {
      if (ch === '"') {
        if (src[i + 1] === '"') {
          cell += '"'
          i += 1
        } else quoted = false
      } else cell += ch
    } else if (ch === '"') quoted = true
    else if (ch === ',') {
      row.push(cell)
      cell = ''
    } else if (ch === '\n') {
      row.push(cell)
      rows.push(row)
      row = []
      cell = ''
    } else if (ch !== '\r') cell += ch
  }
  if (cell !== '' || row.length > 0) {
    row.push(cell)
    rows.push(row)
  }
  const header = (rows.shift() ?? []).map((h) => h.trim())
  return rows
    .filter((r) => r.some((c) => c.trim() !== ''))
    .map((r) => Object.fromEntries(header.map((h, i) => [h, (r[i] ?? '').trim()])))
}

const CITY_ALIAS: Record<string, string> = {
  bangalore: 'Bengaluru Urban',
  bengaluru: 'Bengaluru Urban',
  'bengaluru / bangalore': 'Bengaluru Urban',
  mumbai: 'Mumbai Suburban',
  'mumbai city': 'Mumbai Suburban',
  'navi mumbai': 'Thane',
  thane: 'Thane',
  delhi: 'New Delhi',
  'new delhi': 'New Delhi',
  'delhi, delhi/ncr': 'New Delhi',
  'delhi ncr': 'New Delhi',
  gurgaon: 'Gurugram',
  gurugram: 'Gurugram',
  noida: 'Gautam Buddha Nagar',
  'noida/greater noida': 'Gautam Buddha Nagar',
  'greater noida': 'Gautam Buddha Nagar',
  ghaziabad: 'Ghaziabad',
  faridabad: 'Faridabad',
  chennai: 'Chennai',
  kolkata: 'Kolkata',
  pune: 'Pune',
  hyderabad: 'Hyderabad',
  'hyderabad/secunderabad': 'Hyderabad',
  secunderabad: 'Hyderabad',
  ahmedabad: 'Ahmedabad',
  jaipur: 'Jaipur',
  indore: 'Indore',
  lucknow: 'Lucknow',
  nagpur: 'Nagpur',
  patna: 'Patna',
  bhopal: 'Bhopal',
  dehradun: 'Dehradun',
  surat: 'Surat',
  vadodara: 'Vadodara',
  rajkot: 'Rajkot',
  madurai: 'Madurai',
  coimbatore: 'Coimbatore',
  chandigarh: 'Chandigarh',
  mohali: 'Sahibzada Ajit Singh Nagar',
  cochin: 'Ernakulam',
  kochi: 'Ernakulam',
  'cochin/ kochi/ ernakulam': 'Ernakulam',
  'cochin / kochi / ernakulam': 'Ernakulam',
  ernakulam: 'Ernakulam',
  trivandrum: 'Thiruvananthapuram',
  thiruvananthapuram: 'Thiruvananthapuram',
  bhubaneswar: 'Khordha',
  bhubaneshwar: 'Khordha',
}

const districtByName = new Map(DISTRICTS.map((d) => [d.name.toLowerCase(), d]))

function findDistrict(rawLocation: string): { district: string; state: string; area: string } | null {
  const raw = rawLocation.replace(/\s+/g, ' ').trim()
  const lower = raw.toLowerCase()
  if (!lower) return null
  if (/(^|\/)\s*(remote|work from home)\b/i.test(lower) && !/[a-z]{4,},/.test(lower)) {
    return { district: '', state: '', area: 'Remote' }
  }
  const parts = raw.split(/[\/,]/).map((p) => p.trim()).filter(Boolean)
  for (const part of [raw, ...parts]) {
    const key = part.toLowerCase()
    const alias = CITY_ALIAS[key]
    const found = alias ? districtByName.get(alias.toLowerCase()) : districtByName.get(key)
    if (found) return { district: found.name, state: found.state, area: part }
    const byArea = DISTRICTS.find((d) => d.areas.some((a) => a.toLowerCase() === key))
    if (byArea) return { district: byArea.name, state: byArea.state, area: part }
  }
  return null
}

const SKILL_WORDS: [RegExp, string][] = [
  [/\bhtml5?\b/i, 'HTML'],
  [/\bcss3?\b/i, 'CSS'],
  [/\bjavascript\b|\bjs\b/i, 'JavaScript'],
  [/\btypescript\b/i, 'TypeScript'],
  [/\breact(\.js|js)?\b/i, 'React'],
  [/\bangular(js)?\b/i, 'Angular'],
  [/\bnode(\.js|js)?\b/i, 'Node.js'],
  [/\bpython\b/i, 'Python'],
  [/\bjava\b/i, 'Java'],
  [/\bsql\b/i, 'SQL'],
  [/\bmysql\b/i, 'MySQL'],
  [/\bpostgres(ql)?\b/i, 'PostgreSQL'],
  [/\bmongo(db)?\b/i, 'MongoDB'],
  [/\baws\b/i, 'AWS'],
  [/\bazure\b/i, 'Azure'],
  [/\bdocker\b/i, 'Docker'],
  [/\bkubernetes\b/i, 'Kubernetes'],
  [/\bgit(hub)?\b/i, 'Git'],
  [/\bexcel\b/i, 'Excel'],
  [/\bpower bi\b/i, 'Power BI'],
  [/\btableau\b/i, 'Tableau'],
  [/\bsalesforce\b/i, 'Salesforce'],
  [/\bsap\b/i, 'SAP'],
  [/\btally\b/i, 'Tally'],
  [/\bseo\b/i, 'SEO'],
  [/\bcanva\b/i, 'Canva'],
  [/\bfigma\b/i, 'Figma'],
  [/\bautocad\b/i, 'AutoCAD'],
  [/\bplc\b/i, 'PLC'],
  [/\bcustomer service\b|\bcustomer support\b/i, 'Customer service'],
  [/\bcommunication\b/i, 'Communication'],
  [/\baccounting\b|\bgst\b/i, 'Accounting'],
]

function titleCase(value: string): string {
  const clean = value.replace(/\s+/g, ' ').trim()
  if (!clean) return clean
  if (clean.length <= 4 && clean === clean.toUpperCase()) return clean
  return clean.charAt(0).toUpperCase() + clean.slice(1)
}

function skillsFrom(text: string, listed?: string): string[] {
  const found: string[] = []
  if (listed) {
    listed.split(/[,|]/).forEach((token) => {
      const clean = titleCase(token)
      if (!clean || clean.length > 28) return
      if (/^(not available|n\/a|none)$/i.test(clean)) return
      if (found.some((s) => s.toLowerCase() === clean.toLowerCase())) return
      if (found.length < 8) found.push(clean)
    })
  }
  SKILL_WORDS.forEach(([pattern, label]) => {
    if (pattern.test(text) && !found.some((s) => s.toLowerCase() === label.toLowerCase()) && found.length < 8)
      found.push(label)
  })
  return found.slice(0, 8)
}

const ALLOWED_CATEGORIES = new Set([
  'IT',
  'AI and Data Science',
  'Engineering',
  'Healthcare',
  'Education',
  'Agriculture',
  'Banking',
  'Government Jobs',
  'Manufacturing',
  'Marketing',
  'Sales',
  'Design',
  'Skilled Trades',
  'Local Businesses',
  'Internships',
])

function categoryFor(title: string, text: string): string {
  const hay = `${title} ${text}`.toLowerCase()
  const t = title.toLowerCase()
  if (/machine learning|\bai\b|artificial intelligence|data scien|data analyst|data engineer|business analyst|business intelligence|power bi|tableau/.test(hay))
    return 'AI and Data Science'
  if (/web develop|frontend|front-end|full ?stack|\breact\b|wordpress|web designer/.test(t)) return 'IT'
  if (/software|developer|programmer|java|python|android|ios|devops|cloud|network|cyber|security|qa engineer|test engineer|\.net|php|\bit\b support|technical support|sap\b|erp\b/.test(hay))
    return 'IT'
  if (/nurse|doctor|pharma|medical|health|clinical|hospital|lab technician|dentist|physio|caregiver/.test(hay)) return 'Healthcare'
  if (/teacher|teaching|tutor|trainer|faculty|lecturer|professor|academic/.test(hay)) return 'Education'
  if (/bank|finance|account|audit|taxation|credit|insurance|fintech|treasury|bookkeep/.test(hay)) return 'Banking'
  if (/graphic|designer|\bux\b|\bui\b|creative|illustrat|video edit|animation/.test(hay)) return 'Design'
  if (/digital marketing|\bseo\b|social media|content market|brand|growth market|marketing/.test(hay)) return 'Marketing'
  if (/\bsales\b|business development|telesales|\bbde\b|relationship manager|account manager|territory/.test(hay)) return 'Sales'
  if (/electrician|plumber|welder|mechanic|technician|fitter|operator|carpenter|machinist|maintenance/.test(hay)) return 'Skilled Trades'
  if (/production|manufactur|quality engineer|quality control|mechanical|industrial engineer/.test(hay)) return 'Manufacturing'
  if (/logistics|warehouse|supply chain|delivery|dispatch|procurement/.test(hay)) return 'Skilled Trades'
  if (/agri|farm|agronom|crop|horticultur|dairy/.test(hay)) return 'Agriculture'
  if (/government|public sector|municipal/.test(hay)) return 'Government Jobs'
  if (/civil engineer|site engineer|construction/.test(hay)) return 'Engineering'
  return 'Local Businesses'
}

function qualificationFor(title: string, hint = ''): string {
  const t = `${title} ${hint}`.toLowerCase()
  if (/iti\b|diploma|polytechnic/.test(t) && !/graduate|b\.?tech|degree/.test(t)) return 'ITI / Diploma'
  if (/technician|mechanic|electrician|plumber|welder|fitter|operator|carpenter|machinist/.test(t)) return 'ITI / Diploma'
  if (/sales|retail|cashier|store|delivery|driver|support associate|reception|office assistant|data entry/.test(t)) return '12th pass'
  if (/engineer|developer|analyst|manager|consultant|accountant|teacher|nurse|designer|architect|scientist|officer|executive|graduate/.test(t))
    return 'Graduate'
  return '12th pass'
}

function summarize(text: string, fallback: string): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (!clean) return fallback
  const sentence = clean.split(/(?<=[.!?])\s/)[0]
  const base = sentence.length > 20 ? sentence : clean
  return base.length > 175 ? `${base.slice(0, 172).trimEnd()}…` : base
}

function bullets(text: string): string[] {
  return text
    .split(/\r?\n|\s*[•·]\s*/)
    .map((line) => line.replace(/^[\s\-*]+/, '').trim())
    .filter((line) => line.length > 18 && line.length < 160)
    .slice(0, 4)
}

function experienceFromYears(min: number): string {
  if (min <= 0) return 'Fresher'
  if (min <= 1) return '0–1 years'
  if (min <= 3) return '1–3 years'
  return '3+ years'
}

function pick<T extends { loc: { district: string; state: string; area: string } }>(
  candidates: T[],
  limit: number,
  stateCap: number,
  cityCap: number,
): T[] {
  const chosen: T[] = []
  const byState = new Map<string, number>()
  const byCity = new Map<string, number>()
  for (const candidate of candidates) {
    if (chosen.length >= limit) break
    const stateKey = candidate.loc.state || 'Remote'
    const cityKey = candidate.loc.area
    if ((byState.get(stateKey) ?? 0) >= stateCap) continue
    if ((byCity.get(cityKey) ?? 0) >= cityCap) continue
    byState.set(stateKey, (byState.get(stateKey) ?? 0) + 1)
    byCity.set(cityKey, (byCity.get(cityKey) ?? 0) + 1)
    chosen.push(candidate)
  }
  return chosen
}

const header = `/**
 * Generated by scripts/import-portal-datasets.ts from a public job-board sample
 * dataset. Titles, employers, cities and descriptions come from those records.
 * These are sample listings for the CONNECT presentation, not live vacancies.
 * Check the job page for the source and original posting link.
 */
import type { Opportunity } from './jobs'

export const `

function writeFile(path: string, variable: string, list: Opportunity[]) {
  const body = list
    .map((job) => {
      const entries = Object.entries(job)
      return `  {\n${entries.map(([key, value]) => `    ${key}: ${JSON.stringify(value)},`).join('\n')}\n  },`
    })
    .join('\n')
  writeFileSync(path, `${header}${variable}: Opportunity[] = [\n${body}\n]\n`)
}

const steps = (source: string, hasUrl: boolean, board: string): string[] => [
  `This sample record comes from: ${source}.`,
  hasUrl
    ? 'Open the original posting link and confirm the role is still open before you apply.'
    : `Search for this role and employer on ${board} to confirm it is still open.`,
  'CONNECT does not send your details to this employer; use the details on the job page.',
]

/* ------------------------------ Naukri.com ------------------------------ */
const NAUKRI_SOURCE = 'Naukri.com sample (Kaggle: Indian Tech Job Market 2026, shree0910, CC BY-SA 4.0)'
const PLACEHOLDER_COMPANIES = new Set(['foreign it consulting mnc', 'not available', 'confidential', 'n/a'])
const naukriRows = parseCsv(readFileSync(naukriPath, 'utf8'))

type Candidate = { raw: Record<string, string>; loc: { district: string; state: string; area: string }; priority: number }
const naukriCandidates: Candidate[] = []
for (const raw of naukriRows) {
  const title = raw.job_title
  const company = raw.company_name
  if (!title || !company || PLACEHOLDER_COMPANIES.has(company.toLowerCase())) continue
  const desc = raw.job_description
  if (!desc || /^(not available|n\/a)$/i.test(desc)) continue
  const remote = raw.work_mode === 'Remote' || raw.location === 'Remote'
  const loc = remote ? { district: '', state: '', area: 'Remote' } : findDistrict(raw.location || raw.scraped_city)
  if (!loc) continue
  const minExp = Number.parseInt((raw.experience_raw.match(/\d+/) ?? [raw.experience_min_yrs ?? '0'])[0], 10) || 0
  if (minExp > 8) continue
  const fresher = minExp <= 1
  const priority = (fresher ? 0 : 2) + (raw.salary_disclosed === 'True' ? 0 : 1)
  naukriCandidates.push({ raw: { ...raw, _remote: remote ? '1' : '', _minExp: String(minExp) }, loc, priority })
}
naukriCandidates.sort((a, b) => a.priority - b.priority || Number(a.raw._minExp) - Number(b.raw._minExp))

const naukriChosen = pick(naukriCandidates, 40, 8, 5)

const naukriJobs: Opportunity[] = naukriChosen.map((item, index) => {
  const raw = item.raw
  const remote = raw._remote === '1'
  const minLpa = Number.parseFloat(raw.salary_min_lpa) || 0
  const maxLpa = Number.parseFloat(raw.salary_max_lpa) || 0
  const disclosed = raw.salary_disclosed === 'True' && minLpa > 0
  const salaryMin = disclosed ? Math.round((minLpa * 100000) / 12) : 0
  const salaryLabel = disclosed
    ? maxLpa > minLpa
      ? `₹${minLpa}–₹${maxLpa} LPA`
      : `₹${minLpa} LPA`
    : 'Not disclosed'
  const description = raw.job_description.replace(/\s+/g, ' ').trim()
  const summary = summarize(description, `${raw.job_title} at ${raw.company_name} in ${item.loc.area}.`)
  const responsibilities = bullets(description)
  const minExp = Number(raw._minExp) || 0
  const skills = skillsFrom(`${raw.job_title} ${description}`, /^not available$/i.test(raw.skills_required) ? '' : raw.skills_required)
  return {
    id: `nk-${raw.job_id}-${index}`,
    kind: 'job',
    title: raw.job_title,
    org: raw.company_name,
    category: categoryFor(raw.job_title, `${description} ${raw.skills_required}`),
    district: remote ? '' : item.loc.district,
    area: remote ? 'Remote' : item.loc.area,
    workMode: remote ? 'Remote' : raw.work_mode === 'Hybrid' ? 'Hybrid' : 'On-site',
    employment: 'Full-time',
    salaryMin,
    salaryLabel,
    qualification: qualificationFor(raw.job_title),
    experience: experienceFromYears(minExp),
    skills,
    deadline: 'Open until filled',
    summary,
    description: description.slice(0, 1100),
    responsibilities: responsibilities.length > 0 ? responsibilities : [summary],
    applicationSteps: steps(NAUKRI_SOURCE, Boolean(raw.job_url), 'Naukri.com'),
    published: true,
    relatedCourseIds: [],
    locationConfirmed: true,
    source: NAUKRI_SOURCE,
    ...(raw.job_url ? { sourceUrl: raw.job_url } : {}),
  }
})

/* ------------------------------- TimesJobs ------------------------------ */
const TIMES_SOURCE = 'TimesJobs sample (Kaggle: TimesJobs jobs data, bishop36, Apache 2.0)'
const timesRows = parseCsv(readFileSync(timesPath, 'utf8'))
const timesCandidates: Candidate[] = []
for (const raw of timesRows) {
  const title = raw['Job Name']
  const company = raw['Company Name']
  const desc = raw.JD
  const location = raw.Location
  if (!title || !company || !desc || !location || location === '(More Jobs)') continue
  const loc = findDistrict(location)
  if (!loc || !loc.district) continue
  const minExp = Number.parseInt((raw.YOE.match(/\d+/) ?? ['0'])[0], 10)
  timesCandidates.push({ raw: { ...raw, _minExp: String(minExp) }, loc, priority: minExp <= 2 ? 0 : 1 })
}
timesCandidates.sort((a, b) => a.priority - b.priority || Number(a.raw._minExp) - Number(b.raw._minExp))
const timesChosen = pick(timesCandidates, 24, 5, 4)

const timesJobs: Opportunity[] = timesChosen.map((item, index) => {
  const raw = item.raw
  const description = raw.JD.replace(/\s+/g, ' ').trim()
  const summary = summarize(description, `${raw['Job Name']} at ${raw['Company Name']} in ${item.loc.area}.`)
  const responsibilities = bullets(raw.JD)
  const skillText = `${raw['Job Name']} ${description}`
  return {
    id: `tj-${index}-${(raw['Job Name'].toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 30) || 'job')}`,
    kind: 'job',
    title: raw['Job Name'],
    org: raw['Company Name'],
    category: categoryFor(raw['Job Name'], `${description} ${raw['Job Function:'] ?? ''} ${raw['Industry:'] ?? ''}`),
    district: item.loc.district,
    area: item.loc.area,
    workMode: 'On-site',
    employment: 'Full-time',
    salaryMin: 0,
    salaryLabel: 'Not disclosed',
    qualification: qualificationFor(raw['Job Name'], raw['Qualification:'] ?? ''),
    experience: experienceFromYears(Number(raw._minExp)),
    skills: skillsFrom(skillText, raw.Skills),
    deadline: 'Open until filled',
    summary,
    description: description.slice(0, 1100),
    responsibilities: responsibilities.length > 0 ? responsibilities : [summary],
    applicationSteps: steps(TIMES_SOURCE, false, 'TimesJobs'),
    published: true,
    relatedCourseIds: [],
    locationConfirmed: true,
    source: TIMES_SOURCE,
  }
})

/* ------------------------------ Internshala ----------------------------- */
const INTERN_SOURCE = 'Internshala internships sample (Kaggle: Internshala internships, ghosh153, CC0)'
const internRows = parseCsv(readFileSync(internPath, 'utf8'))
const internCandidates: Candidate[] = []
for (const raw of internRows) {
  const role = raw.internship
  const company = raw.company
  if (!role || !company) continue
  const loc = findDistrict(raw.location)
  if (!loc) continue
  internCandidates.push({ raw, loc, priority: loc.district === '' ? 1 : 0 })
}
internCandidates.sort((a, b) => a.priority - b.priority || a.raw.location.localeCompare(b.raw.location))
const internChosen = pick(internCandidates, 30, 2, 3)

function parseStipend(value: string): { min: number; label: string } {
  const clean = value.replace(/\s+/g, ' ').trim()
  if (/unpaid/i.test(clean)) return { min: 0, label: 'Unpaid' }
  if (/performance/i.test(clean)) return { min: 0, label: 'Performance based' }
  const numbers = (clean.match(/\d[\d,]*/g) ?? []).map((n) => Number.parseInt(n.replace(/,/g, ''), 10))
  if (numbers.length === 0) return { min: 0, label: 'Not disclosed' }
  const fmt = (n: number) => `₹${n.toLocaleString('en-IN')}`
  const [low, high] = numbers
  if (high && high > low) return { min: low, label: `${fmt(low)}–${fmt(high)} / month` }
  return { min: low, label: `${fmt(low)} / month` }
}

const internJobs: Opportunity[] = internChosen.map((item, index) => {
  const raw = item.raw
  const remote = !item.loc.district
  const title = `${raw.internship} Intern`
  const stipend = parseStipend(raw.stipend)
  const summary = `${raw.internship} internship at ${raw.company} in ${remote ? 'Work From Home' : item.loc.area} for ${raw.duration.toLowerCase()}.`
  const description = `${summary} Stipend: ${raw.stipend}. Source listing posted on ${raw['posted on']} with an apply-by date of ${raw['apply by']} (2020 sample data). Joining: ${raw['start date']}. This is a sample listing from the Internshala dataset, not a live vacancy.`
  return {
    id: `is-${index}-${(raw.internship.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 30) || 'intern')}`,
    kind: 'internship',
    title,
    org: raw.company,
    category: categoryFor(title, ''),
    district: remote ? '' : item.loc.district,
    area: remote ? 'Remote' : item.loc.area,
    workMode: remote ? 'Remote' : 'On-site',
    employment: 'Internship',
    salaryMin: stipend.min,
    salaryLabel: stipend.label,
    qualification: qualificationFor(title),
    experience: 'Fresher',
    skills: skillsFrom(title),
    deadline: `Apply by ${raw['apply by']} (2020 sample)`,
    summary,
    description,
    responsibilities: [
      `Role: ${raw.internship} internship`,
      `Duration: ${raw.duration.toLowerCase()}`,
      `Start date: ${raw['start date'].toLowerCase()}`,
    ],
    applicationSteps: steps(INTERN_SOURCE, false, 'Internshala'),
    published: true,
    relatedCourseIds: [],
    locationConfirmed: true,
    source: INTERN_SOURCE,
  }
})

writeFile('src/data/jobsNaukriIndia.ts', 'NAUKRI_INDIA_JOBS', naukriJobs)
writeFile('src/data/jobsTimesJobsIndia.ts', 'TIMESJOBS_INDIA_JOBS', timesJobs)
writeFile('src/data/jobsInternshalaIndia.ts', 'INTERNSHALA_INDIA_JOBS', internJobs)

console.log(`Naukri listings written: ${naukriJobs.length}`)
console.log(`TimesJobs listings written: ${timesJobs.length}`)
console.log(`Internshala listings written: ${internJobs.length}`)
console.log('Naukri states:', [...new Set(naukriJobs.filter((j) => j.district).map((j) => DISTRICTS.find((d) => d.name === j.district)?.state))].filter(Boolean).join(', '))
console.log('TimesJobs states:', [...new Set(timesJobs.filter((j) => j.district).map((j) => DISTRICTS.find((d) => d.name === j.district)?.state))].filter(Boolean).join(', '))
console.log('Internshala states:', [...new Set(internJobs.filter((j) => j.district).map((j) => DISTRICTS.find((d) => d.name === j.district)?.state))].filter(Boolean).join(', '))
