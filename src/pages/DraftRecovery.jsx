import { useLayoutEffect, useState } from 'react'
import { backupKey, findBackups } from './draftRecovery.js'
import { isLayout, readCopy } from './weeklyCopy.js'

function download(draft) {
  const blob = new Blob([JSON.stringify(draft,null,2)], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = 'weekly-' + draft.week + '.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 10000)
}

export default function DraftRecovery({ username, week, entries, dirty, shabbosDirty, shabbosDraft, busy, restore, openWeek, serverRows, chooseLayout }) {
  const [key] = useState(() => backupKey(username, week, crypto.randomUUID()))
  const [copies, setCopies] = useState([])
  const [error, setError] = useState(false)
  const pending = dirty || shabbosDirty
  const draft = { week, entries, dirty, shabbosDirty, shabbosDraft, time: Date.now() }
  useLayoutEffect(() => {
    try {
      setCopies(findBackups(localStorage,username).filter(c => c.key !== key))
    } catch { setError(true) }
  }, [username,key])
  useLayoutEffect(() => {
    try {
      if (pending) localStorage.setItem(key, JSON.stringify({ week, entries, dirty, shabbosDirty, shabbosDraft, time: Date.now() }))
      else localStorage.removeItem(key)
      setError(false)
    } catch { setError(true) }
    if (!pending) return
    function warn(e) { e.preventDefault(); e.returnValue = '' }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [key, week, entries, dirty, shabbosDraft, shabbosDirty, pending])
  const versions = serverRows.filter(isLayout)
  return <div className="atc-recovery">
    {pending && <strong>{error ? 'Unsaved · Browser backup failed. Download a copy now.' : 'Unsaved · Backed up on this browser for 7 days. Click Save Draft to save online.'}</strong>}
    <button onClick={() => download(draft)}>Download draft backup</button>
    {copies.length > 0 && <details open>
      <summary>Browser backups ({copies.length})</summary>
      {copies.map(c => <div key={c.key}>
        <b>{c.week}</b> · {new Date(c.time).toLocaleString()} · {readCopy(c.entries,c.week).masthead}
        {c.week === week
          ? <button disabled={busy || pending} onClick={() => restore(c)}>Restore for review</button>
          : <button disabled={busy || pending} onClick={() => openWeek(c.week)}>Open issue</button>}
        <button onClick={() => download(c)}>Download</button>
        <button disabled={busy} onClick={() => {
          if (!window.confirm('Delete this browser backup?')) return
          localStorage.removeItem(c.key)
          setCopies(old => old.filter(item => item.key !== c.key))
        }}>Delete backup</button>
      </div>)}
    </details>}
    {versions.length > 1 && <details open>
      <summary>Multiple saved layouts found. Choose one to preview.</summary>
      {versions.map(row => <button key={row.id} disabled={busy || pending} onClick={() => chooseLayout(row)}>
        {readCopy([row],week).masthead} · {row.updated_at || row.processed_at} · revision {row.revision}
      </button>)}
    </details>}
  </div>
}
