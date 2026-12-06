import { requireOrigin, requireSession } from '../server/api/_lib/newsletter-auth.js'
import { createGalleryStore, galleryPhoto, GalleryError } from '../server/api/_lib/gallery-store.js'

export function createGalleryHandler({
  store = createGalleryStore(),
  authenticate = requireSession,
  checkOrigin = requireOrigin,
} = {}) {
  return async function handler(req, res) {
    const { endpoint, id, draft } = req.query ?? {}
    const { method } = req
    res.setHeader('Cache-Control', 'private, no-store')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    if (!['admin', 'public', 'image'].includes(endpoint)) return res.status(404).end()
    if (!(method === 'GET' || (endpoint === 'admin' && ['POST', 'PATCH'].includes(method)))) {
      res.setHeader('Allow', endpoint === 'admin' ? 'GET, POST, PATCH' : 'GET')
      return res.status(405).end()
    }

    try {
      const admin = endpoint === 'admin' || (endpoint === 'image' && draft === '1')
      let user
      if (admin) {
        user = await authenticate(req, res)
        if (!user) return
        if (!user.approver) return res.status(403).json({ error: 'Gallery management requires administrator access.' })
        if (method !== 'GET' && !checkOrigin(req, res)) return
      }
      if (method === 'POST') return res.status(201).json({ photo: galleryPhoto(await store.addDraft(req.body ?? {}, user.username), true) })
      if (method === 'PATCH') {
        const photo = await store.setPublished(req.body?.id, req.body?.publish)
        return res.status(200).json({ photo: galleryPhoto(photo, true) })
      }

      if (endpoint !== 'image') {
        const photos = await store.list(admin)
        return res.status(200).json({ photos: photos.map(photo => galleryPhoto(photo, admin)) })
      }
      const photo = await store.getImage(id, admin)
      if (!photo) return res.status(404).end()
      res.setHeader('Content-Type', photo.contentType)
      return res.end(photo.bytes)
    } catch (error) {
      if (error instanceof GalleryError) return res.status(error.status).json({ error: error.message })
      console.error('Gallery request failed', error.message)
      if (!res.headersSent) return res.status(503).json({ error: 'Gallery storage is temporarily unavailable.' })
    }
  }
}

export default createGalleryHandler()
