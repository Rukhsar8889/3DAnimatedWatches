import { motion } from 'framer-motion'
import Reveal from '../hooks/useScrollReveal'

const FEATURES = [
  {
    icon: '◇',
    title: 'Gemstone certification',
    body:
      'Each emerald and diamond ships with a GIA or Gübelin certificate. Origin, clarity, cut and color — verified and registered to your name.',
  },
  {
    icon: '✦',
    title: 'Hand-finished movement',
    d: '',
    body:
      'Decorated by a single horologer in our Geneva atelier. 18-month warranty. Annual servicing included for life.',
  },
  {
    icon: '◈',
    title: 'Bespoke engraving',
    body:
      'Up to 24 characters engraved on the case-back at no charge. A private word between you and your wrist.',
  },
  {
    icon: '✧',
    title: 'Insured white-glove delivery',
    body:
      'Hand-delivered in 27 cities worldwide. Tracked, signed, and unpacked by a courier who waits for you to try it on.',
  },
  {
    icon: '❖',
    title: 'Lifetime buyback',
    body:
      'Change your mind in 5, 10, 25 years. We\'ll buy it back at fair market value — or upgrade you to the next release.',
  },
  {
    icon: '✺',
    title: 'Atelier visit',
    body:
      'Every client is invited to Geneva. See the bench. Meet the craftsman. Pick your stone under the loupe.',
  },
]

export default function Features() {
  return (
    <section className="relative py-28 lg:py-40 overflow-hidden bg-gradient-to-b from-noir-900 to-emerald-900/30">
      <div className="pointer-events-none absolute inset-0 bg-emerald-grain opacity-40" />

      <div className="relative mx-auto max-w-7xl px-6 lg:px-10">
        <div className="grid lg:grid-cols-12 gap-12 items-end">
          <div className="lg:col-span-7">
            <Reveal>
              <p className="text-[10px] uppercase tracking-ultra text-gold-200/80">
                — The RWERS promise
              </p>
            </Reveal>
            <Reveal delay={0.1}>
              <h2 className="mt-6 font-playfair italic text-5xl lg:text-7xl text-diamond-100 leading-[1.02]">
                What you get when<br />
                <span className="gold-text">you join the maison.</span>
              </h2>
            </Reveal>
          </div>
          <div className="lg:col-span-5">
            <Reveal delay={0.2}>
              <p className="text-diamond-100/80 leading-relaxed">
                Every RWERS client receives the same six privileges — whether
                you spend $18,800 or $188,000. No tiers. No loyalty points. Just
                the way it should be done.
              </p>
            </Reveal>
          </div>
        </div>

        <div className="mt-20 grid sm:grid-cols-2 lg:grid-cols-3 gap-px bg-emerald-300/10 rounded-3xl overflow-hidden">
          {FEATURES.map((f, i) => (
            <Reveal key={f.title} delay={i * 0.06}>
              <motion.div
                whileHover={{ y: -4 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="group relative h-full bg-noir-900 p-8 lg:p-10 transition-colors duration-500 hover:bg-emerald-900/30"
              >
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-gold-300/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />

                <div className="relative">
                  <div className="text-3xl gold-text mb-6 inline-block group-hover:scale-110 transition-transform duration-500">
                    {f.icon}
                  </div>
                  <h3 className="text-xl text-diamond-100 tracking-wide">
                    {f.title}
                  </h3>
                  <p className="mt-4 text-sm text-diamond-100/75 leading-relaxed">
                    {f.body}
                  </p>
                  <div className="mt-8 inline-flex items-center gap-2 text-[10px] uppercase tracking-ultra text-gold-200/70 group-hover:text-gold-100 transition-colors">
                    Included
                    <span className="block h-px w-8 bg-gold-300/40 group-hover:w-12 transition-all" />
                  </div>
                </div>
              </motion.div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
