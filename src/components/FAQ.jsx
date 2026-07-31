import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Reveal from '../hooks/useScrollReveal'

const ITEMS = [
  {
    q: 'How long until my piece arrives?',
    a: 'Heritage and Atelier tiers ship within 14 business days. Maison Privée commissions take 90–120 days, depending on stone sourcing and atelier capacity. You will receive weekly photo updates from the bench.',
  },
  {
    q: 'Are the emeralds ethically sourced?',
    a: 'Every emerald is sourced from a single named mine — Colombian Muzo or Brazilian Santa Terezinha — under a signed fair-trade agreement. We publish our sourcing ledger annually. No rebranded parcels, no exceptions.',
  },
  {
    q: 'What is the warranty?',
    a: 'Lifetime. Movement, case, and stone setting are all covered. Annual servicing is complimentary — you ship it to us, we cover return insured delivery anywhere in the world.',
  },
  {
    q: 'Can I return or exchange?',
    a: 'Yes, within 30 days for a full refund. After 30 days, our lifetime buyback applies at fair market value, or you may exchange for any piece in the maison.',
  },
  {
    q: 'Do you offer payment plans?',
    a: 'Affirm and Klarna are available at checkout for orders up to $25,000. For Maison Privée commissions, we can structure a 3-payment plan over the build period.',
  },
  {
    q: 'I have never bought a luxury watch. Is this for me?',
    a: 'Most of our clients haven\'t. The maison exists for the woman who has earned the milestone, not for the collector building a row. If you know the moment, we know the piece.',
  },
]

export default function FAQ() {
  const [open, setOpen] = useState(0)

  return (
    <section id="faq" className="relative py-28 lg:py-40 overflow-hidden">
      <div className="mx-auto max-w-4xl px-6 lg:px-10">
        <div className="text-center">
          <Reveal>
            <p className="text-[10px] uppercase tracking-ultra text-gold-200/80">
              — Common questions
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <h2 className="mt-6 font-playfair italic text-5xl lg:text-6xl text-diamond-100 leading-[1.05]">
              The questions you<br />
              <span className="gold-text">were going to ask.</span>
            </h2>
          </Reveal>
        </div>

        <div className="mt-16 space-y-3">
          {ITEMS.map((item, i) => {
            const isOpen = open === i
            return (
              <Reveal key={item.q} delay={i * 0.05}>
                <div
                  className={`rounded-2xl border transition-all duration-500 ${
                    isOpen
                      ? 'border-gold-300/40 bg-gold-300/5'
                      : 'border-gold-300/10 bg-noir-800/40 hover:border-gold-300/20'
                  }`}
                >
                  <button
                    onClick={() => setOpen(isOpen ? -1 : i)}
                    className="flex w-full items-center justify-between gap-6 px-6 py-5 text-left"
                  >
                    <span className="font-playfair italic text-lg lg:text-xl text-diamond-100">
                      {item.q}
                    </span>
                    <motion.span
                      animate={{ rotate: isOpen ? 45 : 0 }}
                      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                      className="grid h-8 w-8 place-items-center rounded-full border border-gold-300/40 text-gold-100 text-lg shrink-0"
                    >
                      +
                    </motion.span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        key="content"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="px-6 pb-6 text-diamond-100/80 leading-relaxed">
                          {item.a}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
