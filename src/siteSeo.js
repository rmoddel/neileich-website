import { affiliateDescription, affiliatePath, affiliates } from './pages/marketingContent.js'

export const siteUrl = 'https://www.neileich.org'
const logo = { path: '/logo-english.png', width: 2170, height: 1009, alt: 'Neileich Lakewood Commons logo' }
const learning = { path: '/programs/learning-circle.jpg', width: 519, height: 497, alt: 'Boys learning together at a Neileich program' }
const galleryPhoto = { path: '/programs/rav-and-bochurim.jpg', width: 1228, height: 857, alt: 'Boys gathered around the Rav in shul' }

export const publicPages = {
  '/': {
    name: 'Home',
    title: 'Neileich | Torah Learning and Youth Programs in Lakewood, NJ',
    description: 'Neileich began with Night Seder in Lakewood Commons and now offers Torah learning, chessed, and activities. Other kehillos have made the approach their own.',
  },
  '/about': {
    name: 'Our Mission',
    title: 'Our Mission | Neileich Lakewood Commons',
    description: 'Learn how Neileich began with Night Seder in Lakewood Commons and grew to offer Torah learning, chessed, recreation, and mentorship.',
  },
  '/programs': {
    name: 'Programs',
    title: 'Youth Programs | Night Seder, Chessed & More | Neileich',
    description: 'Explore Binareinu Night Seder, Shabbos learning, girls’ chessed and activities, neighborhood libraries, and Chol Hamoed trips.',
    image: learning,
  },
  '/affiliates': {
    name: 'Affiliates',
    title: 'Neileich Affiliates | Greater Lakewood, NJ',
    description: affiliateDescription,
  },
  ...Object.fromEntries(affiliates.map(({ name, slug }) => [
    affiliatePath(slug),
    {
      name,
      parent: '/affiliates',
      title: `${name} | Neileich Affiliates`,
      description: `The ${name} kehilla has made the Neileich approach its own.`,
      image: { path: `/communities/${slug}.webp`, width: 512, height: 320, alt: `Illustrative image for ${name}` },
    },
  ])),
  '/gallery': {
    name: 'Photo Gallery',
    title: 'Photo Gallery | Neileich Lakewood Commons',
    description: 'See photos of Neileich in action, from boys learning Torah and spending time with the Rav to outdoor basketball.',
    image: galleryPhoto,
  },
  '/legacy': {
    name: 'Legacy Giving',
    title: 'Legacy Giving & Frumit Rennert Legacy Youth Fund | Neileich',
    description: 'Learn how the Frumit Rennert Legacy Youth Fund helps kehillos start youth programs and how to give in memory of a loved one.',
  },
  '/stories': {
    name: 'Community Stories',
    title: 'Community Stories | Neileich',
    description: 'Read firsthand community updates and program announcements from Hearthstone, Prospect Vines, Yesodei, and Lakewood Commons.',
  },
  '/parnas-hayom': {
    name: 'Parnas Hayom',
    title: 'Parnas Hayom | Sponsor a Day of Torah Learning | Neileich',
    description: 'Choose a meaningful date to sponsor a day of Neileich programming and share a dedication in honor or in memory of someone.',
  },
  '/give': {
    name: 'Give to Lakewood Commons',
    title: 'Help Keep Neileich Going in Lakewood Commons',
    description: 'Help cover the cost of Night Seder, Shabbos programs, and chessed for children in Lakewood Commons. Give by card or Zelle.',
  },
  '/donate': {
    name: 'Donate',
    title: 'Donate to Neileich | Support Lakewood Youth Programs',
    description: 'Give to support Torah learning, chessed, and youth programs in Lakewood Commons. Donate by card, Zelle, or donor-advised fund.',
  },
  '/contact': {
    name: 'Contact Us',
    title: 'Contact Neileich | Programs, Partnerships & Giving',
    description: 'Contact Neileich Lakewood Commons about youth programs, community partnerships, sponsorships, or giving.',
  },
  '/privacy-policy': {
    name: 'Privacy Policy',
    title: 'Privacy Policy | Neileich',
    description: 'Read how Neileich collects and handles information on its website and in its text messaging program.',
  },
  '/terms': {
    name: 'Terms and Conditions',
    title: 'Terms and Conditions | Neileich',
    description: 'Read the terms for using Neileich’s website, services, and text messaging program.',
  },
}

const privatePages = {
  '/around-the-commons': 'Around the Commons Editor',
  '/around-the-commons/login': 'Sign In to Around the Commons',
  '/around-the-commons/photos': 'Manage Photos',
  '/around-the-commons/import': 'Import Newsletter',
  '/around-the-commons/zmanim': 'Manage Newsletter Zmanim',
  '/atc': 'Around the Commons Editor',
}

export const privatePaths = Object.keys(privatePages)
export const pageOutputPath = path => path === '/' ? '/index.html' : `/_pages${path}.html`
const organizationId = `${siteUrl}/#organization`
const websiteId = `${siteUrl}/#website`

function structuredData(path, page, canonical) {
  if (path === '/') return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': organizationId,
        name: 'Neileich Lakewood Commons',
        alternateName: 'Neileich',
        url: canonical,
        logo: siteUrl + logo.path,
        description: page.description,
        email: 'info@neileich.org',
        taxID: '26-4527675',
        address: { '@type': 'PostalAddress', streetAddress: '44 Coles Way', addressLocality: 'Lakewood', addressRegion: 'NJ', postalCode: '08701', addressCountry: 'US' },
      },
      { '@type': 'WebSite', '@id': websiteId, url: canonical, name: 'Neileich', publisher: { '@id': organizationId }, inLanguage: 'en-US' },
    ],
  }
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl + '/' },
      ...(page.parent ? [
        { '@type': 'ListItem', position: 2, name: publicPages[page.parent].name, item: siteUrl + page.parent },
      ] : []),
      { '@type': 'ListItem', position: page.parent ? 3 : 2, name: page.name, item: canonical },
    ],
  }
}

export function getPageSeo(pathname) {
  const path = pathname.replace(/\/+$/, '') || '/'
  const page = Object.hasOwn(publicPages, path) ? publicPages[path] : null
  const privateName = Object.hasOwn(privatePages, path) ? privatePages[path] : null
  const canonical = siteUrl + (path === '/atc' ? '/around-the-commons' : path)
  const title = page?.title || `${privateName || 'Page not found'} | Neileich`
  const description = page?.description || (privateName ? 'Neileich administration. Sign-in required.' : 'This page could not be found on Neileich.org.')
  const image = page?.image || logo
  const imageUrl = siteUrl + image.path
  const imageType = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' }[image.path.split('.').at(-1)]
  const robots = page ? 'index, follow, max-image-preview:large' : 'noindex, nofollow'

  return {
    title,
    tags: [
      ['meta', 'name', 'description', 'content', description],
      ['meta', 'name', 'robots', 'content', robots],
      ['meta', 'name', 'googlebot', 'content', robots],
      ['link', 'rel', 'canonical', 'href', canonical],
      ['link', 'rel', 'image_src', 'href', imageUrl],
      ['meta', 'name', 'image', 'content', imageUrl],
      ['meta', 'property', 'og:title', 'content', title],
      ['meta', 'property', 'og:description', 'content', description],
      ['meta', 'property', 'og:url', 'content', canonical],
      ['meta', 'property', 'og:image', 'content', imageUrl],
      ['meta', 'property', 'og:image:secure_url', 'content', imageUrl],
      ['meta', 'property', 'og:image:type', 'content', imageType],
      ['meta', 'property', 'og:image:width', 'content', String(image.width)],
      ['meta', 'property', 'og:image:height', 'content', String(image.height)],
      ['meta', 'property', 'og:image:alt', 'content', image.alt],
      ['meta', 'name', 'twitter:title', 'content', title],
      ['meta', 'name', 'twitter:description', 'content', description],
      ['meta', 'name', 'twitter:image', 'content', imageUrl],
      ['meta', 'name', 'twitter:image:alt', 'content', image.alt],
    ],
    jsonLd: page ? structuredData(path, page, canonical) : null,
  }
}
