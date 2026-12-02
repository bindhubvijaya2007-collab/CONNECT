import { useEffect, useState } from 'react'

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>
}

let deferredPrompt: InstallPromptEvent | null = null
const availabilityListeners = new Set<(available: boolean) => void>()

function announceAvailability() {
  const available = Boolean(deferredPrompt)
  availabilityListeners.forEach((listener) => listener(available))
}

/** Registers the install listener as early as possible (called from main.tsx). */
export function captureInstallPrompt() {
  if (typeof window === 'undefined') return
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    deferredPrompt = event as InstallPromptEvent
    announceAvailability()
  })
  window.addEventListener('appinstalled', () => {
    deferredPrompt = null
    announceAvailability()
  })
}

export function isStandalone(): boolean {
  if (typeof window === 'undefined') return false
  const modes = ['(display-mode: standalone)', '(display-mode: fullscreen)', '(display-mode: minimal-ui)']
  return (
    modes.some((mode) => window.matchMedia(mode).matches) ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  )
}

export function isIos(): boolean {
  if (typeof window === 'undefined') return false
  const ua = window.navigator.userAgent
  const touchMac = window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1
  return /iphone|ipad|ipod/i.test(ua) || touchMac
}

export function isSecureContextForPwa(): boolean {
  if (typeof window === 'undefined') return false
  return window.isSecureContext || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
}

export function useInstallState() {
  const [canPrompt, setCanPrompt] = useState(Boolean(deferredPrompt))
  const [installed, setInstalled] = useState(isStandalone)

  useEffect(() => {
    availabilityListeners.add(setCanPrompt)
    setCanPrompt(Boolean(deferredPrompt))

    const mode = window.matchMedia('(display-mode: standalone)')
    const refresh = () => setInstalled(isStandalone())
    mode.addEventListener('change', refresh)
    window.addEventListener('appinstalled', refresh)

    return () => {
      availabilityListeners.delete(setCanPrompt)
      mode.removeEventListener('change', refresh)
      window.removeEventListener('appinstalled', refresh)
    }
  }, [])

  return { canPrompt, installed, ios: isIos(), secure: isSecureContextForPwa() }
}

export async function promptInstall(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
  const event = deferredPrompt
  if (!event) return 'unavailable'
  await event.prompt()
  const choice = await event.userChoice
  if (choice.outcome === 'accepted') {
    deferredPrompt = null
    announceAvailability()
  }
  return choice.outcome
}

export function registerServiceWorker() {
  if (!import.meta.env.PROD) return
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return

  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register(`${import.meta.env.BASE_URL}sw.js`, { scope: import.meta.env.BASE_URL })
      .catch((error) => {
        console.warn('[CONNECT] Service worker registration failed:', error)
      })
  })
}
