import { HDate, Molad } from '@hebcal/core'

const day = ["יום א'","יום ב'","יום ג'","יום ד'","יום ה'","יום ו'",'שבת קודש']
const night = ["ליל ב'","ליל ג'","ליל ד'","ליל ה'","ליל ו'",'ליל שבת','מוצאי שבת']
const letters = ['', "א'", "ב'", "ג'", "ד'", "ה'", "ו'", "ז'", "ח'", "ט'", "י'", 'י״א','י״ב','י״ג','י״ד','ט״ו','ט״ז','י״ז']
const months = ['', 'ניסן','אייר','סיון','תמוז','אב','אלול','תשרי','חשון','כסלו','טבת','שבט','אדר','אדר ב׳']

export function hebrewMolad(m) {
  const h=m.getHour(), dow=m.getDow(), parts=m.getChalakim()
  const time=(h%12 || 12)+':'+String(m.getMinutes()).padStart(2,'0')
  const when=h>=18 ? night[dow] : day[dow]
  const period=h>=18 ? '' : h<6 ? ' לפנות בוקר' : h<12 ? ' בבוקר' : h<13 ? ' בצהריים' : ' אחר הצהריים'
  const remainder=parts===0 ? '' : parts===1 ? ' וחלק אחד' : ' ו'+letters[parts]+' חלקים'
  return when+', בשעה '+time+period+remainder
}

export function mevarchim(week) {
  const [y,m,d]=String(week).split('-').map(Number)
  const date=offset=>new Date(y,m-1,d+1+offset,12)
  if (date(0).getDay()!==6) return null
  const today=new HDate(date(0))
  if (today.getDate()<23 || today.getDate()===30) return null
  // The first day of Rosh Chodesh must be in the next seven days.
  // For a two-day Rosh Chodesh, day 30 belongs to the preceding month.
  for (let n=1;n<=7;n++) {
    const start=new HDate(date(n))
    const two=start.getDate()===30
    if (!two && start.getDate()!==1) continue
    const next=two ? new HDate(date(n+1)) : start
    const month=next.getMonth()
    if (month===7) return null
    const name=month===12 && next.isLeapYear() ? 'אדר א׳' : months[month]
    const days=day[date(n).getDay()]+(two ? ' ו'+day[date(n+1).getDay()] : '')
    return {
      title:'שבת מברכים',
      rosh:'ראש חודש '+name+': '+days,
      molad:hebrewMolad(new Molad(next.getFullYear(),month))
    }
  }
  return null
}
