import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { MarketingIntro } from './MarketingPages'
import './Gallery.css'

const photos = [
  {
    src: '/programs/rav-and-bochurim.jpg',
    title: 'Time with the Rav',
    alt: 'Boys gathered around the Rav in shul',
    width: 1228,
    height: 857,
  },
  {
    src: '/programs/chavrusa.jpg',
    title: 'Learning together',
    alt: 'A boy and an adult learning from an open sefer',
    width: 483,
    height: 370,
  },
  {
    src: '/programs/basketball.jpg',
    title: 'On the basketball court',
    alt: 'Boys playing basketball outdoors',
    width: 519,
    height: 481,
  },
]

export default function Gallery() {
  const [publishedPhotos, setPublishedPhotos] = useState([])
  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/photos/gallery', { signal: controller.signal })
      .then(response => response.ok ? response.json() : null)
      .then(result => { if (!controller.signal.aborted && Array.isArray(result?.photos)) setPublishedPhotos(result.photos) })
      .catch(() => {})
    return () => controller.abort()
  }, [])
  return (
    <div className="marketing">
      <MarketingIntro label="Neileich in action" title="Photo Gallery">
        A look at Torah learning, recreation, and the relationships that bring children back to the shul.
      </MarketingIntro>
      <div className="container gallery-content">
        <ul className="gallery-grid">
          {[...photos, ...publishedPhotos].map(({ src, title, alt, width, height }) => (
            <li key={src}>
              <figure>
                <img src={src} alt={alt} width={width} height={height} loading="lazy" />
                <figcaption>{title}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
        <Link to="/programs" className="marketing-text-link">
          Explore our programs <span aria-hidden="true">→</span>
        </Link>
      </div>
    </div>
  )
}
