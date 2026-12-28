import { allowMethods, dbRequest, handleError, json, requireAdmin } from '../server/db.js'

export default async function handler(req, res) {
  if (!allowMethods(req, res, ['GET', 'PUT'])) return
  if (!requireAdmin(req, res)) return
  try {
    if (req.method === 'GET') {
      const [settings] = await dbRequest('site_settings?select=*&id=eq.main&limit=1')
      return json(res, 200, { settings: settings || null })
    }
    const input = req.body || {}
    const settings = {
      id: 'main',
      seo_title: String(input.seo_title || '').trim().slice(0, 70),
      seo_description: String(input.seo_description || '').trim().slice(0, 160),
      canonical_url: String(input.canonical_url || '').trim().slice(0, 500),
      updated_at: new Date().toISOString(),
    }
    const [saved] = await dbRequest('site_settings?on_conflict=id', {
      method: 'POST',
      body: settings,
      prefer: 'resolution=merge-duplicates,return=representation',
    })
    return json(res, 200, { settings: saved })
  } catch (error) {
    return handleError(res, error)
  }
}
