import { randomBytes, randomUUID } from 'node:crypto'
import { allowMethods, dbRequest, handleError, hashToken, json, requireAdmin } from '../server/db.js'

const safeEmail = (value) => typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())

export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      if (!requireAdmin(req, res)) return
      const rows = await dbRequest('orders?select=id,order_number,customer_name,email,address,items,subtotal,discount,shipping,total,payment_method,status,created_at,updated_at&order=created_at.desc&limit=200')
      return json(res, 200, { orders: rows || [] })
    }
    if (!allowMethods(req, res, ['GET', 'POST'])) return
    const { customer, address, items, shipping_method: shippingMethod, promo_code: promoCode } = req.body || {}
    if (!customer || !safeEmail(customer.email) || !customer.name?.trim()) return json(res, 400, { error: 'Valid customer name and email are required.' })
    if (!address || !address.line1?.trim() || !address.city?.trim() || !address.postal?.trim() || !address.country?.trim()) return json(res, 400, { error: 'A complete shipping address is required.' })
    if (!Array.isArray(items) || !items.length || items.length > 40) return json(res, 400, { error: 'Add at least one product to the order.' })
    if (shippingMethod && !['standard', 'express', 'courier'].includes(shippingMethod)) return json(res, 400, { error: 'Choose a valid shipping method.' })
    const trackingToken = randomBytes(32).toString('base64url')
    const [order] = await dbRequest('rpc/create_store_order', {
      method: 'POST',
      body: {
        p_customer_name: customer.name.trim(),
        p_email: customer.email.trim().toLowerCase(),
        p_address: address,
        p_items: items.map((item) => ({ product_id: String(item.product_id || ''), quantity: Number(item.quantity) })),
        p_shipping_method: shippingMethod || 'standard',
        p_promo_code: String(promoCode || '').trim().toUpperCase(),
        p_tracking_token_hash: hashToken(trackingToken),
        p_request_id: randomUUID(),
      },
    })
    return json(res, 201, { order, tracking_token: trackingToken })
  } catch (error) {
    return handleError(res, error)
  }
}
