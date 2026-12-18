# CONNECT — Local Skill Development & Employment Information Portal

[![Live Application](https://img.shields.io/badge/Live%20Application-GitHub%20Pages-1E5A55?style=for-the-badge)](https://bindhubvijaya2007-collab.github.io/CONNECT/)
[![React](https://img.shields.io/badge/React-18-1E5A55?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-55765C?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5-7D93AC?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Express](https://img.shields.io/badge/Express-5-55765C?style=flat-square&logo=express&logoColor=white)](https://expressjs.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-E8DCC8?style=flat-square)](#license)

> **Connect to Skills. Connect to Opportunities.**
> One account, two portals, and local recommendations that start from where you live.

---

## Live application

| What | URL | Notes |
| --- | --- | --- |
| Static preview (UI only) | <https://bindhubvijaya2007-collab.github.io/CONNECT/> | GitHub Pages build. The API is not reachable there, so the app uses its browser demo database and shows a **Demo mode** badge. |
| Full-stack app | `[Add your API deployment URL here]` | Needs the Node/Bun API and a database. See [Deployment](#deployment). |

A first visit to the Pages build loads the whole interface and demo dataset. Accounts, enrolments, assessments and applications are then stored in that browser only.

---

## Contents

1. [Problem statement](#problem-statement)
2. [Proposed solution](#proposed-solution)
3. [The four objectives](#the-four-objectives)
4. [Features](#features)
5. [Local skill mapping](#local-skill-mapping)
6. [Indian location system](#indian-location-system)
7. [Multilingual support](#multilingual-support)
8. [Skill assessment logic](#skill-assessment-logic)
9. [Personalised learning pathway logic](#personalised-learning-pathway-logic)
10. [Skill-to-opportunity matching](#skill-to-opportunity-matching)
11. [Technology stack](#technology-stack)
12. [Architecture](#architecture)
13. [Database structure](#database-structure)
14. [Folder structure](#folder-structure)
15. [Dataset sources and attribution](#dataset-sources-and-attribution)
16. [Installation](#installation)
17. [Environment variables](#environment-variables)
18. [Running the application](#running-the-application)
19. [Database setup](#database-setup)
20. [API documentation](#api-documentation)
21. [Testing](#testing)
22. [Evaluation report](#evaluation-report)
23. [Screenshots](#screenshots)
24. [Deployment](#deployment)
25. [Progressive Web App](#progressive-web-app)
26. [Limitations and demo-data disclaimer](#limitations-and-demo-data-disclaimer)
27. [Future enhancements](#future-enhancements)
28. [Team and credits](#team-and-credits)
29. [License](#license)

---

## Problem statement

In many districts, skill development and employment information is scattered across notice boards, WhatsApp forwards, coaching-centre pamphlets and unrelated government pages. A learner who wants work faces five practical problems:

1. **Fragmented discovery** — courses, training centres, jobs and internships live in different places.
2. **No local relevance** — online lists rarely say whether training exists in the learner's own district or town.
3. **No starting point** — learners cannot tell whether to begin at beginner, intermediate or advanced level.
4. **No clear pathway** — little guidance on which course leads to which job, or what to learn next.
5. **Weak follow-through** — progress, saved items and applications are not tracked in one place.

## Proposed solution

CONNECT is a **location-aware, two-portal learning and employment companion** with a real server and database:

- One account stores the learner's **state, district, city/town and village/locality**.
- The **Skill Development Portal** filters and ranks courses by that location, then uses a short assessment to place the learner at a level and build a learning path.
- The **Employment Information Portal** surfaces local jobs and internships and shows the skills and courses that close each gap.
- Recommended courses, saved items, lesson progress and applications are persisted in the database, not in the browser.

## The four objectives

| # | Objective | What is delivered |
| --- | --- | --- |
| 1 | **Course discovery** | Searchable catalogue of 104 demo courses: 88 in-person or hybrid courses spread across all 36 states and union territories and 52 districts, plus 16 online courses. Category, state, district, city, provider, fee, duration, level, mode, eligibility and certificate filters, detail pages, quick-view modals and local-first ranking. |
| 2 | **Skill development** | Nine assessments scored on the server, three-band level classification, generated learning paths, lesson checklists, progress tracking and completion certificates. |
| 3 | **Local skill promotion and community skill mapping** | 36 states/UTs and 783 districts in the database, vocational and traditional categories, learning paths for local trades, and district → state fallback for recommendations. |
| 4 | **Employment, entrepreneurship and opportunity connection** | 191 demo opportunities (142 jobs and 49 internships), including 56 sample listings from the public LinkedIn India dataset, 14 from the Indeed India sample dataset, 40 from the Naukri.com sample dataset, 24 from the TimesJobs sample dataset and 30 from the Internshala sample dataset, across 21 states plus remote roles. Career explorer, skill-match scoring, application tracking and a curated list of official entrepreneurship scheme links. |

## Features

### Landing page and navigation

- Minimal landing page with exactly two portal cards: **Skill Development** and **Employment Information**.
- App shell with a desktop sidebar, an icon rail on tablet and a fixed bottom navigation bar on mobile.
- Portal switcher, notifications generated from real activity, profile menu, route transitions and skeleton loading.
- Shared registration and login for both portals.

### Registration, login and profile

- Registration fields: full name, email, phone, password, confirm password, country (India only), state, district, city/town, village/locality, education, skills, interests and preferred language.
- **Server-side validation** for every field, including state → district → city consistency checks against the database.
- Passwords hashed with **argon2id** (`Bun.password`); never stored or returned in plain text.
- Opaque session tokens in an **HttpOnly, SameSite=Lax** cookie, 7-day expiry, stored hashed in the `sessions` table; logout deletes the row.
- Rate limiting on login, registration and password-reset requests.
- Role-based access: `learner` and `admin`; all admin routes require the admin role.
- Forgot-password flow is **integration-ready**: tokens and expiry are stored, but email delivery needs an SMTP provider.
- Profile editing for name, phone, location, education, skills, interests and language.

### Skill Development Portal

- Dashboard with greeting, location context, search, four stat cards, categories, continue-learning list, recommendations, local skills, recently viewed and assessment summary.
- **Explore Courses** (`#/courses`) with one search bar for course name, category, skill or Indian district, category chips, advanced filters (state, district, city, provider, fee, duration, level, eligibility, mode, certificate) and six sort orders. The old `#/search` route redirects to Explore Courses and keeps the query.
- The top search bar suggests courses and sends the query to Explore Courses.
- Course quick-view modal with syllabus, source note, save action and a two-step enrolment confirmation that waits for the database write.
- Course detail with outcomes, syllabus modules, lessons, provider, fee, eligibility and enrolment.
- Nine skill assessments in a dialog: one question at a time, Previous/Next, progress, submit, score, level, strengths, improvement areas and answer review.
- Personalised learning pathways generated from the assessment level, and a learning-path dialog that previews modules, picks a level and saves the pathway.
- Starting an assessment pathway saves both the result and the enrolment to the backend.
- **My Learning**: lesson checklists, per-module progress, next lesson, completion percentage and a demo certificate.
- Saved courses and recently viewed courses.

### Employment Information Portal

- Dashboard with local opportunities, recommendations, saved jobs, applications and in-demand local skills.
- Jobs and internships catalogue with kind, category, district, qualification, experience, employment type, work mode and salary filters.
- Job detail with responsibilities, required skills, salary, deadline, application form and skill match.
- Sample listings imported from public job-board datasets (LinkedIn, Indeed, Naukri.com, TimesJobs, Internshala) show a Source row and, when the source has one, a link to the original posting.
- Job quick-view modal with a profile review, note, demo confirmation and database-backed application.
- Career explorer with demand, salary range, qualifications, tools, growth path, entry roles and related courses.
- Application tracker with the statuses **Submitted → Under Review → Shortlisted → Selected / Rejected**.
- Entrepreneurship section with official scheme references.

### Admin console

- Statistics: users, learners, courses, local courses, enrolments, active learners, completed paths, local paths, jobs, internships, applications, assessments taken and location counts.
- Add and edit courses and jobs in dialogs that save to the backend; hide or restore items.
- User list with role changes.
- Application list with status changes.
- Assessment results list.
- Dataset management tab with CSV/JSON import for courses, skills, jobs, internships, learning resources and entrepreneurship; field validation, real-district checks, duplicate detection, import errors, source names and import history.
- Automated API-check records are deleted at server start and by the test script, so they never appear in a learner-facing catalogue.
- Translation editing and JSON export.

### Local skill directory and entrepreneurship

- Dedicated **Local skill directory** (`#/local-skills`) with 48 trades: description, local importance, materials, tools, learning duration, level, the states where the trade is common, and live counts of related courses and jobs.
- Filters by state, district, category and search text; the state filter keeps all-India trades and hides trades that are not common there.
- India-located courses are seeded at server start into real districts. In-person and hybrid courses cover all 36 states and union territories (52 districts), so the state, district and city filters return local results. Older databases get the new locations filled in on start without resetting learner data.
- Counts run district first, then state, then online.
- Dedicated **Entrepreneurship** page (`#/entrepreneurship`) with official scheme and resource links, business-course links and six practical steps.
- No invented scheme amounts, deadlines or approvals.

### Multilingual interface

- Eight languages: English, Hindi, Kannada, Telugu, Tamil, Malayalam, Marathi and Bengali.
- Selector in the navigation and in profile settings.
- Choice stored in the browser and in the user's profile, so it survives refresh and sign-in.
- English fallback when a string is missing.
- Translation rows are also stored in the `translations` table and editable from the admin API.

## Local skill mapping

- The **Local Skills Near You** panel and the employment **in-demand skills** list compare the learner's district, city and state with each course or job.
- `localRelevance`-style scoring: same district **+3**, same city/locality **+2**, same state **+1**, online mode **+0.5**.
- If no district-level course matches, state-level and online courses stay visible, so the learner is never shown an empty page.
- Vocational and traditional categories have their own group: tailoring, embroidery, handicrafts, agriculture and organic farming, dairy, food processing, cooking and bakery, electrical repair, plumbing, welding, carpentry, mobile repair, beauty and wellness, pottery, and traditional crafts.
- Vocational learning paths exist for tailoring, agriculture, electrical work, graphic design, computer basics, web development, data analytics and spoken English.
- Course and job detail pages connect learning to work through related courses, related skills and "develop these skills" links.

## Indian location system

- **36 entries**: 28 states and 8 union territories, sorted and stored in the `states` table.
- **783 districts** in the `districts` table, each linked to its state by a foreign key.
- Cities and towns per district in the `cities` table (2 000+ rows), with unique constraints that prevent duplicates.
- Cascading picker: India → State → District → City/Town → manual Village/Locality.
- Searchable state and district comboboxes; manual locality entry always available.
- The same picker is used in registration and profile editing.
- The server validates the combination (`/api/auth/register`, `PATCH /api/auth/me`) and rejects a district that does not belong to the chosen state.
- No foreign countries appear anywhere; `country` is fixed to India.

## Multilingual support

- Catalogues live in `src/i18n/translations.ts`, the single source for the app and the database seed.
- Covered today: navigation, page titles, landing page, portal cards, language labels and common actions.
- Language choice is persisted with `PATCH /api/auth/me/language` and in `localStorage` (`connect.language`).
- `document.documentElement.lang` is updated for assistive technology.
- **Not covered yet:** long body copy, form labels inside every page and course descriptions. Those remain English and fall back cleanly. Official names, institutions and scheme titles are intentionally never translated.

## Skill assessment logic

1. The learner picks a skill (nine are available).
2. The API returns the questions **without** the correct answers (`GET /api/assessments/:id`).
3. The learner answers one question at a time with Previous/Next and a progress indicator.
4. `POST /api/assessments/:id/submit` re-scores on the server from the stored answer key. The browser cannot submit a score.
5. Percentage = `round(correct / total × 100)`.
6. Classification:

| Percentage | Level |
| --- | --- |
| 0–40% | **Beginner** |
| 41–75% | **Intermediate** |
| 76–100% | **Advanced** |

7. Every skill area with at least 67% correct answers becomes a **strength**; the rest become **improvement areas**.
8. The result is stored in `assessment_results` and shown on the dashboard, the result page and the profile.
9. Retake is allowed; the ten most recent results are kept.

## Personalised learning pathway logic

- Each path in `learning_paths` + `path_modules` + `path_lessons` is tagged Beginner, Intermediate or Advanced.
- `pathFor(skillId, level)` selects modules: **Beginner** → all modules, **Intermediate** → everything except Beginner, **Advanced** → Advanced only.
- Starting a path creates an enrolment with that level; starting it again at a new level replaces the level and resets nothing else.
- Each lesson completed is a `lesson_progress` row (`module_index`, `lesson_index`).
- Progress = completed lessons ÷ total lessons in the selected modules; the next unfinished lesson powers the **Continue** button.
- When every lesson is complete the UI offers a demo completion certificate.

Example paths: Tailoring (machine safety → measurements → seams → fitting → finishing → costing → portfolio), Agriculture (soil → seeds → crop planning → compost → pests → irrigation → field project), Electrical (safety → components → circuits → testing → standards → handover → assessed project), Graphic Design, Computer Basics, Web Development, Data Analytics and Spoken English.

## Skill-to-opportunity matching

`GET /api/matching/:jobId` and the job detail page compare the learner's profile skills and interests with the skills a role asks for:

- **Matched skills** — required skills the learner already lists (case-insensitive, partial match allowed).
- **Missing skills** — the rest.
- **Match percentage** — `round(matched ÷ required × 100)`.
- **Recommended courses** — catalogue courses that teach a missing skill, ranked by overlap.
- **Suggested path** — the learning path linked to the role.

The percentage is always labelled **indicative**, not a hiring prediction.

Example: Data Analyst requires Excel, SQL, Python and Data Visualization. A learner with Excel and Python sees Excel and Python as matched, SQL and Data Visualization as missing, 50% match, and SQL and Data Visualization courses.

## Technology stack

| Layer | Technology |
| --- | --- |
| UI | **React 18.3** function components and hooks |
| Language | **TypeScript 5.6**, strict, `tsc --noEmit` in the build |
| Build | **Vite 5.4** with `@vitejs/plugin-react` |
| Styling | Plain CSS with custom properties; no UI framework |
| Routing | Lightweight hash router (`src/lib/router.ts`) |
| API | **Express 5** on **Bun 1.4** (`server/`) |
| Database | **SQLite** through `bun:sqlite` for the running app; **PostgreSQL 14+** DDL included in `server/db/schema.postgres.sql` |
| Persistence layer | Hand-written SQL with foreign keys, unique constraints and indexes (no ORM) |
| Authentication | `Bun.password` (argon2id) + opaque session tokens in HttpOnly cookies |
| Icons | Hand-built inline SVG set |
| Fonts | Fraunces (display) and Inter (body) via Google Fonts; Noto fallbacks for Indian scripts |
| Package manager | Bun (`bun.lock` committed); npm also works |

**Why SQLite locally:** the project must run on a student laptop with no database service. The schema is written once and provided in both dialects. The SQL layer is isolated in `server/db.ts`, so a PostgreSQL deployment swaps that file and keeps every route unchanged.

## Architecture

```text
Browser (React SPA, hash routing)
   │  fetch /api/... , credentials: include, HttpOnly cookie
   ▼
Express API (server/index.ts)
   ├── routes/auth.ts        register, login, logout, me, language, reset
   ├── routes/catalog.ts     bootstrap, locations, courses, careers, translations
   ├── routes/learning.ts    assessments, paths, enrolment, progress, saved
   ├── routes/employment.ts  jobs, applications, matching, entrepreneurship
   └── routes/admin.ts       statistics, CRUD, imports, translations, export
   │
   ▼
SQLite (server/data/connect.db)  ← same tables as schema.postgres.sql
```

- `GET /api/bootstrap` returns the session user, that user's learner record and both catalogues in one request. Every mutation returns the updated learner record, so the UI never guesses.
- In production the API also serves the built `dist/` under `/CONNECT/`, so cookies and API calls stay same-origin.
- Vite dev proxies `/api` to `http://127.0.0.1:8787` (see `vite.config.ts`).
- If the API is unreachable (for example the GitHub Pages build), the app switches to the labelled browser demo database and shows a **Demo mode** badge. The interface stays usable; no fake success is shown for server actions.

## Database structure

SQLite DDL: `server/db/schema.sql`. PostgreSQL DDL: `server/db/schema.postgres.sql`. Seed: `server/seed.ts`.

| Table | Purpose | Key relationships |
| --- | --- | --- |
| `roles` | learner, admin | ← `users.role_id` |
| `languages`, `translations` | UI catalogue per language | `translations.language → languages.code` |
| `states`, `districts`, `cities` | Indian location dataset | district → state, city → district |
| `categories`, `providers` | catalogue reference data | used by courses |
| `users` | account, location, education, language, role | `role_id`; email unique |
| `user_skills`, `user_interests` | profile lists | cascade on user delete |
| `courses` | filterable columns + full `payload` JSON | indexed on state/district, category, fee |
| `learning_paths`, `path_modules`, `path_lessons` | learning pathways | module → path, lesson → module |
| `enrollments` | course or path enrolment per user | unique (user, type, ref) |
| `lesson_progress` | completed lessons | PK (enrolment, module, lesson) |
| `saved_courses`, `viewed_courses`, `saved_opportunities` | shortlists and history | cascade on user delete |
| `assessments`, `assessment_questions` | question bank with answer key | question → assessment |
| `assessment_results` | scores, level, strengths, improvements | indexed on (user, taken_at) |
| `jobs` | filterable columns + full `payload` JSON | indexed on state/district, category, kind |
| `organizations` | employers | names unique |
| `applications` | status, note, date | unique (user, opportunity) |
| `careers` | career explorer payload | — |
| `local_skills` | local skill directory: description, importance, materials, tools, duration, level, and the `states` where the trade is common | indexed on category; seeded with 48 trades on every start |
| `learning_resources` | tutorials, documentation, practice, video courses, government training and certification links with source and update date | indexed on category and topic; 47 seeded resources |
| `dataset_imports` | import history: dataset, format, source, totals, duplicates and errors | indexed on created_at |
| `entrepreneurship_resources` | official scheme references | — |
| `sessions` | hashed session tokens with expiry | session → user |
| `password_resets` | hashed reset tokens with expiry and used flag | reset → user |

Indexes exist on every foreign key used for filtering. Every write is validated on the server.

## Folder structure

```text
connect/
├── index.html
├── package.json, bun.lock, tsconfig.json
├── vite.config.ts                  # base path, /api proxy, service-worker plugin
├── .env.example, .gitignore
├── .github/workflows/deploy.yml    # static preview to GitHub Pages
├── pwa/service-worker.js           # template, precache list injected at build
├── public/                         # manifest, icons, splash images, _headers
├── scripts/
│   ├── dev.ts                      # runs API + Vite together
│   ├── api-test.ts                 # 44 end-to-end API checks
│   ├── import-job-datasets.ts      # rebuilds the LinkedIn/Indeed sample opportunity files
│   ├── import-portal-datasets.ts   # rebuilds the Naukri/TimesJobs/Internshala sample opportunity files
│   ├── generate-icons.py
│   └── evaluation/
│       ├── export_catalog.ts       # snapshots courses and locations for evaluation
│       ├── run_evaluation.py       # generates 500 + 500 records, trains, evaluates, exports
│       ├── build_report.py         # builds the PDF report with ReportLab
│       ├── catalog_snapshot.json   # exported catalogue and location snapshot
│       └── requirements.txt
├── docs/
│   └── evaluation/                 # PDF report, datasets, test results and metrics JSON
├── server/
│   ├── index.ts                    # Express app, static build, error handler
│   ├── db.ts                       # SQLite connection and query helpers
│   ├── auth.ts                     # hashing, sessions, guards, rate limit
│   ├── http.ts                     # validation helpers, errors
│   ├── serialize.ts                # API shapes, learner record, skill match
│   ├── seed.ts                     # idempotent seed from src/data
│   ├── resources.ts                # entrepreneurship references
│   ├── routes/                     # auth, catalog, learning, employment, admin
│   ├── db/schema.sql
│   └── db/schema.postgres.sql
└── src/
    ├── main.tsx, App.tsx, styles.css, *.css
    ├── components/                 # AppShell, cards, picker, install UI, language select
    ├── data/                       # courses, jobs, assessments, paths, careers, locations
    ├── i18n/translations.ts        # 8 languages, shared with the seed
    ├── lib/
    │   ├── api.ts                  # fetch client and /api/health probe
    │   ├── appTypes.ts             # shared types, context, progress helpers
    │   ├── store.tsx               # chooses server or browser data layer
    │   ├── remote.tsx              # API-backed provider
    │   ├── localStore.tsx          # browser demo provider
    │   ├── i18n.tsx, pwa.ts, router.ts, storage.ts, learning.ts, uid.ts
    └── pages/                      # landing, auth, dashboards, catalogue, jobs, admin
```

## Dataset sources and attribution

| Data | Source | Status |
| --- | --- | --- |
| States, union territories, districts, cities | Census of India (<https://censusindia.gov.in/>) and the Open Government Data Platform (<https://www.data.gov.in/>) structure | Curated in `src/data/locations.ts`; every state/UT and district is real. City lists are a starter set, not a full Census town list. |
| Skill categories and course outlines | NSDC (<https://nsdcindia.org/>), Directorate General of Training (<https://dgt.gov.in/>), Skill India Digital (<https://www.skillindiadigital.gov.in/>) sector names | Used as terminology and curriculum structure. |
| Courses, providers, jobs, employers, learners | **Labelled demonstration data written for this project** | Not real listings, not verified providers. |
| LinkedIn sample opportunities (56 listings) | LinkedIn Jobs Dataset for India (Kaggle, `michellemiranda/linkedin-jobs-dataset-for-india`), a public sample of LinkedIn job postings | Titles, employers, cities, dates and descriptions come from the dataset. Cities are matched to real districts in `locations.ts`; salary is "Not disclosed" because the source has no pay field. Sample listings, not live vacancies; no apply URL existed in the source. |
| Indeed sample opportunities (14 listings) | Indeed India job listing samples (Kaggle, `promptcloud/indeed-india-job-listing-dataset` and `promptcloud/indeed-job-listing-india`) | Titles, employers, cities, dates and descriptions come from the samples; original posting links where provided. Sample listings, not live vacancies. |
| Naukri.com sample opportunities (40 listings) | Naukri.com tech job postings sample (Kaggle, `shree0910/india-tech-job-market-2026-23k-records`, CC BY-SA 4.0) | Titles, employers, cities, skills, descriptions, work mode, salary in LPA where disclosed, and original Naukri posting links come from the dataset. Cities are matched to real districts; sample listings, not live vacancies. |
| TimesJobs sample opportunities (24 listings) | TimesJobs jobs sample (Kaggle, `bishop36/jobs-data`, Apache 2.0) | Titles, employers, cities, skills and descriptions come from the dataset. Cities are matched to real districts; salary is "Not disclosed" because the source has no pay field. Sample listings, not live vacancies. |
| Internshala sample opportunities (30 listings) | Internshala internships sample (Kaggle, `ghosh153/internshala-internship-dataset`, CC0) | Role, employer, city, duration, stipend and the 2020 posting and apply dates come from the dataset. Work-from-home records are shown as remote; sample listings, not live vacancies. |
| Learning resources | MDN, freeCodeCamp, Python, Java, React, Node.js, PostgreSQL, pandas, NPTEL, SWAYAM, Skill India Digital, NCS, DGT, NSDC, ICAR, FSSAI, NDDB, MNRE, Udyam, MUDRA and other official or established sites | Real public links with source name and update date; CONNECT does not host or endorse them. |
| Assessment questions | Original questions written for this project | — |
| Entrepreneurship schemes | Official Government of India portals (Udyam, MUDRA, PMEGP, Stand-Up India, Startup India, MSME, GeM, ONDC, NCS, Skill India Digital) | Links and summaries only; no invented amounts, deadlines or approvals. |
| Education levels | NCERT / UDISE categories (<https://ncert.nic.in/>) | Used for the education dropdown. |

Official National Career Service, Skill India Digital and data.gov.in APIs are **not** called at runtime. The data layer is shaped so an API import can be added: the admin import endpoint already validates and stores external records with a `source` column and `updated_at`.

## Installation

### Requirements

- **Bun 1.1+** (used by this project) **or** Node.js 20+ with npm
- Git
- Optional: PostgreSQL 14+ for a PostgreSQL deployment

```bash
git clone https://github.com/bindhubvijaya2007-collab/CONNECT.git
cd CONNECT
bun install
```

## Environment variables

Copy `.env.example` to `.env` only if you need to change a default. None are required locally.

| Variable | Default | Purpose |
| --- | --- | --- |
| `API_PORT` | `8787` | API port (wins over `PORT` locally) |
| `PORT` | — | Port used by hosting providers |
| `NODE_ENV` | — | `production` adds `Secure` to the session cookie |
| `CORS_ORIGIN` | — | Comma-separated origins, only for a separately hosted UI |
| `DATABASE_FILE` | `server/data/connect.db` | SQLite file path |
| `DATABASE_URL` | — | PostgreSQL connection string for a PostgreSQL build |
| `VITE_API_BASE_URL` | — | API origin for a separately hosted frontend |
| `EXPOSE_RESET_TOKEN` | `false` | Local demo only: return the reset token in the API response |
| `SMTP_*`, `MAIL_FROM` | — | Reserved for password-reset email delivery |

Never put a secret in a `VITE_` variable: Vite bundles it into the browser.

## Running the application

### Both servers in one command

```bash
bun run dev
```

- API → <http://127.0.0.1:8787/api/health>
- App → <http://127.0.0.1:5173>

`bun run dev` starts the API and Vite together (`scripts/dev.ts`); Vite proxies `/api`.

### Separate terminals

```bash
bun run dev:server    # Express API with watch mode
bun run dev:web       # Vite dev server
```

### Production build served by the API

```bash
bun run build
bun run start
# open http://127.0.0.1:8787/CONNECT/
```

| Script | What it does |
| --- | --- |
| `bun run dev` | API + Vite with hot reload |
| `bun run dev:server` | API only, watch mode |
| `bun run dev:web` | Vite only |
| `bun run build` | `tsc --noEmit` then `vite build` (writes `dist/` and `sw.js`) |
| `bun run start` | Express API + built app on one origin |
| `bun run preview` | Vite preview of `dist/` (no API) |
| `bun run check` | Type-check the app **and** the server |
| `bun run typecheck:server` | Server type-check only |
| `bun run test:api` | 44 end-to-end API checks against a running API |
| `bun run evaluation` | Rebuilds the evaluation datasets, metrics and PDF report |

### Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Learner | `arya@connect.app` | `connect123` |
| Learner | `rahul@connect.app` | `connect123` |
| Learner | `priya@connect.app` | `connect123` |
| Admin | `admin@connect.app` | `admin123` |

These are seed accounts for demonstration. Passwords are hashed at seed time.

## Database setup

### SQLite (default, nothing to install)

The API creates `server/data/connect.db` on first start, applies `server/db/schema.sql`, and seeds reference data, catalogue data, demo users and demo learner records once. Delete `server/data/` to reset.

```bash
rm -rf server/data
bun run dev:server
```

### PostgreSQL

```bash
createdb connect
psql connect -f server/db/schema.postgres.sql
```

Then run the same seed logic against PostgreSQL. The tables, keys and indexes match; `server/db.ts` is the only file that must change (swap `bun:sqlite` for a PostgreSQL driver such as `postgres`). The routes use the helpers in that file only.

## API documentation

Base URL: `/api`. Authentication uses the `connect_session` HttpOnly cookie. JSON in, JSON out.

### Authentication and profile

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | public | Create an account. Validates name, email, phone, password (8+), India, state → district → city, education, interests, skills, language. |
| `POST` | `/auth/login` | public | Sign in. Rate limited. Returns user and learner record. |
| `POST` | `/auth/logout` | session | Delete the session row and clear the cookie. |
| `GET` | `/auth/me` | any | Current user and learner record (or nulls). |
| `PATCH` | `/auth/me` | session | Update name, phone, location, education, skills, interests, language. |
| `PATCH` | `/auth/me/language` | session | Save the preferred language. |
| `POST` | `/auth/forgot-password` | public | Create a hashed reset token (30 min). Email delivery needs SMTP. |
| `POST` | `/auth/reset-password` | public | Consume a token and set a new password; revokes sessions. |

### Bootstrap, locations and catalogue

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/health` | public | Service check used by the frontend. |
| `GET` | `/bootstrap` | any | User, learner record, courses, opportunities, categories, providers, languages. Admin also gets users and all learner records. |
| `GET` | `/locations/states` | public | 36 states/UTs with district counts. |
| `GET` | `/locations/states/:state/districts` | public | Districts of a state. |
| `GET` | `/locations/districts/:district/cities` | public | Cities and towns of a district. |
| `GET` | `/courses` | public | Filters: `q`, `category`, `state`, `district`, `city`, `mode`, `level`, `fee=free\|paid`, `certificate`, `eligibility`, `maxWeeks`, `sort=local\|fee\|duration\|title`. |
| `GET` | `/courses/recommended` | session | Local and interest-ranked courses. |
| `GET` | `/courses/:id` | public | One course. |
| `POST` | `/courses/:id/enroll` | session | Enrol in a course. |
| `POST` | `/courses/:id/view` | any | Record a view in `viewed_courses`. |
| `GET` | `/categories`, `/providers` | public | Reference lists. |
| `GET` | `/skills?state=&district=&category=&q=` | public | Local skill directory with district/state/online course counts. |
| `GET` | `/skills/:id` | public | One local skill with materials, tools and applications. |
| `GET` | `/entrepreneurship` | public | Scheme and resource references with official links. |
| `GET` | `/careers`, `/careers/:id` | public | Career explorer content. |
| `GET` | `/languages` | public | Supported languages. |
| `GET` | `/translations/:language` | public | UI catalogue for one language. |

### Learning

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/assessments` | public | Assessment list with question counts. |
| `GET` | `/assessments/:id` | public | Questions **without** the correct answers. |
| `POST` | `/assessments/:id/submit` | session | Server-side scoring, level, strengths, improvements; stores the result. |
| `GET` | `/paths`, `/paths/:id?level=` | public | Learning paths and level-filtered modules. |
| `POST` | `/learning/paths` | session | Start or re-level a path. |
| `POST` | `/learning/progress` | session | Toggle a lesson (`refType`, `refId`, `moduleIndex`, `lessonIndex`). |
| `POST` | `/saved/courses/:id` | session | Toggle a saved course. |
| `POST` | `/saved/jobs/:id` | session | Toggle a saved opportunity. |
| `GET` | `/saved` | session | The learner record (saved lists, enrolments, results, applications). |

### Employment

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/jobs` | public | Filters: `q`, `kind`, `category`, `district`, `workMode`, `employment`, `qualification`, `experience`, `skill`, `minSalary`. |
| `GET` | `/jobs/:id` | any | One opportunity plus the viewer's skill match. |
| `GET` | `/applications` | session | The learner's applications with opportunity details. |
| `POST` | `/applications` | session | Apply (one per opportunity). |
| `PATCH` | `/applications/:id` | session | Learner may withdraw (`Rejected`); other statuses are admin-only. |
| `POST` | `/matching/:jobId` | session | Matched and missing skills, percentage, recommended courses, linked path. |
| `GET` | `/schemes` | public | Scheme subset only. |

### Admin (all require the `admin` role)

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/admin/stats` | Dashboard statistics. |
| `GET` | `/admin/users` | Users with learner records. |
| `PATCH` | `/admin/users/:id/role` | Change a role. |
| `GET` | `/admin/applications` | All applications. |
| `PATCH` | `/admin/applications/:userId/:applicationId` | Change an application status. |
| `GET` | `/admin/results` | All assessment results. |
| `POST` | `/admin/courses` | Create and publish a course. |
| `PATCH` | `/admin/courses/:id/publish` | Publish or hide. |
| `DELETE` | `/admin/courses/:id` | Delete. |
| `POST` | `/admin/jobs` | Create and publish an opportunity. |
| `PATCH` | `/admin/jobs/:id/publish` | Publish or hide. |
| `DELETE` | `/admin/jobs/:id` | Delete. |
| `POST` | `/admin/import` | Import courses or jobs from a JSON array or CSV text (max 500 rows, duplicates skipped). |
| `GET` | `/admin/locations` | Flat state / district / city export. |
| `GET` | `/admin/translations?language=hi` | Translation rows. |
| `PATCH` | `/admin/translations/:id` | Edit one translation. |
| `GET` | `/admin/export?type=courses\|jobs` | JSON download. |

Errors use `{ "error": "message" }` with 400 (validation), 401 (no session), 403 (role), 404 (missing), 409 (duplicate), 429 (rate limit) or 500.

## Testing

```bash
bun run check          # app + server type-check
bun run dev:server     # terminal A
bun run test:api       # terminal B — 44 checks
```

`scripts/api-test.ts` verifies: health, 36 states/UTs, Kerala districts and cities, demo login and cookie, bootstrap contents, learner/admin visibility, course filters, assessment questions without answers, server scoring and level bands, stored results, enrolment, lesson progress, saved courses, applications and duplicate refusal, skill matching, admin rejection for learners, Hindi translations, logout, registration, saved language, a district outside the selected state being rejected, admin login, statistics, admin course creation and dataset import.

Manual checks (after `bun run build && bun run start`, open `http://127.0.0.1:8787/CONNECT/`):

1. Sign in as `arya@connect.app` — the dashboard shows 3 enrolments, saved courses and the saved assessment.
2. Open **Explore Courses**, filter by district and fee, enrol, then confirm the course appears in **My learning**.
3. Take the Tailoring assessment; the result page shows the server score and level.
4. Open **My learning**, tick a lesson, reload — the progress is unchanged after refresh because it is in the database.
5. Open **Jobs**, view a role, check the skill match, apply, then track it under **My applications**.
6. Change the language in the sidebar; the navigation and the page title change and stay after refresh.
7. Sign in as `admin@connect.app` — the admin console lists users, applications and statistics.
8. Stop the API, reload: the app shows **Demo mode** and keeps working from the browser database.

## Evaluation report

The repository includes a reproducible course-completion evaluation for the Skill Development Portal.

| Item | Location |
| --- | --- |
| **PDF report** | [`docs/evaluation/CONNECT_Evaluation_Report.pdf`](docs/evaluation/CONNECT_Evaluation_Report.pdf) |
| Training dataset (500 records, 33 columns) | [`docs/evaluation/connect_training_dataset.csv`](docs/evaluation/connect_training_dataset.csv) |
| Testing dataset (500 records, 33 columns) | [`docs/evaluation/connect_testing_dataset.csv`](docs/evaluation/connect_testing_dataset.csv) |
| All 500 test results with predictions | [`docs/evaluation/connect_test_results.csv`](docs/evaluation/connect_test_results.csv) |
| Metrics and metadata (JSON) | [`docs/evaluation/evaluation_summary.json`](docs/evaluation/evaluation_summary.json) |
| Pipeline source | [`scripts/evaluation/`](scripts/evaluation/) |

The 73-page PDF contains the methodology, data dictionary, evaluation summary, all 500 test results, all 500 training records and all 500 testing records.

**Headline test results (500 held-out synthetic records):** accuracy **77.0%**, precision **0.790**, recall **0.907**, specificity **0.465**, F1 **0.845**, ROC-AUC **0.779**, log loss **0.508**, Brier score **0.166**. The model is an L2-regularised logistic regression trained on 500 records. Lambda = 10 was chosen by stratified 5-fold cross-validation on the training split only.

> **Synthetic data notice.** All learner records and outcomes are synthetic and real-world-inspired. Course and location labels come from the portal's demo catalogue and India location list. These results test the evaluation pipeline and are not evidence of real-world accuracy or live portal impact.

Regenerate everything with:

```bash
python -m pip install -r scripts/evaluation/requirements.txt
bun run evaluation
```

The command exports the catalogue snapshot, generates the datasets with seed `20261217`, trains and evaluates the model, writes the CSV and JSON files and rebuilds the PDF. Python 3.10+ and Bun 1.1+ are required.

## Screenshots

Add your own images to `docs/screenshots/` and replace the list below.

| Screen | File to add |
| --- | --- |
| Landing page with two portals | `docs/screenshots/landing.png` |
| Skill dashboard | `docs/screenshots/skill-dashboard.png` |
| Explore Courses and filters | `docs/screenshots/courses.png` |
| Assessment result | `docs/screenshots/assessment.png` |
| My Learning progress | `docs/screenshots/learning.png` |
| Employment dashboard | `docs/screenshots/employment-dashboard.png` |
| Skill match on a job | `docs/screenshots/skill-match.png` |
| Admin console | `docs/screenshots/admin.png` |
| Mobile view with bottom navigation | `docs/screenshots/mobile.png` |

Suggested sizes: 1440×900 desktop, 390×844 mobile.

## Deployment

### Full stack (API + app, recommended)

The API serves the built app, so one service is enough.

1. Push the repository to GitHub.
2. Create a service on a host that runs Bun or Node (Render, Railway, Fly.io, a VPS).
3. Build command `bun install && bun run build`; start command `bun run start`.
4. Set `NODE_ENV=production`. Most hosts set `PORT` for you; the server honours it.
5. For PostgreSQL: create the database, run `server/db/schema.postgres.sql`, set `DATABASE_URL`, and connect the PostgreSQL driver in `server/db.ts`.
6. The app is then served at `https://<host>/CONNECT/`.

The session cookie is HttpOnly and `Secure` in production. If the UI is on another origin, set `CORS_ORIGIN` and `VITE_API_BASE_URL` and rebuild.

### Static preview (GitHub Pages, already configured)

`vite.config.ts` sets `base: '/CONNECT/'` and `.github/workflows/deploy.yml` builds and publishes `dist/` on every push to `main`. In **Settings → Pages → Build and deployment**, the source must be **GitHub Actions**.

The Pages build has no API, so it runs in **Demo mode**: the interface works and data stays in the browser. To carry the API URL into that build, set the repository variable `VITE_API_BASE_URL` and pass it to the build step.

Other static hosts (Vercel, Netlify, Cloudflare Pages) work with build command `bun run build` and output directory `dist`; the same Demo mode applies. Change `base` if the site is not served from `/CONNECT/`.

### Pushing to GitHub

```bash
git add .
git commit -m "Add backend, database, API and multilingual interface"
git push origin main
```

Check that `git status` shows no `node_modules/`, `dist/`, `.env` or `server/data/` — all are ignored.

## Progressive Web App

- Manifest: `public/manifest.webmanifest` (relative URLs, standalone display, app shortcuts).
- Icons: 192/512, maskable 192/512, Apple touch icon and SVG in `public/icons/`.
- Service worker: `pwa/service-worker.js` copied to `dist/sw.js` at build time, with the real hashed precache list and cache version injected by `vite.config.ts`.
- Registration uses `import.meta.env.BASE_URL`, so it works under `/CONNECT/`.
- Install button in the sidebar, profile menu, mobile sheet and landing page; iOS instructions dialog.
- Branded splash screen (`src/components/SplashScreen.tsx`, `src/pwa.css`) and iOS startup images in `public/splash/`.
- Navigations are network-first with a cached shell fallback. API responses are never precached; offline actions fail with a clear message rather than a fake success.

Install on Android/desktop: open the HTTPS site → **Install app**. On iPhone/iPad: **Share → Add to Home Screen**.

## Limitations and demo-data disclaimer

- **Courses, providers, jobs, employers, salaries and learner records are illustrative demonstration data.** They are not live listings and are not verified.
- Course and job listings are demonstration data. Provider names, fees, vacancies and salaries are illustrative, not live or verified. Locations use real Indian states and districts, but local matches do not mean a real training centre or vacancy exists there.
- The running backend uses **SQLite**. The PostgreSQL schema is provided, but the PostgreSQL driver is not wired in `server/db.ts` yet.
- Password-reset email is not sent: tokens are stored and the flow is ready for an SMTP provider.
- Multilingual coverage is the application chrome (navigation, page titles, landing page, common actions). Long body copy and course descriptions remain in English and fall back cleanly.
- The admin CSV import handles courses and jobs. Location records are seeded from the dataset and listed for export but are not imported from CSV.
- The static GitHub Pages build has no API and runs in Demo mode with browser storage.
- No push notifications, SMS, e-mail, payments or employer accounts.
- Assessment and skill-match results are indicative educational signals, not certification or a hiring decision.

## Future enhancements

- Wire the PostgreSQL driver and run the same routes on a managed database.
- Complete translations for page bodies, form labels and course descriptions; add a translation review screen.
- A dedicated Local Skill Directory page with skill detail, materials, tools and trainer submissions.
- Real training-provider and employer onboarding with verification.
- SMTP email for password reset and application updates; SMS/WhatsApp notifications.
- Push notifications for new local courses and application changes.
- Map view of training centres and employers with distance sorting.
- Verifiable certificate IDs and downloadable PDF progress reports.
- Bulk location import from data.gov.in / Census releases, with a validation report.
- Automated component tests (Vitest + Playwright) and an accessibility audit.

## Team and credits

> Replace the placeholder rows with your own details before submission.

| Role | Name | Contact |
| --- | --- | --- |
| Project lead and developer | _Your name_ | _your.email@example.com_ |
| Frontend developer | _Team member_ | _email_ |
| Backend and database | _Team member_ | _email_ |
| UI/UX and research | _Team member_ | _email_ |
| Guide / mentor | _Guide's name_ | _email_ |
| Institution | _College / Department_ | — |

Acknowledgements: Fraunces and Inter typefaces (Google Fonts); terminology follows Skill India Digital, NSDC, DGT and the National Career Service; location structure follows Census of India and data.gov.in; scheme references point to the official Government of India portals listed in `server/resources.ts`.

## License

MIT License — Copyright (c) 2026 CONNECT project contributors.

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: the above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

---

<p align="center">
  <strong>CONNECT</strong> · Connect to Skills. Connect to Opportunities.<br />
  React · TypeScript · Vite · Express · SQLite / PostgreSQL
</p>
