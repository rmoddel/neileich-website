import { Link } from 'react-router-dom'
import { AffiliateList } from './MarketingPages'
import { affiliateDescription } from './marketingContent'
import './Marketing.css'

const programHighlights = [
  { title: 'Torah learning', text: 'Night Seder, Shabbos learning, and siyumim give boys a place to grow in Torah with Rebbeim and friends.' },
  { title: 'Activities and friendships', text: 'Libraries, trips, sports, and Yom Tov programs bring children together outside of school.' },
  { title: 'Chessed and support', text: 'Girls help local families through Hearts & Palms. Mentors help young people navigate decisions about yeshiva and work.' },
]

export default function Home() {
  return (
    <div className="marketing">
      <section className="marketing-hero">
        <div className="container marketing-hero-grid">
          <div className="marketing-hero-copy">
            <p className="marketing-kicker">Neileich · Lakewood, New Jersey</p>
            <h1>Building<br />belonging.</h1>
            <p>From Night Seder to chessed and mentorship, Neileich helps children find their place in the kehila.</p>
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
            <p>Neileich began in Lakewood Commons with a simple idea. When children have a place to go, friends to learn and grow with, and adults who know them by name, the whole kehila grows stronger.</p>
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
            <p>The fund helps more neighborhoods bring Neileich to their communities. Explore the fund and the memorial dedications honoring Mrs. Faiga Japha a”h and Mrs. Miriam Weiss a”h.</p>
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
            <p>Read updates from the kehilas bringing Neileich programs to their neighborhoods.</p>
            <Link to="/stories" className="marketing-text-link">Read the stories <span aria-hidden="true">→</span></Link>
          </div>
        </div>
      </section>
      <section className="marketing-section marketing-warm">
        <div className="container marketing-split">
          <h2>Partner with Neileich.</h2>
          <div>
            <p>Help sustain the programs families count on and bring Neileich to more communities.</p>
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
