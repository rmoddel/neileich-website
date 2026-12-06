import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

const siteUrl = 'https://neileich.org'
const defaultMeta = {
  title: 'Neileich Lakewood Commons | Youth Programs and Community Support',
  description: 'Neileich helps children and families in Lakewood build lasting connections through Torah learning, chessed, recreation, and mentorship.',
}

const routeMeta = {
  '/': defaultMeta,
  '/about': {
    title: 'Our Mission | Neileich Lakewood Commons',
    description: 'Learn how Neileich nurtures youth, strengthens families, and builds belonging in the Lakewood Commons community.',
  },
  '/communities': {
    title: 'Our Communities | Neileich',
    description: 'Find your Neileich community. Explore the neighborhoods bringing Torah learning, chessed, and youth programs close to home.',
  },
  '/gallery': {
    title: 'Photo Gallery | Neileich',
    description: 'See Neileich in action through photos of Torah learning, recreation, and time with the Rav.',
  },
  '/legacy': {
    title: 'Legacy Giving | Neileich',
    description: 'Learn about the Frumit Rennert Legacy Youth Fund and Neileich’s memorial dedications.',
  },
  '/stories': {
    title: 'Community Stories | Neileich',
    description: 'Read program announcements and firsthand updates from Neileich communities.',
  },
  '/programs': {
    title: 'Programs | Neileich Lakewood Commons',
    description: 'Explore Neileich programs for Torah learning, Shabbos, Yom Tov, recreation, chessed, libraries, trips, and family connection.',
  },
  '/parnas-hayom': {
    title: 'Parnas Hayom | Neileich Lakewood Commons',
    description: 'Sponsor a meaningful day of Neileich programming and share a dedication in support of the community.',
  },
  '/around-the-commons': {
    title: 'Around the Commons | Neileich Lakewood Commons',
    description: 'The Around the Commons newsletter editor for authorized administrators.',
  },
  '/around-the-commons/photos': {
    title: 'Manage Photos | Neileich',
    description: 'Gallery management for Neileich administrators.',
  },
  '/around-the-commons/login': {
    title: 'Sign in to Around the Commons | Neileich',
    description: 'Administrator sign-in for the Around the Commons newsletter editor.',
  },
  '/donate': {
    title: 'Donate | Neileich Lakewood Commons',
    description: 'Support Neileich with a secure donation to help children and families thrive in the Lakewood Commons community.',
  },
  '/contact': {
    title: 'Contact | Neileich Lakewood Commons',
    description: 'Contact Neileich Lakewood Commons for program questions, registration, donations, and community support.',
  },
  '/privacy-policy': {
    title: 'Privacy Policy | Neileich Lakewood Commons',
    description: 'Read the Neileich Lakewood Commons privacy policy.',
  },
  '/terms': {
    title: 'Terms and Conditions | Neileich Lakewood Commons',
    description: 'Read the Neileich Lakewood Commons terms and conditions.',
  },
}

function setMetaAttribute(selector, attribute, value) {
  const element = document.head.querySelector(selector)
  if (element) element.setAttribute(attribute, value)
}

export default function RouteMeta() {
  const { hash, pathname } = useLocation()
  const normalizedPathname = pathname === '/' ? '/' : pathname.replace(/\/$/, '')
  const meta = routeMeta[normalizedPathname] || defaultMeta
  const canonicalUrl = `${siteUrl}${normalizedPathname === '/' ? '/' : normalizedPathname}`

  useEffect(() => {
    document.title = meta.title
    setMetaAttribute('meta[name="description"]', 'content', meta.description)
    setMetaAttribute('link[rel="canonical"]', 'href', canonicalUrl)
    setMetaAttribute('meta[property="og:title"]', 'content', meta.title)
    setMetaAttribute('meta[property="og:description"]', 'content', meta.description)
    setMetaAttribute('meta[property="og:url"]', 'content', canonicalUrl)
    setMetaAttribute('meta[name="twitter:title"]', 'content', meta.title)
    setMetaAttribute('meta[name="twitter:description"]', 'content', meta.description)
  }, [canonicalUrl, meta.description, meta.title])

  useEffect(() => {
    const target = hash && document.getElementById(hash.slice(1))
    if (target) {
      target.scrollIntoView()
    } else if (!hash) {
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
  }, [hash, pathname])

  return null
}
