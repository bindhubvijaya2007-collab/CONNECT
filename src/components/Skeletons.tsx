import { useEffect, useState } from 'react'

/**
 * Small mount-time loading flag used by dashboard pages so the app shows a
 * skeleton instead of an empty frame while the first render settles.
 */
export function useInitialLoading(delay = 380) {
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), delay)
    return () => window.clearTimeout(timer)
  }, [delay])

  return loading
}

export function DashboardSkeleton() {
  return (
    <section className="section">
      <div className="wrap">
        <div className="skel-wrap" role="status" aria-live="polite">
          <div className="skel-head">
            <div className="skel-line" style={{ width: '120px' }} />
            <div className="skel-line lg" />
            <div className="skel-line md" />
          </div>
          <div className="skel-stats">
            <div className="skel-stat" />
            <div className="skel-stat" />
            <div className="skel-stat" />
            <div className="skel-stat" />
          </div>
          <div className="skel-grid">
            <div className="skel-card" />
            <div className="skel-card" style={{ height: '180px' }} />
          </div>
          <p className="app-loading-note">Loading your dashboard…</p>
        </div>
      </div>
    </section>
  )
}
