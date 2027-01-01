import { displayCategory } from './atcLayout.js'
import { isLayout } from './weeklyCopy.js'

export const sectionNames = {
  mazel: 'Mazel Tovs', corner: 'Neileich Corner', free: 'Free Listings',
  ads: 'Paid Classifieds', info: 'Footer',
}

export function weeklySection(entry) {
  const category = displayCategory(entry.category)
  if (category === 'Mazel Tovs') return 'mazel'
  if (category === 'Publication Info') return 'info'
  if (category === 'Neileich Updates') return 'corner'
  if (/^listings?( continued)?$/i.test(entry.category)) return 'free'
  return ['Classifieds & Services','Selling / For Rent','Looking For','Paid Classifieds'].includes(category) ? 'ads' : 'free'
}

// Both the sheet review and the saved issue use this same projection.
export function groupEntries(entries) {
  const result = Object.fromEntries(Object.keys(sectionNames).map(key => [key, []]))
  const visible = entries.filter(e => !isLayout(e) && !e.deleted_at && e.review_status !== 'EXCLUDE')
  visible.sort((a,b) => Number(!!b.is_important) - Number(!!a.is_important) || Number(a.sort_order || 0) - Number(b.sort_order || 0))
  for (const entry of visible) result[weeklySection(entry)].push(entry)
  return result
}

// Subsections share the parent's photo sequence and retain the editor's sort
// order inside each card. Keep the original row references for click-to-edit.
export function listingCards(rows) {
  const cards = { lostFound: [], events: [], gemachim: [], notices: [] }
  for (const row of rows) {
    const category = displayCategory(row.category)
    if (/^(lost|found|lost (?:&|and) found)$/i.test(category)) cards.lostFound.push(row)
    else if (/^(?:events?|shiurim)\b/i.test(category)) cards.events.push(row)
    else if (/^g[e]?ma(?:ch|chim)s?$/i.test(category) || /^(?:gemach|gmach|gemachim)\b/i.test((row.title || row.body || '').trim())) cards.gemachim.push(row)
    else cards.notices.push(row)
  }
  return Object.entries(cards).filter(([,items])=>items.length)
}

export function cornerCards(rows) {
  const updates=[], libraries=[]
  for (const row of rows) {
    if (/^librar/i.test(row.category) || /\blibrar(?:y|ies)\b/i.test(row.title || '')) libraries.push(row)
    else updates.push(row)
  }
  return { updates, libraries }
}
