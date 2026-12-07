import { useState } from 'react'
import { Link } from 'react-router-dom'
import { sendMessage } from '../utils/sendMessage'
import { getEmailEnvDebugSummary } from '../utils/env'
import { MarketingIntro } from './MarketingPages'
import './Contact.css'

function Contact() {
  const envDebug = import.meta.env.DEV ? getEmailEnvDebugSummary() : null
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
    optIn: ''
  })
  const [submitted, setSubmitted] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    const result = await sendMessage(formData)

    setIsLoading(false)

    if (result.ok) {
      setSubmitted(true)
    } else {
      setError(result.error)
    }
  }

  if (submitted) {
    return (
      <div className="marketing contact-page">
        <div className="container marketing-section">
          <div className="success-message">
            <h1>Thank you for reaching out.</h1>
            <p>Your message has been received. We will get back to you shortly.</p>
            {formData.optIn === 'yes' && (
              <p className="opt-in-confirmation">
                You have opted in to receive text messages from Neileich.
              </p>
            )}
            <Link to="/" className="btn btn-primary">Return Home</Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="marketing contact-page">
      <MarketingIntro title="Contact us">
        Ask us about a program, a gift, or bringing the Neileich approach to your kehilla.
      </MarketingIntro>
      <div className="container marketing-section contact-layout">
        <div className="contact-form-column">
          <h2>Send a message</h2>
          {envDebug && envDebug.missingKeys.length > 0 && (
            <p className="field-disclaimer">
              Local env debug: missing {envDebug.missingKeys.join(', ')}. Vite only loads
              `VITE_` vars from env files at startup, so update `.env.local` and restart `npm run dev`.
            </p>
          )}

          <form className="contact-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="name">Full Name *</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                placeholder="Your full name"
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email Address *</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                placeholder="your@email.com"
              />
            </div>

            <div className="form-group">
              <label htmlFor="phone">Phone Number *</label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                required
                placeholder="(555) 555-5555"
              />
              <p className="field-disclaimer">
                We use your phone number to respond to your inquiry and, only if you opt in
                below, to send text messages from Neileich. No mobile information will be
                shared with third parties.
              </p>
            </div>

            <div className="form-group">
              <label htmlFor="message">Message</label>
              <textarea
                id="message"
                name="message"
                value={formData.message}
                onChange={handleChange}
                rows="4"
                placeholder="How can we help you?"
              />
            </div>

            <div className="form-group opt-in-section">
              <label className="opt-in-label">Text Message Opt-In (Optional)</label>
              <div className="opt-in-disclosure">
                <p>
                  Would you like to opt-in to receive text messages from Neileich? Opt-in is optional.
                  By opting in, you agree to receive recurring messages from Neileich regarding
                  program updates, event notifications, and community announcements. Message frequency
                  varies. Message and data rates may apply.
                </p>
                <p>
                  No mobile information will be shared with third parties. Your consent to
                  receive text messages is not a condition of receiving services from Neileich.
                </p>
                <p>
                  If you need support you can call or text HELP to our support line,
                  visit our website at <Link to="/">neileich.org</Link>, or email us at
                  <a href="mailto:info@neileich.org">info@neileich.org</a>. Reply STOP to any text message you receive from Neileich to opt-out.
                </p>
                <p>
                  For more information, visit our <Link to="/privacy-policy">privacy policy</Link> or
                  our <Link to="/terms">terms and conditions</Link>.
                </p>
              </div>

              <div className="opt-in-choices">
                <label className="radio-label">
                  <input
                    type="radio"
                    name="optIn"
                    value="yes"
                    checked={formData.optIn === 'yes'}
                    onChange={handleChange}
                  />
                  <span>Yes, opt-in to receive text messages</span>
                </label>
                <label className="radio-label">
                  <input
                    type="radio"
                    name="optIn"
                    value="no"
                    checked={formData.optIn === 'no'}
                    onChange={handleChange}
                  />
                  <span>No, I do not wish to receive text messages</span>
                </label>
              </div>
            </div>

            {error && (
              <div className="error-message" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary submit-btn"
              disabled={isLoading}
            >
              {isLoading ? 'Sending…' : 'Send message'}
            </button>
          </form>
        </div>

        <aside className="contact-info" aria-labelledby="contact-details">
          <h2 id="contact-details">Email and mail</h2>
          <div className="contact-methods">
            <div className="contact-method">
              <strong>Email</strong>
              <p><a href="mailto:info@neileich.org">info@neileich.org</a></p>
            </div>
            <div className="contact-method">
              <strong>Mailing Address</strong>
              <p>Bais Medrash of Lakewood Commons</p>
              <p>44 Coles Way</p>
              <p>Lakewood, NJ 08701</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}

export default Contact
