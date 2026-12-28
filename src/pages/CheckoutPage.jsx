import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { usePage, pageHref } from '../context/PageContext'
import { useCart } from '../context/CartContext'

const fmt = (n) => new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 2 }).format(n)

const STEPS = [
  { id: 'shipping', label: 'Shipping' },
  { id: 'payment',  label: 'Payment'  },
  { id: 'review',   label: 'Review'   },
]

const SHIPPING_METHODS = [
  { id: 'standard', label: 'Standard · 5–7 days',  cost: 0   },
  { id: 'express',  label: 'Express · 2 days',     cost: 18  },
  { id: 'courier',  label: 'Courier · Next day',   cost: 45  },
]

export default function CheckoutPage() {
  const { navigate } = usePage()
  const { items: order, subtotal, discount, promoCode, clear } = useCart()
  const [step, setStep] = useState('shipping')
  const [submitting, setSubmitting] = useState(false)
  const [checkoutError, setCheckoutError] = useState('')
  const [orderResult, setOrderResult] = useState(null)

  /* Form state — three separate slices for each step */
  const [shipping, setShipping] = useState({
    email: '', firstName: '', lastName: '',
    address1: '', address2: '', city: '', postal: '', country: 'France',
    method: 'standard',
  })
  const [payment, setPayment]   = useState({
    method: 'cod', cardName: '', cardNumber: '', exp: '', cvc: '',
    codAccepted: false,           // cash-on-delivery terms acknowledgement
    codNotes: '',                  // optional delivery note for the courier
  })

  /* Derived totals — COD carries a small handling fee so the concierge
   * is compensated for the cash-collection workflow. */
  const COD_FEE = 6
  const shippingCost = SHIPPING_METHODS.find((m) => m.id === shipping.method)?.cost ?? 0
  const codCost      = payment.method === 'cod' ? COD_FEE : 0
  const total        = subtotal - discount + shippingCost + codCost

  const canAdvance = useMemo(() => {
    if (step === 'shipping') {
      const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(shipping.email.trim())
      return validEmail && shipping.firstName.trim() && shipping.lastName.trim() && shipping.address1.trim() && shipping.city.trim() && shipping.postal.trim()
    }
    if (step === 'payment') return payment.method === 'cod' && payment.codAccepted === true
    return true
  }, [step, shipping, payment])

  const goNext = () => {
    const order = STEPS.map((s) => s.id)
    const i = order.indexOf(step)
    if (i < order.length - 1) setStep(order[i + 1])
  }
  const goBack = () => {
    const order = STEPS.map((s) => s.id)
    const i = order.indexOf(step)
    if (i > 0) setStep(order[i - 1])
  }

  const placeOrder = async () => {
    if (submitting || !order.length) return
    setSubmitting(true)
    setCheckoutError('')
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer: { name: `${shipping.firstName.trim()} ${shipping.lastName.trim()}`, email: shipping.email.trim() },
          address: { line1: shipping.address1.trim(), line2: shipping.address2.trim(), city: shipping.city.trim(), postal: shipping.postal.trim(), country: shipping.country },
          items: order.map((item) => ({ product_id: item.productId || item.id, quantity: item.qty })),
          shipping_method: shipping.method,
          promo_code: promoCode,
        }),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data.error || 'Could not create the order.')
      setOrderResult(data)
      try { sessionStorage.setItem('rwers.last-tracking', JSON.stringify(data)) } catch {}
      clear()
    } catch (error) {
      setCheckoutError(error.message || 'Could not create the order. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (!order.length && !orderResult) {
    return (
      <section className="mx-auto min-h-[70vh] max-w-2xl px-6 pt-36 pb-24 text-center text-diamond-100">
        <h1 className="font-playfair text-4xl">Your bag is empty</h1>
        <p className="mt-4 text-sm text-diamond-200/70">Add a product before starting checkout.</p>
        <button onClick={() => navigate('/shop')} className="mt-7 rounded-full bg-gold-shine px-6 py-3 text-xs uppercase tracking-widest text-noir-900">Browse products</button>
      </section>
    )
  }
  if (orderResult) {
    return (
      <section className="mx-auto min-h-[70vh] max-w-3xl px-6 pt-36 pb-24 text-center text-diamond-100">
        <p className="text-[11px] uppercase tracking-[0.4em] text-emerald-300">Order request saved</p>
        <h1 className="mt-4 font-playfair text-4xl">Thank you</h1>
        <p className="mt-4 text-sm text-diamond-200/70">Your cash-on-delivery order is pending store confirmation. No online payment was taken.</p>
        <div className="mt-8 rounded-2xl border border-diamond-100/10 bg-noir-800/50 p-6 text-left">
          <p className="text-xs uppercase tracking-widest text-diamond-200/60">Order number</p>
          <p className="mt-1 font-mono text-xl text-gold-200">{orderResult.order?.order_number}</p>
          <p className="mt-5 text-xs uppercase tracking-widest text-diamond-200/60">Private tracking token — save this</p>
          <p className="mt-1 break-all font-mono text-sm">{orderResult.tracking_token}</p>
        </div>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button onClick={() => navigate('/track')} className="rounded-full bg-gold-shine px-6 py-3 text-xs uppercase tracking-widest text-noir-900">Track order</button>
          <button onClick={() => navigate('/shop')} className="rounded-full border border-diamond-100/15 px-6 py-3 text-xs uppercase tracking-widest">Continue shopping</button>
        </div>
      </section>
    )
  }
  return (
    <section className="bg-noir-900 text-diamond-100">
      {/* Header */}
      <div className="relative pt-28 pb-10 lg:pt-36 lg:pb-14">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-radial-gold opacity-25" />
        <div className="relative mx-auto max-w-[1440px] px-6 lg:px-10">
          <p className="text-[11px] uppercase tracking-[0.42em] text-gold-200/70">Secure Checkout</p>
          <h1 className="mt-3 font-playfair text-5xl lg:text-6xl tracking-tight">Complete your order</h1>
        </div>
      </div>

      {/* Stepper */}
      <ol className="mx-auto mb-10 flex max-w-[1440px] items-center gap-3 px-6 lg:px-10 text-[11px] uppercase tracking-[0.32em]">
        {STEPS.map((s, i) => {
          const active  = s.id === step
          const done    = STEPS.findIndex((x) => x.id === step) > i
          return (
            <li key={s.id} className="flex items-center gap-3">
              <button
                onClick={() => (done || active) && setStep(s.id)}
                disabled={!(done || active)}
                className={`flex items-center gap-2 transition-colors ${
                  active ? 'text-gold-200' : done ? 'text-diamond-200/80 hover:text-gold-200' : 'text-diamond-200/35'
                }`}
              >
                <span className={`grid h-7 w-7 place-items-center rounded-full border text-[11px] ${
                  active ? 'border-gold-300/70 bg-gold-300/10 text-gold-200' :
                  done    ? 'border-emerald-400/60 bg-emerald-500/10 text-emerald-300' :
                            'border-diamond-100/[0.08]'
                }`}>
                  {done ? '✓' : i + 1}
                </span>
                {s.label}
              </button>
              {i < STEPS.length - 1 && <span aria-hidden="true" className="h-px w-12 bg-diamond-100/[0.08]" />}
            </li>
          )
        })}
      </ol>

      <div className="mx-auto grid max-w-[1440px] gap-10 px-6 lg:px-10 pb-24 lg:grid-cols-12">
        {/* ---- Form column ---- */}
        <div className="lg:col-span-8">
          <AnimatePresence mode="wait">
            {step === 'shipping' && (
              <motion.div key="shipping"
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35 }}
                className="rounded-2xl border border-diamond-100/[0.06] bg-noir-800/40 p-6 lg:p-8"
              >
                <h2 className="font-playfair text-2xl">Shipping</h2>
                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field label="Email" required full>
                    <input type="email" required value={shipping.email} onChange={(e) => setShipping({ ...shipping, email: e.target.value })} className="form-input" autoComplete="email" />
                  </Field>
                  <Field label="First Name" required>
                    <input required value={shipping.firstName} onChange={(e) => setShipping({ ...shipping, firstName: e.target.value })} className="form-input" autoComplete="given-name" />
                  </Field>
                  <Field label="Last Name" required>
                    <input required value={shipping.lastName} onChange={(e) => setShipping({ ...shipping, lastName: e.target.value })} className="form-input" autoComplete="family-name" />
                  </Field>
                  <Field label="Address" required full>
                    <input required value={shipping.address1} onChange={(e) => setShipping({ ...shipping, address1: e.target.value })} className="form-input" autoComplete="address-line1" placeholder="Street and number" />
                  </Field>
                  <Field label="Apartment / Suite" full>
                    <input value={shipping.address2} onChange={(e) => setShipping({ ...shipping, address2: e.target.value })} className="form-input" autoComplete="address-line2" />
                  </Field>
                  <Field label="City" required>
                    <input required value={shipping.city} onChange={(e) => setShipping({ ...shipping, city: e.target.value })} className="form-input" autoComplete="address-level2" />
                  </Field>
                  <Field label="Postal Code" required>
                    <input required value={shipping.postal} onChange={(e) => setShipping({ ...shipping, postal: e.target.value })} className="form-input" autoComplete="postal-code" />
                  </Field>
                  <Field label="Country" required full>
                    <select value={shipping.country} onChange={(e) => setShipping({ ...shipping, country: e.target.value })} className="form-input">
                      {['France','Switzerland','Germany','Italy','Spain','United Kingdom','United States','Japan'].map((c) => <option key={c}>{c}</option>)}
                    </select>
                  </Field>
                </div>

                <div className="mt-8">
                  <p className="text-[11px] uppercase tracking-[0.32em] text-diamond-200/55">Shipping Method</p>
                  <ul className="mt-2 space-y-1.5 text-sm">
                    {SHIPPING_METHODS.map((m) => (
                      <li key={m.id}>
                        <label className={`flex cursor-pointer items-center justify-between rounded-xl border px-3 py-2 transition-colors ${
                          shipping.method === m.id ? 'border-gold-300/50 bg-noir-700/60' : 'border-diamond-100/[0.06] bg-noir-900/40 hover:border-gold-300/30'
                        }`}>
                          <span className="flex items-center gap-2">
                            <input type="radio" name="method" value={m.id} checked={shipping.method === m.id} onChange={() => setShipping({ ...shipping, method: m.id })} className="accent-gold-300" />
                            {m.label}
                          </span>
                          <span>{m.cost === 0 ? 'Free' : fmt(m.cost)}</span>
                        </label>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            )}

            {step === 'payment' && (
              <motion.div key="payment"
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35 }}
                className="rounded-2xl border border-diamond-100/[0.06] bg-noir-800/40 p-6 lg:p-8"
              >
                <h2 className="font-playfair text-2xl">Payment</h2>
                <div className="mt-6 flex flex-wrap gap-2">
                  {[
                    { id: 'cod', label: 'Cash on Delivery' },
                  ].map((m) => (
                    <button key={m.id} type="button"
                      onClick={() => setPayment({ ...payment, method: m.id })}
                      aria-pressed={payment.method === m.id}
                      className={`rounded-full px-4 py-2 text-[11px] uppercase tracking-[0.22em] transition-colors ${
                        payment.method === m.id ? 'bg-gold-shine text-noir-900' : 'border border-diamond-100/[0.08] text-diamond-200/70 hover:border-gold-300/40'
                      }`}>
                      {m.label}
                    </button>
                  ))}
                </div>
                <p className="mt-3 text-xs text-diamond-200/60">Online card, PayPal, and bank payments are unavailable until a payment provider is configured.</p>

                {payment.method === 'card' && (
                  <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Field label="Name on Card" required full>
                      <input value={payment.cardName} onChange={(e) => setPayment({ ...payment, cardName: e.target.value })} className="form-input" autoComplete="cc-name" />
                    </Field>
                    <Field label="Card Number" required full>
                      <input
                        inputMode="numeric"
                        value={payment.cardNumber}
                        onChange={(e) => {
                          const v = e.target.value.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})/g, '$1 ').trim()
                          setPayment({ ...payment, cardNumber: v })
                        }}
                        placeholder="1234 5678 9012 3456"
                        className="form-input font-mono tracking-widest"
                        autoComplete="cc-number"
                      />
                    </Field>
                    <Field label="Expiry" required>
                      <input
                        value={payment.exp}
                        onChange={(e) => {
                          const v = e.target.value.replace(/\D/g, '').slice(0, 4)
                          const f = v.length > 2 ? `${v.slice(0, 2)}/${v.slice(2)}` : v
                          setPayment({ ...payment, exp: f })
                        }}
                        placeholder="MM/YY"
                        className="form-input font-mono"
                        autoComplete="cc-exp"
                      />
                    </Field>
                    <Field label="CVC" required>
                      <input
                        inputMode="numeric"
                        value={payment.cvc}
                        onChange={(e) => setPayment({ ...payment, cvc: e.target.value.replace(/\D/g, '').slice(0, 4) })}
                        placeholder="123"
                        className="form-input font-mono"
                        autoComplete="cc-csc"
                      />
                    </Field>
                  </div>
                )}

                {payment.method === 'paypal' && (
                  <p className="mt-6 text-sm text-diamond-200/70">You will be redirected to PayPal after placing the order.</p>
                )}
                {payment.method === 'bank' && (
                  <p className="mt-6 text-sm text-diamond-200/70">Bank transfer details will be emailed to you. Your order ships once funds clear.</p>
                )}

                {payment.method === 'cod' && (
                  <CodPanel
                    fee={COD_FEE}
                    accepted={payment.codAccepted}
                    notes={payment.codNotes}
                    onAccept={(v) => setPayment({ ...payment, codAccepted: v })}
                    onNotes={(v) => setPayment({ ...payment, codNotes: v })}
                  />
                )}
              </motion.div>
            )}

            {step === 'review' && (
              <motion.div key="review"
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35 }}
                className="space-y-4"
              >
                <ReviewBlock title="Shipping to" onEdit={() => setStep('shipping')}>
                  <p className="text-sm text-diamond-200/85">
                    {shipping.firstName} {shipping.lastName}<br />
                    {shipping.address1}{shipping.address2 ? `, ${shipping.address2}` : ''}<br />
                    {shipping.postal} {shipping.city}, {shipping.country}<br />
                    <span className="text-diamond-200/55">{shipping.email}</span>
                  </p>
                  <p className="mt-2 text-[11px] uppercase tracking-[0.32em] text-diamond-200/45">
                    {SHIPPING_METHODS.find((m) => m.id === shipping.method)?.label}
                  </p>
                </ReviewBlock>

                <ReviewBlock title="Payment" onEdit={() => setStep('payment')}>
                  <p className="text-sm text-diamond-200/85">
                    {payment.method === 'card' ? (
                      <>
                        Card ending in <span className="font-mono">{payment.cardNumber.slice(-4) || '••••'}</span> · {payment.cardName}
                      </>
                    ) : payment.method === 'cod' ? (
                      <>
                        <span className="font-medium text-diamond-100">Cash on Delivery</span> — requested total {fmt(total)}; this order remains pending store confirmation.
                        {payment.codNotes && (
                          <span className="mt-1 block text-xs text-diamond-200/55">Note: {payment.codNotes}</span>
                        )}
                      </>
                    ) : (
                      <span className="capitalize">{payment.method}</span>
                    )}
                  </p>
                </ReviewBlock>

                <ReviewBlock title="Items" onEdit={() => navigate('/cart')}>
                  <ul className="space-y-2 text-sm">
                    {order.map((i) => (
                      <li key={i.id} className="flex items-center justify-between text-diamond-200/85">
                        <span>{i.name} <span className="text-diamond-200/50">× {i.qty}</span></span>
                        <span className="font-playfair text-base">{fmt(i.price * i.qty)}</span>
                      </li>
                    ))}
                  </ul>
                </ReviewBlock>
              </motion.div>
            )}
          </AnimatePresence>

          {checkoutError && <p role="alert" className="mt-5 rounded-xl border border-rose-400/20 bg-rose-500/10 p-4 text-sm text-rose-200">{checkoutError}</p>}

          {/* Nav buttons */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <button
              onClick={step === 'shipping' ? () => navigate('/cart') : goBack}
              className="text-[11px] uppercase tracking-[0.32em] text-diamond-200/65 hover:text-gold-200"
            >
              ← {step === 'shipping' ? 'Back to cart' : 'Previous step'}
            </button>

            {step !== 'review' ? (
              <button
                onClick={goNext}
                disabled={!canAdvance}
                className="rounded-full bg-gold-shine px-7 py-3 text-xs font-medium uppercase tracking-[0.32em] text-noir-900 shadow-gold-soft transition-all hover:shadow-gold-glow disabled:cursor-not-allowed disabled:opacity-40"
              >
                Continue →
              </button>
            ) : (
              <button
                onClick={placeOrder}
                disabled={submitting}
                className="rounded-full bg-gradient-to-br from-rose-400 via-rose-600 to-rose-800 px-7 py-3 text-xs font-medium uppercase tracking-[0.32em] text-diamond-50 shadow-[0_10px_30px_-10px_rgba(130,24,43,0.55)] hover:brightness-110"
              >
                Place Order · {submitting ? 'Saving order…' : fmt(total)}
              </button>
            )}
          </div>

          <style>{`
            .form-input {
              width: 100%;
              background-color: rgba(5, 8, 7, 0.6);
              border: 1px solid rgba(251, 248, 241, 0.08);
              border-radius: 0.6rem;
              padding: 0.75rem 1rem;
              color: #FBF8F1;
              font-size: 0.9rem;
              transition: border-color 0.3s, box-shadow 0.3s;
            }
            .form-input::placeholder { color: rgba(245, 239, 224, 0.35); }
            .form-input:focus {
              outline: none;
              border-color: rgba(212, 153, 85, 0.55);
              box-shadow: 0 0 0 3px rgba(212, 153, 85, 0.15);
            }
          `}</style>
        </div>

        {/* ---- Order recap ---- */}
        <aside className="lg:col-span-4">
          <div className="sticky top-28 rounded-2xl border border-diamond-100/[0.06] bg-noir-800/40 p-6">
            <h3 className="font-playfair text-xl">In your bag</h3>
            <ul className="mt-4 space-y-3 text-sm">
              {order.map((i) => (
                <li key={i.id} className="flex items-center justify-between gap-3 text-diamond-200/85">
                  <span className="min-w-0 truncate">
                    {i.name} <span className="text-diamond-200/50">× {i.qty}</span>
                  </span>
                  <span className="font-playfair">{fmt(i.price * i.qty)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-5 space-y-2 border-t border-diamond-100/[0.06] pt-4 text-sm">
              <div className="flex justify-between text-diamond-200/65"><dt>Subtotal</dt><dd>{fmt(subtotal)}</dd></div>
              <div className="flex justify-between text-diamond-200/65"><dt>Shipping</dt><dd>{shippingCost === 0 ? 'Complimentary' : fmt(shippingCost)}</dd></div>
              {codCost > 0 && (
                <div className="flex justify-between text-diamond-200/65"><dt>COD handling</dt><dd>{fmt(codCost)}</dd></div>
              )}
              <div className="flex justify-between border-t border-diamond-100/[0.06] pt-3 text-base">
                <dt className="text-diamond-200/85">Total</dt>
                <dd className="font-playfair text-2xl text-diamond-100">{fmt(total)}</dd>
              </div>
            </dl>
            <p className="mt-5 text-[11px] uppercase tracking-[0.32em] text-diamond-200/45">
              {payment.method === 'cod' ? 'Pay on delivery · Concierge-signed courier' : 'No card payment collected · COD order request'}
            </p>
          </div>
        </aside>
      </div>
    </section>
  )
}

function Field({ label, required, children, full }) {
  return (
    <label className={`flex flex-col gap-1.5 ${full ? 'sm:col-span-2' : ''}`}>
      <span className="text-[11px] uppercase tracking-[0.32em] text-diamond-200/55">
        {label}{required && <span className="text-rose-400"> *</span>}
      </span>
      {children}
    </label>
  )
}

function ReviewBlock({ title, onEdit, children }) {
  return (
    <div className="rounded-2xl border border-diamond-100/[0.06] bg-noir-800/40 p-6">
      <div className="flex items-center justify-between">
        <h3 className="font-playfair text-lg">{title}</h3>
        <button onClick={onEdit} className="text-[11px] uppercase tracking-[0.32em] text-diamond-200/55 hover:text-gold-200">Edit</button>
      </div>
      <div className="mt-3">{children}</div>
    </div>
  )
}

/**
 * Cash on Delivery confirmation panel.
 *
 * Shown when the user picks `cod` in the payment-method tabs.  Until they
 * tick the acknowledgement checkbox the `Continue` button stays disabled
 * (enforced by the parent's `canAdvance`).
 */
function CodPanel({ fee, accepted, notes, onAccept, onNotes }) {
  return (
    <div className="mt-6 space-y-5">
      {/* Headline */}
      <div className="flex items-start gap-4 rounded-2xl border border-gold-300/30 bg-gradient-to-br from-gold-300/[0.06] via-noir-800/40 to-noir-800/40 p-5">
        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-gold-shine text-noir-900">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="6" width="18" height="12" rx="2" />
            <circle cx="12" cy="12" r="2.5" />
            <path d="M7 9.5h.01M17 14.5h.01" strokeLinecap="round" />
          </svg>
        </div>
        <div>
          <p className="font-playfair text-lg text-diamond-100">Pay when your order arrives</p>
          <p className="mt-1 text-sm text-diamond-200/70">
            This preview records a pending cash-on-delivery request. No courier is booked and no payment is collected by this website.
          </p>
        </div>
      </div>

      {/* Terms list */}
      <ul className="space-y-2 rounded-2xl border border-diamond-100/[0.06] bg-noir-900/40 p-4 text-sm text-diamond-200/80">
        <li className="flex items-start gap-2">
          <span aria-hidden="true" className="mt-1.5 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-gold-300" />
          The store must confirm this request and arrange delivery before it becomes a real order.
        </li>
        <li className="flex items-start gap-2">
          <span aria-hidden="true" className="mt-1.5 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-gold-300" />
          No payment is taken on this website.
        </li>
        <li className="flex items-start gap-2">
          <span aria-hidden="true" className="mt-1.5 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-gold-300" />
          The request is stored with the store database when backend access is configured.
        </li>
        <li className="flex items-start gap-2">
          <span aria-hidden="true" className="mt-1.5 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-gold-300" />
          An order number and private tracking token are shown after the request is saved.
        </li>
      </ul>

      {/* Optional delivery note */}
      <Field label="Delivery note (optional)" full>
        <input
          value={notes}
          onChange={(e) => onNotes(e.target.value)}
          placeholder="e.g. Leave with concierge, call on arrival"
          className="form-input"
          maxLength={120}
        />
      </Field>

      {/* Acceptance checkbox — this is the only thing gating the Continue button */}
      <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-diamond-100/[0.06] bg-noir-900/40 p-4 transition-colors hover:border-gold-300/40">
        <input
          type="checkbox"
          checked={accepted}
          onChange={(e) => onAccept(e.target.checked)}
          className="mt-0.5 h-4 w-4 accent-gold-300"
        />
        <span className="text-sm text-diamond-200/85">
          I understand this is a COD order request that needs store confirmation.{' '}
         
        </span>
      </label>

      <AnimatePresence>
        {accepted && (
          <motion.p
            initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}
            className="text-xs text-emerald-300"
          >
            ✓ Cash on Delivery confirmed — you can continue to the review step.
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}