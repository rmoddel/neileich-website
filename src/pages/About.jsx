import { Link } from 'react-router-dom'
import { MarketingIntro } from './MarketingPages'

export default function About() {
  return (
    <div className="marketing">
      <MarketingIntro label="Our mission" title="Every child has a place in the kehila.">
        Neileich brings children and families together through Torah learning, chessed, recreation, and mentorship rooted in the neighborhood shul.
      </MarketingIntro>
      <section className="marketing-section">
        <div className="container marketing-reading">
          <h2>How Neileich began</h2>
          <p>Rav Aryeh Sherwinter shlit”a founded Neileich in Lakewood Commons under the guidance and with the bracha of Hagaon Harav Reuvain Feinstein shlit”a. The initiative began with Binareinu Night Seder and grew to include Shabbos and Yom Tov programs, girls’ chessed, neighborhood libraries, trips, and mentorship.</p>
          <h2>What children find here</h2>
          <p>A familiar place to spend an evening. Rebbeim who greet them by name. Opportunities to help others and friendships that grow through learning together. As children get older, those relationships can give them someone to turn to for guidance about yeshiva, work, and other decisions.</p>
          <p>Neileich is a project of Bais Medrash of Lakewood Commons, a registered 501(c)(3) organization. EIN 26-4527675.</p>
          <div className="marketing-actions">
            <Link to="/programs" className="marketing-button">Explore our programs</Link>
            <Link to="/communities" className="marketing-text-link">See our communities <span aria-hidden="true">→</span></Link>
          </div>
        </div>
      </section>
    </div>
  )
}
