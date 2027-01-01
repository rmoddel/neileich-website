import test from 'node:test'
import assert from 'node:assert/strict'
import { groupEntries, listingCards, cornerCards } from '../src/pages/weeklyData.js'

test('listing cards group interleaved entries, keep order within cards and omit empty groups',()=>{
  const rows=['Events & Shiurim','Lost & Found','Events','Found','Community Updates','Classifieds'].map((category,i)=>({id:i,category,sort_order:i}))
  const groups=groupEntries([...rows,{category:'Gemach',review_status:'EXCLUDE'}])
  const cards=listingCards(groups.free)
  assert.deepEqual(cards.map(([key,items])=>[key,items.map(e=>e.id)]),[
    ['lostFound',[1,3]], ['events',[0,2]], ['notices',[4]]
  ])
  assert.equal(cards[0][1][0],rows[1])
  assert.deepEqual(groups.ads,[rows[5]])
  assert.deepEqual(listingCards([]),[])
})
test('library announcements stay under the Neileich parent in their own card',()=>{
  const rows=[{category:'Libraries & Kids'},{category:'Neileich Updates',title:'Comic Library'},{category:'Neileich Updates',title:'Bnos'}]
  const cards=cornerCards(groupEntries(rows).corner)
  assert.deepEqual(cards.libraries,rows.slice(0,2))
  assert.deepEqual(cards.updates,[rows[2]])
})
