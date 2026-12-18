/**
 * Career roadmaps.
 *
 * Each roadmap is built from the career record plus real public learning
 * resources from `learningResources.ts` and official Government of India /
 * platform links. Links point to the source's own website. CONNECT does not
 * guarantee that a course, fee or certificate is currently available; the
 * learner should confirm on the linked platform.
 */
import { CAREERS, type Career } from './careers'
import { LEARNING_RESOURCES } from './learningResources'

export type RoadmapResource = { title: string; url: string; source: string; note: string }
export type RoadmapCertification = { title: string; provider: string; url: string; note: string }
export type RoadmapStep = { level: string; title: string; detail: string }

export type CareerRoadmap = {
  careerId: string
  introduction: string
  qualifications: string[]
  technicalSkills: string[]
  softSkills: string[]
  learningSequence: RoadmapStep[]
  recommendedCourseIds: string[]
  freeResources: RoadmapResource[]
  certifications: RoadmapCertification[]
  projects: string[]
  internshipPrep: string[]
  resumePortfolio: string[]
  interviewPrep: string[]
  jobApplication: string[]
  progression: string[]
}

const OFFICIAL: Record<string, RoadmapResource> = {
  skillIndia: {
    title: 'Skill India Digital Hub — courses and certificates',
    url: 'https://www.skillindiadigital.gov.in/',
    source: 'Ministry of Skill Development and Entrepreneurship',
    note: 'Official portal for skill courses, training partners and digital certificates.',
  },
  ncs: {
    title: 'National Career Service — jobs, counselling and job fairs',
    url: 'https://www.ncs.gov.in/',
    source: 'Ministry of Labour and Employment',
    note: 'Official Government of India employment service. Register to search jobs and attend job fairs.',
  },
  swayam: {
    title: 'SWAYAM — free courses from Indian universities',
    url: 'https://swayam.gov.in/',
    source: 'Ministry of Education',
    note: 'Search for free courses and certification exams in your subject.',
  },
  nptel: {
    title: 'NPTEL — IIT and IISc online courses',
    url: 'https://nptel.ac.in/courses',
    source: 'NPTEL',
    note: 'Free engineering, science and management courses with optional certification exams.',
  },
  pmkvy: {
    title: 'PMKVY — short-term skill training',
    url: 'https://www.pmkvyofficial.org/',
    source: 'Ministry of Skill Development and Entrepreneurship',
    note: 'Check short-term training, recognition of prior learning and placement support.',
  },
  nsdc: {
    title: 'NSDC — sector skill councils and qualification packs',
    url: 'https://nsdcindia.org/',
    source: 'National Skill Development Corporation',
    note: 'Find the qualification pack and sector skills for your trade.',
  },
  dgt: {
    title: 'Directorate General of Training — ITI and apprenticeship',
    url: 'https://dgt.gov.in/',
    source: 'Directorate General of Training',
    note: 'Official information on ITI trades and apprenticeships.',
  },
  startup: {
    title: 'Startup India — learning and recognition',
    url: 'https://www.startupindia.gov.in/',
    source: 'Government of India',
    note: 'Official startup learning modules, recognition and scheme information.',
  },
  udyam: {
    title: 'Udyam Registration — MSME portal',
    url: 'https://udyamregistration.gov.in/',
    source: 'Ministry of MSME',
    note: 'Official registration portal for micro, small and medium enterprises.',
  },
  indeed: {
    title: 'Indeed India — job search',
    url: 'https://in.indeed.com/',
    source: 'Indeed',
    note: 'External job board. Search by role and district and apply on the employer posting.',
  },
  linkedin: {
    title: 'LinkedIn Jobs India',
    url: 'https://www.linkedin.com/jobs/',
    source: 'LinkedIn',
    note: 'External professional network. Use it to search jobs and build a public profile.',
  },
  naukri: {
    title: 'Naukri.com — India job search',
    url: 'https://www.naukri.com/',
    source: 'Naukri.com',
    note: 'External job board for Indian employers. Apply on the original posting.',
  },
  internshala: {
    title: 'Internshala — internships and training',
    url: 'https://internshala.com/',
    source: 'Internshala',
    note: 'External internship board. Verify every listing and stipend before applying.',
  },
}

const CATEGORY_RESOURCES: Record<string, string[]> = {
  'AI and Data Science': ['AI and Data Science', 'Data Analytics', 'Programming', 'Web Development'],
  'AI and Machine Learning': ['AI and Data Science', 'Data Analytics', 'Programming'],
  'Web Development': ['Web Development', 'Programming', 'Cloud Computing', 'Cybersecurity'],
  'Graphic Design': ['Graphic Design', 'Digital Marketing'],
  Marketing: ['Digital Marketing', 'Communication', 'Graphic Design'],
  'Digital Marketing': ['Digital Marketing', 'Communication', 'Graphic Design'],
  Accounting: ['Accounting', 'MS Office', 'Computer Basics'],
  Banking: ['Accounting', 'MS Office', 'Communication'],
  Communication: ['Communication', 'Spoken English'],
  'Communication Skills': ['Communication', 'Spoken English'],
  'Skilled Trades': ['Electrical Repair', 'Solar and Renewable Energy', 'Retail and Sales'],
  'Electrical Repair': ['Electrical Repair', 'Solar and Renewable Energy'],
  Plumbing: ['Electrical Repair'],
  Welding: ['Electrical Repair', 'DGT'],
  'Automotive Repair': ['Electrical Repair'],
  'Beauty and Wellness': ['Beauty and Wellness'],
  'Tailoring and Stitching': ['Tailoring and Stitching', 'Retail and Sales'],
  Agriculture: ['Agriculture and Organic Farming', 'Dairy Farming', 'Food Processing'],
  'Dairy Farming': ['Dairy Farming', 'Agriculture and Organic Farming', 'Food Processing'],
  'Retail and Sales': ['Retail and Sales', 'Communication', 'Digital Marketing'],
  Healthcare: ['Healthcare Assistance', 'Communication'],
  'Healthcare Assistance': ['Healthcare Assistance', 'Communication'],
  'Computer Basics': ['Computer Basics', 'MS Office'],
  'Computer Applications': ['Computer Basics', 'MS Office'],
}

const SOFT_SKILLS: Record<string, string[]> = {
  'AI and Data Science': ['Clear explanation of findings', 'Careful checking', 'Curiosity', 'Working with business teams'],
  'Web Development': ['Problem solving', 'Clear written updates', 'Teamwork and code review', 'Time management'],
  'Graphic Design': ['Listening to a client brief', 'Giving and taking feedback', 'Time management', 'Attention to detail'],
  Marketing: ['Persuasive writing', 'Customer empathy', 'Consistency', 'Honest reporting'],
  Accounting: ['Accuracy', 'Reliability', 'Confidentiality', 'Organised records'],
  Communication: ['Active listening', 'Confidence', 'Patience', 'Clear speech'],
  'Skilled Trades': ['Safety discipline', 'Reliability', 'Customer courtesy', 'Clean work habits'],
  Plumbing: ['Safety discipline', 'Reliability', 'Customer courtesy', 'Problem solving'],
  Welding: ['Safety discipline', 'Accuracy', 'Patience', 'Teamwork'],
  Automotive: ['Safety discipline', 'Customer explanation', 'Reliability', 'Problem solving'],
  'Beauty and Wellness': ['Hygiene discipline', 'Client consultation', 'Patience', 'Punctuality'],
  'Tailoring and Stitching': ['Accuracy with measurements', 'Reliability', 'Customer communication', 'Time management'],
  Agriculture: ['Observation', 'Record keeping', 'Patience', 'Cooperative marketing'],
  'Dairy Farming': ['Reliability', 'Animal welfare', 'Hygiene discipline', 'Record keeping'],
  'Retail and Sales': ['Customer service', 'Honest product explanation', 'Patience', 'Cash accuracy'],
  Healthcare: ['Dignity and empathy', 'Infection control discipline', 'Clear handover', 'Reliability'],
  'Computer Basics': ['Accuracy', 'Reliability', 'Willingness to learn', 'Organised work'],
}

const CATEGORY_CERTS: Record<string, RoadmapCertification[]> = {
  'AI and Data Science': [
    { title: 'Google Machine Learning Crash Course', provider: 'Google Developers', url: 'https://developers.google.com/machine-learning/crash-course', note: 'Free course with practical exercises.' },
    { title: 'NPTEL certification courses', provider: 'NPTEL', url: 'https://nptel.ac.in/courses', note: 'Optional paid certification exam after a course.' },
    { title: 'Kaggle Learn certificates', provider: 'Kaggle', url: 'https://www.kaggle.com/learn', note: 'Short course completion certificates for Python, pandas and ML.' },
  ],
  'Web Development': [
    { title: 'freeCodeCamp certifications', provider: 'freeCodeCamp', url: 'https://www.freecodecamp.org/learn', note: 'Free Responsive Web Design and JavaScript certifications.' },
    { title: 'MDN Learn web development', provider: 'MDN Web Docs', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development', note: 'Reference curriculum; no certificate.' },
    { title: 'Microsoft Learn web development path', provider: 'Microsoft Learn', url: 'https://learn.microsoft.com/en-us/training/', note: 'Free self-paced modules with knowledge checks.' },
  ],
  'Graphic Design': [
    { title: 'Canva Design School', provider: 'Canva', url: 'https://www.canva.com/designschool/', note: 'Free design courses and tutorials.' },
    { title: 'Google Skillshop', provider: 'Google', url: 'https://skillshop.withgoogle.com/', note: 'Free marketing and creative advertising courses.' },
  ],
  Marketing: [
    { title: 'Google Digital Garage — Fundamentals of Digital Marketing', provider: 'Google', url: 'https://learndigital.withgoogle.com/digitalgarage', note: 'Free course with a certificate.' },
    { title: 'Google Skillshop', provider: 'Google', url: 'https://skillshop.withgoogle.com/', note: 'Free Google Ads and Analytics certification exams.' },
  ],
  Accounting: [
    { title: 'AccountingCoach basics', provider: 'AccountingCoach', url: 'https://www.accountingcoach.com/', note: 'Free explanations and practice questions.' },
    { title: 'Tally and GST learning through NSDC', provider: 'NSDC', url: 'https://nsdcindia.org/', note: 'Check the qualification packs and training partners.' },
  ],
  Communication: [
    { title: 'BBC Learning English', provider: 'BBC', url: 'https://www.bbc.co.uk/learningenglish/', note: 'Free audio and video lessons.' },
    { title: 'SWAYAM communication courses', provider: 'SWAYAM', url: 'https://swayam.gov.in/', note: 'University courses with optional certification.' },
  ],
  'Skilled Trades': [
    { title: 'PMKVY skill certification', provider: 'Ministry of Skill Development and Entrepreneurship', url: 'https://www.pmkvyofficial.org/', note: 'Short-term training and assessment.' },
    { title: 'DGT ITI and apprenticeship', provider: 'Directorate General of Training', url: 'https://dgt.gov.in/', note: 'Official ITI trade and apprenticeship information.' },
  ],
  'Beauty and Wellness': [
    { title: 'PMKVY Beauty and Wellness qualification', provider: 'NSDC / PMKVY', url: 'https://www.pmkvyofficial.org/', note: 'Check the Beauty and Wellness sector qualification pack.' },
  ],
  'Tailoring and Stitching': [
    { title: 'NSDC Apparel qualification packs', provider: 'NSDC', url: 'https://nsdcindia.org/', note: 'Find the Apparel, Made-ups and Home Furnishing qualification pack.' },
    { title: 'PMKVY short-term training', provider: 'Ministry of Skill Development and Entrepreneurship', url: 'https://www.pmkvyofficial.org/', note: 'Check local training centres and assessment.' },
  ],
  Agriculture: [
    { title: 'ICAR — agricultural information', provider: 'Indian Council of Agricultural Research', url: 'https://icar.org.in/', note: 'Official farm research and extension material.' },
    { title: 'Agmarknet — market prices', provider: 'Directorate of Marketing and Inspection', url: 'https://agmarknet.gov.in/', note: 'Official daily market price information.' },
  ],
  'Dairy Farming': [
    { title: 'National Dairy Development Board', provider: 'NDDB', url: 'https://www.nddb.coop/', note: 'Dairy knowledge and cooperative information.' },
  ],
  'Retail and Sales': [
    { title: 'NSDC Retail Sales Associate qualification', provider: 'NSDC', url: 'https://nsdcindia.org/', note: 'Official qualification pack for retail roles.' },
  ],
  Healthcare: [
    { title: 'Skill India Digital healthcare courses', provider: 'Ministry of Skill Development and Entrepreneurship', url: 'https://www.skillindiadigital.gov.in/', note: 'Search for recognised healthcare support courses.' },
  ],
  'Computer Basics': [
    { title: 'Skill India Digital Hub', provider: 'Ministry of Skill Development and Entrepreneurship', url: 'https://www.skillindiadigital.gov.in/', note: 'Free digital skill courses and certificates.' },
  ],
}

const AGRI_OR_TRADES = ['Agriculture', 'Dairy Farming', 'Skilled Trades', 'Plumbing', 'Welding', 'Automotive', 'Beauty and Wellness', 'Tailoring and Stitching', 'Retail and Sales', 'Healthcare']

function hasTradeCategory(category: string): boolean {
  return AGRI_OR_TRADES.some((key) => category.includes(key))
}

function categoryKey(career: Career): string {
  if (career.category === 'Healthcare') return 'Healthcare'
  if (career.category === 'Skilled Trades') return 'Skilled Trades'
  if (career.category === 'Sales') return 'Retail and Sales'
  if (career.category === 'Education') return 'Communication'
  if (career.category === 'Agriculture') return 'Agriculture'
  if (career.category === 'Dairy Farming') return 'Dairy Farming'
  if (career.category === 'Marketing') return 'Marketing'
  if (career.category === 'Design') return 'Graphic Design'
  if (career.category === 'Banking') return 'Banking'
  if (career.category === 'Manufacturing') return 'Skilled Trades'
  if (career.category === 'Local Businesses') return 'Retail and Sales'
  if (career.category === 'AI and Data Science') return 'AI and Data Science'
  if (career.category === 'Web Development') return 'Web Development'
  if (career.category === 'Accounting') return 'Accounting'
  if (career.category === 'Communication') return 'Communication'
  if (career.category === 'Retail and Sales') return 'Retail and Sales'
  if (career.category === 'Electrical Repair') return 'Skilled Trades'
  if (career.category === 'Plumbing') return 'Plumbing'
  if (career.category === 'Automotive Repair') return 'Automotive'
  if (career.category === 'Beauty and Wellness') return 'Beauty and Wellness'
  if (career.category === 'Tailoring and Stitching') return 'Tailoring and Stitching'
  return career.category
}

function resourcesFor(career: Career): RoadmapResource[] {
  const key = categoryKey(career)
  const cats = CATEGORY_RESOURCES[key] ?? CATEGORY_RESOURCES[career.category] ?? ['Communication']
  const picked: RoadmapResource[] = []
  const seen = new Set<string>()
  const add = (resource: RoadmapResource) => {
    if (seen.has(resource.url)) return
    seen.add(resource.url)
    picked.push(resource)
  }

  cats.forEach((category) => {
    LEARNING_RESOURCES.filter((item) => item.category === category)
      .slice(0, 3)
      .forEach((item) =>
        add({ title: item.title, url: item.url, source: item.source, note: item.description }),
      )
  })

  add(OFFICIAL.skillIndia)
  add(OFFICIAL.ncs)
  if (hasTradeCategory(career.category)) {
    add(OFFICIAL.pmkvy)
    add(OFFICIAL.nsdc)
    add(OFFICIAL.dgt)
  } else if (career.category === 'AI and Data Science' || career.category === 'Web Development') {
    add(OFFICIAL.swayam)
    add(OFFICIAL.nptel)
  } else if (career.category === 'Entrepreneurship' || career.category === 'Accounting') {
    add(OFFICIAL.udyam)
    add(OFFICIAL.startup)
  }
  add(OFFICIAL.swayam)
  return picked.slice(0, 8)
}

function certificationsFor(career: Career): RoadmapCertification[] {
  const key = categoryKey(career)
  return CATEGORY_CERTS[key] ?? CATEGORY_CERTS[career.category] ?? CATEGORY_CERTS.Communication
}

function progressionSteps(career: Career): RoadmapStep[] {
  const skills = career.skills
  return [
    {
      level: 'Stage 1 · Beginner',
      title: 'Learn the foundations',
      detail: `Start with the basics of ${skills.slice(0, 2).join(' and ')}. Follow an entry-level course and practise the core tasks every week.`,
    },
    {
      level: 'Stage 2 · Beginner to Intermediate',
      title: 'Build guided practice',
      detail: `Use ${career.tools.slice(0, 2).join(' and ')} on small real tasks. Complete the recommended courses and keep a record of what you finish.`,
    },
    {
      level: 'Stage 3 · Intermediate',
      title: 'Complete practical projects',
      detail: `Finish at least two portfolio projects that show ${skills.slice(0, 3).join(', ')}. Ask a trainer or senior worker to review them.`,
    },
    {
      level: 'Stage 4 · Intermediate to Advanced',
      title: 'Prepare for work',
      detail: `Practise interviews, prepare a one-page CV and apply for entry roles such as ${career.entryRoles.slice(0, 2).join(' or ')}.`,
    },
    {
      level: 'Stage 5 · Advanced',
      title: 'Grow and specialise',
      detail: `Take on responsibility, mentor others and follow the progression path: ${career.growth.join(' → ')}.`,
    },
  ]
}

function projectsFor(career: Career): string[] {
  const first = career.skills[0] ?? 'core skill'
  const second = career.skills[1] ?? 'practical task'
  return [
    `A small real task that proves your ${first} skill, such as a completed sample for a local shop, farm, office or community group.`,
    `A second project that combines ${first} and ${second}, with before-and-after notes or a short report.`,
    `A short case study that explains the problem, what you did, what you learned and how you would improve it.`,
  ]
}

function buildRoadmap(career: Career): CareerRoadmap {
  const key = categoryKey(career)
  return {
    careerId: career.id,
    introduction: career.description,
    qualifications: career.qualifications,
    technicalSkills: Array.from(new Set([...career.skills, ...career.tools])),
    softSkills: SOFT_SKILLS[key] ?? ['Communication', 'Reliability', 'Time management', 'Teamwork'],
    learningSequence: progressionSteps(career),
    recommendedCourseIds: career.relatedCourseIds,
    freeResources: resourcesFor(career),
    certifications: certificationsFor(career),
    projects: projectsFor(career),
    internshipPrep: [
      'Prepare a one-page CV with your contact details, education, skills and any projects.',
      'Collect two or three samples of your work in a simple folder or online link.',
      'Practise a 60-second introduction about who you are and what you want to learn.',
      'Apply through official or clearly labelled listings and confirm the organisation and stipend before you share documents.',
    ],
    resumePortfolio: [
      'Keep the CV to one page: contact details, education, skills, projects and work experience.',
      'Use plain action words for each line, for example “built a page”, “repaired a phone”, “kept stock records”.',
      'Carry originals and photocopies of certificates, ID and any training completion certificates.',
    ],
    interviewPrep: [
      'Revise the core skills and be ready to explain one project step by step.',
      'Prepare answers for “Tell me about yourself”, “Why this role?” and “What are your strengths?”.',
      'Practise a practical task or trade test with a friend or trainer.',
      'Prepare two questions to ask the employer about the work, training and working hours.',
    ],
    jobApplication: [
      'Search official portals such as the National Career Service, and use trusted job boards for the same role.',
      'Read the full posting and check that the employer, location and salary are clearly stated.',
      'Apply on the employer’s or portal’s own link; never pay a fee to get a job or interview.',
    ],
    progression: career.growth,
  }
}

export const CAREER_ROADMAPS: Record<string, CareerRoadmap> = Object.fromEntries(
  CAREERS.map((career) => [career.id, buildRoadmap(career)]),
)

export function roadmapFor(careerId: string): CareerRoadmap | undefined {
  return CAREER_ROADMAPS[careerId]
}

export const CAREER_JOB_PORTALS = [OFFICIAL.ncs, OFFICIAL.indeed, OFFICIAL.linkedin, OFFICIAL.naukri, OFFICIAL.internshala]
