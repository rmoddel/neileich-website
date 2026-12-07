export const affiliates = [
  { name: 'Hearthstone', slug: 'hearthstone' },
  { name: 'Prospect Vines', slug: 'prospect-vines' },
  { name: 'Raintree', slug: 'raintree', rabbi: 'Rabbi Naftali Katz' },
  { name: 'Fleer', slug: 'fleer', rabbi: 'Rabbi Schmeltzer' },
  { name: 'Brookwood 3', slug: 'brookwood-3' },
  { name: 'Arlington', slug: 'arlington' },
  { name: 'Chestnut Gardens', slug: 'chestnut-gardens' },
  { name: 'Summit Ct.', slug: 'summit-court' },
  { name: 'Yesodei', slug: 'yesodei' },
]

export const affiliatePath = slug => `/affiliates/${slug}`
export const affiliateDescription = 'Each kehilla runs its own programs, drawing on what began in Lakewood Commons.'

export const communityStories = [
  {
    affiliateSlug: 'yesodei',
    title: 'Yesodei announces a Homework Kollel',
    source: 'Yesodei program flyer · November 2026',
    text: 'Yesodei announced a Homework Kollel at Bais Shmuel for boys in grades four through eight. The flyer invited younger boys to learn with a father or another adult and older boys to learn with a chavrusa. Neileich and the Frumit Rennert Legacy Youth Fund helped sponsor it.',
  },
  {
    affiliateSlug: 'hearthstone',
    title: 'Hearthstone adds Rebbeim to Night Seder',
    source: 'Hearthstone community update · August 2026',
    text: 'With funding and guidance from Neileich, Hearthstone added Rebbeim and support staff to its Night Seder. Each age group had its own Rebbe. Hearthstone reported that the boys and Rebbeim were building relationships beyond their time in the beis medrash.',
  },
  {
    affiliateSlug: 'prospect-vines',
    title: 'A word from Prospect Vines',
    source: 'Prospect Vines community update · August 2026',
    text: 'Prospect Vines told us that friendships grew as the kehilla made the program its own. They also credited the Rebbeim with strengthening the boys’ learning.',
  },
  {
    title: 'Lakewood Commons celebrates Mishnayos together',
    source: 'Lakewood Commons program directory',
    sourceUrl: 'https://www.mypathbishvili.com/uploads/1/5/2/2/15220708/phonebook_cover_and_front_matter-singles.pdf#page=8',
    text: 'When the Lakewood Commons directory was printed, the Mishnayos group was nearing its 35th siyum. The directory also describes the year-end seudah, where Night Seder boys, their fathers, the Rebbeim, and the Rav celebrate together.',
  },
]
