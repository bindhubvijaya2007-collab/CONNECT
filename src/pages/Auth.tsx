import { useEffect, useRef, useState } from 'react'
import { CATEGORIES } from '../data/courses'
import { COUNTRY_NAME, validateLocation } from '../data/locations'
import { navigate } from '../lib/router'
import { useApp } from '../lib/store'
import { useI18n } from '../lib/i18n'
import { Icon } from '../components/Icons'
import { LocationPicker } from '../components/LocationPicker'
import { MESSAGES, type LanguageCode } from '../i18n/translations'

type Mode = 'login' | 'register'

function safeNext(next: string | null): string {
  if (!next) return ''
  return next.startsWith('/') && !next.startsWith('//') ? next : ''
}

function AuthShell({ mode, children }: { mode: Mode; children: React.ReactNode }) {
  return (
    <section className="section auth-section">
      <div className="wrap auth-shell">
        <div className="auth-aside">
          <p className="eyebrow light">CONNECT</p>
          <p className="auth-aside-title">
            Connect to skills.
            <br />
            Connect to opportunities.
          </p>
          <p className="auth-aside-copy">
            One account opens both portals — your courses, assessments, learning progress, saved
            opportunities and applications stay in one place.
          </p>
          <ul className="auth-list">
            <li>Discover local and vocational courses near you</li>
            <li>Assess your level and follow a personalised pathway</li>
            <li>Explore jobs, internships and career options</li>
          </ul>
          <p className="auth-aside-note">
            {mode === 'login'
              ? 'New to CONNECT? Create an account in under a minute.'
              : 'Already have an account? Sign in to pick up your path.'}
          </p>
        </div>

        <div className="auth-card">{children}</div>
      </div>
    </section>
  )
}

export function LoginPage({ next }: { next: string | null }) {
  const { login, notify } = useApp()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!email.trim() || !password) {
      setError('Enter both your email address and password.')
      return
    }
    const result = await login(email, password)
    if (!result.ok) {
      setError(result.error ?? 'Could not sign in.')
      return
    }
    notify(`Signed in as ${result.user?.name ?? 'learner'}.`, 'success')
    const destination = safeNext(next) || (result.user?.role === 'admin' ? '/admin' : '/skills')
    navigate(destination)
  }

  function useDemo(demoEmail: string, demoPassword: string) {
    setEmail(demoEmail)
    setPassword(demoPassword)
    setError('')
  }

  return (
    <AuthShell mode="login">
      <div className="auth-card-head">
        <h1 className="auth-card-title">Sign in to CONNECT</h1>
        <p>Continue your learning path or check your applications.</p>
      </div>

      <form onSubmit={submit} className="auth-form" noValidate>
        {error ? (
          <p className="form-error" role="alert">
            {error}
          </p>
        ) : null}

        <label className="field">
          <span>Email address</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            placeholder="you@example.com"
            required
          />
        </label>

        <label className="field">
          <span>Password</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            placeholder="Your password"
            required
          />
        </label>

        <button type="submit" className="btn btn-primary btn-block">
          Sign in
        </button>
      </form>

      <div className="demo-box">
        <p className="demo-title">Demo accounts</p>
        <p className="demo-copy">
          Use a button to fill the form, then press Sign in. The CONNECT API checks the password
          against its hashed record.
        </p>
        <div className="demo-actions">
          <button type="button" className="demo-btn" onClick={() => useDemo('arya@connect.app', 'connect123')}>
            <strong>Learner</strong>
            <span>arya@connect.app · connect123</span>
          </button>
          <button type="button" className="demo-btn" onClick={() => useDemo('admin@connect.app', 'admin123')}>
            <strong>Admin</strong>
            <span>admin@connect.app · admin123</span>
          </button>
        </div>
        <p className="demo-hint">Also seeded: rahul@connect.app and priya@connect.app (connect123).</p>
      </div>

      <p className="auth-switch">
        No account yet?{' '}
        <a href={`#/register${next ? `?next=${encodeURIComponent(next)}` : ''}`}>Create one</a>
      </p>
      <p className="auth-fine">
        Demo accounts only. Passwords are hashed on the server when the CONNECT API is running.
      </p>
    </AuthShell>
  )
}

export function RegisterPage({ next }: { next: string | null }) {
  const { register, notify } = useApp()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [location, setLocation] = useState('')
  const [district, setDistrict] = useState('')
  const [state, setState] = useState('')
  const [education, setEducation] = useState('12th pass')
  const [interests, setInterests] = useState<string[]>([])
  const [language, setLanguage] = useState<LanguageCode>('en')
  const [error, setError] = useState('')
  const errorRef = useRef<HTMLParagraphElement | null>(null)
  const { languages } = useI18n()

  useEffect(() => {
    if (error) errorRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }, [error])

  function toggleInterest(category: string) {
    setInterests((prev) =>
      prev.includes(category) ? prev.filter((c) => c !== category) : [...prev, category],
    )
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (name.trim().length < 2) {
      setError('Enter your full name.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter a valid email address.')
      return
    }
    if (!/^[+\d][\d\s-]{7,15}$/.test(phone.trim())) {
      setError('Enter a valid phone number.')
      return
    }
    const locationError = validateLocation({
      country: COUNTRY_NAME,
      state,
      district,
      location,
    })
    if (locationError) {
      setError(locationError)
      return
    }
    if (password.length < 8) {
      setError('Use at least 8 characters for your password.')
      return
    }
    if (password !== confirm) {
      setError('The two passwords do not match.')
      return
    }
    const result = await register({
      name,
      email,
      password,
      phone,
      country: COUNTRY_NAME,
      state,
      location,
      district,
      village: location,
      education,
      interests,
      language,
    })
    if (!result.ok) {
      setError(result.error ?? 'Could not create the account.')
      return
    }
    notify('Account created. Your skill dashboard is ready.', 'success')
    navigate(safeNext(next) || '/skills')
  }

  return (
    <AuthShell mode="register">
      <div className="auth-card-head">
        <h1 className="auth-card-title">Create your CONNECT account</h1>
        <p>One account for both portals. Free, local, and stored on this device.</p>
      </div>

      <form onSubmit={submit} className="auth-form" noValidate>
        {error ? (
          <p className="form-error" role="alert" ref={errorRef}>
            {error}
          </p>
        ) : null}

        <label className="field">
          <span>Full name</span>
          <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="Arya Menon" required />
        </label>

        <div className="field-pair">
          <label className="field">
            <span>Email address</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              placeholder="you@example.com"
              required
            />
          </label>
          <label className="field">
            <span>Phone number</span>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              autoComplete="tel"
              placeholder="+91 98470 12345"
              required
            />
          </label>
        </div>

        <LocationPicker
          idPrefix="register"
          required
          value={{ country: COUNTRY_NAME, state, district, location }}
          onChange={(patch) => {
            if (patch.state !== undefined) setState(patch.state)
            if (patch.district !== undefined) setDistrict(patch.district)
            if (patch.location !== undefined) setLocation(patch.location)
          }}
          note="Used to recommend local skill courses and employment opportunities near you."
        />

        <label className="field">
          <span>Highest education</span>
          <select value={education} onChange={(e) => setEducation(e.target.value)}>
            <option>No formal qualification</option>
            <option>10th pass</option>
            <option>12th pass</option>
            <option>ITI / Diploma</option>
            <option>Graduate</option>
          </select>
        </label>

        <label className="field">
          <span>Preferred language</span>
          <select value={language} onChange={(e) => setLanguage(e.target.value as LanguageCode)}>
            {languages.map((item) => (
              <option key={item.code} value={item.code}>
                {item.nativeName} ({MESSAGES[item.code]['common.language']})
              </option>
            ))}
          </select>
          <p className="field-hint">The interface and your recommendations use this language.</p>
        </label>

        <div className="field-pair">
          <label className="field">
            <span>Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              placeholder="At least 8 characters"
              required
            />
          </label>
          <label className="field">
            <span>Confirm password</span>
            <input
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              autoComplete="new-password"
              placeholder="Repeat password"
              required
            />
          </label>
        </div>

        <div className="field">
          <span>Interests (choose a few)</span>
          <div className="interest-chips">
            {CATEGORIES.filter((c) =>
              [
                'Computer Basics',
                'Web Development',
                'Graphic Design',
                'Data Analytics',
                'Digital Marketing',
                'Tailoring and Stitching',
                'Agriculture and Organic Farming',
                'Electrical Repair',
                'Cooking and Bakery',
                'Healthcare Assistance',
                'Spoken English',
                'Entrepreneurship',
              ].includes(c),
            ).map((category) => (
              <button
                key={category}
                type="button"
                className={`interest-chip${interests.includes(category) ? ' is-on' : ''}`}
                aria-pressed={interests.includes(category)}
                onClick={() => toggleInterest(category)}
              >
                {interests.includes(category) ? <Icon name="check" size={13} /> : null}
                {category}
              </button>
            ))}
          </div>
          <p className="field-hint">Used to recommend local courses and opportunities.</p>
        </div>

        <button type="submit" className="btn btn-primary btn-block">
          Create account
        </button>
      </form>

      <p className="auth-switch">
        Already registered?{' '}
        <a href={`#/login${next ? `?next=${encodeURIComponent(next)}` : ''}`}>Sign in</a>
      </p>
      <p className="auth-fine">
        Your password is hashed on the server. If the API is not running, the app falls back to a
        browser-only demo database.
      </p>
    </AuthShell>
  )
}

export function SignInPrompt({
  title,
  copy,
  next,
}: {
  title: string
  copy: string
  next: string
}) {
  return (
    <section className="section">
      <div className="wrap narrow">
        <div className="prompt-card">
          <span className="prompt-icon">
            <Icon name="lock" size={22} />
          </span>
          <p className="eyebrow">Account required</p>
          <h1 className="page-title">{title}</h1>
          <p className="lede">{copy}</p>
          <div className="btn-row">
            <a className="btn btn-primary" href={`#/login?next=${encodeURIComponent(next)}`}>
              Sign in
            </a>
            <a className="btn btn-ghost" href={`#/register?next=${encodeURIComponent(next)}`}>
              Create an account
            </a>
          </div>
          <p className="prompt-hint">
            Demo learner: arya@connect.app / connect123 · Demo admin: admin@connect.app / admin123
          </p>
        </div>
      </div>
    </section>
  )
}