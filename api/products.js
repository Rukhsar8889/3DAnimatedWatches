import { allowMethods, dbRequest, handleError, json, requireAdmin } from '../server/db.js'

const fields = 'id,slug,name,description,category,price,currency,image_url,gallery,features,stock,is_active,seo_title,seo_description,created_at,updated_at'

function validateProduct(input, partial = false) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return 'A product object is required.'
  for (const field of ['slug', 'name', 'category']) {
    if (!partial || input[field] !== undefined) {
      if (typeof input[field] !== 'string' || !input[field].trim()) return field + ' is required.'
    }
  }
  if (input.price !== undefined && (!Number.isFinite(Number(input.price)) || Number(input.price) < 0)) return 'Price must be a non-negative number.'
  if (input.stock !== undefined && (!Number.isInteger(Number(input.stock)) || Number(input.stock) < 0)) return 'Stock must be a non-negative whole number.'
  if (input.features !== undefined && !Array.isArray(input.features)) return 'Features must be a list.'
  if (input.gallery !== undefined && !Array.isArray(input.gallery)) return 'Gallery must be a list of image URLs.'
  return null
}

export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      const adminView = req.query?.admin === 'true'
      if (adminView && !requireAdmin(req, res)) return
      const rows = await dbRequest(`products?select=${fields}${adminView ? '' : '&is_active=eq.true'}&order=created_at.desc`)
      return json(res, 200, { products: rows || [] })
    }
    if (!allowMethods(req, res, ['GET', 'POST', 'PATCH', 'DELETE'])) return
    if (!requireAdmin(req, res)) return

    if (req.method === 'POST') {
      const problem = validateProduct(req.body)
      if (problem) return json(res, 400, { error: problem })
      const [created] = await dbRequest('products', {
        method: 'POST',
        body: { ...req.body, id: req.body.id || req.body.slug, is_active: req.body.is_active ?? true },
        prefer: 'return=representation',
      })
      return json(res, 201, { product: created })
    }

    const id = String(req.body?.id || req.query?.id || '')
    if (!id) return json(res, 400, { error: 'Product id is required.' })
    if (req.method === 'DELETE') {
      await dbRequest(`products?id=eq.${encodeURIComponent(id)}`, { method: 'PATCH', body: { is_active: false, updated_at: new Date().toISOString() }, prefer: 'return=minimal' })
      return json(res, 200, { ok: true })
    }

    const patch = { ...req.body }
    delete patch.id
    const problem = validateProduct(patch, true)
    if (problem) return json(res, 400, { error: problem })
    const [product] = await dbRequest(`products?id=eq.${encodeURIComponent(id)}`, { method: 'PATCH', body: { ...patch, updated_at: new Date().toISOString() }, prefer: 'return=representation' })
    if (!product) return json(res, 404, { error: 'Product not found.' })
    return json(res, 200, { product })
  } catch (error) {
    return handleError(res, error)
  }
}
