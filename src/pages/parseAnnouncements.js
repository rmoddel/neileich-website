import { matchCategory } from './atcSpreadsheet.js'

export function splitAnnouncements(text, single=false) {
  const source=text.replace(/\r\n?/g,'\n').trim()
  if (!source || single) return source ? [source] : []
  // Only numbered lines start a new item in a numbered batch. Keep prices,
  // paragraph breaks, addresses and numbered dates within an ad.
  const marker=/^[ \t]*\d{1,3}[.)](?=\s|$)[ \t]*/gm
  const numbered=/^1[.)](?=\s|$)/.test(source)
  return source.split(numbered ? marker : /\n[ \t]*\n+|^[ \t]*-{3,}[ \t]*$/m)
    .map(part=>part.trim()).filter(Boolean)
}

function classify(text,categories) {
  const options = [
    [/\bma[sz][ae]l\s*to[vb]\b|מזל טוב/i,['Mazel Tov','Mazel Tovs']],
    [/\b(lost|found|misplaced|missing)\b/i,['Lost & Found']],
    [/\b(looking for|in search of|iso)\b/i,['Looking For']],
    [/\b(gemach|gmach)\b/i,['Community Updates','Free Listings']],
    [/\b(for rent|sublet|rental|(?:apartment|apt\.?|house|basement|room)\s+(?:is\s+)?available|(?:furnished|unfurnished)\s+(?:apt|apartment))\b/i,
      ['Selling / For Rent','Classifieds & Services','Classifieds']],
    [/\b(camp|early[ -]bird|registration|for sale|selling|wholesale|pop[ -]up sale|in stock|haircuts?|sheitels?|hiring)\b/i,
      ['Classifieds & Services','Classifieds']],
    [/\b(shiur|shiurim|lecture|event)\b/i,['Events & Shiurim']],
    [/\b(?:chaburos|neileich|homework kollel)\b/i,['Neileich Updates']],
    [/\$\d/i,['Classifieds & Services','Classifieds']],
  ]
  for (const [pattern,names] of options) {
    if (pattern.test(text)) return names.map(name=>matchCategory(name,categories)).find(Boolean) || ''
  }
  return ''
}

function formatPhone(value) {
  const number=value.replace(/\D/g,'').slice(-10)
  return number.slice(0,3)+'-'+number.slice(3,6)+'-'+number.slice(6)
}

export function parseAnnouncement(original_text,categories) {
  let body=original_text.replace(/^(?:(?:fw|fwd|forwarded):\s*)+/i,'')
    .replace(/^\s*<?https:\/\/voice\.google\.com\/?>?\s*/i,'')
    .split(/^\s*(?:To respond to this text message,|YOUR ACCOUNT\s+<?https:\/\/voice\.google\.com)/im)[0]
    .replace(/\s+/g,' ').trim()
  const category=classify(body,categories)
  let title='',contact='',price=''
  const phone=body.match(/(?:^|\s)(?:(?:please\s+)?(call or text|call|text|contact|phone)\s*:?\s*)?((?:\+?1[ .-]?)?(?:\(\d{3}\)|\d{3})[ .-]?\d{3}[ .-]?\d{4})[.!]?$/i)
  if (phone && phone.index>0 && !/\b(no|not|don’t|don't|never|only|at|after|before|or|and|ext)\s*$/i.test(body.slice(0,phone.index))) {
    contact=((phone[1] || '')+' '+formatPhone(phone[2])).trim().replace(/^./,c=>c.toUpperCase())
    body=body.slice(0,phone.index).trim()
  }
  const asking=body.match(/\s+(?:price|asking)\s*:?\s*(\$\d[\d,]*(?:\.\d{2})?)[.!]?$/i)
  if (asking && asking.index>0) {
    price=asking[1]
    body=body.slice(0,asking.index).trim()
  }
  const area=body.match(/^([^.!?]{1,35} area)\.\s+([A-Za-z '-]+\/[A-Za-z '-]+)\.\s+/i)
  if (area) {
    title=area[1]+' · '+area[2]
    body=body.slice(area[0].length)
  }
  const camp=body.match(/^(Camp [^.!?]{1,55}?) is excited to announce that we are opening (?:a |an )?/i)
  if (camp) {
    title=camp[1]
    body='Now opening '+(camp[0].match(/an? $/i)?.[0] || '')+body.slice(camp[0].length)
  }
  body=body.replace(/\bapt\b\.?(?=\s)/gi,'apartment').replace(/\bPvt\.?\s+/gi,'Private ')
    .replace(/\b(One|1) or 2 bedrooms?\b/i,'One or two bedrooms')
    .replace(/\bWith (?:a )?couch,?\s+(?:long\/short|short\/long) term\b/i,'Couch included. Long- or short-term rental')
    .replace(/\bdivision primary and (?:1st|first)\b(?! grade)/i,'division for primary and first grade')
    .replace(/\bunder the guidance\s+(?=R\.|Rabbi\b)/i,'under the guidance of ')
    .replace(/\bEarly bird special is (\$[\d,]+) off and from ([^.!?]+?) another (\$[\d,]+) off\b/i,'Early bird discount of $1, plus another $3 off for families from $2')
    .replace(/^mazal tov/i,'Mazel Tov')
  return {category,title,body,contact,price,event_date:'',original_text,review_status:'NEEDS_REVIEW'}
}
