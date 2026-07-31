import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { usePage, pageHref } from '../context/PageContext'
import { useCart } from '../context/CartContext'

/* Navigation items route to dedicated pages via the hash router. */
const NAV = [
  { label: 'Collection', route: '/shop',     hash: null },
  { label: 'Blog',       route: '/blog',     hash: null },
  { label: 'Contact',    route: '/contact',  hash: null },
]

/**
 * Royal crown mark + RWERS wordmark — the original brand mark, kept
 * verbatim from the previous header so brand identity is preserved.
 * Inline SVG so it ships with zero asset dependency.
 */
function CrownMark({ size = 36 }) {
  return (
    <svg
      viewBox="0 0 64 48"
      width={size}
      height={size * 0.75}
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="rwc" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F5DDB8" />
          <stop offset="0.5" stopColor="#D49955" />
          <stop offset="1" stopColor="#9C6B36" />
        </linearGradient>
      </defs>
      <path
        d="M8 28 L16 8 L24 22 L32 4 L40 22 L48 8 L56 28 L56 36 L8 36 Z"
        fill="url(#rwc)"
      />
      <circle cx="16" cy="14" r="2.2" fill="#FBF8F1" />
      <circle cx="32" cy="12" r="2.6" fill="#FBF8F1" />
      <circle cx="48" cy="14" r="2.2" fill="#FBF8F1" />
      <rect x="6" y="36" width="52" height="3" fill="url(#rwc)" />
      <rect x="10" y="40" width="44" height="2" fill="url(#rwc)" opacity="0.7" />
    </svg>
  )
}

/**
 * Wraps the original CrownMark + RWERS wordmark so it can be reused in
 * both the desktop header and the mobile drawer.  Navigates back to the
 * landing page via the page context so the URL is canonical on every page.
 */
function BrandMark({ size = 32, onNavigate }) {
  const { navigate } = usePage()
  const goHome = (e) => {
    e.preventDefault()
    navigate('/')
    if (onNavigate) onNavigate()
  }
  return (
    <a href="#/" onClick={goHome} className="group flex items-center gap-3" aria-label="RWERS home">
      <CrownMark size={size} />
      <div className="leading-none">
        <p className="font-playfair italic text-xl text-diamond-100 tracking-[0.18em] transition-colors duration-500 group-hover:text-gold-200">
          RWERS
        </p>
        <p className="mt-1 text-[9px] uppercase tracking-ultra text-gold-200/70">
          Maison de Horlogerie
        </p>
      </div>
    </a>
  )
}

/**
 * A thin vertical divider used between menu items.  Letterform "v" in the
 * reference reads as a tally / separator; we render it as an actual glyph
 * so the rhythm matches the reference, but in a tiny serif italic so it
 * feels editorial rather than ornamental.
 */
function Divider() {
  return (
    <span
      aria-hidden="true"
      className="select-none px-3 font-playfair italic text-xs text-diamond-200/40"
    >
      v
    </span>
  )
}

/**
 * Small monoline icon set — drawn inline so the header stays asset-light.
 */
function IconSearch({ size = 16 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" />
      <path d="M20 20l-3.6-3.6" strokeLinecap="round" />
    </svg>
  )
}

function IconGlobe({ size = 16 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <ellipse cx="12" cy="12" rx="4.5" ry="9" />
      <path d="M3 12h18" />
    </svg>
  )
}

function IconUser({ size = 16 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <circle cx="12" cy="8.5" r="3.5" />
      <path d="M4.5 20c1.4-3.6 4.3-5.5 7.5-5.5s6.1 1.9 7.5 5.5" strokeLinecap="round" />
    </svg>
  )
}

function IconCart({ size = 16 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <path d="M3.5 4h2.2l2 12.2a1.4 1.4 0 0 0 1.4 1.15h8.4a1.4 1.4 0 0 0 1.38-1.15L20.7 7H7" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="10" cy="20" r="1.1" fill="currentColor" />
      <circle cx="17" cy="20" r="1.1" fill="currentColor" />
    </svg>
  )
}

/**
 * Centered desktop pill — every item routes to a dedicated page through
 * the page context so navigation never triggers a full reload.
 */
function NavPill() {
  const { navigate, page } = usePage()
  return (
    <nav
      aria-label="Primary"
      className="hidden lg:flex items-center rounded-full border border-diamond-100/[0.08] bg-noir-900/30 px-2 py-1 backdrop-blur-md"
    >
      {NAV.map((item, i) => {
        const active = page === item.route.replace('/', '')
        return (
          <span key={item.label} className="flex items-center">
            <a
              href={pageHref(item.route)}
              onClick={(e) => { e.preventDefault(); navigate(item.route) }}
              aria-current={active ? 'page' : undefined}
              className={`group relative rounded-full px-3 py-2 text-[11.5px] uppercase tracking-[0.28em] transition-colors duration-300 ${
                active ? 'text-gold-200' : 'text-diamond-200/75 hover:text-gold-200'
              }`}
            >
              {item.label}
              <span className={`pointer-events-none absolute inset-x-3 -bottom-0.5 h-px bg-gradient-to-r from-transparent via-gold-300 to-transparent transition-transform duration-500 ${
                active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
              }`} />
            </a>
            {i < NAV.length - 1 && <Divider />}
          </span>
        )
      })}
    </nav>
  )
}

/**
 * Right-side utility cluster — search/account/cart + mobile burger.
 * Each button routes through the page context rather than relying on
 * hash anchors so the dedicated CartPage can mount properly.
 */
function UtilityCluster({ cartCount, onOpenMobile }) {
  const { navigate } = usePage()
  return (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={() => navigate('/shop')}
        aria-label="Search the collection"
        className="hidden sm:grid h-10 w-10 place-items-center rounded-full border border-diamond-100/[0.08] text-diamond-200/70 transition-colors hover:border-gold-300/40 hover:text-gold-200"
      >
        <IconSearch />
      </button>

      <button
        type="button"
        onClick={() => navigate('/account')}
        aria-label="Account portal"
        className="hidden sm:grid h-10 w-10 place-items-center rounded-full border border-diamond-100/[0.08] text-diamond-200/70 transition-colors hover:border-gold-300/40 hover:text-gold-200"
      >
        <IconUser />
      </button>

      {/* Cart — round button with a dynamic count bubble */}
      <button
        type="button"
        onClick={() => navigate('/cart')}
        aria-label={`Cart, ${cartCount} ${cartCount === 1 ? 'item' : 'items'}`}
        className="relative grid h-10 w-10 place-items-center rounded-full border border-diamond-100/[0.08] text-diamond-200/70 transition-colors hover:border-gold-300/40 hover:text-gold-200"
      >
        <IconCart />
        {cartCount > 0 && (
          <span
            aria-hidden="true"
            className="absolute -top-1 -right-1 grid min-h-[18px] min-w-[18px] place-items-center rounded-full bg-gradient-to-br from-rose-400 via-rose-600 to-rose-800 px-1 text-[10px] font-medium leading-none text-diamond-50 shadow-[0_4px_10px_-3px_rgba(168,42,62,0.55)] ring-2 ring-noir-900"
          >
            {cartCount > 99 ? '99+' : cartCount}
          </span>
        )}
      </button>

      {/* Mobile burger — only visible below the lg breakpoint */}
      <button
        type="button"
        onClick={onOpenMobile}
        className="lg:hidden ml-1 grid h-10 w-10 place-items-center rounded-full border border-diamond-100/[0.08] text-diamond-100"
        aria-label="Open menu"
      >
        <div className="space-y-1.5">
          <span className="block h-px w-5 bg-current" />
          <span className="block h-px w-5 bg-current" />
          <span className="block h-px w-3 bg-current ml-auto" />
        </div>
      </button>
    </div>
  )
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const { count: cartCount } = useCart()

  // Lock body scroll while the mobile sheet is open.
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      <motion.header
        initial={{ y: -32, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          scrolled
            ? 'backdrop-blur-xl bg-noir-900/55 border-b border-diamond-100/[0.06]'
            : 'bg-transparent'
        }`}
      >
        <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-between px-6 lg:px-10">
          {/* Brand */}
          <BrandMark />

          {/* Desktop nav — centered pill, matches the reference rhythm */}
          <NavPill />

          {/* Utility cluster */}
          <UtilityCluster cartCount={cartCount} onOpenMobile={() => setOpen(true)} />
        </div>
      </motion.header>

      {/* Mobile drawer — slides from the right, matches the reference rhythm */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              key="scrim"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
              className="fixed inset-0 z-[55] bg-noir-900/60 backdrop-blur-sm lg:hidden"
              onClick={() => setOpen(false)}
              aria-hidden="true"
            />

            <motion.aside
              key="drawer"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 280, damping: 32 }}
              role="dialog"
              aria-modal="true"
              aria-label="Site menu"
              className="fixed inset-y-0 right-0 z-[60] flex w-[88%] max-w-sm flex-col border-l border-diamond-100/[0.06] bg-noir-900/95 backdrop-blur-2xl lg:hidden"
            >
              {/* Drawer head */}
              <div className="flex items-center justify-between px-6 h-20 border-b border-diamond-100/[0.06]">
                <BrandMark size={36} onNavigate={() => setOpen(false)} />
                <button
                  onClick={() => setOpen(false)}
                  className="grid h-10 w-10 place-items-center rounded-full border border-diamond-100/[0.08] text-diamond-100"
                  aria-label="Close menu"
                >
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.4">
                    <path d="M5 5l14 14M19 5L5 19" strokeLinecap="round" />
                  </svg>
                </button>
              </div>

              {/* Drawer body */}
              <nav className="flex-1 overflow-y-auto px-6 py-8">
                <p className="mb-6 text-[10px] uppercase tracking-[0.42em] text-diamond-200/45">
                  Menu
                </p>
                <ul className="space-y-1">
                  {NAV.map((item, i) => (
                    <motion.li
                      key={item.label}
                      initial={{ opacity: 0, x: 16 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.06 + i * 0.05, duration: 0.45 }}
                    >
                      <a
                        href={pageHref(item.route)}
                        onClick={(e) => { e.preventDefault(); setOpen(false); navigate(item.route) }}
                        className="group flex items-center justify-between rounded-md px-3 py-3 font-playfair italic text-2xl text-diamond-100 transition-colors hover:bg-diamond-100/[0.03] hover:text-gold-200"
                      >
                        <span>{item.label}</span>
                        <span className="font-sans text-xs not-italic text-diamond-200/30 transition-colors group-hover:text-gold-200/60">
                          0{i + 1}
                        </span>
                      </a>
                    </motion.li>
                  ))}
                </ul>

                <p className="mt-10 mb-4 text-[10px] uppercase tracking-[0.42em] text-diamond-200/45">
                  Account
                </p>
                <ul className="space-y-1 text-sm tracking-widest text-diamond-200/70">
                  <li>
                    <a href={pageHref('/shop')} onClick={(e) => { e.preventDefault(); setOpen(false); navigate('/shop') }} className="flex items-center gap-3 rounded-md px-3 py-2 hover:bg-diamond-100/[0.03] hover:text-gold-200">
                      <IconSearch /> Search
                    </a>
                  </li>
                  <li>
                    <a href={pageHref('/account')} onClick={(e) => { e.preventDefault(); setOpen(false); navigate('/account') }} className="flex items-center gap-3 rounded-md px-3 py-2 hover:bg-diamond-100/[0.03] hover:text-gold-200">
                      <IconUser /> Account
                    </a>
                  </li>
                  <li>
                    <a href={pageHref('/cart')} onClick={(e) => { e.preventDefault(); setOpen(false); navigate('/cart') }} className="flex items-center justify-between gap-3 rounded-md px-3 py-2 hover:bg-diamond-100/[0.03] hover:text-gold-200">
                      <span className="flex items-center gap-3">
                        <IconCart /> Cart
                      </span>
                      {cartCount > 0 && (
                        <span className="rounded-full bg-gradient-to-br from-rose-400 via-rose-600 to-rose-800 px-2 py-0.5 text-[10px] font-medium text-diamond-50">
                          {cartCount > 99 ? '99+' : cartCount}
                        </span>
                      )}
                    </a>
                  </li>
                  <li>
                    <a href="#locale" onClick={(e) => e.preventDefault()} className="flex items-center gap-3 rounded-md px-3 py-2 hover:bg-diamond-100/[0.03] hover:text-gold-200">
                      <IconGlobe /> English · EUR
                    </a>
                  </li>
                </ul>
              </nav>

              {/* Drawer foot */}
              <div className="border-t border-diamond-100/[0.06] p-6">
                <a
                  href={pageHref('/shop')}
                  onClick={(e) => { e.preventDefault(); setOpen(false); navigate('/shop') }}
                  className="block w-full rounded-full bg-gold-shine py-3 text-center text-xs font-medium uppercase tracking-[0.32em] text-noir-900 shadow-gold-soft transition-all hover:shadow-gold-glow"
                >
                  Shop Collection
                </a>
                <p className="mt-4 text-center text-[10px] uppercase tracking-[0.42em] text-diamond-200/35">
                  Complimentary worldwide shipping
                </p>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  )
}