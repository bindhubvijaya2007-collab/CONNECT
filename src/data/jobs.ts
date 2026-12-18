import { INDIA_OPPORTUNITIES } from './indiaOpportunities'
import { LINKEDIN_INDIA_JOBS } from './jobsLinkedInIndia'
import { INDEED_INDIA_JOBS } from './jobsIndeedIndia'
import { NAUKRI_INDIA_JOBS } from './jobsNaukriIndia'
import { TIMESJOBS_INDIA_JOBS } from './jobsTimesJobsIndia'
import { INTERNSHALA_INDIA_JOBS } from './jobsInternshalaIndia'
import { EXPANDED_OPPORTUNITIES } from './jobsExpanded'

export type OpportunityKind = 'job' | 'internship'
export type WorkMode = 'On-site' | 'Remote' | 'Hybrid'
export type EmploymentType = 'Full-time' | 'Part-time' | 'Internship'

export type Opportunity = {
  id: string
  kind: OpportunityKind
  title: string
  org: string
  category: string
  district: string
  area: string
  workMode: WorkMode
  employment: EmploymentType
  salaryMin: number
  salaryLabel: string
  qualification: string
  experience: string
  skills: string[]
  deadline: string
  summary: string
  description: string
  responsibilities: string[]
  applicationSteps: string[]
  published: boolean
  skillId?: string
  relatedCourseIds: string[]
  /** False for demo listings whose location is not confirmed. */
  locationConfirmed?: boolean
  /** Which public dataset a sample listing came from, when imported. */
  source?: string
  /** Link to the original posting on the source job board, when known. */
  sourceUrl?: string
  /** Set when the listing came from a connected job portal API sync. */
  portalId?: string
  importedAt?: number
  /** Internship duration, when known. */
  duration?: string
  /** Official application link, or the CONNECT detail page for demo records. */
  applicationUrl?: string
  /** Current availability status. Expired records stay visible but are marked. */
  availability?: 'Open' | 'Closed' | 'Expired'
  /** Date the entry was last checked or prepared (ISO date). */
  lastVerified?: string
  /** demo = sample listing; sample-dataset = public Kaggle sample; portal = live API sync. */
  verification?: 'demo' | 'sample-dataset' | 'portal' | 'official-link'
  /** True for clearly labelled demo entries. */
  demo?: boolean
  /** Timestamp after which the listing is treated as expired. */
  expiresAt?: number
  /** Set by the daily update when the application or source link could not be reached. */
  linkStatus?: 'ok' | 'unreachable'
  /** Set when the daily update hid this record as a duplicate of another id. */
  duplicateOf?: string
}

export const JOB_CATEGORIES = [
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
]

export const EXPERIENCE_LEVELS = ['Fresher', '0–1 years', '1–3 years', '3+ years']
export const QUALIFICATION_LEVELS = [
  'No formal qualification',
  '10th pass',
  '12th pass',
  'ITI / Diploma',
  'Graduate',
]

export const opportunity = (
  input: Omit<Opportunity, 'published'> & { published?: boolean },
): Opportunity => ({ published: true, ...input })

const OPPORTUNITIES_RAW: Opportunity[] = [
  opportunity({
    id: 'junior-web-developer',
    kind: 'job',
    title: 'Junior Web Developer',
    org: 'Northfield Digital Studio',
    category: 'IT',
    district: 'Northfield',
    area: 'Civic Quarter',
    workMode: 'Hybrid',
    employment: 'Full-time',
    salaryMin: 18000,
    salaryLabel: '₹18,000–₹28,000 / month',
    qualification: 'Graduate',
    experience: '0–1 years',
    skills: ['HTML', 'CSS', 'JavaScript', 'Git'],
    deadline: '31 January',
    summary:
      'Build and maintain small business websites with a friendly local studio; portfolio matters more than marks.',
    description:
      'You will work with a senior developer on three to five client sites, fix layout bugs, add content sections and learn the studio’s review process. Training is provided on the job and there is a clear route to developer after twelve months.',
    responsibilities: [
      'Convert designs into responsive HTML and CSS',
      'Add small JavaScript interactions and forms',
      'Test pages on phones and browsers',
      'Keep client content and backups up to date',
    ],
    applicationSteps: [
      'Send a short note and a link to any website you have built.',
      'A 30-minute call about how you approach a layout problem.',
      'A paid two-hour trial task on a real page.',
    ],
    skillId: 'web-development',
    relatedCourseIds: ['web-development', 'fullstack-web'],
  }),
  opportunity({
    id: 'data-analyst-trainee',
    kind: 'job',
    title: 'Data Analyst Trainee',
    org: 'Riverside Retail Group',
    category: 'AI and Data Science',
    district: 'Riverside',
    area: 'Green Park',
    workMode: 'Hybrid',
    employment: 'Full-time',
    salaryMin: 20000,
    salaryLabel: '₹20,000–₹30,000 / month',
    qualification: 'Graduate',
    experience: 'Fresher',
    skills: ['Excel', 'SQL', 'Charts', 'Attention to detail'],
    deadline: '28 January',
    summary:
      'Turn shop sales data into weekly reports for buyers and store managers, with structured training.',
    description:
      'A trainee role for someone comfortable with spreadsheets and curious about data. You will clean sales exports, maintain weekly dashboards and answer specific questions from store managers. SQL training is provided in the first month.',
    responsibilities: [
      'Clean and combine weekly sales exports',
      'Maintain the buying team’s dashboard',
      'Investigate stock and sales anomalies',
      'Write short plain-language summaries',
    ],
    applicationSteps: [
      'Apply with a one-page CV.',
      'Complete a 45-minute spreadsheet task.',
      'Interview with the buying manager.',
    ],
    skillId: 'data-analytics',
    relatedCourseIds: ['data-analytics', 'ai-data-science', 'python-programming'],
  }),
  opportunity({
    id: 'solar-technician',
    kind: 'job',
    title: 'Solar Installation Technician',
    org: 'GreenGrid Energy',
    category: 'Engineering',
    district: 'Eastport',
    area: 'Industrial Estate',
    workMode: 'On-site',
    employment: 'Full-time',
    salaryMin: 16000,
    salaryLabel: '₹16,000–₹22,000 / month',
    qualification: 'ITI / Diploma',
    experience: '0–1 years',
    skills: ['Electrical safety', 'Panel mounting', 'Fault finding', 'Working at height'],
    deadline: '5 February',
    summary:
      'Join a rooftop solar crew; safety training and supervised installation hours are provided.',
    description:
      'Work in a two-person crew installing rooftop systems for homes and small businesses. The role involves site survey, mounting, cable management and testing, with a strong safety culture and proper equipment supplied.',
    responsibilities: [
      'Survey roofs and record measurements',
      'Mount rails and panels safely',
      'Run and terminate DC cabling',
      'Test strings and complete handover sheets',
    ],
    applicationSteps: [
      'Apply online or at the Eastport office.',
      'Practical trade test (half day).',
      'Safety induction and site trial.',
    ],
    skillId: 'electrical',
    relatedCourseIds: ['electrical-repair', 'welding'],
  }),
  opportunity({
    id: 'healthcare-assistant',
    kind: 'job',
    title: 'Healthcare Assistant',
    org: 'Meridian Care Home',
    category: 'Healthcare',
    district: 'Southbank',
    area: 'Meridian',
    workMode: 'On-site',
    employment: 'Full-time',
    salaryMin: 14000,
    salaryLabel: '₹14,000–₹18,000 / month',
    qualification: '12th pass',
    experience: 'Fresher',
    skills: ['Patient care', 'Infection control', 'Observation', 'Team communication'],
    deadline: '20 January',
    summary:
      'Support residents with daily care in a supervised care home; certificate holders start on a higher band.',
    description:
      'A patient-facing role for caring, reliable people. You will assist with mobility, meals and personal care, record observations and hand over to the nursing team. Shift allowances and meals are included.',
    responsibilities: [
      'Assist residents with mobility and personal care',
      'Record food, fluid and simple observations',
      'Follow infection-control routines',
      'Hand over clearly at shift change',
    ],
    applicationSteps: [
      'Apply with a CV and certificate if held.',
      'Informal interview and site visit.',
      'Two-day shadow shift before confirmation.',
    ],
    relatedCourseIds: ['healthcare-assistance', 'communication'],
  }),
  opportunity({
    id: 'pre-school-teacher',
    kind: 'job',
    title: 'Pre-school Assistant Teacher',
    org: 'Little Steps Pre-school',
    category: 'Education',
    district: 'Southbank',
    area: 'Lake Road',
    workMode: 'On-site',
    employment: 'Part-time',
    salaryMin: 12000,
    salaryLabel: '₹12,000–₹16,000 / month',
    qualification: '12th pass',
    experience: '0–1 years',
    skills: ['Child care', 'Activity planning', 'Patience', 'Parent communication'],
    deadline: '25 January',
    summary:
      'Part-time mornings supporting a pre-school class, ideal alongside further study.',
    description:
      'Assist the lead teacher with a class of sixteen children aged three to five. Plan one activity a week, help at snack and outdoor time, and keep simple observation notes for parents.',
    responsibilities: [
      'Support circle time and free play',
      'Prepare and run one activity each week',
      'Keep the room safe and tidy',
      'Record brief daily notes for parents',
    ],
    applicationSteps: [
      'Send a CV and a short paragraph about why you enjoy working with children.',
      'Interview and classroom visit.',
      'Reference check.',
    ],
    relatedCourseIds: ['communication', 'spoken-english'],
  }),
  opportunity({
    id: 'farm-supervisor',
    kind: 'job',
    title: 'Organic Farm Supervisor',
    org: 'Hillcrest Organic Collective',
    category: 'Agriculture',
    district: 'Hillcrest',
    area: 'Farm Belt',
    workMode: 'On-site',
    employment: 'Full-time',
    salaryMin: 15000,
    salaryLabel: '₹15,000–₹20,000 / month',
    qualification: '10th pass',
    experience: '1–3 years',
    skills: ['Crop planning', 'Composting', 'Team supervision', 'Record keeping'],
    deadline: '10 February',
    summary:
      'Supervise a small field team through the season, with housing available on the farm.',
    description:
      'Coordinate planting, weeding and harvest for twelve acres of mixed organic vegetables. You will keep the crop diary, plan daily work for a team of six and work with the collective’s buyer on quantities.',
    responsibilities: [
      'Plan weekly field work for the team',
      'Maintain the crop and input records',
      'Check irrigation and compost batches',
      'Coordinate harvest with the buyer',
    ],
    applicationSteps: [
      'Apply with relevant farm experience.',
      'Visit the farm and meet the team.',
      'Paid trial week.',
    ],
    skillId: 'agriculture',
    relatedCourseIds: ['organic-farming', 'dairy-farming'],
  }),
  opportunity({
    id: 'bank-customer-service',
    kind: 'job',
    title: 'Customer Service Associate',
    org: 'Civic Cooperative Bank',
    category: 'Banking',
    district: 'Northfield',
    area: 'Northfield Central',
    workMode: 'On-site',
    employment: 'Full-time',
    salaryMin: 17000,
    salaryLabel: '₹17,000–₹23,000 / month',
    qualification: 'Graduate',
    experience: 'Fresher',
    skills: ['Communication', 'Numeracy', 'Customer handling', 'Computer basics'],
    deadline: '30 January',
    summary:
      'Front-desk banking role with structured training; local language and clear communication matter most.',
    description:
      'Handle account enquiries, form checks and basic transactions at a busy branch. Full product training is provided, and there is a route into operations or lending after two years.',
    responsibilities: [
      'Greet and direct branch customers',
      'Check forms and supporting documents',
      'Handle routine enquiries and pass complex cases on',
      'Keep the front desk and records tidy',
    ],
    applicationSteps: [
      'Apply with a CV and marksheet.',
      'Written numeracy and communication test.',
      'Branch interview.',
    ],
    relatedCourseIds: ['accounting', 'communication', 'ms-office'],
  }),
  opportunity({
    id: 'government-office-assistant',
    kind: 'job',
    title: 'Office Assistant (Demo Listing)',
    org: 'District Service Office',
    category: 'Government Jobs',
    district: 'Old Town',
    area: 'Temple Street',
    workMode: 'On-site',
    employment: 'Full-time',
    salaryMin: 18000,
    salaryLabel: '₹18,000–₹24,000 / month',
    qualification: 'Graduate',
    experience: 'Fresher',
    skills: ['MS Office', 'Typing', 'File keeping', 'Communication'],
    deadline: '15 February',
    summary:
      'Demonstration government listing for the college presentation; not a live vacancy.',
    description:
      'This is a clearly labelled demo listing showing how a public-sector office role appears on CONNECT, including eligibility, document checks and a written test. No real application is collected.',
    responsibilities: [
      'Prepare letters and simple reports',
      'Maintain files and registers',
      'Assist visitors and route enquiries',
      'Support routine office work',
    ],
    applicationSteps: [
      'Demo only — applications are recorded locally for the presentation.',
      'Written test and typing check in a real process.',
      'Document verification.',
    ],
    relatedCourseIds: ['ms-office', 'computer-basics', 'communication'],
  }),
  opportunity({
    id: 'cnc-operator',
    kind: 'job',
    title: 'CNC Machine Operator',
    org: 'Eastport Precision Works',
    category: 'Manufacturing',
    district: 'Eastport',
    area: 'Industrial Estate',
    workMode: 'On-site',
    employment: 'Full-time',
    salaryMin: 15000,
    salaryLabel: '₹15,000–₹21,000 / month',
    qualification: 'ITI / Diploma',
    experience: '0–1 years',
    skills: ['Machine operation', 'Measurement', 'Drawing reading', 'Safety'],
    deadline: '8 February',
    summary:
      'Operate and maintain CNC machines on a two-shift production floor; ITI holders preferred.',
    description:
      'Set and operate CNC machines for small precision parts, check dimensions and log production. Training on the specific controller is provided, with a clear progression to setter.',
    responsibilities: [
      'Set and operate CNC machines',
      'Check parts against drawings',
      'Record production and reject counts',
      'Keep the bay clean and safe',
    ],
    applicationSteps: [
      'Apply with ITI certificate if held.',
      'Practical machine test.',
      'Shift interview with the supervisor.',
    ],
    relatedCourseIds: ['welding', 'electrical-repair'],
  }),
  opportunity({
    id: 'digital-marketing-executive',
    kind: 'job',
    title: 'Digital Marketing Executive',
    org: 'Southbank Kitchen Co.',
    category: 'Marketing',
    district: 'Southbank',
    area: 'Southbank Market',
    workMode: 'Hybrid',
    employment: 'Full-time',
    salaryMin: 16000,
    salaryLabel: '₹16,000–₹24,000 / month',
    qualification: 'Graduate',
    experience: '0–1 years',
    skills: ['Content planning', 'Canva', 'Instagram', 'Copywriting'],
    deadline: '2 February',
    summary:
      'Run social media and local campaigns for a growing food brand; a portfolio of posts is the best application.',
    description:
      'Own the content calendar, shoot simple product photos, write captions and report on enquiries. You will work with the owner and a part-time photographer, with a budget for small local collaborations.',
    responsibilities: [
      'Plan and publish a weekly content calendar',
      'Create simple graphics and phone photos',
      'Reply to comments and messages',
      'Report reach, saves and enquiries monthly',
    ],
    applicationSteps: [
      'Send a CV and three examples of content you made.',
      'Short call about a campaign idea.',
      'One-week paid trial.',
    ],
    skillId: 'digital-marketing',
    relatedCourseIds: ['digital-marketing', 'graphic-design', 'communication'],
  }),
  opportunity({
    id: 'retail-sales-associate',
    kind: 'job',
    title: 'Retail Sales Associate',
    org: 'Lake Road Home Store',
    category: 'Sales',
    district: 'Southbank',
    area: 'Lake Road',
    workMode: 'On-site',
    employment: 'Part-time',
    salaryMin: 10000,
    salaryLabel: '₹10,000–₹14,000 / month',
    qualification: '10th pass',
    experience: 'Fresher',
    skills: ['Customer service', 'Billing', 'Stock display', 'Local language'],
    deadline: '22 January',
    summary:
      'Evening and weekend shifts in a friendly homeware store; training on billing provided.',
    description:
      'Serve walk-in customers, keep shelves tidy, handle billing and help with deliveries. The store is busiest at weekends, so the role suits someone available Friday to Sunday plus two evenings.',
    responsibilities: [
      'Greet customers and help them find products',
      'Operate the billing counter accurately',
      'Restock and arrange displays',
      'Handle exchanges politely',
    ],
    applicationSteps: [
      'Walk in with a CV or apply online.',
      'Short interview with the store manager.',
      'One paid trial shift.',
    ],
    relatedCourseIds: ['retail-sales', 'communication', 'spoken-english'],
  }),
  opportunity({
    id: 'graphic-designer',
    kind: 'job',
    title: 'Graphic Designer',
    org: 'Old Town Print & Design',
    category: 'Design',
    district: 'Old Town',
    area: 'Craft Quarter',
    workMode: 'Hybrid',
    employment: 'Full-time',
    salaryMin: 18000,
    salaryLabel: '₹18,000–₹26,000 / month',
    qualification: '12th pass',
    experience: '0–1 years',
    skills: ['Layout', 'Typography', 'Canva', 'Print preparation'],
    deadline: '12 February',
    summary:
      'Design posters, packaging and shop signage for local clients; bring a portfolio of real briefs.',
    description:
      'Work with two senior designers on print and social projects for local businesses. You will take a brief, prepare options, correct proofs and get files ready for press, learning preflight on the job.',
    responsibilities: [
      'Design posters, labels and signage',
      'Prepare print-ready files',
      'Handle client corrections',
      'Keep the studio’s template library tidy',
    ],
    applicationSteps: [
      'Apply with a portfolio of three to five pieces.',
      'Portfolio review and a short design task.',
      'Meeting with the studio owner.',
    ],
    skillId: 'graphic-design',
    relatedCourseIds: ['graphic-design', 'digital-marketing'],
  }),
  opportunity({
    id: 'electrician-apprentice',
    kind: 'job',
    title: 'Electrician (Apprentice)',
    org: 'Harbour Electrical Services',
    category: 'Skilled Trades',
    district: 'Eastport',
    area: 'Harbour Colony',
    workMode: 'On-site',
    employment: 'Full-time',
    salaryMin: 12000,
    salaryLabel: '₹12,000–₹16,000 / month',
    qualification: 'ITI / Diploma',
    experience: 'Fresher',
    skills: ['Wiring', 'Safety', 'Tools', 'Fault finding'],
    deadline: '18 January',
    summary:
      'Learn domestic and light-commercial work alongside a licensed electrician, with a route to certification.',
    description:
      'A structured apprenticeship for someone who has completed a wiring course. You will work on maintenance jobs and small installations under supervision, with safety training and a tool allowance.',
    responsibilities: [
      'Assist with installations and maintenance',
      'Prepare tools, cable and materials',
      'Test circuits under supervision',
      'Complete job sheets and safety checks',
    ],
    applicationSteps: [
      'Apply with course certificate.',
      'Practical interview at the workshop.',
      'Two-week trial period.',
    ],
    skillId: 'electrical',
    relatedCourseIds: ['electrical-repair', 'plumbing'],
  }),
  opportunity({
    id: 'bakery-assistant',
    kind: 'job',
    title: 'Bakery Assistant',
    org: 'Sunrise Bakery',
    category: 'Local Businesses',
    district: 'Southbank',
    area: 'Southbank Market',
    workMode: 'On-site',
    employment: 'Part-time',
    salaryMin: 9000,
    salaryLabel: '₹9,000–₹12,000 / month',
    qualification: 'No formal qualification',
    experience: 'Fresher',
    skills: ['Food hygiene', 'Dough handling', 'Punctuality', 'Counter service'],
    deadline: '20 January',
    summary:
      'Early-morning bakery shifts preparing dough, baking and serving; no experience needed if you are reliable.',
    description:
      'Join a small bakery team from 5am to 11am. You will weigh ingredients, shape dough, help with baking and serve at the counter. Food hygiene training is provided in the first week.',
    responsibilities: [
      'Weigh and prepare ingredients',
      'Shape dough and help with baking',
      'Keep surfaces and equipment clean',
      'Serve customers at the counter',
    ],
    applicationSteps: [
      'Apply in person or online.',
      'Informal chat with the baker.',
      'Paid trial morning.',
    ],
    relatedCourseIds: ['cooking-bakery', 'food-processing'],
  }),
  opportunity({
    id: 'tailoring-supervisor',
    kind: 'job',
    title: 'Tailoring Unit Supervisor',
    org: 'Sakhi Tailoring Collective',
    category: 'Local Businesses',
    district: 'Riverside',
    area: 'Old Market',
    workMode: 'On-site',
    employment: 'Full-time',
    salaryMin: 14000,
    salaryLabel: '₹14,000–₹18,000 / month',
    qualification: 'No formal qualification',
    experience: '1–3 years',
    skills: ['Stitching', 'Quality checking', 'Team supervision', 'Order records'],
    deadline: '28 January',
    summary:
      'Supervise a small stitching unit producing school uniforms and boutique orders.',
    description:
      'Plan daily work for eight tailors, check finished garments against specifications, manage fabric stock and keep order records. The collective prioritises women returning to work and offers flexible hours.',
    responsibilities: [
      'Allocate daily work across the unit',
      'Check measurements and finishing',
      'Track fabric and order records',
      'Train new tailors on finishing standards',
    ],
    applicationSteps: [
      'Apply with examples of your stitching.',
      'Practical test and unit visit.',
      'Conversation with the collective coordinator.',
    ],
    skillId: 'tailoring',
    relatedCourseIds: ['tailoring', 'tailoring-advanced', 'entrepreneurship'],
  }),
  opportunity({
    id: 'customer-support-remote',
    kind: 'job',
    title: 'Customer Support Associate',
    org: 'Harbour Logistics (Remote Team)',
    category: 'IT',
    district: 'Northfield',
    area: 'Remote',
    workMode: 'Remote',
    employment: 'Full-time',
    salaryMin: 15000,
    salaryLabel: '₹15,000–₹20,000 / month',
    qualification: '12th pass',
    experience: 'Fresher',
    skills: ['Written English', 'Customer handling', 'Typing', 'Ticketing tools'],
    deadline: '6 February',
    summary:
      'Work from home answering delivery enquiries in writing, with equipment and training provided.',
    description:
      'A remote support role for clear writers. You will handle customer messages about deliveries, track shipments and escalate delays. The company provides a laptop, headset and a paid four-week training period.',
    responsibilities: [
      'Reply to customer messages within targets',
      'Track and update delivery records',
      'Escalate repeated delays to the operations team',
      'Keep accurate notes in the ticket system',
    ],
    applicationSteps: [
      'Online application and typing check.',
      'Written customer-reply task.',
      'Video interview.',
    ],
    relatedCourseIds: ['communication', 'spoken-english', 'ms-office'],
  }),
  opportunity({
    id: 'junior-accountant',
    kind: 'job',
    title: 'Junior Accounts Assistant',
    org: 'Riverside Traders',
    category: 'Banking',
    district: 'Riverside',
    area: 'Old Market',
    workMode: 'On-site',
    employment: 'Full-time',
    salaryMin: 16000,
    salaryLabel: '₹16,000–₹21,000 / month',
    qualification: '12th pass',
    experience: '0–1 years',
    skills: ['Tally', 'Bookkeeping', 'Excel', 'Invoicing'],
    deadline: '4 February',
    summary:
      'Maintain day books and invoices for a wholesale business; Tally experience is a strong advantage.',
    description:
      'Support the accounts manager with purchase entries, invoices and bank reconciliation. The role is office-based with a regular Monday-to-Saturday schedule and training on the company’s systems.',
    responsibilities: [
      'Enter purchases and sales in Tally',
      'Prepare and check invoices',
      'Assist with bank reconciliation',
      'File GST documents and records',
    ],
    applicationSteps: [
      'Apply with CV and course certificate.',
      'Practical Tally task.',
      'Interview with the accounts manager.',
    ],
    relatedCourseIds: ['accounting', 'ms-office', 'entrepreneurship'],
  }),

  opportunity({
    id: 'web-development-intern',
    kind: 'internship',
    title: 'Web Development Intern',
    org: 'Northfield Digital Studio',
    category: 'Internships',
    district: 'Northfield',
    area: 'Civic Quarter',
    workMode: 'Hybrid',
    employment: 'Internship',
    salaryMin: 8000,
    salaryLabel: '₹8,000 stipend / month',
    qualification: '12th pass',
    experience: 'Fresher',
    skills: ['HTML', 'CSS', 'JavaScript'],
    deadline: '20 January',
    summary:
      'Six-month paid internship building client pages, with a mentor and a real portfolio at the end.',
    description:
      'Work three days a week with the studio team on live client websites. You will be given small, well-scoped tasks, weekly feedback and time to study alongside the work. Strong interns are offered a junior role.',
    responsibilities: [
      'Build responsive page sections',
      'Fix layout and content issues',
      'Test across browsers and phones',
      'Join the weekly code review',
    ],
    applicationSteps: [
      'Apply with a link to anything you have built.',
      'Short call and a small page task.',
      'Meet the mentor before starting.',
    ],
    skillId: 'web-development',
    relatedCourseIds: ['web-development', 'fullstack-web'],
  }),
  opportunity({
    id: 'data-analytics-intern',
    kind: 'internship',
    title: 'Data Analytics Intern',
    org: 'Riverside Retail Group',
    category: 'Internships',
    district: 'Riverside',
    area: 'Green Park',
    workMode: 'Remote',
    employment: 'Internship',
    salaryMin: 7000,
    salaryLabel: '₹7,000 stipend / month',
    qualification: 'Graduate',
    experience: 'Fresher',
    skills: ['Excel', 'Charts', 'SQL basics'],
    deadline: '25 January',
    summary:
      'Three-month remote internship producing weekly sales summaries and learning SQL on real data.',
    description:
      'A structured remote internship with two check-ins a week. You will clean data, refresh a dashboard and answer short questions from the buying team, with a mentor reviewing your work.',
    responsibilities: [
      'Clean weekly sales data',
      'Refresh the dashboard',
      'Write short findings for buyers',
      'Document the steps you used',
    ],
    applicationSteps: [
      'Apply with CV and a spreadsheet sample if available.',
      'Take-home task (two hours).',
      'Video interview.',
    ],
    skillId: 'data-analytics',
    relatedCourseIds: ['data-analytics', 'python-programming'],
  }),
  opportunity({
    id: 'digital-marketing-intern',
    kind: 'internship',
    title: 'Digital Marketing Intern',
    org: 'Southbank Kitchen Co.',
    category: 'Internships',
    district: 'Southbank',
    area: 'Southbank Market',
    workMode: 'Remote',
    employment: 'Internship',
    salaryMin: 6000,
    salaryLabel: '₹6,000 stipend / month',
    qualification: '12th pass',
    experience: 'Fresher',
    skills: ['Canva', 'Instagram', 'Copywriting'],
    deadline: '30 January',
    summary:
      'Four-month remote internship creating posts and measuring a local food brand’s campaigns.',
    description:
      'Work directly with the owner on content, scheduling and simple reporting. You will be credited for your work and receive a written reference at the end of the internship.',
    responsibilities: [
      'Create a weekly content plan',
      'Design posts in Canva',
      'Schedule and publish content',
      'Record reach and enquiries',
    ],
    applicationSteps: [
      'Send three sample posts or designs.',
      'Short video call.',
      'One-week trial task.',
    ],
    skillId: 'digital-marketing',
    relatedCourseIds: ['digital-marketing', 'graphic-design'],
  }),
  opportunity({
    id: 'healthcare-intern',
    kind: 'internship',
    title: 'Healthcare Support Intern',
    org: 'Meridian Care Home',
    category: 'Internships',
    district: 'Southbank',
    area: 'Meridian',
    workMode: 'On-site',
    employment: 'Internship',
    salaryMin: 5000,
    salaryLabel: '₹5,000 stipend / month',
    qualification: '12th pass',
    experience: 'Fresher',
    skills: ['Patient care', 'Hygiene', 'Observation'],
    deadline: '18 January',
    summary:
      'Six-month supervised internship for healthcare course learners, with a route to a full-time role.',
    description:
      'A supervised placement alongside the nursing team, with structured weekly learning and a logbook. You will not work unsupervised, and the internship counts towards the course’s clinical hours.',
    responsibilities: [
      'Assist with mobility and meal service',
      'Follow infection-control routines',
      'Record simple observations',
      'Attend weekly learning sessions',
    ],
    applicationSteps: [
      'Apply through the training centre.',
      'Interview and site visit.',
      'Health and reference checks.',
    ],
    relatedCourseIds: ['healthcare-assistance', 'communication'],
  }),
  opportunity({
    id: 'agriculture-field-intern',
    kind: 'internship',
    title: 'Organic Farming Field Intern',
    org: 'Hillcrest Organic Collective',
    category: 'Internships',
    district: 'Hillcrest',
    area: 'Farm Belt',
    workMode: 'On-site',
    employment: 'Internship',
    salaryMin: 4000,
    salaryLabel: '₹4,000 stipend / month + meals',
    deadline: '12 February',
    qualification: 'No formal qualification',
    experience: 'Fresher',
    skills: ['Farming', 'Record keeping', 'Physical work'],
    summary:
      'Three-month field internship learning organic vegetable production from soil to harvest.',
    description:
      'Live and work with the farm team for a season. You will rotate through nursery, field and harvest work, keep a learning diary and complete one small independent plot trial.',
    responsibilities: [
      'Support nursery and field work',
      'Keep a daily learning diary',
      'Help with harvest and packing',
      'Run one small plot comparison',
    ],
    applicationSteps: [
      'Apply with a short note on why you want farm experience.',
      'Visit the farm for a day.',
      'Agree dates and accommodation.',
    ],
    skillId: 'agriculture',
    relatedCourseIds: ['organic-farming', 'dairy-farming'],
  }),
  opportunity({
    id: 'graphic-design-intern',
    kind: 'internship',
    title: 'Graphic Design Intern',
    org: 'Old Town Print & Design',
    category: 'Internships',
    district: 'Old Town',
    area: 'Craft Quarter',
    workMode: 'Hybrid',
    employment: 'Internship',
    salaryMin: 6000,
    salaryLabel: '₹6,000 stipend / month',
    qualification: '12th pass',
    experience: 'Fresher',
    skills: ['Canva', 'Layout', 'Typing', 'Attention to detail'],
    deadline: '28 January',
    summary:
      'Four-month studio internship preparing social posts and print proofs for local clients.',
    description:
      'Learn studio workflow by doing: brief-taking, layout options, corrections and print preparation. You will have a mentor and a portfolio review every month.',
    responsibilities: [
      'Prepare social posts from templates',
      'Lay out simple print jobs',
      'Make client corrections',
      'Organise files and proofs',
    ],
    applicationSteps: [
      'Apply with a portfolio or three samples.',
      'Studio visit and short task.',
      'Portfolio review with the owner.',
    ],
    skillId: 'graphic-design',
    relatedCourseIds: ['graphic-design', 'digital-marketing'],
  }),
]

/**
 * Demo listings used invented place names before the India location dataset
 * existed. Clear the location and flag it, so no fictional district appears.
 */
const VERIFIED_DATE = '2026-12-18'

const SOURCE_FILES: { list: Opportunity[]; label: string }[] = [
  { list: INDIA_OPPORTUNITIES, label: 'CONNECT labelled demo dataset' },
  { list: LINKEDIN_INDIA_JOBS, label: 'LinkedIn India sample dataset' },
  { list: INDEED_INDIA_JOBS, label: 'Indeed India sample dataset' },
  { list: NAUKRI_INDIA_JOBS, label: 'Naukri.com sample dataset' },
  { list: TIMESJOBS_INDIA_JOBS, label: 'TimesJobs sample dataset' },
  { list: INTERNSHALA_INDIA_JOBS, label: 'Internshala sample dataset' },
]

function withVerification(job: Opportunity, sourceLabel: string): Opportunity {
  const isSampleDataset = sourceLabel.includes('sample dataset')
  return {
    ...job,
    source: job.source ?? sourceLabel,
    applicationUrl: job.applicationUrl ?? job.sourceUrl ?? `#/jobs/${job.id}`,
    availability: job.availability ?? 'Open',
    lastVerified: job.lastVerified ?? VERIFIED_DATE,
    verification: job.verification ?? (job.portalId ? 'portal' : isSampleDataset ? 'sample-dataset' : 'demo'),
    demo: job.demo ?? !job.portalId,
    expiresAt: job.expiresAt ?? Date.parse('2027-03-31T23:59:59+05:30'),
  }
}

export const OPPORTUNITIES: Opportunity[] = [
  ...OPPORTUNITIES_RAW.map((job) =>
    withVerification({ ...job, district: '', area: '', locationConfirmed: false }, 'CONNECT labelled demo dataset'),
  ),
  ...SOURCE_FILES.flatMap(({ list, label }) => list.map((job) => withVerification(job, label))),
  ...EXPANDED_OPPORTUNITIES,
]

export function opportunityById(list: Opportunity[], id: string): Opportunity | undefined {
  return list.find((o) => o.id === id)
}

export function jobSearchText(item: Opportunity): string {
  return [
    item.title,
    item.org,
    item.category,
    item.district,
    item.area,
    item.summary,
    item.qualification,
    item.experience,
    item.employment,
    item.workMode,
    item.skills.join(' '),
    item.source ?? '',
    item.verification ?? '',
    item.availability ?? '',
  ]
    .join(' ')
    .toLowerCase()
}