import { allowMethods, dbRequest, handleError, json, requireAdmin } from '../server/db.js'

const statuses = new Set(['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'])

export default async function handler(req, res) {
  if (!allowMethods(req, res, ['PATCH'])) return
  if (!requireAdmin(req, res)) return
  try {
    const orderNumber = String(req.body?.order_number || '').trim().toUpperCase()
    const status = String(req.body?.status || '')
    const note = String(req.body?.note || '').trim().slice(0, 500)
    if (!orderNumber || !statuses.has(status)) return json(res, 400, { error: 'Order number and valid status are required.' })
    const [order] = await dbRequest('rpc/update_order_status', {
      method: 'POST',
      body: { p_order_number: orderNumber, p_status: status, p_note: note },
    })
    if (!order) return json(res, 404, { error: 'Order not found.' })
    return json(res, 200, { order })
  } catch (error) {
    return handleError(res, error)
  }
}
