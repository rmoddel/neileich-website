import { Link } from 'react-router-dom'
import { communities, episodes } from './marketingContent'
import './Marketing.css'

export function MarketingIntro({ label, title, children }) {
  return (
    <header className="marketing-intro">
      <div className="container">
        {label && <p className="marketing-kicker">{label}</p>}
        <h1>{title}</h1>
        <p>{children}</p>
      </div>
    </header>
  )
}

export function CommunityList({ showPhotos = false }) {
  return (
    <ul className={showPhotos ? 'marketing-community-grid marketing-community-photos' : 'marketing-community-grid'}>
      {communities.map(({ name, description, address, rabbi, image }) => (
        <li key={name}>
          {showPhotos && <img src={image} alt="" width="640" height="400" loading="lazy" />}
          <div>
            <p>{description}</p>
            <h3>{name}</h3>
            {rabbi && <p>{rabbi}</p>}
            {address && <address>{address}</address>}
          </div>
        </li>
      ))}
    </ul>
  )
}

export function Communities() {
  return (
    <div className="marketing">
      <MarketingIntro label="Our communities" title="Neileich, close to home.">
        Neileich began in Lakewood Commons. Today, {communities.length} communities bring its programs to children and families close to home.
      </MarketingIntro>
      <section className="marketing-section">
        <div className="container">
          <h2>Find your community</h2>
          <p className="marketing-lead">Illustrative images are shown while community photos are being collected.</p>
          <CommunityList showPhotos />
          <Link className="marketing-text-link" to="/contact">Ask about local programs <span aria-hidden="true">→</span></Link>
        </div>
      </section>
    </div>
  )
}

export function Legacy() {
  return (
    <div className="marketing">
      <MarketingIntro label="Legacy giving" title="A legacy for the next generation.">
        Honor a loved one through Torah learning, chessed, and opportunities for children to belong.
      </MarketingIntro>
      <section className="marketing-section">
        <div className="container marketing-reading">
          <h2>The Frumit Rennert Legacy Youth Fund</h2>
          <p>Mrs. Frumit Rennert a”h was a cherished member of Lakewood Commons whose warmth and dedication helped shape the kehila. Her words captured a conviction that still guides Neileich.</p>
          <blockquote>“Kids are not in the way. They are the way.”</blockquote>
          <p>The fund carries her legacy forward by helping more neighborhoods bring Neileich to their communities. It supports the work of creating places where children can learn Torah, develop friendships, and build relationships with caring adults close to home.</p>
        </div>
      </section>
      <section className="marketing-section marketing-warm" id="memorial-dedications">
        <div className="container">
          <h2>Memorial dedications</h2>
          <p className="marketing-lead">A dedication can help make a learning program, a chessed opportunity, or another part of a child’s week possible.</p>
          <div className="marketing-memorial-grid">
            <article>
              <p className="marketing-kicker">In loving memory</p>
              <h3>Mrs. Faiga Japha a”h</h3>
              <Link className="marketing-text-link" to="/contact" aria-label="Ask about a dedication in memory of Mrs. Faiga Japha">Ask about a dedication <span aria-hidden="true">→</span></Link>
            </article>
            <article>
              <p className="marketing-kicker">In loving memory</p>
              <h3>Mrs. Miriam Weiss a”h</h3>
              <Link className="marketing-text-link" to="/contact" aria-label="Ask about a dedication in memory of Mrs. Miriam Weiss">Ask about a dedication <span aria-hidden="true">→</span></Link>
            </article>
          </div>
        </div>
      </section>
    </div>
  )
}

export function Stories() {
  return (
    <div className="marketing">
      <MarketingIntro label="A Neileich series" title="No Kid Left Behind">
        A written series on the everyday ways a kehila can help every child feel known, supported, and included.
      </MarketingIntro>
      <section className="marketing-section">
        <div className="container">
          <h2>Read the episodes</h2>
          <div className="marketing-program-grid">
            {episodes.map((episode, index) => (
              <article className="marketing-program" key={episode.title}>
                <p className="marketing-kicker">Episode {index + 1}</p>
                <h3>{episode.title}</h3>
                <p>{episode.text}</p>
              </article>
            ))}
          </div>
          <Link className="marketing-text-link" to="/programs">Explore Neileich’s programs <span aria-hidden="true">→</span></Link>
        </div>
      </section>
    </div>
  )
}
