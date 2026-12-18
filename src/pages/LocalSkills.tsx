import { useEffect, useMemo, useState } from 'react'
import { INDIA_STATES, districtsForState } from '../data/locations'
import { LOCAL_SKILLS, type LocalSkill } from '../data/localSkills'
import { api } from '../lib/api'
import { useApp } from '../lib/store'
import { Icon } from '../components/Icons'
import { GovernmentPlatformsSection } from '../components/GovernmentPlatforms'

type SkillRow = LocalSkill & {
  courses: number
  jobs: number
  scope: 'district' | 'state' | 'all'
}

function localRows(
  skills: LocalSkill[],
  courses: { category: string; district: string }[],
  jobs: { category: string }[],
  state: string,
  district: string,
  fallbackDistrict: string,
): SkillRow[] {
  return skills
    .filter((skill) => !state || !skill.states?.length || skill.states.includes(state))
    .map((skill) => {
    const related = skill.relatedCategory
    const inDistrict = district ? courses.filter((c) => c.category === related && c.district === district).length : 0
    const stateWide = state
      ? courses.filter((c) => c.category === related && (c.district === district || c.district === fallbackDistrict)).length
      : 0
    const all = courses.filter((c) => c.category === related).length
    return {
      ...skill,
      courses: inDistrict || stateWide || all,
      jobs: jobs.filter((job) => job.category === related).length,
      scope: inDistrict ? 'district' : stateWide ? 'state' : 'all',
    }
  })
}

export function LocalSkillsPage() {
  const { user, backend, courses, opportunities } = useApp()
  const [state, setState] = useState(user?.state ?? '')
  const [district, setDistrict] = useState(user?.district ?? '')
  const [category, setCategory] = useState('All')
  const [q, setQ] = useState('')
  const [remote, setRemote] = useState<SkillRow[] | null>(null)

  const districts = state ? districtsForState(state) : []
  const categories = useMemo(
    () => Array.from(new Set(LOCAL_SKILLS.map((skill) => skill.category))).sort(),
    [],
  )

  useEffect(() => {
    if (backend !== 'server') return
    const query = new URLSearchParams()
    if (state) query.set('state', state)
    if (district) query.set('district', district)
    if (category !== 'All') query.set('category', category)
    if (q.trim()) query.set('q', q.trim())
    let active = true
    api<{ skills: SkillRow[] }>(`/skills?${query.toString()}`)
      .then((data) => {
        if (active) setRemote(data.skills)
      })
      .catch(() => {
        if (active) setRemote(null)
      })
    return () => {
      active = false
    }
  }, [backend, category, district, q, state])

  const rows = useMemo(() => {
    const base = remote ?? localRows(LOCAL_SKILLS, courses, opportunities, state, district, user?.district ?? '')
    return base
      .filter((skill) => (category === 'All' ? true : skill.category === category))
      .filter((skill) =>
        q.trim()
          ? `${skill.name} ${skill.category} ${skill.description} ${skill.region}`.toLowerCase().includes(q.trim().toLowerCase())
          : true,
      )
  }, [category, courses, district, opportunities, q, remote, state, user?.district])

  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <p className="eyebrow">Objective 3 · Local skill promotion</p>
          <div className="page-head-row">
            <div>
              <h1 className="page-title">Local skill directory</h1>
              <p className="lede">
                Explore the trades that keep a district working — handloom, tailoring, crafts, farming, food,
                electrical and repair work — and the courses that teach them nearby.
              </p>
            </div>
            <p className="head-note">
              {rows.length} skills · {state || 'India'}
              {district ? ` · ${district}` : ''}
            </p>
          </div>
        </div>
      </section>

      <section className="section section-tight">
        <div className="wrap">
          <div className="filter-panel">
            <div className="filter-grid">
              <label className="field">
                <span>State or union territory</span>
                <select
                  value={state}
                  onChange={(event) => {
                    setState(event.target.value)
                    setDistrict('')
                  }}
                >
                  <option value="">All of India</option>
                  {INDIA_STATES.map((item) => (
                    <option key={item.name} value={item.name}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="field">
                <span>District</span>
                <select value={district} onChange={(event) => setDistrict(event.target.value)} disabled={!state}>
                  <option value="">{state ? 'All districts' : 'Choose a state first'}</option>
                  {districts.map((item) => (
                    <option key={item.name} value={item.name}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="field">
                <span>Find a skill</span>
                <input
                  value={q}
                  onChange={(event) => setQ(event.target.value)}
                  placeholder="Pottery, weaving, dairy…"
                />
              </label>
            </div>

            <div className="interest-chips category-chips">
              <button
                type="button"
                className={`interest-chip${category === 'All' ? ' is-on' : ''}`}
                onClick={() => setCategory('All')}
              >
                All skills
              </button>
              {categories.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`interest-chip${category === item ? ' is-on' : ''}`}
                  onClick={() => setCategory(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section section-tight">
        <div className="wrap">
          {rows.length === 0 ? (
            <div className="panel panel-quiet">
              <h2 className="panel-title">No skill matches that search.</h2>
              <p className="side-copy">Clear the search or choose a wider state to see the full directory.</p>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setQ('')
                  setCategory('All')
                  setState('')
                  setDistrict('')
                }}
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="skill-dir-grid">
              {rows.map((skill) => (
                <article key={skill.id} className="skill-dir-card">
                  <div className="skill-dir-head">
                    <span className="chip chip-sage">{skill.category}</span>
                    <span className="chip">{skill.level}</span>
                  </div>
                  <h2>{skill.name}</h2>
                  <p>{skill.description}</p>
                  <p className="skill-dir-why">
                    <Icon name="compass" size={14} /> {skill.importance}
                  </p>

                  <dl className="skill-dir-meta">
                    <div>
                      <dt>Duration</dt>
                      <dd>{skill.duration}</dd>
                    </div>
                    <div>
                      <dt>Common in</dt>
                      <dd>{skill.region}</dd>
                    </div>
                  </dl>

                  <div className="skill-dir-lists">
                    <div>
                      <p className="mini-title">Materials</p>
                      <div className="skill-pills">
                        {skill.materials.slice(0, 4).map((item) => (
                          <span key={item} className="skill-pill">
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="mini-title">Tools</p>
                      <div className="skill-pills">
                        {skill.tools.slice(0, 4).map((item) => (
                          <span key={item} className="skill-pill">
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="skill-dir-foot">
                    <span className="skill-dir-count">
                      <Icon name="book" size={14} /> {skill.courses} course{skill.courses === 1 ? '' : 's'}
                      {skill.scope === 'district'
                        ? ' in your district'
                        : skill.scope === 'state'
                          ? ' in your state'
                          : ' available online'}
                    </span>
                    <a
                      className="btn btn-primary btn-sm"
                      href={`#/courses?category=${encodeURIComponent(skill.relatedCategory)}${district ? `&district=${encodeURIComponent(district)}` : ''}&local=1`}
                    >
                      View courses
                    </a>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <GovernmentPlatformsSection />

      <section className="section section-tight">
        <div className="wrap narrow">
          <div className="panel panel-quiet">
            <h2 className="panel-title">Community skill mapping</h2>
            <p className="side-copy">
              District-level course and job counts decide the order above: your district first, then your state,
              then online options. If a district has no listing yet, the state and online options stay visible
              instead of an empty page. Trainers and administrators can add local skills through the admin API
              (<code>POST /api/admin/import</code> for catalogue data, and the local skills table for the directory).
            </p>
          </div>
        </div>
      </section>
    </>
  )
}
