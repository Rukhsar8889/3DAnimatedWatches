import { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { usePage, pageHref } from '../context/PageContext'
import { useCart } from '../context/CartContext'
import PlaceholderMedia from '../components/PlaceholderMedia'

/* ---- Catalog data ------------------------------------------------------ */
const CATEGORIES = [
  { id: 'all',       label: 'All Watches'    },
  { id: 'strap',     label: 'Straps'         },
  { id: 'accessory', label: 'Accessories'    },
]

const SORTS = [
  { id: 'featured', label: 'Featured'        },
  { id: 'newest',   label: 'Newest'          },
  { id: 'price-asc',  label: 'Price · Low → High' },
  { id: 'price-desc', label: 'Price · High → Low' },
]

const PRODUCTS = [
  { id: 'RWX-SUB-124060-41', slug: 'submariner-rubber-strap', name: 'Rubber Strap · Submariner', category: 'strap', price: 175.2, image: '/assets/diamond-watch.jpg', tag: 'Bestseller' },
  { id: 'rose-deployant-18mm', slug: 'rose-gold-deployant-18mm', name: 'Rose Gold Deployant 18mm', category: 'strap', price: 89, image: '/assets/media/secnd frame middle.png', tag: '' },
  { id: 'maison-pen-lacquer', slug: 'maison-pen-lacquer', name: 'Maison Pen · Lacquer', category: 'accessory', price: 220, image: '/assets/media/second frame end.png', tag: '' },
  { id: 'cufflinks-brushed-steel', slug: 'cufflinks-brushed-steel', name: 'Cufflinks · Brushed Steel', category: 'accessory', price: 145, image: '/assets/media/Very first frame start.png', tag: '' },
]

const fmt = (n) => new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n)

/* ---- Star row used on every card -------------------------------------- */
const Stars = ({ count = 5, filled = 4 }) => (
  <div className="flex items-center gap-0.5 text-gold-300">
    {Array.from({ length: count }).map((_, i) => (
      <svg key={i} viewBox="0 0 24 24" width="11" height="11" fill={i < filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.2">
        <path d="M12 2.5l2.9 5.9 6.5.95-4.7 4.58 1.1 6.46L12 17.6 6.2 20.4l1.1-6.46L2.6 9.35l6.5-.95L12 2.5z" strokeLinejoin="round" />
      </svg>
    ))}
  </div>
)

export default function ShopPage() {
  const { navigate } = usePage()
  const { add: addToCart } = useCart()
  const [catalog, setCatalog] = useState(PRODUCTS)
  const [category, setCategory] = useState('all')
  const [sort, setSort]       = useState('featured')
  const [query, setQuery]     = useState('')
  const [added, setAdded]     = useState({})   // id -> brief "Added!" flash

  useEffect(() => {
    let active = true
    fetch('/api/products')
      .then((response) => response.ok ? response.json() : Promise.reject(new Error('Catalog unavailable')))
      .then((data) => {
        if (!active || !Array.isArray(data.products) || !data.products.length) return
        setCatalog(data.products.map((product) => ({
          id: product.id,
          slug: product.slug,
          name: product.name,
          category: product.category,
          price: Number(product.price),
          image: product.image_url,
          tag: '',
        })))
      })
      .catch(() => {})
    return () => { active = false }
  }, [])

  const visible = useMemo(() => {
    let list = catalog.filter((p) => category === 'all' || p.category === category)
    if (query.trim()) list = list.filter((p) => p.name.toLowerCase().includes(query.toLowerCase()))
    switch (sort) {
      case 'price-asc':  list = [...list].sort((a, b) => a.price - b.price); break
      case 'price-desc': list = [...list].sort((a, b) => b.price - a.price); break
      default: break
    }
    return list
  }, [catalog, category, sort, query])

  return (
    <section className="bg-noir-900 text-diamond-100">
      {/* Hero strip */}
      <div className="relative pt-28 pb-12 lg:pt-36 lg:pb-16">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-radial-gold opacity-25" />
        <div className="relative mx-auto max-w-[1440px] px-6 lg:px-10">
          <p className="text-[11px] uppercase tracking-[0.42em] text-gold-200/70">Maison · MMXXVI</p>
          <h1 className="mt-3 font-playfair text-5xl lg:text-6xl tracking-tight">The Atelier</h1>
          <p className="mt-4 max-w-xl text-diamond-200/70">
            Explore the full RWERS collection — diamond-set ladies pieces, skeletonised calibres, and the accessories that accompany them.
          </p>
        </div>
      </div>

      {/* Filters bar */}
      <div className="border-y border-diamond-100/[0.06] bg-noir-800/40 backdrop-blur-md sticky top-20 z-30">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-4 px-6 lg:px-10 py-4">
          {/* Search */}
          <div className="flex-1 min-w-[14rem] flex items-center gap-2 rounded-full border border-diamond-100/[0.08] bg-noir-900/60 px-4 py-2">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.4" className="text-diamond-200/55">
              <circle cx="11" cy="11" r="6.5" />
              <path d="M20 20l-3.6-3.6" strokeLinecap="round" />
            </svg>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search the collection"
              className="w-full bg-transparent text-sm text-diamond-100 placeholder:text-diamond-200/40 focus:outline-none"
            />
          </div>

          {/* Category pills */}
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                onClick={() => setCategory(c.id)}
                aria-pressed={category === c.id}
                className={`rounded-full px-3.5 py-1.5 text-[11px] uppercase tracking-[0.22em] transition-colors ${
                  category === c.id
                    ? 'bg-gold-shine text-noir-900'
                    : 'border border-diamond-100/[0.08] text-diamond-200/70 hover:border-gold-300/40 hover:text-gold-200'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          {/* Sort */}
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="rounded-full border border-diamond-100/[0.08] bg-noir-900/60 px-4 py-1.5 text-[11px] uppercase tracking-[0.22em] text-diamond-200/75 focus:outline-none focus:border-gold-300/40"
            aria-label="Sort by"
          >
            {SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
        </div>
      </div>

      {/* Grid */}
      <div className="mx-auto max-w-[1440px] px-6 lg:px-10 py-12">
        {visible.length === 0 ? (
          <p className="py-24 text-center text-diamond-200/60">No pieces match that filter.</p>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visible.map((p, i) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className="group block"
              >
                <a
                  href={pageHref(`/product/${p.slug || p.id}`)}
                  onClick={(e) => { e.preventDefault(); navigate(`/product/${p.slug || p.id}`) }}
                  className="block"
                  aria-label={`View ${p.name}`}
                >
                  <div className="relative overflow-hidden rounded-2xl border border-diamond-100/[0.06] bg-noir-800/40">
                    <PlaceholderMedia
                      src={p.image}
                      label={p.name}
                      aspect="aspect-[4/5]"
                      overlay="dark"
                      rounded="rounded-2xl"
                    />
                    {p.tag && (
                      <span className="absolute left-3 top-3 rounded-full bg-noir-900/70 px-2.5 py-1 text-[10px] uppercase tracking-widest text-gold-200 ring-1 ring-gold-300/30 backdrop-blur">
                        {p.tag}
                      </span>
                    )}
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-noir-900/80 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                  </div>

                  <div className="mt-4 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-playfair text-lg text-diamond-100 truncate transition-colors group-hover:text-gold-200">{p.name}</p>
                      <Stars filled={4 + (i % 2)} />
                    </div>
                    <p className="font-playfair text-lg text-diamond-100">{fmt(p.price)}</p>
                  </div>
                </a>

                {/* Quick-add — lives below the card so it never fights the
                 * product link, and flashes "Added ✓" for instant feedback. */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    e.preventDefault()
                    addToCart({
                      id: p.id,
                      productId: p.id,
                      name: p.name,
                      variant: p.category,
                      price: p.price,
                      qty: 1,
                      image: p.image,
                    })
                    setAdded((m) => ({ ...m, [p.id]: true }))
                    setTimeout(() => setAdded((m) => ({ ...m, [p.id]: false })), 1100)
                  }}
                  aria-label={`Quick add ${p.name} to cart`}
                  className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full border border-gold-300/35 bg-noir-900/60 px-4 py-2 text-[11px] uppercase tracking-[0.28em] text-diamond-200/85 transition-all hover:border-gold-300/70 hover:bg-gold-300/10 hover:text-gold-200"
                >
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={added[p.id] ? 'added' : 'idle'}
                      initial={{ y: 8, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: -8, opacity: 0 }}
                      transition={{ duration: 0.18 }}
                      className="inline-flex items-center gap-2"
                    >
                      <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d={added[p.id] ? 'M5 12l5 5L20 7' : 'M12 5v14M5 12h14'} />
                      </svg>
                      {added[p.id] ? 'Added to Bag' : 'Quick Add'}
                    </motion.span>
                  </AnimatePresence>
                </button>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}