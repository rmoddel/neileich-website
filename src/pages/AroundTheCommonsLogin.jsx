import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { MarketingIntro } from './MarketingPages'
import './AroundTheCommonsLogin.css'

export default function AroundTheCommonsLogin() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const managePhotos = params.get('next') === 'photos'
  const nextPage = managePhotos ? '/around-the-commons/photos' : '/around-the-commons'
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [visible, setVisible] = useState(false)
  const [loading, setLoading] = useState(false)
  const [checking, setChecking] = useState(true)
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    fetch('/api/newsletter/session', { credentials: 'same-origin', cache: 'no-store' })
      .then(response => { if (response.ok && active) navigate(nextPage, { replace: true }) })
      .catch(() => {})
      .finally(() => { if (active) setChecking(false) })
    return () => { active = false }
  }, [navigate, nextPage])
  async function submit(event) {
    event.preventDefault()
    setLoading(true); setError('')
    try {
      const response = await fetch('/api/around-the-commons/auth/login', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username, password }) })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data.error || 'Sign-in is unavailable. Please try again.')
      setPassword('')
      navigate(managePhotos ? nextPage : data.redirect || nextPage, { replace: true })
    } catch (cause) { setError(cause.message) }
    finally { setLoading(false) }
  }
  return <div className="marketing atc-login-page">
    <MarketingIntro label="Newsletter editor" title="Around the Commons">
      {managePhotos
        ? 'Sign in to manage the Neileich photo gallery.'
        : 'Sign in to prepare and approve the Lakewood Commons newsletter.'}
    </MarketingIntro>
    <div className="container atc-login-shell">
    <section className="atc-login-card" aria-labelledby="atc-sign-in">
      <h2 id="atc-sign-in">Sign in</h2>
      {checking ? <p className="atc-login-check">Checking your session…</p> : <form onSubmit={submit}>
        <label htmlFor="atc-username">Username</label>
        <input id="atc-username" name="username" autoComplete="username" value={username} onChange={event => setUsername(event.target.value)} required />
        <label htmlFor="atc-password">Password</label>
        <div className="atc-password-field"><input id="atc-password" name="password" type={visible ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} required /><button type="button" onClick={() => setVisible(value => !value)} aria-label={visible ? 'Hide password' : 'Show password'}>{visible ? 'Hide' : 'Show'}</button></div>
        {error && <p className="atc-login-error" role="alert">{error}</p>}
        <button className="atc-login-submit" type="submit" disabled={loading}>{loading ? 'Signing in…' : 'Sign in'}</button>
      </form>}
      <p className="atc-login-help">Authorized Neileich administrators only.</p>
    </section>
    </div>
  </div>
}
