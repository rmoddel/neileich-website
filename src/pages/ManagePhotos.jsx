import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { prepareGalleryImage } from '../utils/galleryImage'
import { MarketingIntro } from './MarketingPages'
import './ManagePhotos.css'

const loginPath = '/around-the-commons/login?next=photos'

async function galleryRequest(options) {
  const response = await fetch('/api/photos/admin', {
    credentials: 'same-origin',
    ...options,
    headers: { 'Content-Type': 'application/json' },
  })
  const body = await response.json().catch(() => ({}))
  if (!response.ok) throw Object.assign(new Error(body.error || 'The photo request failed.'), { status: response.status })
  return body
}

export default function ManagePhotos() {
  const [photos, setPhotos] = useState(null)
  const [signedOut, setSignedOut] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    galleryRequest({ signal: controller.signal }).then(
      result => setPhotos(result.photos),
      failure => {
        if (controller.signal.aborted) return
        if (failure.status === 401) setSignedOut(true)
        else setError(failure.message)
      },
    )
    return () => controller.abort()
  }, [])

  async function run(action) {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await action()
    } catch (failure) {
      if (failure.status === 401) setSignedOut(true)
      else setError(failure.message)
    } finally {
      setBusy(false)
    }
  }

  function upload(event) {
    event.preventDefault()
    const form = event.currentTarget
    const fields = new FormData(form)
    run(async () => {
      const image = await prepareGalleryImage(fields.get('photo'))
      const { photo } = await galleryRequest({
        method: 'POST',
        body: JSON.stringify({ ...image, caption: fields.get('caption'), alt: fields.get('description') }),
      })
      setPhotos(current => [photo, ...current])
      form.reset()
      setNotice('Photo saved as a private draft.')
    })
  }

  function changeVisibility(photo) {
    const publish = !photo.published
    run(async () => {
      const { photo: updated } = await galleryRequest({
        method: 'PATCH',
        body: JSON.stringify({ id: photo.id, publish }),
      })
      setPhotos(current => current.map(entry => entry.id === photo.id ? updated : entry))
      setNotice(publish ? 'Photo published to the gallery.' : 'Photo returned to private drafts.')
    })
  }

  if (signedOut) return <Navigate to={loginPath} replace />

  return (
    <div className="marketing gallery-admin">
      <MarketingIntro title="Manage photos">
        Upload private drafts and publish photos cleared for the public gallery.
      </MarketingIntro>
      <div className="container marketing-section gallery-admin-body">
        <div className="gallery-admin-links">
          <Link className="marketing-text-link" to="/around-the-commons">Newsletter editor</Link>
          <Link className="marketing-text-link" to="/gallery">View public gallery</Link>
        </div>
        {error && <p className="gallery-admin-error" role="alert">{error}</p>}
        {notice && <p role="status">{notice}</p>}
        {photos === null ? !error && <p role="status">Loading photos…</p> : (
          <>
            <form className="gallery-admin-form" onSubmit={upload}>
              <h2>Upload a photo</h2>
              <label>Photo<input name="photo" type="file" accept="image/jpeg,image/png,image/webp" required disabled={busy} /></label>
              <label>Caption<input name="caption" type="text" maxLength={120} required disabled={busy} /></label>
              <label>Image description (optional)<input name="description" type="text" maxLength={240} disabled={busy} /></label>
              <button className="marketing-button" disabled={busy}>Save private draft</button>
            </form>
            <section aria-labelledby="gallery-library-heading">
              <h2 id="gallery-library-heading">Uploaded photos</h2>
              {photos.length === 0 ? <p>Your uploaded photos will appear here.</p> : (
                <ul className="gallery-admin-grid">
                  {photos.map(photo => (
                    <li key={photo.id}>
                      <img src={photo.src} alt={photo.alt} loading="lazy" width={photo.width} height={photo.height} />
                      <div className="gallery-admin-photo-details">
                        <h3>{photo.title}</h3>
                        <p>{photo.published ? 'Published' : 'Private draft'}</p>
                        <button type="button" className="marketing-button" disabled={busy} onClick={() => changeVisibility(photo)}>
                          {photo.published ? 'Unpublish' : 'Publish to gallery'}
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </div>
    </div>
  )
}
