import { Link, useParams } from 'react-router-dom'
import { affiliatePath, affiliates, communityStories } from './marketingContent'
import './Marketing.css'

export function MarketingIntro({ label, title, children }) {
  return (
    <header className="marketing-intro">
      <div className="container">
        {label && <p className="marketing-kicker">{label}</p>}
        <h1>{title}</h1>
        {children && <p>{children}</p>}
      </div>
    </header>
  )
}

export function AffiliateList({ showPhotos = false }) {
  return (
    <ul className={showPhotos ? 'marketing-community-grid marketing-community-photos' : 'marketing-community-grid'}>
      {affiliates.map(({ name, slug, rabbi }) => (
        <li key={slug}>
          <Link className="marketing-affiliate-card" to={affiliatePath(slug)}>
            {showPhotos && <img src={`/communities/${slug}.webp`} alt="" width="512" height="320" loading="lazy" />}
            <div>
              <h3>{name}</h3>
              {rabbi && <p>{rabbi}</p>}
            </div>
          </Link>
        </li>
      ))}
    </ul>
  )
}

export function Affiliates() {
  return (
    <div className="marketing">
      <MarketingIntro title="Neileich Affiliates">
        Neileich began in Lakewood Commons. Today, other kehillos run their own programs based on the Neileich model.
      </MarketingIntro>
      <section className="marketing-section">
        <div className="container">
          <p className="marketing-lead">Illustrative images are shown while community photos are being collected.</p>
          <AffiliateList showPhotos />
          <Link className="marketing-text-link" to="/contact">Ask about local programs</Link>
        </div>
      </section>
    </div>
  )
}

export function Affiliate() {
  const { slug } = useParams()
  const affiliate = affiliates.find(entry => entry.slug === slug)
  const stories = communityStories.filter(story => story.affiliateSlug === slug)

  if (!affiliate) {
    return (
      <div className="marketing">
        <MarketingIntro title="Affiliate not found" />
        <section className="marketing-section">
          <div className="container"><Link to="/affiliates" className="marketing-text-link">View all affiliates</Link></div>
        </section>
      </div>
    )
  }

  return (
    <div className="marketing">
      <MarketingIntro label="Neileich affiliate" title={affiliate.name}>
        {affiliate.rabbi}
      </MarketingIntro>
      <section className="marketing-section">
        <div className="container marketing-split">
          <figure className="marketing-affiliate-photo">
            <img src={`/communities/${affiliate.slug}.webp`} alt="" width="512" height="320" />
            <figcaption>Illustrative image</figcaption>
          </figure>
          <div>
            <p>{affiliate.name} runs its own local programs based on the Neileich model.</p>
            {stories.map(({ title, source, text }) => (
              <article className="marketing-affiliate-update" key={title}>
                <h2>{title}</h2>
                <p className="marketing-kicker">{source}</p>
                <p>{text}</p>
              </article>
            ))}
            <div className="marketing-actions">
              <Link className="marketing-text-link" to="/affiliates">View all affiliates</Link>
              <Link className="marketing-text-link" to="/contact">Ask about local programs</Link>
            </div>
          </div>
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
      <MarketingIntro title="Stories from our communities">
        Program announcements and firsthand updates from Lakewood Commons and Neileich affiliates.
      </MarketingIntro>
      <section className="marketing-section">
        <div className="container">
          <div className="marketing-story-grid">
            {communityStories.map(({ title, source, sourceUrl, text }) => (
              <article key={title}>
                <p className="marketing-kicker">
                  {sourceUrl ? <a href={sourceUrl}>{source}</a> : source}
                </p>
                <h2>{title}</h2>
                <p>{text}</p>
              </article>
            ))}
          </div>
          <Link className="marketing-text-link" to="/programs">Explore Neileich’s programs <span aria-hidden="true">→</span></Link>
        </div>
      </section>
    </div>
  )
}
