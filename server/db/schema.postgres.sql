-- CONNECT database schema — PostgreSQL dialect.
--
-- The running development server uses SQLite (server/db/schema.sql) because it
-- needs no database service. This file is the same structure for PostgreSQL:
-- create a database, run this file once, then point DATABASE_URL at it.
--
--   createdb connect
--   psql connect -f server/db/schema.postgres.sql
--
-- Table names, keys and indexes match the SQLite schema, so data moves with a
-- straight copy (for example with pgloader or a short export script).

BEGIN;

CREATE TABLE IF NOT EXISTS roles (
  id    SERIAL PRIMARY KEY,
  name  TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS languages (
  code        TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  native_name TEXT NOT NULL,
  is_default  INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS translations (
  id          SERIAL PRIMARY KEY,
  language    TEXT NOT NULL REFERENCES languages(code) ON DELETE CASCADE,
  namespace   TEXT NOT NULL DEFAULT 'ui',
  key         TEXT NOT NULL,
  value       TEXT NOT NULL,
  UNIQUE (language, namespace, key)
);
CREATE INDEX IF NOT EXISTS idx_translations_lang ON translations(language);

CREATE TABLE IF NOT EXISTS states (
  id    SERIAL PRIMARY KEY,
  name  TEXT NOT NULL UNIQUE,
  type  TEXT NOT NULL CHECK (type IN ('State', 'Union Territory'))
);

CREATE TABLE IF NOT EXISTS districts (
  id       SERIAL PRIMARY KEY,
  state_id INTEGER NOT NULL REFERENCES states(id) ON DELETE CASCADE,
  name     TEXT NOT NULL,
  UNIQUE (state_id, name)
);
CREATE INDEX IF NOT EXISTS idx_districts_state ON districts(state_id);

CREATE TABLE IF NOT EXISTS cities (
  id          SERIAL PRIMARY KEY,
  district_id INTEGER NOT NULL REFERENCES districts(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  UNIQUE (district_id, name)
);
CREATE INDEX IF NOT EXISTS idx_cities_district ON cities(district_id);

CREATE TABLE IF NOT EXISTS categories (
  id    SERIAL PRIMARY KEY,
  name  TEXT NOT NULL UNIQUE,
  grp   TEXT NOT NULL,
  blurb TEXT
);

CREATE TABLE IF NOT EXISTS providers (
  id   SERIAL PRIMARY KEY,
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
  created_at    BIGINT NOT NULL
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
  id          TEXT PRIMARY KEY,
  title       TEXT NOT NULL,
  category    TEXT NOT NULL,
  provider    TEXT NOT NULL,
  state       TEXT,
  district    TEXT,
  city        TEXT,
  mode        TEXT NOT NULL,
  fee         NUMERIC NOT NULL DEFAULT 0,
  weeks       INTEGER NOT NULL DEFAULT 1,
  level       TEXT NOT NULL,
  eligibility TEXT,
  certificate INTEGER NOT NULL DEFAULT 1,
  published   INTEGER NOT NULL DEFAULT 1,
  source      TEXT NOT NULL DEFAULT 'CONNECT demo dataset',
  updated_at  BIGINT NOT NULL,
  payload     JSONB NOT NULL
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
  id       SERIAL PRIMARY KEY,
  path_id  TEXT NOT NULL REFERENCES learning_paths(id) ON DELETE CASCADE,
  position INTEGER NOT NULL,
  title    TEXT NOT NULL,
  level    TEXT NOT NULL,
  summary  TEXT
);
CREATE INDEX IF NOT EXISTS idx_path_modules_path ON path_modules(path_id);

CREATE TABLE IF NOT EXISTS path_lessons (
  id        SERIAL PRIMARY KEY,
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
  started_at BIGINT NOT NULL,
  UNIQUE (user_id, ref_type, ref_id)
);
CREATE INDEX IF NOT EXISTS idx_enrollments_user ON enrollments(user_id);

CREATE TABLE IF NOT EXISTS lesson_progress (
  enrollment_id TEXT NOT NULL REFERENCES enrollments(id) ON DELETE CASCADE,
  module_index  INTEGER NOT NULL,
  lesson_index  INTEGER NOT NULL,
  completed_at  BIGINT NOT NULL,
  PRIMARY KEY (enrollment_id, module_index, lesson_index)
);

CREATE TABLE IF NOT EXISTS saved_courses (
  user_id   TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id TEXT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  saved_at  BIGINT NOT NULL,
  PRIMARY KEY (user_id, course_id)
);

CREATE TABLE IF NOT EXISTS viewed_courses (
  user_id   TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id TEXT NOT NULL,
  viewed_at BIGINT NOT NULL,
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
  id            SERIAL PRIMARY KEY,
  assessment_id TEXT NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
  position      INTEGER NOT NULL,
  prompt        TEXT NOT NULL,
  options       JSONB NOT NULL,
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
  strengths     JSONB NOT NULL,
  improvements  JSONB NOT NULL,
  taken_at      BIGINT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_results_user ON assessment_results(user_id, taken_at);

CREATE TABLE IF NOT EXISTS organizations (
  id   TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS jobs (
  id            TEXT PRIMARY KEY,
  kind          TEXT NOT NULL CHECK (kind IN ('job', 'internship')),
  title         TEXT NOT NULL,
  org           TEXT NOT NULL,
  category      TEXT NOT NULL,
  state         TEXT,
  district      TEXT,
  city          TEXT,
  work_mode     TEXT NOT NULL,
  employment    TEXT NOT NULL,
  salary_min    NUMERIC NOT NULL DEFAULT 0,
  qualification TEXT,
  experience    TEXT,
  deadline      TEXT,
  published     INTEGER NOT NULL DEFAULT 1,
  source        TEXT NOT NULL DEFAULT 'CONNECT demo dataset',
  updated_at    BIGINT NOT NULL,
  payload       JSONB NOT NULL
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
  applied_at     BIGINT NOT NULL,
  UNIQUE (user_id, opportunity_id)
);
CREATE INDEX IF NOT EXISTS idx_applications_user ON applications(user_id);
CREATE INDEX IF NOT EXISTS idx_applications_status ON applications(status);

CREATE TABLE IF NOT EXISTS saved_opportunities (
  user_id        TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  opportunity_id TEXT NOT NULL,
  saved_at       BIGINT NOT NULL,
  PRIMARY KEY (user_id, opportunity_id)
);

CREATE TABLE IF NOT EXISTS careers (
  id         TEXT PRIMARY KEY,
  title      TEXT NOT NULL,
  category   TEXT NOT NULL,
  updated_at BIGINT NOT NULL,
  payload    JSONB NOT NULL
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
  expires_at BIGINT NOT NULL,
  used_at    BIGINT
);

CREATE TABLE IF NOT EXISTS sessions (
  id         TEXT PRIMARY KEY,
  user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  created_at BIGINT NOT NULL,
  expires_at BIGINT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);

INSERT INTO roles (id, name) VALUES (1, 'learner'), (2, 'admin')
  ON CONFLICT (id) DO NOTHING;
INSERT INTO languages (code, name, native_name, is_default) VALUES
  ('en', 'English', 'English', 1),
  ('hi', 'Hindi', 'हिन्दी', 0),
  ('kn', 'Kannada', 'ಕನ್ನಡ', 0),
  ('te', 'Telugu', 'తెలుగు', 0),
  ('ta', 'Tamil', 'தமிழ்', 0),
  ('ml', 'Malayalam', 'മലയാളം', 0),
  ('mr', 'Marathi', 'मराठी', 0),
  ('bn', 'Bengali', 'বাংলা', 0)
  ON CONFLICT (code) DO NOTHING;

COMMIT;

-- Local skill directory (also present in schema.sql)
CREATE TABLE IF NOT EXISTS local_skills (
  id               TEXT PRIMARY KEY,
  name             TEXT NOT NULL,
  category         TEXT NOT NULL,
  region           TEXT,
  description      TEXT NOT NULL,
  importance       TEXT,
  applications     JSONB NOT NULL DEFAULT '[]',
  materials        JSONB NOT NULL DEFAULT '[]',
  tools            JSONB NOT NULL DEFAULT '[]',
  duration         TEXT,
  level            TEXT NOT NULL DEFAULT 'Beginner',
  related_category TEXT,
  updated_at       BIGINT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_local_skills_category ON local_skills(category);
