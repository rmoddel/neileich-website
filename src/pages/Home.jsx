import { Link } from 'react-router-dom'
import { AffiliateList } from './MarketingPages'
import { affiliateDescription } from './marketingContent'
import './Marketing.css'

const programHighlights = [
  { title: 'Torah learning', text: 'Boys learn with chavrusos and Rebbeim at Night Seder and on Shabbos, then celebrate what they’ve learned at siyumim.' },
  { title: 'Time with friends', text: 'There’s a book to borrow, a game to join, or a trip to look forward to.' },
  { title: 'Chessed and support', text: 'Through Hearts & Palms, girls lend a hand to local families. Mentors are there when older children face decisions about yeshiva or work.' },
]

export default function Home() {
  return (
    <div className="marketing">
      <section className="marketing-hero">
        <div className="container marketing-hero-grid">
          <div className="marketing-hero-copy">
            <p className="marketing-kicker">Neileich · Lakewood, New Jersey</p>
            <h1>Building<br />belonging.</h1>
            <p>At Neileich in Lakewood Commons, children find friends to learn with and adults who take the time to get to know them.</p>
            <div className="marketing-actions">
              <Link to="/donate" className="marketing-button">Support Neileich <span aria-hidden="true">→</span></Link>
              <Link to="/programs" className="marketing-text-link">Explore our programs <span aria-hidden="true">→</span></Link>
            </div>
          </div>
          <figure className="marketing-hero-photo">
            <img src="/programs/learning-circle.jpg" alt="Boys learning together at a Neileich program" fetchPriority="high" />
          </figure>
        </div>
      </section>
      <section className="marketing-section" id="mission">
        <div className="container marketing-split">
          <div>
            <p className="marketing-kicker">Our mission</p>
            <h2>A place for every child.</h2>
          </div>
          <div>
            <p>It began with Night Seder. Boys came to learn with their friends, and Rebbeim got to know them. That connection is still at the heart of what Neileich does.</p>
            <Link to="/about" className="marketing-text-link">Read our mission <span aria-hidden="true">→</span></Link>
          </div>
        </div>
      </section>
      <section className="marketing-section marketing-warm" id="programs">
        <div className="container">
          <h2>What your support makes possible</h2>
          <div className="marketing-program-grid">
            {programHighlights.map((program) => (
              <article className="marketing-program" key={program.title}>
                <h3>{program.title}</h3>
                <p>{program.text}</p>
              </article>
            ))}
          </div>
          <div className="marketing-actions">
            <Link to="/programs" className="marketing-text-link">View all programs <span aria-hidden="true">→</span></Link>
            <Link to="/gallery" className="marketing-text-link">View the photo gallery <span aria-hidden="true">→</span></Link>
          </div>
        </div>
      </section>
      <section className="marketing-section">
        <div className="container">
          <h2>Neileich affiliates</h2>
          <p>{affiliateDescription}</p>
          <AffiliateList />
          <Link to="/affiliates" className="marketing-text-link">Explore the affiliates <span aria-hidden="true">→</span></Link>
        </div>
      </section>
      <section className="marketing-section marketing-dark">
        <div className="container marketing-split">
          <div>
            <p className="marketing-kicker">Legacy giving</p>
            <h2>The Frumit Rennert Legacy Youth Fund</h2>
          </div>
          <div>
            <p>The fund helps other kehillos start programs of their own. You can also ask about a dedication in memory of Mrs. Faiga Japha a”h or Mrs. Miriam Weiss a”h.</p>
            <Link to="/legacy" className="marketing-text-link">Explore legacy giving <span aria-hidden="true">→</span></Link>
          </div>
        </div>
      </section>
      <section className="marketing-section">
        <div className="container marketing-split">
          <div>
            <h2>Stories from our communities</h2>
          </div>
          <div>
            <p>Read what kehillos have shared with us, from extra Rebbeim at Hearthstone’s Night Seder to a Homework Kollel in Yesodei.</p>
            <Link to="/stories" className="marketing-text-link">Read the stories <span aria-hidden="true">→</span></Link>
          </div>
        </div>
      </section>
      <section className="marketing-section marketing-warm">
        <div className="container marketing-split">
          <h2>Help keep it going.</h2>
          <div>
            <p>Help keep programs going in Lakewood Commons and give other kehillos a hand getting started.</p>
            <div className="marketing-actions">
              <Link to="/donate" className="marketing-button">Make a donation <span aria-hidden="true">→</span></Link>
              <Link to="/contact" className="marketing-text-link">Discuss a gift <span aria-hidden="true">→</span></Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
