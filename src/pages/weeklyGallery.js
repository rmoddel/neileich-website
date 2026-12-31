import { prepareGalleryImage } from '../utils/galleryImage.js'

export async function galleryRequest(options) {
  const response = await fetch('/api/photos/admin', {
    credentials: 'same-origin',
    ...options,
    headers: { 'Content-Type': 'application/json' },
  })
  const body = await response.json().catch(() => ({}))
  if (!response.ok) throw Object.assign(new Error(body.error || 'The photo request failed.'), { status: response.status })
  return body
}

export async function uploadDraft(file, caption, alt = '') {
  const image = await prepareGalleryImage(file)
  const { photo } = await galleryRequest({
    method: 'POST', body: JSON.stringify({ ...image, caption, alt }),
  })
  return photo
}
