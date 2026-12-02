import { useEffect, useState } from 'react'
import { Icon } from './Icons'
import { promptInstall, useInstallState } from '../lib/pwa'
import { useApp } from '../lib/store'

type Variant = 'sidebar' | 'menu' | 'sheet' | 'floating'

const STEPS: Record<'ios' | 'android' | 'desktop', { label: string; copy: string }[]> = {
  ios: [
    { label: 'Open Safari', copy: 'CONNECT installs from Safari on iPhone and iPad.' },
    { label: 'Tap Share', copy: 'The share button sits in the toolbar at the bottom of the screen.' },
    { label: 'Add to Home Screen', copy: 'Scroll the share sheet and choose “Add to Home Screen”.' },
    { label: 'Tap Add', copy: 'CONNECT opens full screen like any other app on your phone.' },
  ],
  android: [
    { label: 'Open the browser menu', copy: 'Tap the three-dot menu in Chrome or your browser.' },
    { label: 'Choose Install', copy: 'Pick “Install app” or “Add to Home screen”.' },
    { label: 'Confirm', copy: 'CONNECT is added to your home screen and app drawer.' },
  ],
  desktop: [
    { label: 'Use Chrome, Edge or Brave', copy: 'Installable apps are supported in Chromium browsers.' },
    { label: 'Look for the install icon', copy: 'It appears at the right edge of the address bar.' },
    { label: 'Click Install', copy: 'CONNECT then opens in its own window, offline ready.' },
  ],
}

export function InstallApp({ variant = 'sidebar' }: { variant?: Variant }) {
  const { canPrompt, installed, ios, secure } = useInstallState()
  const { notify } = useApp()
  const [helpOpen, setHelpOpen] = useState(false)

  useEffect(() => {
    if (!helpOpen) return
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setHelpOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [helpOpen])

  if (installed) return null

  const platform = ios ? 'ios' : /android/i.test(navigator.userAgent) ? 'android' : 'desktop'

  async function start() {
    if (!canPrompt) {
      setHelpOpen(true)
      return
    }
    const outcome = await promptInstall()
    if (outcome === 'accepted') notify('CONNECT installed — open it from your home screen.', 'success')
    else if (outcome === 'dismissed') notify('Installation cancelled. You can install any time.', 'default')
    else setHelpOpen(true)
  }

  const dialog = helpOpen ? (
    <div className="install-modal-backdrop" onClick={() => setHelpOpen(false)}>
      <div
        className="install-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="install-title"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          className="install-modal-close"
          onClick={() => setHelpOpen(false)}
          aria-label="Close install instructions"
        >
          <Icon name="close" size={17} />
        </button>
        <span className="install-modal-mark" aria-hidden="true">
          <svg viewBox="0 0 64 64" width="26" height="26" fill="none">
            <path d="M44.8 41.6a18 18 0 1 1 0-19.2" stroke="currentColor" strokeWidth="8" strokeLinecap="round" />
            <circle cx="32" cy="32" r="4.6" fill="#9DB79A" />
          </svg>
        </span>
        <h2 id="install-title">Install CONNECT</h2>
        <p className="install-modal-lede">
          Keep local courses, assessments and job openings one tap away. The installed app runs full
          screen and keeps working when your connection drops.
        </p>
        <ol className="install-steps">
          {STEPS[platform].map((step) => (
            <li key={step.label}>
              <span>
                <strong>{step.label}</strong>
                <small>{step.copy}</small>
              </span>
            </li>
          ))}
        </ol>
        {!secure ? (
          <p className="install-modal-note">
            Installation needs a secure connection. Open CONNECT over HTTPS (or on localhost while
            developing) and the browser will offer the install prompt.
          </p>
        ) : (
          <p className="install-modal-note">
            Already added? Look for the CONNECT icon on your home screen or app list.
          </p>
        )}
        <div className="btn-row">
          <button type="button" className="btn btn-primary" onClick={() => setHelpOpen(false)}>
            Got it
          </button>
        </div>
      </div>
    </div>
  ) : null

  if (variant === 'menu') {
    return (
      <>
        <button type="button" className="app-menu-install" onClick={start}>
          <Icon name="download" size={16} /> Install app
        </button>
        {dialog}
      </>
    )
  }

  if (variant === 'sheet') {
    return (
      <>
        <button type="button" className="btn btn-primary btn-sm" onClick={start}>
          Install app
        </button>
        {dialog}
      </>
    )
  }

  if (variant === 'floating') {
    return (
      <>
        <button type="button" className="install-fab" onClick={start}>
          <Icon name="download" size={16} />
          <span>Install app</span>
        </button>
        {dialog}
      </>
    )
  }

  return (
    <>
      <div className="app-install-card">
        <div className="app-install-head">
          <span className="app-install-icon" aria-hidden="true">
            <Icon name="download" size={15} />
          </span>
          <span className="app-install-text">
            <strong>Install CONNECT</strong>
            <small>{ios ? 'Add it to your home screen' : 'Full screen, offline ready'}</small>
          </span>
        </div>
        <button type="button" className="btn btn-primary btn-sm" onClick={start}>
          Install app
        </button>
      </div>
      {dialog}
    </>
  )
}
