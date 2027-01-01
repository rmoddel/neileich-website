export const zmanimLabels = {
  schedule: 'זמני שבת', legend: 'בית המדרש למטה', lecht: 'הדלקת נרות',
  friday: 'ערב שבת', morning: 'ליל שבת ושבת בבוקר', afternoon: 'שבת אחר הצהריים ומוצאי שבת',
  mincha: 'מנחה', combined: 'מנחה ומעריב', sunset: 'שקיעה', maariv: 'מעריב',
  morningPrayer: 'שחרית', shema: 'סוף זמן ק״ש', mga: 'מג״א', gra: 'גר״א',
  motzai: 'מעריב', ends: 'הבדלה'
}

// One versioned Publication Info row travels with the existing draft and approval
// snapshot. Its template fields stay in notes, never in printable announcement text.
const marker = 'ATC weekly layout / v1'
export const isLayout = e => e.category === 'Publication Info' && e.title === marker && e.body === 'Weekly edition settings'

export function defaults(week) {
  const friday = new Date(week + 'T12:00:00Z')
  const date = offset => new Date(+friday + offset * 86400000).toLocaleDateString('en-US', {
    timeZone: 'UTC', month: 'short', day: 'numeric'
  })
  return {
    photos: [],
    kicker: 'Weekly contest · Enter below',
    masthead: 'Name & Logo Contest',
    dates: Number.isNaN(+friday) ? week : 'Fri, ' + date(0) + ' · Shabbos, ' + date(1),
    hebrewDate: '',
    mevarchimTitle: '', roshChodesh: '', molad: '',
    paper: 'Neileich Weekly',
    contest: 'Weekly Contest',
    invitation: 'What should we call our paper? Send a name, a logo or both. You can also describe your logo idea in a voice note.',
    entry: 'Text or send a voice note to {phone} by {deadline}.',
    disclaimer: 'Final selection is at the editors’ discretion.',
    phone: '732-334-8244',
    deadline: 'Thursday at 11 PM',
    mazel: 'Mazel Tovs',
    greeting: 'A hearty Mazel Tov to all of this week’s baalei simcha!',
    free: 'Free Listings',
    lostFound: 'Lost & Found', events: 'Events', gemachim: 'Gemachim', notices: 'Community Notices',
    cornerUpdates: 'Updates',
    corner: 'Neileich Corner',
    appeal: 'Sponsor a siyum or kiddush',
    sponsorship: 'Ask Rabbi Englander about pricing, or sponsor food for a week of learning.',
    shabbosPrograms: 'Shabbos Chaburos',
    chaburos: '6th, 7th or 8th grade (each) | $40\nMesivta | $80',
    weeklyPrograms: 'Weekly Programs',
    programs: 'Erev Shabbos | $20\nThursday night (Green) | $40\n7th/8th grade (Feder) | $60\nHomework kollel | $75\nKugel for homework kollel | $100',
    sponsor: 'To sponsor, text Rabbi Englander',
    sponsorPhone: '848-226-7186',
    libraries: 'Our Libraries',
    libraryDetails: 'Goldberg Libraries · #31\nMrs. Goldberg · 848-234-0655\n$20/year per library\n\nComic Library · 10 books\nEvery Thursday, 6:15–6:45 AM\n\nReading Library · 4 books\nMonday, 6:30–7:00 AM\n\nFamily Library · #161\nWednesday, 5:45–7:00 AM\nHundreds of books for all ages, including many new arrivals this season!\n$30/year · 8 books for up to 2 weeks\nLittman · Call/text 732-556-7384\n\nChildren’s USB Library\nBy arrangement · Rabbi Rubinson\nText only · 732-581-5851',
    classified: 'Paid Classifieds',
    rate: '$10 per ad · Due {deadline}',
    instructions: 'Text your ad or send a voice note to {phone}. Keep it brief. Payment instructions will follow by text.',
    textAds: 'Texting Ads',
    subscribeText: 'To subscribe, text START to 848-315-3083. Opt out anytime.',
    textContact: 'To advertise, text 732-419-8846',
    paperAds: 'Weekly Paper Ads',
    subscribeEmail: 'To subscribe, email lc-families+subscribe@neileich.org & confirm.',
    paperContact: 'To advertise, text {phone}',
    ...zmanimLabels
  }
}

export function needsHebrewLayout(entries) {
  const row = entries.find(isLayout)
  if (!row) return true
  try { return JSON.parse(row.notes)?.zmanimVersion !== 2 } catch { return false }
}

export function readCopy(entries, week, frozen = false) {
  const row = entries.find(isLayout)
  const copy = defaults(week)
  if (!row) return copy
  let saved
  try { saved = JSON.parse(row.notes) } catch { return copy }
  if (!saved || typeof saved !== 'object') return copy
  // Show the preview on older approved issues without altering their printout.
  if (frozen && !Object.hasOwn(saved,'mevarchimTitle')) delete copy.mevarchimTitle
  for (const key of Object.keys(copy)) {
    if (key === 'photos') {
      if (Array.isArray(saved.photos)) copy.photos = saved.photos.filter(validPhoto)
      continue
    }
    if (typeof saved[key] !== 'string') continue
    // Migrate older English labels once. Keep custom Hebrew and intentional blanks.
    if (!frozen && saved.zmanimVersion !== 2 && Object.hasOwn(zmanimLabels,key)
      && saved[key].trim() && (!/[א-ת]/.test(saved[key]) || key === 'lecht')) continue
    copy[key] = saved[key]
  }
  return copy
}

export function withCopy(entries, copy) {
  const record = entries.find(isLayout) || {
    category: 'Publication Info', title: marker, body: 'Weekly edition settings',
    sort_order: 99999, review_status: 'READY'
  }
  return [...entries.filter(e => !isLayout(e)), { ...record, notes: JSON.stringify({ ...copy, zmanimVersion: 2 }) }]
}

export function expand(text, copy) {
  return text.replace(/\{(phone|deadline)\}/g, (_, key) => copy[key])
}

export const photoBlocks = {
  blockHeader: 'Front · Below masthead',
  blockSchedule: 'Front · Below zmanim',
  blockLeftTop: 'Left · Above contest',
  blockContest: 'Left · Below contest',
  blockMazel: 'Left · Below Mazel Tovs',
  blockFree: 'Left · Below free listings',
  blockRightTop: 'Right · Above Neileich Corner',
  blockCorner: 'Right · Between programs and libraries',
  blockLibraries: 'Right · Below libraries',
  blockFrontEnd: 'Front · Across bottom',
  blockBack: 'Back · Above classifieds',
  blockFooter: 'Back · Between classifieds and footer',
}

export const positions = {
  ...photoBlocks,
  top: 'Below masthead', contest: 'After contest', mazel: 'Mazel Tovs',
  free: 'Free listings', corner: 'Neileich Corner', libraries: 'Above libraries',
  back: 'Classifieds · Before ads', ads: 'Inside classifieds', bottom: 'Classifieds · After ads',
}

function validPhoto(p) {
  return p && /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(p.id)
    && Object.hasOwn(positions, p.place) && typeof p.caption === 'string'
    && typeof p.alt === 'string' && ['left','center','right'].includes(p.align)
    && Number.isInteger(p.after) && p.after >= 0
    && Number.isInteger(p.width) && p.width >= 20 && p.width <= 100
}

export function photoSource(id) {
  return '/api/photos/image?id=' + encodeURIComponent(id) + '&draft=1'
}
