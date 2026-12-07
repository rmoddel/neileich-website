import { Link } from 'react-router-dom'
import { MarketingIntro } from './MarketingPages'

export default function About() {
  return (
    <div className="marketing">
      <MarketingIntro label="Our mission" title="Every child has a place in the kehila.">
        Neileich gives children in Lakewood Commons a place in their shul and kehilla through Torah learning, chessed, activities, and time with caring adults.
      </MarketingIntro>
      <section className="marketing-section">
        <div className="container marketing-reading">
          <h2>How Neileich began</h2>
          <p>Rav Aryeh Sherwinter shlit”a founded Neileich in Lakewood Commons under the guidance and with the bracha of Hagaon Harav Reuvain Feinstein shlit”a. It started with Binareinu Night Seder. Over time, Neileich added Shabbos and Yom Tov programs, girls’ chessed, neighborhood libraries, trips, and mentorship.</p>
          <h2>What children find here</h2>
          <p>Children get to learn with friends, help their neighbors, and spend time with adults who know them. As they get older, those relationships give them someone to talk to about yeshiva, work, and what comes next.</p>
          <p>Neileich is a project of Bais Medrash of Lakewood Commons, a registered 501(c)(3) organization. EIN 26-4527675.</p>
          <div className="marketing-actions">
            <Link to="/programs" className="marketing-button">Explore our programs</Link>
            <Link to="/affiliates" className="marketing-text-link">See the affiliates <span aria-hidden="true">→</span></Link>
          </div>
        </div>
      </section>
    </div>
  )
}
