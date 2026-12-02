import { useEffect, useState } from 'react'

const HOLD_MS = 900
const FADE_MS = 560

export function SplashScreen() {
  const [leaving, setLeaving] = useState(false)
  const [done, setDone] = useState(false)

  useEffect(() => {
    document.documentElement.classList.add('is-booting')
    const hold = window.setTimeout(() => setLeaving(true), HOLD_MS)
    const finish = window.setTimeout(() => {
      setDone(true)
      document.documentElement.classList.remove('is-booting')
    }, HOLD_MS + FADE_MS)

    return () => {
      window.clearTimeout(hold)
      window.clearTimeout(finish)
      document.documentElement.classList.remove('is-booting')
    }
  }, [])

  if (done) return null

  return (
    <div
      className={`app-splash${leaving ? ' is-leaving' : ''}`}
      role="status"
      aria-live="polite"
      aria-label="Loading CONNECT"
    >
      <div className="app-splash-inner">
        <span className="app-splash-mark" aria-hidden="true">
          <svg viewBox="0 0 64 64" width="40" height="40" fill="none">
            <path
              d="M44.8 41.6a18 18 0 1 1 0-19.2"
              stroke="currentColor"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <circle cx="32" cy="32" r="4.6" fill="#9DB79A" />
          </svg>
        </span>
        <p className="app-splash-word">CONNECT</p>
        <p className="app-splash-tag">Skills · Work · Nearby</p>
        <span className="app-splash-bar" aria-hidden="true">
          <span />
        </span>
      </div>
      <p className="app-splash-foot">Local Skill Development &amp; Employment Information Portal</p>
    </div>
  )
}
