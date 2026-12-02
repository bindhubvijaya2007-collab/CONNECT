export type Career = {
  id: string
  title: string
  category: string
  salary: string
  demand: string
  description: string
  qualifications: string[]
  skills: string[]
  tools: string[]
  responsibilities: string[]
  growth: string[]
  entryRoles: string[]
  relatedCourseIds: string[]
  skillId: string
}

export const CAREERS: Career[] = [
  {
    id: 'data-analyst',
    title: 'Data Analyst',
    category: 'AI and Data Science',
    salary: '₹20,000–₹35,000 to start',
    demand: 'Growing locally',
    description:
      'A data analyst turns raw business records into clear answers. They clean spreadsheets, write queries, build dashboards and explain what the numbers mean to people who make decisions. Most local roles sit inside retail, logistics, banking or healthcare teams rather than dedicated data departments.',
    qualifications: [
      '12th pass minimum; many employers ask for a graduate degree',
      'A short course or certificate in spreadsheets, SQL or analytics',
      'A portfolio of two or three real analyses is often more persuasive than marks',
    ],
    skills: ['Excel and pivot tables', 'SQL queries', 'Data cleaning', 'Chart selection', 'Plain-language explanation'],
    tools: ['Excel or Google Sheets', 'SQL', 'Power BI or Looker Studio', 'Python (optional)'],
    responsibilities: [
      'Clean and combine data from different systems',
      'Maintain weekly and monthly reports',
      'Investigate unusual numbers and document what you find',
      'Present findings to managers in plain language',
    ],
    growth: [
      'Data analyst trainee → analyst (1–2 years)',
      'Senior analyst or analytics lead (3–5 years)',
      'Specialise in business intelligence, data engineering or product analytics',
    ],
    entryRoles: ['Data Analyst Trainee', 'MIS Executive', 'Reporting Assistant'],
    relatedCourseIds: ['data-analytics', 'ai-data-science', 'python-programming', 'ms-office'],
    skillId: 'data-analytics',
  },
  {
    id: 'web-developer',
    title: 'Web Developer',
    category: 'Web Development',
    salary: '₹18,000–₹40,000 to start',
    demand: 'Strong local demand',
    description:
      'Web developers build and maintain websites and web applications. Junior roles focus on turning a design into working pages, fixing layout and accessibility issues and connecting forms or content to a backend. A public portfolio matters more than most certificates in this field.',
    qualifications: [
      '12th pass minimum; many junior roles are open to self-taught candidates',
      'A structured course covering HTML, CSS, JavaScript and Git',
      'Two or three deployed projects with readable code',
    ],
    skills: ['HTML and CSS', 'JavaScript', 'Responsive layout', 'Git', 'Debugging'],
    tools: ['VS Code', 'Git and GitHub', 'Figma', 'Browser developer tools'],
    responsibilities: [
      'Convert designs into responsive pages',
      'Maintain existing sites and fix reported bugs',
      'Test on phones, browsers and keyboards',
      'Deploy changes and keep documentation current',
    ],
    growth: [
      'Junior developer → developer (1–2 years)',
      'Full-stack or specialist frontend/backend developer',
      'Tech lead or freelance studio owner',
    ],
    entryRoles: ['Junior Web Developer', 'Frontend Intern', 'WordPress Assistant'],
    relatedCourseIds: ['web-development', 'fullstack-web', 'graphic-design'],
    skillId: 'web-development',
  },
  {
    id: 'graphic-designer',
    title: 'Graphic Designer',
    category: 'Graphic Design',
    salary: '₹16,000–₹30,000 to start',
    demand: 'Steady, portfolio-led',
    description:
      'Graphic designers create the visual material a business needs: posters, packaging, social posts, signage and simple brand systems. Local print shops, marketing teams and studios hire designers who can take a brief, prepare print-ready files and handle client corrections calmly.',
    qualifications: [
      '10th or 12th pass; formal design degrees help but are not always required',
      'A design course or a strong self-built portfolio',
      'Three to five finished pieces showing different briefs',
    ],
    skills: ['Layout', 'Typography', 'Colour', 'Print preparation', 'Client communication'],
    tools: ['Canva', 'Adobe Illustrator or Photoshop', 'Figma', 'InDesign (optional)'],
    responsibilities: [
      'Take a brief and clarify audience and format',
      'Produce options and revise them with feedback',
      'Prepare files with bleed, margins and correct colour',
      'Organise and archive project files',
    ],
    growth: [
      'Junior designer → designer (1–3 years)',
      'Senior designer or studio lead',
      'Freelance practice serving local businesses',
    ],
    entryRoles: ['Graphic Design Intern', 'Print Studio Assistant', 'Social Media Designer'],
    relatedCourseIds: ['graphic-design', 'digital-marketing'],
    skillId: 'graphic-design',
  },
  {
    id: 'electrician',
    title: 'Electrician',
    category: 'Skilled Trades',
    salary: '₹15,000–₹28,000 to start',
    demand: 'Consistent local demand',
    description:
      'Electricians install, test and repair electrical systems in homes, shops and small industrial units. Safety discipline is the core of the job: isolation, correct cable selection, testing and clear documentation. Apprenticeships convert into independent work faster than most trades.',
    qualifications: [
      '10th pass; ITI or a recognised wiring course preferred',
      'Practical assessment and safety certification',
      'Local licensing requirements vary by area',
    ],
    skills: ['Wiring', 'Testing', 'Fault finding', 'Load calculation', 'Safety documentation'],
    tools: ['Multimeter', 'Insulation tester', 'Hand tools', 'Cable crimpers'],
    responsibilities: [
      'Install lighting, socket and distribution circuits',
      'Test and certify completed work',
      'Diagnose faults safely and replace damaged components',
      'Explain the work and safety points to customers',
    ],
    growth: [
      'Apprentice → electrician (2–3 years)',
      'Senior technician or maintenance supervisor',
      'Own contracting business with a small team',
    ],
    entryRoles: ['Electrician Apprentice', 'Maintenance Assistant', 'Wiring Technician'],
    relatedCourseIds: ['electrical-repair', 'plumbing', 'welding'],
    skillId: 'electrical',
  },
  {
    id: 'tailoring-entrepreneur',
    title: 'Tailoring & Boutique Owner',
    category: 'Tailoring and Stitching',
    salary: '₹12,000–₹30,000 (varies with orders)',
    demand: 'Strong self-employment route',
    description:
      'Tailors make and alter garments for individual customers and small production orders. Many build a home studio into a boutique business, combining stitching skill with measurement accuracy, finishing quality and simple order management. Uniform and boutique work provide steadier income than walk-in alterations alone.',
    qualifications: [
      'No formal qualification required',
      'A recognised tailoring course or demonstrated stitching skill',
      'Basic numeracy for measurements and costing',
    ],
    skills: ['Measurements', 'Machine stitching', 'Pattern reading', 'Finishing', 'Costing'],
    tools: ['Domestic or industrial sewing machine', 'Overlock machine', 'Cutting table', 'Steam iron'],
    responsibilities: [
      'Take measurements and advise on fit',
      'Cut and construct garments to the agreed design',
      'Finish, press and inspect before delivery',
      'Manage orders, deposits and delivery dates',
    ],
    growth: [
      'Tailor → senior tailor or unit supervisor',
      'Boutique owner with a small team',
      'Small-batch production for schools, hotels and boutiques',
    ],
    entryRoles: ['Tailor', 'Alterations Assistant', 'Tailoring Unit Supervisor'],
    relatedCourseIds: ['tailoring', 'tailoring-advanced', 'entrepreneurship', 'embroidery'],
    skillId: 'tailoring',
  },
  {
    id: 'organic-farmer',
    title: 'Organic Farm Entrepreneur',
    category: 'Agriculture',
    salary: '₹12,000–₹35,000 (seasonal)',
    demand: 'Growing local market',
    description:
      'Organic growers produce vegetables, fruit or dairy for local households, shops and restaurants. The work combines field skill with planning: soil health, seed choice, pest management, harvest timing and a reliable sales channel. Direct-to-customer sales and collective marketing improve income stability.',
    qualifications: [
      'No formal qualification required',
      'Practical training or a season of supervised farm work',
      'Basic record keeping and costing skills',
    ],
    skills: ['Soil management', 'Crop planning', 'Composting', 'Pest management', 'Record keeping'],
    tools: ['Hand tools', 'Drip irrigation', 'Compost unit', 'Crop diary'],
    responsibilities: [
      'Plan crops around season, water and market demand',
      'Prepare soil, sow, weed and manage pests organically',
      'Harvest, grade and pack produce',
      'Track costs, yield and sales',
    ],
    growth: [
      'Farm worker → plot supervisor',
      'Independent grower with a direct customer base',
      'Collective or small agri-business with value-added products',
    ],
    entryRoles: ['Farm Assistant', 'Organic Farm Supervisor', 'Field Intern'],
    relatedCourseIds: ['organic-farming', 'dairy-farming', 'food-processing', 'entrepreneurship'],
    skillId: 'agriculture',
  },
  {
    id: 'healthcare-assistant',
    title: 'Healthcare Assistant',
    category: 'Healthcare',
    salary: '₹14,000–₹22,000 to start',
    demand: 'Steady local demand',
    description:
      'Healthcare assistants support nurses and patients with daily care: mobility, meals, hygiene and simple observations. The role demands reliability, clear handover and strict infection control. Care homes, small hospitals and home-care agencies are the main local employers.',
    qualifications: [
      '12th pass preferred',
      'A recognised healthcare assistant certificate',
      'Health checks and references for patient-facing work',
    ],
    skills: ['Personal care', 'Safe mobility', 'Infection control', 'Observation', 'Handover'],
    tools: ['PPE', 'Vital signs monitor', 'Patient records', 'Mobility aids'],
    responsibilities: [
      'Assist patients with mobility, meals and personal care',
      'Record simple observations and report changes',
      'Follow infection-control and privacy rules',
      'Hand over clearly at the end of a shift',
    ],
    growth: [
      'Assistant → senior care assistant',
      'Specialist roles in elder care, dialysis or home care',
      'Supervisory or training roles with further study',
    ],
    entryRoles: ['Healthcare Assistant', 'Care Support Worker', 'Clinic Assistant'],
    relatedCourseIds: ['healthcare-assistance', 'communication'],
    skillId: 'spoken-english',
  },
  {
    id: 'digital-marketer',
    title: 'Digital Marketing Executive',
    category: 'Marketing',
    salary: '₹16,000–₹32,000 to start',
    demand: 'Growing with local business',
    description:
      'Digital marketers help small businesses get found and remembered: planning content, making simple visuals, writing clear offers and measuring what actually produces enquiries. Local roles are broad and hands-on, often covering social media, a website and basic reporting.',
    qualifications: [
      '12th pass minimum; graduate preferred for larger employers',
      'A practical digital marketing course',
      'Three sample campaigns or content pieces',
    ],
    skills: ['Content planning', 'Copywriting', 'Canva', 'Analytics', 'Customer research'],
    tools: ['Instagram and Facebook business tools', 'Canva', 'Google Analytics', 'Looker Studio'],
    responsibilities: [
      'Plan and publish a content calendar',
      'Create simple graphics and take phone photos',
      'Reply to enquiries and route leads',
      'Report reach, engagement and enquiries honestly',
    ],
    growth: [
      'Executive → senior executive (2–3 years)',
      'Marketing coordinator or specialist',
      'Freelance consultant for several local businesses',
    ],
    entryRoles: ['Digital Marketing Intern', 'Social Media Assistant', 'Content Executive'],
    relatedCourseIds: ['digital-marketing', 'graphic-design', 'communication', 'entrepreneurship'],
    skillId: 'digital-marketing',
  },
]

export function careerById(id: string): Career | undefined {
  return CAREERS.find((c) => c.id === id)
}