import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

import { getPageSeo } from '../siteSeo.js'

export default function RouteMeta() {
  const { hash, pathname } = useLocation()
  useEffect(() => {
    const { title, tags, jsonLd } = getPageSeo(pathname)
    document.title = title
    for (const [tag, key, name, attribute, value] of tags) {
      document.head.querySelector(`${tag}[${key}="${name}"]`)?.setAttribute(attribute, value)
    }
    const structuredData = document.getElementById('page-structured-data')
    if (structuredData) structuredData.textContent = JSON.stringify(jsonLd)
  }, [pathname])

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
