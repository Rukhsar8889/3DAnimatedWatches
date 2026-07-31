import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const REASONS = [
  { id: 'general',  label: 'General Enquiry'   },
  { id: 'service',  label: 'Servicing · Repair' },
  { id: 'press',    label: 'Press · Editorial'  },
  { id: 'bespoke',  label: 'Bespoke Commission' },
]

const OFFICES = [
  { city: 'Geneva', address: '8 Rue du Rhône, 1204 Genève', hours: 'Mon–Sat · 10:00 – 18:00' },
  { city: 'Paris',  address: '14 Place Vendôme, 75001',      hours: 'Tue–Sat · 11:00 – 19:00' },
  { city: 'Tokyo',  address: 'Ginza 4-Chome 6-16, Chuo',     hours: 'Mon–Sun · 11:00 – 20:00' },
]

export default function ContactPage() {
  const [reason, setReason]   = useState('general')
  const [form, setForm]       = useState({ name: '', email: '', subject: '', message: '' })
  const [sending, setSending] = useState(false)
  const [sent, setSent]       = useState(false)

  const update = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const submit = (e) => {
    e.preventDefault()
    setSending(true)
    setTimeout(() => {
      setSending(false)
      setSent(true)
      setForm({ name: '', email: '', subject: '', message: '' })
      setTimeout(() => setSent(false), 4000)
    }, 900)
  }

  return (
    <section className="bg-noir-900 text-diamond-100">
      {/* Header */}
      <div className="relative pt-28 pb-12 lg:pt-36 lg:pb-20">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-radial-gold opacity-25" />
        <div className="relative mx-auto max-w-[1440px] px-6 lg:px-10">
          <p className="text-[11px] uppercase tracking-[0.42em] text-gold-200/70">Atelier · Concierge</p>
          <h1 className="mt-3 font-playfair text-5xl lg:text-6xl tracking-tight">Get in touch</h1>
          <p className="mt-4 max-w-xl text-diamond-200/70">
            Our concierge replies to every message within one business day. For urgent servicing, please call the nearest atelier.
          </p>
        </div>
      </div>

      <div className="mx-auto grid max-w-[1440px] gap-10 px-6 lg:px-10 pb-24 lg:grid-cols-12">
        {/* ---- Form ---- */}
        <form onSubmit={submit} className="lg:col-span-7 rounded-2xl border border-diamond-100/[0.06] bg-noir-800/40 p-6 lg:p-8">
          {/* Reason pills */}
          <div className="flex flex-wrap gap-2">
            {REASONS.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setReason(r.id)}
                aria-pressed={reason === r.id}
                className={`rounded-full px-3.5 py-1.5 text-[11px] uppercase tracking-[0.22em] transition-colors ${
                  reason === r.id
                    ? 'bg-gold-shine text-noir-900'
                    : 'border border-diamond-100/[0.08] text-diamond-200/70 hover:border-gold-300/40 hover:text-gold-200'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Name" required>
              <input required value={form.name} onChange={update('name')} className="form-input" autoComplete="name" />
            </Field>
            <Field label="Email" required>
              <input required type="email" value={form.email} onChange={update('email')} className="form-input" autoComplete="email" />
            </Field>
            <Field label="Subject" full>
              <input value={form.subject} onChange={update('subject')} className="form-input" />
            </Field>
            <Field label="Message" full required>
              <textarea required rows={6} value={form.message} onChange={update('message')} className="form-input resize-none" />
            </Field>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <p className="text-[11px] text-diamond-200/55">By submitting, you agree to our privacy policy.</p>
            <button
              type="submit"
              disabled={sending}
              className="relative overflow-hidden rounded-full bg-gold-shine px-7 py-3 text-xs font-medium uppercase tracking-[0.32em] text-noir-900 shadow-gold-soft transition-all hover:shadow-gold-glow disabled:opacity-60"
            >
              <AnimatePresence mode="wait">
                <motion.span
                  key={sending ? 's' : sent ? 'd' : 'i'}
                  initial={{ y: 12, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -12, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="block"
                >
                  {sending ? 'Sending…' : sent ? 'Message sent ✓' : 'Send Message'}
                </motion.span>
              </AnimatePresence>
            </button>
          </div>

          <AnimatePresence>
            {sent && (
              <motion.p
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="mt-4 text-xs text-emerald-300"
              >
                Thank you — a member of the concierge team will be in touch shortly.
              </motion.p>
            )}
          </AnimatePresence>

          {/* Local styles for the form fields */}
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
        </form>

        {/* ---- Info column ---- */}
        <aside className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl border border-diamond-100/[0.06] bg-noir-800/40 p-6">
            <p className="text-[11px] uppercase tracking-[0.32em] text-gold-300/70">Concierge</p>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-center gap-3 text-diamond-200/80">
                <Glyph kind="mail" /> concierge@rwers.maison
              </li>
              <li className="flex items-center gap-3 text-diamond-200/80">
                <Glyph kind="phone" /> +41 22 555 0184
              </li>
              <li className="flex items-center gap-3 text-diamond-200/80">
                <Glyph kind="clock" /> Mon–Sat · 09:00 – 18:00 CET
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-diamond-100/[0.06] bg-noir-800/40 p-6">
            <p className="text-[11px] uppercase tracking-[0.32em] text-gold-300/70">Ateliers</p>
            <ul className="mt-4 space-y-4">
              {OFFICES.map((o) => (
                <li key={o.city}>
                  <p className="font-playfair text-lg text-diamond-100">{o.city}</p>
                  <p className="text-sm text-diamond-200/70">{o.address}</p>
                  <p className="text-[11px] uppercase tracking-widest text-diamond-200/45">{o.hours}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-diamond-100/[0.06] bg-noir-800/40 p-6">
            <p className="text-[11px] uppercase tracking-[0.32em] text-gold-300/70">Servicing</p>
            <p className="mt-3 text-sm text-diamond-200/75">
              All RWERS timepieces carry a five-year movement warranty. Book a service online or visit any atelier without appointment.
            </p>
          </div>
        </aside>
      </div>
    </section>
  )
}

function Field({ label, children, required, full }) {
  return (
    <label className={`flex flex-col gap-1.5 ${full ? 'sm:col-span-2' : ''}`}>
      <span className="text-[11px] uppercase tracking-[0.32em] text-diamond-200/55">
        {label}{required && <span className="text-rose-400"> *</span>}
      </span>
      {children}
    </label>
  )
}

function Glyph({ kind }) {
  const stroke = 'currentColor'
  if (kind === 'mail')   return <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke={stroke} strokeWidth="1.4"><rect x="3" y="6" width="18" height="12" rx="1.5" /><path d="M3 7l9 7 9-7" strokeLinejoin="round" /></svg>
  if (kind === 'phone')  return <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke={stroke} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z" /></svg>
  return                       <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke={stroke} strokeWidth="1.4"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" strokeLinecap="round" /></svg>
}