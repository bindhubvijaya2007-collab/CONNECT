/**
 * Build the LinkedIn and Indeed India opportunity datasets.
 *
 * Input files are normalised JSON records prepared from two public datasets:
 *  - LinkedIn Jobs Dataset for India (Kaggle, michellemiranda)
 *  - Indeed India job listing samples (Kaggle, PromptCloud)
 *
 *   bun scripts/import-job-datasets.ts /path/to/li_india.json /path/to/in_india.json
 *
 * Every city is matched to a real district in src/data/locations.ts. Records
 * that cannot be matched are skipped, so no listing claims a made-up place.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { DISTRICTS } from '../src/data/courses.ts'
import type { Opportunity } from '../src/data/jobs.ts'

type RawJob = {
  id: string
  title: string
  company: string
  city: string
  state: string
  description: string
  contract?: string
  exp?: string
  workType?: string
  sector?: string
  job_type?: string
  category?: string
  posted?: string
  remote?: boolean
  url?: string
}

const [liPath, inPath] = process.argv.slice(2)
if (!liPath || !inPath) {
  console.error('Usage: bun scripts/import-job-datasets.ts <linkedin.json> <indeed.json>')
  process.exit(1)
}

const CITY_ALIAS: Record<string, string> = {
  bengaluru: 'Bengaluru Urban',
  bangalore: 'Bengaluru Urban',
  'bangalore urban': 'Bengaluru Urban',
  'bengaluru east': 'Bengaluru Urban',
  'bengaluru north': 'Bengaluru Urban',
  'bengaluru south': 'Bengaluru Urban',
  'greater bengaluru area': 'Bengaluru Urban',
  mumbai: 'Mumbai Suburban',
  'mumbai city': 'Mumbai Suburban',
  'mumbai metropolitan region': 'Mumbai Suburban',
  'navi mumbai': 'Thane',
  thane: 'Thane',
  gurgaon: 'Gurugram',
  gurugram: 'Gurugram',
  delhi: 'New Delhi',
  'new delhi': 'New Delhi',
  'greater delhi area': 'New Delhi',
  'delhi cantonment': 'New Delhi',
  'delhi ncr': 'New Delhi',
  noida: 'Gautam Buddha Nagar',
  ghaziabad: 'Ghaziabad',
  faridabad: 'Faridabad',
  kochi: 'Ernakulam',
  cochin: 'Ernakulam',
  trivandrum: 'Thiruvananthapuram',
  coimbatore: 'Coimbatore',
  'greater coimbatore area': 'Coimbatore',
  kolkata: 'Kolkata',
  'greater kolkata area': 'Kolkata',
  chennai: 'Chennai',
  hyderabad: 'Hyderabad',
  pune: 'Pune',
  'pune/pimpri-chinchwad area': 'Pune',
  goa: 'North Goa',
  chandigarh: 'Chandigarh',
  pondicherry: 'Puducherry',
  puducherry: 'Puducherry',
  visakhapatnam: 'Visakhapatnam',
  vijayawada: 'NTR',
  mysore: 'Mysuru',
  mysuru: 'Mysuru',
}

const STATE_ALIAS: Record<string, string> = {
  'jammu & kashmir': 'Jammu and Kashmir',
  orissa: 'Odisha',
  uttaranchal: 'Uttarakhand',
  pondicherry: 'Puducherry',
  'dadra & nagar haveli': 'Dadra and Nagar Haveli and Daman and Diu',
  'andaman & nicobar': 'Andaman and Nicobar Islands',
}

const districtByName = new Map(DISTRICTS.map((d) => [d.name.toLowerCase(), d]))
const stateName = new Map(DISTRICTS.map((d) => [d.state.toLowerCase(), d.state]))

function findDistrict(city: string, state: string): { district: string; state: string; area: string } | null {
  const rawCity = city.trim().toLowerCase()
  const rawState = (STATE_ALIAS[state.trim().toLowerCase()] ?? state).trim()
  const wantedState = stateName.get(rawState.toLowerCase())
  if (!rawCity || !wantedState) return null
  const alias = CITY_ALIAS[rawCity]
  const direct = alias ? districtByName.get(alias.toLowerCase()) : districtByName.get(rawCity)
  const found = direct ?? DISTRICTS.find((d) => d.areas.some((area) => area.toLowerCase() === rawCity))
  if (!found || found.state !== wantedState) return null
  const area = alias && found.name === alias ? city.trim() : city.trim()
  return { district: found.name, state: found.state, area }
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
  [/\bppc\b/i, 'PPC'],
  [/\bgoogle analytics\b/i, 'Google Analytics'],
  [/\bsocial media\b/i, 'Social Media'],
  [/\bcanva\b/i, 'Canva'],
  [/\bfigma\b/i, 'Figma'],
  [/\bphotoshop\b/i, 'Photoshop'],
  [/\bautocad\b/i, 'AutoCAD'],
  [/\bsolidworks\b/i, 'SolidWorks'],
  [/\bplc\b/i, 'PLC'],
  [/\bselenium\b/i, 'Selenium'],
  [/\bmanual testing\b|\bqa\b/i, 'Testing'],
  [/\bcustomer service\b|\bcustomer support\b|\bcustomer care\b/i, 'Customer service'],
  [/\bcrm\b/i, 'CRM'],
  [/\bcommunication\b/i, 'Communication'],
  [/\baccounting\b|\bgst\b/i, 'Accounting'],
  [/\brecruit(ment|ing)?\b/i, 'Recruitment'],
  [/\bpayroll\b/i, 'Payroll'],
  [/\bnursing\b|\bpatient care\b/i, 'Patient care'],
  [/\bteaching\b/i, 'Teaching'],
]

function skillsFrom(text: string): string[] {
  const found: string[] = []
  SKILL_WORDS.forEach(([pattern, label]) => {
    if (pattern.test(text) && !found.includes(label)) found.push(label)
  })
  const listed = /skill\s*:\s*([^;]+)/i.exec(text)
  if (listed) {
    listed[1].split(/[,|]/).forEach((token) => {
      const clean = token.trim().replace(/\s+/g, ' ')
      if (!clean || clean.length > 28) return
      if (found.some((skill) => skill.toLowerCase() === clean.toLowerCase())) return
      if (found.length < 8) found.push(clean.toUpperCase() === clean ? clean : clean.charAt(0).toUpperCase() + clean.slice(1))
    })
  }
  return found.slice(0, 8)
}

function categoryFor(title: string, text: string): string {
  const hay = `${title} ${text}`.toLowerCase()
  if (/machine learning|\bai\b|artificial intelligence|data scien|data analyst|data engineer|business intelligence|power bi|tableau/.test(hay))
    return 'AI and Data Science'
  if (/web develop|frontend|front-end|full ?stack|\breact\b|wordpress|web designer/.test(title.toLowerCase())) return 'Web Development'
  if (/software|developer|programmer|java|python|android|ios|devops|cloud|network|cyber|security|qa engineer|test engineer|\.net|php|\bit\b support|technical support|sap\b|erp\b/.test(hay))
    return 'IT'
  if (/nurse|doctor|pharma|medical|health|clinical|hospital|lab technician|phlebotom|dentist|physio|caregiver/.test(hay)) return 'Healthcare'
  if (/teacher|teaching|tutor|trainer|faculty|lecturer|professor|academic/.test(hay)) return 'Education'
  if (/bank|finance|account|audit|taxation|tax analyst|credit|insurance|fintech|treasury|bookkeep/.test(hay)) return 'Banking'
  if (/graphic|designer|ux\b|ui\b|creative|illustrat|video edit|animation/.test(hay)) return 'Design'
  if (/digital marketing|\bseo\b|social media|content market|brand|growth market|marketing/.test(hay)) return 'Marketing'
  if (/\bsales\b|business development|telesales|bde\b|relationship manager|account manager|territory/.test(hay)) return 'Sales'
  if (/electrician|plumber|welder|mechanic|technician|fitter|operator|carpenter|machinist|maintenance/.test(hay))
    return 'Skilled Trades'
  if (/production|manufactur|quality engineer|quality control|mechanical|industrial engineer/.test(hay)) return 'Manufacturing'
  if (/logistics|warehouse|supply chain|delivery|dispatch|procurement/.test(hay)) return 'Logistics and Warehousing'
  if (/agri|farm|agronom|crop|horticultur|dairy/.test(hay)) return 'Agriculture'
  if (/government|public sector|municipal/.test(hay)) return 'Government Jobs'
  if (/civil engineer|site engineer|construction/.test(hay)) return 'Engineering'
  return 'Local Businesses'
}

function qualificationFor(title: string): string {
  const t = title.toLowerCase()
  if (/technician|mechanic|electrician|plumber|welder|fitter|operator|carpenter|machinist/.test(t)) return 'ITI / Diploma'
  if (/sales|retail|cashier|store|delivery|driver|support associate|reception|office assistant|data entry/.test(t)) return '12th pass'
  if (/engineer|developer|analyst|manager|consultant|accountant|teacher|nurse|designer|architect|scientist|officer|executive/.test(t))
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
    .split(/\s*[•·]\s*|\s+-\s+(?=[A-Z])/)
    .map((item) => item.trim())
    .filter((item) => item.length > 18 && item.length < 140)
    .slice(0, 4)
}

function experienceFor(level: string): string {
  const value = level.toLowerCase()
  if (value.includes('intern')) return 'Fresher'
  if (value.includes('entry')) return 'Fresher'
  if (value.includes('associate')) return '0–1 years'
  if (value.includes('mid')) return '1–3 years'
  if (value.includes('director') || value.includes('executive')) return '3+ years'
  return '0–1 years'
}

const LI_SOURCE = 'LinkedIn public job postings sample (Kaggle: LinkedIn Jobs Dataset for India)'
const IN_SOURCE = 'Indeed India job listings sample (Kaggle: PromptCloud Indeed India dataset)'

const liRaw = JSON.parse(readFileSync(liPath, 'utf8')) as RawJob[]
const inRaw = JSON.parse(readFileSync(inPath, 'utf8')) as RawJob[]

type Candidate = { raw: RawJob; loc: { district: string; state: string; area: string }; priority: number }

const liCandidates: Candidate[] = []
for (const raw of liRaw) {
  const loc = findDistrict(raw.city, raw.state)
  if (!loc || !raw.title || !raw.company) continue
  const level = (raw.exp ?? '').toLowerCase()
  if (/director|vice president|\bvp\b|chief|head of|principal|staff/.test(raw.title.toLowerCase())) continue
  if (level === 'director') continue
  const priority =
    level === 'internship'
      ? 0
      : level === 'entry level'
        ? 1
        : level === 'associate'
          ? 2
          : level === 'mid-senior level'
            ? 3
            : 4
  liCandidates.push({ raw, loc, priority })
}

liCandidates.sort((a, b) => a.priority - b.priority || (b.raw.posted ?? '').localeCompare(a.raw.posted ?? ''))

const perState = new Map<string, number>()
const chosenLi: Candidate[] = []
const seenTitleCompany = new Set<string>()
const LI_LIMIT = 56
const LI_STATE_CAP = 4
for (const candidate of liCandidates) {
  if (chosenLi.length >= LI_LIMIT) break
  const key = `${candidate.raw.title.toLowerCase()}|${candidate.raw.company.toLowerCase()}`
  if (seenTitleCompany.has(key)) continue
  const count = perState.get(candidate.loc.state) ?? 0
  if (count >= LI_STATE_CAP) continue
  perState.set(candidate.loc.state, count + 1)
  seenTitleCompany.add(key)
  chosenLi.push(candidate)
}

const inChosen: Candidate[] = []
for (const raw of inRaw) {
  const loc = findDistrict(raw.city, raw.state)
  if (!loc || !raw.title || !raw.company) continue
  if (raw.city === 'typePlace' || raw.state.includes('1 location')) continue
  inChosen.push({ raw, loc, priority: 0 })
}

const toOpportunity = (raw: RawJob, loc: Candidate['loc'], index: number, source: string, prefix: string): Opportunity => {
  const isInternship =
    /intern(ship)?\b/i.test(raw.title) ||
    (raw.contract ?? '').toLowerCase() === 'internship' ||
    (raw.exp ?? '').toLowerCase() === 'internship'
  const employment: Opportunity['employment'] = isInternship
    ? 'Internship'
    : (raw.contract ?? raw.job_type ?? '').toLowerCase().includes('part-time')
      ? 'Part-time'
      : 'Full-time'
  const remote = Boolean(raw.remote) || loc.area.toLowerCase() === 'india'
  const description = raw.description || `${raw.title} at ${raw.company}.`
  const skills = skillsFrom(`${raw.title} ${description}`)
  const summary = summarize(description, `${raw.title} at ${raw.company} in ${loc.area}.`)
  const responsibilities = bullets(description)
  return {
    id: `${prefix}-${raw.id}-${index}`,
    kind: isInternship ? 'internship' : 'job',
    title: raw.title,
    org: raw.company,
    category: categoryFor(raw.title, `${raw.workType ?? ''} ${raw.sector ?? ''} ${raw.category ?? ''} ${description}`),
    district: remote ? '' : loc.district,
    area: remote ? 'Remote' : loc.area,
    workMode: remote ? 'Remote' : 'On-site',
    employment,
    salaryMin: 0,
    salaryLabel: 'Not disclosed',
    qualification: qualificationFor(raw.title),
    experience: experienceFor(raw.exp ?? raw.contract ?? ''),
    skills,
    deadline: 'Open until filled',
    summary,
    description: description.slice(0, 1100),
    responsibilities: responsibilities.length > 0 ? responsibilities : [summary],
    applicationSteps: [
      `This sample record comes from: ${source}.`,
      raw.url
        ? 'Open the original posting link and confirm the role is still open before you apply.'
        : 'Search for this role and employer on the source job board to confirm it is still open.',
      'CONNECT does not send your details to this employer; use the link on the job page.',
    ],
    published: true,
    relatedCourseIds: [],
    locationConfirmed: true,
    source,
    ...(raw.url ? { sourceUrl: raw.url } : {}),
  }
}

const liJobs = chosenLi.map((item, index) => toOpportunity(item.raw, item.loc, index, LI_SOURCE, 'li'))
const inJobs = inChosen.map((item, index) => toOpportunity(item.raw, item.loc, index, IN_SOURCE, 'in'))

const header = `/**
 * Generated by scripts/import-job-datasets.ts from public job-board sample
 * datasets. Titles, employers, cities and descriptions come from those
 * records. Salary is "Not disclosed" because the source has no pay field.
 * These are sample listings for the CONNECT presentation, not live vacancies.
 * Check the job page for the source and original posting link.
 */
import type { Opportunity } from './jobs'

export const `

const writeFile = (path: string, variable: string, list: Opportunity[]) => {
  const body = list
    .map((job) => {
      const entries = Object.entries(job)
      return `  {\n${entries
        .map(([key, value]) => `    ${key}: ${JSON.stringify(value)},`)
        .join('\n')}\n  },`
    })
    .join('\n')
  writeFileSync(path, `${header}${variable}: Opportunity[] = [\n${body}\n]\n`)
}

writeFile('src/data/jobsLinkedInIndia.ts', 'LINKEDIN_INDIA_JOBS', liJobs)
writeFile('src/data/jobsIndeedIndia.ts', 'INDEED_INDIA_JOBS', inJobs)

console.log(`LinkedIn India listings written: ${liJobs.length}`)
console.log(`Indeed India listings written: ${inJobs.length}`)
console.log('LinkedIn states:', [...new Set(liJobs.filter((j) => j.district).map((j) => DISTRICTS.find((d) => d.name === j.district)?.state))].filter(Boolean).join(', '))
