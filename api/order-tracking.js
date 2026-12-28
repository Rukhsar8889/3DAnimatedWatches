import { dbRequest, handleError, hashToken, json, allowMethods } from '../server/db.js'

export default async function handler(req, res) {
  if (!allowMethods(req, res, ['POST'])) return
  try {
    const number = String(req.body?.order_number || '').trim().toUpperCase()
    const token = String(req.body?.tracking_token || '')
    if (!number || token.length < 32) return json(res, 400, { error: 'Order number and tracking token are required.' })
    const rows = await dbRequest(`orders?select=id,order_number,status,items,created_at,updated_at&order_number=eq.${encodeURIComponent(number)}&tracking_token_hash=eq.${hashToken(token)}&limit=1`)
    if (!rows?.length) return json(res, 404, { error: 'Order not found. Check the number and tracking link.' })
    const [events,] = await Promise.all([
      dbRequest(`order_status_events?select=status,note,created_at&order_id=eq.${rows[0].id}&order=created_at.asc`),
    ])
    return json(res, 200, { order: rows[0], events: events || [] })
  } catch (error) {
    return handleError(res, error)
  }
}
