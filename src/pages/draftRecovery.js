import { isLayout } from './weeklyCopy.js'

const prefix = 'atc-recovery-v1:'
const lifetime = 7 * 86400000

export function backupKey(username, week, tab) {
  return prefix + encodeURIComponent(username) + ':' + week + ':' + tab
}

export function findBackups(storage, username, now = Date.now()) {
  const found = []
  for (let i = storage.length - 1; i >= 0; i--) {
    const key = storage.key(i)
    if (!key?.startsWith(prefix)) continue
    let draft
    try { draft = JSON.parse(storage.getItem(key)) } catch { continue }
    if (!draft || !Number.isFinite(draft.time)) continue
    if (now - draft.time > lifetime) { storage.removeItem(key); continue }
    if (key.startsWith(backupKey(username, draft.week, '')) && Array.isArray(draft.entries)) {
      found.push({ ...draft, key })
    }
  }
  return found.sort((a,b) => b.time - a.time)
}

const fields = ['category','title','body','contact','event_date','price','flags','review_status','sort_order','notes','is_important','is_test']
function same(a,b) {
  return fields.every(k => String(a[k] ?? (k.startsWith('is_') ? false : '')) === String(b[k] ?? (k.startsWith('is_') ? false : '')))
}

// Require every submitted row, including new rows and the layout, in the returned issue.
export function verifyDraft(sent, data, week) {
  if (data.week !== week || !Array.isArray(data.entries)) return false
  const remaining = data.entries.slice()
  for (const row of [...sent].sort((a,b) => Number(!!b.id) - Number(!!a.id))) {
    const index = remaining.findIndex(e => (!row.id || row.id === e.id) && same(e,row))
    if (index < 0) return false
    remaining.splice(index,1)
  }
  const layout = sent.find(isLayout)
  return !layout || data.entries.find(isLayout)?.notes === layout.notes
}

export function restoreEntries(saved, live) {
  // Keep new server arrivals. Never silently replace newer revisions or revive deleted rows.
  const result = [...live]
  for (const row of saved) {
    const index = result.findIndex(e => row.id ? e.id === row.id : isLayout(row) && isLayout(e))
    if (index < 0) {
      if (row.id || live.some(e => same(row,e))) return null
      result.push(row)
    } else if (!same(row,result[index])) {
      if (!row.id || row.revision !== result[index].revision) return null
      result[index] = row
    }
  }
  return result
}

// A recovery link carries wording in a URL fragment, never in an API query.
// Return only editable text fields. The user must review and explicitly save.
export function linkedCopy(hash, week, copy) {
  if (!hash.startsWith('#restore=') || hash.length > 24000) return null
  const params = new URLSearchParams(hash.slice(1))
  if (!week || params.get('restore') !== week) return null
  const next = { ...copy }
  let changed = false
  for (const key of Object.keys(copy)) {
    if (typeof copy[key] !== 'string' || !params.has(key)) continue
    next[key] = params.get(key)
    changed ||= next[key] !== copy[key]
  }
  return changed ? next : null
}
