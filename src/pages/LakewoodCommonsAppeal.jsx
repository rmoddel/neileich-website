import { Link } from 'react-router-dom'
import { MarketingIntro } from './MarketingPages'

export default function LakewoodCommonsAppeal() {
  return (
    <div className="marketing">
      <MarketingIntro label="Lakewood Commons" title="Help keep Neileich going.">
        We need your help covering the cost of the programs children in Lakewood Commons count on.
      </MarketingIntro>
      <section className="marketing-section">
        <div className="container marketing-split">
          <h2>Give today</h2>
          <div>
            <p>Your gift helps pay for Night Seder, Shabbos programs, and chessed right here in Lakewood Commons.</p>
            <div className="marketing-actions">
              <Link to="/donate#give-by-card" className="marketing-button">Give by card</Link>
              <Link to="/donate#zelle" className="marketing-text-link">Give by Zelle</Link>
            </div>
          </div>
        </div>
      </section>
      <section className="marketing-section marketing-warm">
        <div className="container marketing-split">
          <h2>Sponsor a program</h2>
          <div>
            <p>If you’d like to help cover a specific program, get in touch and we can talk about what’s needed.</p>
            <Link to="/contact" className="marketing-text-link">Discuss a sponsorship</Link>
          </div>
        </div>
      </section>
    </div>
  )
}
