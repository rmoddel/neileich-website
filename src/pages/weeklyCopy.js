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
    paper: 'Neileich Weekly',
    contest: 'Weekly Contest',
    invitation: 'What should we call our paper? Send a name, a logo or both. You can also describe your logo idea in a voice note.',
    entry: 'Text or send a voice note to {phone} by {deadline}.',
    disclaimer: 'Final selection is at the editors’ discretion.',
    phone: '732-334-8244',
    deadline: 'Thursday at 11 PM',
    mazel: 'Mazel Tovs',
    greeting: 'A hearty mazel tov to all of this week’s baalei simcha!',
    free: 'Free Listings',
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
    libraryDetails: 'Goldberg Libraries · #31\nMrs. Goldberg · 848-234-0655\n$20/year per library\n\nComic Library · 10 books\nEvery Thursday, 6:15–6:45 AM\n\nReading Library · 4 books\nMonday, 6:30–7:00 AM\n\nFamily Library · #161\nWednesday, 5:45–7:00 AM\n$25/year · 8 books\nLittman · 732-556-7384\n\nChildren’s USB Library\nBy arrangement · Rabbi Rubinson\nText only · 732-581-5851',
    classified: 'Paid Classifieds',
    rate: '$10 per ad · Due {deadline}',
    instructions: 'Text your ad or send a voice note to {phone}. Keep it brief. Payment instructions will follow by text.',
    textAds: 'Texting Ads',
    subscribeText: 'To subscribe, text START to 848-315-3083. Opt out anytime.',
    textContact: 'To advertise, text 732-419-8846',
    paperAds: 'Weekly Paper Ads',
    subscribeEmail: 'To subscribe, email lc-families+subscribe@neileich.org & confirm.',
    paperContact: 'To advertise, text {phone}',
    schedule: 'Shabbos Zmanim',
    legend: "Downstairs B''M",
    lecht: 'Lecht Benchin',
    friday: 'Erev Shabbos',
    morning: 'Friday Night & Shabbos AM',
    afternoon: 'Shabbos PM & Motzai Shabbos',
    mincha: 'Mincha', combined: 'Mincha / Maariv', sunset: 'Shekiah', maariv: 'Maariv',
    morningPrayer: 'Shacharis', shema: 'Shema', mga: 'M’A', gra: 'Gra',
    motzai: 'Motzai Maariv', ends: 'Havdalah'
  }
}

export function readCopy(entries, week) {
  const row = entries.find(isLayout)
  const copy = defaults(week)
  if (!row) return copy
  let saved
  try { saved = JSON.parse(row.notes) } catch { return copy }
  if (!saved || typeof saved !== 'object') return copy
  for (const key of Object.keys(copy)) {
    if (key === 'photos') {
      if (Array.isArray(saved.photos)) copy.photos = saved.photos.filter(validPhoto)
      continue
    }
    if (typeof saved[key] === 'string') copy[key] = saved[key]
  }
  return copy
}

export function withCopy(entries, copy) {
  const record = entries.find(isLayout) || {
    category: 'Publication Info', title: marker, body: 'Weekly edition settings',
    sort_order: 99999, review_status: 'READY'
  }
  return [...entries.filter(e => !isLayout(e)), { ...record, notes: JSON.stringify(copy) }]
}

export function expand(text, copy) {
  return text.replace(/\{(phone|deadline)\}/g, (_, key) => copy[key])
}

export const positions = {
  top: 'Below masthead', contest: 'After contest', mazel: 'Mazel Tovs',
  free: 'Free listings', corner: 'Neileich Corner', libraries: 'Above libraries',
  back: 'Above classifieds', ads: 'Inside classifieds', bottom: 'Above footer',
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
