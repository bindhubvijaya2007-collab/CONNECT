import { randomBytes, createHash } from 'node:crypto'
import { Router } from 'express'
import {
  clearSessionCookie,
  createSession,
  destroySession,
  hashPassword,
  rateLimit,
  readToken,
  resetRateLimit,
  sessionUser,
  setSessionCookie,
  verifyPassword,
  type SessionUser,
} from '../auth.ts'
import { row, rows, run } from '../db.ts'
import { asyncRoute, email as parseEmail, fail, optionalStr, phone as parsePhone, str, stringList } from '../http.ts'
import { apiUser, learnerFor, type SessionUserRow } from '../serialize.ts'
import { isLanguage } from '../../src/i18n/translations.ts'

export const authRouter = Router()

const EDUCATIONS = [
  'No formal qualification',
  '10th pass',
  '12th pass',
  'ITI / Diploma',
  'Graduate',
  'Post graduate',
]

function userRowById(id: string): SessionUserRow | null {
  return row<SessionUserRow>(
    `SELECT u.id, u.name, u.email, u.phone, u.country, u.state, u.district, u.city, u.village,
            u.education, u.language, r.name AS role, u.created_at
       FROM users u JOIN roles r ON r.id = u.role_id WHERE u.id = ?`,
    id,
  )
}

function checkState(state: string): void {
  if (!row('SELECT 1 AS ok FROM states WHERE name = ?', state)) fail(400, 'Choose a valid Indian state or union territory.')
}

function checkDistrict(state: string, district: string): void {
  const found = row<{ ok: number }>(
    'SELECT 1 AS ok FROM districts d JOIN states s ON s.id = d.state_id WHERE s.name = ? AND d.name = ?',
    state,
    district,
  )
  if (!found) fail(400, 'Choose a district that belongs to the selected state.')
}

function checkCity(state: string, district: string, city: string): void {
  const found = row<{ ok: number }>(
    `SELECT 1 AS ok FROM cities c
       JOIN districts d ON d.id = c.district_id
       JOIN states s ON s.id = d.state_id
      WHERE s.name = ? AND d.name = ? AND c.name = ?`,
    state,
    district,
    city,
  )
  if (!found) fail(400, 'Choose a city or town that belongs to the selected district.')
}

authRouter.post(
  '/register',
  asyncRoute(async (req, res) => {
    const body = req.body ?? {}
    if (!rateLimit(`register:${req.ip}`, 20)) fail(429, 'Too many attempts. Try again in a few minutes.')

    const name = str(body.name, 'Full name', { min: 2, max: 80 })
    const email = parseEmail(body.email)
    const phone = parsePhone(body.phone)
    const password = str(body.password, 'Password', { min: 8, max: 200 })
    const country = (optionalStr(body.country, 'Country', 60) ?? 'India').trim()
    if (country !== 'India') fail(400, 'India is the only country available at the moment.')

    const state = str(body.state, 'State', { min: 2, max: 80 })
    const district = str(body.district, 'District', { min: 2, max: 80 })
    const city = optionalStr(body.city ?? body.location, 'City or town', 80)
    const village = optionalStr(body.village ?? body.location, 'Village or locality', 120)
    const education = EDUCATIONS.includes(String(body.education)) ? String(body.education) : 'No formal qualification'
    const language = isLanguage(body.language) ? body.language : 'en'
    const interests = stringList(body.interests, 'Interests')
    const skills = stringList(body.skills, 'Skills')

    checkState(state)
    checkDistrict(state, district)
    if (city) checkCity(state, district, city)

    if (row('SELECT 1 AS ok FROM users WHERE email = ?', email)) {
      fail(409, 'An account with this email already exists. Try signing in.')
    }

    const id = `u-${randomBytes(8).toString('hex')}`
    const hash = await hashPassword(password)

    run(
      `INSERT INTO users (id, name, email, password_hash, phone, country, state, district, city, village, education, language, role_id, created_at)
       VALUES (?, ?, ?, ?, ?, 'India', ?, ?, ?, ?, ?, ?, 1, ?)`,
      id,
      name,
      email,
      hash,
      phone,
      state,
      district,
      city,
      village,
      education,
      language,
      Date.now(),
    )
    skills.forEach((skill) => run('INSERT INTO user_skills (user_id, skill) VALUES (?, ?)', id, skill))
    interests.forEach((interest) => run('INSERT INTO user_interests (user_id, interest) VALUES (?, ?)', id, interest))

    const { token, expiresAt } = createSession(id)
    setSessionCookie(res, token, expiresAt - Date.now())

    const created = userRowById(id)
    if (!created) fail(500, 'The account could not be created.')
    res.status(201).json({ user: apiUser(created), learner: learnerFor(id) })
  }),
)

authRouter.post(
  '/login',
  asyncRoute(async (req, res) => {
    const email = parseEmail(req.body?.email)
    const password = str(req.body?.password, 'Password', { min: 1, max: 200 })
    const key = `login:${req.ip}:${email}`
    if (!rateLimit(key)) fail(429, 'Too many sign-in attempts. Try again in a few minutes.')

    const found = row<SessionUserRow & { password_hash: string }>(
      `SELECT u.id, u.name, u.email, u.phone, u.country, u.state, u.district, u.city, u.village,
              u.education, u.language, r.name AS role, u.created_at, u.password_hash
         FROM users u JOIN roles r ON r.id = u.role_id WHERE u.email = ?`,
      email,
    )
    if (!found) fail(401, 'No account found with that email address.')

    const ok = await verifyPassword(password, found.password_hash)
    if (!ok) fail(401, 'That password does not match.')
    resetRateLimit(key)

    const { token, expiresAt } = createSession(found.id)
    setSessionCookie(res, token, expiresAt - Date.now())
    res.json({ user: apiUser(found), learner: learnerFor(found.id) })
  }),
)

authRouter.post('/logout', (req, res) => {
  destroySession(readToken(req))
  clearSessionCookie(res)
  res.json({ ok: true })
})

authRouter.get('/me', (req, res) => {
  const user = sessionUser(req)
  if (!user) {
    res.json({ user: null, learner: null })
    return
  }
  res.json({ user: apiUser(user), learner: learnerFor(user.id) })
})

authRouter.patch(
  '/me',
  asyncRoute(async (req, res) => {
    const user = sessionUser(req)
    if (!user) fail(401, 'Sign in to update your profile.')
    const body = req.body ?? {}

    const name = body.name === undefined ? user.name : str(body.name, 'Full name', { min: 2, max: 80 })
    const phone = body.phone === undefined ? user.phone : parsePhone(body.phone)
    const state = body.state === undefined ? user.state ?? '' : str(body.state, 'State', { min: 2, max: 80 })
    const district =
      body.district === undefined ? user.district ?? '' : str(body.district, 'District', { min: 2, max: 80 })
    const city = body.city === undefined ? user.city : optionalStr(body.city, 'City or town', 80)
    const village = body.village === undefined ? user.village : optionalStr(body.village, 'Village or locality', 120)
    const education = body.education === undefined ? user.education : optionalStr(body.education, 'Education', 80)
    const language = body.language === undefined ? user.language : isLanguage(body.language) ? body.language : user.language

    if (state) checkState(state)
    if (state && district) checkDistrict(state, district)
    if (state && district && city) checkCity(state, district, city)

    run(
      `UPDATE users SET name = ?, phone = ?, state = ?, district = ?, city = ?, village = ?, education = ?, language = ?
        WHERE id = ?`,
      name,
      phone,
      state || null,
      district || null,
      city,
      village,
      education,
      language,
      user.id,
    )

    if (body.skills !== undefined) {
      const skills = stringList(body.skills, 'Skills')
      run('DELETE FROM user_skills WHERE user_id = ?', user.id)
      skills.forEach((skill) => run('INSERT INTO user_skills (user_id, skill) VALUES (?, ?)', user.id, skill))
    }
    if (body.interests !== undefined) {
      const interests = stringList(body.interests, 'Interests')
      run('DELETE FROM user_interests WHERE user_id = ?', user.id)
      interests.forEach((interest) =>
        run('INSERT INTO user_interests (user_id, interest) VALUES (?, ?)', user.id, interest),
      )
    }

    const updated = userRowById(user.id)
    if (!updated) fail(500, 'The profile could not be saved.')
    res.json({ user: apiUser(updated), learner: learnerFor(user.id) })
  }),
)

authRouter.patch('/me/language', (req, res) => {
  const user = sessionUser(req)
  if (!user) fail(401, 'Sign in to save a language.')
  const language = req.body?.language
  if (!isLanguage(language)) fail(400, 'Choose one of the supported languages.')
  run('UPDATE users SET language = ? WHERE id = ?', language, user.id)
  res.json({ ok: true, language })
})

/**
 * Password reset is integration-ready: the token and expiry are stored, but no
 * email is sent until SMTP or an email provider is configured. With
 * EXPOSE_RESET_TOKEN=true (development only) the token is returned so the flow
 * can be completed locally.
 */
authRouter.post(
  '/forgot-password',
  asyncRoute(async (req, res) => {
    const email = parseEmail(req.body?.email)
    if (!rateLimit(`reset:${req.ip}`, 8)) fail(429, 'Too many reset requests. Try again later.')
    const user = row<{ id: string }>('SELECT id FROM users WHERE email = ?', email)
    let token: string | null = null
    if (user) {
      token = randomBytes(24).toString('base64url')
      run(
        'INSERT INTO password_resets (id, user_id, token_hash, expires_at) VALUES (?, ?, ?, ?)',
        `pr-${randomBytes(6).toString('hex')}`,
        user.id,
        createHash('sha256').update(token).digest('hex'),
        Date.now() + 30 * 60_000,
      )
    }
    res.json({
      ok: true,
      message:
        'If an account exists for that address, a reset link is prepared. Email delivery needs an SMTP provider to be configured.',
      resetToken: process.env.EXPOSE_RESET_TOKEN === 'true' ? token : null,
    })
  }),
)

authRouter.post(
  '/reset-password',
  asyncRoute(async (req, res) => {
    const token = str(req.body?.token, 'Reset token', { min: 10, max: 200 })
    const password = str(req.body?.password, 'Password', { min: 8, max: 200 })
    const hash = createHash('sha256').update(token).digest('hex')
    const found = row<{ id: string; user_id: string; expires_at: number; used_at: number | null }>(
      'SELECT id, user_id, expires_at, used_at FROM password_resets WHERE token_hash = ?',
      hash,
    )
    if (!found || found.used_at || found.expires_at < Date.now()) {
      fail(400, 'This reset link is invalid or has expired.')
    }
    run('UPDATE users SET password_hash = ? WHERE id = ?', await hashPassword(password), found.user_id)
    run('UPDATE password_resets SET used_at = ? WHERE id = ?', Date.now(), found.id)
    run('DELETE FROM sessions WHERE user_id = ?', found.user_id)
    res.json({ ok: true, message: 'Password updated. Sign in with the new password.' })
  }),
)

/** Small helper used by the admin routes to list learners with their data. */
export function learnersWithUsers() {
  return rows<SessionUser & { created_at: number }>(
    `SELECT u.id, u.name, u.email, u.phone, u.country, u.state, u.district, u.city, u.village,
            u.education, u.language, r.name AS role, u.created_at
       FROM users u JOIN roles r ON r.id = u.role_id ORDER BY u.created_at DESC`,
  )
}
