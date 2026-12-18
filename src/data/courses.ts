import { INDIA_COURSES, INDIA_PROVIDERS } from './coursesIndia'
import { INDIA_STATES } from './locations'
import { KARNATAKA_COURSES } from './coursesBengaluru'
import { TECHNICAL_COURSES } from './coursesTechnical'
import { UNCOVERED_STATE_COURSES } from './coursesUncovered'
import { EXPANDED_COURSES } from './coursesExpanded'

export type Level = 'Beginner' | 'Intermediate' | 'Advanced'
export type Mode = 'Online' | 'Offline' | 'Hybrid'
export type LessonKind = 'Reading' | 'Video' | 'Exercise' | 'Project'

export type Lesson = {
  title: string
  kind: LessonKind
  minutes: number
}

export type Module = {
  title: string
  summary: string
  lessons: Lesson[]
}

export type Course = {
  id: string
  title: string
  category: string
  provider: string
  /** Present on India-located courses; otherwise derived from the district. */
  state?: string
  district: string
  area: string
  mode: Mode
  fee: number
  weeks: number
  hoursPerWeek: number
  level: Level
  eligibility: string
  certificate: boolean
  rating: number
  learners: number
  summary: string
  description: string
  skills: string[]
  topics: string[]
  nextCohort: string
  seats: number
  published: boolean
  skillId?: string
  /** False for demo cards whose location is not confirmed. These never claim a district. */
  locationConfirmed?: boolean
  /** Language of instruction. */
  language?: string
  /** Registration or official platform link. Demo entries point to CONNECT. */
  registrationUrl?: string
  /** Application status shown on the card and detail page. */
  applicationStatus?: string
  /** Date the entry was last checked or prepared (ISO date). */
  lastVerified?: string
  /** demo = sample listing; official-link = official platform link, not live-checked. */
  verification?: 'demo' | 'official-link' | 'portal'
  /** True for labelled demo entries. */
  demo?: boolean
  /** Set by the daily update when the registration link could not be reached. */
  linkStatus?: 'ok' | 'unreachable'
  /** Set when the daily update hid this record as a duplicate of another id. */
  duplicateOf?: string
}

export const CATEGORY_GROUPS: { name: string; blurb: string; categories: string[] }[] = [
  {
    name: 'Digital Skills',
    blurb: 'Computer confidence, software, coding, data and design.',
    categories: [
      'Computer Basics',
      'MS Office',
      'Programming',
      'Web Development',
      'AI and Data Science',
      'AI and Machine Learning',
      'Data Analytics',
      'Data Science and Analytics',
      'Python and Programming',
      'Computer Applications',
      'Electronics',
      'Graphic Design',
      'Digital Marketing',
    ],
  },
  {
    name: 'Vocational & Local Skills',
    blurb: 'Hands-on trades and traditional livelihoods taught near you.',
    categories: [
      'Tailoring and Stitching',
      'Embroidery',
      'Handicrafts',
      'Agriculture and Organic Farming',
      'Dairy Farming',
      'Food Processing',
      'Cooking and Bakery',
      'Electrical Repair',
      'Plumbing',
      'Welding',
      'Carpentry',
      'Mobile Repair',
      'Beauty and Wellness',
      'Pottery',
      'Traditional and Local Crafts',
    ],
  },
  {
    name: 'Livelihood, Energy and Services',
    blurb: 'District trades, clean energy, transport, care and hospitality work.',
    categories: [
      'Handloom and Weaving',
      'Fisheries',
      'Poultry Farming',
      'Sericulture',
      'Solar and Renewable Energy',
      'Automotive Repair',
      'Hospitality and Tourism',
      'Logistics and Warehousing',
      'Construction',
      'Childcare and Elderly Care',
      'Leather Work',
      'Jewellery Making',
      'Yoga and Wellness',
      'Photography and Video',
    ],
  },
  {
    name: 'Other Skills',
    blurb: 'Workplace, business and care skills that travel across sectors.',
    categories: [
      'Communication',
      'Communication Skills',
      'Spoken English',
      'Entrepreneurship',
      'Accounting',
      'Healthcare Assistance',
      'Retail and Sales',
    ],
  },
]

export const CATEGORIES = CATEGORY_GROUPS.flatMap((group) => group.categories)

export const VOCATIONAL_CATEGORIES = CATEGORY_GROUPS[1].categories

/**
 * Every district in the shared India location dataset, with its state and
 * mapped cities/towns. Dropdowns use this list so no fictional place can
 * appear in the application.
 */
export type DistrictOption = { name: string; state: string; areas: string[] }

export const DISTRICTS: DistrictOption[] = INDIA_STATES.flatMap((state) =>
  state.districts.map((district) => ({
    name: district.name,
    state: state.name,
    areas: district.cities,
  })),
)

export const DISTRICT_NAMES = DISTRICTS.map((d) => d.name)

export const PROVIDERS = [
  'Sage Institute of Technology',
  'Riverside Community College',
  'GreenGrid Skill Centre',
  'Lakeside Hospitality Academy',
  'Meridian Health Training Centre',
  'Northfield Business School',
  'Harbour Logistics Institute',
  'Sakhi Tailoring Centre',
  "Weaver's Craft Collective",
  'Krishi Kendra',
  'Sunrise Bakery & Catering',
  'City Mobile Care',
  'Clay & Co Studio',
  'Old Town Woodworks',
  'Southbank Beauty Studio',
  'Eastport Food Collective',
  ...INDIA_PROVIDERS,
]

export const ELIGIBILITY_OPTIONS = [
  'No formal qualification',
  '10th pass',
  '12th pass',
  'ITI / Diploma',
  'Graduate',
  'Any',
]

const course = (input: Omit<Course, 'published'> & { published?: boolean }): Course => ({
  published: true,
  ...input,
})

const DEMO_COURSES_RAW: Course[] = [
  course({
    id: 'computer-basics',
    title: 'Everyday Computer Basics',
    category: 'Computer Basics',
    provider: 'Sage Institute of Technology',
    district: 'Northfield',
    area: 'Civic Quarter',
    mode: 'Offline',
    fee: 0,
    weeks: 4,
    hoursPerWeek: 8,
    level: 'Beginner',
    eligibility: 'No formal qualification',
    certificate: true,
    rating: 4.6,
    learners: 540,
    summary:
      'Start from switching on a computer: typing, files, internet safety and the everyday tasks offices ask for.',
    description:
      'A gentle, hands-on introduction for adults who have rarely used a computer. You practise on real machines with a trainer beside you, starting with the mouse and keyboard and finishing with email, online forms and safe browsing. No prior experience is assumed and the pace is deliberately slow.',
    skills: ['Typing', 'Files and folders', 'Email', 'Safe browsing'],
    topics: [
      'Parts of a computer and switching on safely',
      'Keyboard, mouse and typing practice',
      'Files, folders and saving your work',
      'Email and online forms',
      'Searching the internet safely',
      'Guided practice: a one-page CV',
    ],
    nextCohort: '8 January',
    seats: 20,
    skillId: 'computer-basics',
  }),
  course({
    id: 'digital-literacy-online',
    title: 'Digital Literacy for Beginners',
    category: 'Computer Basics',
    provider: 'Sage Institute of Technology',
    district: 'Northfield',
    area: 'Online',
    mode: 'Online',
    fee: 0,
    weeks: 3,
    hoursPerWeek: 4,
    level: 'Beginner',
    eligibility: 'No formal qualification',
    certificate: true,
    rating: 4.4,
    learners: 812,
    summary:
      'A self-paced online start for anyone who needs computer confidence before joining an in-person course.',
    description:
      'Short video lessons and guided practice cover the same foundations as the classroom course, with weekly online doubt-clearing. It is the recommended alternative when no local batch is running in your district.',
    skills: ['Typing', 'Files and folders', 'Email', 'Internet basics'],
    topics: [
      'Setting up a computer or smartphone for learning',
      'Typing and keyboard shortcuts',
      'Managing files and downloads',
      'Email, video calls and online forms',
      'Staying safe online',
      'Practice: complete an online job application',
    ],
    nextCohort: 'Any Monday',
    seats: 200,
    skillId: 'computer-basics',
  }),
  course({
    id: 'ms-office',
    title: 'MS Office for Office Work',
    category: 'MS Office',
    provider: 'Northfield Business School',
    district: 'Northfield',
    area: 'Northfield Central',
    mode: 'Hybrid',
    fee: 1400,
    weeks: 6,
    hoursPerWeek: 6,
    level: 'Beginner',
    eligibility: '10th pass',
    certificate: true,
    rating: 4.5,
    learners: 388,
    summary:
      'Word, Excel and PowerPoint taught through the documents a real office produces every week.',
    description:
      'Build a CV in Word, a stock sheet in Excel and a short presentation in PowerPoint. Classes alternate between demonstration and supervised practice, with take-home exercises marked each week.',
    skills: ['Word documents', 'Excel formulas', 'PowerPoint', 'Printing and sharing'],
    topics: [
      'Word: letters, CVs and formatting',
      'Excel: entering data and simple formulas',
      'Excel: tables, sorting and printing',
      'PowerPoint: slides that read clearly',
      'Email attachments and file formats',
      'Guided project: an office document pack',
    ],
    nextCohort: '15 January',
    seats: 24,
  }),
  course({
    id: 'python-programming',
    title: 'Python Programming Starter',
    category: 'Programming',
    provider: 'Sage Institute of Technology',
    district: 'Northfield',
    area: 'Online',
    mode: 'Online',
    fee: 2200,
    weeks: 8,
    hoursPerWeek: 5,
    level: 'Beginner',
    eligibility: '12th pass',
    certificate: true,
    rating: 4.7,
    learners: 266,
    summary:
      'Learn programming from zero with Python: variables, decisions, loops, lists and small useful scripts.',
    description:
      'A practical first programming course built around small programs you can run and explain. Weekly live sessions are recorded, and each module ends with a short auto-checked exercise.',
    skills: ['Python syntax', 'Problem solving', 'Functions', 'Small scripts'],
    topics: [
      'Running Python and reading errors',
      'Variables, numbers and text',
      'Decisions and loops',
      'Lists, dictionaries and files',
      'Functions and reusable code',
      'Project: a personal expense tracker',
    ],
    nextCohort: '12 January',
    seats: 60,
  }),
  course({
    id: 'web-development',
    title: 'Web Development Foundations',
    category: 'Web Development',
    provider: 'Sage Institute of Technology',
    district: 'Riverside',
    area: 'Riverside East',
    mode: 'Hybrid',
    fee: 0,
    weeks: 12,
    hoursPerWeek: 6,
    level: 'Beginner',
    eligibility: '12th pass',
    certificate: true,
    rating: 4.8,
    learners: 412,
    summary:
      'Build and publish three websites while learning the HTML, CSS and JavaScript local employers ask for.',
    description:
      'A funded, hybrid course for career changers. Two evenings a week in the lab plus guided work at home. You finish with a live portfolio site, a GitHub profile and a mock technical interview.',
    skills: ['HTML', 'CSS', 'JavaScript', 'Git and deployment'],
    topics: [
      'How the web works and setting up your tools',
      'Semantic HTML and accessible forms',
      'CSS layout with flexbox and grid',
      'JavaScript essentials and the DOM',
      'Git, GitHub and deploying a site',
      'Portfolio project and mock interview',
    ],
    nextCohort: '12 January',
    seats: 18,
    skillId: 'web-development',
  }),
  course({
    id: 'fullstack-web',
    title: 'Full-Stack Web Development',
    category: 'Web Development',
    provider: 'Sage Institute of Technology',
    district: 'Northfield',
    area: 'Online',
    mode: 'Online',
    fee: 4500,
    weeks: 14,
    hoursPerWeek: 8,
    level: 'Advanced',
    eligibility: 'Graduate',
    certificate: true,
    rating: 4.7,
    learners: 118,
    summary:
      'Take the next step: APIs, databases, authentication and a deployed full-stack project.',
    description:
      'For learners who can already build a page with HTML, CSS and JavaScript. You will build a server-backed application, add authentication and deploy it, working in a small team with code review.',
    skills: ['React', 'Node.js', 'SQL', 'Authentication'],
    topics: [
      'Component thinking with React',
      'Building and testing an API',
      'Relational data modelling with SQL',
      'Authentication and sessions',
      'Deployment, logging and backups',
      'Capstone: a deployed team project',
    ],
    nextCohort: '2 February',
    seats: 30,
    skillId: 'web-development',
  }),
  course({
    id: 'ai-data-science',
    title: 'AI & Data Science Primer',
    category: 'AI and Data Science',
    provider: 'Sage Institute of Technology',
    district: 'Northfield',
    area: 'Online',
    mode: 'Online',
    fee: 3200,
    weeks: 10,
    hoursPerWeek: 6,
    level: 'Intermediate',
    eligibility: 'Graduate',
    certificate: true,
    rating: 4.8,
    learners: 194,
    summary:
      'A grounded introduction to data, models and AI tools, with honest limits and hands-on notebooks.',
    description:
      'Covers the vocabulary and workflow behind AI systems: cleaning data, choosing a simple model, measuring error and using AI tools responsibly at work. Python basics are helpful but a prep module is included.',
    skills: ['Python for data', 'Data cleaning', 'Model evaluation', 'AI ethics'],
    topics: [
      'What AI can and cannot do',
      'Preparing a dataset in Python',
      'Simple prediction models',
      'Measuring accuracy and bias',
      'Using AI tools at work responsibly',
      'Project: a small prediction notebook',
    ],
    nextCohort: '19 January',
    seats: 40,
  }),
  course({
    id: 'data-analytics',
    title: 'Data Analytics with Spreadsheets',
    category: 'Data Analytics',
    provider: 'Riverside Community College',
    district: 'Riverside',
    area: 'Green Park',
    mode: 'Offline',
    fee: 0,
    weeks: 8,
    hoursPerWeek: 5,
    level: 'Beginner',
    eligibility: '12th pass',
    certificate: true,
    rating: 4.7,
    learners: 356,
    summary:
      'Turn raw local business data into clean summaries, charts and decisions using spreadsheets and light SQL.',
    description:
      'A free evening course for people who already use a computer. You work with real anonymised sales data from local shops, learn pivot tables and lookups, and present one analysis to a panel.',
    skills: ['Spreadsheet formulas', 'Pivot tables', 'Charts', 'SQL basics'],
    topics: [
      'Spreadsheet fluency and clean data',
      'Formulas that scale: IF, XLOOKUP, SUMIFS',
      'Pivot tables and dashboards',
      'Charts that answer a question',
      'Introduction to SQL',
      'Capstone: analyse a local shop’s sales',
    ],
    nextCohort: '5 January',
    seats: 24,
    skillId: 'data-analytics',
  }),
  course({
    id: 'graphic-design',
    title: 'Graphic Design with Canva',
    category: 'Graphic Design',
    provider: 'Riverside Community College',
    district: 'Riverside',
    area: 'Old Market',
    mode: 'Offline',
    fee: 0,
    weeks: 6,
    hoursPerWeek: 6,
    level: 'Beginner',
    eligibility: '10th pass',
    certificate: true,
    rating: 4.7,
    learners: 298,
    summary:
      'Design principles, colour, type and layout — then make posters, social posts and a small portfolio in Canva.',
    description:
      'A practical design course for shop owners, social media helpers and anyone who wants to make things look intentional. You work on real briefs from local businesses and leave with six finished pieces.',
    skills: ['Layout', 'Colour', 'Typography', 'Canva'],
    topics: [
      'Design principles: contrast, alignment, space',
      'Colour systems that work together',
      'Typography for posters and screens',
      'Canva tools and reusable templates',
      'Designing for print and social media',
      'Portfolio project: a local business identity',
    ],
    nextCohort: '8 January',
    seats: 22,
    skillId: 'graphic-design',
  }),
  course({
    id: 'digital-marketing',
    title: 'Digital Marketing for Small Business',
    category: 'Digital Marketing',
    provider: 'Northfield Business School',
    district: 'Northfield',
    area: 'Online',
    mode: 'Online',
    fee: 0,
    weeks: 6,
    hoursPerWeek: 5,
    level: 'Beginner',
    eligibility: '12th pass',
    certificate: true,
    rating: 4.4,
    learners: 508,
    summary:
      'Run a real campaign for a small local business: content planning, simple visuals and honest measurement.',
    description:
      'Learn the marketing that a small shop can actually sustain. Each learner is paired with a local business and runs two weeks of content under supervision, with weekly review calls.',
    skills: ['Content planning', 'Social media', 'Copywriting', 'Analytics'],
    topics: [
      'Audience, offer and message',
      'Content calendars and captions',
      'Phone photography and simple templates',
      'Choosing two channels and posting consistently',
      'Measuring reach, saves and enquiries',
      'Live campaign for a partner business',
    ],
    nextCohort: '5 January',
    seats: 60,
    skillId: 'digital-marketing',
  }),
  course({
    id: 'tailoring',
    title: 'Tailoring & Stitching',
    category: 'Tailoring and Stitching',
    provider: 'Sakhi Tailoring Centre',
    district: 'Riverside',
    area: 'Old Market',
    mode: 'Offline',
    fee: 0,
    weeks: 12,
    hoursPerWeek: 9,
    level: 'Beginner',
    eligibility: 'No formal qualification',
    certificate: true,
    rating: 4.8,
    learners: 462,
    summary:
      'From measurements and machine control to finished garments, with a three-piece portfolio and costing practice.',
    description:
      'A women-friendly local course with morning and afternoon batches. You start on a domestic machine, learn to read a pattern and finish with three saleable garments. The last two weeks cover pricing, orders and a small exhibition.',
    skills: ['Measurements', 'Machine stitching', 'Pattern reading', 'Garment finishing'],
    topics: [
      'Machine parts, threading and maintenance',
      'Taking measurements and drafting a block',
      'Seams, darts and basic construction',
      'Zips, hems and finishing to a saleable standard',
      'Costing, fabric yield and quoting an order',
      'Portfolio: three finished garments',
    ],
    nextCohort: '12 January',
    seats: 20,
    skillId: 'tailoring',
  }),
  course({
    id: 'tailoring-advanced',
    title: 'Advanced Tailoring & Boutique Business',
    category: 'Tailoring and Stitching',
    provider: 'Sakhi Tailoring Centre',
    district: 'Riverside',
    area: 'Old Market',
    mode: 'Offline',
    fee: 2200,
    weeks: 14,
    hoursPerWeek: 8,
    level: 'Advanced',
    eligibility: 'Any',
    certificate: true,
    rating: 4.6,
    learners: 96,
    summary:
      'Drafting, fitting and finishing to boutique standard, plus the pricing and customer routines of a small studio.',
    description:
      'For tailors who already stitch basic garments. You will draft from measurements, fit on real clients, handle delicate fabrics and build a simple order book and pricing sheet for your own studio.',
    skills: ['Pattern drafting', 'Fitting', 'Boutique finishing', 'Order management'],
    topics: [
      'Drafting from body measurements',
      'Fitting and alterations on real clients',
      'Working with delicate and lined fabrics',
      'Boutique finishing and presentation',
      'Pricing, deposits and order records',
      'Collection project: a five-piece capsule',
    ],
    nextCohort: '2 February',
    seats: 12,
    skillId: 'tailoring',
  }),
  course({
    id: 'embroidery',
    title: 'Embroidery & Surface Ornamentation',
    category: 'Embroidery',
    provider: "Weaver's Craft Collective",
    district: 'Old Town',
    area: 'Craft Quarter',
    mode: 'Offline',
    fee: 900,
    weeks: 8,
    hoursPerWeek: 6,
    level: 'Beginner',
    eligibility: 'No formal qualification',
    certificate: true,
    rating: 4.7,
    learners: 187,
    summary:
      'Learn hand-embroidery stitches, motif design and finishing, then apply them to a product you can sell.',
    description:
      'Taught by working artisans in the Craft Quarter. The course covers traditional stitches, colour selection and how to transfer a motif, ending with a cushion cover and a small framed piece.',
    skills: ['Hand stitches', 'Motif design', 'Colour selection', 'Product finishing'],
    topics: [
      'Tools, fabric and thread selection',
      'Basic and chain stitches',
      'Motif transfer and composition',
      'Colour and traditional patterns',
      'Finishing and pressing',
      'Product project: cushion and framed piece',
    ],
    nextCohort: '19 January',
    seats: 16,
  }),
  course({
    id: 'handicrafts',
    title: 'Handicrafts & Natural Dyeing',
    category: 'Handicrafts',
    provider: "Weaver's Craft Collective",
    district: 'Old Town',
    area: 'Heritage Lane',
    mode: 'Offline',
    fee: 1200,
    weeks: 10,
    hoursPerWeek: 6,
    level: 'Beginner',
    eligibility: 'No formal qualification',
    certificate: true,
    rating: 4.6,
    learners: 142,
    summary:
      'Work with local fibres and natural dyes to make small home and gift products with a market-ready finish.',
    description:
      'A studio-based course covering fibre preparation, natural dye baths, simple weaving and product finishing. Includes a session on pricing and selling at local craft markets.',
    skills: ['Natural dyeing', 'Fibre craft', 'Product design', 'Market pricing'],
    topics: [
      'Local fibres and preparation',
      'Natural dye sources and safe dyeing',
      'Simple weaving and braiding',
      'Product shapes and finishing',
      'Packaging and pricing for markets',
      'Collection project: a small craft range',
    ],
    nextCohort: '26 January',
    seats: 15,
  }),
  course({
    id: 'organic-farming',
    title: 'Organic Farming Essentials',
    category: 'Agriculture and Organic Farming',
    provider: 'Krishi Kendra',
    district: 'Hillcrest',
    area: 'Farm Belt',
    mode: 'Offline',
    fee: 0,
    weeks: 12,
    hoursPerWeek: 8,
    level: 'Beginner',
    eligibility: 'No formal qualification',
    certificate: true,
    rating: 4.9,
    learners: 374,
    summary:
      'Soil, seeds, composting and pest management taught on a working farm, with a plot of your own for the season.',
    description:
      'A field-based course for new and existing farmers. Each learner tends a small plot through the season, keeps a crop diary and learns organic methods that work at local scale. Sessions run early morning to avoid the heat.',
    skills: ['Soil health', 'Seed selection', 'Composting', 'Organic pest control'],
    topics: [
      'Soil types, testing and health',
      'Seed selection and nursery practice',
      'Crop planning and rotation',
      'Compost, mulching and organic inputs',
      'Pest and disease management without chemicals',
      'Field project: a season crop diary',
    ],
    nextCohort: '5 January',
    seats: 30,
    skillId: 'agriculture',
  }),
  course({
    id: 'dairy-farming',
    title: 'Dairy Farming & Animal Care',
    category: 'Dairy Farming',
    provider: 'Krishi Kendra',
    district: 'Hillcrest',
    area: 'Hillcrest Village',
    mode: 'Offline',
    fee: 800,
    weeks: 8,
    hoursPerWeek: 7,
    level: 'Beginner',
    eligibility: 'No formal qualification',
    certificate: true,
    rating: 4.6,
    learners: 168,
    summary:
      'Animal health, feeding, clean milk production and the money side of a small dairy unit.',
    description:
      'Practical training at a working dairy: daily routine, feed planning, recognising illness, hygiene and record keeping. Includes a session with a local vet and a milk cooperative buyer.',
    skills: ['Animal care', 'Feeding plans', 'Milk hygiene', 'Record keeping'],
    topics: [
      'Daily routine and animal behaviour',
      'Feed, fodder and water',
      'Health checks and common illness',
      'Clean milk production and storage',
      'Costs, yield and records',
      'Practical: a week of herd records',
    ],
    nextCohort: '19 January',
    seats: 20,
  }),
  course({
    id: 'food-processing',
    title: 'Food Processing & Packaging',
    category: 'Food Processing',
    provider: 'Eastport Food Collective',
    district: 'Eastport',
    area: 'Industrial Estate',
    mode: 'Offline',
    fee: 1500,
    weeks: 8,
    hoursPerWeek: 8,
    level: 'Beginner',
    eligibility: '10th pass',
    certificate: true,
    rating: 4.5,
    learners: 154,
    summary:
      'Turn local produce into pickles, preserves and snacks with safe processing, labelling and packaging.',
    description:
      'A hands-on unit course covering hygiene, recipes at small-batch scale, shelf-life testing, labelling rules and costing. Learners make and package three products for a local market stall.',
    skills: ['Food safety', 'Preservation', 'Packaging', 'Costing'],
    topics: [
      'Hygiene and food safety basics',
      'Pickles, preserves and drying',
      'Small-batch production planning',
      'Packaging, labelling and shelf life',
      'Costing and pricing a product',
      'Project: a three-product market pack',
    ],
    nextCohort: '12 January',
    seats: 18,
  }),
  course({
    id: 'cooking-bakery',
    title: 'Cooking & Bakery',
    category: 'Cooking and Bakery',
    provider: 'Sunrise Bakery & Catering',
    district: 'Southbank',
    area: 'Southbank Market',
    mode: 'Offline',
    fee: 2400,
    weeks: 10,
    hoursPerWeek: 9,
    level: 'Beginner',
    eligibility: 'No formal qualification',
    certificate: true,
    rating: 4.8,
    learners: 236,
    summary:
      'Professional kitchen habits, breads, cakes and basic catering, taught in a working bakery.',
    description:
      'Start with hygiene and knife skills, then move through breads, cakes and simple savoury catering. The final weeks cover costing, display and customer service, with a stall at the weekend market.',
    skills: ['Baking', 'Kitchen hygiene', 'Catering', 'Costing'],
    topics: [
      'Kitchen safety, hygiene and equipment',
      'Breads and dough handling',
      'Cakes, biscuits and icing',
      'Savoury snacks and catering portions',
      'Costing, display and customer service',
      'Project: a weekend market stall',
    ],
    nextCohort: '8 January',
    seats: 16,
  }),
  course({
    id: 'electrical-repair',
    title: 'Electrical Repair & Wiring',
    category: 'Electrical Repair',
    provider: 'GreenGrid Skill Centre',
    district: 'Eastport',
    area: 'Industrial Estate',
    mode: 'Offline',
    fee: 0,
    weeks: 11,
    hoursPerWeek: 12,
    level: 'Intermediate',
    eligibility: '10th pass',
    certificate: true,
    rating: 4.6,
    learners: 244,
    summary:
      'Domestic wiring, safety, testing and fault-finding in workshop bays with live low-voltage rigs.',
    description:
      'A safety-first practical course. You learn to read diagrams, select cable, install circuits and test them, then diagnose faults on training boards. Includes working-at-height and PPE sessions.',
    skills: ['Wiring', 'Safety isolation', 'Testing', 'Fault finding'],
    topics: [
      'Electrical principles and safety',
      'Cable, conduit and termination',
      'Lighting and socket circuits',
      'Distribution boards and earthing',
      'Testing and fault finding',
      'Assessed practical installation',
    ],
    nextCohort: '26 January',
    seats: 20,
    skillId: 'electrical',
  }),
  course({
    id: 'plumbing',
    title: 'Plumbing & Sanitation',
    category: 'Plumbing',
    provider: 'GreenGrid Skill Centre',
    district: 'Eastport',
    area: 'Harbour Colony',
    mode: 'Offline',
    fee: 0,
    weeks: 10,
    hoursPerWeek: 10,
    level: 'Beginner',
    eligibility: 'No formal qualification',
    certificate: true,
    rating: 4.5,
    learners: 176,
    summary:
      'Pipe fitting, taps, tanks, drainage and leak repair, practised on full-scale training walls.',
    description:
      'Learn the domestic plumbing that local households and small builders need. The course covers safe tool use, joining methods, water tanks, drainage and emergency repairs, with a supervised community repair day.',
    skills: ['Pipe fitting', 'Leak repair', 'Drainage', 'Tool safety'],
    topics: [
      'Tools, materials and safe working',
      'Pipe measuring, cutting and joining',
      'Taps, valves and water tanks',
      'Drainage and sanitation basics',
      'Leak diagnosis and repair',
      'Community repair practical',
    ],
    nextCohort: '19 January',
    seats: 20,
  }),
  course({
    id: 'welding',
    title: 'Welding & Fabrication',
    category: 'Welding',
    provider: 'GreenGrid Skill Centre',
    district: 'Eastport',
    area: 'Industrial Estate',
    mode: 'Offline',
    fee: 0,
    weeks: 12,
    hoursPerWeek: 12,
    level: 'Intermediate',
    eligibility: '10th pass',
    certificate: true,
    rating: 4.7,
    learners: 212,
    summary:
      'Arc and gas welding, cutting, jigs and fabrication, with employer-assessed test pieces.',
    description:
      'A workshop course for people who want fabrication work. You will practise bead control, joints and positions, then build a small frame from a drawing. Safety equipment is provided and assessed.',
    skills: ['Arc welding', 'Cutting', 'Fabrication', 'Drawing reading'],
    topics: [
      'Workshop safety and PPE',
      'Arc welding and bead control',
      'Joints and welding positions',
      'Cutting, grinding and finishing',
      'Reading fabrication drawings',
      'Assessed project: a welded frame',
    ],
    nextCohort: '26 January',
    seats: 18,
  }),
  course({
    id: 'carpentry',
    title: 'Carpentry & Furniture Making',
    category: 'Carpentry',
    provider: 'Old Town Woodworks',
    district: 'Old Town',
    area: 'Craft Quarter',
    mode: 'Offline',
    fee: 1200,
    weeks: 12,
    hoursPerWeek: 9,
    level: 'Beginner',
    eligibility: 'No formal qualification',
    certificate: true,
    rating: 4.6,
    learners: 134,
    summary:
      'Hand tools, joinery and finishing, ending with a stool and a small cabinet you keep.',
    description:
      'Taught in a working woodwork studio, this course builds confidence with hand tools before introducing machines. You learn to measure, mark, cut joints and finish timber, with a strong focus on workshop safety.',
    skills: ['Hand tools', 'Joinery', 'Finishing', 'Workshop safety'],
    topics: [
      'Timber, tools and workshop safety',
      'Measuring, marking and sawing',
      'Basic joints and assembly',
      'Sanding, staining and finishing',
      'Furniture design and costing',
      'Project: a stool and small cabinet',
    ],
    nextCohort: '15 January',
    seats: 14,
  }),
  course({
    id: 'mobile-repair',
    title: 'Mobile Phone Repair',
    category: 'Mobile Repair',
    provider: 'City Mobile Care',
    district: 'Northfield',
    area: 'Rosewood',
    mode: 'Offline',
    fee: 1800,
    weeks: 6,
    hoursPerWeek: 8,
    level: 'Beginner',
    eligibility: '10th pass',
    certificate: true,
    rating: 4.5,
    learners: 221,
    summary:
      'Diagnose and repair common phone faults: screens, batteries, charging ports and software basics.',
    description:
      'A bench-based course in a working repair shop. You practise on donor handsets, learn anti-static handling, use diagnostic tools and quote customers honestly. Includes a starter toolkit.',
    skills: ['Diagnostics', 'Screen replacement', 'Battery repair', 'Customer pricing'],
    topics: [
      'Phone anatomy and repair tools',
      'Safe opening and anti-static handling',
      'Screen and battery replacement',
      'Charging port and board-level basics',
      'Software reset and data care',
      'Practice: diagnose five common faults',
    ],
    nextCohort: '5 January',
    seats: 12,
  }),
  course({
    id: 'beauty-wellness',
    title: 'Beauty & Wellness Basics',
    category: 'Beauty and Wellness',
    provider: 'Southbank Beauty Studio',
    district: 'Southbank',
    area: 'Lake Road',
    mode: 'Offline',
    fee: 2000,
    weeks: 8,
    hoursPerWeek: 8,
    level: 'Beginner',
    eligibility: 'No formal qualification',
    certificate: true,
    rating: 4.7,
    learners: 268,
    summary:
      'Skin care, facials, threading, basic makeup and salon hygiene for work in a local salon.',
    description:
      'A practical salon course covering consultation, hygiene, skin types, facials, threading and day makeup. Clients are invited for supervised practice in the final weeks, and the course ends with a portfolio of before-and-after work.',
    skills: ['Facials', 'Threading', 'Makeup', 'Salon hygiene'],
    topics: [
      'Salon hygiene and client consultation',
      'Skin types and facial routine',
      'Threading and hair removal',
      'Day makeup and colour matching',
      'Tools, products and sanitising',
      'Portfolio: supervised client sessions',
    ],
    nextCohort: '12 January',
    seats: 16,
  }),
  course({
    id: 'pottery',
    title: 'Pottery & Ceramics',
    category: 'Pottery',
    provider: 'Clay & Co Studio',
    district: 'Old Town',
    area: 'Temple Street',
    mode: 'Offline',
    fee: 1500,
    weeks: 8,
    hoursPerWeek: 6,
    level: 'Beginner',
    eligibility: 'No formal qualification',
    certificate: true,
    rating: 4.8,
    learners: 112,
    summary:
      'Wheel throwing, hand building, glazing and firing — make a set of usable tableware.',
    description:
      'A studio course with small batches and plenty of wheel time. Learn centring, pulling walls, trimming, handle attachment and glazing, with two kiln firings included. Suitable for complete beginners.',
    skills: ['Wheel throwing', 'Hand building', 'Glazing', 'Kiln basics'],
    topics: [
      'Clay, wedging and studio safety',
      'Centring and wheel throwing',
      'Trimming and handles',
      'Hand building and surface texture',
      'Glazing and kiln firing',
      'Project: a six-piece tableware set',
    ],
    nextCohort: '19 January',
    seats: 10,
  }),
  course({
    id: 'traditional-crafts',
    title: 'Traditional Coconut & Screwpine Crafts',
    category: 'Traditional and Local Crafts',
    provider: "Weaver's Craft Collective",
    district: 'Old Town',
    area: 'Heritage Lane',
    mode: 'Offline',
    fee: 600,
    weeks: 6,
    hoursPerWeek: 6,
    level: 'Beginner',
    eligibility: 'No formal qualification',
    certificate: true,
    rating: 4.6,
    learners: 98,
    summary:
      'Learn local fibre crafts — coir, screwpine and bamboo — and make mats, baskets and gift products.',
    description:
      'A short course taught by local artisans, preserving techniques that are disappearing. Materials are sourced locally, and the final session covers packaging and selling to visitors and craft stores.',
    skills: ['Coir work', 'Weaving', 'Bamboo craft', 'Product finishing'],
    topics: [
      'Local fibres and material preparation',
      'Coir rope and mat weaving',
      'Screwpine leaf preparation and plaiting',
      'Bamboo cutting and assembly',
      'Finishing and natural colour',
      'Product project: baskets and mats',
    ],
    nextCohort: '8 January',
    seats: 18,
  }),
  course({
    id: 'communication',
    title: 'Workplace Communication',
    category: 'Communication',
    provider: 'Northfield Business School',
    district: 'Northfield',
    area: 'Civic Quarter',
    mode: 'Hybrid',
    fee: 0,
    weeks: 6,
    hoursPerWeek: 4,
    level: 'Beginner',
    eligibility: 'No formal qualification',
    certificate: true,
    rating: 4.5,
    learners: 342,
    summary:
      'Speak clearly in meetings, write short professional messages and handle difficult conversations.',
    description:
      'Small-group practice for people entering or returning to work. Each week has a short input session, a recorded practice task and peer feedback. Includes interview and phone practice.',
    skills: ['Clear speaking', 'Professional writing', 'Listening', 'Confidence'],
    topics: [
      'Introducing yourself and your work',
      'Short professional emails and messages',
      'Listening and asking clarifying questions',
      'Speaking in meetings and handovers',
      'Handling disagreement and complaints',
      'Assessment: a recorded workplace conversation',
    ],
    nextCohort: '15 January',
    seats: 24,
  }),
  course({
    id: 'spoken-english',
    title: 'Spoken English for Work',
    category: 'Spoken English',
    provider: 'Northfield Business School',
    district: 'Northfield',
    area: 'Northfield Central',
    mode: 'Hybrid',
    fee: 0,
    weeks: 8,
    hoursPerWeek: 4,
    level: 'Beginner',
    eligibility: 'No formal qualification',
    certificate: true,
    rating: 4.7,
    learners: 621,
    summary:
      'Small-group speaking practice for interviews, phone calls and everyday workplace conversations.',
    description:
      'Weekly practice with a patient trainer, focused on being understood rather than sounding perfect. Includes recorded speaking tasks, pronunciation clinics and a mock interview panel.',
    skills: ['Speaking confidence', 'Interview English', 'Phone calls', 'Pronunciation'],
    topics: [
      'Everyday fluency and rhythm',
      'Interview language and stories',
      'Phone and counter scripts',
      'Team updates and asking for help',
      'Pronunciation clinic',
      'Mock interview panel',
    ],
    nextCohort: '12 January',
    seats: 26,
    skillId: 'spoken-english',
  }),
  course({
    id: 'entrepreneurship',
    title: 'Small Business Entrepreneurship',
    category: 'Entrepreneurship',
    provider: 'Northfield Business School',
    district: 'Northfield',
    area: 'Rosewood',
    mode: 'Hybrid',
    fee: 1200,
    weeks: 8,
    hoursPerWeek: 6,
    level: 'Intermediate',
    eligibility: '12th pass',
    certificate: true,
    rating: 4.6,
    learners: 189,
    summary:
      'Turn a skill into a small business: costing, customers, licenses, pricing and a simple growth plan.',
    description:
      'For people who already have a craft or service and want to earn from it. You will cost a product, find ten customers, understand local registrations and leave with a one-page business plan reviewed by a local mentor.',
    skills: ['Costing', 'Customer research', 'Pricing', 'Business planning'],
    topics: [
      'Finding a product and customer',
      'Costing, margins and pricing',
      'Local registrations and paperwork',
      'Selling in person and online',
      'Keeping simple accounts',
      'Pitch: a one-page business plan',
    ],
    nextCohort: '19 January',
    seats: 22,
  }),
  course({
    id: 'accounting',
    title: 'Accounting & Tally Basics',
    category: 'Accounting',
    provider: 'Riverside Community College',
    district: 'Riverside',
    area: 'Old Market',
    mode: 'Offline',
    fee: 0,
    weeks: 8,
    hoursPerWeek: 6,
    level: 'Beginner',
    eligibility: '12th pass',
    certificate: true,
    rating: 4.5,
    learners: 264,
    summary:
      'Bookkeeping, GST-ready invoices, bank reconciliation and Tally entries for small businesses.',
    description:
      'Practical accounts training for shop assistants and small-business owners. Work with real invoice sets, learn double entry through doing, and complete a month of books in Tally with a reconciliation.',
    skills: ['Bookkeeping', 'Tally', 'Invoicing', 'Reconciliation'],
    topics: [
      'Double entry through real invoices',
      'Sales, purchases and stock records',
      'Bank reconciliation',
      'Tally company setup and entries',
      'GST-ready invoices and reports',
      'Project: one month of small-business books',
    ],
    nextCohort: '5 January',
    seats: 24,
  }),
  course({
    id: 'healthcare-assistance',
    title: 'Healthcare Assistance',
    category: 'Healthcare Assistance',
    provider: 'Meridian Health Training Centre',
    district: 'Southbank',
    area: 'Meridian',
    mode: 'Offline',
    fee: 0,
    weeks: 14,
    hoursPerWeek: 10,
    level: 'Beginner',
    eligibility: '12th pass',
    certificate: true,
    rating: 4.8,
    learners: 331,
    summary:
      'Patient mobility, infection control, vital signs and ward communication, with supervised clinical hours.',
    description:
      'A certified support-role pathway with a strong safety and dignity focus. Classroom weeks are followed by supervised practice in a partner care facility, and the course ends with a practical assessment.',
    skills: ['Patient care', 'Infection control', 'Vital signs', 'Communication'],
    topics: [
      'Anatomy and body systems basics',
      'Infection control and PPE',
      'Personal care and safe mobility',
      'Vital signs and observation',
      'Communication, consent and ethics',
      'Supervised clinical practice',
    ],
    nextCohort: '22 January',
    seats: 22,
  }),
  course({
    id: 'retail-sales',
    title: 'Retail & Sales Skills',
    category: 'Retail and Sales',
    provider: 'Northfield Business School',
    district: 'Southbank',
    area: 'Southbank Market',
    mode: 'Offline',
    fee: 0,
    weeks: 5,
    hoursPerWeek: 6,
    level: 'Beginner',
    eligibility: '10th pass',
    certificate: true,
    rating: 4.4,
    learners: 296,
    summary:
      'Customer service, billing, stock display and upselling for shops and local businesses.',
    description:
      'A short course for retail jobs, taught partly on the floor of a partner store. Covers greeting customers, handling payments, keeping stock tidy and managing a queue during busy hours.',
    skills: ['Customer service', 'Billing', 'Stock display', 'Upselling'],
    topics: [
      'Greeting and understanding customer needs',
      'Billing, cash and digital payments',
      'Stock rotation and display',
      'Handling returns and complaints',
      'Upselling without pressure',
      'Supervised store shift',
    ],
    nextCohort: '8 January',
    seats: 25,
  }),
]

/**
 * The original demo cards used invented place names. Each one is now placed
 * in a real Indian state, district and city from the shared location dataset.
 * Online courses stay location-free and are available across India.
 */
const LEGACY_COURSE_LOCATIONS: Record<string, { state: string; district: string; area: string }> = {
  'computer-basics': { state: 'Kerala', district: 'Ernakulam', area: 'Kochi' },
  'ms-office': { state: 'Maharashtra', district: 'Pune', area: 'Pune' },
  'web-development': { state: 'Kerala', district: 'Ernakulam', area: 'Kochi' },
  'data-analytics': { state: 'Telangana', district: 'Hyderabad', area: 'Hyderabad' },
  'graphic-design': { state: 'Rajasthan', district: 'Jaipur', area: 'Jaipur' },
  tailoring: { state: 'Kerala', district: 'Ernakulam', area: 'Kochi' },
  'tailoring-advanced': { state: 'Kerala', district: 'Ernakulam', area: 'Kochi' },
  embroidery: { state: 'Uttar Pradesh', district: 'Varanasi', area: 'Varanasi' },
  handicrafts: { state: 'Gujarat', district: 'Surat', area: 'Surat' },
  'organic-farming': { state: 'Karnataka', district: 'Mandya', area: 'Mandya' },
  'dairy-farming': { state: 'Karnataka', district: 'Mandya', area: 'Mandya' },
  'food-processing': { state: 'Bihar', district: 'Patna', area: 'Patna' },
  'cooking-bakery': { state: 'Tamil Nadu', district: 'Coimbatore', area: 'Coimbatore' },
  'electrical-repair': { state: 'Maharashtra', district: 'Pune', area: 'Pune' },
  plumbing: { state: 'Jharkhand', district: 'Ranchi', area: 'Ranchi' },
  welding: { state: 'Punjab', district: 'Ludhiana', area: 'Ludhiana' },
  carpentry: { state: 'Maharashtra', district: 'Nagpur', area: 'Nagpur' },
  'mobile-repair': { state: 'Bihar', district: 'Patna', area: 'Patna' },
  'beauty-wellness': { state: 'Kerala', district: 'Thiruvananthapuram', area: 'Thiruvananthapuram' },
  pottery: { state: 'Rajasthan', district: 'Jaipur', area: 'Jaipur' },
  'traditional-crafts': { state: 'Kerala', district: 'Kollam', area: 'Kollam' },
  communication: { state: 'West Bengal', district: 'Kolkata', area: 'Kolkata' },
  'spoken-english': { state: 'West Bengal', district: 'Kolkata', area: 'Kolkata' },
  entrepreneurship: { state: 'Gujarat', district: 'Ahmedabad', area: 'Ahmedabad' },
  accounting: { state: 'Gujarat', district: 'Ahmedabad', area: 'Ahmedabad' },
  'healthcare-assistance': { state: 'West Bengal', district: 'Kolkata', area: 'Kolkata' },
  'retail-sales': { state: 'Assam', district: 'Kamrup Metropolitan', area: 'Guwahati' },
}

const DEMO_COURSES: Course[] = DEMO_COURSES_RAW.map((course) => {
  const place = LEGACY_COURSE_LOCATIONS[course.id]
  if (place) return { ...course, ...place, mode: course.mode, locationConfirmed: true }
  if (course.mode === 'Online') {
    return { ...course, district: '', area: '', state: undefined, locationConfirmed: true }
  }
  return { ...course, district: '', area: '', state: undefined, locationConfirmed: false }
})

export const FEATURED_COURSE_IDS = ['web-development', 'tailoring', 'organic-farming', 'graphic-design']

/** Demo courses plus the India-located course catalogue. */
export const COURSES: Course[] = [
  ...DEMO_COURSES,
  ...INDIA_COURSES,
  ...KARNATAKA_COURSES,
  ...TECHNICAL_COURSES,
  ...UNCOVERED_STATE_COURSES,
  ...EXPANDED_COURSES,
]

export function courseById(list: Course[], id: string): Course | undefined {
  return list.find((c) => c.id === id)
}

export function modulesForCourse(course: Course): Module[] {
  return course.topics.map((topic, index) => ({
    title: topic,
    summary:
      index === 0
        ? `Start here: ${course.title.toLowerCase()} assumes no prior experience.`
        : `Builds on the previous module with guided practice and a short check.`,
    lessons: [
      { title: `Read: ${topic}`, kind: 'Reading', minutes: 18 },
      { title: `Practice: ${topic}`, kind: index === course.topics.length - 1 ? 'Project' : 'Exercise', minutes: 35 },
    ],
  }))
}

export function courseSearchText(course: Course): string {
  return [
    course.title,
    course.category,
    course.provider,
    course.state ?? '',
    course.district,
    course.area,
    course.summary,
    course.skills.join(' '),
    course.topics.join(' '),
    course.mode,
    course.level,
    course.eligibility,
    course.language ?? '',
    course.applicationStatus ?? '',
  ]
    .join(' ')
    .toLowerCase()
}