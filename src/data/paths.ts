import type { Lesson, Level } from './courses'
import type { SkillLevel } from './assessment'

export type PathModule = {
  title: string
  level: Level
  summary: string
  lessons: Lesson[]
}

export type SkillPath = {
  id: string
  name: string
  category: string
  blurb: string
  modules: PathModule[]
}

const lesson = (title: string, kind: Lesson['kind'], minutes: number): Lesson => ({
  title,
  kind,
  minutes,
})

function module(
  title: string,
  level: SkillLevel,
  summary: string,
  practice: string,
  kind: Lesson['kind'] = 'Exercise',
): PathModule {
  return {
    title,
    level,
    summary,
    lessons: [lesson(`Read: ${title}`, 'Reading', 20), lesson(practice, kind, 40)],
  }
}

export const SKILL_PATHS: SkillPath[] = [
  {
    id: 'computer-basics',
    name: 'Computer Basics',
    category: 'Computer Basics',
    blurb: 'Go from switching on a computer to using email, files and office tools with confidence.',
    modules: [
      module('Parts of a computer and typing', 'Beginner', 'The desktop, keyboard, mouse and safe startup and shutdown.', 'Practice: type a short paragraph and save it'),
      module('Files, folders and saving work', 'Beginner', 'A folder structure you can actually find things in.', 'Practice: organise ten files into a clear folder tree'),
      module('Email and online forms', 'Intermediate', 'Sending, replying, attaching files and filling a form correctly.', 'Practice: send an email with an attachment'),
      module('Safe browsing and passwords', 'Intermediate', 'Spotting scams, strong passwords and protecting your accounts.', 'Practice: secure three accounts with a password manager'),
      module('Office tools: documents and sheets', 'Advanced', 'A short CV in a word processor and a simple budget sheet.', 'Project: a one-page CV and a monthly budget'),
      module('Video calls and digital services', 'Advanced', 'Joining calls, sharing a screen and using government or bank services online.', 'Practice: join a video call and share a document'),
      module('Practical: a CV and online application', 'Advanced', 'Bring it together in one real-world task.', 'Project: complete an online job application end to end', 'Project'),
    ],
  },
  {
    id: 'tailoring',
    name: 'Tailoring & Stitching',
    category: 'Tailoring and Stitching',
    blurb: 'Measure, cut, stitch and finish garments, then cost and quote a small order.',
    modules: [
      module('Machine parts and safe operation', 'Beginner', 'Threading, tension, needles and everyday maintenance.', 'Practice: sew five straight and curved stitch lines'),
      module('Measurements and pattern blocks', 'Beginner', 'Taking accurate measurements and reading a basic block.', 'Practice: measure a partner and draft a block'),
      module('Cutting, seams and construction', 'Intermediate', 'Fabric layout, darts, seams and assembling a simple garment.', 'Practice: construct a basic top from your block'),
      module('Fitting, zips and finishing', 'Intermediate', 'Alterations, zip insertion and a clean hem.', 'Practice: insert a zip and fit a garment'),
      module('Boutique finishing and delicate fabrics', 'Advanced', 'Lining, pressing, invisible finishes and fabric care.', 'Project: finish a lined garment to saleable standard'),
      module('Costing and small-batch orders', 'Advanced', 'Fabric yield, labour, overheads and quoting confidently.', 'Exercise: cost and quote a ten-piece order'),
      module('Portfolio: three finished garments', 'Advanced', 'A small collection and photographs for customers.', 'Project: complete three garments and a photo set', 'Project'),
    ],
  },
  {
    id: 'agriculture',
    name: 'Organic Farming',
    category: 'Agriculture and Organic Farming',
    blurb: 'Learn soil, seed, crop and pest practice on a real seasonal plot.',
    modules: [
      module('Soil basics and testing', 'Beginner', 'Soil types, structure, pH and what a soil test tells you.', 'Practice: test and record a plot’s soil'),
      module('Seed selection and nursery practice', 'Beginner', 'Choosing local varieties and raising healthy seedlings.', 'Practice: prepare a nursery tray and transplant'),
      module('Crop planning and rotation', 'Intermediate', 'Season planning, spacing, intercropping and rotation.', 'Exercise: plan a three-crop rotation for one plot'),
      module('Composting and organic inputs', 'Intermediate', 'Compost, mulch, vermicompost and safe organic sprays.', 'Practice: build and monitor a compost heap'),
      module('Pest and disease management', 'Advanced', 'Prevention, observation and low-risk organic treatment.', 'Exercise: diagnose three common crop problems'),
      module('Irrigation and season planning', 'Advanced', 'Water budgeting, mulching and planning around rainfall.', 'Project: a season irrigation and planting plan'),
      module('Field project: a season crop', 'Advanced', 'Tend a plot from sowing to harvest and keep records.', 'Project: a crop diary with inputs, costs and yield', 'Project'),
    ],
  },
  {
    id: 'electrical',
    name: 'Electrical Repair',
    category: 'Electrical Repair',
    blurb: 'Safety-first wiring, testing and fault finding for domestic and light commercial work.',
    modules: [
      module('Safety, isolation and PPE', 'Beginner', 'Isolation, lock-off, proving dead and personal protective equipment.', 'Practice: isolate and prove a training circuit dead'),
      module('Tools, cable and components', 'Beginner', 'Cable types, ratings, switches, sockets and safe tool use.', 'Exercise: select cable and protection for three loads'),
      module('Circuits and distribution boards', 'Intermediate', 'Lighting, socket circuits, boards and earthing.', 'Practice: wire a lighting and socket circuit'),
      module('Earthing, testing and fault finding', 'Intermediate', 'Continuity, insulation resistance and a logical fault routine.', 'Practice: find three faults on a training board'),
      module('Load calculation and installation standards', 'Advanced', 'Load assessment, diversity and compliance with local standards.', 'Exercise: calculate and document a domestic installation'),
      module('Documentation and customer handover', 'Advanced', 'Certificates, labelling and explaining the work to a customer.', 'Exercise: complete an installation certificate pack'),
      module('Assessed installation project', 'Advanced', 'A full supervised practical signed off by an assessor.', 'Project: install, test and hand over a small installation', 'Project'),
    ],
  },
  {
    id: 'graphic-design',
    name: 'Graphic Design',
    category: 'Graphic Design',
    blurb: 'Design principles through to posters, packaging and a real portfolio.',
    modules: [
      module('Design principles', 'Beginner', 'Contrast, alignment, repetition, proximity and hierarchy.', 'Practice: redesign a cluttered poster'),
      module('Colour and typography', 'Beginner', 'Colour relationships, contrast and choosing readable type.', 'Exercise: build a three-colour type system'),
      module('Layout for print and screen', 'Intermediate', 'Grids, margins, bleed and designing for a phone screen.', 'Practice: lay out an A4 flyer and a social post'),
      module('Canva tools and reusable templates', 'Intermediate', 'Canva tools, brand kits and templates that stay consistent.', 'Practice: build a reusable brand template'),
      module('Brand identity and visual systems', 'Advanced', 'Logo thinking, tone, and a small visual system.', 'Project: create an identity for a local business'),
      module('Poster and packaging production', 'Advanced', 'Preparing files for print, proofing and press checks.', 'Project: a print-ready poster and label set'),
      module('Portfolio project', 'Advanced', 'Case studies that explain the brief, decisions and result.', 'Project: a six-piece portfolio with case notes', 'Project'),
    ],
  },
  {
    id: 'web-development',
    name: 'Web Development',
    category: 'Web Development',
    blurb: 'HTML, CSS, JavaScript, responsive design and a deployed portfolio project.',
    modules: [
      module('HTML structure and content', 'Beginner', 'Semantic elements, forms, images and accessible markup.', 'Practice: mark up a real business page'),
      module('CSS styling and layout', 'Beginner', 'Selectors, the box model, flexbox and grid.', 'Practice: build a responsive card grid'),
      module('JavaScript and the DOM', 'Intermediate', 'Variables, functions, events and changing the page.', 'Practice: build an interactive course filter'),
      module('Responsive design and accessibility', 'Intermediate', 'Mobile-first layout, contrast, focus and keyboard testing.', 'Exercise: make a page usable at 360px and by keyboard'),
      module('Git, APIs and deployment', 'Advanced', 'Version control, fetching data and shipping to a live URL.', 'Project: deploy a site that reads from an API'),
      module('Component thinking and performance', 'Advanced', 'Reusable components, image weight and loading speed.', 'Exercise: audit and improve a page’s performance'),
      module('Portfolio project', 'Advanced', 'One substantial project, documented and presented.', 'Project: a deployed portfolio with a case study', 'Project'),
    ],
  },
  {
    id: 'data-analytics',
    name: 'Data Analytics',
    category: 'Data Analytics',
    blurb: 'Clean data, write formulas, build dashboards and present a clear finding.',
    modules: [
      module('Spreadsheet fluency', 'Beginner', 'Navigation, references, data types and clean tables.', 'Practice: clean a messy sales export'),
      module('Formulas and clean data', 'Beginner', 'IF, lookups, SUMIFS and checking for duplicates.', 'Practice: build a summary from a raw table'),
      module('Pivot tables and dashboards', 'Intermediate', 'Grouping, calculated fields and a readable dashboard.', 'Practice: build a one-page sales dashboard'),
      module('Charts and storytelling', 'Intermediate', 'Choosing charts and writing the finding in one sentence.', 'Exercise: present three charts to a non-technical reader'),
      module('SQL queries and joins', 'Advanced', 'SELECT, WHERE, GROUP BY and joining two tables.', 'Practice: answer five questions with SQL'),
      module('Analysis quality and checks', 'Advanced', 'Duplicates, missing data, date ranges and sanity checks.', 'Exercise: audit an analysis and document the checks'),
      module('Capstone: local sales analysis', 'Advanced', 'A complete analysis from question to recommendation.', 'Project: analyse a local shop’s sales and present it', 'Project'),
    ],
  },
  {
    id: 'spoken-english',
    name: 'Spoken English',
    category: 'Spoken English',
    blurb: 'Speak clearly in interviews, calls and team conversations with weekly practice.',
    modules: [
      module('Everyday fluency', 'Beginner', 'Speaking without translating, rhythm and useful phrases.', 'Practice: record a two-minute introduction'),
      module('Introducing yourself', 'Beginner', 'A clear personal and work introduction.', 'Practice: introduce yourself to a partner'),
      module('Interview language', 'Intermediate', 'Situation–action–result stories and follow-up questions.', 'Practice: answer three common interview questions'),
      module('Phone and counter scripts', 'Intermediate', 'Clarity, spelling details and closing politely.', 'Practice: handle a customer phone call'),
      module('Team communication and disagreement', 'Advanced', 'Updates, asking for help and disagreeing professionally.', 'Exercise: role-play a difficult team conversation'),
      module('Pronunciation and clarity', 'Advanced', 'Word stress, individual sounds and speaking pace.', 'Practice: record and review a pronunciation drill'),
      module('Mock interview panel', 'Advanced', 'A full interview with written feedback.', 'Project: complete a 20-minute mock interview', 'Project'),
    ],
  },
]

export function pathById(id: string): SkillPath | undefined {
  return SKILL_PATHS.find((path) => path.id === id)
}

export function pathFor(skillId: string, level: Level): PathModule[] {
  const path = pathById(skillId)
  if (!path) return []
  if (level === 'Beginner') return path.modules
  if (level === 'Intermediate') return path.modules.filter((m) => m.level !== 'Beginner')
  return path.modules.filter((m) => m.level === 'Advanced')
}