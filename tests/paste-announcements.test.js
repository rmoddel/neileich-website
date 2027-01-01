import test from 'node:test'
import assert from 'node:assert/strict'
import { parseAnnouncement,splitAnnouncements } from '../src/pages/parseAnnouncements.js'
import { weeklySection } from '../src/pages/weeklyData.js'
import { publicationText } from '../src/pages/weeklyPrint.js'

const categories=['Classifieds & Services','Selling / For Rent','Mazel Tov','Lost & Found','Looking For']
test('numbered messages produce separate review drafts without losing the original',()=>{
  const text="1. \r\nFwd: North area. Oak/Ash. Furnished apt available. Pvt entrance. Call 2025550143\r\n2.\r\nCamp Example is excited to announce that we are opening a new division.\n\nEarly bird special is $75 off and from Lake Park another $50 off. Offer ends Jan. 14th."
  const items=splitAnnouncements(text)
  assert.equal(items.length,2)
  const [rent,camp]=items.map(item=>parseAnnouncement(item,categories))
  assert.equal(rent.category,'Selling / For Rent')
  assert.equal(rent.contact,'Call 202-555-0143')
  assert.equal(rent.title,'North area · Oak/Ash')
  assert.equal(rent.body,'Furnished apartment available. Private entrance.')
  assert.equal(rent.original_text,items[0])
  assert.equal(camp.title,'Camp Example')
  assert.equal(camp.category,'Classifieds & Services')
  assert.match(camp.body,/\$75.*\$50.*Jan\. 14th/)
  assert.equal(camp.price,'')
  assert.equal(camp.event_date,'')
  assert.equal(camp.contact,'')
  assert.equal(camp.review_status,'NEEDS_REVIEW')
  assert.match(publicationText(camp,weeklySection(camp)).warning,/contact/)
})
test('paragraphs, prices and unknown categories',()=>{
  assert.equal(splitAnnouncements('First\n\nSecond').length,2)
  assert.equal(splitAnnouncements('First\n\nSecond',true).length,1)
  assert.equal(splitAnnouncements('1. $4.50\n2) $5.00').length,2)
  assert.equal(parseAnnouncement('Mazel Tov to the family!',categories).category,'Mazel Tov')
  assert.equal(parseAnnouncement('A note',categories).category,'')
  assert.equal(parseAnnouncement('For sale. Asking $45. Text 202-555-0143',categories).price,'$45')
  assert.equal(parseAnnouncement('Do not call 2025550143',categories).contact,'')
})
