-- CONNECT database schema (SQLite dialect, used by the local Bun server).
-- The PostgreSQL equivalent is in schema.postgres.sql; the tables, keys and
-- indexes are intentionally the same so a migration is a data copy.

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS roles (
  id          INTEGER PRIMARY KEY,
  name        TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS languages (
  code        TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  native_name TEXT NOT NULL,
  is_default  INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS translations (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  language    TEXT NOT NULL REFERENCES languages(code) ON DELETE CASCADE,
  namespace   TEXT NOT NULL DEFAULT 'ui',
  key         TEXT NOT NULL,
  value       TEXT NOT NULL,
  UNIQUE (language, namespace, key)
);
CREATE INDEX IF NOT EXISTS idx_translations_lang ON translations(language);

CREATE TABLE IF NOT EXISTS states (
  id    INTEGER PRIMARY KEY AUTOINCREMENT,
  name  TEXT NOT NULL UNIQUE,
  type  TEXT NOT NULL CHECK (type IN ('State', 'Union Territory'))
);

CREATE TABLE IF NOT EXISTS districts (
  id       INTEGER PRIMARY KEY AUTOINCREMENT,
  state_id INTEGER NOT NULL REFERENCES states(id) ON DELETE CASCADE,
  name     TEXT NOT NULL,
  UNIQUE (state_id, name)
);
CREATE INDEX IF NOT EXISTS idx_districts_state ON districts(state_id);

CREATE TABLE IF NOT EXISTS cities (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  district_id INTEGER NOT NULL REFERENCES districts(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  UNIQUE (district_id, name)
);
CREATE INDEX IF NOT EXISTS idx_cities_district ON cities(district_id);

CREATE TABLE IF NOT EXISTS categories (
  id    INTEGER PRIMARY KEY AUTOINCREMENT,
  name  TEXT NOT NULL UNIQUE,
  grp   TEXT NOT NULL,
  blurb TEXT
);

CREATE TABLE IF NOT EXISTS providers (
  id   INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  kind TEXT DEFAULT 'Training provider'
);

CREATE TABLE IF NOT EXISTS users (
  id            TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  phone         TEXT NOT NULL,
  country       TEXT NOT NULL DEFAULT 'India',
  state         TEXT,
  district      TEXT,
  city          TEXT,
  village       TEXT,
  education     TEXT,
  language      TEXT NOT NULL DEFAULT 'en' REFERENCES languages(code),
  role_id       INTEGER NOT NULL REFERENCES roles(id),
  created_at    INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

CREATE TABLE IF NOT EXISTS user_skills (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  skill   TEXT NOT NULL,
  PRIMARY KEY (user_id, skill)
);

CREATE TABLE IF NOT EXISTS user_interests (
  user_id  TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  interest TEXT NOT NULL,
  PRIMARY KEY (user_id, interest)
);

CREATE TABLE IF NOT EXISTS courses (
  id           TEXT PRIMARY KEY,
  title        TEXT NOT NULL,
  category     TEXT NOT NULL,
  provider     TEXT NOT NULL,
  state        TEXT,
  district     TEXT,
  city         TEXT,
  mode         TEXT NOT NULL,
  fee          REAL NOT NULL DEFAULT 0,
  weeks        INTEGER NOT NULL DEFAULT 1,
  level        TEXT NOT NULL,
  eligibility  TEXT,
  certificate  INTEGER NOT NULL DEFAULT 1,
  published    INTEGER NOT NULL DEFAULT 1,
  source       TEXT NOT NULL DEFAULT 'CONNECT demo dataset',
  updated_at   INTEGER NOT NULL,
  payload      TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_courses_state_district ON courses(state, district);
CREATE INDEX IF NOT EXISTS idx_courses_category ON courses(category);
CREATE INDEX IF NOT EXISTS idx_courses_fee ON courses(fee);

CREATE TABLE IF NOT EXISTS learning_paths (
  id       TEXT PRIMARY KEY,
  name     TEXT NOT NULL,
  category TEXT NOT NULL,
  blurb    TEXT
);

CREATE TABLE IF NOT EXISTS path_modules (
  id       INTEGER PRIMARY KEY AUTOINCREMENT,
  path_id  TEXT NOT NULL REFERENCES learning_paths(id) ON DELETE CASCADE,
  position INTEGER NOT NULL,
  title    TEXT NOT NULL,
  level    TEXT NOT NULL,
  summary  TEXT
);
CREATE INDEX IF NOT EXISTS idx_path_modules_path ON path_modules(path_id);

CREATE TABLE IF NOT EXISTS path_lessons (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  module_id INTEGER NOT NULL REFERENCES path_modules(id) ON DELETE CASCADE,
  position  INTEGER NOT NULL,
  title     TEXT NOT NULL,
  kind      TEXT NOT NULL,
  minutes   INTEGER NOT NULL DEFAULT 20
);
CREATE INDEX IF NOT EXISTS idx_path_lessons_module ON path_lessons(module_id);

CREATE TABLE IF NOT EXISTS enrollments (
  id         TEXT PRIMARY KEY,
  user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  ref_type   TEXT NOT NULL CHECK (ref_type IN ('course', 'path')),
  ref_id     TEXT NOT NULL,
  level      TEXT,
  started_at INTEGER NOT NULL,
  UNIQUE (user_id, ref_type, ref_id)
);
CREATE INDEX IF NOT EXISTS idx_enrollments_user ON enrollments(user_id);

CREATE TABLE IF NOT EXISTS lesson_progress (
  enrollment_id TEXT NOT NULL REFERENCES enrollments(id) ON DELETE CASCADE,
  module_index  INTEGER NOT NULL,
  lesson_index  INTEGER NOT NULL,
  completed_at  INTEGER NOT NULL,
  PRIMARY KEY (enrollment_id, module_index, lesson_index)
);

CREATE TABLE IF NOT EXISTS saved_courses (
  user_id   TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id TEXT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  saved_at  INTEGER NOT NULL,
  PRIMARY KEY (user_id, course_id)
);

CREATE TABLE IF NOT EXISTS viewed_courses (
  user_id   TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id TEXT NOT NULL,
  viewed_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, course_id)
);

CREATE TABLE IF NOT EXISTS assessments (
  id       TEXT PRIMARY KEY,
  name     TEXT NOT NULL,
  category TEXT NOT NULL,
  blurb    TEXT,
  minutes  INTEGER NOT NULL DEFAULT 5,
  outcomes TEXT
);

CREATE TABLE IF NOT EXISTS assessment_questions (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  assessment_id TEXT NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
  position      INTEGER NOT NULL,
  prompt        TEXT NOT NULL,
  options       TEXT NOT NULL,
  answer        INTEGER NOT NULL,
  note          TEXT,
  area          TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_questions_assessment ON assessment_questions(assessment_id);

CREATE TABLE IF NOT EXISTS assessment_results (
  id            TEXT PRIMARY KEY,
  user_id       TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  assessment_id TEXT NOT NULL,
  score         INTEGER NOT NULL,
  total         INTEGER NOT NULL,
  pct           INTEGER NOT NULL,
  level         TEXT NOT NULL,
  strengths     TEXT NOT NULL,
  improvements  TEXT NOT NULL,
  taken_at      INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_results_user ON assessment_results(user_id, taken_at);

CREATE TABLE IF NOT EXISTS organizations (
  id   TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS jobs (
  id           TEXT PRIMARY KEY,
  kind         TEXT NOT NULL CHECK (kind IN ('job', 'internship')),
  title        TEXT NOT NULL,
  org          TEXT NOT NULL,
  category     TEXT NOT NULL,
  state        TEXT,
  district     TEXT,
  city         TEXT,
  work_mode    TEXT NOT NULL,
  employment   TEXT NOT NULL,
  salary_min   REAL NOT NULL DEFAULT 0,
  qualification TEXT,
  experience   TEXT,
  deadline     TEXT,
  published    INTEGER NOT NULL DEFAULT 1,
  source       TEXT NOT NULL DEFAULT 'CONNECT demo dataset',
  updated_at   INTEGER NOT NULL,
  payload      TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_jobs_state_district ON jobs(state, district);
CREATE INDEX IF NOT EXISTS idx_jobs_category ON jobs(category);
CREATE INDEX IF NOT EXISTS idx_jobs_kind ON jobs(kind);

CREATE TABLE IF NOT EXISTS applications (
  id             TEXT PRIMARY KEY,
  user_id        TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  opportunity_id TEXT NOT NULL,
  note           TEXT NOT NULL DEFAULT '',
  status         TEXT NOT NULL DEFAULT 'Submitted',
  applied_at     INTEGER NOT NULL,
  UNIQUE (user_id, opportunity_id)
);
CREATE INDEX IF NOT EXISTS idx_applications_user ON applications(user_id);
CREATE INDEX IF NOT EXISTS idx_applications_status ON applications(status);

CREATE TABLE IF NOT EXISTS saved_opportunities (
  user_id        TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  opportunity_id TEXT NOT NULL,
  saved_at       INTEGER NOT NULL,
  PRIMARY KEY (user_id, opportunity_id)
);

CREATE TABLE IF NOT EXISTS careers (
  id         TEXT PRIMARY KEY,
  title      TEXT NOT NULL,
  category   TEXT NOT NULL,
  updated_at INTEGER NOT NULL,
  payload    TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS entrepreneurship_resources (
  id          TEXT PRIMARY KEY,
  title       TEXT NOT NULL,
  category    TEXT NOT NULL,
  summary     TEXT NOT NULL,
  eligibility TEXT,
  reference   TEXT,
  kind        TEXT NOT NULL DEFAULT 'resource'
);

CREATE TABLE IF NOT EXISTS schemes (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  summary     TEXT NOT NULL,
  eligibility TEXT,
  reference   TEXT NOT NULL,
  level       TEXT NOT NULL DEFAULT 'Central'
);

CREATE TABLE IF NOT EXISTS password_resets (
  id         TEXT PRIMARY KEY,
  user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at INTEGER NOT NULL,
  used_at    INTEGER
);

CREATE TABLE IF NOT EXISTS sessions (
  id         TEXT PRIMARY KEY,
  user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);

CREATE TABLE IF NOT EXISTS local_skills (
  id               TEXT PRIMARY KEY,
  name             TEXT NOT NULL,
  category         TEXT NOT NULL,
  region           TEXT,
  states           TEXT NOT NULL DEFAULT '[]',
  description      TEXT NOT NULL,
  importance       TEXT,
  applications     TEXT NOT NULL DEFAULT '[]',
  materials        TEXT NOT NULL DEFAULT '[]',
  tools            TEXT NOT NULL DEFAULT '[]',
  duration         TEXT,
  level            TEXT NOT NULL DEFAULT 'Beginner',
  related_category TEXT,
  updated_at       INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_local_skills_category ON local_skills(category);

CREATE TABLE IF NOT EXISTS learning_resources (
  id          TEXT PRIMARY KEY,
  title       TEXT NOT NULL,
  description TEXT NOT NULL,
  category    TEXT NOT NULL,
  topic       TEXT NOT NULL,
  url         TEXT NOT NULL,
  source      TEXT NOT NULL,
  kind        TEXT NOT NULL DEFAULT 'Tutorial',
  level       TEXT NOT NULL DEFAULT 'Beginner',
  updated_at  INTEGER NOT NULL,
  published   INTEGER NOT NULL DEFAULT 1
);
CREATE INDEX IF NOT EXISTS idx_resources_category ON learning_resources(category);
CREATE INDEX IF NOT EXISTS idx_resources_topic ON learning_resources(topic);

CREATE TABLE IF NOT EXISTS dataset_imports (
  id         TEXT PRIMARY KEY,
  dataset    TEXT NOT NULL,
  format     TEXT NOT NULL,
  source     TEXT,
  total      INTEGER NOT NULL DEFAULT 0,
  imported   INTEGER NOT NULL DEFAULT 0,
  skipped    INTEGER NOT NULL DEFAULT 0,
  errors     TEXT NOT NULL DEFAULT '[]',
  created_at INTEGER NOT NULL,
  created_by TEXT
);
CREATE INDEX IF NOT EXISTS idx_imports_created ON dataset_imports(created_at);

-- Connected job portals. API keys are stored server-side only; the admin API
-- returns a masked hint and never sends the key back to the browser.
CREATE TABLE IF NOT EXISTS job_portals (
  id           TEXT PRIMARY KEY,
  name         TEXT NOT NULL,
  provider     TEXT NOT NULL CHECK (provider IN ('adzuna', 'jooble')),
  api_key      TEXT NOT NULL DEFAULT '',
  app_id       TEXT NOT NULL DEFAULT '',
  keywords     TEXT NOT NULL DEFAULT 'jobs',
  location     TEXT NOT NULL DEFAULT 'India',
  enabled      INTEGER NOT NULL DEFAULT 1,
  last_sync_at INTEGER,
  last_status  TEXT,
  last_message TEXT,
  created_at   INTEGER NOT NULL,
  updated_at   INTEGER NOT NULL
);

-- Public study rooms. Any signed-in learner can create a room, teach in it or
-- join an existing room; the room list and room pages are readable by anyone.
CREATE TABLE IF NOT EXISTS study_rooms (
  id          TEXT PRIMARY KEY,
  title       TEXT NOT NULL,
  subject     TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  level       TEXT NOT NULL DEFAULT 'All levels',
  mode        TEXT NOT NULL DEFAULT 'Online',
  schedule    TEXT NOT NULL DEFAULT 'Flexible',
  meet_url    TEXT,
  host_id     TEXT,
  host_name   TEXT NOT NULL,
  host_role   TEXT NOT NULL DEFAULT 'Teacher',
  scheduled_at INTEGER,
  session_status TEXT NOT NULL DEFAULT 'scheduled',
  created_at  INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_study_rooms_created ON study_rooms(created_at);

CREATE TABLE IF NOT EXISTS study_room_members (
  room_id    TEXT NOT NULL REFERENCES study_rooms(id) ON DELETE CASCADE,
  member_key TEXT NOT NULL,
  name       TEXT NOT NULL,
  role       TEXT NOT NULL DEFAULT 'Learner',
  joined_at  INTEGER NOT NULL,
  PRIMARY KEY (room_id, member_key)
);

CREATE TABLE IF NOT EXISTS study_room_posts (
  id          TEXT PRIMARY KEY,
  room_id     TEXT NOT NULL REFERENCES study_rooms(id) ON DELETE CASCADE,
  author_key  TEXT,
  author_name TEXT NOT NULL,
  kind        TEXT NOT NULL DEFAULT 'Message',
  body        TEXT NOT NULL,
  created_at  INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_study_room_posts_room ON study_room_posts(room_id, created_at);

-- Daily data-maintenance runs. Each run records what the scheduler changed so
-- the admin monitoring dashboard can show the last success, new listings,
-- expired listings, updated records and failed connections.
CREATE TABLE IF NOT EXISTS update_runs (
  id                TEXT PRIMARY KEY,
  started_at        INTEGER NOT NULL,
  finished_at       INTEGER,
  trigger           TEXT NOT NULL DEFAULT 'scheduled',
  status            TEXT NOT NULL DEFAULT 'running',
  total_courses     INTEGER NOT NULL DEFAULT 0,
  total_jobs        INTEGER NOT NULL DEFAULT 0,
  new_listings      INTEGER NOT NULL DEFAULT 0,
  updated_records   INTEGER NOT NULL DEFAULT 0,
  expired_listings  INTEGER NOT NULL DEFAULT 0,
  duplicates_removed INTEGER NOT NULL DEFAULT 0,
  failed_connections INTEGER NOT NULL DEFAULT 0,
  verified_links    INTEGER NOT NULL DEFAULT 0,
  summary           TEXT NOT NULL DEFAULT '{}',
  errors            TEXT NOT NULL DEFAULT '[]'
);
CREATE INDEX IF NOT EXISTS idx_update_runs_started ON update_runs(started_at);
