import { createHash, randomUUID } from 'node:crypto'
import { neon } from '@neondatabase/serverless'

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

const photoId = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i

async function initializeGallery(sql) {
  await sql.transaction([
    sql`select pg_advisory_xact_lock(825241719)`,
    sql`create table if not exists neileich_gallery_photos (
      id uuid primary key,
      title text not null,
      alt text not null,
      width integer not null,
      height integer not null,
      content_type text not null check (content_type in ('image/jpeg', 'image/webp')),
      bytes bytea not null,
      sha256 text not null unique,
      uploaded_by text not null,
      created_at timestamptz not null default now(),
      published_at timestamptz
    )`,
  ])
}

export function createGalleryStore({ query, initialize = initializeGallery } = {}) {
  let client = query
  async function withTable(run) {
    client ??= neon(process.env.DATABASE_URL)
    try {
      return await run(client)
    } catch (error) {
      if (error.code !== '42P01') throw error
      await initialize(client)
      return await run(client)
    }
  }

  async function list(admin) {
    return withTable(sql => sql`
      select id, title, alt, width, height, published_at as "publishedAt"
      from neileich_gallery_photos
      where (${admin}::boolean or published_at is not null)
      order by created_at desc, id
    `)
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
    try {
      const [photo] = await withTable(sql => sql`
        insert into neileich_gallery_photos (id, title, alt, width, height, content_type, bytes, sha256, uploaded_by)
        values (${randomUUID()}, ${title}, ${description}, ${width}, ${height}, ${contentType}, decode(${bytes.toString('base64')}, 'base64'), ${hash}, ${username})
        returning id, title, alt, width, height, published_at as "publishedAt"
      `)
      return photo
    } catch (error) {
      if (error.code === '23505') throw new GalleryError(409, 'This image is already in Manage Photos.')
      throw error
    }
  }

  async function setPublished(id, publish) {
    if (typeof publish !== 'boolean') throw new GalleryError(400, 'Choose whether to publish the photo.')
    if (typeof id !== 'string' || !photoId.test(id)) throw new GalleryError(404, 'Photo not found.')
    const [photo] = await withTable(sql => sql`
      update neileich_gallery_photos
      set published_at = case when ${publish}::boolean then coalesce(published_at, now()) else null end
      where id = ${id}
      returning id, title, alt, width, height, published_at as "publishedAt"
    `)
    if (!photo) throw new GalleryError(404, 'Photo not found.')
    return photo
  }

  async function getImage(id, admin) {
    if (typeof id !== 'string' || !photoId.test(id)) return null
    const [photo] = await withTable(sql => sql`
      select content_type as "contentType", encode(bytes, 'base64') as image
      from neileich_gallery_photos
      where id = ${id} and (${admin}::boolean or published_at is not null)
    `)
    return photo ? { contentType: photo.contentType, bytes: Buffer.from(photo.image, 'base64') } : null
  }

  return { list, addDraft, setPublished, getImage }
}

export function galleryPhoto(photo, admin = false) {
  const { id, title, alt, width, height, publishedAt } = photo
  const image = { id, title, alt, width, height, src: `/api/photos/image?id=${id}${admin ? '&draft=1' : ''}` }
  return admin ? { ...image, published: Boolean(publishedAt) } : image
}
