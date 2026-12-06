import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { createGalleryHandler } from '../../api/gallery.js'
import { createGalleryStore } from '../../server/api/_lib/gallery-store.js'

test('gallery drafts require administrator access and only published photos are public', async (t) => {
  const rows = new Map()
  let initialized = false
  const store = createGalleryStore({
    initialize: async () => { initialized = true },
    query: async (strings, ...params) => {
      if (!initialized) throw Object.assign(new Error('Table missing'), { code: '42P01' })
      const statement = strings.join('?').trim()
      if (statement.startsWith('insert')) {
        const [id, title, alt, width, height, contentType, image, hash] = params
        if ([...rows.values()].some(row => row.hash === hash)) {
          throw Object.assign(new Error('Duplicate'), { code: '23505' })
        }
        const row = { id, title, alt, width, height, contentType, image, hash, publishedAt: null }
        rows.set(id, row)
        return [row]
      }
      if (statement.startsWith('update')) {
        const [publish, id] = params
        const row = rows.get(id)
        if (!row) return []
        row.publishedAt = publish ? row.publishedAt || new Date().toISOString() : null
        return [row]
      }
      if (statement.startsWith('select content_type')) {
        const [id, admin] = params
        const row = rows.get(id)
        return row && (admin || row.publishedAt) ? [row] : []
      }
      const [admin] = params
      return [...rows.values()].filter(row => admin || row.publishedAt)
    },
  })
  const handler = createGalleryHandler({
    store,
    authenticate: async (req, res) => {
      if (req.headers['test-admin'] === 'yes') return { username: 'fixture', approver: true }
      if (req.headers['test-admin'] === 'viewer') return { username: 'fixture', approver: false }
      res.status(401).end()
      return null
    },
    checkOrigin: (req, res) => {
      if (req.headers.origin === 'https://www.neileich.org') return true
      res.status(403).end()
      return false
    },
  })
  const server = createServer(async (req, res) => {
    res.status = code => { res.statusCode = code; return res }
    res.json = value => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(value)); return res }
    req.query = Object.fromEntries(new URL(req.url, 'http://localhost').searchParams)
    const chunks = []
    for await (const chunk of req) chunks.push(chunk)
    if (chunks.length) req.body = JSON.parse(Buffer.concat(chunks))
    await handler(req, res)
  })
  t.after(() => server.close())
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  function request(query, { method = 'GET', admin = '', origin = '', body } = {}) {
    return fetch(`http://127.0.0.1:${server.address().port}/?${query}`, {
      method, headers: { 'test-admin': admin, origin, 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    })
  }
  const admin = { admin: 'yes', origin: 'https://www.neileich.org' }
  assert.equal((await request('endpoint=admin')).status, 401)
  assert.equal((await request('endpoint=admin', { admin: 'viewer' })).status, 403)
  assert.equal((await request('endpoint=admin', { method: 'POST', admin: 'yes', origin: 'https://example.org' })).status, 403)

  const bytes = await readFile(new URL('../../public/programs/chavrusa.jpg', import.meta.url))
  const upload = { image: bytes.toString('base64'), contentType: 'image/jpeg', width: 483, height: 370, caption: 'A test photo' }
  const invalid = await request('endpoint=admin', { ...admin, method: 'POST', body: { ...upload, image: 'PHN2Zy8+' } })
  assert.equal(invalid.status, 400)
  const created = await request('endpoint=admin', { ...admin, method: 'POST', body: upload })
  assert.equal(created.status, 201)
  const { photo } = await created.json()
  assert.equal(photo.published, false)
  assert.equal((await request('endpoint=admin', { ...admin, method: 'POST', body: upload })).status, 409)

  const image = `endpoint=image&id=${photo.id}`
  assert.deepEqual(await (await request('endpoint=public')).json(), { photos: [] })
  assert.equal((await request(image)).status, 404)
  assert.equal((await request(image + '&draft=1')).status, 401)
  const preview = await request(image + '&draft=1', admin)
  assert.equal(preview.headers.get('Cache-Control'), 'private, no-store')
  assert.deepEqual(Buffer.from(await preview.arrayBuffer()), bytes)

  const change = publish => request('endpoint=admin', { ...admin, method: 'PATCH', body: { id: photo.id, publish } })
  assert.equal((await change(true)).status, 200)
  const publicList = await (await request('endpoint=public')).json()
  assert.equal(publicList.photos[0].title, upload.caption)
  assert.equal(publicList.photos[0].src.includes('draft'), false)
  assert.equal(Object.hasOwn(publicList.photos[0], 'path'), false)
  const published = await request(image)
  assert.equal(published.headers.get('Content-Type'), 'image/jpeg')
  assert.deepEqual(Buffer.from(await published.arrayBuffer()), bytes)

  assert.equal((await change(false)).status, 200)
  assert.equal((await request(image)).status, 404)
  assert.deepEqual(await (await request('endpoint=public')).json(), { photos: [] })
})
