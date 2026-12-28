import { allowMethods, dbRequest, handleError, json, requireAdmin } from '../server/db.js'

export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      const adminView = req.query?.admin === 'true'
      if (adminView && !requireAdmin(req, res)) return
      const rows = await dbRequest(`reviews?select=id,product_id,customer_name,rating,body,status,created_at${adminView ? '' : '&status=eq.approved'}&order=created_at.desc&limit=100`)
      return json(res, 200, { reviews: rows || [] })
    }
    if (!allowMethods(req, res, ['GET', 'POST', 'PATCH'])) return
    if (req.method === 'POST') {
      const { product_id: productId, customer_name: name, rating, body } = req.body || {}
      if (!productId || typeof name !== 'string' || !name.trim() || !Number.isInteger(Number(rating)) || Number(rating) < 1 || Number(rating) > 5 || typeof body !== 'string' || body.trim().length < 10 || body.length > 4000) {
        return json(res, 400, { error: 'Provide a product, name, a 1–5 rating, and a review of at least 10 characters.' })
      }
      const [review] = await dbRequest('reviews', {
        method: 'POST',
        body: { product_id: productId, customer_name: name.trim(), rating: Number(rating), body: body.trim(), status: 'pending' },
        prefer: 'return=representation',
      })
      return json(res, 201, { review: { id: review.id, status: review.status } })
    }
    if (!requireAdmin(req, res)) return
    const id = String(req.body?.id || '')
    const status = String(req.body?.status || '')
    if (!id || !['approved', 'rejected'].includes(status)) return json(res, 400, { error: 'Review id and valid moderation status are required.' })
    const [review] = await dbRequest(`reviews?id=eq.${encodeURIComponent(id)}`, { method: 'PATCH', body: { status }, prefer: 'return=representation' })
    if (!review) return json(res, 404, { error: 'Review not found.' })
    return json(res, 200, { review })
  } catch (error) {
    return handleError(res, error)
  }
}
