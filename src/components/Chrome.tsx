import { useEffect, useState } from 'react'
import { isActive, navigate, useRoute } from '../lib/router'
import { useApp } from '../lib/store'
import { Icon } from './Icons'
import { LanguageSelect } from './LanguageSelect'

const LINKS = [
  { href: '/', label: 'Home' },
  { href: '/skills', label: 'Skill Portal' },
  { href: '/courses', label: 'Explore Courses' },
  { href: '/assessment', label: 'Assessments' },
  { href: '/employment', label: 'Employment' },
  { href: '/careers', label: 'Careers' },
]

function Wordmark() {
  return (
    <a className="brand" href="#/" aria-label="CONNECT home">
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 32 32" width="26" height="26">
          <path
            d="M12 21.5a5.5 5.5 0 0 1 0-7.5l2.8-2.8M20 10.5a5.5 5.5 0 0 1 0 7.5l-2.8 2.8"
            stroke="currentColor"
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span className="brand-text">CONNECT</span>
    </a>
  )
}

export function Header() {
  const { path } = useRoute()
  const { user, logout } = useApp()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    setOpen(false)
  }, [path])

  return (
    <header className="site-header">
      <div className="wrap header-inner">
        <Wordmark />

        <nav className="nav-links" aria-label="Primary">
          {LINKS.map((link) => (
            <a
              key={link.href}
              href={`#${link.href}`}
              className={`nav-link${isActive(path, link.href) ? ' is-active' : ''}`}
              aria-current={isActive(path, link.href) ? 'page' : undefined}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="header-actions">
          <LanguageSelect variant="plain" />
          {user ? (
            <>
              {user.role === 'admin' ? (
                <a className={`nav-link header-admin${isActive(path, '/admin') ? ' is-active' : ''}`} href="#/admin">
                  Admin
                </a>
              ) : null}
              <a className={`icon-btn header-profile${isActive(path, '/profile') ? ' is-active' : ''}`} href="#/profile" aria-label="Your profile" title="Your profile">
                <Icon name="user" size={17} />
              </a>
              <a className="btn btn-primary btn-sm" href="#/skills">
                Dashboard
              </a>
              <button type="button" className="icon-btn" onClick={logout} aria-label="Sign out" title="Sign out">
                <Icon name="logout" size={17} />
              </button>
            </>
          ) : (
            <>
              <a className="btn btn-ghost btn-sm" href="#/login">
                Sign in
              </a>
              <a className="btn btn-primary btn-sm" href="#/register">
                Create account
              </a>
            </>
          )}
        </div>

        <button
          type="button"
          className="menu-btn"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((v) => !v)}
        >
          <Icon name={open ? 'close' : 'menu'} size={20} />
        </button>
      </div>

      <div id="mobile-menu" className={`mobile-menu${open ? ' is-open' : ''}`}>
        <nav aria-label="Mobile">
          {LINKS.map((link) => (
            <a
              key={link.href}
              href={`#${link.href}`}
              className={`mobile-link${isActive(path, link.href) ? ' is-active' : ''}`}
            >
              {link.label}
            </a>
          ))}
          <a className="mobile-link" href="#/jobs">
            Jobs &amp; internships
          </a>
          <a className="mobile-link" href="#/learning">
            My learning
          </a>
          <div className="mobile-menu-actions">
            <LanguageSelect variant="plain" />
            {user ? (
              <>
                <a className="btn btn-primary" href="#/skills">
                  Skill dashboard
                </a>
                <a className="btn btn-ghost" href="#/employment">
                  Employment dashboard
                </a>
                <a className="btn btn-ghost" href="#/profile">
                  Your profile
                </a>
                {user.role === 'admin' ? (
                  <a className="btn btn-ghost" href="#/admin">
                    Admin dashboard
                  </a>
                ) : null}
                <button type="button" className="btn btn-ghost" onClick={logout}>
                  Sign out
                </button>
              </>
            ) : (
              <>
                <a className="btn btn-primary" href="#/login">
                  Sign in
                </a>
                <a className="btn btn-ghost" href="#/register">
                  Create account
                </a>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  )
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-grid">
          <div className="footer-brand">
            <Wordmark />
            <p className="footer-tagline">Connect to Skills. Connect to Opportunities.</p>
            <p className="footer-note">CONNECT · Local Skill Development and Employment Information Portal</p>
          </div>

          <div className="footer-col">
            <h4>Skill development</h4>
            <a href="#/skills">Skill dashboard</a>
            <a href="#/courses">Explore Courses</a>
            <a href="#/assessment">Skill assessments</a>
            <a href="#/learning">My learning</a>
          </div>

          <div className="footer-col">
            <h4>Employment</h4>
            <a href="#/employment">Employment dashboard</a>
            <a href="#/jobs">Jobs &amp; internships</a>
            <a href="#/careers">Career explorer</a>
            <a href="#/applications">My applications</a>
          </div>

          <div className="footer-col">
            <h4>Account</h4>
            <a href="#/profile">Your profile</a>
            <a href="#/login">Sign in</a>
            <a href="#/register">Create an account</a>
            <a href="#/admin">Admin dashboard</a>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 CONNECT. A local learning and employment information portal.</span>
          <span className="footer-fine">
            Demonstration project for a college presentation. Course, job and learner data is illustrative and labelled as demo.
          </span>
        </div>
      </div>
    </footer>
  )
}

export function CtaBand() {
  return (
    <section className="cta-band">
      <div className="wrap cta-inner">
        <div>
          <p className="eyebrow light">One account, two portals</p>
          <h2 className="cta-title">Connect to skills. Connect to opportunities.</h2>
          <p className="cta-copy">
            Discover a local course, check your level and follow a learning path — then apply for work with the skills you build.
          </p>
        </div>
        <div className="cta-actions">
          <button type="button" className="btn btn-light" onClick={() => navigate('/courses')}>
            Browse courses
          </button>
          <button type="button" className="btn btn-outline-light" onClick={() => navigate('/jobs')}>
            Find opportunities
          </button>
        </div>
      </div>
    </section>
  )
}