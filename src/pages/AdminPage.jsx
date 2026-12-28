import { useEffect, useState } from 'react'
import { usePage } from '../context/PageContext'

const EMPTY_PRODUCT = {
  id: '', slug: '', name: '', description: '', category: 'watch',
  price: '', currency: 'EUR', image_url: '', gallery: '[]', features: '[]',
  stock: '', is_active: true, seo_title: '', seo_description: '',
}
const STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled']
const money = (value) => new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' }).format(Number(value || 0))

async function api(path, token, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`)
  return data
}

export default function AdminPage() {
  const { navigate } = usePage()
  const [token, setToken] = useState(() => {
    try { return sessionStorage.getItem('rwers.admin-token') || '' } catch { return '' }
  })
  const [activeTab, setActiveTab] = useState('orders')
  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [reviews, setReviews] = useState([])
  const [settings, setSettings] = useState({ seo_title: '', seo_description: '', canonical_url: '' })
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT)
  const [editingId, setEditingId] = useState('')
  const [statusDraft, setStatusDraft] = useState({})
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [printOrder, setPrintOrder] = useState(null)
  const [printKind, setPrintKind] = useState('invoice')

  const load = async (authToken = token) => {
    setBusy(true)
    setError('')
    try {
      const [productData, orderData, reviewData, settingsData] = await Promise.all([
        api('/api/products?admin=true', authToken),
        api('/api/orders', authToken),
        api('/api/reviews?admin=true', authToken),
        api('/api/admin-settings', authToken),
      ])
      setProducts(productData.products || [])
      setOrders(orderData.orders || [])
      setReviews(reviewData.reviews || [])
      setSettings(settingsData.settings || { seo_title: '', seo_description: '', canonical_url: '' })
    } catch (cause) {
      setError(cause.message)
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => {
    if (token) load(token)
  }, []) // Load once for an existing session token.

  const signIn = async (event) => {
    event.preventDefault()
    try { sessionStorage.setItem('rwers.admin-token', token) } catch {}
    await load(token)
  }

  const signOut = () => {
    try { sessionStorage.removeItem('rwers.admin-token') } catch {}
    setToken('')
    setProducts([])
    setOrders([])
    setReviews([])
    setMessage('')
    setError('')
  }

  const saveProduct = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const product = {
        ...productForm,
        id: productForm.id || productForm.slug,
        price: Number(productForm.price),
        stock: productForm.stock === '' ? null : Number(productForm.stock),
        gallery: JSON.parse(productForm.gallery || '[]'),
        features: JSON.parse(productForm.features || '[]'),
      }
      await api('/api/products', token, {
        method: editingId ? 'PATCH' : 'POST',
        body: JSON.stringify({ ...product, ...(editingId ? { id: editingId } : {}) }),
      })
      setProductForm(EMPTY_PRODUCT)
      setEditingId('')
      setMessage(editingId ? 'Product updated.' : 'Product added.')
      await load(token)
    } catch (cause) {
      setError(cause.message)
    } finally {
      setBusy(false)
    }
  }

  const startEdit = (product) => {
    setEditingId(product.id)
    setProductForm({
      ...EMPTY_PRODUCT,
      ...product,
      gallery: JSON.stringify(product.gallery || [], null, 2),
      features: JSON.stringify(product.features || [], null, 2),
      stock: product.stock ?? '',
    })
    setActiveTab('products')
  }

  const archiveProduct = async (id) => {
    if (!window.confirm('Hide this product from the store?')) return
    try {
      await api('/api/products', token, { method: 'DELETE', body: JSON.stringify({ id }) })
      setMessage('Product hidden from the store.')
      await load(token)
    } catch (cause) { setError(cause.message) }
  }

  const updateStatus = async (orderNumber) => {
    const status = statusDraft[orderNumber]
    if (!status) return
    try {
      await api('/api/admin-order-status', token, {
        method: 'PATCH',
        body: JSON.stringify({ order_number: orderNumber, status, note: 'Updated by store admin' }),
      })
      setMessage(`${orderNumber} updated to ${status}.`)
      await load(token)
    } catch (cause) { setError(cause.message) }
  }

  const moderateReview = async (review, status) => {
    try {
      await api('/api/reviews', token, {
        method: 'PATCH',
        body: JSON.stringify({ id: review.id, status }),
      })
      setMessage(`Review ${status}.`)
      await load(token)
    } catch (cause) { setError(cause.message) }
  }

  const saveSettings = async (event) => {
    event.preventDefault()
    try {
      const data = await api('/api/admin-settings', token, { method: 'PUT', body: JSON.stringify(settings) })
      setSettings(data.settings || settings)
      setMessage('SEO settings saved.')
    } catch (cause) { setError(cause.message) }
  }

  if (!token) {
    return (
      <section className="mx-auto min-h-[70vh] max-w-xl px-6 pt-36 pb-24 text-diamond-100">
        <p className="text-[11px] uppercase tracking-[0.4em] text-gold-200/70">Store operations</p>
        <h1 className="mt-4 font-playfair text-4xl">Admin dashboard</h1>
        <p className="mt-4 text-sm text-diamond-200/70">Admin API access must be configured on the server before this dashboard can connect.</p>
        <form onSubmit={signIn} className="mt-8 space-y-4 rounded-2xl border border-diamond-100/10 bg-noir-800/50 p-6">
          <label className="block text-xs uppercase tracking-widest text-diamond-200/65">
            Admin access token
            <input type="password" autoComplete="current-password" value={token} onChange={(e) => setToken(e.target.value)} className="mt-2 w-full rounded-lg border border-diamond-100/10 bg-noir-900 px-4 py-3 text-sm normal-case tracking-normal" />
          </label>
          <button disabled={!token || busy} className="rounded-full bg-gold-shine px-6 py-3 text-xs uppercase tracking-widest text-noir-900 disabled:opacity-50">Connect dashboard</button>
          {error && <p role="alert" className="text-sm text-rose-300">{error}</p>}
        </form>
        <button onClick={() => navigate('/')} className="mt-6 text-xs uppercase tracking-widest text-diamond-200/65 hover:text-gold-200">← Back to store</button>
      </section>
    )
  }

  return (
    <section className="mx-auto max-w-[1440px] px-6 pt-28 pb-24 text-diamond-100 lg:px-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="text-[11px] uppercase tracking-[0.4em] text-gold-200/70">Store operations</p><h1 className="mt-3 font-playfair text-4xl">Admin dashboard</h1></div>
        <div className="flex gap-2">
          <button onClick={() => load()} disabled={busy} className="rounded-full border border-diamond-100/10 px-4 py-2 text-xs uppercase tracking-widest disabled:opacity-50">{busy ? 'Loading…' : 'Refresh'}</button>
          <button onClick={signOut} className="rounded-full border border-rose-400/30 px-4 py-2 text-xs uppercase tracking-widest text-rose-200">Sign out</button>
        </div>
      </div>
      <div className="mt-8 flex flex-wrap gap-2">
        {['orders', 'products', 'reviews', 'seo'].map((tab) => (
          <button key={tab} onClick={() => setActiveTab(tab)} aria-pressed={activeTab === tab} className={`rounded-full px-4 py-2 text-xs uppercase tracking-widest ${activeTab === tab ? 'bg-gold-shine text-noir-900' : 'border border-diamond-100/10 text-diamond-200/70'}`}>{tab}</button>
        ))}
      </div>
      {error && <p role="alert" className="mt-5 rounded-xl border border-rose-400/20 bg-rose-500/10 p-4 text-sm text-rose-200">{error}</p>}
      {message && <p role="status" className="mt-5 rounded-xl border border-emerald-400/20 bg-emerald-500/10 p-4 text-sm text-emerald-200">{message}</p>}

      {activeTab === 'orders' && (
        <div className="mt-6 space-y-4">
          {orders.length === 0 ? <Empty label="No orders yet." /> : orders.map((order) => (
            <article key={order.id} className="rounded-2xl border border-diamond-100/10 bg-noir-800/40 p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div><p className="font-mono text-sm text-gold-200">{order.order_number}</p><h2 className="mt-1 font-playfair text-xl">{order.customer_name}</h2><p className="text-sm text-diamond-200/65">{order.email} · {new Date(order.created_at).toLocaleString()}</p></div>
                <strong className="font-playfair text-xl">{money(order.total)}</strong>
              </div>
              <p className="mt-3 text-sm text-diamond-200/75">{(order.items || []).map((item) => `${item.name} × ${item.quantity}`).join(' · ')}</p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-gold-300/20 px-3 py-1 text-xs uppercase tracking-widest">{order.status}</span>
                <select aria-label={`Status for ${order.order_number}`} value={statusDraft[order.order_number] || order.status} onChange={(e) => setStatusDraft({ ...statusDraft, [order.order_number]: e.target.value })} className="rounded-lg border border-diamond-100/10 bg-noir-900 px-3 py-2 text-xs">{STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}</select>
                <button onClick={() => updateStatus(order.order_number)} className="rounded-lg bg-gold-shine px-3 py-2 text-xs text-noir-900">Save status</button>
                <button onClick={() => { setPrintOrder(order); setPrintKind('invoice') }} className="rounded-lg border border-diamond-100/10 px-3 py-2 text-xs">Invoice</button>
                <button onClick={() => { setPrintOrder(order); setPrintKind('packing') }} className="rounded-lg border border-diamond-100/10 px-3 py-2 text-xs">Packing slip</button>
              </div>
            </article>
          ))}
        </div>
      )}

      {activeTab === 'products' && (
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <form onSubmit={saveProduct} className="space-y-3 rounded-2xl border border-diamond-100/10 bg-noir-800/40 p-5">
            <div className="flex items-center justify-between"><h2 className="font-playfair text-xl">{editingId ? 'Edit product' : 'Add product'}</h2>{editingId && <button type="button" onClick={() => { setEditingId(''); setProductForm(EMPTY_PRODUCT) }} className="text-xs text-gold-200">Cancel edit</button>}</div>
            {[
              ['id', 'Product ID'], ['slug', 'URL slug'], ['name', 'Product name'], ['category', 'Category'],
              ['price', 'Price (EUR)'], ['currency', 'Currency'], ['image_url', 'Main image URL'], ['stock', 'Stock (blank = untracked)'],
              ['seo_title', 'SEO title'], ['seo_description', 'SEO description'],
            ].map(([key, label]) => <label key={key} className="block text-[10px] uppercase tracking-widest text-diamond-200/60">{label}<input required={['slug','name','category','price'].includes(key)} value={productForm[key] ?? ''} onChange={(e) => setProductForm({ ...productForm, [key]: e.target.value })} className="mt-1 w-full rounded-lg border border-diamond-100/10 bg-noir-900 px-3 py-2 text-sm normal-case tracking-normal" /></label>)}
            <label className="block text-[10px] uppercase tracking-widest text-diamond-200/60">Description<textarea value={productForm.description} onChange={(e) => setProductForm({ ...productForm, description: e.target.value })} rows="3" className="mt-1 w-full rounded-lg border border-diamond-100/10 bg-noir-900 px-3 py-2 text-sm normal-case tracking-normal" /></label>
            <label className="block text-[10px] uppercase tracking-widest text-diamond-200/60">Gallery image URLs (JSON)<textarea value={productForm.gallery} onChange={(e) => setProductForm({ ...productForm, gallery: e.target.value })} rows="3" className="mt-1 w-full rounded-lg border border-diamond-100/10 bg-noir-900 px-3 py-2 text-sm normal-case tracking-normal" /></label>
            <label className="block text-[10px] uppercase tracking-widest text-diamond-200/60">Custom features (JSON)<textarea value={productForm.features} onChange={(e) => setProductForm({ ...productForm, features: e.target.value })} rows="4" className="mt-1 w-full rounded-lg border border-diamond-100/10 bg-noir-900 px-3 py-2 text-sm normal-case tracking-normal" /></label>
            <button disabled={busy} className="rounded-full bg-gold-shine px-5 py-2.5 text-xs uppercase tracking-widest text-noir-900 disabled:opacity-50">{editingId ? 'Save product' : 'Create product'}</button>
          </form>
          <div className="space-y-3">{products.map((product) => <div key={product.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-diamond-100/10 bg-noir-800/40 p-4"><div className="min-w-0"><p className="font-playfair text-lg">{product.name}</p><p className="text-xs text-diamond-200/55">{product.slug} · {money(product.price)} · {product.is_active ? 'Active' : 'Hidden'}</p></div><div className="flex gap-2"><button onClick={() => startEdit(product)} className="rounded-lg border border-diamond-100/10 px-3 py-2 text-xs">Edit</button><button onClick={() => archiveProduct(product.id)} className="rounded-lg border border-rose-400/20 px-3 py-2 text-xs text-rose-200">Hide</button></div></div>)}</div>
        </div>
      )}

      {activeTab === 'reviews' && (
        <div className="mt-6 space-y-3">{reviews.length === 0 ? <Empty label="No reviews to moderate." /> : reviews.map((review) => <article key={review.id} className="rounded-xl border border-diamond-100/10 bg-noir-800/40 p-4"><div className="flex flex-wrap justify-between gap-2"><p className="font-playfair">{review.customer_name} · {review.rating}/5</p><span className="text-xs uppercase tracking-widest text-gold-200">{review.status}</span></div><p className="mt-2 text-sm text-diamond-200/75">{review.body}</p><div className="mt-3 flex gap-2"><button onClick={() => moderateReview(review, 'approved')} className="rounded-lg border border-emerald-400/30 px-3 py-2 text-xs text-emerald-200">Approve</button><button onClick={() => moderateReview(review, 'rejected')} className="rounded-lg border border-rose-400/30 px-3 py-2 text-xs text-rose-200">Reject</button></div></article>)}</div>
      )}

      {activeTab === 'seo' && (
        <form onSubmit={saveSettings} className="mt-6 max-w-3xl space-y-4 rounded-2xl border border-diamond-100/10 bg-noir-800/40 p-5">
          <h2 className="font-playfair text-xl">Store SEO settings</h2>
          {[
            ['seo_title', 'Default SEO title', 70], ['seo_description', 'Default meta description', 160], ['canonical_url', 'Canonical base URL', 500],
          ].map(([key, label, maxLength]) => <label key={key} className="block text-[10px] uppercase tracking-widest text-diamond-200/60">{label}{key === 'seo_description' ? <textarea maxLength={maxLength} value={settings[key] || ''} onChange={(e) => setSettings({ ...settings, [key]: e.target.value })} rows="3" className="mt-1 w-full rounded-lg border border-diamond-100/10 bg-noir-900 px-3 py-2 text-sm normal-case tracking-normal" /> : <input maxLength={maxLength} value={settings[key] || ''} onChange={(e) => setSettings({ ...settings, [key]: e.target.value })} className="mt-1 w-full rounded-lg border border-diamond-100/10 bg-noir-900 px-3 py-2 text-sm normal-case tracking-normal" />}</label>)}
          <button className="rounded-full bg-gold-shine px-5 py-2.5 text-xs uppercase tracking-widest text-noir-900">Save SEO settings</button>
        </form>
      )}

      {printOrder && <PrintableOrder order={printOrder} kind={printKind} onClose={() => setPrintOrder(null)} />}
    </section>
  )
}

function Empty({ label }) {
  return <div className="rounded-2xl border border-diamond-100/10 bg-noir-800/40 p-8 text-center text-sm text-diamond-200/60">{label}</div>
}

function PrintableOrder({ order, kind, onClose }) {
  return (
    <div className="fixed inset-0 z-[100] overflow-auto bg-white p-6 text-black md:p-12">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8 flex justify-between print:hidden"><p className="font-semibold">Print / Save as PDF</p><div className="flex gap-2"><button onClick={() => window.print()} className="rounded bg-black px-4 py-2 text-white">Print or save PDF</button><button onClick={onClose} className="rounded border border-black px-4 py-2">Close</button></div></div>
        <h1 className="text-3xl font-bold">{kind === 'invoice' ? 'RWERS Invoice' : 'Packing Slip'}</h1>
        <p className="mt-2">Order {order.order_number} · {new Date(order.created_at).toLocaleDateString()}</p>
        <div className="mt-8 grid grid-cols-2 gap-8 text-sm"><div><h2 className="font-bold">Ship to</h2><p>{order.customer_name}<br />{order.address?.line1}<br />{order.address?.line2}<br />{order.address?.postal} {order.address?.city}<br />{order.address?.country}</p></div>{kind === 'invoice' && <div><h2 className="font-bold">Payment</h2><p>Cash on delivery<br />Status: {order.status}</p></div>}</div>
        <table className="mt-8 w-full border-collapse text-left text-sm"><thead><tr className="border-b border-black"><th className="py-2">Item</th><th>Qty</th>{kind === 'invoice' && <th>Unit price</th>}{kind === 'invoice' && <th>Total</th>}</tr></thead><tbody>{(order.items || []).map((item) => <tr key={item.product_id} className="border-b border-gray-300"><td className="py-3">{item.name}</td><td>{item.quantity}</td>{kind === 'invoice' && <td>{money(item.unit_price)}</td>}{kind === 'invoice' && <td>{money(item.line_total)}</td>}</tr>)}</tbody></table>
        {kind === 'invoice' && <div className="ml-auto mt-6 max-w-xs space-y-1 text-right text-sm"><p>Subtotal: {money(order.subtotal)}</p>{Number(order.discount) > 0 && <p>Discount: − {money(order.discount)}</p>}<p>Shipping: {money(order.shipping)}</p><p className="border-t border-black pt-2 text-lg font-bold">Total: {money(order.total)}</p></div>}
      </div>
      <style>{`@media print { body * { visibility: hidden !important; } .fixed.inset-0, .fixed.inset-0 * { visibility: visible !important; } .fixed.inset-0 { position: absolute; inset: 0; overflow: visible; padding: 0; } }`}</style>
    </div>
  )
}
