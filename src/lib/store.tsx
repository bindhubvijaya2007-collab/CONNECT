import { useContext, useEffect, useState, type ReactNode } from 'react'
import { AppContext } from './appTypes'
import { probeApi } from './api'
import { LocalAppProvider } from './localStore'
import { RemoteProvider } from './remote'

export * from './appTypes'

/**
 * Chooses the data layer once, on first load:
 *
 *  - **server** — the CONNECT API is reachable. Accounts, courses, progress,
 *    assessments and applications live in the SQLite database and every action
 *    is an API call.
 *  - **browser** — the API is not reachable (for example the static GitHub
 *    Pages build). The app keeps working with its labelled demo dataset in
 *    localStorage so the live preview is never broken.
 */
export function AppProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<'checking' | 'server' | 'browser'>('checking')

  useEffect(() => {
    let active = true
    probeApi().then((online) => {
      if (active) setMode(online ? 'server' : 'browser')
    })
    return () => {
      active = false
    }
  }, [])

  if (mode === 'checking') {
    return (
      <div className="app-boot" role="status" aria-live="polite">
        <span className="app-boot-mark" aria-hidden="true">
          C
        </span>
        <p>Loading CONNECT</p>
        <small>Connect to skills. Connect to opportunities.</small>
      </div>
    )
  }

  if (mode === 'server') return <RemoteProvider>{children}</RemoteProvider>
  return <LocalAppProvider>{children}</LocalAppProvider>
}

export function useApp() {
  const value = useContext(AppContext)
  if (!value) throw new Error('useApp must be used inside AppProvider')
  return value
}
