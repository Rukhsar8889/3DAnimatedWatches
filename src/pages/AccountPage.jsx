import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { usePage, pageHref } from '../context/PageContext'

/* ---------------------------------------------------------------------------
 *  Demo data — represents one returning customer.  In a real app this would
 *  come from an API keyed off the authenticated user.
 * ------------------------------------------------------------------------- */
const fmt  = (n) => new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 2 }).format(n)
const fmtN = (n) => new Intl.NumberFormat('en-IE').format(n)

const DEMO_USER = {
  id: 'cust-2026-0184',
  name: 'Léa Marchand',
  email: 'lea.marchand@maison.fr',
  initials: 'LM',
  joined: 'March 2021',
  tier: 'Atelier Gold',                 // tier label drives the badge color
  nextTier: 'Maison Noir',
  loyaltyPoints: 12_400,
  loyaltyProgress: 76,                   // percent toward next tier
  storeCredit: 240.0,                   // euros of store credit
  paymentMethods: [
    { id: 'pm-1', brand: 'Visa',       last4: '4242', exp: '08/28', isDefault: true },
    { id: 'pm-2', brand: 'Amex',       last4: '1009', exp: '01/27' },
  ],
  addresses: [
    { id: 'a1', label: 'Atelier Paris', line1: '14 Place Vendôme', city: '75001 Paris', country: 'France', isDefault: true },
    { id: 'a2', label: 'Residence',     line1: '8 Rue de Turenne', city: '75004 Paris', country: 'France' },
  ],
}

/* Recent orders — statuses drive colour & icon */
const ORDERS = [
  { id: 'RWX-2026-04812', placedAt: '24 July 2026', status: 'in_transit', total: 207.20, items: 2, eta: 'Tomorrow by 18:00',
    tracking: 'DHL · 0042 8847 3091 FR', line: [{ name: 'Rubber Strap · Submariner 41mm', variant: 'Black · Brushed · Classic' }] },
  { id: 'RWX-2026-04763', placedAt: '11 July 2026', status: 'processing', total: 4250.00, items: 1, eta: 'Ships in 2 days',
    line: [{ name: 'Aurora Diamond 36mm', variant: 'Rose gold · Diamond-set' }] },
  { id: 'RWX-2026-04620', placedAt: '28 June 2026', status: 'delivered',  total: 145.00, items: 1, eta: 'Delivered 02 July',
    line: [{ name: 'Cufflinks · Brushed Steel', variant: 'Engraved · LM' }] },
  { id: 'RWX-2026-04451', placedAt: '14 June 2026', status: 'delivered',  total: 320.00, items: 3, eta: 'Delivered 17 June',
    line: [{ name: 'Maison Pen · Lacquer', variant: 'Black · Gold nib' }] },
  { id: 'RWX-2026-04215', placedAt: '29 May 2026',  status: 'refunded',   total: 175.20, items: 1, eta: 'Refund completed 02 June',
    line: [{ name: 'Rubber Strap · Submariner 41mm', variant: 'Navy · PVD Black · Large' }] },
]

const STATUS_META = {
  in_transit: { label: 'In Transit',  color: 'bg-amber-400/15 text-amber-300 ring-amber-400/30'    },
  processing: { label: 'Processing',  color: 'bg-blue-400/15 text-blue-300 ring-blue-400/30'       },
  delivered:  { label: 'Delivered',   color: 'bg-emerald-400/15 text-emerald-300 ring-emerald-400/40' },
  refunded:   { label: 'Refunded',    color: 'bg-rose-500/15 text-rose-300 ring-rose-500/30'        },
}

/* Reviews the customer has left */
const REVIEWS = [
  { id: 'r1', product: 'Aurora Diamond 36mm',     stars: 5, title: 'Worth every euro',         body: 'The setting is exquisite — every facet catches the light.', date: '03 July 2026', helpful: 12 },
  { id: 'r2', product: 'Rubber Strap · Submariner 41mm', stars: 4, title: 'Excellent fit',   body: 'Replaces the OEM strap perfectly, tang buckle is solid.', date: '21 June 2026', helpful: 8  },
  { id: 'r3', product: 'Maison Pen · Lacquer',    stars: 5, title: 'A desk object',            body: 'Heavier than expected, exactly as I wanted.',            date: '17 June 2026', helpful: 5  },
  { id: 'r4', product: 'Cufflinks · Brushed Steel', stars: 4, title: 'Engraving is crisp',     body: 'Engraving came out better than I imagined.',            date: '02 June 2026', helpful: 3  },
]

const WISHLIST = [
  { id: 'wish-1', name: 'Nocturne Skeleton 41mm',  price: 5980, image: '/assets/media/Last Frame.png' },
  { id: 'wish-2', name: 'Horizon Steel 38mm',      price: 2890, image: '/assets/media/very first frame last.png' },
  { id: 'wish-3', name: '18mm Rose PVD Deployant', price: 34,   image: '/assets/media/secnd frame middle.png' },
]

const COUPONS = [
  { code: 'WELCOME10',   desc: '10% off your next order',            expires: '31 Aug 2026', claimed: false },
  { code: 'GOLD15',      desc: '15% off — Atelier Gold tier perk',   expires: 'On every order', claimed: true  },
  { code: 'BIRTHDAY-25', desc: '25% off during birthday month',      expires: 'Auto-applied',  claimed: false },
]

/* Stat-card data computed once from ORDERS so it stays consistent */
const orderStats = (() => {
  const totalOrders = ORDERS.length
  const totalSpent  = ORDERS.reduce((s, o) => s + o.total, 0)
  const inFlight    = ORDERS.filter((o) => o.status === 'in_transit' || o.status === 'processing').length
  return { totalOrders, totalSpent, inFlight }
})()

/* ---------------------------------------------------------------------------
 *  Tiny icon set
 * ------------------------------------------------------------------------- */
const Icon = {
  User: (p) => (<svg viewBox="0 0 24 24" width={p?.size || 16} height={p?.size || 16} fill="none" stroke="currentColor" strokeWidth="1.4" {...p}><circle cx="12" cy="8" r="3.5" /><path d="M4.5 20c1.4-3.6 4.3-5.5 7.5-5.5s6.1 1.9 7.5 5.5" strokeLinecap="round" /></svg>),
  Box:  (p) => (<svg viewBox="0 0 24 24" width={p?.size || 16} height={p?.size || 16} fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" {...p}><path d="M3 7l9-4 9 4v10l-9 4-9-4z" /><path d="M3 7l9 4 9-4M12 11v10" /></svg>),
  Card: (p) => (<svg viewBox="0 0 24 24" width={p?.size || 16} height={p?.size || 16} fill="none" stroke="currentColor" strokeWidth="1.4" {...p}><rect x="3" y="6" width="18" height="12" rx="1.5" /><path d="M3 10h18" /></svg>),
  Star: (p) => (<svg viewBox="0 0 24 24" width={p?.size || 16} height={p?.size || 16} fill="currentColor" {...p}><path d="M12 2.5l2.9 5.9 6.5.95-4.7 4.58 1.1 6.46L12 17.6 6.2 20.4l1.1-6.46L2.6 9.35l6.5-.95L12 2.5z" /></svg>),
  Heart:(p) => (<svg viewBox="0 0 24 24" width={p?.size || 16} height={p?.size || 16} fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" {...p}><path d="M12 21s-7.5-4.6-9.6-9.4C1.1 8.3 3 4.5 6.7 4.5c2 0 3.6 1 5.3 3 1.7-2 3.3-3 5.3-3 3.7 0 5.6 3.8 4.3 7.1C19.5 16.4 12 21 12 21z" /></svg>),
  Map:  (p) => (<svg viewBox="0 0 24 24" width={p?.size || 16} height={p?.size || 16} fill="none" stroke="currentColor" strokeWidth="1.4" {...p}><path d="M12 21s7-6 7-12a7 7 0 0 0-14 0c0 6 7 12 7 12z" /><circle cx="12" cy="9" r="2.5" /></svg>),
  Gear: (p) => (<svg viewBox="0 0 24 24" width={p?.size || 16} height={p?.size || 16} fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" {...p}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" /></svg>),
  Out:  (p) => (<svg viewBox="0 0 24 24" width={p?.size || 16} height={p?.size || 16} fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" {...p}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" /></svg>),
  Tag:  (p) => (<svg viewBox="0 0 24 24" width={p?.size || 16} height={p?.size || 16} fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" {...p}><path d="M20.6 13.4L13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z" /><circle cx="7.5" cy="7.5" r="1.2" fill="currentColor" /></svg>),
  Tick: (p) => (<svg viewBox="0 0 24 24" width={p?.size || 16} height={p?.size || 16} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M5 12l5 5L20 7" /></svg>),
  Mail: (p) => (<svg viewBox="0 0 24 24" width={p?.size || 16} height={p?.size || 16} fill="none" stroke="currentColor" strokeWidth="1.4" {...p}><rect x="3" y="6" width="18" height="12" rx="1.5" /><path d="M3 7l9 7 9-7" strokeLinejoin="round" /></svg>),
}

/* ---------------------------------------------------------------------------
 *  Top-level page
 * ------------------------------------------------------------------------- */
export default function AccountPage() {
  const { navigate } = usePage()
  const [authed, setAuthed] = useState(false)
  const [tab, setTab]       = useState('overview')

  /* The login screen is full-bleed; the dashboard takes the rest. */
  return (
    <section className="bg-noir-900 text-diamond-100">
      {!authed ? (
        <LoginGate onAuth={() => setAuthed(true)} />
      ) : (
        <Dashboard
          tab={tab}
          onTab={setTab}
          onSignOut={() => { setAuthed(false); setTab('overview') }}
          onShop={() => navigate('/shop')}
        />
      )}
    </section>
  )
}

/* ---------------------------------------------------------------------------
 *  Login screen
 * ------------------------------------------------------------------------- */
function LoginGate({ onAuth }) {
  const { navigate } = usePage()
  const [form, setForm]       = useState({ email: '', password: '' })
  const [error, setError]     = useState('')
  const [loading, setLoading] = useState(false)
  const update = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const submit = (e) => {
    e.preventDefault()
    setError('')
    if (!form.email || !form.password) {
      setError('Both fields are required to sign in.')
      return
    }
    setLoading(true)
    // Demo auth — real implementation would call the API.
    setTimeout(() => { setLoading(false); onAuth() }, 700)
  }

  const demoSignIn = () => {
    setForm({ email: DEMO_USER.email, password: 'demo · · · · · ·' })
    setLoading(true)
    setTimeout(() => { setLoading(false); onAuth() }, 600)
  }

  return (
    <div className="relative min-h-screen pt-20">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-radial-gold opacity-25" />
      <div className="relative mx-auto grid min-h-[calc(100vh-5rem)] max-w-[1440px] gap-10 px-6 lg:px-10 py-12 lg:grid-cols-2 lg:items-center">
        {/* Marketing column */}
        <div className="hidden lg:block">
          <p className="text-[11px] uppercase tracking-[0.42em] text-gold-200/70">Customer Portal</p>
          <h1 className="mt-3 font-playfair text-6xl tracking-tight">
            Welcome back<br />to the Maison.
          </h1>
          <p className="mt-6 max-w-md text-diamond-200/75">
            Track every order, manage your saved pieces, and unlock tier-based perks — complimentary engraving, early access, and private appointments at our ateliers.
          </p>
          <ul className="mt-8 space-y-2 text-sm text-diamond-200/80">
            <li className="flex items-center gap-2"><Icon.Tick className="text-emerald-300" /> Order tracking with concierge updates</li>
            <li className="flex items-center gap-2"><Icon.Tick className="text-emerald-300" /> Loyalty points redeemable as store credit</li>
            <li className="flex items-center gap-2"><Icon.Tick className="text-emerald-300" /> Wishlist sync across devices</li>
          </ul>
        </div>

        {/* Form column */}
        <div className="mx-auto w-full max-w-md rounded-2xl border border-diamond-100/[0.08] bg-noir-800/60 p-8 backdrop-blur-md">
          <p className="text-[11px] uppercase tracking-[0.42em] text-gold-300/80">Sign In</p>
          <h2 className="mt-2 font-playfair text-3xl">Your account</h2>

          <form onSubmit={submit} className="mt-6 space-y-4">
            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] uppercase tracking-[0.32em] text-diamond-200/55">Email</span>
              <input
                type="email"
                required
                value={form.email}
                onChange={update('email')}
                placeholder="you@maison.fr"
                className="rounded-xl border border-diamond-100/[0.08] bg-noir-900/60 px-4 py-3 text-sm text-diamond-100 placeholder:text-diamond-200/35 focus:border-gold-300/55 focus:outline-none focus:ring-2 focus:ring-gold-300/15"
                autoComplete="email"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-[11px] uppercase tracking-[0.32em] text-diamond-200/55">Password</span>
              <input
                type="password"
                required
                value={form.password}
                onChange={update('password')}
                placeholder="••••••••"
                className="rounded-xl border border-diamond-100/[0.08] bg-noir-900/60 px-4 py-3 text-sm text-diamond-100 placeholder:text-diamond-200/35 focus:border-gold-300/55 focus:outline-none focus:ring-2 focus:ring-gold-300/15"
                autoComplete="current-password"
              />
            </label>

            {error && <p className="text-xs text-rose-300">{error}</p>}

            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center gap-2 text-diamond-200/65">
                <input type="checkbox" className="accent-gold-300" /> Remember me
              </label>
              <a href="#forgot" onClick={(e) => e.preventDefault()} className="text-diamond-200/65 hover:text-gold-200">Forgot password?</a>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="block w-full rounded-full bg-gold-shine px-6 py-3 text-xs font-medium uppercase tracking-[0.32em] text-noir-900 shadow-gold-soft transition-all hover:shadow-gold-glow disabled:opacity-60"
            >
              <AnimatePresence mode="wait">
                <motion.span key={loading ? 's' : 'i'} initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -8, opacity: 0 }} transition={{ duration: 0.2 }} className="block">
                  {loading ? 'Signing in…' : 'Sign In'}
                </motion.span>
              </AnimatePresence>
            </button>

            <button
              type="button"
              onClick={demoSignIn}
              className="block w-full rounded-full border border-gold-300/40 px-6 py-3 text-[11px] uppercase tracking-[0.32em] text-gold-200 transition-colors hover:bg-gold-300/10"
            >
              Use Demo Account
            </button>
          </form>

          <p className="mt-6 text-center text-[11px] uppercase tracking-[0.32em] text-diamond-200/45">
            Not yet a member?{' '}
            <button
              type="button"
              onClick={() => alert('Registration is invite-only. Contact the concierge for an invitation.')}
              className="text-gold-200 hover:text-gold-100"
            >
              Request an invitation
            </button>
          </p>
          <p className="mt-2 text-center text-[11px] tracking-widest text-diamond-200/40">
            <button onClick={() => navigate('/shop')} className="hover:text-gold-200">Continue as guest →</button>
          </p>
        </div>
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------------------
 *  Dashboard (sidebar + content)
 * ------------------------------------------------------------------------- */
function Dashboard({ tab, onTab, onSignOut, onShop }) {
  const tabs = useMemo(() => ([
    { id: 'overview', label: 'Overview',  Icon: Icon.User },
    { id: 'orders',   label: 'Orders',    Icon: Icon.Box,  badge: orderStats.inFlight },
    { id: 'wallet',   label: 'Wallet',    Icon: Icon.Card },
    { id: 'reviews',  label: 'Reviews',   Icon: Icon.Star, badge: REVIEWS.length },
    { id: 'wishlist', label: 'Wishlist',  Icon: Icon.Heart, badge: WISHLIST.length },
    { id: 'addresses',label: 'Addresses', Icon: Icon.Map },
    { id: 'profile',  label: 'Profile',   Icon: Icon.Gear },
  ]), [])

  return (
    <div className="relative pt-24 lg:pt-28 pb-20">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-radial-emerald opacity-20" />

      {/* Greeting strip */}
      <div className="relative mx-auto max-w-[1440px] px-6 lg:px-10">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-diamond-100/[0.06] pb-6">
          <div>
            <p className="text-[11px] uppercase tracking-[0.42em] text-gold-200/70">Customer Portal</p>
            <h1 className="mt-2 font-playfair text-4xl lg:text-5xl">Bonjour, {DEMO_USER.name.split(' ')[0]}.</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-gradient-to-br from-gold-200 to-gold-500 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.32em] text-noir-900 shadow-gold-soft">
              <Icon.Star size={10} /> {DEMO_USER.tier}
            </span>
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-2 rounded-full border border-diamond-100/[0.08] px-3 py-1.5 text-[11px] uppercase tracking-[0.28em] text-diamond-200/75 transition-colors hover:border-gold-300/40 hover:text-gold-200"
            >
              <Icon.Out size={12} /> Sign Out
            </button>
          </div>
        </div>
      </div>

      <div className="relative mx-auto mt-8 grid max-w-[1440px] gap-8 px-6 lg:px-10 lg:grid-cols-12">
        {/* Sidebar */}
        <aside className="lg:col-span-3">
          <nav className="sticky top-28 space-y-1 rounded-2xl border border-diamond-100/[0.06] bg-noir-800/40 p-2">
            {tabs.map((t) => {
              const active = tab === t.id
              const TabIcon = t.Icon
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onTab(t.id)}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm transition-colors ${
                    active
                      ? 'bg-noir-700/70 text-diamond-100'
                      : 'text-diamond-200/70 hover:bg-noir-700/40 hover:text-gold-200'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <TabIcon size={14} />
                    {t.label}
                  </span>
                  {t.badge != null && (
                    <span className={`grid min-w-[1.5rem] place-items-center rounded-full px-2 py-0.5 text-[10px] font-medium ${
                      active ? 'bg-gold-300/15 text-gold-200' : 'bg-noir-900/60 text-diamond-200/55'
                    }`}>
                      {t.badge}
                    </span>
                  )}
                </button>
              )
            })}
          </nav>

          {/* Tier card */}
          <div className="mt-4 rounded-2xl border border-diamond-100/[0.06] bg-noir-800/40 p-5">
            <p className="text-[11px] uppercase tracking-[0.32em] text-gold-300/80">Loyalty Tier</p>
            <p className="mt-1 font-playfair text-lg">{DEMO_USER.tier}</p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-noir-900/80">
              <div className="h-full rounded-full bg-gradient-to-r from-gold-300 via-gold-400 to-gold-600" style={{ width: `${DEMO_USER.loyaltyProgress}%` }} />
            </div>
            <p className="mt-2 text-[11px] uppercase tracking-[0.32em] text-diamond-200/55">
              {DEMO_USER.loyaltyProgress}% to {DEMO_USER.nextTier}
            </p>
          </div>
        </aside>

        {/* Content */}
        <main className="lg:col-span-9">
          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.25 }}
            >
              {tab === 'overview' && <OverviewSection />}
              {tab === 'orders'   && <OrdersSection />}
              {tab === 'wallet'   && <WalletSection />}
              {tab === 'reviews'  && <ReviewsSection />}
              {tab === 'wishlist' && <WishlistSection onShop={onShop} />}
              {tab === 'addresses'&& <AddressesSection />}
              {tab === 'profile'  && <ProfileSection />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------------------
 *  Sections
 * ------------------------------------------------------------------------- */
function OverviewSection() {
  const stats = [
    { label: 'Lifetime Orders',   value: fmtN(orderStats.totalOrders), Icon: Icon.Box  },
    { label: 'Lifetime Spend',    value: fmt(orderStats.totalSpent),   Icon: Icon.Card },
    { label: 'Loyalty Points',    value: fmtN(DEMO_USER.loyaltyPoints),Icon: Icon.Star },
    { label: 'Reviews Published', value: fmtN(REVIEWS.length),         Icon: Icon.Tick },
  ]

  const inFlight = ORDERS.find((o) => o.status === 'in_transit')

  return (
    <div className="space-y-6">
      {/* Stat grid */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => {
          const I = s.Icon
          return (
            <div key={s.label} className="rounded-2xl border border-diamond-100/[0.06] bg-noir-800/40 p-4">
              <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.32em] text-diamond-200/55">
                <I size={12} /> {s.label}
              </div>
              <p className="mt-2 font-playfair text-2xl text-diamond-100">{s.value}</p>
            </div>
          )
        })}
      </div>

      {/* Current order */}
      {inFlight && (
        <div className="rounded-2xl border border-diamond-100/[0.06] bg-noir-800/40 p-5">
          <div className="flex items-center justify-between">
            <p className="text-[11px] uppercase tracking-[0.32em] text-gold-300/80">Current Order</p>
            <span className={`rounded-full px-2.5 py-1 text-[10px] font-medium ring-1 ${STATUS_META[inFlight.status].color}`}>
              {STATUS_META[inFlight.status].label}
            </span>
          </div>
          <p className="mt-3 font-playfair text-xl">{inFlight.line[0].name}</p>
          <p className="text-xs text-diamond-200/55">{inFlight.line[0].variant}</p>

          {/* Tracking steps */}
          <ol className="mt-5 grid grid-cols-4 gap-2 text-center text-[10px] uppercase tracking-[0.28em]">
            {['Placed', 'Packed', 'In Transit', 'Delivered'].map((step, i) => {
              const reached = ['Placed','Packed','In Transit'].indexOf(step) <= ['Placed','Packed','In Transit'].indexOf('In Transit')
              return (
                <li key={step} className="flex flex-col items-center gap-2">
                  <span className={`h-2.5 w-2.5 rounded-full ${reached ? 'bg-gold-300' : 'bg-noir-700'}`} />
                  <span className={reached ? 'text-diamond-100' : 'text-diamond-200/45'}>{step}</span>
                </li>
              )
            })}
          </ol>
          <p className="mt-4 text-xs text-diamond-200/65">
            ETA: <span className="text-diamond-100">{inFlight.eta}</span> · {inFlight.tracking}
          </p>
        </div>
      )}

      {/* Recent activity row */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-diamond-100/[0.06] bg-noir-800/40 p-5">
          <p className="text-[11px] uppercase tracking-[0.32em] text-gold-300/80">Active Coupons</p>
          <ul className="mt-3 space-y-2">
            {COUPONS.map((c) => (
              <li key={c.code} className="flex items-center justify-between gap-3 rounded-xl border border-diamond-100/[0.06] bg-noir-900/40 px-3 py-2">
                <div className="min-w-0">
                  <p className="font-mono text-sm tracking-wider text-diamond-100">{c.code}</p>
                  <p className="text-xs text-diamond-200/55">{c.desc}</p>
                </div>
                <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] uppercase tracking-widest ring-1 ${
                  c.claimed ? 'bg-emerald-500/15 text-emerald-300 ring-emerald-400/30' : 'bg-gold-300/10 text-gold-200 ring-gold-300/30'
                }`}>
                  {c.claimed ? 'Active' : 'Claim'}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-diamond-100/[0.06] bg-noir-800/40 p-5">
          <p className="text-[11px] uppercase tracking-[0.32em] text-gold-300/80">Wallet Snapshot</p>
          <dl className="mt-3 space-y-2 text-sm">
            <Row label="Store Credit"      value={fmt(DEMO_USER.storeCredit)} />
            <Row label="Loyalty Points"    value={`${fmtN(DEMO_USER.loyaltyPoints)} pts`} />
            <Row label="Lifetime Spend"    value={fmt(orderStats.totalSpent)} />
            <Row label="Avg Order Value"   value={fmt(orderStats.totalSpent / orderStats.totalOrders)} />
          </dl>
          <a href="#redeem" onClick={(e) => e.preventDefault()} className="mt-4 inline-flex items-center gap-2 rounded-full border border-gold-300/40 px-4 py-2 text-[11px] uppercase tracking-[0.32em] text-gold-200 transition-colors hover:bg-gold-300/10">
            <Icon.Tag size={12} /> Redeem points
          </a>
        </div>
      </div>
    </div>
  )
}

function OrdersSection() {
  return (
    <div className="rounded-2xl border border-diamond-100/[0.06] bg-noir-800/40 p-5">
      <div className="flex items-center justify-between">
        <p className="font-playfair text-2xl">All Orders</p>
        <p className="text-[11px] uppercase tracking-[0.32em] text-diamond-200/55">{ORDERS.length} total</p>
      </div>
      <ul className="mt-4 divide-y divide-diamond-100/[0.06]">
        {ORDERS.map((o) => (
          <li key={o.id} className="grid grid-cols-1 gap-3 py-4 sm:grid-cols-[1fr_auto_auto] sm:items-center sm:gap-6">
            <div>
              <p className="font-mono text-xs tracking-wider text-diamond-200/65">{o.id}</p>
              <p className="mt-0.5 font-playfair text-lg text-diamond-100">{o.line[0].name}</p>
              <p className="text-xs text-diamond-200/55">{o.line[0].variant} · {o.items} {o.items === 1 ? 'item' : 'items'} · placed {o.placedAt}</p>
            </div>
            <span className={`w-fit rounded-full px-2.5 py-1 text-[10px] font-medium ring-1 ${STATUS_META[o.status].color}`}>
              {STATUS_META[o.status].label}
            </span>
            <p className="font-playfair text-lg text-diamond-100 whitespace-nowrap">{fmt(o.total)}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}

function WalletSection() {
  const redeemValue = DEMO_USER.loyaltyPoints / 100   // 100 pts = €1
  return (
    <div className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-diamond-100/[0.06] bg-gradient-to-br from-gold-200/15 via-noir-800/60 to-noir-800/40 p-5">
          <p className="text-[11px] uppercase tracking-[0.32em] text-gold-300/80">Store Credit</p>
          <p className="mt-2 font-playfair text-3xl">{fmt(DEMO_USER.storeCredit)}</p>
          <p className="mt-1 text-xs text-diamond-200/55">Auto-applied at checkout</p>
        </div>
        <div className="rounded-2xl border border-diamond-100/[0.06] bg-noir-800/40 p-5">
          <p className="text-[11px] uppercase tracking-[0.32em] text-gold-300/80">Loyalty Points</p>
          <p className="mt-2 font-playfair text-3xl">{fmtN(DEMO_USER.loyaltyPoints)}</p>
          <p className="mt-1 text-xs text-diamond-200/55">≈ {fmt(redeemValue)} redeemable</p>
        </div>
        <div className="rounded-2xl border border-diamond-100/[0.06] bg-noir-800/40 p-5">
          <p className="text-[11px] uppercase tracking-[0.32em] text-gold-300/80">Member Since</p>
          <p className="mt-2 font-playfair text-3xl">{DEMO_USER.joined}</p>
          <p className="mt-1 text-xs text-diamond-200/55">5 years with the Maison</p>
        </div>
      </div>

      <div className="rounded-2xl border border-diamond-100/[0.06] bg-noir-800/40 p-5">
        <div className="flex items-center justify-between">
          <p className="font-playfair text-xl">Payment Methods</p>
          <button className="rounded-full border border-gold-300/40 px-3 py-1.5 text-[11px] uppercase tracking-[0.28em] text-gold-200 hover:bg-gold-300/10">Add card</button>
        </div>
        <ul className="mt-3 space-y-2">
          {DEMO_USER.paymentMethods.map((m) => (
            <li key={m.id} className="flex items-center justify-between gap-3 rounded-xl border border-diamond-100/[0.06] bg-noir-900/40 px-4 py-3">
              <div className="flex items-center gap-3">
                <span className="grid h-9 w-12 place-items-center rounded-md bg-gradient-to-br from-noir-700 to-noir-900 text-[11px] font-medium text-diamond-100 ring-1 ring-diamond-100/10">
                  {m.brand}
                </span>
                <div>
                  <p className="font-mono text-sm tracking-wider">•••• •••• •••• {m.last4}</p>
                  <p className="text-xs text-diamond-200/55">Expires {m.exp}</p>
                </div>
              </div>
              {m.isDefault && (
                <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] uppercase tracking-widest text-emerald-300 ring-1 ring-emerald-400/30">Default</span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function ReviewsSection() {
  return (
    <div className="rounded-2xl border border-diamond-100/[0.06] bg-noir-800/40 p-5">
      <div className="flex items-center justify-between">
        <p className="font-playfair text-2xl">Your Reviews</p>
        <p className="text-[11px] uppercase tracking-[0.32em] text-diamond-200/55">{REVIEWS.length} published · {REVIEWS.reduce((s,r) => s + r.helpful, 0)} helpful votes</p>
      </div>
      <ul className="mt-4 space-y-3">
        {REVIEWS.map((r) => (
          <li key={r.id} className="rounded-xl border border-diamond-100/[0.06] bg-noir-900/40 p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-playfair text-lg">{r.product}</p>
                <p className="text-xs text-diamond-200/55">{r.date}</p>
              </div>
              <div className="flex shrink-0 items-center gap-0.5 text-gold-300">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Icon.Star key={i} size={12} className={i < r.stars ? '' : 'opacity-25'} />
                ))}
              </div>
            </div>
            <p className="mt-2 text-sm text-diamond-100">{r.title}</p>
            <p className="mt-1 text-sm text-diamond-200/65">{r.body}</p>
            <p className="mt-2 text-[11px] uppercase tracking-[0.32em] text-diamond-200/45">{r.helpful} found helpful</p>
          </li>
        ))}
      </ul>
    </div>
  )
}

function WishlistSection({ onShop }) {
  return (
    <div className="rounded-2xl border border-diamond-100/[0.06] bg-noir-800/40 p-5">
      <div className="flex items-center justify-between">
        <p className="font-playfair text-2xl">Saved Pieces</p>
        <button onClick={onShop} className="text-[11px] uppercase tracking-[0.32em] text-diamond-200/55 hover:text-gold-200">
          Browse the Atelier →
        </button>
      </div>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {WISHLIST.map((w) => (
          <li key={w.id} className="rounded-xl border border-diamond-100/[0.06] bg-noir-900/40 p-4">
            <div className="aspect-square overflow-hidden rounded-lg bg-noir-700">
              <img src={w.image} alt={w.name} className="h-full w-full object-cover" />
            </div>
            <p className="mt-3 font-playfair text-lg">{w.name}</p>
            <p className="text-sm text-diamond-200/65">{fmt(w.price)}</p>
            <div className="mt-3 flex items-center gap-2">
              <button className="flex-1 rounded-full bg-gold-shine py-1.5 text-[11px] uppercase tracking-[0.32em] text-noir-900">Add to bag</button>
              <button aria-label="Remove from wishlist" className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-rose-400 via-rose-600 to-rose-800 text-diamond-50 shadow-[0_4px_10px_-4px_rgba(130,24,43,0.55)] hover:scale-110">
                <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

function AddressesSection() {
  return (
    <div className="rounded-2xl border border-diamond-100/[0.06] bg-noir-800/40 p-5">
      <div className="flex items-center justify-between">
        <p className="font-playfair text-2xl">Saved Addresses</p>
        <button className="rounded-full border border-gold-300/40 px-3 py-1.5 text-[11px] uppercase tracking-[0.28em] text-gold-200 hover:bg-gold-300/10">Add new</button>
      </div>
      <ul className="mt-4 space-y-3">
        {DEMO_USER.addresses.map((a) => (
          <li key={a.id} className="rounded-xl border border-diamond-100/[0.06] bg-noir-900/40 p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-playfair text-lg">{a.label}</p>
                <p className="text-sm text-diamond-200/70">{a.line1}, {a.city}</p>
                <p className="text-sm text-diamond-200/70">{a.country}</p>
              </div>
              {a.isDefault && (
                <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] uppercase tracking-widest text-emerald-300 ring-1 ring-emerald-400/30">Default</span>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

function ProfileSection() {
  const [name, setName]   = useState(DEMO_USER.name)
  const [email, setEmail] = useState(DEMO_USER.email)
  const [phone, setPhone] = useState('+33 6 12 34 56 78')
  const [marketing, setMarketing] = useState(true)
  const [sms, setSms] = useState(false)
  const saved = name === DEMO_USER.name && email === DEMO_USER.email

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-diamond-100/[0.06] bg-noir-800/40 p-5">
        <p className="font-playfair text-2xl">Personal Information</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Full name">
            <input value={name} onChange={(e) => setName(e.target.value)} className="form-input" />
          </Field>
          <Field label="Email">
            <input value={email} onChange={(e) => setEmail(e.target.value)} className="form-input" />
          </Field>
          <Field label="Phone" full>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} className="form-input" />
          </Field>
        </div>
        <button
          type="button"
          disabled={saved}
          className="mt-4 rounded-full bg-gold-shine px-6 py-2.5 text-xs uppercase tracking-[0.32em] text-noir-900 shadow-gold-soft transition-all hover:shadow-gold-glow disabled:opacity-50"
        >
          {saved ? 'Saved' : 'Save Changes'}
        </button>
      </div>

      <div className="rounded-2xl border border-diamond-100/[0.06] bg-noir-800/40 p-5">
        <p className="font-playfair text-2xl">Notifications</p>
        <ul className="mt-4 space-y-2 text-sm">
          <Toggle label="Atelier newsletter — new collections & private events" value={marketing} onChange={setMarketing} />
          <Toggle label="Order updates by SMS" value={sms} onChange={setSms} />
        </ul>
      </div>

      <div className="rounded-2xl border border-rose-500/30 bg-rose-500/[0.06] p-5">
        <p className="font-playfair text-2xl text-rose-300">Danger Zone</p>
        <p className="mt-1 text-sm text-diamond-200/70">Closing your account will cancel all active subscriptions and forfeit unused loyalty points.</p>
        <button className="mt-3 rounded-full border border-rose-500/50 px-4 py-2 text-[11px] uppercase tracking-[0.32em] text-rose-300 hover:bg-rose-500/10">Close account</button>
      </div>

      {/* Localised styles reused from CheckoutPage */}
      <style>{`
        .form-input {
          width: 100%;
          background-color: rgba(5, 8, 7, 0.6);
          border: 1px solid rgba(251, 248, 241, 0.08);
          border-radius: 0.6rem;
          padding: 0.65rem 1rem;
          color: #FBF8F1;
          font-size: 0.9rem;
          transition: border-color 0.3s, box-shadow 0.3s;
        }
        .form-input:focus {
          outline: none;
          border-color: rgba(212, 153, 85, 0.55);
          box-shadow: 0 0 0 3px rgba(212, 153, 85, 0.15);
        }
      `}</style>
    </div>
  )
}

/* ---------------------------------------------------------------------------
 *  Small UI helpers
 * ------------------------------------------------------------------------- */
function Row({ label, value, accent }) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-diamond-200/65">{label}</dt>
      <dd className={`font-playfair text-base ${accent ? 'text-emerald-300' : 'text-diamond-100'}`}>{value}</dd>
    </div>
  )
}

function Field({ label, full, children }) {
  return (
    <label className={`flex flex-col gap-1.5 ${full ? 'sm:col-span-2' : ''}`}>
      <span className="text-[11px] uppercase tracking-[0.32em] text-diamond-200/55">{label}</span>
      {children}
    </label>
  )
}

function Toggle({ label, value, onChange }) {
  return (
    <li className="flex items-center justify-between rounded-xl border border-diamond-100/[0.06] bg-noir-900/40 px-4 py-3">
      <span className="text-diamond-200/85">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={value}
        onClick={() => onChange(!value)}
        className={`relative h-6 w-11 rounded-full transition-colors ${value ? 'bg-gold-400' : 'bg-noir-700'}`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-diamond-50 shadow transition-transform ${
            value ? 'translate-x-5' : 'translate-x-0.5'
          }`}
        />
      </button>
    </li>
  )
}