/**
 * Entrepreneurship and self-employment reference data.
 *
 * Each entry points to the official Government of India portal that publishes
 * the scheme. CONNECT stores the reference and summary only; it never claims an
 * approval, an amount or a deadline that the official page does not state.
 * Verify every detail on the linked official page before applying.
 */
export type EntrepreneurshipResource = {
  id: string
  title: string
  category: string
  summary: string
  eligibility: string
  reference: string
  kind: 'scheme' | 'resource'
}

export const ENTREPRENEURSHIP_RESOURCES: EntrepreneurshipResource[] = [
  {
    id: 'udyam-registration',
    title: 'Udyam Registration for micro, small and medium enterprises',
    category: 'Business registration',
    summary:
      'The official MSME registration portal. A Udyam certificate is commonly requested when a small business applies for bank credit or scheme benefits.',
    eligibility: 'Any person starting or running a micro, small or medium enterprise in India.',
    reference: 'https://udyamregistration.gov.in/',
    kind: 'scheme',
  },
  {
    id: 'pm-mudra-yojana',
    title: 'Pradhan Mantri MUDRA Yojana (PMMY)',
    category: 'Finance',
    summary:
      'Loans for non-farm micro and small enterprises, offered by banks and financial institutions under the Shishu, Kishore and Tarun categories.',
    eligibility: 'Non-farm micro or small business owners and persons starting one.',
    reference: 'https://www.mudra.org.in/',
    kind: 'scheme',
  },
  {
    id: 'pmegp',
    title: 'Prime Minister’s Employment Generation Programme (PMEGP)',
    category: 'Finance',
    summary:
      'Credit-linked subsidy programme for setting up new micro enterprises in manufacturing and service sectors, implemented through KVIC and state boards.',
    eligibility:
      'Individuals above 18 years; higher subsidy for special categories. See the official portal for current terms.',
    reference: 'https://www.kviconline.gov.in/pmegpeportal/',
    kind: 'scheme',
  },
  {
    id: 'stand-up-india',
    title: 'Stand-Up India',
    category: 'Finance',
    summary:
      'Bank loans for greenfield enterprises promoted by scheduled caste, scheduled tribe and women entrepreneurs.',
    eligibility: 'SC/ST and women entrepreneurs setting up a greenfield enterprise.',
    reference: 'https://www.standupmitra.in/',
    kind: 'scheme',
  },
  {
    id: 'startup-india',
    title: 'Startup India',
    category: 'Business support',
    summary:
      'Recognition, regulatory support and programme information for startups, including tax and compliance guidance.',
    eligibility: 'Entities that meet the Startup India recognition criteria.',
    reference: 'https://www.startupindia.gov.in/',
    kind: 'scheme',
  },
  {
    id: 'skill-india-digital',
    title: 'Skill India Digital Hub',
    category: 'Training',
    summary:
      'Official skill, course and certification platform of the Ministry of Skill Development and Entrepreneurship.',
    eligibility: 'Open to all learners.',
    reference: 'https://www.skillindiadigital.gov.in/',
    kind: 'resource',
  },
  {
    id: 'ncs',
    title: 'National Career Service',
    category: 'Employment',
    summary:
      'Government job and career service with vacancy listings, career counselling and job fairs.',
    eligibility: 'Open to all job seekers.',
    reference: 'https://www.ncs.gov.in/',
    kind: 'resource',
  },
  {
    id: 'msme-udyam-assistance',
    title: 'MSME business support and district offices',
    category: 'Business support',
    summary:
      'Official MSME portal with district-level offices, cluster information and support programmes for small enterprises.',
    eligibility: 'Micro, small and medium enterprises.',
    reference: 'https://www.msme.gov.in/',
    kind: 'resource',
  },
  {
    id: 'ondc-seller',
    title: 'Digital commerce for local sellers (ONDC)',
    category: 'Digital selling',
    summary:
      'Open network for digital commerce. Local sellers can join through a participating seller app; the official site lists the network and its participants.',
    eligibility: 'Local businesses and sellers able to sell online.',
    reference: 'https://ondc.org/',
    kind: 'resource',
  },
  {
    id: 'gem-seller',
    title: 'Government e-Marketplace seller registration',
    category: 'Digital selling',
    summary:
      'Official public procurement portal where registered sellers can offer goods and services to government buyers.',
    eligibility: 'Businesses that meet the GeM seller registration requirements.',
    reference: 'https://gem.gov.in/',
    kind: 'resource',
  },
]

export const ENTREPRENEURSHIP_CATEGORIES = Array.from(
  new Set(ENTREPRENEURSHIP_RESOURCES.map((item) => item.category)),
)
