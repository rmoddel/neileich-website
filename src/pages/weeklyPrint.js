// Only remove the parenthesized machine timestamp added by legacy imports.
const receipt = /\s*\((\d{4}-\d{2}-\d{2})[ T]\d{2}:\d{2}:\d{2}(?:\.\d+)?Z?\)/g
export function cleanReceipt(row) {
  let event_date = row.event_date
  const body = (row.body || '').replace(receipt, (_,day) => {
    if (event_date === day) event_date = ''
    return ''
  })
  return body === (row.body || '') ? row : { ...row, body:body.trim(), event_date }
}

export function correctedCopy(copy) {
  const out = { ...copy }
  if (copy.libraryDetails) {
    out.libraryDetails = copy.libraryDetails.replace(/^Family Library[^\n]*\b161\b[^\n]*(?:\n[^\n]+)*/gim, block =>
      block.replace(/^\$25\/year · 8 books[ \t]*$/m, () =>
        'Hundreds of books for all ages, including many new arrivals this season!\n$30/year · 8 books for up to 2 weeks')
        .replace(/^Littman · 732-556-7384[ \t]*$/m, 'Littman · Call/text 732-556-7384'))
  }
  out.kicker = copy.kicker.replace(/^\.*\s*boring name\.*\s*got and? idea\? join the contest!$/i,'Boring name? Got an idea? Join the contest!')
    .replace(/\bgot and idea\b/i,'Got an idea')
  if (/^a hartzige maz[ae]l (?:tov )?to all the baalei simcha!+$/i.test(copy.greeting.trim()))
    out.greeting = 'A hartzige Mazel Tov to all the baalei simcha!'
  out.entry = copy.entry.replace(/^Text,\s+or leave/i,'Text or leave').replace(/drop it off by (#\d+)\s+by /i,'drop it off at $1 by ')
  out.disclaimer = copy.disclaimer.replace(/^Final selection is the editors['’] discretion\.?$/i,'Final selection is at the editors’ discretion.')
  if (/^The Neileich Weekly$/i.test(copy.masthead) && /^Neileich Weekly$/i.test(copy.paper)) out.paper=copy.masthead
  return out
}

export function publicationText(row, group) {
  const clean = cleanReceipt(row)
  let title = (row.title || '').trim(), body = (clean.body || '').trim()
  if (title && (title===body || body.toLowerCase().startsWith(title.toLowerCase()+' — '))) {
    body = body.slice(title.length).replace(/^\s*[·—:]\s*/,'').trim()
  }
  const incomplete = group==='mazel' && /(?:^|[\s.!])Kiddush[.:]?\s*$/i.test(body) && !/\b(?:a|the|for|at|to)\s+Kiddush[.!]?$/i.test(body)
  if (incomplete) body = body.replace(/\bKiddush[.:]?\s*$/i,'').trim()
  if (group==='mazel') {
    const text = [title,body].filter(Boolean).join(' ').replace(/^Mazal Tov/i,'Mazel Tov').replace(/\s+·\s+on\b/i,' on')
    const parts = text.match(/^(Mazel Tov to .+?)(?=\s+(?:on|upon|for)\b|!|$)/i)
    if (parts) { title=parts[1]; body=text.slice(title.length).trim() }
  }
  if (group==='ads' && !title) {
    const lead=body.match(/^(.{3,62}?[!.?])(?:\s+|$)/)
    if (lead && !/\b(?:Mr|Mrs|Dr|St|Ct)\.$/i.test(lead[1])) {
      title=lead[1]; body=body.slice(lead[0].length).trim()
    }
  }
  let date=clean.event_date
  if (date && /^\d{4}-\d{2}-\d{2}$/.test(date) && !isNaN(Date.parse(date))) {
    const label=new Date(date+'T12:00:00Z').toLocaleDateString('en-US',{month:'long',day:'numeric',timeZone:'UTC'})
    date=body.includes(date) || body.includes(label) ? '' : label
  }
  const contact=(row.contact||'').replace(/\s*·\s*(?=\d{3}[-. ])/g,' ')
  const missing=group==='ads' && !contact.trim() && !/(?:\d[ .()-]*){10}|@|https?:\/\/|www\./i.test(title+' '+body)
  return {title,body,date,contact,warning:incomplete ? 'Incomplete Kiddush notice. Add the details or remove the trailing word.' : missing ? 'No contact listed. Confirm how readers should respond.' : ''}
}

// Source: the supplied Jan 1–2 schedule. Never infer rooms from these times in other weeks.
const jan1 = {erev_shabbos_mincha:['12:35','1:00','1:15','1:35'], friday_maariv:['5:31'], shacharis:['7:30'], shabbos_mincha:['3:43','4:13'], motzai_maariv:['5:55']}
export function markRooms(z,week) {
  const next={...z}
  for (const key of Object.keys(jan1)) {
    if (!z[key] || /[*~]/.test(z[key])) continue
    const day = /^(erev|friday)/.test(key) ? 'friday' : 'shabbos'
    const category = key==='shacharis' ? key : key.includes('mincha') ? 'mincha' : 'maariv'
    const events = z.original_values?.[day]?.events || []
    const down = events.filter(e=>e.category===category && (e.downstairs===true || e.basement===true || /downstairs|basement|מרתף/i.test(String(e.location||e.room||''))))
    const times = week==='2027-01-01' ? jan1[key] : down.map(e=>String(e.displayTime).replace(/\s*[AP]M$/i,''))
    if (times.length) next[key]=z[key].split('/').map(s=>s.trim()).map(t=>times.includes(t.replace(/\s*[AP]M$/i,'')) ? t+'*' : t).join(' / ')
  }
  return next
}

// Assign the tallest ads first, retaining their reading order within each column.
export function adColumns(heights) {
  const totals=[0,0], result=[]
  heights.map((height,i)=>({height,i})).sort((a,b)=>b.height-a.height).forEach(({height,i})=>{
    const column=totals[0]<=totals[1] ? 0 : 1
    totals[column]+=height
    result[i]=column
  })
  return result
}
