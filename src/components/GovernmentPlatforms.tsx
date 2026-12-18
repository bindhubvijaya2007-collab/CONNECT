import { useMemo, useState } from 'react'
import { GOVERNMENT_PLATFORMS, type GovernmentPlatform } from '../data/governmentPlatforms'
import { Icon } from './Icons'

const CATEGORIES: (GovernmentPlatform['category'] | 'All')[] = [
  'All',
  'Skill development',
  'Employment',
  'Education',
  'Entrepreneurship',
  'Rural and youth',
  'State portal',
]

export function GovernmentPlatformsSection() {
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All')
  const list = useMemo(
    () => (category === 'All' ? GOVERNMENT_PLATFORMS : GOVERNMENT_PLATFORMS.filter((item) => item.category === category)),
    [category],
  )

  return (
    <section className="section section-tight" id="government-platforms">
      <div className="wrap">
        <div className="section-head">
          <div>
            <p className="eyebrow">Government skill-development platforms</p>
            <h2 className="section-title">Official Indian government portals</h2>
            <p className="side-copy">
              Curated links to official Government of India and state skilling, employment, education,
              entrepreneurship and open-data portals. Each link opens the platform’s own website.
            </p>
          </div>
          <p className="head-note">{list.length} official platforms</p>
        </div>

        <div className="interest-chips category-chips gov-chips">
          {CATEGORIES.map((item) => (
            <button
              key={item}
              type="button"
              className={`interest-chip${category === item ? ' is-on' : ''}`}
              onClick={() => setCategory(item)}
            >
              {item === 'All' ? 'All platforms' : item}
            </button>
          ))}
        </div>

        <div className="gov-grid">
          {list.map((platform) => (
            <article key={platform.id} className="panel gov-card">
              <div className="gov-card-top">
                <span className="chip chip-sage">{platform.category}</span>
                <span className="chip">Official link</span>
              </div>
              <h3 className="gov-name">{platform.name}</h3>
              <p className="gov-owner">{platform.owner}</p>
              <p className="gov-summary">{platform.summary}</p>
              <ul className="gov-list">
                {platform.whatYouCanDo.map((item) => (
                  <li key={item}>
                    <Icon name="check" size={13} /> {item}
                  </li>
                ))}
              </ul>
              <p className="gov-note">{platform.integrationNote}</p>
              <a
                className="btn btn-primary btn-sm btn-block"
                href={platform.url}
                target="_blank"
                rel="noreferrer noopener"
              >
                <Icon name="globe" size={14} /> Open {platform.shortName}
              </a>
            </article>
          ))}
        </div>

        <div className="panel panel-quiet gov-disclosure">
          <h3 className="panel-title">How these integrations work</h3>
          <p className="side-copy">
            CONNECT links to the official portals above. At the time of writing, these platforms do not
            publish a public self-serve API for course or job listings, so CONNECT does not claim a live
            API feed from them and does not scrape them. The one optional API connector is for the Open
            Government Data platform (data.gov.in). It stays disabled until the server operator sets{' '}
            <code>DATA_GOV_IN_API_KEY</code> in the server environment. API keys are stored on the server
            only and are never sent to the browser.
          </p>
        </div>
      </div>
    </section>
  )
}
