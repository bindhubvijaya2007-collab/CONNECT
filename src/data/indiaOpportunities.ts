/**
 * India-located demo opportunities. State, district and city values come from
 * the shared location dataset. Employer names, salaries and deadlines are
 * sample data for the CONNECT presentation, not real vacancies.
 */
import type { Opportunity } from './jobs'

const opportunity = (input: Omit<Opportunity, 'published'>): Opportunity => ({ published: true, ...input })

export const INDIA_OPPORTUNITIES: Opportunity[] = [
  opportunity({
    id: 'ka-bengaluru-junior-developer',
    kind: 'job',
    title: 'Junior Frontend Developer',
    org: 'Sample Studio Bengaluru',
    category: 'IT',
    district: 'Bengaluru Urban',
    area: 'Bengaluru',
    workMode: 'Hybrid',
    employment: 'Full-time',
    salaryMin: 24000,
    salaryLabel: '₹24,000–₹32,000 / month',
    qualification: 'Graduate',
    experience: '0–1 years',
    skills: ['HTML', 'CSS', 'JavaScript', 'React', 'Git'],
    deadline: '28 February',
    summary:
      'Build responsive pages and small React features with a senior developer, with a portfolio review every month.',
    description:
      'A demo listing for a junior frontend role in Bengaluru. You would convert designs into responsive pages, fix layout issues and add small interactive features. The team reviews code twice a week and provides a learning budget.',
    responsibilities: [
      'Convert designs into responsive HTML and CSS',
      'Add small React components and forms',
      'Test pages on phones and browsers',
      'Keep the component library tidy',
    ],
    applicationSteps: [
      'Apply with a link to any website or project you built.',
      'A short call about how you approach a layout problem.',
      'A paid two-hour trial task on a sample page.',
    ],
    skillId: 'web-development',
    relatedCourseIds: ['ka-bengaluru-fullstack', 'web-development'],
  }),
  opportunity({
    id: 'ka-bengaluru-data-intern',
    kind: 'internship',
    title: 'Data Analytics Intern',
    org: 'Sample Analytics Lab',
    category: 'AI and Data Science',
    district: 'Bengaluru Urban',
    area: 'Bengaluru',
    workMode: 'Hybrid',
    employment: 'Internship',
    salaryMin: 12000,
    salaryLabel: '₹12,000 stipend / month',
    qualification: 'Graduate',
    experience: 'Fresher',
    skills: ['Excel', 'SQL', 'Python', 'Charts'],
    deadline: '20 February',
    summary:
      'Six-month internship cleaning data, maintaining dashboards and writing short analysis notes.',
    description:
      'A demo internship for a learner who has finished a data analytics course. You would clean weekly exports, update a dashboard and answer specific questions from the operations team, with a mentor and a monthly review.',
    responsibilities: [
      'Clean and combine weekly data exports',
      'Maintain an operations dashboard',
      'Check data for missing or duplicate rows',
      'Write short plain-language summaries',
    ],
    applicationSteps: [
      'Apply with a short note about a dataset you analysed.',
      'Complete a 45-minute spreadsheet task.',
      'Interview with the analytics lead.',
    ],
    skillId: 'data-analytics',
    relatedCourseIds: ['ka-bengaluru-data-analytics', 'data-analytics'],
  }),
  opportunity({
    id: 'ka-mysuru-tailoring-supervisor',
    kind: 'job',
    title: 'Tailoring Unit Supervisor',
    org: 'Sample Apparel Unit',
    category: 'Skilled Trades',
    district: 'Mysuru',
    area: 'Mysuru',
    workMode: 'On-site',
    employment: 'Full-time',
    salaryMin: 18000,
    salaryLabel: '₹18,000–₹22,000 / month',
    qualification: '10th pass',
    experience: '1–3 years',
    skills: ['Tailoring', 'Quality checking', 'Team supervision', 'Order records'],
    deadline: '15 February',
    summary:
      'Supervise a small stitching unit, check finished garments and keep daily order records.',
    description:
      'A demo supervisory role in Mysuru. You would plan the day’s work, check stitching quality against the sample, train new tailors and keep a simple order and delivery register.',
    responsibilities: [
      'Plan daily work across the stitching line',
      'Check garments against the approved sample',
      'Train and support new tailors',
      'Keep order, delivery and stock records',
    ],
    applicationSteps: [
      'Apply with a short note on your tailoring experience.',
      'Practical stitching and finishing test.',
      'Conversation with the unit owner.',
    ],
    skillId: 'tailoring',
    relatedCourseIds: ['ka-mysuru-tailoring', 'tailoring'],
  }),
  opportunity({
    id: 'ka-mandya-agri-field',
    kind: 'internship',
    title: 'Organic Farm Field Intern',
    org: 'Sample Farm Collective',
    category: 'Agriculture',
    district: 'Mandya',
    area: 'Mandya',
    workMode: 'On-site',
    employment: 'Internship',
    salaryMin: 8000,
    salaryLabel: '₹8,000 stipend / month',
    qualification: 'No formal qualification',
    experience: 'Fresher',
    skills: ['Composting', 'Crop records', 'Soil testing', 'Organic pest control'],
    deadline: '10 February',
    summary:
      'Three-month field internship supporting compost preparation, crop records and farmer training days.',
    description:
      'A demo field internship with a farm collective near Mandya. You would help prepare compost, keep plot records, support training days and learn organic pest management from practising farmers.',
    responsibilities: [
      'Help prepare and turn compost beds',
      'Keep plot and input records',
      'Support farmer training sessions',
      'Collect simple soil and crop observations',
    ],
    applicationSteps: [
      'Apply with a note about any farming experience.',
      'Visit the farm for a day.',
      'Confirm availability for three months.',
    ],
    skillId: 'agriculture',
    relatedCourseIds: ['ka-mandya-organic', 'organic-farming'],
  }),
]
