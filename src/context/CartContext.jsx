import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

/**
 * Global cart store.
 *
 * A single source of truth shared by:
 *   - the header cart icon (live count bubble)
 *   - the ProductDetail "Add to Cart" button
 *   - the CartPage line items
 *   - the CheckoutPage order recap
 *
 * State persists to localStorage so refreshes don't wipe the bag, but
 * falls back to in-memory state for SSR / private browsing.
 */

const CartContext = createContext(null)
const STORAGE_KEY = 'rwers.cart.v1'

/* Hydrate from localStorage on first render — wrapped in try/catch because
 * localStorage may be unavailable in some sandboxes / SSR contexts. */
function loadInitial() {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter((row) => row && typeof row.id === 'string' && row.id && typeof row.name === 'string')
      .map((row) => {
        const price = Number(row.price)
        const quantity = Number(row.qty)
        if (!Number.isFinite(price) || price < 0) return null
        return {
          ...row,
          price,
          qty: Math.max(1, Math.min(99, Number.isFinite(quantity) ? Math.trunc(quantity) : 1)),
        }
      })
      .filter(Boolean)
  } catch {
    return []
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(loadInitial)
  const [promoCode, setPromoCode] = useState('')

  // Persist on every change.
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch { /* quota / private mode — silently ignore */ }
  }, [items])

  /** Add an item — or increment quantity if the same line already exists. */
  const add = useCallback((line) => {
    if (!line || typeof line.id !== 'string' || !line.id || typeof line.name !== 'string') return
    const price = Number(line.price)
    if (!Number.isFinite(price) || price < 0) return
    const requestedQty = Number(line.qty)
    const safeQty = Math.max(1, Math.min(99, Number.isFinite(requestedQty) ? Math.trunc(requestedQty) : 1))
    setItems((rows) => {
      const idx = rows.findIndex((r) => r.id === line.id)
      if (idx === -1) return [...rows, { ...line, price, qty: safeQty }]
      const next = [...rows]
      next[idx] = { ...next[idx], qty: Math.min(99, next[idx].qty + safeQty) }
      return next
    })
  }, [])

  /** Set an exact quantity for a line (clamped to 1..99). */
  const setQty = useCallback((id, qty) => {
    const value = Number(qty)
    const safeQty = Math.max(1, Math.min(99, Number.isFinite(value) ? Math.trunc(value) : 1))
    setItems((rows) => rows.map((r) => (r.id === id ? { ...r, qty: safeQty } : r)))
  }, [])

  /** Increment by delta (e.g. +1 / -1) — floored at 1. */
  const bumpQty = useCallback((id, delta) => {
    const amount = Number(delta)
    if (!Number.isFinite(amount)) return
    setItems((rows) =>
      rows.map((r) =>
        r.id === id ? { ...r, qty: Math.max(1, Math.min(99, r.qty + Math.trunc(amount))) } : r,
      ),
    )
  }, [])

  /** Remove a line entirely. */
  const remove = useCallback((id) => {
    setItems((rows) => rows.filter((r) => r.id !== id))
  }, [])

  /** Empty the cart and remove any applied promo code. */
  const clear = useCallback(() => {
    setItems([])
    setPromoCode('')
  }, [])

  const applyPromoCode = useCallback((code) => {
    const normalized = String(code ?? '').trim().toUpperCase()
    const valid = normalized === 'WELCOME10'
    setPromoCode(valid ? normalized : '')
    return valid
  }, [])

  /* Derived */
  const count    = useMemo(() => items.reduce((s, i) => s + i.qty, 0), [items])
  const subtotal = useMemo(() => items.reduce((s, i) => s + i.price * i.qty, 0), [items])
  const discount = useMemo(() => (promoCode ? subtotal * 0.1 : 0), [promoCode, subtotal])

  const value = useMemo(
    () => ({ items, count, subtotal, discount, promoCode, applyPromoCode, add, setQty, bumpQty, remove, clear }),
    [items, count, subtotal, discount, promoCode, applyPromoCode, add, setQty, bumpQty, remove, clear],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used inside <CartProvider>')
  return ctx
}