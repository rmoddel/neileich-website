import { createHash, randomUUID } from 'node:crypto'
import { BlobNotFoundError, BlobPreconditionFailedError, del, get, put } from '@vercel/blob'

const catalogPath = 'neileich-gallery/catalog.json'
const privateRead = { access: 'private', useCache: false }
const privateWrite = { access: 'private', addRandomSuffix: false }
const maxImageBytes = 2_500_000

export class GalleryError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

function photoBytes({ image, contentType }) {
  if (typeof image !== 'string' || image.length > Math.ceil(maxImageBytes / 3) * 4 ||
      !/^[A-Za-z\d+/]+={0,2}$/.test(image)) {
    throw new GalleryError(400, 'Choose a JPEG or WebP image smaller than 2.5 MB after processing.')
  }
  const bytes = Buffer.from(image, 'base64')
  const jpeg = contentType === 'image/jpeg' && bytes[0] === 0xff && bytes[1] === 0xd8 &&
    bytes[2] === 0xff && bytes.at(-2) === 0xff && bytes.at(-1) === 0xd9
  const webp = contentType === 'image/webp' && bytes.length >= 20 &&
    bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP' &&
    bytes.readUInt32LE(4) === bytes.length - 8 &&
    ['VP8 ', 'VP8L', 'VP8X'].includes(bytes.toString('ascii', 12, 16))
  if (bytes.length > maxImageBytes || (!jpeg && !webp)) {
    throw new GalleryError(400, 'Choose a valid JPEG or WebP image smaller than 2.5 MB after processing.')
  }
  return bytes
}

export function createGalleryStore({ read = get, write = put, remove = del } = {}) {
  async function readPrivate(path) {
    try {
      return await read(path, privateRead)
    } catch (error) {
      if (error instanceof BlobNotFoundError) return null
      throw error
    }
  }

  async function catalog() {
    const snapshot = await readPrivate(catalogPath)
    if (!snapshot) return { photos: [], etag: null }
    return {
      photos: await new Response(snapshot.stream).json(),
      etag: snapshot.blob.etag,
    }
  }

  async function saveCatalog(photos, etag) {
    try {
      await write(catalogPath, JSON.stringify(photos), {
        ...privateWrite,
        contentType: 'application/json',
        allowOverwrite: Boolean(etag),
        ...(etag ? { ifMatch: etag } : {}),
      })
    } catch (error) {
      if (error instanceof BlobPreconditionFailedError || (!etag && /already exists/i.test(error.message))) {
        throw new GalleryError(409, 'The gallery changed. Refresh the list and try again.')
      }
      throw error
    }
  }

  async function addDraft({ caption, alt, width, height, contentType, image }, username) {
    const title = typeof caption === 'string' ? caption.trim() : ''
    const description = typeof alt === 'string' ? alt.trim() : ''
    if (!title || title.length > 120 || description.length > 240) {
      throw new GalleryError(400, 'Enter a caption of up to 120 characters and a description of up to 240.')
    }
    if (![width, height].every(size => Number.isInteger(size) && size > 0 && size <= 1800)) {
      throw new GalleryError(400, 'The processed image dimensions are invalid.')
    }
    const bytes = photoBytes({ image, contentType })
    const hash = createHash('sha256').update(bytes).digest('hex')
    const { photos, etag } = await catalog()
    if (photos.some(photo => photo.hash === hash)) {
      throw new GalleryError(409, 'This image is already in Manage Photos.')
    }
    const id = randomUUID()
    const path = `neileich-gallery/images/${id}.${contentType === 'image/webp' ? 'webp' : 'jpg'}`
    const photo = { id, path, hash, contentType, title, alt: description, width, height,
      uploadedBy: username, createdAt: new Date().toISOString(), publishedAt: null }
    await write(path, bytes, { ...privateWrite, contentType })
    try {
      await saveCatalog([photo, ...photos], etag)
    } catch (error) {
      // A definite conflict means the row was never created. Preserve the file if a storage error makes commit status uncertain.
      if (error instanceof GalleryError && error.status === 409) {
        try { await remove(path) } catch (cleanupError) { console.error('Gallery draft cleanup failed', cleanupError.message) }
      }
      throw error
    }
    return photo
  }

  async function setPublished(id, publish) {
    if (typeof publish !== 'boolean') throw new GalleryError(400, 'Choose whether to publish the photo.')
    const { photos, etag } = await catalog()
    const current = photos.find(photo => photo.id === id)
    if (!current) throw new GalleryError(404, 'Photo not found.')
    if (Boolean(current.publishedAt) === publish) return current
    const updated = { ...current, publishedAt: publish ? new Date().toISOString() : null }
    await saveCatalog(photos.map(photo => photo.id === id ? updated : photo), etag)
    return updated
  }

  return { catalog, addDraft, setPublished, readPrivate }
}

export function galleryPhoto(photo, admin = false) {
  const { id, title, alt, width, height, publishedAt } = photo
  const image = { id, title, alt, width, height, src: `/api/photos/image?id=${id}${admin ? '&draft=1' : ''}` }
  return admin ? { ...image, published: Boolean(publishedAt) } : image
}
