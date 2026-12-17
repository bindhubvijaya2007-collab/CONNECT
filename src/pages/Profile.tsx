import { useState } from 'react'
import { CATEGORIES, CATEGORY_GROUPS } from '../data/courses'
import { COUNTRY_NAME, validateLocation } from '../data/locations'
import { useApp } from '../lib/store'
import { SignInPrompt } from './Auth'
import { Icon } from '../components/Icons'
import { LocationPicker } from '../components/LocationPicker'
import { LanguageSelect } from '../components/LanguageSelect'

export function ProfilePage() {
  const { user, learner, updateProfile, courses } = useApp()
  const [name, setName] = useState(user?.name ?? '')
  const [phone, setPhone] = useState(user?.phone ?? '')
  const [location, setLocation] = useState(user?.location ?? '')
  const [district, setDistrict] = useState(user?.district ?? '')
  const [state, setState] = useState(user?.state ?? '')
  const [education, setEducation] = useState(user?.education ?? '')
  const [skills, setSkills] = useState((user?.skills ?? []).join(', '))
  const [interests, setInterests] = useState<string[]>(user?.interests ?? [])
  const [error, setError] = useState('')

  if (!user) {
    return (
      <SignInPrompt
        title="Your profile keeps recommendations local."
        copy="Sign in to edit your location, education, skills and interests so courses and opportunities match you."
        next="/profile"
      />
    )
  }

  const enrolled = learner.enrollments.length
  const applications = learner.applications.length
  const latest = learner.results[0]

  function toggleInterest(category: string) {
    setInterests((prev) =>
      prev.includes(category) ? prev.filter((c) => c !== category) : [...prev, category],
    )
  }

  function save(e: React.FormEvent) {
    e.preventDefault()
    const country = user!.country ?? COUNTRY_NAME
    if (state) {
      const locationError = validateLocation({ country, state, district, location })
      if (locationError) {
        setError(locationError)
        return
      }
    }
    setError('')
    updateProfile({
      name: name.trim() || user!.name,
      phone,
      country,
      state,
      location,
      district,
      education,
      skills: skills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      interests,
    })
  }

  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <p className="eyebrow">Your account</p>
          <div className="dash-head-row">
            <div>
              <h1 className="page-title">Profile</h1>
              <p className="lede">
                Your district, education and interests drive local recommendations in both portals.
              </p>
            </div>
            <div className="profile-head-chip">
              <span className="avatar avatar-sm">
                {user.name.split(' ').map((p) => p[0]).slice(0, 2).join('')}
              </span>
              <div>
                <strong>{user.name}</strong>
                <small>{user.email}</small>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section dash-section">
        <div className="wrap profile-layout">
          <form className="panel profile-form" onSubmit={save}>
            <h2 className="panel-title">Personal details</h2>

            <div className="field-pair">
              <label className="field">
                <span>Full name</span>
                <input value={name} onChange={(e) => setName(e.target.value)} required />
              </label>
              <label className="field">
                <span>Phone</span>
                <input value={phone} onChange={(e) => setPhone(e.target.value)} required />
              </label>
            </div>

            <div className="field-grid">
              <label className="field">
                <span>Email (sign-in)</span>
                <input value={user.email} readOnly />
              </label>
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
              <div className="profile-location">
                <LocationPicker
                  idPrefix="profile"
                  value={{ country: user.country ?? COUNTRY_NAME, state, district, location }}
                  onChange={(patch) => {
                    if (patch.state !== undefined) setState(patch.state)
                    if (patch.district !== undefined) setDistrict(patch.district)
                    if (patch.location !== undefined) setLocation(patch.location)
                  }}
                  note="Changing your location updates local course and job recommendations immediately."
                />
              </div>
            </div>

            {error ? (
              <p className="form-error" role="alert">
                {error}
              </p>
            ) : null}

            <label className="field">
              <span>Skills (comma separated)</span>
              <textarea
                rows={2}
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                placeholder="e.g. Basic computer use, Spoken English, Stitching"
              />
            </label>

            <div className="field">
              <span>Interests</span>
              <div className="profile-interests">
                {CATEGORY_GROUPS.map((group) => (
                  <div key={group.name}>
                    <p className="interest-group-label">{group.name}</p>
                    <div className="interest-chips">
                      {group.categories.map((category) => (
                        <button
                          key={category}
                          type="button"
                          className={`interest-chip${interests.includes(category) ? ' is-on' : ''}`}
                          aria-pressed={interests.includes(category)}
                          onClick={() => toggleInterest(category)}
                        >
                          {interests.includes(category) ? <Icon name="check" size={12} /> : null}
                          {category}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="profile-language">
              <LanguageSelect />
              <p className="field-hint">
                Saved to your profile and kept after you sign out or refresh the page.
              </p>
            </div>

            <div className="btn-row">
              <button type="submit" className="btn btn-primary">
                Save profile
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  setName(user.name)
                  setPhone(user.phone)
                  setLocation(user.location)
                  setDistrict(user.district)
                  setState(user.state ?? '')
                  setEducation(user.education)
                  setError('')
                  setSkills(user.skills.join(', '))
                  setInterests(user.interests)
                }}
              >
                Reset changes
              </button>
            </div>
          </form>

          <aside className="dash-side">
            <div className="panel profile-card">
              <span className="avatar">
                {user.name.split(' ').map((p) => p[0]).slice(0, 2).join('')}
              </span>
              <h2>{user.name}</h2>
              <p className="profile-email">{user.email}</p>
              <span className={`chip ${user.role === 'admin' ? 'chip-teal' : 'chip-sage'}`}>
                {user.role === 'admin' ? 'Programme admin' : 'Learner'}
              </span>
              <dl className="meta-list profile-meta">
                <div>
                  <dt>Member since</dt>
                  <dd>
                    {new Date(user.createdAt).toLocaleDateString('en-GB', {
                      month: 'long',
                      year: 'numeric',
                    })}
                  </dd>
                </div>
                <div>
                  <dt>Enrolments</dt>
                  <dd>{enrolled}</dd>
                </div>
                <div>
                  <dt>Applications</dt>
                  <dd>{applications}</dd>
                </div>
                <div>
                  <dt>Latest level</dt>
                  <dd>{latest ? latest.level : 'Not assessed'}</dd>
                </div>
              </dl>
            </div>

            <div className="panel">
              <h2 className="panel-title">Recommendation inputs</h2>
              <ul className="profile-reco-list">
                <li>
                  <Icon name="pin" size={15} />
                  <span>
                    <strong>{user.district}</strong> prioritised in course and job searches
                  </span>
                </li>
                <li>
                  <Icon name="graduation" size={15} />
                  <span>
                    <strong>{user.education}</strong> used to flag eligibility
                  </span>
                </li>
                <li>
                  <Icon name="star" size={15} />
                  <span>
                    <strong>{user.interests.length}</strong> interests used for recommendations
                  </span>
                </li>
              </ul>
              <a className="link-arrow" href="#/skills">
                Back to dashboard <Icon name="arrow" size={14} />
              </a>
            </div>

            <div className="panel panel-quiet">
              <h2 className="panel-title">Courses in your district</h2>
              <p className="side-copy">
                {courses.filter((c) => c.published && c.district === user.district).length} published
                courses match {user.district}.{' '}
                {CATEGORIES.length} skill categories are available across the portal.
              </p>
              <a className="btn btn-primary btn-sm btn-block" href={`#/courses?district=${encodeURIComponent(user.district)}`}>
                See local courses
              </a>
            </div>
          </aside>
        </div>
      </section>
    </>
  )
}