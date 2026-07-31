import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { usePage, pageHref } from '../context/PageContext'
import PlaceholderMedia from '../components/PlaceholderMedia'

const TOPICS = [
  { id: 'all',         label: 'All Stories'   },
  { id: 'craft',       label: 'Craft'         },
  { id: 'movement',    label: 'Movements'     },
  { id: 'style',       label: 'Style'         },
  { id: 'travel',      label: 'Travel'        },
  { id: 'interview',   label: 'Interviews'    },
]

const POSTS = [
  { id: 1, topic: 'craft',     title: 'The Anatomy of a Skeletonised Calibre', excerpt: 'How our master watchmakers hollow a movement by hand — and why diamond setting remains the most demanding finish.', read: '8 min', date: '12 March 2026', image: '/assets/media/Last Frame.png',    featured: true },
  { id: 2, topic: 'movement',  title: 'Why We Calibrate at Six Positions',       excerpt: 'Tolerance, isochronism, and the small habits that keep an RWERS movement accurate to within two seconds a day.', read: '5 min', date: '04 March 2026', image: '/assets/media/Diamond watch ⌚.jpg' },
  { id: 3, topic: 'style',     title: 'Setting Diamonds for the Boardroom',      excerpt: 'A guide to wearing high-jewellery timepieces with tailored suiting — without losing either to the other.', read: '4 min', date: '21 February 2026', image: '/assets/media/Banner.png' },
  { id: 4, topic: 'interview', title: 'In the Atelier with Léa Marchand',         excerpt: 'Our senior setter on three decades of work, the first stone she ever placed, and what she still finds difficult.', read: '11 min', date: '02 February 2026', image: '/assets/media/secnd frame middle.png' },
  { id: 5, topic: 'travel',    title: 'Geneva to Tokyo: A Year on the Road',      excerpt: 'Six stops, three new limited editions, and the cities that informed them.', read: '7 min', date: '14 January 2026', image: '/assets/media/Second frame start.png' },
  { id: 6, topic: 'craft',     title: 'The Case for Hand-Brushed Steel',         excerpt: 'Why we still finish lugs by hand when machines would do — and what the eye can detect that the eye cannot.', read: '6 min', date: '06 January 2026', image: '/assets/media/second frame end.png' },
]

export default function BlogPage() {
  const { navigate } = usePage()
  const [topic, setTopic] = useState('all')
  const [query, setQuery] = useState('')

  const featured = POSTS.find((p) => p.featured)
  const rest     = useMemo(
    () => POSTS.filter((p) => !p.featured)
               .filter((p) => topic === 'all' || p.topic === topic)
               .filter((p) => !query.trim() || p.title.toLowerCase().includes(query.toLowerCase())),
    [topic, query],
  )

  return (
    <section className="bg-noir-900 text-diamond-100">
      {/* Header */}
      <div className="relative pt-28 pb-12 lg:pt-36 lg:pb-20">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-radial-emerald opacity-25" />
        <div className="relative mx-auto max-w-[1440px] px-6 lg:px-10">
          <p className="text-[11px] uppercase tracking-[0.42em] text-gold-200/70">Journal</p>
          <h1 className="mt-3 font-playfair text-5xl lg:text-6xl tracking-tight">Stories from the Maison</h1>
          <p className="mt-4 max-w-xl text-diamond-200/70">
            Long-form essays on craft, movements, and the people behind every RWERS timepiece.
          </p>
        </div>
      </div>

      {/* Featured */}
      {featured && (
        <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
          <motion.a
            href={pageHref(`/blog/${featured.id}`)}
            onClick={(e) => { e.preventDefault(); navigate(`/blog/${featured.id}`) }}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="group grid grid-cols-1 gap-8 lg:grid-cols-2 lg:items-center"
          >
            <PlaceholderMedia
              src={featured.image}
              label={featured.title}
              aspect="aspect-[4/3]"
              overlay="dark"
              rounded="rounded-2xl"
            />
            <div>
              <p className="text-[11px] uppercase tracking-[0.32em] text-gold-300/80">Featured · {featured.topic}</p>
              <h2 className="mt-3 font-playfair text-3xl lg:text-5xl leading-tight transition-colors group-hover:text-gold-200">
                {featured.title}
              </h2>
              <p className="mt-4 text-diamond-200/75">{featured.excerpt}</p>
              <p className="mt-6 text-[11px] uppercase tracking-[0.32em] text-diamond-200/45">
                {featured.date} · {featured.read} read
              </p>
              <span className="mt-6 inline-flex items-center gap-2 text-sm text-gold-200 transition-all group-hover:gap-3">
                Read the essay
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.4">
                  <path d="M5 12h14M13 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </div>
          </motion.a>
        </div>
      )}

      {/* Filters */}
      <div className="mx-auto mt-20 max-w-[1440px] px-6 lg:px-10">
        <div className="flex flex-wrap items-center gap-3 border-y border-diamond-100/[0.06] py-5">
          <div className="flex flex-1 items-center gap-2 rounded-full border border-diamond-100/[0.08] bg-noir-900/60 px-4 py-2 max-w-md">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.4" className="text-diamond-200/55">
              <circle cx="11" cy="11" r="6.5" />
              <path d="M20 20l-3.6-3.6" strokeLinecap="round" />
            </svg>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search stories"
              className="w-full bg-transparent text-sm text-diamond-100 placeholder:text-diamond-200/40 focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {TOPICS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTopic(t.id)}
                aria-pressed={topic === t.id}
                className={`rounded-full px-3.5 py-1.5 text-[11px] uppercase tracking-[0.22em] transition-colors ${
                  topic === t.id
                    ? 'bg-gold-shine text-noir-900'
                    : 'border border-diamond-100/[0.08] text-diamond-200/70 hover:border-gold-300/40 hover:text-gold-200'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="mx-auto max-w-[1440px] px-6 lg:px-10 py-12">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((p, i) => (
            <motion.a
              key={p.id}
              href={pageHref(`/blog/${p.id}`)}
              onClick={(e) => { e.preventDefault(); navigate(`/blog/${p.id}`) }}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ delay: i * 0.05, duration: 0.55 }}
              className="group block"
            >
              <PlaceholderMedia
                src={p.image}
                label={p.title}
                aspect="aspect-[4/3]"
                overlay="dark"
                rounded="rounded-xl"
              />
              <p className="mt-4 text-[11px] uppercase tracking-[0.32em] text-gold-300/70">{p.topic} · {p.read}</p>
              <h3 className="mt-2 font-playfair text-xl text-diamond-100 transition-colors group-hover:text-gold-200">{p.title}</h3>
              <p className="mt-2 text-sm text-diamond-200/65 line-clamp-2">{p.excerpt}</p>
              <p className="mt-3 text-[11px] uppercase tracking-[0.32em] text-diamond-200/40">{p.date}</p>
            </motion.a>
          ))}
        </div>
        {rest.length === 0 && (
          <p className="py-24 text-center text-diamond-200/60">No stories match that filter.</p>
        )}
      </div>
    </section>
  )
}