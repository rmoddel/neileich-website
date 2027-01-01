import test from 'node:test'
import assert from 'node:assert/strict'
import { mevarchim, hebrewMolad } from '../src/pages/mevarchim.js'

test('Shevat 5787 matches the published molad and Shabbos Rosh Chodesh',()=>{
  assert.deepEqual(mevarchim('2027-01-01'),{
    title:'שבת מברכים',
    rosh:'ראש חודש שבט: שבת קודש',
    molad:"ליל ו', בשעה 11:55 וה' חלקים"
  })
  assert.equal(mevarchim('2027-01-08'),null)
})
test('two-day Rosh Chodesh, leap month, and no blessing before Tishrei',()=>{
  assert.equal(mevarchim('2027-02-05').rosh,"ראש חודש אדר א׳: יום א' ויום ב'")
  assert.equal(mevarchim('2027-09-24'),null)
})
test('molad uses Hebrew numbers and distinguishes midnight from noon',()=>{
  const clock=(h,p)=>({getHour:()=>h,getMinutes:()=>4,getChalakim:()=>p,getDow:()=>2})
  assert.equal(hebrewMolad(clock(0,15)),"יום ג', בשעה 12:04 לפנות בוקר וט״ו חלקים")
  assert.equal(hebrewMolad(clock(12,0)),"יום ג', בשעה 12:04 בצהריים")
})
