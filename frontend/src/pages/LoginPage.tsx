import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { api } from '../api'
import { ApiError } from '../api/client'
import type { DemoStatus } from '../api/types'
import { useAuth } from '../auth/AuthContext'
import { BrandMark } from '../components/BrandMark'
import { Field } from '../components/ui'
import { describeError } from '../lib/errors'
import { clearIntroFlag, markIntroPending } from '../lib/intro'

const DEMO_USERS = [
  ['planner@blockplanner.test', 'Planner: runs, approves and publishes plans'],
  ['admin@blockplanner.test', 'Administrator'],
  ['engg@blockplanner.test', 'Engineering department user'],
  ['trd@blockplanner.test', 'Traction Distribution department user'],
  ['snt@blockplanner.test', 'Signal and Telecom department user'],
  ['viewer@blockplanner.test', 'Viewer: read-only'],
]

export function LoginPage() {
  const { user, login, demoLogin } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/dashboard'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<unknown>(null)
  const [busy, setBusy] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [capsLock, setCapsLock] = useState(false)
  const [demo, setDemo] = useState<DemoStatus | null>(null)
  const [demoRetrying, setDemoRetrying] = useState(false)

  // Ask the server whether it offers the one-click, read-only demo. Free-tier hosts (such as
  // Render) can sleep when idle, so retry transient network/5xx failures in the background.
  useEffect(() => {
    const delays = [3000, 6000, 10000]
    let cancelled = false
    let timer: ReturnType<typeof setTimeout> | undefined

    const check = async (attempt: number) => {
      try {
        const status = await api.demoStatus()
        if (!cancelled) {
          setDemo(status)
          setDemoRetrying(false)
        }
      } catch (e) {
        if (cancelled) return
        const transient = !(e instanceof ApiError) || e.status === 0 || e.status >= 500
        if (transient && attempt < delays.length) {
          setDemoRetrying(true)
          timer = setTimeout(() => {
            void check(attempt + 1)
          }, delays[attempt])
        } else {
          setDemoRetrying(false)
        }
      }
    }

    void check(0)
    return () => {
      cancelled = true
      if (timer !== undefined) clearTimeout(timer)
    }
  }, [])

  if (user) return <Navigate to={from} replace />

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setError(null)
    markIntroPending() // set before signing in: the page changes as soon as the session exists
    try {
      await login(email.trim(), password)
      navigate(from, { replace: true })
    } catch (e) {
      clearIntroFlag()
      setError(e)
      setBusy(false)
    }
  }

  const tryDemo = async () => {
    setBusy(true)
    setError(null)
    markIntroPending()
    try {
      await demoLogin()
      navigate(from, { replace: true })
    } catch (e) {
      clearIntroFlag()
      setError(e)
      setBusy(false)
    }
  }

  const message =
    error instanceof ApiError && error.title === 'invalid_credentials'
      ? 'That email and password do not match.'
      : error
        ? describeError(error)
        : ''

  return (
    <div className="login-shell">
      <aside className="login-hero" aria-label="About MARG SANYOG">
        <div className="login-hero-grid" aria-hidden="true" />
        <div className="login-hero-glow" aria-hidden="true" />

        <div className="login-hero-top">
          <div className="brand login-brand-light">
            <BrandMark />
            <span>MARG SANYOG</span>
          </div>
          <span className="login-pill">Simulation</span>
        </div>

        <div className="login-hero-body">
          <p className="login-eyebrow">Railway Maintenance Block Planner</p>
          <h2 className="login-hero-title">Coordinate every block. Keep trains moving.</h2>
          <p className="login-hero-copy">
            Bring Engineering, Traction Distribution, and Signal &amp; Telecom requests into one optimized closure
            window—scheduled when the least traffic runs.
          </p>

          <div className="corridor-preview" aria-hidden="true">
            <div className="corridor-head">
              <span className="corridor-title">Corridor schedule preview</span>
              <span className="corridor-window">Low-traffic window · 01:00 – 04:30</span>
            </div>
            <svg viewBox="0 0 420 128" className="corridor-svg" role="presentation">
              <defs>
                <linearGradient id="winGlow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f2a900" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#f2a900" stopOpacity="0.04" />
                </linearGradient>
              </defs>
              <rect x="148" y="8" width="144" height="108" rx="8" fill="url(#winGlow)" stroke="#f2a900" strokeOpacity="0.4" strokeDasharray="4 4" />
              <line x1="60" y1="28" x2="404" y2="28" stroke="rgba(255,255,255,0.16)" strokeWidth="2" strokeDasharray="6 6" />
              <line x1="60" y1="64" x2="404" y2="64" stroke="rgba(255,255,255,0.16)" strokeWidth="2" strokeDasharray="6 6" />
              <line x1="60" y1="100" x2="404" y2="100" stroke="rgba(255,255,255,0.16)" strokeWidth="2" strokeDasharray="6 6" />

              <text x="12" y="33" fill="rgba(255,255,255,0.75)" fontSize="12" fontWeight="700">A – B</text>
              <text x="12" y="69" fill="rgba(255,255,255,0.75)" fontSize="12" fontWeight="700">B – C</text>
              <text x="12" y="105" fill="rgba(255,255,255,0.75)" fontSize="12" fontWeight="700">C – D</text>

              <rect x="156" y="18" width="128" height="20" rx="6" fill="rgba(242,169,0,0.18)" stroke="#f2a900" strokeWidth="1.2" />
              <rect x="160" y="21" width="52" height="14" rx="4" fill="#3b82f6" />
              <rect x="216" y="21" width="38" height="14" rx="4" fill="#f2a900" />
              <rect x="258" y="21" width="22" height="14" rx="4" fill="#22c55e" />

              <rect x="172" y="54" width="110" height="20" rx="6" fill="rgba(59,130,246,0.18)" stroke="#60a5fa" strokeWidth="1.2" />
              <rect x="176" y="57" width="60" height="14" rx="4" fill="#3b82f6" />
              <rect x="240" y="57" width="38" height="14" rx="4" fill="#22c55e" />

              <rect x="156" y="90" width="96" height="20" rx="6" fill="rgba(242,169,0,0.16)" stroke="#fbbf24" strokeWidth="1.2" />
              <rect x="160" y="93" width="44" height="14" rx="4" fill="#f2a900" />
              <rect x="208" y="93" width="40" height="14" rx="4" fill="#3b82f6" />
            </svg>
            <div className="corridor-legend">
              <span><i style={{ background: '#3b82f6' }} />ENGG</span>
              <span><i style={{ background: '#f2a900' }} />TRD</span>
              <span><i style={{ background: '#22c55e' }} />S&amp;T</span>
            </div>
          </div>
        </div>

        <div className="login-hero-stats">
          <div>
            <strong>3 Depts</strong>
            <span>Unified blocks</span>
          </div>
          <div>
            <strong>CP-SAT</strong>
            <span>Constraint solver</span>
          </div>
          <div>
            <strong>Verified</strong>
            <span>Human approval</span>
          </div>
        </div>
      </aside>

      <main className="login-panel">
        <div className="login-card">
          <div className="login-mobile-brand">
            <div className="brand brand-large">
              <BrandMark />
              <span>MARG SANYOG</span>
            </div>
            <span className="login-pill login-pill-dark">Simulation</span>
          </div>

          <h1 className="login-title">Welcome back</h1>
          <p className="muted login-lead">Sign in to plan, review and publish railway blocks.</p>

          {demo?.enabled ? (
            <>
              <div className="demo-box">
                <div className="demo-box-copy">
                  <strong>Just looking around?</strong>
                  <span>Explore every page with a read-only demo account — no password needed.</span>
                </div>
                <button type="button" className="btn btn-accent btn-block" onClick={tryDemo} disabled={busy}>
                  {busy ? 'Opening the demo...' : 'Try the demo (read-only)'}
                </button>
              </div>
              <div className="login-divider">
                <span>or sign in with your account</span>
              </div>
            </>
          ) : (
            demoRetrying && (
              <p className="muted login-waking" role="status">
                Waking up the server to check one-click demo access...
              </p>
            )
          )}

          <form onSubmit={submit} noValidate>
            <Field label="Email">
              <input
                type="email"
                autoComplete="username"
                placeholder="you@blockplanner.test"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={error ? true : undefined}
                required
                autoFocus
              />
            </Field>
            <Field label="Password">
              <div className="password-input-wrap">
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyUp={(e) => setCapsLock(e.getModifierState('CapsLock'))}
                  onBlur={() => setCapsLock(false)}
                  aria-invalid={error ? true : undefined}
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((v) => !v)}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </Field>

            {capsLock && (
              <div className="alert alert-warn" role="status">
                Caps Lock is on.
              </div>
            )}
            {message && (
              <div className="alert alert-error" role="alert">
                {message}
              </div>
            )}

            <button type="submit" className="btn btn-primary btn-block login-submit" disabled={busy || !email || !password}>
              {busy ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <p className="login-back">
            <Link to="/">← Back to the homepage</Link>
          </p>

          {!demo?.enabled && (
            <details className="demo-users">
              <summary>Demo users (created by the seed script)</summary>
              <ul>
                {DEMO_USERS.map(([address, label]) => (
                  <li key={address}>
                    <button type="button" className="link" onClick={() => setEmail(address)}>
                      {address}
                    </button>
                    <span className="muted"> {label}</span>
                  </li>
                ))}
              </ul>
              <p className="muted">Everyone uses the password you chose for SEED_PASSWORD.</p>
            </details>
          )}
        </div>
      </main>
    </div>
  )
}
