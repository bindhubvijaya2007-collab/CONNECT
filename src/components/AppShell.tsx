import { useEffect, useRef, useState, type ReactNode } from 'react'
import { isActive, navigate, useRoute } from '../lib/router'
import { useApp } from '../lib/store'
import { useI18n } from '../lib/i18n'
import type { MessageKey } from '../i18n/translations'
import { ASSESSMENTS } from '../data/assessment'
import { Icon, type IconName } from './Icons'
import { InstallApp } from './InstallApp'
import { LanguageSelect } from './LanguageSelect'
import { GlobalSearch } from './GlobalSearch'

type NavItem = { href: string; labelKey: MessageKey; icon: IconName; soon?: boolean }

const SKILL_NAV: NavItem[] = [
  { href: '/skills', labelKey: 'nav.dashboard', icon: 'grid' },
  { href: '/courses', labelKey: 'nav.courses', icon: 'book' },
  { href: '/local-skills', labelKey: 'nav.localSkills', icon: 'compass' },
  { href: '/assessment', labelKey: 'nav.assessments', icon: 'award' },
  { href: '/learning', labelKey: 'nav.learning', icon: 'layers' },
  { href: '/study-rooms', labelKey: 'nav.studyRooms', icon: 'users' },
]

const WORK_NAV: NavItem[] = [
  { href: '/employment', labelKey: 'nav.dashboard', icon: 'grid' },
  { href: '/jobs', labelKey: 'nav.jobs', icon: 'briefcase' },
  { href: '/internships', labelKey: 'nav.internships', icon: 'award' },
  { href: '/careers', labelKey: 'nav.careers', icon: 'compass' },
  { href: '/entrepreneurship', labelKey: 'nav.entrepreneurship', icon: 'building' },
  { href: '/applications', labelKey: 'nav.applications', icon: 'download' },
]

const TITLES: Record<string, MessageKey> = {
  skills: 'nav.dashboard',
  dashboard: 'nav.dashboard',
  courses: 'nav.courses',
  'local-skills': 'nav.localSkills',
  entrepreneurship: 'nav.entrepreneurship',
  assessment: 'nav.assessments',
  assessments: 'nav.assessments',
  learning: 'nav.learning',
  'study-rooms': 'nav.studyRooms',
  employment: 'nav.dashboard',
  jobs: 'nav.jobs',
  internships: 'nav.internships',
  careers: 'nav.careers',
  applications: 'nav.applications',
  profile: 'nav.profile',
  admin: 'nav.admin',
  search: 'nav.courses',
}

function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

function Brand() {
  return (
    <a className="app-brand" href="#/" aria-label="CONNECT home">
      <span className="app-brand-mark" aria-hidden="true">
        <svg viewBox="0 0 32 32" width="22" height="22">
          <path
            d="M12 21.5a5.5 5.5 0 0 1 0-7.5l2.8-2.8M20 10.5a5.5 5.5 0 0 1 0 7.5l-2.8 2.8"
            stroke="currentColor"
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span className="app-brand-text">
        CONNECT
        <small>Skills &amp; work</small>
      </span>
    </a>
  )
}

function PortalSwitch() {
  const { path } = useRoute()
  const inWork = isActive(path, '/employment') || isActive(path, '/jobs') || isActive(path, '/careers') || isActive(path, '/applications')

  return (
    <div className="app-portal-switch" role="group" aria-label="Choose portal">
      <a
        href="#/skills"
        className={`app-portal-option${inWork ? '' : ' is-active'}`}
        aria-current={inWork ? undefined : 'page'}
        title="Skill Development portal"
      >
        <Icon name="graduation" size={15} />
        <span>Skills</span>
      </a>
      <a
        href="#/employment"
        className={`app-portal-option${inWork ? ' is-active' : ''}`}
        aria-current={inWork ? 'page' : undefined}
        title="Employment Information portal"
      >
        <Icon name="briefcase" size={15} />
        <span>Work</span>
      </a>
    </div>
  )
}

function NavGroup({ title, items }: { title: string; items: NavItem[] }) {
  const { path } = useRoute()
  const { t } = useI18n()
  return (
    <div className="app-nav-group">
      <p className="app-nav-title">{title}</p>
      <ul>
        {items.map((item) => {
          const active = isActive(path, item.href)
          const label = t(item.labelKey)
          return (
            <li key={item.href}>
              <a
                href={`#${item.href}`}
                className={`app-nav-link${active ? ' is-active' : ''}`}
                aria-current={active ? 'page' : undefined}
                title={label}
              >
                <Icon name={item.icon} size={18} />
                <span className="app-nav-label">{label}</span>
                {item.soon ? <span className="app-nav-soon">soon</span> : null}
                {active ? <span className="app-nav-dot" aria-hidden="true" /> : null}
              </a>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export function AppShell({ children }: { children: ReactNode }) {
  const route = useRoute()
  const { path } = route
  const { user, learner, logout, backend } = useApp()
  const { t } = useI18n()
  const [menuOpen, setMenuOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [readNotes, setReadNotes] = useState(false)
  const menuRef = useRef<HTMLDivElement | null>(null)
  const notifRef = useRef<HTMLDivElement | null>(null)
  const firstRender = useRef(true)

  useEffect(() => {
    setMenuOpen(false)
    setNotifOpen(false)
    setMoreOpen(false)
  }, [path])

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    setLoading(true)
    const timer = window.setTimeout(() => setLoading(false), 420)
    return () => window.clearTimeout(timer)
  }, [path])

  useEffect(() => {
    if (!menuOpen && !notifOpen) return
    function onPointer(event: MouseEvent) {
      const target = event.target as Node
      if (menuOpen && menuRef.current && !menuRef.current.contains(target)) setMenuOpen(false)
      if (notifOpen && notifRef.current && !notifRef.current.contains(target)) setNotifOpen(false)
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        setNotifOpen(false)
      }
    }
    document.addEventListener('mousedown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [menuOpen, notifOpen])

  const titleKey = TITLES[route.parts[0] ?? '']
  const section = titleKey ? t(titleKey) : 'CONNECT'

  const notifications = (() => {
    if (!user) {
      return [
        {
          title: 'Welcome to CONNECT',
          copy: 'Sign in to keep your learning, applications and local recommendations in one place.',
          href: '/login',
        },
      ]
    }
    const rows: { title: string; copy: string; href: string }[] = []
    const latest = learner.results[0]
    if (latest) {
      const assessment = ASSESSMENTS.find((a) => a.id === latest.skillId)
      rows.push({
        title: `Level saved: ${latest.level}`,
        copy: `${assessment?.name ?? latest.skillId} assessment · ${latest.score}% score`,
        href: '/assessment',
      })
    }
    learner.applications.slice(0, 2).forEach((application) => {
      rows.push({
        title: `Application ${application.status.toLowerCase()}`,
        copy: application.note || 'Track every update from your applications page.',
        href: '/applications',
      })
    })
    if (learner.savedCourses.length) {
      rows.push({
        title: `${learner.savedCourses.length} saved course${learner.savedCourses.length === 1 ? '' : 's'}`,
        copy: 'Pick up where you left off and compare your shortlist.',
        href: '/courses',
      })
    }
    if (!rows.length) {
      rows.push({
        title: 'Start with an assessment',
        copy: 'Find your level and get a learning path matched to your goal.',
        href: '/assessment',
      })
    }
    return rows.slice(0, 4)
  })()

  const unread = readNotes ? 0 : notifications.length

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <aside className="app-sidebar" aria-label="Application navigation">
        <div className="app-sidebar-top">
          <Brand />
          <PortalSwitch />
        </div>

        <nav className="app-nav" aria-label="Portal sections">
          <NavGroup title="Skill development" items={SKILL_NAV} />
          <NavGroup title="Employment" items={WORK_NAV} />
          <div className="app-nav-group">
            <p className="app-nav-title">Account</p>
            <ul>
              <li>
                <a
                  href="#/profile"
                  className={`app-nav-link${isActive(path, '/profile') ? ' is-active' : ''}`}
                  title="Your profile"
                >
                  <Icon name="user" size={18} />
                  <span className="app-nav-label">Your profile</span>
                </a>
              </li>
              {user?.role === 'admin' ? (
                <li>
                  <a
                    href="#/admin"
                    className={`app-nav-link${isActive(path, '/admin') ? ' is-active' : ''}`}
                    title="Admin console"
                  >
                    <Icon name="lock" size={18} />
                    <span className="app-nav-label">Admin console</span>
                  </a>
                </li>
              ) : null}
              <li>
                <a className="app-nav-link" href="#/" title="Public home page">
                  <Icon name="globe" size={18} />
                  <span className="app-nav-label">Public home</span>
                </a>
              </li>
            </ul>
          </div>
        </nav>

        <div className="app-sidebar-foot">
          <LanguageSelect />
          <InstallApp variant="sidebar" />
          {user ? (
            <div className="app-user-card">
              <span className="avatar avatar-sm">{initials(user.name)}</span>
              <div className="app-user-text">
                <strong>{user.name}</strong>
                <small>
                  {user.location}, {user.district}
                </small>
              </div>
              <button type="button" className="app-icon-btn" onClick={logout} aria-label="Sign out" title="Sign out">
                <Icon name="logout" size={16} />
              </button>
            </div>
          ) : (
            <div className="app-guest-card">
              <p>Sign in to save courses, take assessments and apply to local jobs.</p>
              <a className="btn btn-primary btn-sm btn-block" href="#/login">
                Sign in
              </a>
              <a className="app-guest-link" href="#/register">
                Create an account
              </a>
            </div>
          )}
        </div>
      </aside>

      <div className="app-main">
        <header className="app-topbar">
          <div className="app-topbar-brand">
            <Brand />
          </div>

          <div className="app-topbar-context">
            <span className="app-context-portal">
              <Icon name={route.parts[0] && WORK_NAV.concat().some((i) => isActive(path, i.href)) ? 'briefcase' : 'graduation'} size={14} />
              CONNECT
            </span>
            <span className="app-context-sep" aria-hidden="true">
              /
            </span>
            <span className="app-context-page">{section}</span>
            {backend === 'browser' ? (
              <span className="app-mode-chip" title="The CONNECT API is not reachable, so this session uses the browser demo database.">
                Demo mode
              </span>
            ) : null}
          </div>

          <div className="app-topbar-actions">
            <div className="app-topbar-search">
              <GlobalSearch />
            </div>
            <a href="#/courses" className="app-icon-btn app-mobile-search" aria-label="Explore courses" title="Explore courses">
              <Icon name="search" size={17} />
            </a>
            <div className="app-mobile-portals">
              <a href="#/skills" className={`app-icon-btn${isActive(path, '/skills') ? ' is-active' : ''}`} aria-label="Skill portal" title="Skill portal">
                <Icon name="graduation" size={17} />
              </a>
              <a href="#/employment" className={`app-icon-btn${isActive(path, '/employment') ? ' is-active' : ''}`} aria-label="Employment portal" title="Employment portal">
                <Icon name="briefcase" size={17} />
              </a>
            </div>

            <div className="app-popover" ref={notifRef}>
              <button
                type="button"
                className={`app-icon-btn${notifOpen ? ' is-active' : ''}`}
                aria-label={`Notifications${unread ? `, ${unread} new` : ''}`}
                aria-expanded={notifOpen}
                onClick={() => {
                  setNotifOpen((v) => !v)
                  setMenuOpen(false)
                  if (!notifOpen) setReadNotes(true)
                }}
              >
                <Icon name="bell" size={18} />
                {unread ? <span className="app-badge">{unread}</span> : null}
              </button>
              {notifOpen ? (
                <div className="app-popover-panel app-notif-panel" role="dialog" aria-label="Notifications">
                  <div className="app-popover-head">
                    <strong>Notifications</strong>
                    <span>{notifications.length} update{notifications.length === 1 ? '' : 's'}</span>
                  </div>
                  <ul className="app-notif-list">
                    {notifications.map((note) => (
                      <li key={note.title + note.copy}>
                        <a href={`#${note.href}`}>
                          <span className="app-notif-dot" aria-hidden="true" />
                          <span>
                            <strong>{note.title}</strong>
                            <small>{note.copy}</small>
                          </span>
                        </a>
                      </li>
                    ))}
                  </ul>
                  <p className="app-popover-foot">Demo alerts generated from your local activity.</p>
                </div>
              ) : null}
            </div>

            <div className="app-popover" ref={menuRef}>
              <button
                type="button"
                className={`app-profile-btn${menuOpen ? ' is-active' : ''}`}
                aria-label="Open account menu"
                aria-expanded={menuOpen}
                onClick={() => {
                  setMenuOpen((v) => !v)
                  setNotifOpen(false)
                }}
              >
                <span className="avatar avatar-sm">
                  {user ? initials(user.name) : <Icon name="user" size={16} />}
                </span>
                <span className="app-profile-text">
                  <strong>{user ? user.name.split(' ')[0] : 'Guest'}</strong>
                  <small>{user ? user.role : 'Not signed in'}</small>
                </span>
                <Icon name="chevronDown" size={14} />
              </button>
              {menuOpen ? (
                <div className="app-popover-panel app-menu-panel" role="menu" aria-label="Account menu">
                  {user ? (
                    <div className="app-menu-head">
                      <strong>{user.name}</strong>
                      <small>{user.email}</small>
                      <span className="chip chip-sage">{user.role === 'admin' ? 'Administrator' : 'Learner'}</span>
                    </div>
                  ) : (
                    <div className="app-menu-head">
                      <strong>Guest session</strong>
                      <small>Sign in to unlock your dashboards.</small>
                    </div>
                  )}
                  <div className="app-menu-links">
                    <a href="#/profile" role="menuitem">
                      <Icon name="user" size={16} /> Your profile
                    </a>
                    <a href="#/learning" role="menuitem">
                      <Icon name="layers" size={16} /> My learning
                    </a>
                    <a href="#/applications" role="menuitem">
                      <Icon name="briefcase" size={16} /> My applications
                    </a>
                    {user?.role === 'admin' ? (
                      <a href="#/admin" role="menuitem">
                        <Icon name="lock" size={16} /> Admin console
                      </a>
                    ) : null}
                    <a href="#/" role="menuitem">
                      <Icon name="globe" size={16} /> Public home
                    </a>
                  </div>
                  <InstallApp variant="menu" />
                  <div className="app-menu-foot">
                    {user ? (
                      <button
                        type="button"
                        className="app-menu-signout"
                        onClick={() => {
                          logout()
                          setMenuOpen(false)
                        }}
                      >
                        <Icon name="logout" size={16} /> Sign out
                      </button>
                    ) : (
                      <a className="btn btn-primary btn-sm btn-block" href="#/login">
                        Sign in
                      </a>
                    )}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </header>

        <div className={`app-route-progress${loading ? ' is-loading' : ''}`} aria-hidden="true" />

        <main id="main" className="app-content" tabIndex={-1} aria-busy={loading}>
          {children}
        </main>
      </div>

      <nav className="app-bottomnav" aria-label="Mobile navigation">
        <a href="#/skills" className={`app-tab${isActive(path, '/skills') ? ' is-active' : ''}`}>
          <Icon name="grid" size={19} />
          <span>Skills</span>
        </a>
        <a href="#/courses" className={`app-tab${isActive(path, '/courses') || path === '/search' ? ' is-active' : ''}`} aria-label="Explore courses" title="Explore courses">
          <Icon name="book" size={19} />
          <span>Explore</span>
        </a>
        <a href="#/jobs" className={`app-tab${isActive(path, '/jobs') ? ' is-active' : ''}`}>
          <Icon name="briefcase" size={19} />
          <span>Jobs</span>
        </a>
        <a href="#/profile" className={`app-tab${isActive(path, '/profile') ? ' is-active' : ''}`}>
          <Icon name="user" size={19} />
          <span>Profile</span>
        </a>
        <button type="button" className={`app-tab${moreOpen ? ' is-active' : ''}`} onClick={() => setMoreOpen((v) => !v)} aria-expanded={moreOpen}>
          <Icon name="menu" size={19} />
          <span>More</span>
        </button>
      </nav>

      {moreOpen ? (
        <div className="app-sheet-backdrop" onClick={() => setMoreOpen(false)}>
          <div className="app-sheet" role="dialog" aria-label="More navigation" onClick={(e) => e.stopPropagation()}>
            <div className="app-sheet-head">
              <span>More in CONNECT</span>
              <button type="button" className="app-icon-btn" onClick={() => setMoreOpen(false)} aria-label="Close menu">
                <Icon name="close" size={17} />
              </button>
            </div>
            <div className="app-sheet-group">
              <p className="app-nav-title">Skill development</p>
              {SKILL_NAV.map((item) => (
                <a key={item.href} href={`#${item.href}`} className="app-sheet-link">
                  <Icon name={item.icon} size={17} /> {t(item.labelKey)}
                </a>
              ))}
            </div>
            <div className="app-sheet-group">
              <p className="app-nav-title">Employment</p>
              {WORK_NAV.map((item) => (
                <a key={item.href} href={`#${item.href}`} className="app-sheet-link">
                  <Icon name={item.icon} size={17} /> {t(item.labelKey)}
                </a>
              ))}
            </div>
            <div className="app-sheet-actions">
              <LanguageSelect />
              <InstallApp variant="sheet" />
              <a className="btn btn-ghost btn-sm" href="#/">
                Public home
              </a>
              {user ? (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    logout()
                    navigate('/')
                  }}
                >
                  Sign out
                </button>
              ) : (
                <a className="btn btn-primary btn-sm" href="#/login">
                  Sign in
                </a>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
