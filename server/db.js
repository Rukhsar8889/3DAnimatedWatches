import { createHash, timingSafeEqual } from 'node:crypto'

const getConfig = () => {
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) {
    const error = new Error('Commerce database is not configured')
    error.statusCode = 503
    throw error
  }
  return { url: url.replace(/\/+$/, ''), key }
}

export function json(res, status, data) {
  res.status(status).setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(data))
}

export function allowMethods(req, res, methods) {
  if (methods.includes(req.method)) return true
  res.setHeader('Allow', methods.join(', '))
  json(res, 405, { error: 'Method not allowed' })
  return false
}

export function requireAdmin(req, res) {
  const expected = process.env.ADMIN_API_TOKEN
  if (!expected) {
    json(res, 503, { error: 'Admin access is not configured' })
    return false
  }
  const supplied = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '')
  const a = Buffer.from(supplied)
  const b = Buffer.from(expected)
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    json(res, 401, { error: 'Unauthorized' })
    return false
  }
  return true
}

export const hashToken = (token) => createHash('sha256').update(token).digest('hex')

export async function dbRequest(path, { method = 'GET', body, prefer } = {}) {
  const { url, key } = getConfig()
  const response = await fetch(`${url}/rest/v1/${path}`, {
    method,
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      ...(prefer ? { Prefer: prefer } : {}),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  })
  const text = await response.text()
  let data = null
  try { data = text ? JSON.parse(text) : null } catch { data = text }
  if (!response.ok) {
    const error = new Error('Database request failed')
    error.statusCode = response.status >= 500 ? 502 : response.status
    error.details = data
    throw error
  }
  return data
}

export function handleError(res, error) {
  const status = Number(error?.statusCode) || 500
  json(res, status, { error: status >= 500 ? 'Commerce service unavailable' : error.message })
}
