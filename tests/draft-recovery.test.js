import test from 'node:test'
import assert from 'node:assert/strict'
import { backupKey, findBackups, restoreEntries, verifyDraft } from '../src/pages/draftRecovery.js'
import { withCopy } from '../src/pages/weeklyCopy.js'

const week = '2027-01-01'
const entry = { id:'abc', revision:3, title:'Simcha', body:'Community notice', sort_order:'5' }
const sent = withCopy([entry], { disclaimer: 'Custom disclaimer' })

test('save checks the returned week, the actual layout text and each announcement', () => {
  assert.equal(verifyDraft(sent, {week, entries:[{...entry,revision:4,sort_order:5},sent[1]]},week),true)
  assert.equal(verifyDraft(sent, {week, entries:[entry]},week),false)
  assert.equal(verifyDraft(sent, {week, entries:withCopy([entry],{})},week),false)
  assert.equal(verifyDraft(sent, {week:'2027-01-08', entries:sent},week),false)
  assert.equal(verifyDraft([entry,entry], {week, entries:[entry]},week),false)
})

test('recovery preserves new rows and refuses version conflicts and deletions', () => {
  const edited = {...entry,body:'Revised'}
  const other = {...entry,id:'other'}
  assert.deepEqual(restoreEntries([edited],[entry,other]),[edited,other])
  assert.equal(restoreEntries([edited],[{...entry,revision:4}]),null)
  assert.equal(restoreEntries([edited],[]),null)
})

test('browser recovery isolates users and tabs and expires old drafts', () => {
  const map = new Map()
  const storage = { get length(){ return map.size }, key:i=>[...map.keys()][i], getItem:k=>map.get(k), removeItem:k=>map.delete(k) }
  const now = Date.now()
  for (const user of ['a','b']) for (const tab of [1,2,3]) {
    map.set(backupKey(user,week,tab),JSON.stringify({week,entries:sent,time:tab === 3 ? 1 : now}))
  }
  assert.equal(findBackups(storage,'a',now).length,2)
  assert.equal(map.size,4)
})
