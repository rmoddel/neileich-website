import { Link } from 'react-router-dom'
import './Footer.css'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-content">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link to="/" className="footer-wordmark">Neileich</Link>
            <p>Building belonging. Strengthening the kehila.</p>
            <p>A project of Bais Medrash of Lakewood Commons, a registered 501(c)(3). EIN 26-4527675.</p>
          </div>

          <nav className="footer-column" aria-label="Explore Neileich">
            <h2>Explore</h2>
            <Link to="/about">Our Mission</Link>
            <Link to="/programs">Programs</Link>
            <Link to="/communities">Communities</Link>
            <Link to="/gallery">Photo Gallery</Link>
            <Link to="/stories">No Kid Left Behind</Link>
          </nav>

          <nav className="footer-column" aria-label="Support Neileich">
            <h2>Give</h2>
            <Link to="/donate">Make a Donation</Link>
            <Link to="/legacy">Legacy Giving</Link>
            <Link to="/parnas-hayom">Parnas Hayom</Link>
          </nav>

          <div className="footer-column">
            <h2>Connect</h2>
            <a href="mailto:info@neileich.org">info@neileich.org</a>
            <address>44 Coles Way<br />Lakewood, NJ 08701</address>
            <Link to="/contact">Contact Us</Link>
            <Link to="/around-the-commons">ATC Newsletter</Link>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} Neileich</p>
          <nav aria-label="Site policies">
            <Link to="/privacy-policy">Privacy Policy</Link>
            <Link to="/terms">Terms and Conditions</Link>
          </nav>
          <p>Text STOP to opt out. Text HELP for help. Message and data rates may apply.</p>
        </div>
      </div>
    </footer>
  )
}
