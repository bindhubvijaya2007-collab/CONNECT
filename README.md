# CONNECT — Local Skill Development & Employment Information Portal

[![Live Application](https://img.shields.io/badge/Live%20Application-GitHub%20Pages-1E5A55?style=for-the-badge)](https://bindhubvijaya2007-collab.github.io/CONNECT/)
[![React](https://img.shields.io/badge/React-18-1E5A55?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-55765C?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5-7D93AC?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Express](https://img.shields.io/badge/Express-5-55765C?style=flat-square&logo=express&logoColor=white)](https://expressjs.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-E8DCC8?style=flat-square)](#license)

> **Connect to Skills. Connect to Opportunities.**
> One account, two portals, and local recommendations that start from where you live.

CONNECT is a location-aware learning and employment portal for India. It uses a React 18 + Vite frontend and an Express 5 API with SQLite (`bun:sqlite`). The same frontend can run against the API or in browser **Demo mode**, which is what the static GitHub Pages build uses.

---

## Live application

| What | URL | Notes |
| --- | --- | --- |
| Static preview (UI only) | <https://bindhubvijaya2007-collab.github.io/CONNECT/> | GitHub Pages build. No API is reachable there, so the app uses its browser demo database and shows a **Demo mode** badge. |
| Full-stack app | `[Add your API deployment URL here]` | Needs the Bun/Node API and a database. See [Deployment](#deployment). |

A first visit to the Pages build loads the interface and demo dataset. Accounts, enrolments, assessments and applications are then stored in that browser only. The daily update scheduler, live study-room chat, portal connectors and admin monitoring need the API server.

---

## Features

### Two portals, one account

- **Skill Development Portal**: dashboard, Explore Courses, local skills, assessments, My Learning, career explorer and study rooms.
- **Employment Information Portal**: employment dashboard, jobs, internships, career explorer, applications and entrepreneurship resources.
- Registration and profile use India only: 28 states + 8 union territories, real districts and cities from `src/data/locations.ts`, plus manual village/locality entry.
- Passwords use argon2id hashing (`Bun.password`), sessions use an HttpOnly cookie, and admin routes require the `admin` role.
- The **Study Room** entry appears only in the Skill Development navigation. It is removed from the Employment navigation.

### Explore Courses

- Search by course name, provider, skill, category, Indian district or language.
- Results load 50 at a time with **Load more**, and show matching relevance first.
- Filters include category, state, district, city, provider, fee, duration, level, mode, eligibility, certificate, language and listing type (official link or demo).
- The page also shows up to 50 other courses when a search returns few results, so research never ends on an empty page.
- Course cards and detail pages show provider, description, skills, eligibility, duration, fee, difficulty, language, certificate, registration link, application status and last verified date.
- Official platform links are clearly separated from labelled demo listings.

Current catalogue: **334 courses** bundled — 30 official platform link entries and 304 demo/catalogue entries, including 200 generated demo courses and real-district placements. After the daily duplicate check, 333 remain published; duplicate rows are hidden, not deleted.

### Internships and jobs

- Dedicated **Internships** page and the combined **Jobs & internships** catalogue.
- Internship cards show title, organisation, location, skills, eligibility, duration, stipend, work mode, deadline, application link and availability.
- Jobs and internships show whether they are open, expired or closed, plus the last verified date.
- Listings imported from public sample datasets show their source. Connected portal listings link to the original posting.
- Clear labels separate **portal** (live API sync), **sample-dataset**, **official-link** and **demo** records.
- Current opportunities: **799** bundled records — **350 jobs** and **449 internships**. The daily duplicate check hides exact title + organisation + district duplicates (9 jobs in the current dataset), leaving **342 published jobs** and **449 internships** (791 total).
- External job boards such as LinkedIn, Indeed, NCS, Naukri, TimesJobs and Internshala are offered as official external links. Their live listings need an authorised partner feed; CONNECT does not scrape them and does not invent free APIs.

### Career explorer and roadmaps

- **22 careers**, each with a full roadmap of **14 sections**:
  1. Introduction
  2. Qualifications
  3. Technical skills
  4. Soft skills
  5. Beginner-to-advanced learning sequence
  6. Recommended courses
  7. Free learning resources
  8. Relevant certifications
  9. Practical projects
  10. Internship preparation
  11. Resume and portfolio guidance
  12. Interview preparation
  13. Job application guidance
  14. Career progression
- Resources and certification links point to real public websites. Recommended courses link to matching CONNECT courses.
- Job search links point to official portals such as NCS, LinkedIn, Indeed, Naukri and Internshala.

### Study rooms with live video and chat

- Create a study room with title, subject, description, room type, level, mode, schedule, date and time, and an optional custom meeting link.
- **Video conference**: the in-app room embeds **Jitsi Meet** (`https://meet.jit.si/CONNECT-<roomId>`). Camera, microphone and screen sharing are handled by the Jitsi toolbar and depend on the browser and device permissions.
- **Camera and microphone test**: local preview before joining, using `getUserMedia`. The preview stays on the device.
- **Live group chat and notes**: delivered over Server-Sent Events (SSE) by the API server, with a polling fallback. Messages, questions, notes and resources are supported.
- **Participants list**, join/leave events, host controls to start, schedule or end a session, browser reminders and a copy-room-link action.
- In browser **Demo mode**, chat and session state are stored in the browser and video still needs internet access to Jitsi. In server mode, chat is real-time through the API.

Known limits: Jitsi Meet is a public third-party service; no self-hosted video server or TURN server is included. Video quality and access depend on the network and on Jitsi availability.

### Government platforms

- Curated list of **20 official Indian government platforms**: NITI Aayog, Skill India Digital, National Career Service, PMKVY, NSDC, DGT, Apprenticeship India, eSkill India, DDU-GKY, Startup India, Udyam, MUDRA, SWAYAM, NPTEL, myScheme, Kaushalkar, TNSDC, APSSDC, ASAP Kerala and data.gov.in.
- Each card shows the owner, what a learner can do, and an integration note.
- Government platforms are shown as **official links**, not claimed live API feeds. At the time of writing these platforms do not publish a public self-serve API for course or job listings.
- The one optional connector is for **data.gov.in**. It is disabled until the server operator sets `DATA_GOV_IN_API_KEY` (and optionally resource id and name). The key stays on the server and is never sent to the browser.

### Daily automatic updates and admin monitoring

The API server runs a data-maintenance job once a day around **02:00 local server time**. After a restart it catches up if no run finished in the last 24 hours (5-minute delay by default). An admin can also trigger a run from **Admin → Daily updates**.

Each run:

1. Syncs the bundled course, job and internship catalogue. Seeding is idempotent, so only missing rows are added.
2. Syncs enabled Adzuna or Jooble portals when keys are configured.
3. Marks opportunities **Expired** or **Closed** when the expiry time or ISO deadline has passed. Records are never deleted.
4. Detects duplicate records by exact title + provider (courses) or title + organisation + district (jobs). Duplicates are hidden, not deleted.
5. Checks external registration and application links, limited by `UPDATE_LINK_CHECK_LIMIT`. A link that fails keeps the last verified date and is marked **possibly outdated**.
6. Records the run in `update_runs` with last success, new listings, updated records, expired listings, duplicates hidden, failed connections, verified links, errors and duration.

The **Admin → Daily updates** tab shows the last successful update, new listings, expired listings, updated records, failed API connections, verification status, connected portals, scheduler state and run history with details.

A failed portal or link check never deletes valid records.

### Multilingual interface

- Eight languages: English, Hindi, Kannada, Telugu, Tamil, Malayalam, Marathi and Bengali.
- Language selector in the app sidebar, profile settings, mobile sheet and public header.
- Choice is saved in the browser (`connect.language`) and to the user profile (`PATCH /api/auth/me/language`).
- The core navigation and landing copy use the message catalogue in `src/i18n/translations.ts`.
- A DOM translator (`src/i18n/DomTranslator.tsx`) adds translations for common page labels and actions from `src/i18n/autoPhrases.ts`. It stores original text so switching back to English always restores the page.
- Provider names, institution names, scheme names, course titles and long descriptions stay in their original language. Dynamic descriptions may remain partly English.

### Other pages

- **Local Skills**: 48 trades with local importance, tools, materials, duration and related course/job counts; government platform section included.
- **Skill assessments**: nine assessments scored on the server, with level bands and saved results.
- **My Learning**: lesson checklists, module progress, next lesson and a demo certificate.
- **Entrepreneurship**: official scheme links and business-course links; no invented amounts, deadlines or approvals.
- **Admin console**: statistics, user roles, applications, assessment results, course/job editing, CSV/JSON dataset import, translation editing, job portals and daily-update monitoring.

---

## Technology stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, TypeScript, Vite 5, hash router, CSS custom properties |
| Backend | Bun, Express 5, TypeScript |
| Database | SQLite via `bun:sqlite` (PostgreSQL schema included, driver not wired) |
| Auth | Argon2id password hashing, HttpOnly session cookie |
| Real-time study rooms | Jitsi Meet iframe, Server-Sent Events, `getUserMedia` preview |
| Job portals | Adzuna and Jooble connectors (self-serve API keys) |
| Open data | Optional data.gov.in connector (server-side key) |
| PWA | Manifest, service worker, install prompt (HTTPS only) |

---

## Installation and setup

### Requirements

- **Bun 1.1+** (used by this project), or Node.js 20+ with npm
- Git
- Internet access for Jitsi video rooms, external links and optional job portal APIs
- Optional: Python 3.10+ only for regenerating the evaluation report

```bash
git clone https://github.com/bindhubvijaya2007-collab/CONNECT.git
cd CONNECT
bun install
cp .env.example .env   # optional; edit only if you need keys or custom settings
```

### Run locally

```bash
bun run dev
```

- App: <http://127.0.0.1:5173/CONNECT/>
- API health: <http://127.0.0.1:8787/api/health>

`bun run dev` starts the API and Vite together. Vite proxies `/api` to the API.

Separate terminals:

```bash
bun run dev:server    # API with watch mode
bun run dev:web       # Vite only
```

### Build and run the full app on one origin

```bash
bun run build
bun run start
# open http://127.0.0.1:8787/CONNECT/
```

### Scripts

| Script | What it does |
| --- | --- |
| `bun run dev` | API + Vite with hot reload |
| `bun run dev:server` | API only, watch mode |
| `bun run dev:web` | Vite only |
| `bun run check` | Type-check the app and the server |
| `bun run build` | Type-check, then build `dist/` and `sw.js` |
| `bun run start` | Express API + built app on one origin |
| `bun run preview` | Vite preview of `dist/` (no API) |
| `bun run test:api` | API end-to-end checks against a running API |
| `bun run evaluation` | Rebuild evaluation datasets, metrics and PDF |

### Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Learner | `arya@connect.app` | `connect123` |
| Learner | `rahul@connect.app` | `connect123` |
| Learner | `priya@connect.app` | `connect123` |
| Admin | `admin@connect.app` | `admin123` |

These are seed accounts for demonstration. Passwords are hashed at seed time.

---

## Database

Default file: `server/data/connect.db`. It is created on first start from `server/db/schema.sql`, then seeded with reference data, catalogue data, demo users and learner records. Delete `server/data/` to reset.

Tables added or changed for the latest features:

- `study_rooms`: added `scheduled_at` and `session_status`.
- `study_room_posts`: stores live room chat, questions, notes and resources.
- `update_runs`: stores each daily update result for admin monitoring.
- `job_portals`: stores connected Adzuna/Jooble portal settings and keys server-side.

Existing databases are migrated in place on start by `server/db.ts` (`ALTER TABLE` only when a column is missing), so learner data is kept.

A PostgreSQL schema (`server/db/schema.postgres.sql`) is included for planning, but the running server still uses SQLite. The PostgreSQL driver is not wired in `server/db.ts`.

---

## API overview

Base URL: `/api`. Authentication uses the `connect_session` HttpOnly cookie. Errors use `{ "error": "message" }` with 400, 401, 403, 404, 409, 429 or 500.

### Existing main routes

- **Auth/profile**: `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`, `PATCH /auth/me`, `PATCH /auth/me/language`, `POST /auth/forgot-password`, `POST /auth/reset-password`.
- **Bootstrap/locations/catalogue**: `GET /health`, `GET /bootstrap`, `GET /locations/states`, `GET /locations/states/:state/districts`, `GET /locations/districts/:district/cities`, `GET /courses`, `GET /courses/recommended`, `GET /courses/:id`, `POST /courses/:id/enroll`, `GET /categories`, `GET /providers`, `GET /skills`, `GET /entrepreneurship`, `GET /careers`, `GET /careers/:id`, `GET /languages`, `GET /translations/:language`.
- **Learning**: `GET /assessments`, `GET /assessments/:id`, `POST /assessments/:id/submit`, `GET /paths`, `POST /learning/paths`, `POST /learning/progress`, `POST /saved/courses/:id`, `POST /saved/jobs/:id`, `GET /saved`.
- **Employment**: `GET /jobs`, `GET /jobs/:id`, `GET /applications`, `POST /applications`, `PATCH /applications/:id`, `POST /matching/:jobId`, `GET /schemes`.
- **Admin**: stats, users, applications, results, course/job create/edit/publish, dataset import, location export, translations and exports under `/admin/*`.

### New routes

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/government/platforms` | public | 20 curated official government platforms plus integration mode. |
| `GET` | `/government/open-data` | public | Optional data.gov.in connector status or data. Returns 503 when no key is configured. |
| `GET` | `/rooms` | public | List study rooms. |
| `POST` | `/rooms` | session | Create a study room with optional schedule and custom meeting link. |
| `GET` | `/rooms/:id` | public | Room details, members and recent posts. |
| `POST` | `/rooms/:id/join` | session | Join a room and broadcast presence. |
| `POST` | `/rooms/:id/leave` | session | Leave a room and broadcast presence. |
| `GET` | `/rooms/:id/events` | public | SSE stream for live chat, participants and session status. |
| `POST` | `/rooms/:id/posts` | session | Send a chat message, question, note or resource. |
| `POST` | `/rooms/:id/session` | session (host) | Start, end or schedule a live session. |
| `GET` | `/admin/updates` | admin | Daily-update overview, verification totals, portals, scheduler state and run history. |
| `POST` | `/admin/updates/run` | admin | Run a daily update now. Returns 409 if a run is already active. |
| `GET`/`POST` | `/admin/portals` and related routes | admin | Manage Adzuna/Jooble portal keys and sync. |

---

## Environment variables

Copy `.env.example` to `.env` if you need to change a default. No variable is required for a local demo run. Never put a secret in a `VITE_` variable: Vite bundles it into the browser.

| Variable | Default | Purpose |
| --- | --- | --- |
| `API_PORT` | `8787` | API port (wins over `PORT` locally) |
| `PORT` | — | Port used by hosting providers |
| `NODE_ENV` | — | `production` adds `Secure` to the session cookie |
| `CORS_ORIGIN` | — | Comma-separated origins for a separately hosted UI |
| `DATABASE_FILE` | `server/data/connect.db` | SQLite file path |
| `DATABASE_URL` | — | PostgreSQL connection string (driver not wired yet) |
| `VITE_API_BASE_URL` | — | API origin for a separately hosted frontend |
| `EXPOSE_RESET_TOKEN` | `false` | Local demo only: return the reset token in the API response |
| `SMTP_*`, `MAIL_FROM` | — | Reserved for password-reset email delivery |
| `ADZUNA_APP_ID`, `ADZUNA_APP_KEY` | — | Optional Adzuna India job portal API credentials |
| `ADZUNA_WHAT`, `ADZUNA_WHERE` | `jobs`, `India` | Adzuna search terms |
| `JOOBLE_API_KEY` | — | Optional Jooble India API key |
| `JOOBLE_KEYWORDS`, `JOOBLE_LOCATION` | `jobs`, `India` | Jooble search terms |
| `JOOBLE_BASE_URL` | `https://in.jooble.org/api` | Jooble endpoint |
| `DATA_GOV_IN_API_KEY` | — | Optional data.gov.in API key (server-side only) |
| `DATA_GOV_IN_RESOURCE_ID` | sample resource id | Optional data.gov.in resource |
| `DATA_GOV_IN_RESOURCE_NAME` | label | Display name for the configured resource |
| `SCHEDULER_ENABLED` | `true` | Set `false` to disable the daily update schedule |
| `SCHEDULER_CATCHUP_DELAY_MS` | `300000` | Delay before the post-restart catch-up run (minimum 10 seconds) |
| `UPDATE_LINK_CHECK_LIMIT` | `30` | Maximum unique external links checked per run |

In production, store secrets in the hosting provider's environment settings. Portal keys can also be entered from **Admin → Job portals**; they are stored in the server database and never returned to the browser.

---

## API integrations and verification status

| Integration | Type | Status |
| --- | --- | --- |
| Adzuna India | Live job API connector | Implemented; needs your `ADZUNA_APP_ID` and `ADZUNA_APP_KEY`. No key is bundled. |
| Jooble India | Live job API connector | Implemented; needs your `JOOBLE_API_KEY`. No key is bundled. |
| data.gov.in | Optional open-data API connector | Implemented and disabled by default; needs `DATA_GOV_IN_API_KEY`. |
| LinkedIn, Indeed, NCS, Naukri, TimesJobs, Internshala | Official external links + labelled sample datasets | Links work. Live listings need authorised partner access; no scraping. |
| Government platforms (NITI Aayog, Skill India Digital, NCS and others) | Curated official links | No public self-serve API is claimed. |
| Jitsi Meet | Embedded video conference | Used for live video, audio and screen sharing. Requires internet and browser permissions. |
| Translation | Offline catalogue + DOM translator | No external translation service or API key is used. |

The repository does **not** contain real Adzuna, Jooble or data.gov.in keys. Those live connectors are implemented but have not been tested against live provider accounts in this workspace.

---

## Automation schedule

- **Schedule**: daily around 02:00 local server time (`startScheduler()` in `server/scheduler.ts`).
- **Catch-up**: if no update run exists in the last 24 hours, a run starts shortly after server boot (`SCHEDULER_CATCHUP_DELAY_MS`, default 5 minutes).
- **Manual run**: **Admin → Daily updates → Run update now**, or `POST /api/admin/updates/run`.
- **Recorded history**: every run is saved in `update_runs` and shown in the admin table.
- **Failure rule**: failed sources keep existing records. External links that fail are marked `linkStatus: "unreachable"` and detail pages show a “possibly outdated” warning. Records are not deleted.

The scheduler runs only while the API server process is running. Static GitHub Pages cannot run it.

---

## Testing

```bash
bun run check          # app + server type-check
bun run build          # production build
bun run dev:server     # terminal A
bun run test:api       # terminal B — API checks
```

`scripts/api-test.ts` covers health, locations, login and cookies, bootstrap, filters, assessments, enrolment, progress, applications, skill matching, admin access, translations, registration, language saving and dataset import.

Manual checks with the full app:

1. Sign in as `arya@connect.app` and open the dashboard.
2. Open **Explore Courses**, search for a skill or district, load more results and open a course detail.
3. Open **Internships**, check counts and filters, then open one internship.
4. Open **Jobs**, search and open a detail page; check the original application link where present.
5. Open **Study rooms**, create a room, join, test camera/mic and send a chat message in a second browser window.
6. Open **Career explorer**, pick a career and check all 14 roadmap sections.
7. Open **Local skills**, scroll to the government platforms section and open a link.
8. Sign in as `admin@connect.app`, open **Daily updates**, run an update and inspect the history and totals.
9. Change the language in the sidebar or public header; check the navigation and page labels, then switch back to English.
10. Stop the API and reload: the app shows **Demo mode** and keeps working from browser storage.

---

## Evaluation report

| Item | Location |
| --- | --- |
| PDF report | [`docs/evaluation/CONNECT_Evaluation_Report.pdf`](docs/evaluation/CONNECT_Evaluation_Report.pdf) |
| Training dataset (500 records, 33 columns) | [`docs/evaluation/connect_training_dataset.csv`](docs/evaluation/connect_training_dataset.csv) |
| Testing dataset (500 records, 33 columns) | [`docs/evaluation/connect_testing_dataset.csv`](docs/evaluation/connect_testing_dataset.csv) |
| Test results with predictions | [`docs/evaluation/connect_test_results.csv`](docs/evaluation/connect_test_results.csv) |
| Metrics and metadata | [`docs/evaluation/evaluation_summary.json`](docs/evaluation/evaluation_summary.json) |
| Pipeline source | [`scripts/evaluation/`](scripts/evaluation/) |

Headline results on 500 held-out synthetic records: accuracy **77.0%**, precision **0.790**, recall **0.907**, F1 **0.845**, ROC-AUC **0.779**. The evaluation data is synthetic. These results test the evaluation pipeline and are not evidence of real-world placement outcomes.

Regenerate:

```bash
python -m pip install -r scripts/evaluation/requirements.txt
bun run evaluation
```

---

## Deployment

### Full stack (API + app, recommended)

The API serves the built app, so one service is enough.

1. Push the repository to GitHub.
2. Create a service on a host that runs Bun or Node (Render, Railway, Fly.io, a VPS).
3. Build command: `bun install && bun run build`.
4. Start command: `bun run start`.
5. Set `NODE_ENV=production`. Most hosts set `PORT` for you; the server honours it.
6. Set optional secrets (`ADZUNA_*`, `JOOBLE_API_KEY`, `DATA_GOV_IN_API_KEY`) in the host's environment settings, never in git.
7. Open `https://<host>/CONNECT/`.

The session cookie is HttpOnly and `Secure` in production. If the UI is on another origin, set `CORS_ORIGIN` and `VITE_API_BASE_URL` and rebuild.

### Static preview (GitHub Pages, already configured)

`vite.config.ts` sets `base: '/CONNECT/'`, and `.github/workflows/deploy.yml` builds and publishes `dist/` on every push to `main`. In **Settings → Pages → Build and deployment**, set the source to **GitHub Actions**.

The Pages build has no API, so it runs in **Demo mode**. Study-room chat uses browser storage, the daily scheduler does not run, and admin update monitoring is unavailable. Video rooms still open Jitsi Meet in the browser.

### PWA

The manifest, icons, service worker, install prompt and splash screen are included. Install on Android/desktop from an HTTPS site; on iPhone/iPad use **Share → Add to Home Screen**. API responses are never cached.

---

## Limitations and demo-data disclaimer

- **Course, provider, job, employer, stipend and learner records are illustrative demonstration data** unless a card explicitly shows an official platform link, a sample dataset source or a connected portal source.
- Locations use real Indian states, districts and cities. A local match does not mean a real training centre, employer or vacancy exists there.
- The running backend uses **SQLite**. The PostgreSQL schema is provided, but the PostgreSQL driver is not wired in `server/db.ts`.
- No real Adzuna, Jooble or data.gov.in key is bundled. Those live connectors are implemented but not tested against real provider accounts here.
- LinkedIn, Indeed, NCS and other boards do not offer free self-serve job APIs. They are provided as official links and labelled sample data; live feeds need authorised partner access.
- Jitsi Meet is a public third-party service. Video rooms need internet, browser camera/microphone permission and an available Jitsi service. No self-hosted video server or TURN server is included.
- Password-reset email is not sent. Tokens are stored and the flow is ready for an SMTP provider.
- Translation covers navigation, landing copy and common interface labels. Long body copy, dynamic generated descriptions and data records remain mostly English.
- The static GitHub Pages build runs in Demo mode with browser storage; the API scheduler, SSE chat and admin monitoring need the full-stack server.
- No push notifications, SMS, payments or employer accounts.
- Assessment and skill-match results are indicative educational signals, not certification or a hiring decision.

---

## Team and credits

| Role | Name | Contact |
| --- | --- | --- |
| Project lead and developer | _Your name_ | _your.email@example.com_ |
| Frontend developer | _Team member_ | _email_ |
| Backend and database | _Team member_ | _email_ |
| UI/UX and research | _Team member_ | _email_ |
| Guide / mentor | _Guide's name_ | _email_ |
| Institution | _College / Department_ | — |

Acknowledgements: Fraunces and Inter typefaces; terminology follows Skill India Digital, NSDC, DGT and the National Career Service; location structure follows Census of India and data.gov.in; scheme references point to official Government of India portals.

## License

MIT License — Copyright (c) 2026 CONNECT project contributors.

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: the above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

---

<p align="center">
  <strong>CONNECT</strong> · Connect to Skills. Connect to Opportunities.<br />
  React · TypeScript · Vite · Express · SQLite / PostgreSQL
</p>
