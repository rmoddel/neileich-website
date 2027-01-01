import { HDate } from '@hebcal/hdate'

// The issue key is a civil Friday. Use local noon so the calendar library
// sees the same Saturday in every editor's time zone.
export function weeklyDates(week, copy) {
  const [year,month,day] = String(week).split('-').map(Number)
  const friday = new Date(year,month-1,day,12)
  const existing = (copy.dates || '').trim()
  if (friday.getDay() !== 5) return { english:existing, hebrew:'' }
  const shabbos = new Date(year,month-1,day+1,12)
  const short = d => d.toLocaleDateString('en-US',{month:'short',day:'numeric'})
  const original = 'Fri, '+short(friday)+' · Shabbos, '+short(shabbos)
  const full = 'Shabbos, '+shabbos.toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'})
  // Older drafts may have both languages pasted into the one dates field.
  const english = existing === original ? full : existing.replace(/^[^A-Za-z]*[א-ת][^A-Za-z]*(?=Shabbos,)/i,'')
    .replace(/\s*[·.|\-]?\s*שבת ק[ו]?דש\s+.*$/u,'').trim()
  const hebrew = copy.hebrewDate?.trim() || 'שבת קודש '+new HDate(shabbos).renderGematriya(true)
  return { english, hebrew }
}
