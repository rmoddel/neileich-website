import test from 'node:test'
import assert from 'node:assert/strict'
import { cleanReceipt, correctedCopy, markRooms, publicationText, adColumns } from '../src/pages/weeklyPrint.js'
import { detectMapping, composeEntry } from '../src/pages/atcSpreadsheet.js'

test('mail timestamps never become events, explicit dates are kept',()=>{
  const header=['Category','Announcement wording','Received (ET)','Gmail message ID','Received time','Submission timestamp']
  assert.deepEqual(detectMapping(header),{category:0,body:1})
  const r=composeEntry({body:'Starts at 8:30',when:'2026-12-31 19:56:09'},'Events & Shiurim','2027-01-01')
  assert.equal(r.event_date,'')
  assert.equal(r.body,'Starts at 8:30')
  const old={body:'Starts at 8:30 (2026-12-31 19:56:09)',event_date:'2026-12-31'}
  assert.deepEqual(cleanReceipt(old),{body:'Starts at 8:30',event_date:''})
  assert.equal(cleanReceipt({...old,event_date:'2027-01-02'}).event_date,'2027-01-02')
})
test('downstairs markings follow the supplied week, manual overrides and feed rooms',()=>{
  const z = {shacharis:'7:30 AM / 8:15 AM',motzai_maariv:'5:43 PM / 5:55 PM'}
  assert.equal(markRooms(z,'2027-01-01').shacharis,'7:30 AM* / 8:15 AM')
  assert.equal(markRooms(z,'2027-01-01').motzai_maariv,'5:43 PM / 5:55 PM*')
  assert.deepEqual(markRooms(z,'2027-01-08'),z)
  assert.equal(markRooms({shacharis:'7:30~ / 8:15*'},'2027-01-01').shacharis,'7:30~ / 8:15*')
  const data={...z,original_values:{shabbos:{events:[{category:'shacharis',location:'Basement',displayTime:'8:15 AM'}]}}}
  assert.equal(markRooms(data,'2027-01-08').shacharis,'7:30 AM / 8:15 AM*')
})
test('incomplete notices stay editable, complete notices remain intact',()=>{
  const entry={title:'Mazal Tov to the Family',body:'on the Bar Mitzvah of their son! Kiddush'}
  const item=publicationText(entry,'mazel')
  assert.equal(item.title,'Mazel Tov to the Family')
  assert.equal(item.body,'on the Bar Mitzvah of their son!')
  assert.equal(!!item.warning,true)
  assert.equal(!!publicationText({...entry,body:'on the simcha! Kiddush at 10.'},'mazel').warning,false)
  assert.equal(!!publicationText({body:'Hosiery available.'},'ads').warning,true)
  assert.equal(publicationText({body:'Hair by Tova! New styles.',contact:'Call Tova · 732-555-1234'},'ads').contact,'Call Tova 732-555-1234')
})
test('only known wording errors are repaired',()=>{
  const copy={masthead:'The Neileich Weekly',paper:'Neileich Weekly',kicker:'..BORING NAME.. GOT AND IDEA? JOIN THE CONTEST!',greeting:'A HARTZIGE MAZAL TO ALL THE BAALEI SIMCHA!!',entry:'Text, or leave a message. You can also drop it off by #123 by Thursday.',disclaimer:'Final selection is the editors’ discretion.'}
  const out=correctedCopy(copy)
  assert.equal(out.kicker,'Boring name? Got an idea? Join the contest!')
  assert.equal(out.paper,copy.masthead)
  assert.equal(out.greeting,'A hartzige Mazel Tov to all the baalei simcha!')
  assert.equal(out.entry,'Text or leave a message. You can also drop it off at #123 by Thursday.')
  assert.equal(out.disclaimer,'Final selection is at the editors’ discretion.')
  assert.deepEqual(correctedCopy(out),out)
})
test('column layout weighs ad heights instead of ad counts',()=>{
  const heights=[60,60,180,90,30]
  const totals=[0,0]
  adColumns(heights).forEach((column,i)=>{totals[column]+=heights[i]})
  assert.deepEqual(totals,[210,210])
})

test('only the old Family Library rate at 161 changes and custom hours survive',()=>{
  const copy={kicker:'',greeting:'',entry:'',disclaimer:'',
    libraryDetails:'Other library\n$25/year · 8 books\n\nFamily Library · #161\nWednesday at 6\n$25/year · 8 books\nLittman · 732-556-7384\n\nUSB Library'}
  const updated=correctedCopy(copy)
  assert.match(updated.libraryDetails,/Wednesday at 6\nHundreds of books.*\n\$30\/year · 8 books for up to 2 weeks\nLittman · Call\/text 732-556-7384/)
  assert.equal(updated.libraryDetails.split('\n\n')[0],copy.libraryDetails.split('\n\n')[0])
  assert.deepEqual(correctedCopy(updated),updated)
})
