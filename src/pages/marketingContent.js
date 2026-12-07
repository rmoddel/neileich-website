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
export const affiliateDescription = 'Local kehillos running their own programs based on the Neileich model.'

export const communityStories = [
  {
    affiliateSlug: 'yesodei',
    title: 'Yesodei announces a Homework Kollel',
    source: 'Yesodei program flyer · November 2026',
    text: 'A flyer sent in November announced a Homework Kollel at Bais Shmuel for boys in fourth through eighth grade. Younger boys were invited to learn with a father or another adult, and older boys with a chavrusa. Neileich and the Frumit Rennert Legacy Youth Fund helped sponsor the program.',
  },
  {
    affiliateSlug: 'hearthstone',
    title: 'Hearthstone adds Rebbeim to Night Seder',
    source: 'Hearthstone community update · August 2026',
    text: 'Hearthstone reported that Neileich provided funding and guidance to hire additional Rebbeim and support staff. The community organized Night Seder by age group, with a dedicated Rebbe for each group. Its update described the relationships those Rebbeim were building with the boys in and beyond the beis medrash.',
  },
  {
    affiliateSlug: 'prospect-vines',
    title: 'What Prospect Vines reported after starting Neileich',
    source: 'Prospect Vines community update · August 2026',
    text: 'In feedback shared with Neileich, Prospect Vines described friendships forming after the community adopted the program. The update also credited the Rebbeim with strengthening the boys’ learning.',
  },
  {
    title: 'Lakewood Commons celebrates Mishnayos together',
    source: 'Lakewood Commons program directory',
    sourceUrl: 'https://www.mypathbishvili.com/uploads/1/5/2/2/15220708/phonebook_cover_and_front_matter-singles.pdf#page=8',
    text: 'The Lakewood Commons directory describes regular siyumim on Shas Mishnayos and an end-of-year seudah that brings together Night Seder participants, fathers, Rebbeim, and the Rav. At the time of publication, the Mishnayos group was approaching its 35th siyum.',
  },
]
