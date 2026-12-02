import { useEffect, useState } from 'react'

export type Route = {
  path: string
  parts: string[]
  query: URLSearchParams
}

function read(): Route {
  const raw = window.location.hash.replace(/^#/, '') || '/'
  const [pathname, search = ''] = raw.split('?')
  const path = pathname.startsWith('/') ? pathname : `/${pathname}`
  return {
    path,
    parts: path.split('/').filter(Boolean),
    query: new URLSearchParams(search),
  }
}

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(read)

  useEffect(() => {
    const onChange = () => setRoute(read())
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  return route
}

export function navigate(to: string) {
  const next = to.startsWith('#') ? to.slice(1) : to
  if (window.location.hash.replace(/^#/, '') === next) {
    window.scrollTo({ top: 0, behavior: 'auto' })
    return
  }
  window.location.hash = next
}

export function isActive(path: string, href: string): boolean {
  if (href === '/') return path === '/'
  return path === href || path.startsWith(`${href}/`)
}
