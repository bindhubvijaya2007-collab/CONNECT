# CONNECT — Local Skill Development & Employment Information Portal

[![Live Application](https://img.shields.io/badge/Live%20Application-Add%20your%20URL-1E5A55?style=for-the-badge)](#-live-application)
[![React](https://img.shields.io/badge/React-18-1E5A55?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-55765C?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5-7D93AC?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-E8DCC8?style=flat-square)](#-license)

> **Connect to Skills. Connect to Opportunities.**
> A single account, two connected portals, and local recommendations that start from where you live.

---

## 🔗 Live Application

**Live Application:** [Insert deployed website URL here]

> ⚠️ **Deployment status:** This repository has **not** been deployed yet. The link above is a
> placeholder — replace it with your real URL after following the
> [deployment instructions](#-deployment). The badge at the top of this README should be updated
> at the same time:
>
> ```md
> [![Live Application](https://img.shields.io/badge/Live%20Application-Visit%20CONNECT-1E5A55?style=for-the-badge)](https://your-deployed-url.example.com)
> ```
>
> CONNECT is a static React single-page application, so it can be hosted for free on Vercel,
> Netlify, Cloudflare Pages or GitHub Pages. No server or database is required for the demo.

---

## 📖 Table of Contents

1. [Project Description](#-project-description)
2. [Problem Statement](#-problem-statement)
3. [Proposed Solution](#-proposed-solution)
4. [Objectives](#-objectives)
5. [Key Features](#-key-features)
6. [Local Skill Discovery & Location-Based Recommendations](#-local-skill-discovery--location-based-recommendations)
7. [Skill Assessment & Level Classification](#-skill-assessment--level-classification)
8. [Personalised Learning Pathway Logic](#-personalised-learning-pathway-logic)
9. [Employment & Internship Discovery](#-employment--internship-discovery)
10. [Career-to-Course Connection](#-career-to-course-connection)
11. [User Flow](#-user-flow)
12. [Technology Stack](#-technology-stack)
13. [Project Folder Structure](#-project-folder-structure)
14. [Installation & Setup](#-installation--setup)
15. [Running the Application](#-running-the-application)
16. [Environment Variables](#-environment-variables--configuration)
17. [Database Structure](#-database-structure--functionality)
18. [Screenshots](#-screenshots)
19. [Future Enhancements](#-future-enhancements)
20. [Limitations & Demo Data](#-limitations--demo-data-disclaimer)
21. [Team & Credits](#-team--project-credits)
22. [License](#-license)
23. [Deployment](#-deployment)
24. [Progressive Web App (PWA)](#-progressive-web-app-pwa)

---

## 🧭 Project Description

**CONNECT** is an app-style web portal that brings local skill development and local employment
information into one place. A learner creates one account, chooses their state, district and
city/town/village, and immediately gets:

- **Skill Development Portal** — a course catalogue, local and vocational skill discovery, skill
  assessments, level-aware learning paths, lesson progress and saved courses.
- **Employment Information Portal** — local jobs and internships, a career explorer, required-skill
  information, and application tracking.

The two portals share a single profile and a single demo database, so a course you finish and a job
you apply for are connected by the same skill vocabulary.

The interface is built as a modern **application**, not a brochure website: a persistent sidebar on
desktop, an icon rail on tablet, a fixed bottom navigation bar on mobile, a dashboard with stat cards,
notification and profile popovers, route transitions and skeleton loading states.

---

## ❗ Problem Statement

In many districts, skill development and employment information is scattered across notice boards,
WhatsApp forwards, coaching-centre pamphlets and unrelated government pages. A learner who wants work
faces several practical problems:

1. **Fragmented discovery** — courses, training centres, jobs and internships live in different places.
2. **No local relevance** — online course lists rarely say whether training is available in the
   learner's own district, block or town.
3. **No starting point** — learners cannot tell whether they should begin at a beginner,
   intermediate or advanced level.
4. **No clear pathway** — there is little guidance on which course leads to which job, or what to
   learn next.
5. **Weak follow-through** — progress, saved courses and job applications are not tracked in one place.

---

## 💡 Proposed Solution

CONNECT addresses this with a **location-aware, two-portal learning and employment companion**:

- A single account stores the learner's **state, district and city/town/village**.
- The **Skill Development Portal** filters and ranks courses by that location, then uses a short
  assessment to place the learner at a level and build a learning path.
- The **Employment Information Portal** surfaces local jobs and internships and shows the skills and
  courses that lead to them.
- Local discovery happens in the app shell, so the learner can move between the two portals without
  returning to the homepage.
- Everything is tracked in a small local database: enrolments, completed lessons, assessment results,
  saved courses, saved jobs and applications.

---

## 🎯 Objectives

### Objective 1 — Course Discovery
Provide a searchable, filterable catalogue of skill courses with category, mode (local/online),
district, fee, duration, level, eligibility and certification filters — sorted so local options appear
first.

### Objective 2 — Skill Development
Help learners identify their current level through short skill assessments, then follow a structured
learning pathway with modules, lessons, exercises and projects they can tick off as they progress.

### Local and Vocational Skills
Give visible space to trades and local livelihoods — tailoring, embroidery, handicrafts, organic
farming, dairy, food processing, electrical repair, plumbing, welding, carpentry, mobile repair,
beauty and wellness, pottery and traditional crafts — alongside digital skills.

### Employment Information Portal
Show jobs and internships near the learner, explain the skills and qualifications each role needs, and
connect each role to relevant courses and learning paths so the learner can close the gap.

---

## ✨ Key Features

### Shared application shell
| Feature | Description |
| --- | --- |
| Responsive sidebar | Full navigation on desktop, icon rail on tablet, hidden on mobile |
| Bottom navigation | Five-tab mobile bar: Skills, Courses, Jobs, Profile, More |
| Portal switcher | Jump between Skill Development and Employment in one click |
| Dashboard | Greeting, location context, search, four stat cards, panels and recommendations |
| Notifications | Popover generated from real local activity (assessment result, applications, saves) |
| Profile menu | Account details, role badge, quick links and sign out |
| Loading & transitions | Route progress bar, content fade and dashboard skeletons |
| Installable PWA | Web app manifest, generated service worker, offline shell, branded splash and an **Install app** button |
| Theme | Existing soft ivory, sage green, teal, dusty blue and beige palette |

### Skill Development Portal
- Skill dashboard with enrolments, completed lessons, saved courses and latest assessment level.
- Course catalogue with search, category chips, advanced filters and four sort orders.
- Course detail pages with outcomes, syllabus, centre information, fees and enrolment.
- Nine skill assessments that return a score, a level and per-area strengths/improvements.
- Personalised learning pathways generated from the assessment level.
- My Learning workspace with per-module lesson checklists and completion percentage.
- Saved courses and recently viewed courses.

### Employment Information Portal
- Employment dashboard with local opportunities, saved jobs, applications and shortlisted roles.
- Jobs and internships catalogue with kind, category, district, qualification, experience,
  employment type, work mode and salary filters.
- Job detail pages with responsibilities, required skills, salary, deadline and apply flow.
- Career explorer with demand, salary range, qualifications, tools, growth path and entry roles.
- Applications tracker with status timeline and admin-controlled status updates.

### Account & admin
- Registration with cascading Country → State/UT → District → City/Town/Village selection, searchable
  dropdowns and a manual village/locality fallback.
- Profile editing for name, phone, location, education, skills and interests.
- Admin console for publishing courses and jobs, reviewing learners and updating applications.

---

## 📍 Local Skill Discovery & Location-Based Recommendations

### Location data
`src/data/locations.ts` contains all **28 Indian states and 8 union territories (36 entries)** and
**783 districts**, each with a headquarters and a curated list of towns/cities. Helpers include
`districtsForState`, `citiesForDistrict`, `validateLocation`, `formatLocation`, `isLocalTo` and
`localRelevance`.

The registration and profile forms use the same reusable `LocationPicker` component:
searchable state and district comboboxes, a city dropdown and a "enter my village/locality manually"
option. Validation blocks a missing state, district or locality before saving.

### How local relevance is scored
Courses and opportunities are compared with the signed-in learner through `localRelevance()`:

| Match | Score |
| --- | --- |
| Same district | +2 |
| Same area / entered locality | +1 |
| Same state | +1 |
| No match | 0 |

`isLocalTo()` returns true on the same district, the same state, or an exact area/locality match. It
is used by:

- the **Skill dashboard** to build the "Local skills near you" list and to boost course recommendations;
- the **Employment dashboard** to count local opportunities, recommend roles and summarise in-demand
  local skills;
- the **course and job catalogues** to sort local results ahead of online or other-district results.

Because the demo seed data uses fictional district names, a real Indian district will still see online
courses, remote roles and the full catalogue — local matches simply rank first when they exist.

---

## 🧪 Skill Assessment & Level Classification

Each assessment in `src/data/assessment.ts` contains multiple-choice questions grouped by skill area.

1. **Scoring** — one mark per correct answer.
2. **Percentage** — `Math.round((correct / total) * 100)`.
3. **Classification** — `classify(pct)`:

| Percentage | Level |
| --- | --- |
| 0–40% | **Beginner** |
| 41–75% | **Intermediate** |
| 76–100% | **Advanced** |

4. **Area feedback** — every skill area with at least 67% correct answers is listed as a strength;
   the rest become improvement areas.
5. **Persistence** — the result is saved to the learner's local database and the latest result is
   shown on the dashboard, the assessment result page and the profile.

---

## 🛤️ Personalised Learning Pathway Logic

`src/data/paths.ts` defines a pathway for each assessed skill. Every pathway has modules tagged
**Beginner**, **Intermediate** or **Advanced**, and each module has lessons with an estimated duration.

`pathFor(skillId, level)` builds the pathway:

| Assessment level | Modules included |
| --- | --- |
| Beginner | All modules (foundation upward) |
| Intermediate | Intermediate + Advanced modules |
| Advanced | Advanced modules only |

Starting a pathway enrolls the learner in it. Lesson completion is stored as `m{module}l{lesson}`
keys, so progress, the next unfinished lesson and the completion percentage can be calculated at any
time. The same logic drives the "Continue learning" panel, My Learning page and course progress bars.

---

## 💼 Employment & Internship Discovery

- 17 demo jobs and 6 demo internships across local employers.
- Filters: job/internship, category, district, qualification, experience, employment type, work mode
  and salary band.
- Local roles are ranked first, then by salary.
- Recommendation score for the employment dashboard:
  - +4 for an interest/category match,
  - +2 for the same district, +1 for the same area/locality or state,
  - +3 when the learner already lists one of the job's required skills,
  - +0.5 for internships.
- Remote roles remain visible when a district filter is active.
- Applications can be submitted with a short note and tracked through the statuses **Submitted →
  Under Review → Shortlisted → Selected / Rejected**.

---

## 🔗 Career-to-Course Connection

Each career in `src/data/careers.ts` stores `relatedCourseIds` and a `skillId`. The career detail page
turns that relationship into an actionable path:

1. Explore the role — demand, salary range, qualifications, responsibilities and growth.
2. See the required skills and tools.
3. Take the matching assessment to find the starting level.
4. Open the related courses or start the generated learning pathway.
5. Search live opportunities for that role category.

This closes the loop between **learning** and **earning** without duplicating content.

---

## 🧭 User Flow

```text
Landing page
   │
   ├── Browse courses / jobs / careers as a guest
   │
   └── Create account  →  Country → State/UT → District → City/Town/Village
                             │
                             ▼
                    Skill Development Dashboard
                     ├── Search & filter courses
                     ├── Take a skill assessment
                     │      └── Level + strengths + improvements
                     ├── Start a personalised learning path
                     ├── Tick off lessons → progress updates
                     └── Save / compare courses
                             │
                             ▼
                    Employment Dashboard
                     ├── Local jobs & internships
                     ├── Career explorer → courses behind the role
                     ├── Save opportunities
                     └── Apply → track application status
                             │
                             ▼
                    Profile (location, skills, interests)
                     └── Feeds both portals' recommendations
```

---

## 🛠️ Technology Stack

| Layer | Technology |
| --- | --- |
| UI library | **React 18.3** (function components and hooks) |
| Language | **TypeScript 5.6** (strict checking via `tsc --noEmit`) |
| Build tool | **Vite 5.4** with `@vitejs/plugin-react` |
| Styling | Plain CSS with custom properties (no UI framework) |
| Routing | Lightweight custom hash router (`src/lib/router.ts`) |
| State | React Context + `useReducer`-style store in `src/lib/store.tsx` |
| Persistence | Browser `localStorage` (demo database) |
| Icons | Hand-built inline SVG icon set (`src/components/Icons.tsx`) |
| Typography | Fraunces (display) and Inter (body) via Google Fonts |
| Package manager | **Bun** (a `bun.lock` is committed); npm and pnpm also work |
| PWA | Web app manifest, generated service worker, install prompt and splash screen (`vite.config.ts`, `pwa/`, `public/`, `src/lib/pwa.ts`) |

There is **no backend server, paid API, authentication provider or external database** in this demo,
so there are no secret keys to leak.

---

## 📁 Project Folder Structure

```text
connect/
├── index.html                  # App shell HTML, fonts, PWA manifest, iOS meta and launch images
├── package.json                # Scripts and dependencies
├── bun.lock                    # Locked dependency versions (Bun)
├── tsconfig.json               # TypeScript configuration
├── vite.config.ts              # Vite + React plugin + service-worker build step
├── .env.example                # Documented environment variables (no secrets)
├── .gitignore                  # Ignores node_modules, dist, .env, logs, caches
├── README.md
├── pwa/
│   └── service-worker.js       # Service worker template (build injects version + precache list)
├── scripts/
│   └── generate-icons.py       # Dependency-free icon and splash-image generator
├── public/
│   ├── manifest.webmanifest    # Web app manifest (standalone, icons, shortcuts)
│   ├── _headers                # PWA caching/content-type rules for Netlify & Cloudflare Pages
│   ├── icons/                  # 192/512/maskable PNGs, Apple touch icon, SVG source
│   └── splash/                 # iOS apple-touch-startup-image PNGs
└── src/
    ├── main.tsx                # React root, AppProvider, splash screen, PWA bootstrapping
    ├── App.tsx                 # Route table + app shell / marketing chrome switch
    ├── styles.css              # Imports the CSS layers in order
    ├── base.css                # Design tokens, typography, buttons, forms, header, footer
    ├── pages.css               # Page-level components (hero, cards, dashboard, auth, picker)
    ├── portal.css              # Portal-specific UI (dashboards, learning, jobs, admin…)
    ├── responsive.css          # Shared responsive rules
    ├── app.css                 # Application shell (sidebar, topbar, bottom nav, loading)
    ├── pwa.css                 # Splash screen, install UI, safe-area and standalone styles
    ├── components/
    │   ├── AppShell.tsx        # Sidebar, topbar, notifications, profile menu, mobile nav
    │   ├── InstallApp.tsx      # Install button, iOS/Android instructions dialog
    │   ├── SplashScreen.tsx    # Animated branded splash on cold start
    │   ├── Chrome.tsx          # Marketing header, footer and CTA band
    │   ├── CourseCard.tsx      # Reusable course card
    │   ├── JobCard.tsx         # Reusable opportunity card
    │   ├── LocationPicker.tsx  # Searchable cascading India location picker
    │   ├── Skeletons.tsx       # Dashboard skeleton + initial-loading hook
    │   ├── Toasts.tsx          # Toast notifications
    │   └── Icons.tsx           # Inline SVG icon set + category icons
    ├── data/
    │   ├── courses.ts          # Courses, categories, modules, districts, helpers
    │   ├── jobs.ts             # Jobs and internships + filter options
    │   ├── assessment.ts       # Assessments, scoring and level classification
    │   ├── paths.ts            # Learning pathways and level filtering
    │   ├── careers.ts          # Career explorer data + related courses
    │   └── locations.ts        # 28 states, 8 UTs, 783 districts, towns and validators
    ├── lib/
    │   ├── store.tsx           # App context, demo database, auth, enrolment, applications
    │   ├── pwa.ts              # Install prompt capture, standalone detection, SW registration
    │   ├── learning.ts         # Learning helpers shared by pages
    │   ├── router.ts           # Hash routing (useRoute, navigate, isActive)
    │   ├── storage.ts          # Safe localStorage read/write
    │   └── uid.ts              # ID generation
    └── pages/
        ├── Landing.tsx         # Public landing page
        ├── Auth.tsx            # Login, registration and sign-in prompt
        ├── SkillDashboard.tsx  # Skill Development dashboard
        ├── Courses.tsx         # Course catalogue
        ├── CourseDetail.tsx    # Course detail + syllabus + enrolment
        ├── Assessment.tsx      # Assessment list, quiz and results
        ├── Learning.tsx        # My Learning workspace
        ├── Employment.tsx      # Employment dashboard
        ├── Jobs.tsx            # Jobs & internships catalogue
        ├── JobDetail.tsx       # Job detail + apply flow
        ├── Careers.tsx         # Career explorer
        ├── CareerDetail.tsx    # Career detail + related courses
        ├── Applications.tsx    # Application tracker
        ├── Profile.tsx         # Profile & location editing
        └── Admin.tsx           # Admin console
```

---

## ⚙️ Installation & Setup

### Prerequisites

- **Node.js 18+** (20 LTS recommended) **or** **Bun 1.1+**
- A modern browser (Chrome, Edge, Firefox, Safari)
- Git, if you plan to push the project to GitHub

### 1. Clone or download

```bash
git clone https://github.com/<your-username>/connect.git
cd connect
```

If you have not created the repository yet, see [Push to GitHub](#1-push-the-project-to-github).

### 2. Install dependencies

With Bun (matches the committed lockfile):

```bash
bun install
```

With npm:

```bash
npm install
```

### 3. Start the app

```bash
bun run dev
```

The terminal prints the local URL, normally **http://127.0.0.1:5173**. Open it in your browser.

> No environment variables or API keys are required for the demo. If you choose to add optional
> values, copy `.env.example` to `.env` first.

### Available scripts

| Command | What it does |
| --- | --- |
| `bun run dev` | Start the Vite dev server on `127.0.0.1:5173` with hot reload |
| `bun run build` | Type-check with `tsc --noEmit`, then build to `dist/` |
| `bun run preview` | Serve the production build locally on `127.0.0.1:4173` |

All three commands also work with `npm run …` or `pnpm …`.

### Demo accounts

The app seeds three learner accounts and one admin account into `localStorage` on first run:

| Role | Email | Password |
| --- | --- | --- |
| Learner | `arya@connect.app` | `connect123` |
| Learner | `rahul@connect.app` | `connect123` |
| Learner | `priya@connect.app` | `connect123` |
| Admin | `admin@connect.app` | `admin123` |

These are **demo credentials only**. They exist so the project can be demonstrated without a backend.
To start fresh, clear the site's local storage (`connect.db.v2` and `connect.session.v2`).

---

## 🏃 Running the Application Locally

1. Install dependencies once (`bun install`).
2. Run `bun run dev`.
3. Open `http://127.0.0.1:5173`.
4. Sign in with a demo account or create a new one.
5. To verify a production build, run:

```bash
bun run build
bun run preview
```

The typical route map:

| Route | Page |
| --- | --- |
| `#/` | Landing page |
| `#/skills` or `#/dashboard` | Skill Development dashboard |
| `#/courses` / `#/courses/:id` | Catalogue / course detail |
| `#/assessment` | Assessments, quiz and results |
| `#/learning` | My Learning |
| `#/employment` | Employment dashboard |
| `#/jobs` / `#/jobs/:id` | Jobs & internships / detail |
| `#/careers` / `#/careers/:id` | Career explorer / detail |
| `#/applications` | My applications |
| `#/profile` | Profile |
| `#/admin` | Admin console (admin role only) |
| `#/login`, `#/register` | Auth pages |

Because routes are hash-based, **no server rewrite rules are needed** when hosting.

---

## 🔐 Environment Variables & Configuration

The demo has **no required environment variables**. `.env.example` documents this and lists optional
public values.

| Variable | Required | Purpose |
| --- | --- | --- |
| `VITE_APP_NAME` | No | Public display name used for branding/documentation |
| `VITE_PUBLIC_APP_URL` | No | Public deployed URL, if you want to display it in the UI |
| `VITE_API_BASE_URL` | No | Only if you replace `localStorage` with a REST backend |

Rules to keep the repository safe:

- Only variables prefixed with `VITE_` are exposed to the browser. **Never** put a private key in a
  `VITE_` variable.
- Keep real secrets in `.env` (git-ignored) or in your hosting provider's environment settings.
- `.env.example` contains placeholders only and is safe to commit.
- This project contains no passwords, API keys or tokens in source code; the demo passwords above are
  seeded sample data, not real credentials.

---

## 🗄️ Database Structure & Functionality

The demo uses a **browser localStorage database** so it runs without a server. It is managed by
`src/lib/store.tsx` and stored under two keys:

### Keys

| Key | Contents |
| --- | --- |
| `connect.db.v2` | Users, learners, custom courses, custom jobs and hidden content |
| `connect.session.v2` | The signed-in user's id |

### Shape

```ts
type DB = {
  users: User[]
  learners: Record<string, LearnerData>
  customCourses: Course[]
  customJobs: Opportunity[]
  hiddenCourses: string[]
  hiddenJobs: string[]
}

type User = {
  id: string
  name: string
  email: string
  password: string        // demo only — see the security note below
  phone: string
  country?: string
  state?: string
  location: string        // city / town / village
  district: string
  education: string
  skills: string[]
  interests: string[]
  role: 'learner' | 'admin'
  createdAt: number
}

type LearnerData = {
  enrollments: { refId: string; refType: 'course' | 'path'; level?: SkillLevel; startedAt: number; completed: string[] }[]
  results: { skillId: string; score: number; total: number; pct: number; level: SkillLevel; strengths: string[]; improvements: string[]; takenAt: number }[]
  savedCourses: string[]
  savedJobs: string[]
  viewed: string[]
  applications: { id: string; opportunityId: string; appliedAt: number; status: ApplicationStatus; note: string }[]
}
```

### Behaviour

- Seed data is created on first load if the database key is absent.
- Every mutation writes the whole database back with `saveJSON`, so a refresh keeps your state.
- Search, filters, scoring and recommendations are computed in memory from the catalogue.
- Admin publishing hides/unhides seed items and adds custom courses/jobs to the same catalogue.
- `loadJSON`/`saveJSON` fail softly, so private-mode browsers still work for the session.

> **Security note:** the demo stores demo passwords in `localStorage` because there is no backend.
> This is acceptable for a college demonstration but is **not** production authentication. Before
> using real accounts, replace this layer with a server-side auth provider and hashed passwords.

### Moving to a real database

The store exposes a small API (`register`, `login`, `enrollCourse`, `applyToOpportunity`,
`updateProfile`, …). To use Supabase, Firebase or your own API:

1. Create the same tables (users, learners, enrollments, results, applications, courses, jobs).
2. Replace the `loadDB`/`saveJSON` calls in `src/lib/store.tsx` with API calls.
3. Keep the context's function signatures unchanged so pages need no edits.
4. Put only the public API URL/anon key in `.env`; keep service-role keys on the server.

---

## 🖼️ Screenshots

Add your own screenshots to `docs/screenshots/` and replace the paths below.

Create a `docs/screenshots/` folder and drop your images in, then replace each code block below with
an image reference (remove the backticks).

| Screen | Markdown to paste |
| --- | --- |
| Skill Development dashboard (desktop) | `` ![Skill dashboard](docs/screenshots/skill-dashboard.png) `` |
| Employment dashboard (desktop) | `` ![Employment dashboard](docs/screenshots/employment-dashboard.png) `` |
| Course catalogue & filters | `` ![Course catalogue](docs/screenshots/courses.png) `` |
| Skill assessment result | `` ![Assessment result](docs/screenshots/assessment.png) `` |
| Learning pathway progress | `` ![Learning path](docs/screenshots/learning.png) `` |
| Jobs & internships | `` ![Jobs](docs/screenshots/jobs.png) `` |
| Career explorer | `` ![Careers](docs/screenshots/careers.png) `` |
| Mobile app view with bottom navigation | `` ![Mobile view](docs/screenshots/mobile.png) `` |
| PWA splash screen / installed app | `` ![Splash screen](docs/screenshots/pwa-splash.png) `` |

> Tip: take screenshots at 1440×900 for desktop and 390×844 for mobile, then commit them under
> `docs/screenshots/`.

---

## 🚀 Future Enhancements

- Replace the localStorage layer with a real backend (Supabase/PostgreSQL or a REST API).
- Server-side authentication with hashed passwords, email verification and password reset.
- Real training-provider onboarding, course verification and centre geolocation.
- Employer accounts for posting jobs, reviewing applications and shortlisting candidates.
- Map view of nearby training centres and employers, with distance sorting.
- SMS/email/WhatsApp notifications for deadlines, application updates and new local courses.
- Certificates with verifiable IDs, plus downloadable PDF progress reports.
- Regional-language UI (Hindi, Tamil, Telugu, Bengali, Kannada, Malayalam, Marathi…).
- Push notifications for application updates and newly added local courses (the PWA shell is
already offline-ready).
- Analytics for skill demand gaps at district level.
- Accessibility audit and full keyboard/screen-reader test pass.
- Automated tests (unit tests for scoring/filters, Playwright for critical flows).

---

## ⚠️ Limitations & Demo Data Disclaimer

- **All courses, jobs, employers, training centres, salaries and learner records are illustrative
  demo data.** They are not live listings and should not be treated as real opportunities.
- District names in the seeded course/job data are fictional (e.g. "Riverside", "Eastport"), while the
  location picker uses real Indian states/districts. Online and remote items therefore still appear
  for real locations; local matches rank first where they exist.
- Authentication and the database are **client-side only**. Anyone with access to the browser can read
  the stored demo data. Do not enter real personal information.
- Passwords are stored in plain text in `localStorage` for demonstration purposes only.
- Statuses, applications and notifications are simulated locally; no email or SMS is sent.
- Notifications are generated from local activity, not from a push service.
- The project is a college demonstration, not a production service.

---

## 👥 Team & Project Credits

> Replace the placeholders below with your own details before publishing.

| Role | Name | Contact |
| --- | --- | --- |
| Project Lead / Developer | _Your Name_ | _your.email@example.com_ |
| Frontend Developer | _Team member_ | _email_ |
| UI/UX & Research | _Team member_ | _email_ |
| Guide / Mentor | _Guide's name_ | _email_ |
| Institution | _College / Department_ | — |

**Acknowledgements:** the design uses the Fraunces and Inter typefaces (Google Fonts), and the
interface icons are hand-built inline SVGs in the project.

---

## 📄 License

This project is released under the **MIT License**.

```text
MIT License

Copyright (c) 2026 CONNECT project contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

You may also add a `LICENSE` file containing the same text.

---

## 🌍 Deployment

CONNECT is a **static single-page app**. `bun run build` produces a `dist/` folder that any static
host can serve. Because routing uses URL hashes (`#/courses`), you do **not** need SPA rewrite rules.

### 1. Push the project to GitHub

A local Git repository may already be initialised. If not:

```bash
git init -b main
git add .
git commit -m "Initial commit: CONNECT skill development and employment portal"
```

Then create an empty repository on GitHub (no README, no .gitignore) and connect it:

```bash
git remote add origin https://github.com/<your-username>/CONNECT.git
git branch -M main
git push -u origin main
```

Before pushing, confirm that `git status` does not show `node_modules/`, `dist/`, `.env` or `.tmp/`.
They are already excluded by `.gitignore`.

### 2. Deploy on Vercel (recommended)

1. Sign in at [vercel.com](https://vercel.com) and choose **Add New → Project**.
2. Import your GitHub repository.
3. Framework preset: **Vite**. Build command: `npm run build` (or `bun run build`).
   Output directory: `dist`.
4. Add environment variables under **Settings → Environment Variables** (optional for this demo; see
   `.env.example`).
5. Click **Deploy**. Vercel provides a URL such as `https://connect-yourname.vercel.app`.
6. Copy that URL into the **Live Application** section and badge at the top of this README.

### 3. Deploy on Netlify

1. **Add new site → Import an existing project**, choose GitHub and the repository.
2. Build command: `npm run build`; publish directory: `dist`.
3. Deploy and copy the generated URL.

Or from the CLI:

```bash
npm install -g netlify-cli
bun run build
netlify deploy --prod --dir=dist
```

### 4. Deploy on Cloudflare Pages

1. **Workers & Pages → Create → Pages → Connect to Git**.
2. Framework preset: **Vite**; build command `npm run build`; output directory `dist`.
3. Save and deploy.

### 5. Deploy on GitHub Pages (free)

This repository is already configured for GitHub Pages. `vite.config.ts` sets
`base: '/CONNECT/'`, and `.github/workflows/deploy.yml` installs dependencies, builds the project and
publishes `dist/` whenever `main` is updated.

1. The repository is named `CONNECT`, so the site lives at
   `https://<your-username>.github.io/CONNECT/`. If you rename the repository (or fork it under another
   name), change `base` in `vite.config.ts` to `'/<new-repository-name>/'` and push again.
2. In **Settings → Pages → Build and deployment**, set **Source** to **GitHub Actions**.
3. Push to `main` (or run the workflow manually from the **Actions** tab →
   *Deploy CONNECT to GitHub Pages* → **Run workflow**).
4. The workflow's `deploy` job prints the published URL; it is also shown under **Settings → Pages**.
5. First publish can take a minute. Subsequent builds keep the same URL.

What the workflow does:

| Step | Action |
| --- | --- |
| Checkout | `actions/checkout@v4` |
| Toolchain | `oven-sh/setup-bun@v2` |
| Install | `bun install --frozen-lockfile` |
| Build | `bun run build` (`tsc --noEmit && vite build`) |
| Package | `actions/upload-pages-artifact@v3` with `path: dist` |
| Publish | `actions/deploy-pages@v4` with `pages: write` / `id-token: write` |

Notes for Pages specifically:

- Routing uses URL hashes, so no `404.html` or rewrite rules are required.
- `dist/` and `node_modules/` stay out of Git (`.gitignore`); only sources and the workflow are committed.
- The service worker is registered from `import.meta.env.BASE_URL` and its precache list is generated
  with the same base, so installation and offline mode work under `/CONNECT/`.
- GitHub Pages serves `sw.js` with a short cache lifetime and does not support custom headers, which is
  fine: the worker checks for updates on every launch and each build bumps its cache version.
- For a custom domain, add the domain in **Settings → Pages**, commit a `CNAME` file to `public/`, and
  either keep `/CONNECT/` or switch `base` to `'/'` when the site is served from the domain root.

### 6. Configure environment variables

- This demo needs none. If you add optional `VITE_` values, set them in the hosting dashboard before
  redeploying (Vite reads them at build time).
- Never commit `.env` or put private keys in `VITE_` variables.
- `.env.example` is the committed template; real values stay in the hosting provider.

### 7. Connect the database

The demo database lives in the visitor's browser (`localStorage`) — there is nothing to provision.
To use a real database:

1. Create a project on a backend provider (for example Supabase/PostgreSQL or Firebase).
2. Create tables for users, learner data, enrollments, results, applications, courses and jobs.
3. Replace the persistence calls in `src/lib/store.tsx` with API calls (keep the existing function
   signatures so pages stay unchanged).
4. Add only the public URL/anon key to the host's environment variables and keep service credentials
   server-side.

### 8. Obtain and add the deployed URL

After the first successful deployment:

1. Copy the production URL from the host dashboard.
2. Replace `[Insert deployed website URL here]` under **Live Application**.
3. Update the badge link next to the project title.
4. Optionally set `VITE_PUBLIC_APP_URL` in the host's environment variables and redeploy.

> Do not claim the application is deployed until the URL actually loads the app. This repository's
> live link is intentionally a placeholder.

---

## 📱 Progressive Web App (PWA)

CONNECT is installable. The build ships a web app manifest, a generated service worker, professional
app icons and a branded splash screen, so it launches full screen from a home screen on Android and
iOS and keeps its shell available offline.

### What is included

| Piece | Where | What it does |
| --- | --- | --- |
| Web app manifest | `public/manifest.webmanifest` | Name, icons, `display: standalone`, theme/background colours and app shortcuts |
| Icons | `public/icons/` | 192px and 512px, maskable 192/512, Apple touch icon and a scalable SVG |
| Service worker | `pwa/service-worker.js` → `dist/sw.js` | Pre-caches the build, serves pages network-first with a cached/offline fallback |
| Install button | `src/components/InstallApp.tsx` | Sidebar card, profile menu, mobile “More” sheet and a landing-page button |
| Splash screen | `src/components/SplashScreen.tsx`, `src/pwa.css` | Animated branded splash on cold start, fading once the app mounts |
| iOS launch images | `public/splash/` | `apple-touch-startup-image` PNGs for common iPhone and iPad sizes |
| Registration | `src/lib/pwa.ts` | Captures `beforeinstallprompt`, detects standalone mode, registers the worker |

### Install it

**Android and desktop (Chrome, Edge, Brave)**

1. Open the deployed site over **HTTPS** (or `http://localhost` / `127.0.0.1` while developing).
2. Choose **Install app** in the sidebar, the landing-page button, or the install icon in the address
   bar.
3. Confirm — CONNECT opens in its own window and appears in your app list.

**iPhone and iPad (Safari)**

1. Open the site in Safari. iOS does not expose an install prompt to the page.
2. Tap **Share → Add to Home Screen → Add**.
3. CONNECT launches full screen from the home screen; the Install button explains these steps when
   the browser cannot prompt directly.

> Browsers only offer installation from a secure context. `vite dev` and `vite preview` on localhost
> count as secure, and every hosting option above serves HTTPS automatically.

### Offline behaviour

- The first visit pre-caches the build: HTML, hashed JS/CSS, manifest, icons and splash images.
- Navigations use network-first with the cached app shell as the fallback, so the app still opens
  when the connection drops. Previously loaded screens and all `localStorage` data remain available.
- Each build gets a new cache version and old caches are removed on activation.
- `dev` intentionally does **not** register a service worker, so hot reload is unaffected. Test the
  worker with `bun run build && bun run preview`.

### Verify locally

```bash
bun run build
bun run preview          # http://127.0.0.1:4173
```

1. Chrome DevTools → **Application → Manifest**: the name, icons and standalone display are detected.
2. **Application → Service Workers**: `sw.js` is listed as *activated*.
3. Click **Install app** (or the address-bar install icon) and confirm.
4. Tick **Offline** under **Application → Service Workers** (or Network), reload, and the cached shell
   still opens.
5. DevTools → **Lighthouse → Progressive Web App** reports the app as installable.

### Regenerate the icons and launch images

The PNGs are produced from the same geometry as `public/icons/icon.svg` by a dependency-free script:

```bash
python scripts/generate-icons.py
```

### Hosting headers

`public/_headers` is copied to `dist/` and tells Netlify and Cloudflare Pages to serve the manifest
with the right content type, never HTTP-cache `sw.js`, and cache icons and splash images for a year.
On Vercel, add the equivalent rules in `vercel.json`:

```json
{
  "headers": [
    { "source": "/sw.js", "headers": [{ "key": "Cache-Control", "value": "no-cache, no-store, must-revalidate" }] },
    { "source": "/manifest.webmanifest", "headers": [{ "key": "Content-Type", "value": "application/manifest+json" }] }
  ]
}
```

If you host under a sub-path (for example GitHub Pages at `/CONNECT/`), set the same `base` in
`vite.config.ts` — this project already uses `base: '/CONNECT/'`. The manifest uses relative URLs and
the worker is registered with `import.meta.env.BASE_URL`, so installation keeps working from that
sub-path. GitHub Pages ignores `public/_headers`; the other hosts read it.

---

<p align="center">
  <strong>CONNECT</strong> · Connect to Skills. Connect to Opportunities.<br />
  Built as a college project with React, TypeScript and Vite.
</p>
