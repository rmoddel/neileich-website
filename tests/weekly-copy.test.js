import test from 'node:test'
import assert from 'node:assert/strict'
import { readCopy, withCopy, isLayout, expand } from '../src/pages/weeklyCopy.js'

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
