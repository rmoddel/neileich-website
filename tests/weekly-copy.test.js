import test from 'node:test'
import assert from 'node:assert/strict'
import { photoBlocks, positions, needsHebrewLayout, zmanimLabels, readCopy, withCopy, isLayout, expand } from '../src/pages/weeklyCopy.js'

test('weekly text round-trips through the versioned draft and frozen entries', () => {
  const entry = { category: 'Publication Info', title: 'Notice', body: 'Text' }
  const copy = readCopy([], '2027-01-01')
  assert.match(copy.dates, /Jan 2/)
  const draft = withCopy([entry], { ...copy, entry: '', deadline: 'Friday', phone: '123' })
  assert.equal(draft[0], entry)
  const snapshot = JSON.parse(JSON.stringify(draft))
  const saved = readCopy(snapshot)
  assert.equal(saved.entry, '')
  assert.match(expand(saved.rate, saved), /Friday/)
  assert.match(expand(saved.paperContact, saved), /123/)
  draft[1].revision = 4
  const next = withCopy(draft, copy)
  assert.equal(next.filter(isLayout).length, 1)
  assert.equal(next[1].revision, 4)
  assert.equal(readCopy(snapshot).deadline, 'Friday')
})

test('private photo placements round-trip without persisting image bytes or remote URLs', () => {
  const photo = { id: '12345678-1234-1234-1234-123456789abc', place: 'free', after: 3,
    caption: 'Friends', alt: '', width: 60, align: 'center' }
  const rows = withCopy([], { photos: [photo, { ...photo, id: 'https://example.com' }, { ...photo, place: 'invalid' }] })
  assert.deepEqual(readCopy(rows).photos, [photo])
  assert.deepEqual(readCopy(withCopy([], { photos: [] })).photos, [])
})

test('Hebrew zmanim survive saving, reloading and a second edit', () => {
  const week='2027-01-01'
  const initial=readCopy([],week)
  for (const key of Object.keys(zmanimLabels)) assert.match(initial[key], /[א-ת]/)
  const row=withCopy([],initial)[0]
  row.notes=JSON.stringify({ lecht:'Lecht Benchin', mincha:'Mincha', sunset:'שקיעת החמה', deadline:'Wednesday' })
  assert.equal(needsHebrewLayout([row]),true)
  const copy=readCopy([row],week)
  assert.equal(copy.lecht,'הדלקת נרות')
  assert.equal(copy.mincha,'מנחה')
  assert.equal(copy.sunset,'שקיעת החמה')
  assert.equal(copy.deadline,'Wednesday')
  assert.equal(readCopy([row],week,true).lecht,'Lecht Benchin')
  const saved=JSON.parse(JSON.stringify(withCopy([row],{...copy, morningPrayer:'תפילת שחרית'})))
  assert.equal(needsHebrewLayout(saved),false)
  const again=readCopy(saved,week)
  assert.equal(again.morningPrayer,'תפילת שחרית')
  assert.equal(again.lecht,'הדלקת נרות')
  const updated=withCopy(saved,{...again,deadline:'Thursday'})
  assert.equal(readCopy(updated,week).morningPrayer,'תפילת שחרית')
  assert.equal(readCopy(updated,week,true).lecht,'הדלקת נרות')
})

test('inline and framed photo positions survive draft and snapshot round trips',()=>{
  const photos=Object.keys(positions).map(place=>({
    id:'12345678-1234-1234-1234-123456789abc', place, after:0,
    caption:'',alt:'Photo',align:'center',width:Object.hasOwn(photoBlocks,place) ? 100 : 60
  }))
  const saved=JSON.parse(JSON.stringify(withCopy([],{photos})))
  assert.deepEqual(readCopy(saved,'2027-01-01').photos,photos)
  assert.deepEqual(readCopy(saved,'2027-01-01',true).photos,photos)
})
