import { useEffect } from 'react'
import { Header, Footer } from './components/Chrome'
import { AppShell } from './components/AppShell'
import { InstallApp } from './components/InstallApp'
import { Toasts } from './components/Toasts'
import { useRoute } from './lib/router'
import { Landing } from './pages/Landing'
import { SkillDashboardPage } from './pages/SkillDashboard'
import { CoursesPage } from './pages/Courses'
import { LocalSkillsPage } from './pages/LocalSkills'
import { CourseDetailPage } from './pages/CourseDetail'
import { AssessmentPage } from './pages/Assessment'
import { LearningPage } from './pages/Learning'
import { EmploymentPage } from './pages/Employment'
import { JobsPage } from './pages/Jobs'
import { InternshipsPage } from './pages/Internships'
import { JobDetailPage } from './pages/JobDetail'
import { ApplicationsPage } from './pages/Applications'
import { CareersPage } from './pages/Careers'
import { EntrepreneurshipPage } from './pages/Entrepreneurship'
import { CareerDetailPage } from './pages/CareerDetail'
import { ProfilePage } from './pages/Profile'
import { LoginPage, RegisterPage } from './pages/Auth'
import { AdminPage } from './pages/Admin'
import { StudyRoomsPage, StudyRoomPage } from './pages/StudyRooms'

const SHELL_ROUTES = [
  'skills',
  'dashboard',
  'courses',
  'local-skills',
  'entrepreneurship',
  'assessment',
  'assessments',
  'learning',
  'employment',
  'jobs',
  'internships',
  'applications',
  'careers',
  'study-rooms',
  'profile',
  'admin',
  'search',
]

function NotFound() {
  return (
    <section className="section">
      <div className="wrap narrow">
        <p className="eyebrow">Page not found</p>
        <h1 className="page-title">This page isn’t part of CONNECT.</h1>
        <p className="lede">
          The link may be old. Everything on the portal is reachable from the navigation above.
        </p>
        <div className="btn-row">
          <a className="btn btn-primary" href="#/">
            Back to home
          </a>
          <a className="btn btn-ghost" href="#/courses">
            Browse courses
          </a>
        </div>
      </div>
    </section>
  )
}

export default function App() {
  const route = useRoute()
  const [first, second] = route.parts
  const queryString = route.query.toString()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [route.path])

  // The old Search tab now lives inside Explore Courses (/courses).
  useEffect(() => {
    if (first !== 'search') return
    window.history.replaceState(null, '', `#/courses${queryString ? `?${queryString}` : ''}`)
    window.dispatchEvent(new HashChangeEvent('hashchange'))
  }, [first, queryString])

  let page = <NotFound />

  if (route.path === '/') page = <Landing />
  else if (first === 'skills' || first === 'dashboard') page = <SkillDashboardPage />
  else if (first === 'search') page = <CoursesPage />
  else if (first === 'courses' && second) page = <CourseDetailPage id={second} />
  else if (first === 'courses') page = <CoursesPage />
  else if (first === 'local-skills') page = <LocalSkillsPage />
  else if (first === 'entrepreneurship') page = <EntrepreneurshipPage />
  else if (first === 'assessment' || first === 'assessments') page = <AssessmentPage />
  else if (first === 'learning') page = <LearningPage />
  else if (first === 'study-rooms' && second) page = <StudyRoomPage id={second} />
  else if (first === 'study-rooms') page = <StudyRoomsPage />
  else if (first === 'employment') page = <EmploymentPage />
  else if (first === 'jobs' && second) page = <JobDetailPage id={second} />
  else if (first === 'jobs') page = <JobsPage />
  else if (first === 'internships') page = <InternshipsPage />
  else if (first === 'applications') page = <ApplicationsPage />
  else if (first === 'careers' && second) page = <CareerDetailPage id={second} />
  else if (first === 'careers') page = <CareersPage />
  else if (first === 'profile') page = <ProfilePage />
  else if (first === 'login') page = <LoginPage next={route.query.get('next')} />
  else if (first === 'register') page = <RegisterPage next={route.query.get('next')} />
  else if (first === 'admin') page = <AdminPage />

  const inShell = Boolean(first && SHELL_ROUTES.includes(first))
  const isAuthPage = first === 'login' || first === 'register'

  if (inShell) {
    return (
      <>
        <AppShell>{page}</AppShell>
        <Toasts />
      </>
    )
  }

  return (
    <div className="site">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main" className="site-main" tabIndex={-1}>
        {page}
      </main>
      <Footer />
      {isAuthPage ? null : <InstallApp variant="floating" />}
      <Toasts />
    </div>
  )
}
