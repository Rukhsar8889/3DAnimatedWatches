import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import PlaceholderMedia from './PlaceholderMedia'
import { useCart } from '../context/CartContext'

/* -------------------------------------------------------------------------
 * Product detail data — everything here drives the page reactively, so the
 * component stays purely a view layer.  Drop in real product data later and
 * the UI renders without changes.
 * ----------------------------------------------------------------------- */
const PRODUCT = {
  brand: 'Rolex®',
  name: 'Rubber Strap for ROLEX® Submariner',
  variantLine: '41mm 124060 (since september 2020)',
  sku: 'RWX-SUB-124060-41',
  rating: 4.8,
  reviewCount: 545,
  price: 175.2,
  compareAt: 219.0,
  currency: 'EUR',
  fitNote: '5.71 to 7.48 or 145mm to 190mm wrists',
  images: [
    { src: '/assets/diamond-watch.jpg', label: 'Rubber strap on Submariner 41mm — front view' },
    { src: '/assets/media/Diamond watch ⌚.jpg', label: 'Rubber strap — alternate angle' },
    { src: '/assets/media/Last Frame.png', label: 'Rubber strap — buckle close-up' },
    { src: '/assets/media/Banner.png', label: 'Rubber strap — packaging' },
  ],
}

/* Bracelet color swatches — selected one drives the visual chip border */
const COLORS = [
  { id: 'black',     label: 'Black',     hex: '#101010' },
  { id: 'navy',      label: 'Navy',      hex: '#1B2A48' },
  { id: 'red',       label: 'Crimson',   hex: '#9B1C2E' },
  { id: 'orange',    label: 'Orange',    hex: '#E36A1F' },
  { id: 'yellow',    label: 'Mustard',   hex: '#D4A23A' },
  { id: 'green',     label: 'Emerald',   hex: '#1B7A55' },
  { id: 'blue',      label: 'Cobalt',    hex: '#1E58A8' },
  { id: 'olive',     label: 'Olive',     hex: '#5E5C2E' },
  { id: 'beige',     label: 'Sand',      hex: '#C9B79A' },
]

/* Tang buckle variants — driven by selectable icons */
const TANG_BUCKLES = [
  { id: 'brushed',   label: 'Brushed',   sub: 'Stainless' },
  { id: 'pvd-black', label: 'PVD Black', sub: 'Coated' },
  { id: 'rose',      label: 'Rose Gold', sub: 'PVD' },
]

/* Size variants */
const SIZES = [
  { id: 'classic', label: 'Classic', note: '5.71–7.08 in' },
  { id: 'large',   label: 'Large',   note: '6.69–7.48 in' },
]

/* Deployment buckle upsell carousel — each item has price + variants */
const DEPLOYMENTS = [
  { id: 'd1', name: '16mm Brushed Deployant', price: 32.0, compareAt: 45.0, swatch: 'silver' },
  { id: 'd2', name: '16mm Black PVD Deployant', price: 32.0, compareAt: 40.0, swatch: 'noir' },
  { id: 'd3', name: '18mm Brushed Deployant', price: 32.0, compareAt: 38.0, swatch: 'silver' },
  { id: 'd4', name: '18mm Rose PVD Deployant', price: 34.0, compareAt: 42.0, swatch: 'rose' },
  { id: 'd5', name: '20mm PVD Black Deployant', price: 36.0, compareAt: 48.0, swatch: 'noir' },
]

/* Promo countdown — drives "Final Days" pill */
const PROMO = { days: 5 }

/* -------------------------------------------------------------------------
 * Inline SVG icons — keep the component asset-free and themeable via
 * `currentColor`.
 * ----------------------------------------------------------------------- */
const Star = ({ filled = true, size = 14 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
    <path
      d="M12 2.5l2.9 5.9 6.5.95-4.7 4.58 1.1 6.46L12 17.6 6.2 20.4l1.1-6.46L2.6 9.35l6.5-.95L12 2.5z"
      fill={filled ? '#D49955' : 'none'}
      stroke="#D49955"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
  </svg>
)

const Heart = ({ filled = false, size = 18 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 21s-7.5-4.6-9.6-9.4C1.1 8.3 3 4.5 6.7 4.5c2 0 3.6 1 5.3 3 1.7-2 3.3-3 5.3-3 3.7 0 5.6 3.8 4.3 7.1C19.5 16.4 12 21 12 21z" />
  </svg>
)

const BuckleIcon = ({ tone = 'silver', size = 28 }) => {
  const fill = tone === 'noir' ? '#1B1F22' : tone === 'rose' ? '#D49955' : '#E8E4DC'
  const stroke = tone === 'noir' ? '#3A3F44' : tone === 'rose' ? '#9C6B36' : '#9C9488'
  return (
    <svg viewBox="0 0 40 28" width={size} height={size * 0.7} aria-hidden="true">
      <rect x="3" y="9"  width="34" height="10" rx="2" fill={fill} stroke={stroke} strokeWidth="1" />
      <rect x="9" y="11" width="22" height="6"  rx="1" fill={stroke} opacity="0.55" />
      <rect x="17" y="6" width="6"  height="3"  rx="1" fill={fill} stroke={stroke} strokeWidth="1" />
    </svg>
  )
}

const ChevronLeft  = ({ size = 16 }) => (<svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d="M15 5l-7 7 7 7" strokeLinecap="round" strokeLinejoin="round" /></svg>)
const ChevronRight = ({ size = 16 }) => (<svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" /></svg>)

/* -------------------------------------------------------------------------
 * Helpers
 * ----------------------------------------------------------------------- */
const fmtMoney = (n, currency = 'EUR') =>
  new Intl.NumberFormat('en-IE', { style: 'currency', currency, maximumFractionDigits: 2 }).format(n)

const discountPct = (price, compare) => Math.round(((compare - price) / compare) * 100)

/* -------------------------------------------------------------------------
 * Subcomponents
 * ----------------------------------------------------------------------- */
function Rating({ value, count }) {
  const full = Math.floor(value)
  const half = value - full >= 0.4
  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-0.5">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star key={i} filled={i < full || (i === full && half)} size={14} />
        ))}
      </div>
      <span className="text-xs text-diamond-200/70">
        <span className="font-medium text-diamond-100">{value.toFixed(1)}</span>
        <span className="ml-1">({count} reviews)</span>
      </span>
    </div>
  )
}

function Breadcrumb({ trail }) {
  return (
    <nav aria-label="Breadcrumb" className="text-[11px] tracking-widest text-diamond-200/55">
      <ol className="flex flex-wrap items-center gap-1.5">
        {trail.map((item, i) => (
          <li key={i} className="flex items-center gap-1.5">
            {i > 0 && <span aria-hidden="true" className="text-diamond-200/30">/</span>}
            {i === trail.length - 1 ? (
              <span className="text-diamond-200/80">{item.label}</span>
            ) : (
              <a href={item.href} className="hover:text-gold-200 transition-colors">{item.label}</a>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}

/* -------------------------------------------------------------------------
 * Main component
 * ----------------------------------------------------------------------- */
export default function ProductDetail() {
  /* Gallery */
  const [activeImage, setActiveImage] = useState(0)

  /* Variants */
  const [color, setColor]       = useState('black')
  const [tang, setTang]         = useState('brushed')
  const [size, setSize]         = useState('classic')

  /* Deployment buckle carousel */
  const [deploymentPage, setDeploymentPage] = useState(0)
  const [deploymentId,  setDeploymentId]     = useState(DEPLOYMENTS[0].id)
  const itemsPerPage = 3
  const deploymentMax = Math.max(0, DEPLOYMENTS.length - itemsPerPage)
  const deploymentSlice = useMemo(
    () => DEPLOYMENTS.slice(deploymentPage, deploymentPage + itemsPerPage),
    [deploymentPage],
  )

  /* Cart / wishlist */
  const [qty, setQty]               = useState(1)
  const [adding, setAdding]         = useState(false)
  const [wishlisted, setWishlisted] = useState(false)
  const { add: addToCart } = useCart()

  /* Refs for scroll-into-view on variant change (a11y / ux nicety) */
  const galleryRef = useRef(null)

  /* Promo countdown tick — keeps the "Final Days" badge feeling live */
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 60_000)
    return () => clearInterval(id)
  }, [])
  const promoDaysLeft = useMemo(() => {
    const seed = new Date()
    seed.setHours(23, 59, 59, 999)
    seed.setDate(seed.getDate() + PROMO.days)
    const ms = seed.getTime() - now
    return Math.max(0, Math.ceil(ms / 86_400_000))
  }, [now])

  const selectedDeployment = DEPLOYMENTS.find((d) => d.id === deploymentId)

  /* ----- Interaction handlers ---------------------------------------- */
  const handleAddToCart = () => {
    /* Build the line item with the user's selected variants.  Lines with the
     * same `id` are merged in the cart store, so re-adding the same
     * configuration increments quantity rather than creating duplicates. */
    const colorLabel = COLORS.find((c) => c.id === color)?.label ?? color
    const tangLabel  = TANG_BUCKLES.find((b) => b.id === tang)?.label ?? tang
    const sizeLabel  = SIZES.find((s) => s.id === size)?.label ?? size
    const deploymentLabel = selectedDeployment
      ? `+ ${selectedDeployment.name}`
      : ''

    addToCart({
      id: `${PRODUCT.sku}::${color}::${tang}::${size}::${selectedDeployment?.id ?? 'none'}`,
      productId: PRODUCT.sku,
      name: PRODUCT.name,
      variant: `${colorLabel} · ${tangLabel} · ${sizeLabel}${deploymentLabel ? ` · ${deploymentLabel}` : ''}`,
      price: PRODUCT.price + (selectedDeployment?.price ?? 0),
      qty,
      image: PRODUCT.images[activeImage]?.src ?? PRODUCT.images[0].src,
    })

    setAdding(true)
    setTimeout(() => setAdding(false), 1100)
  }

  const onPrevDeployment = () => setDeploymentPage((p) => Math.max(0, p - 1))
  const onNextDeployment = () => setDeploymentPage((p) => Math.min(deploymentMax, p + 1))

  /* ----- Render ------------------------------------------------------ */
  return (
    <section className="relative bg-noir-900 text-diamond-100">
      {/* Subtle radial backdrop so the section feels grounded */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-radial-emerald opacity-30" />

      <div className="relative mx-auto max-w-[1440px] px-6 lg:px-10 pt-28 lg:pt-32 pb-24">
        <Breadcrumb trail={[
          { label: 'Home',   href: '#top' },
          { label: 'Brand',  href: '#collection' },
          { label: 'Rolex®', href: '#brand-rolex' },
        ]} />

        <div className="mt-6 grid grid-cols-1 gap-10 lg:gap-16 lg:grid-cols-12">
          {/* ------------------------------- LEFT: Gallery ------------------------------- */}
          <div ref={galleryRef} className="lg:col-span-7">
            <div className="relative">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeImage}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                >
                  <PlaceholderMedia
                    src={PRODUCT.images[activeImage].src}
                    label={PRODUCT.images[activeImage].label}
                    aspect="aspect-[4/5]"
                    overlay="dark"
                    rounded="rounded-2xl"
                    className="ring-1 ring-inset ring-diamond-100/[0.06]"
                  />
                </motion.div>
              </AnimatePresence>

              {/* Floating discount badge — mirrors the reference */}
              <div className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-rose-700/95 px-3 py-1.5 text-[11px] font-medium uppercase tracking-widest text-diamond-50 shadow-[0_8px_24px_-8px_rgba(130,24,43,0.7)]">
                -{discountPct(PRODUCT.price, PRODUCT.compareAt)}%
              </div>

              {/* Wishlist floating top-right */}
              <button
                type="button"
                onClick={() => setWishlisted((w) => !w)}
                aria-pressed={wishlisted}
                aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                className={`absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full border transition-colors ${
                  wishlisted
                    ? 'border-rose-500/60 bg-rose-500/15 text-rose-300'
                    : 'border-diamond-100/[0.08] bg-noir-900/40 text-diamond-200/70 hover:text-gold-200'
                }`}
              >
                <Heart filled={wishlisted} />
              </button>
            </div>

            {/* Thumbnail strip */}
            <ul className="mt-4 flex gap-3 overflow-x-auto pb-2" role="tablist" aria-label="Product images">
              {PRODUCT.images.map((img, i) => {
                const isActive = i === activeImage
                return (
                  <li key={img.src}>
                    <button
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveImage(i)}
                      className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-xl ring-1 transition-all ${
                        isActive
                          ? 'ring-gold-300/70 ring-2'
                          : 'ring-diamond-100/[0.08] hover:ring-gold-300/40'
                      }`}
                    >
                      <img loading="lazy" decoding="async" src={img.src} alt="" className="h-full w-full object-cover" />
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>

          {/* ------------------------------- RIGHT: Details ------------------------------- */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <Rating value={PRODUCT.rating} count={PRODUCT.reviewCount} />

              <h1 className="mt-4 font-playfair text-3xl lg:text-[34px] leading-tight text-diamond-100">
                {PRODUCT.name}
                <span className="mt-1 block text-lg lg:text-xl text-diamond-200/70 italic">
                  in {PRODUCT.variantLine}
                </span>
              </h1>

              {/* Price block */}
              <div className="mt-5 flex flex-wrap items-baseline gap-3">
                <span className="font-playfair text-3xl text-rose-400">{fmtMoney(PRODUCT.price, PRODUCT.currency)}</span>
                <span className="text-base text-diamond-200/40 line-through">{fmtMoney(PRODUCT.compareAt, PRODUCT.currency)}</span>
                <span className="inline-flex items-center rounded-full bg-rose-700/20 px-2.5 py-1 text-[11px] font-medium uppercase tracking-widest text-rose-300 ring-1 ring-rose-500/40">
                  -{discountPct(PRODUCT.price, PRODUCT.compareAt)}% off
                </span>
              </div>

              {/* Promo banner — mirrors the reference strip */}
              <div className="mt-6 flex items-center justify-between gap-4 overflow-hidden rounded-2xl border border-diamond-100/[0.08] bg-noir-800/60 px-4 py-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-rose-400 via-rose-600 to-rose-800 text-diamond-50 text-sm font-medium">
                    %
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm text-diamond-100 truncate">The Right Time to Upgrade</p>
                    <p className="text-[11px] uppercase tracking-widest text-diamond-200/55">Final Days</p>
                  </div>
                </div>
                <span className="shrink-0 rounded-full border border-gold-300/40 bg-noir-900/70 px-3 py-1 text-[11px] font-medium uppercase tracking-widest text-gold-200">
                  {promoDaysLeft} {promoDaysLeft === 1 ? 'Day' : 'Days'}
                </span>
              </div>

              {/* Bracelet color */}
              <div className="mt-8">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] uppercase tracking-[0.28em] text-diamond-200/55">Bracelet Color</p>
                  <p className="text-xs text-diamond-200/75">
                    {COLORS.find((c) => c.id === color)?.label}
                  </p>
                </div>
                <ul className="mt-3 flex flex-wrap gap-2.5">
                  {COLORS.map((c) => {
                    const active = c.id === color
                    return (
                      <li key={c.id}>
                        <button
                          type="button"
                          onClick={() => setColor(c.id)}
                          aria-label={c.label}
                          aria-pressed={active}
                          className={`relative h-9 w-9 rounded-full transition-transform ${
                            active ? 'scale-110 ring-2 ring-gold-300/70 ring-offset-2 ring-offset-noir-900' : 'ring-1 ring-diamond-100/[0.1] hover:scale-105'
                          }`}
                          style={{ backgroundColor: c.hex }}
                        >
                          {active && (
                            <span aria-hidden="true" className="absolute inset-0 grid place-items-center text-diamond-50 text-xs">✓</span>
                          )}
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </div>

              {/* Tang buckle */}
              <div className="mt-7">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] uppercase tracking-[0.28em] text-diamond-200/55">Tang Buckle</p>
                  <p className="text-xs text-diamond-200/75">
                    {TANG_BUCKLES.find((b) => b.id === tang)?.label}
                  </p>
                </div>
                <ul className="mt-3 grid grid-cols-3 gap-2">
                  {TANG_BUCKLES.map((b) => {
                    const active = b.id === tang
                    return (
                      <li key={b.id}>
                        <button
                          type="button"
                          onClick={() => setTang(b.id)}
                          aria-pressed={active}
                          className={`flex w-full flex-col items-center gap-1.5 rounded-xl border px-3 py-3 transition-colors ${
                            active
                              ? 'border-gold-300/60 bg-noir-700/70 text-diamond-100'
                              : 'border-diamond-100/[0.08] bg-noir-800/40 text-diamond-200/70 hover:border-gold-300/40 hover:text-gold-200'
                          }`}
                        >
                          <BuckleIcon tone={b.id === 'pvd-black' ? 'noir' : b.id === 'rose' ? 'rose' : 'silver'} />
                          <span className="text-[11px] uppercase tracking-widest">{b.label}</span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </div>

              {/* Sizes */}
              <div className="mt-7">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] uppercase tracking-[0.28em] text-diamond-200/55">Sizes</p>
                  <button type="button" className="text-[11px] uppercase tracking-widest text-diamond-200/50 hover:text-gold-200" aria-label="Size guide">
                    ?
                  </button>
                </div>
                <ul className="mt-3 grid grid-cols-2 gap-2">
                  {SIZES.map((s) => {
                    const active = s.id === size
                    return (
                      <li key={s.id}>
                        <button
                          type="button"
                          onClick={() => setSize(s.id)}
                          aria-pressed={active}
                          className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 transition-colors ${
                            active
                              ? 'border-gold-300/60 bg-noir-700/70 text-diamond-100'
                              : 'border-diamond-100/[0.08] bg-noir-800/40 text-diamond-200/70 hover:border-gold-300/40 hover:text-gold-200'
                          }`}
                        >
                          <span className="text-sm">{s.label}</span>
                          <span className="text-[10px] uppercase tracking-widest text-diamond-200/50">{s.note}</span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
                <p className="mt-2 text-[11px] text-diamond-200/55">{PRODUCT.fitNote}</p>
              </div>

              {/* Deployment buckle upsell carousel */}
              <div className="mt-8 rounded-2xl border border-diamond-100/[0.08] bg-noir-800/40 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm text-diamond-100">Option: Deployment Buckle</p>
                    <p className="mt-0.5 text-[11px] text-diamond-200/55">
                      In addition to your tang buckle, included with your rubber strap
                    </p>
                  </div>
                </div>

                <div className="relative mt-4">
                  <ul className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {deploymentSlice.map((d) => {
                      const active = d.id === deploymentId
                      return (
                        <li key={d.id}>
                          <button
                            type="button"
                            onClick={() => setDeploymentId(d.id)}
                            aria-pressed={active}
                            className={`flex w-full flex-col items-center gap-1.5 rounded-xl border px-2 py-3 text-center transition-colors ${
                              active
                                ? 'border-gold-300/60 bg-noir-700/70 text-diamond-100'
                                : 'border-diamond-100/[0.08] bg-noir-900/40 text-diamond-200/70 hover:border-gold-300/40'
                            }`}
                          >
                            <BuckleIcon tone={d.swatch} size={36} />
                            <span className="mt-1 text-[10px] uppercase tracking-widest leading-tight">{d.name}</span>
                            <span className="mt-0.5 flex items-baseline gap-1.5">
                              <span className="text-xs font-medium text-rose-300">{fmtMoney(d.price, PRODUCT.currency)}</span>
                              <span className="text-[10px] text-diamond-200/40 line-through">{fmtMoney(d.compareAt, PRODUCT.currency)}</span>
                            </span>
                          </button>
                        </li>
                      )
                    })}
                  </ul>

                  <button
                    type="button"
                    onClick={onPrevDeployment}
                    disabled={deploymentPage === 0}
                    aria-label="Previous deployments"
                    className="absolute -left-3 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-diamond-100/[0.08] bg-noir-900/80 text-diamond-200/70 backdrop-blur-md transition-colors hover:border-gold-300/40 hover:text-gold-200 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <ChevronLeft />
                  </button>
                  <button
                    type="button"
                    onClick={onNextDeployment}
                    disabled={deploymentPage === deploymentMax}
                    aria-label="Next deployments"
                    className="absolute -right-3 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-diamond-100/[0.08] bg-noir-900/80 text-diamond-200/70 backdrop-blur-md transition-colors hover:border-gold-300/40 hover:text-gold-200 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <ChevronRight />
                  </button>
                </div>

                {selectedDeployment && (
                  <p className="mt-3 text-[11px] text-diamond-200/55">
                    Selected: <span className="text-diamond-100">{selectedDeployment.name}</span> · +{fmtMoney(selectedDeployment.price, PRODUCT.currency)}
                  </p>
                )}
              </div>

              {/* Quantity + Add to cart + Wishlist */}
              <div className="mt-8 flex flex-wrap items-stretch gap-3">
                <div className="inline-flex items-center rounded-full border border-diamond-100/[0.08] bg-noir-800/40">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="grid h-12 w-12 place-items-center text-diamond-200/70 transition-colors hover:text-gold-200"
                  >
                    −
                  </button>
                  <span aria-live="polite" className="min-w-[2.5rem] text-center text-sm text-diamond-100">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(99, q + 1))}
                    aria-label="Increase quantity"
                    className="grid h-12 w-12 place-items-center text-diamond-200/70 transition-colors hover:text-gold-200"
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAddToCart}
                  className={`relative flex-1 min-w-[12rem] overflow-hidden rounded-full px-6 py-3 text-xs font-medium uppercase tracking-[0.32em] text-diamond-50 shadow-[0_10px_30px_-10px_rgba(130,24,43,0.55)] transition-all ${
                    adding ? 'bg-rose-800' : 'bg-gradient-to-br from-rose-400 via-rose-600 to-rose-800 hover:brightness-110'
                  }`}
                >
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={adding ? 'adding' : 'idle'}
                      initial={{ y: 14, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: -14, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="block"
                    >
                      {adding ? 'Adding…' : 'Add to Cart'}
                    </motion.span>
                  </AnimatePresence>
                </button>

                <button
                  type="button"
                  onClick={() => setWishlisted((w) => !w)}
                  aria-pressed={wishlisted}
                  aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                  className={`grid h-12 w-12 place-items-center rounded-full border transition-colors ${
                    wishlisted
                      ? 'border-rose-500/60 bg-rose-500/15 text-rose-300'
                      : 'border-diamond-100/[0.08] bg-noir-800/40 text-diamond-200/70 hover:border-gold-300/40 hover:text-gold-200'
                  }`}
                >
                  <Heart filled={wishlisted} size={18} />
                </button>
              </div>

              <p className="mt-3 text-[11px] uppercase tracking-[0.28em] text-diamond-200/45">
                Free worldwide shipping · 30-day returns
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}