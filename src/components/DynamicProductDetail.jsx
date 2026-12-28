import { useEffect, useMemo, useState } from 'react'
import { useCart } from '../context/CartContext'
import { usePage } from '../context/PageContext'
import MagicMirror from './MagicMirror'

const money = (value, currency = 'EUR') => new Intl.NumberFormat('en-IE', { style: 'currency', currency }).format(Number(value || 0))

export default function DynamicProductDetail({ product }) {
  const { add } = useCart()
  const { navigate } = usePage()
  const [quantity, setQuantity] = useState(1)
  const [selected, setSelected] = useState({})
  const [mirrorOpen, setMirrorOpen] = useState(false)
  const [reviews, setReviews] = useState([])
  const [reviewName, setReviewName] = useState('')
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewBody, setReviewBody] = useState('')
  const [reviewMessage, setReviewMessage] = useState('')

  const image = product.image_url || product.gallery?.[0] || '/assets/diamond-watch.jpg'
  const gallery = useMemo(() => {
    const values = [image, ...(Array.isArray(product.gallery) ? product.gallery.map((item) => typeof item === 'string' ? item : item?.src).filter(Boolean) : [])]
    return [...new Set(values)]
  }, [image, product.gallery])
  const features = Array.isArray(product.features) ? product.features : []
  const chosen = features.map((feature) => {
    const options = Array.isArray(feature?.options) ? feature.options : []
    const option = options.find((item) => item.id === selected[feature.id]) || options[0]
    return option ? `${feature.label || feature.name || feature.id}: ${option.label || option.name || option.id}` : null
  }).filter(Boolean)

  useEffect(() => {
    let active = true
    fetch('/api/reviews')
      .then((response) => response.ok ? response.json() : Promise.reject(new Error('Reviews unavailable')))
      .then((data) => active && setReviews((data.reviews || []).filter((review) => review.product_id === product.id)))
      .catch(() => {})
    return () => { active = false }
  }, [product.id])

  const submitReview = async (event) => {
    event.preventDefault()
    setReviewMessage('')
    try {
      const response = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product_id: product.id, customer_name: reviewName, rating: reviewRating, body: reviewBody }),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data.error || 'Review could not be submitted.')
      setReviewMessage('Thank you. Your review is waiting for store approval.')
      setReviewName('')
      setReviewBody('')
    } catch (error) {
      setReviewMessage(error.message)
    }
  }

  const addToBag = () => {
    add({
      id: product.id + ':' + JSON.stringify(selected),
      productId: product.id,
      name: product.name,
      variant: chosen.join(' · ') || 'Standard',
      price: Number(product.price),
      qty: Math.max(1, Math.min(99, quantity)),
      image,
    })
  }

  return (
    <section className="relative bg-noir-900 text-diamond-100">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-radial-emerald opacity-25" />
      <div className="relative mx-auto max-w-[1440px] px-6 pb-24 pt-28 lg:px-10 lg:pt-36">
        <button onClick={() => navigate('/shop')} className="text-[11px] uppercase tracking-widest text-diamond-200/60 hover:text-gold-200">← Collection</button>
        <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <div className="aspect-[4/5] overflow-hidden rounded-2xl border border-diamond-100/10 bg-noir-800">
              <img src={image} alt={product.name} className="h-full w-full object-cover" />
            </div>
            {gallery.length > 1 && <div className="mt-3 flex gap-3 overflow-x-auto">{gallery.slice(1).map((src) => <img key={src} src={src} alt="" className="h-20 w-20 shrink-0 rounded-lg object-cover" loading="lazy" />)}</div>}
          </div>
          <div className="lg:col-span-5">
            <p className="text-[10px] uppercase tracking-[0.35em] text-gold-200/70">{product.category}</p>
            <h1 className="mt-3 font-playfair text-3xl leading-tight lg:text-4xl">{product.name}</h1>
            {product.description && <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-diamond-200/70">{product.description}</p>}
            <p className="mt-6 font-playfair text-3xl text-rose-300">{money(product.price, product.currency)}</p>
            {features.length > 0 && <div className="mt-7 space-y-4"><h2 className="text-[11px] uppercase tracking-[0.3em] text-diamond-200/60">Customize your product</h2>{features.map((feature, index) => {
              const options = Array.isArray(feature?.options) ? feature.options : []
              if (!options.length) return <p key={feature.id || index} className="text-sm text-diamond-200/70">{typeof feature === 'string' ? feature : feature.label || feature.name}</p>
              return <label key={feature.id || index} className="block text-xs uppercase tracking-widest text-diamond-200/60">{feature.label || feature.name || 'Option'}<select value={selected[feature.id] || options[0].id} onChange={(event) => setSelected({ ...selected, [feature.id]: event.target.value })} className="mt-2 w-full rounded-lg border border-diamond-100/10 bg-noir-800 px-4 py-3 text-sm normal-case tracking-normal text-diamond-100">{options.map((option) => <option key={option.id} value={option.id}>{option.label || option.name || option.id}</option>)}</select></label>
            })}</div>}
            {Number.isInteger(Number(product.stock)) && <p className="mt-4 text-xs text-diamond-200/55">{Number(product.stock) > 0 ? `${product.stock} available` : 'Out of stock'}</p>}
            <div className="mt-7 flex flex-wrap gap-3">
              <div className="inline-flex items-center rounded-full border border-diamond-100/10"><button aria-label="Decrease quantity" onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="h-11 w-11">−</button><span className="min-w-8 text-center">{quantity}</span><button aria-label="Increase quantity" onClick={() => setQuantity((q) => Math.min(99, q + 1))} className="h-11 w-11">+</button></div>
              <button disabled={product.stock === 0} onClick={addToBag} className="rounded-full bg-gradient-to-br from-rose-400 via-rose-600 to-rose-800 px-7 py-3 text-xs uppercase tracking-[0.25em] disabled:cursor-not-allowed disabled:opacity-40">Add to bag</button>
              <button onClick={() => setMirrorOpen(true)} className="rounded-full border border-gold-300/30 px-6 py-3 text-xs uppercase tracking-[0.2em] text-gold-100">Try with Magic Mirror</button>
            </div>
            <p className="mt-4 text-[11px] text-diamond-200/45">Product fit, availability, and delivery are confirmed by the store after the order request.</p>
          </div>
        </div>

        <section className="mt-16 max-w-3xl border-t border-diamond-100/10 pt-8">
          <h2 className="font-playfair text-2xl">Customer reviews</h2>
          {reviews.length ? <ul className="mt-5 space-y-4">{reviews.map((review) => <li key={review.id} className="rounded-xl border border-diamond-100/10 bg-noir-800/40 p-4"><p className="text-sm text-gold-200">{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)} · {review.customer_name}</p><p className="mt-2 text-sm text-diamond-200/75">{review.body}</p></li>)}</ul> : <p className="mt-3 text-sm text-diamond-200/55">No approved reviews yet.</p>}
          <form onSubmit={submitReview} className="mt-6 space-y-3 rounded-xl border border-diamond-100/10 bg-noir-800/40 p-4">
            <h3 className="text-xs uppercase tracking-widest text-diamond-200/65">Leave a review</h3>
            <input required maxLength="100" value={reviewName} onChange={(e) => setReviewName(e.target.value)} placeholder="Your name" className="w-full rounded-lg border border-diamond-100/10 bg-noir-900 px-3 py-2 text-sm" />
            <select value={reviewRating} onChange={(e) => setReviewRating(Number(e.target.value))} aria-label="Rating" className="rounded-lg border border-diamond-100/10 bg-noir-900 px-3 py-2 text-sm">{[5,4,3,2,1].map((rating) => <option key={rating} value={rating}>{rating} / 5</option>)}</select>
            <textarea required minLength="10" maxLength="4000" value={reviewBody} onChange={(e) => setReviewBody(e.target.value)} placeholder="Share your experience" rows="4" className="w-full rounded-lg border border-diamond-100/10 bg-noir-900 px-3 py-2 text-sm" />
            <button className="rounded-full border border-gold-300/40 px-5 py-2 text-xs uppercase tracking-widest text-gold-100">Submit review</button>
            {reviewMessage && <p role="status" className="text-xs text-diamond-200/70">{reviewMessage}</p>}
          </form>
        </section>
      </div>
      {mirrorOpen && <MagicMirror productName={product.name} productImage={image} onClose={() => setMirrorOpen(false)} />}
    </section>
  )
}
