import { useState } from 'react'
import { galleryRequest, uploadDraft } from './weeklyGallery.js'
import { photoSource, positions, photoBlocks } from './weeklyCopy.js'

export default function WeeklyPhotos({ photos, change, disabled, uploading, setUploading }) {
  const [library, setLibrary] = useState([])
  const [error, setError] = useState('')
  const [place, setPlace] = useState('blockContest')
  const [loading, setLoading] = useState(false)
  function add(photo) {
    change('photos', [...photos, { id: photo.id, caption: photo.title, alt: photo.alt || '',
      place, width: Object.hasOwn(photoBlocks,place) ? 100 : 60, align: 'center', after: 0 }])
  }
  function edit(index, patch) {
    change('photos', photos.map((p,i) => i === index ? { ...p, ...patch } : p))
  }
  async function upload(event) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    setUploading(true)
    setError('')
    try {
      const photo = await uploadDraft(data.get('photo'), data.get('caption'), data.get('alt'))
      setLibrary(old => [photo, ...old])
      add(photo)
      form.reset()
    } catch (e) { setError(e.message) }
    finally { setUploading(false) }
  }
  async function browse() {
    setLoading(true)
    setError('')
    try { setLibrary((await galleryRequest()).photos) }
    catch (e) { setError(e.message) }
    finally { setLoading(false) }
  }
  const choices = block => Object.entries(positions)
    .filter(([id]) => Object.hasOwn(photoBlocks,id) === block)
    .map(([id,name]) => <option key={id} value={id}>{name}</option>)
  const options = <>
    <optgroup label="Own bordered block">{choices(true)}</optgroup>
    <optgroup label="Inline photo">{choices(false)}</optgroup>
  </>
  return <details id="weekly-photos" className="atc-shabbos-editor">
    <summary>Weekly photos ({photos.length})</summary>
    <p>Choose Own bordered block for a separate frame, or Inline photo to place it within the layout. Save Draft to keep placements.</p>
    <fieldset disabled={disabled || uploading}>
      <label>Place new photo<select value={place} onChange={e => setPlace(e.target.value)}>{options}</select></label>
      <form onSubmit={upload}>
        <label>Photo<input type="file" name="photo" accept="image/jpeg,image/png,image/webp" required/></label>
        <label>Caption<input name="caption" maxLength={120} required/></label>
        <label>Description<input name="alt" maxLength={240}/></label>
        <button>{uploading ? 'Uploading…' : 'Upload & insert'}</button>
      </form>
      <button type="button" onClick={browse} disabled={loading}>Browse saved photos</button>
      {error && <p role="alert">{error}</p>}
      <div className="nw-library">{library.map(p => <button key={p.id} onClick={() => add(p)}>
        <img src={p.src} alt={p.alt} loading="lazy"/>Insert {p.title}
      </button>)}</div>
      {photos.map((p,i) => <section key={i}>
        <img src={photoSource(p.id)} alt={p.alt}/>
        <label>Print caption (optional)<input value={p.caption} onChange={e => edit(i,{ caption: e.target.value })}/></label>
        <label>Position<select value={p.place} onChange={e => edit(i,{ place: e.target.value, after: 0 })}>{options}</select></label>
        {['mazel','free','corner','ads'].includes(p.place) && <label>After how many entries? (0 for first)
          <input type="number" min="0" value={p.after} onChange={e => edit(i,{ after: Math.max(0,parseInt(e.target.value,10) || 0) })}/></label>}
        <label>Width {p.width}%<input type="range" min="20" max="100" value={p.width} onChange={e => edit(i,{ width: +e.target.value })}/></label>
        <label>Alignment<select value={p.align} onChange={e => edit(i,{ align: e.target.value })}>
          <option>left</option><option>center</option><option>right</option>
        </select></label>
        <button onClick={() => change('photos',photos.filter((_,j) => i !== j))}>Remove from issue</button>
      </section>)}
    </fieldset>
  </details>
}
