import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { usePage, pageHref } from '../context/PageContext'
import { useCart } from '../context/CartContext'
import PlaceholderMedia from '../components/PlaceholderMedia'

const fmt = (n) => new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 2 }).format(n)

const SHIPPING = { standard: 0, express: 18, courier: 45 }

export default function CartPage() {
  const { navigate } = usePage()
  const { items, bumpQty, remove, clear, discount, promoCode, applyPromoCode } = useCart()

  const [shipping, setShipping]   = useState('standard')
  const [promo, setPromo]         = useState(promoCode)
  const [promoState, setPromoState] = useState({ status: 'idle', msg: '' })

  /* Derived totals — use the cart store's own items array as the source of truth */
  const subtotal     = useMemo(() => items.reduce((s, i) => s + i.price * i.qty, 0), [items])
  const shippingCost = SHIPPING[shipping]
  const total        = subtotal - discount + shippingCost

  const applyPromo = () => {
    const v = promo.trim().toUpperCase()
    if (!v) {
      applyPromoCode('')
      return setPromoState({ status: 'idle', msg: '' })
    }
    if (applyPromoCode(v)) setPromoState({ status: 'ok', msg: '10% discount applied.' })
    else {
      setPromo('')
      setPromoState({ status: 'err', msg: 'That code is not recognised.' })
    }
  }

  return (
    <section className="bg-noir-900 text-diamond-100">
      {/* Header */}
      <div className="relative pt-28 pb-10 lg:pt-36 lg:pb-16">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-radial-emerald opacity-20" />
        <div className="relative mx-auto max-w-[1440px] px-6 lg:px-10">
          <p className="text-[11px] uppercase tracking-[0.42em] text-gold-200/70">Your Selection</p>
          <h1 className="mt-3 font-playfair text-5xl lg:text-6xl tracking-tight">Shopping Bag</h1>
          <p className="mt-4 text-diamond-200/70">
            {items.length} {items.length === 1 ? 'piece' : 'pieces'} · choose a delivery option in your order summary
          </p>
        </div>
      </div>

      <div className="mx-auto grid max-w-[1440px] gap-10 px-6 lg:px-10 pb-24 lg:grid-cols-12">
        {/* ---- Items ---- */}
        <div className="lg:col-span-8 space-y-4">
          <AnimatePresence initial={false}>
            {items.length === 0 ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="rounded-2xl border border-diamond-100/[0.06] bg-noir-800/40 p-12 text-center"
              >
                <p className="font-playfair text-2xl">Your bag is empty</p>
                <p className="mt-2 text-sm text-diamond-200/65">Discover the new collection to begin.</p>
                <button
                  onClick={() => navigate('/shop')}
                  className="mt-6 rounded-full bg-gold-shine px-6 py-2.5 text-xs uppercase tracking-[0.32em] text-noir-900 shadow-gold-soft"
                >
                  Visit the Atelier
                </button>
              </motion.div>
            ) : (
              items.map((item) => (
                <motion.article
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: 24, transition: { duration: 0.25 } }}
                  className="relative grid grid-cols-[72px_minmax(0,1fr)] items-center gap-3 rounded-2xl border border-diamond-100/[0.06] bg-noir-800/40 p-4 sm:grid-cols-[140px_minmax(0,1fr)_auto] sm:gap-6 sm:p-5"
                >
                  {/* Red circular X — top-right of the line, just before the price */}
                  <button
                    type="button"
                    onClick={() => remove(item.id)}
                    aria-label={`Remove ${item.name} from cart`}
                    className="absolute right-3 top-3 z-10 grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-rose-400 via-rose-600 to-rose-800 text-diamond-50 shadow-[0_6px_16px_-6px_rgba(130,24,43,0.65)] transition-all hover:scale-110 hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-rose-300/60"
                  >
                    <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                      <path d="M6 6l12 12M18 6L6 18" />
                    </svg>
                  </button>

                  <div className="overflow-hidden rounded-xl">
                    <PlaceholderMedia src={item.image} label={item.name} aspect="aspect-square" overlay="dark" rounded="rounded-xl" />
                  </div>
                  <div className="min-w-0 pr-10 sm:pr-12">
                    <p className="font-playfair text-lg text-diamond-100">{item.name}</p>
                    <p className="mt-1 text-xs text-diamond-200/60">{item.variant}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <div className="inline-flex items-center rounded-full border border-diamond-100/[0.08] bg-noir-900/60">
                        <button
                          onClick={() => bumpQty(item.id, -1)}
                          aria-label="Decrease quantity"
                          className="grid h-9 w-9 place-items-center text-diamond-200/70 transition-colors hover:text-gold-200"
                        >−</button>
                        <span aria-live="polite" className="min-w-[1.5rem] text-center text-sm">{item.qty}</span>
                        <button
                          onClick={() => bumpQty(item.id, +1)}
                          aria-label="Increase quantity"
                          className="grid h-9 w-9 place-items-center text-diamond-200/70 transition-colors hover:text-gold-200"
                        >+</button>
                      </div>
                      <button
                        onClick={() => remove(item.id)}
                        className="text-[11px] uppercase tracking-widest text-diamond-200/55 transition-colors hover:text-rose-300"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                  <p className="col-span-2 justify-self-end whitespace-nowrap font-playfair text-lg text-diamond-100 sm:col-span-1 sm:justify-self-auto">{fmt(item.price * item.qty)}</p>
                </motion.article>
              ))
            )}
          </AnimatePresence>
        </div>

        {/* ---- Summary ---- */}
        <aside className="lg:col-span-4">
          <div className="sticky top-28 space-y-4 rounded-2xl border border-diamond-100/[0.06] bg-noir-800/40 p-6">
            <h2 className="font-playfair text-2xl">Order Summary</h2>

            {/* Promo */}
            <div>
              <label className="text-[11px] uppercase tracking-[0.32em] text-diamond-200/55">Promo Code</label>
              <div className="mt-2 flex gap-2">
                <input
                  value={promo}
                  onChange={(e) => setPromo(e.target.value)}
                  placeholder="WELCOME10"
                  className="flex-1 rounded-full border border-diamond-100/[0.08] bg-noir-900/60 px-4 py-2 text-sm text-diamond-100 placeholder:text-diamond-200/35 focus:border-gold-300/55 focus:outline-none"
                />
                <button onClick={applyPromo} className="rounded-full border border-gold-300/40 px-4 py-2 text-[11px] uppercase tracking-widest text-gold-200 hover:bg-gold-300/10">Apply</button>
              </div>
              {promoState.msg && (
                <p className={`mt-2 text-xs ${promoState.status === 'ok' ? 'text-emerald-300' : 'text-rose-300'}`}>{promoState.msg}</p>
              )}
            </div>

            {/* Shipping */}
            <div>
              <p className="text-[11px] uppercase tracking-[0.32em] text-diamond-200/55">Shipping</p>
              <ul className="mt-2 space-y-1.5 text-sm">
                {[
                  { id: 'standard', label: 'Standard · 5–7 days', cost: 0 },
                  { id: 'express',  label: 'Express · 2 days',     cost: 18 },
                  { id: 'courier',  label: 'Courier · Next day',   cost: 45 },
                ].map((s) => (
                  <li key={s.id}>
                    <label className={`flex cursor-pointer items-center justify-between rounded-xl border px-3 py-2 transition-colors ${
                      shipping === s.id ? 'border-gold-300/50 bg-noir-700/60 text-diamond-100' : 'border-diamond-100/[0.06] bg-noir-900/40 text-diamond-200/70 hover:border-gold-300/30'
                    }`}>
                      <span className="flex items-center gap-2">
                        <input type="radio" name="shipping" value={s.id} checked={shipping === s.id} onChange={() => setShipping(s.id)} className="accent-gold-300" />
                        {s.label}
                      </span>
                      <span>{s.cost === 0 ? 'Free' : fmt(s.cost)}</span>
                    </label>
                  </li>
                ))}
              </ul>
            </div>

            {/* Totals */}
            <dl className="space-y-2 border-t border-diamond-100/[0.06] pt-4 text-sm">
              <Row label="Subtotal" value={fmt(subtotal)} />
              {discount > 0 && <Row label="Discount" value={`− ${fmt(discount)}`} accent />}
              <Row label="Shipping" value={shippingCost === 0 ? 'Complimentary' : fmt(shippingCost)} />
              <div className="my-2 border-t border-diamond-100/[0.06]" />
              <Row label="Total" value={fmt(total)} large />
            </dl>

            <button
              onClick={() => navigate('/checkout')}
              disabled={items.length === 0}
              className="block w-full rounded-full bg-gradient-to-br from-rose-400 via-rose-600 to-rose-800 py-3 text-xs font-medium uppercase tracking-[0.32em] text-diamond-50 shadow-[0_10px_30px_-10px_rgba(130,24,43,0.55)] transition-all hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Proceed to Checkout
            </button>

            <div className="flex items-center justify-between">
              <a href={pageHref('/shop')} onClick={(e) => { e.preventDefault(); navigate('/shop') }} className="text-[11px] uppercase tracking-[0.32em] text-diamond-200/55 hover:text-gold-200">
                Continue Shopping
              </a>
              {items.length > 0 && (
                <button
                  type="button"
                  onClick={() => clear()}
                  className="text-[11px] uppercase tracking-[0.32em] text-diamond-200/45 transition-colors hover:text-rose-300"
                >
                  Clear bag
                </button>
              )}
            </div>
          </div>
        </aside>
      </div>
    </section>
  )
}

function Row({ label, value, large, accent }) {
  return (
    <div className="flex items-center justify-between">
      <dt className={`tracking-widest ${large ? 'text-base text-diamond-200/80' : 'text-diamond-200/65'}`}>{label}</dt>
      <dd className={`font-playfair ${large ? 'text-2xl text-diamond-100' : ''} ${accent ? 'text-emerald-300' : 'text-diamond-100'}`}>{value}</dd>
    </div>
  )
}