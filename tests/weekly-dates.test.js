import test from 'node:test'
import assert from 'node:assert/strict'
import { weeklyDates } from '../src/pages/weeklyDates.js'
import { defaults } from '../src/pages/weeklyCopy.js'

test('Shabbos header uses two lines and changes months from Tevet to Shevat', () => {
  const first=weeklyDates('2027-01-01', defaults('2027-01-01'))
  assert.equal(first.english,'Shabbos, January 2, 2027')
  assert.equal(first.hebrew,'שבת קודש כ״ג טבת תשפ״ז')
  assert.equal(weeklyDates('2027-01-08',defaults('2027-01-08')).hebrew,'שבת קודש א׳ שבט תשפ״ז')
})

test('existing combined dates do not repeat the Hebrew line and overrides stay editable',()=>{
  const copy={dates:'שבת קודש כ״ג טבת תשפ״ז. Shabbos, January 2, 2027',hebrewDate:'שבת שמות'}
  assert.deepEqual(weeklyDates('2027-01-01',copy),{english:'Shabbos, January 2, 2027',hebrew:'שבת שמות'})
})
