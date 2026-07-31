import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

/**
 * Lightweight hash-based router.
 *
 * Routes are encoded in the URL hash so deep links survive a refresh and
 * work on any static host (no server-side router needed).  Format:
 *
 *   #/                   → home (landing)
 *   #/shop               → shop listing
 *   #/product/:id        → single product
 *   #/blog               → blog
 *   #/contact            → contact
 *   #/cart               → cart
 *   #/checkout           → checkout
 *
 * Navigation goes through `history.pushState` so we always control the URL
 * change AND always trigger a React re-render — even when clicking a link
 * to the page you're already on.
 *
 * <PageContext> exposes:
 *   - page      : current page key ('home' | 'shop' | 'product' | ...)
 *   - params    : parsed dynamic segments (e.g. { id: '...' })
 *   - navigate  : (to, opts?) => void  — push a new route, scrolls top
 *   - back      : () => void           — history.back()
 */

const PageContext = createContext(null)

/** Normalise any route target to a canonical form like '/shop' or '/'. */
function normalizePath(to) {
  let p = String(to ?? '/').replace(/^#+/, '')
  if (!p.startsWith('/')) p = '/' + p
  p = '/' + p.replace(/^\/+|\/+$/g, '')
  return p === '' ? '/' : p
}

/** Parse a hash string like '#/product/42' into { page, params, raw }. */
function parseHash(hash) {
  // Strip a leading '#' if present, then drop leading/trailing slashes.
  const stripped = String(hash || '').replace(/^#/, '')
  const trimmed  = stripped.replace(/^\/+|\/+$/g, '')
  const parts    = trimmed.split('/').filter(Boolean)
  const [page = 'home', ...rest] = parts
  const params = {}
  if (page === 'product') params.id = rest[0]
  return { page, params, raw: trimmed }
}

export function PageProvider({ children }) {
  const [route, setRoute] = useState(() => parseHash(window.location.hash))

  // Keep state in sync with the URL for back/forward and manual edits.
  useEffect(() => {
    const syncFromUrl = () => setRoute(parseHash(window.location.hash))
    window.addEventListener('hashchange', syncFromUrl)
    window.addEventListener('popstate',  syncFromUrl)
    return () => {
      window.removeEventListener('hashchange', syncFromUrl)
      window.removeEventListener('popstate',  syncFromUrl)
    }
  }, [])

  /**
   * Programmatically navigate.
   * Always re-renders — even when clicking a link to the current page —
   * by updating state directly, independent of whether the URL changed.
   */
  const navigate = useCallback((to, { replace = false, scroll = 'top' } = {}) => {
    const path = normalizePath(to)
    const hashFragment = path === '/' ? '/' : path    // '#/' for home, '#/shop' otherwise
    const newUrl = `${window.location.pathname}${window.location.search}#${hashFragment}`

    if (replace) {
      window.history.replaceState(null, '', newUrl)
    } else {
      window.history.pushState(null, '', newUrl)
    }

    // Always force a React re-render with the parsed path.  This is what
    // makes clicking a same-page link work, and what makes programmatic
    // navigation reliable regardless of browser hash quirks.
    setRoute(parseHash(path))

    if (scroll === 'top') {
      window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' })
    }
  }, [])

  const back = useCallback(() => window.history.back(), [])

  const value = useMemo(
    () => ({ page: route.page, params: route.params, navigate, back }),
    [route.page, route.params, navigate, back],
  )

  return <PageContext.Provider value={value}>{children}</PageContext.Provider>
}

export function usePage() {
  const ctx = useContext(PageContext)
  if (!ctx) throw new Error('usePage must be used inside <PageProvider>')
  return ctx
}

/** Build a deep-linkable hash href for an anchor — preserves the leading '/'. */
export function pageHref(to) {
  const path = normalizePath(to)
  return path === '/' ? '#/' : `#${path}`
}