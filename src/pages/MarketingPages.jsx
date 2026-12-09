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
        It started with Night Seder in Lakewood Commons. Other kehillos have since made the idea their own.
      </MarketingIntro>
      <section className="marketing-section">
        <div className="container">
          <p className="marketing-photo-disclaimer">The images below are placeholders. We’ll add photos of each kehilla as they come in.</p>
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
            <p>The {affiliate.name} kehilla has made the Neileich approach its own.</p>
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
      <MarketingIntro label="Legacy giving" title="Give in someone’s memory.">
        Help make Torah learning and chessed part of a child’s week in memory of someone you love.
      </MarketingIntro>
      <section className="marketing-section">
        <div className="container marketing-reading">
          <h2>The Frumit Rennert Legacy Youth Fund</h2>
          <p>Mrs. Frumit Rennert a”h was a beloved member of Lakewood Commons. She put it simply.</p>
          <blockquote>“Kids are not in the way. They are the way.”</blockquote>
          <p>The fund in her memory helps other kehillos start their own youth programs, so more children can learn, make friends, and get to know caring adults close to home.</p>
        </div>
      </section>
      <section className="marketing-section marketing-warm" id="memorial-dedications">
        <div className="container">
          <h2>Memorial dedications</h2>
          <p className="marketing-lead">Ask us how to dedicate a learning or chessed program in memory of a loved one.</p>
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
        Read what’s happening in Lakewood Commons and the kehillos that have made the Neileich approach their own.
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
