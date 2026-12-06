import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { zelleDonationEmail } from '../donationOptions'
import './Header.css'

function Header() {
  const [openMenu, setOpenMenu] = useState(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const closeNavigation = () => {
    setMobileOpen(false)
    setOpenMenu(null)
  }
  const toggleMenu = (menu) => setOpenMenu((currentMenu) => (currentMenu === menu ? null : menu))

  return (
    <header className="header">
      <div className="container header-content">
        <Link to="/" className="logo" onClick={closeNavigation}>
          <img src="/logo-english.png" alt="Neileich Lakewood Commons" className="logo-image" />
        </Link>
        <button
          type="button"
          className="mobile-nav-toggle"
          aria-controls="main-navigation"
          aria-expanded={mobileOpen}
          onClick={() => mobileOpen ? closeNavigation() : setMobileOpen(true)}
        >
          {mobileOpen ? 'Close menu' : 'Menu'}
        </button>
        <nav id="main-navigation" className={mobileOpen ? 'nav nav-open' : 'nav'} aria-label="Main navigation">
          <NavLink to="/about" onClick={closeNavigation}>Our Mission</NavLink>
          <NavLink to="/programs" onClick={closeNavigation}>Programs</NavLink>
          <NavLink to="/communities" onClick={closeNavigation}>Communities</NavLink>
          <NavLink to="/legacy" onClick={closeNavigation}>Legacy</NavLink>
          <NavLink to="/stories" onClick={closeNavigation}>Stories</NavLink>
          <NavLink to="/gallery" onClick={closeNavigation}>Gallery</NavLink>
          <NavLink to="/around-the-commons" onClick={closeNavigation}>ATC Newsletter</NavLink>
          <NavLink to="/parnas-hayom" onClick={closeNavigation}>Parnas Hayom</NavLink>
          <NavLink to="/contact" onClick={closeNavigation}>Contact</NavLink>
          <div className="nav-menu donate-menu">
            <button type="button" className="header-donate-button" aria-expanded={openMenu === 'donate'} aria-controls="donate-menu" onClick={() => toggleMenu('donate')}>
              Donate Now
            </button>
            {openMenu === 'donate' && (
              <div id="donate-menu" className="header-donate-options" role="region" aria-label="Donation options">
                <a className="header-donate-option" href="https://secure.cardknox.com/neileich" target="_blank" rel="noreferrer">
                  <span className="header-donate-mark header-donate-mark-sola" aria-hidden="true">
                    <img src="/sola.svg" alt="" />
                  </span>
                  <span className="header-donate-copy">
                    <span className="header-donate-title">Donate by Credit Card</span>
                  </span>
                </a>

                <Link className="header-donate-option" to="/donate#zelle" onClick={closeNavigation}>
                  <span className="header-donate-mark" aria-hidden="true">Zelle</span>
                  <span className="header-donate-copy">
                    <span className="header-donate-title">Donate by Zelle</span>
                    <span className="header-zelle-address">{zelleDonationEmail}</span>
                  </span>
                </Link>

                <section className="header-daf-section" aria-labelledby="header-daf-heading">
                  <p id="header-daf-heading" className="header-daf-heading">Give through your donor-advised fund</p>
                  <p className="header-daf-description">Choose your fund to continue.</p>
                  <div className="header-daf-icons">
                    <a className="header-daf-icon header-daf-icon-donors-fund" href="https://thedonorsfund.org/donate/NEILECH-p7711855057422424/264527675" target="_blank" rel="noreferrer" aria-label="Donate through The Donors Fund">
                      <img src="/thedonorsfund.svg" alt="The Donors Fund" />
                    </a>

                    <a className="header-daf-icon header-daf-icon-pledger" href="https://org.pledgercharitable.org/ChargeCard?ein=264527675A&camp=" target="_blank" rel="noreferrer" aria-label="Donate through Pledger">
                      <img src="/pledgerlogo.png" alt="Pledger" />
                    </a>

                    <a className="header-daf-icon header-daf-icon-ojc" href="https://secure.ojccardpaymentsite.org/MQAAADYAAAAxAAAANAAAADgAAAA=" target="_blank" rel="noreferrer" aria-label="Donate through OJC">
                      <img src="https://secure.ojccardpaymentsite.org/images/logo.svg" alt="" />
                    </a>

                    <a className="header-daf-icon header-daf-icon-matbia" href="https://app.matbia.org/d/00124253052" target="_blank" rel="noreferrer" aria-label="Donate through Matbia">
                      <img src="/matbialogo.svg" alt="" />
                    </a>
                  </div>
                </section>

                <p className="header-donate-note">
                  You can also search your fund for Tax ID <strong>26-4527675</strong> and select <strong>Neileich</strong>.
                </p>
              </div>
            )}
          </div>
        </nav>
      </div>
    </header>
  )
}

export default Header
