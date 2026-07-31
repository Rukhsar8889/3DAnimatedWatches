function CrownMark({ size = 36 }) {
  return (
    <svg viewBox="0 0 64 48" width={size} height={size * 0.75} fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="fCrown" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F5DDB8" />
          <stop offset="0.5" stopColor="#D49955" />
          <stop offset="1" stopColor="#9C6B36" />
        </linearGradient>
      </defs>
      <path d="M8 28 L16 8 L24 22 L32 4 L40 22 L48 8 L56 28 L56 36 L8 36 Z" fill="url(#fCrown)" />
      <circle cx="16" cy="14" r="2.2" fill="#FBF8F1" />
      <circle cx="32" cy="12" r="2.6" fill="#FBF8F1" />
      <circle cx="48" cy="14" r="2.2" fill="#FBF8F1" />
      <rect x="6" y="36" width="52" height="3" fill="url(#fCrown)" />
      <rect x="10" y="40" width="44" height="2" fill="url(#fCrown)" opacity="0.7" />
    </svg>
  )
}

export default function Footer() {
  const year = new Date().getFullYear()
  return (
    <footer className="relative bg-noir-900 border-t border-gold-300/10 overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-emerald-grain opacity-30" />

      <div className="relative mx-auto max-w-7xl px-6 lg:px-10 py-20">
        <div className="grid lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3">
              <CrownMark size={36} />
              <div className="leading-none">
                <p className="font-playfair italic text-xl tracking-[0.18em] text-diamond-100">
                  RWERS
                </p>
                <p className="text-[9px] uppercase tracking-ultra text-gold-200/70 mt-1">
                  Maison de Horlogerie · Geneva
                </p>
              </div>
            </div>

            <p className="mt-6 text-sm text-diamond-100/70 leading-relaxed max-w-md">
              Founded in 2014. A single atelier, a single craftsman, eighty-eight
              pieces per year. Every RWERS is signed, numbered, and made for
              one woman at a time.
            </p>

            <div className="mt-8 text-xs text-diamond-100/60 leading-relaxed">
              <p>Rue du Rhône 86</p>
              <p>1204 Geneva, Switzerland</p>
              <p className="mt-2">By appointment · Tuesday — Saturday</p>
            </div>
          </div>

          {[
            {
              t: 'Maison',
              l: ['The Atelier', 'The Craftsman', 'Sourcing', 'Press'],
            },
            {
              t: 'Collection',
              l: ['Étoile', 'Aurore', 'Minuit', 'Bespoke'],
            },
            {
              t: 'Care',
              l: ['Lifetime warranty', 'Servicing', 'Returns', 'FAQ'],
            },
          ].map((c) => (
            <div key={c.t} className="lg:col-span-2">
              <p className="text-[10px] uppercase tracking-ultra text-gold-200/80">
                {c.t}
              </p>
              <ul className="mt-5 space-y-3">
                {c.l.map((x) => (
                  <li key={x}>
                    <a
                      href="#"
                      className="text-sm text-diamond-100/75 hover:text-gold-100 transition-colors"
                    >
                      {x}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="lg:col-span-1">
            <p className="text-[10px] uppercase tracking-ultra text-gold-200/80">
              Follow
            </p>
            <ul className="mt-5 space-y-3 text-sm text-diamond-100/75">
              <li><a href="#" className="hover:text-gold-100 transition-colors">Instagram</a></li>
              <li><a href="#" className="hover:text-gold-100 transition-colors">Pinterest</a></li>
              <li><a href="#" className="hover:text-gold-100 transition-colors">YouTube</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-gold-300/10 flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs text-diamond-100/40">
            © {year} RWERS Maison SA · All rights reserved
          </p>
          <p className="text-[10px] uppercase tracking-ultra text-diamond-100/40">
            Kimberley Process Compliant · Swiss Made · Member, FH
          </p>
        </div>
      </div>
    </footer>
  )
}
