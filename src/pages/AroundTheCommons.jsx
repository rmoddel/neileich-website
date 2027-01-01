import PasteAnnouncements from './PasteAnnouncements.jsx'
import { cleanReceipt, correctedCopy, markRooms, publicationText } from './weeklyPrint.js'
import DraftRecovery from './DraftRecovery.jsx'
import { verifyDraft, restoreEntries, linkedCopy } from './draftRecovery.js'
import WeeklyPhotos from './WeeklyPhotos.jsx'
import { weeklySection, sectionNames } from './weeklyData.js'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Trash2 } from 'lucide-react'
import AtcNewsletter from './AtcNewsletter.jsx'
import { displayCategory } from './atcLayout.js'
import './AroundTheCommons.css'
import WeeklyEdition, { WeeklyFields } from './WeeklyEdition.jsx'
import { isLayout, readCopy, withCopy, needsHebrewLayout } from './weeklyCopy.js'

const defaults = ['Neileich Updates', 'Mazel Tov', 'Community Updates', 'Events & Shiurim', 'Classifieds', 'Looking For', 'Selling / For Rent', 'Lost & Found', 'Other community notices', 'Publication Info']
const shabbosFields = [['parsha_he', 'Parsha (Hebrew)'], ['parsha_en', 'Parsha (English)'], ['candle_lighting', 'הדלקת נרות'], ['erev_shabbos_mincha', 'Erev Shabbos Mincha'], ['friday_mincha', 'Friday Mincha'], ['friday_maariv', 'Friday Maariv'], ['shacharis', 'Shacharis'], ['sof_zman_shema_gra', 'Sof zman Shema (GRA)'], ['sof_zman_shema_mga', 'Sof zman Shema (MGA)'], ['shabbos_mincha', 'Shabbos Mincha'], ['motzai_maariv', 'Motzai Shabbos Maariv'], ['friday_sunset', 'Friday sunset'], ['shabbos_ends', 'Shabbos ends'], ['source', 'Official source'], ['notes', 'Notes']]
const emptyEntry = (category, order) => ({ id: '', category, title: '', body: '', contact: '', event_date: '', price: '', flags: '', notes: '', review_status: 'NEEDS_REVIEW', sort_order: String(order), is_important: false, is_test: false })
async function api(path, options) {
  const response = await fetch(`/api/newsletter/${path}`, { credentials: 'same-origin', cache: 'no-store', ...options, headers: { 'Content-Type': 'application/json', ...options?.headers } })
  const body = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(body.details?.length ? `${body.error}: ${body.details.join('; ')}` : body.error || 'Request failed')
  return body
}
function warning(entry, week) {
  const result = []
  if (entry.review_status === 'NEEDS_REVIEW') result.push('Needs review')
  if (entry.flags) result.push(entry.flags)
  if (!entry.title && !entry.body) result.push('Missing wording')
  if (entry.event_date && (!/^\d{4}-\d{2}-\d{2}$/.test(entry.event_date) || entry.event_date < week)) result.push('Check event date')
  return result
}
export default function AroundTheCommons() {
  const navigate = useNavigate()
  const location = useLocation()
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [issue, setIssue] = useState(null)
  const [week, setWeek] = useState('')
  const [entries, setEntries] = useState([])
  const [selected, setSelected] = useState(null)
  const [recent, setRecent] = useState(null)
  const [message, setMessage] = useState('')
  const [working, setBusy] = useState(false)
  const [uploading, setUploading] = useState(false)
  const busy = working || uploading
  const [overflow, setOverflow] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [publishedView, setPublishedView] = useState(false)
  const [shabbosDraft, setShabbosDraft] = useState({ verification_status: 'NEEDS_REVIEW' })
  const [shabbosDirty, setShabbosDirty] = useState(false)
  const deleteInFlight = useRef(false)
  useEffect(() => { api('session').then(data => setUser(data.user)).catch(() => {}).finally(() => setAuthLoading(false)) }, [])
  const load = useCallback(async chosen => {
    setBusy(true); setMessage('')
    try { const data = await api(`issue${chosen ? `?week=${encodeURIComponent(chosen)}` : ''}`); const draft = data.issue.status !== 'APPROVED' && !data.publishedMeta
      const rows = draft ? data.entries.map(cleanReceipt) : data.entries
      const oldCopy = readCopy(rows,data.week)
      const revised = correctedCopy(oldCopy)
      const updateCopy = draft && rows.some(isLayout) && JSON.stringify(revised)!==JSON.stringify(oldCopy)
      const changed = updateCopy || rows.some((row,i)=>row!==data.entries[i])
      setIssue(data); setWeek(data.week); setEntries(updateCopy ? withCopy(rows,revised) : rows); setSelected(null); setDirty(changed)
      if (changed) setMessage('Import timestamps or standard wording corrected. Review and Save Draft.')
      setShabbosDraft(data.shabbos ? markRooms(data.shabbos,data.week) : { verification_status: 'NEEDS_REVIEW' }); setShabbosDirty(false); setPublishedView(data.issue.status === 'APPROVED' || !!data.publishedMeta); if (data.scheduleWarning) setMessage(data.scheduleWarning); return true }
    catch (error) { setMessage(error.message); return false }
    finally { setBusy(false) }
  }, [])
  useEffect(() => { if (user) { const params = new URLSearchParams(location.search); load(params.get('week') || undefined).then(loaded => { if (loaded && params.has('imported')) setMessage(`${params.get('imported')} announcements imported to ${params.get('week')}. ${Number(params.get('alreadyImported')) ? `${params.get('alreadyImported')} were already imported. ` : ''}${Number(params.get('failed')) ? `${params.get('failed')} failed.` : 'Review and approve the newsletter when ready.'}`) }) } }, [user, load, location.search])
  const categories = useMemo(() => issue?.categories?.map(item => item.category) || defaults, [issue])
  const current = selected && entries.find(item => item === selected)
  function update(field, value) { const next = { ...selected, [field]: value }; setEntries(old => old.map(item => item === selected ? next : item)); setSelected(next); setDirty(true) }
  function add() { const entry = emptyEntry(categories[0], entries.length + 1); setEntries(old => [...old, entry]); setSelected(entry); setDirty(true) }
  function addPasted(rows) {
    const order = Math.max(0,...entries.filter(e=>!isLayout(e)).map(e=>Number(e.sort_order)||0))
    const added = rows.map((row,i)=>({...emptyEntry(row.category,order+i+1),...row}))
    setEntries(old => [...old,...added])
    setSelected(added[0])
    setDirty(true)
    setMessage(added.length+' added for review. Use Save Draft to keep the changes online.')
  }
  function move(direction) {
    if (!selected) return
    const same = [...entries].filter(item => displayCategory(item.category) === displayCategory(selected.category) && Boolean(item.is_important) === Boolean(selected.is_important)).sort((a, b) => Number(a.sort_order) - Number(b.sort_order))
    const index = same.findIndex(item => item === selected)
    const other = same[index + direction]
    if (!other) return
    const a = selected.sort_order, b = other.sort_order
    const next = { ...selected, sort_order: b }
    setEntries(old => old.map(item => item === selected ? next : item === other ? { ...item, sort_order: a } : item))
    setSelected(next); setDirty(true)
  }
  async function save() {
    if (busy || !issue || locked) return
    setBusy(true); setMessage('')
    let saved = false
    try {
      if (dirty || needsTemplate) {
        const changes = withCopy(entries, readCopy(entries, week))
        const data = await api('draft', { method: 'POST', body: JSON.stringify({ week, changes }) })
        if (!verifyDraft(changes, data, week)) throw new Error('Server response did not match all submitted entries. Check this issue in a separate tab before retrying.')
        setIssue(old => ({ ...old, ...data, shabbos: data.shabbos || old.shabbos }))
        setEntries(data.entries)
        setSelected(null)
        setDirty(false)
        setRecent(null)
        saved = true
      }
      if (shabbosDirty) {
        await saveShabbosDetails(saved ? 'Weekly content saved. ' : '')
      } else setMessage('Draft saved online and checked for ' + week + '.')
    } catch (error) {
      setMessage('Save not confirmed. Download a backup before leaving. ' + error.message)
    } finally { setBusy(false) }
  }
  function restore(draft) {
    if (dirty || shabbosDirty || busy || locked || draft.week !== week) return
    const merged = draft.dirty ? restoreEntries(draft.entries, entries) : entries
    if (!merged) {
      setMessage('This backup overlaps newer or deleted entries. Download it for comparison. Nothing was replaced.')
      return
    }
    setEntries(merged)
    setSelected(null)
    setDirty(draft.dirty)
    if (draft.shabbosDirty) {
      setShabbosDraft(draft.shabbosDraft)
      setShabbosDirty(true)
    }
    setMessage('Browser backup restored for review. Save Draft to keep it online.')
  }
  async function approve() {
    if (overflow || !entries.some(isLayout)) { setMessage('Check the layout and save the weekly wording before approval.'); return }
    if (!entries.some(e => !isLayout(e) && e.review_status === 'READY')) { setMessage('Mark at least one announcement READY.'); return }
    if (dirty) { setMessage('Save the draft before approval.'); return }
    if (shabbosDirty) { setMessage('Save Shabbos details before approval.'); return }
    if (!window.confirm(`Approve the ${week} newsletter? This freezes the published edition.`)) return
    setBusy(true); setMessage('')
    try { const data = await api('approve', { method: 'POST', body: JSON.stringify({ week, confirm: true }) }); setIssue(old => ({ ...old, ...data })); setEntries(data.entries); setPublishedView(true); setMessage('Newsletter approved and frozen for printing.') }
    catch (error) { setMessage(error.message) }
    finally { setBusy(false) }
  }
  async function saveShabbosDetails(prefix = '') {
    const replaceVerified = issue?.shabbos?.verification_status === 'VERIFIED'
    if (replaceVerified && !window.confirm(`Replace verified zmanim for ${week}? This changes the working issue but not an approved snapshot.`)) { setMessage(prefix + "Shabbos details remain unsaved."); return }
    setBusy(true); setMessage('')
    try { const data = await api('shabbos', { method: 'POST', body: JSON.stringify({ week, shabbos: { ...shabbosDraft, replace_verified: replaceVerified } }) }); setIssue(old => ({ ...old, shabbos: data.shabbos })); setShabbosDraft(data.shabbos); setShabbosDirty(false); setMessage(prefix + 'Shabbos details saved.') }
    catch (error) { setMessage(prefix + 'Shabbos details were not saved. ' + error.message) }
    finally { setBusy(false) }
  }
  async function loadOfficialSchedule() {
    if (shabbosDirty && !window.confirm('Discard unsaved Shabbos changes and load the official schedule?')) return
    setBusy(true); setMessage('')
    try {
      const data = await api(`shabbos?week=${encodeURIComponent(week)}`)
      setShabbosDraft(markRooms(data.shabbos,week))
      setShabbosDirty(true)
      setMessage('Official shul schedule loaded. Review and verify it before saving.')
    } catch (error) { setMessage(error.message) }
    finally { setBusy(false) }
  }
  async function deleteEntry(entry) {
    if (deleteInFlight.current || busy || publishedView || issue?.issue?.status === 'APPROVED' || !window.confirm('Delete this announcement?')) return
    deleteInFlight.current = true; setBusy(true); setMessage('')
    try {
      if (entry.id) await api('announcement', { method: 'DELETE', body: JSON.stringify({ mode: 'single', week, id: entry.id }) })
      setEntries(old => old.filter(item => item !== entry))
      if (selected === entry) setSelected(null)
      setMessage('Announcement deleted.')
    } catch (error) { setMessage(error.message) }
    finally { deleteInFlight.current = false; setBusy(false) }
  }
  async function deleteAllTestEntries() {
    const count = entries.filter(entry => entry.id && entry.is_test).length
    if (!count || dirty || deleteInFlight.current || busy || publishedView || issue?.issue?.status === 'APPROVED') return
    if (!window.confirm(`Delete all ${count} explicitly marked test announcements for ${week}?`)) return
    deleteInFlight.current = true; setBusy(true); setMessage('')
    try {
      const result = await api('announcement', { method: 'DELETE', body: JSON.stringify({ mode: 'tests', week, expectedCount: count }) })
      setEntries(old => old.filter(entry => !entry.is_test))
      if (selected?.is_test) setSelected(null)
      setMessage(`${result.deleted} test announcements deleted.`)
    } catch (error) { setMessage(error.message) }
    finally { deleteInFlight.current = false; setBusy(false) }
  }
  if (authLoading) return <div className="atc-shell"><p>Checking sign-in…</p></div>
  if (!user) return <Navigate to="/around-the-commons/login" replace />
  const display = publishedView && issue?.published?.length ? issue.published : entries
  const displayIssue = publishedView && issue?.publishedMeta ? { ...issue, shabbos: issue.publishedMeta.shabbos, categories: issue.publishedMeta.categories } : issue
  const locked = issue?.issue?.status === 'APPROVED' || !!issue?.publishedMeta || !!issue?.published?.length
  const legacy = locked && !display.some(isLayout)
  const needsTemplate = !!issue && !locked && needsHebrewLayout(entries)
  const copy = readCopy(entries, week)
  const checks = entries.filter(e => !isLayout(e) && e.review_status !== 'EXCLUDE').map(e => ({
    row:e, ...publicationText(e,weeklySection(e))
  })).filter(item => item.warning)
  const recovered = linkedCopy(location.hash, week, copy)
  function openPanel(id) {
    const panel = document.getElementById(id)
    if (!panel) return
    panel.open = true
    panel.scrollIntoView({ block: 'start' })
    panel.querySelector('textarea,select')?.focus({ preventScroll: true })
  }
  const changeCopy = (key, value) => {
    setEntries(old => withCopy(old, { ...readCopy(old, week), [key]: value }))
    setDirty(true)
  }
  return <div className="atc-shell">
    <div className="atc-toolbar"><div><p>NEILEICH WEEKLY · EDITOR</p><h1>{week || 'Newsletter'}</h1><span>{issue?.issue?.status || 'DRAFT'} · {user.username}</span></div>
      <div className="atc-actions"><label>Issue <select value={week} disabled={busy} onChange={event => { if ((dirty || shabbosDirty) && !window.confirm('Discard unsaved changes?')) return; load(event.target.value) }}>{[...new Set([week, ...(issue?.weeks || [])])].filter(Boolean).map(value => <option key={value}>{value}</option>)}</select></label>
      {issue && !locked && !publishedView && <>
        <button disabled={busy} onClick={() => openPanel('weekly-contest')}>Edit Weekly Contest</button>
        {user.approver && <button disabled={busy} onClick={() => openPanel('weekly-photos')}>Insert Photo</button>}
      </>}
      <Link className="atc-button" to="/around-the-commons/photos">Manage Photos</Link><Link className="atc-button" to={'/around-the-commons/import?week=' + encodeURIComponent(week)} onClick={event => {
        if (busy || dirty || shabbosDirty) { event.preventDefault(); setMessage('Save changes before importing a spreadsheet.') }
      }}>Import Spreadsheet</Link><Link className="atc-button" to="/around-the-commons/zmanim">Zmanim</Link><button disabled={busy} onClick={async () => {
        if (recent) { setRecent(null); return }
        try { setRecent((await api('issue?recent=1')).drafts) }
        catch (error) { setMessage(error.message) }
      }}>{recent ? 'Hide recent drafts' : 'Find saved drafts'}</button><button onClick={add} disabled={!issue || busy || publishedView || locked}>Add announcement</button>
      {issue && !publishedView && !locked && <PasteAnnouncements key={week} week={week} categories={categories}
        entries={entries.filter(e=>!isLayout(e))} disabled={busy} addRows={addPasted}/>}
      <button onClick={save} disabled={busy || (!dirty && !shabbosDirty && !needsTemplate) || publishedView || locked}>Save Draft</button><button onClick={approve} disabled={!issue || busy || dirty || shabbosDirty || needsTemplate || overflow || !user.approver || locked}>Approve Newsletter</button><button onClick={() => window.print()} disabled={!issue || (!legacy && overflow)}>Print / Save PDF</button>
      {entries.some(entry => entry.id && entry.is_test) && !publishedView && !locked && <button onClick={deleteAllTestEntries} disabled={busy || dirty}>Delete All Test Announcements ({entries.filter(entry => entry.id && entry.is_test).length})</button>}
      {issue?.published?.length > 0 && <button onClick={() => setPublishedView(value => !value)}>{publishedView ? 'View working sheet' : 'View approved edition'}</button>}
      <button onClick={async () => { try { const response = await fetch('/api/around-the-commons/auth/logout', { method: 'POST', credentials: 'same-origin' }); if (!response.ok) throw new Error('Sign-out is temporarily unavailable.'); navigate('/around-the-commons/login', { replace: true }) } catch (error) { setMessage(error.message) } }}>Sign out</button></div></div>
    {issue && recovered && !locked && <div className="atc-recovery">
      <strong>Recover wording for {week}</strong>
      <p>{recovered.masthead} · {recovered.invitation}</p>
      <button disabled={busy || dirty || shabbosDirty} onClick={() => {
        setEntries(old => withCopy(old, recovered))
        setDirty(true)
        window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search)
        openPanel('weekly-contest')
        setMessage('Recovered for review. Check the wording and click Save Draft to save online.')
      }}>Load recovered wording</button>
    </div>}
    {recent && <div className="atc-recovery">
      <strong>Recent online drafts by last content update</strong>
      {recent.length === 0 && <p>No open issues with saved content found.</p>}
      {recent.map(item => <div key={item.week}>
        <button disabled={busy || dirty || shabbosDirty} onClick={() => load(item.week)}>Open {item.week}</button>
        {item.announcements} announcements · {new Date(item.modified).toLocaleString()}
      </div>)}
    </div>}
    {!locked && checks.length>0 && <div className="atc-recovery" role="status">
      <strong>Check before printing</strong>
      {checks.map(({row,title,body,warning},i) => <div key={i}>
        <button disabled={busy} onClick={() => {
          setSelected(row)
          requestAnimationFrame(() => document.querySelector('.atc-editor textarea[rows="8"][dir="auto"]')?.scrollIntoView({block:'center'}))
        }}>{(title || body).slice(0,56)}</button>{warning}
      </div>)}
    </div>}
    {message && <p className="atc-message" role="status">{message}</p>}
    {issue && !locked && <DraftRecovery key={week} username={user.username} week={week} entries={entries}
      dirty={dirty} shabbosDirty={shabbosDirty} shabbosDraft={shabbosDraft} busy={busy}
      restore={restore} openWeek={load} serverRows={issue.entries}
      chooseLayout={row => {
        setEntries(old => withCopy(old, readCopy([row], week)))
        setDirty(true)
        setMessage('Review this layout before saving.')
      }}/>}
    <div className="atc-workspace"><div className="atc-preview">{displayIssue && (legacy
        ? <AtcNewsletter issue={displayIssue} entries={display} />
        : <>
          {overflow && <p className="atc-overflow-warning" role="alert">Check for photos still loading or unavailable, or content exceeding two pages.</p>}
          <WeeklyEdition issue={shabbosDirty && !locked ? { ...issue, shabbos: shabbosDraft } : displayIssue}
            entries={display} selected={selected} onSelect={locked || busy ? null : setSelected} onOverflow={setOverflow}/>
        </>)}</div>
      {issue && !publishedView && !locked && <aside className="atc-editor"><fieldset disabled={working} className="atc-controls">{needsTemplate && <p>Hebrew zmanim are ready. Save Draft to store these labels with this issue.</p>}<WeeklyFields copy={copy} change={changeCopy} disabled={busy} save={save} pending={dirty || shabbosDirty || needsTemplate}/>{user.approver ? <WeeklyPhotos key={week} photos={copy.photos} change={changeCopy} disabled={busy} uploading={uploading} setUploading={setUploading}/> : <p>Photo placement and private photo previews require an administrator.</p>}<details className="atc-shabbos-editor"><summary>Shabbos details {shabbosDirty ? '· Unsaved' : ''}</summary><p>Separate times with / and add * after each downstairs time, e.g. 5:43 / 5:55*. Use ~ after a time to override automatic room markings for that row. Check locations after loading the schedule.</p><button className="atc-save-shabbos" onClick={loadOfficialSchedule} disabled={busy}>Load official shul schedule</button>{shabbosFields.map(([field, label]) => <label key={field}>{label}<input value={shabbosDraft[field] || ''} dir="auto" onChange={event => { setShabbosDraft(old => ({ ...old, [field]: event.target.value })); setShabbosDirty(true) }} disabled={locked} /></label>)}<label>Verification<select value={shabbosDraft.verification_status || 'NEEDS_REVIEW'} onChange={event => { setShabbosDraft(old => ({ ...old, verification_status: event.target.value })); setShabbosDirty(true) }}><option>NEEDS_REVIEW</option><option>VERIFIED</option></select></label><button className="atc-save-shabbos" onClick={save} disabled={(!dirty && !shabbosDirty && !needsTemplate) || busy || locked}>Save Draft including zmanim</button></details><h2>Announcement editor</h2><p>Use Classifieds &amp; Services, Selling / For Rent or Looking For for paid ads. Use Community Updates or Lost &amp; Found for free listings.</p><div className="atc-entry-list" aria-label="All announcements">{entries.filter(entry => !isLayout(entry)).map((entry, index) => <div className="atc-entry-row" key={entry.id || `new-${index}`}><button className={entry === selected ? 'active' : ''} onClick={() => setSelected(entry)}>{entry.review_status === 'EXCLUDE' ? 'Excluded · ' : ''}{entry.title || entry.body?.slice(0, 48) || 'New announcement'}</button><button className="atc-trash" aria-label={`Delete ${entry.title || 'announcement'}`} title="Delete announcement" onClick={() => deleteEntry(entry)} disabled={busy}><Trash2 size={15} aria-hidden="true" /></button></div>)}</div>{current ? <>
        <p>Weekly section · <strong>{sectionNames[weeklySection(current)]}</strong></p><label>Category<select value={current.category} onChange={event => update('category', event.target.value)}>{categories.map(category => <option key={category}>{category}</option>)}</select></label>
        <label>Title<input value={current.title || ''} onChange={event => update('title', event.target.value)} dir="auto" /></label>
        <label>Wording<textarea value={current.body || ''} onChange={event => update('body', event.target.value)} dir="auto" rows="8" /></label>
        <label>Contact<input value={current.contact || ''} onChange={event => update('contact', event.target.value)} dir="auto" /></label>
        <label>Event date<input value={current.event_date || ''} onChange={event => update('event_date', event.target.value)} placeholder="YYYY-MM-DD" /></label>
        <label>Price<input value={current.price || ''} onChange={event => update('price', event.target.value)} /></label>
        <label>Review status<select value={current.review_status} onChange={event => update('review_status', event.target.value)}><option>NEEDS_REVIEW</option><option>READY</option><option>EXCLUDE</option></select></label>
        <label className="atc-check"><input type="checkbox" checked={Boolean(current.is_important)} onChange={event => update('is_important', event.target.checked)} /> Important community update</label>
        <label className="atc-check"><input type="checkbox" checked={Boolean(current.is_test)} onChange={event => update('is_test', event.target.checked)} /> Explicitly mark as test data</label>
        <label>Editorial notes<textarea value={current.notes || ''} onChange={event => update('notes', event.target.value)} rows="3" /></label>
        <div className="atc-order"><button onClick={() => move(-1)}>Move up</button><button onClick={() => move(1)}>Move down</button></div>
        {warning(current, week).map(value => <p className="atc-warning" key={value}>{value}</p>)}
        {current.original_text && <details><summary>Original submission</summary><p dir="auto">{current.original_text}</p></details>}
      </> : <p>Select an announcement in the page to edit it.</p>}</fieldset></aside>}</div>
  </div>
}
