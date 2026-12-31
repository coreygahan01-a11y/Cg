import { useState } from 'react'
import { post } from '../lib/api'
import HoneypotField from './HoneypotField.jsx'

const plans = [
  { id: 'free', name: 'Free', note: 'Bi-weekly post' },
  { id: 'individual', name: 'Individual', note: '$15/mo' },
  { id: 'team', name: 'Team', note: '$99/mo' },
]

export default function SubscribeForm({ disabled, disabledMessage }) {
  const [email, setEmail] = useState('')
  const [plan, setPlan] = useState('individual')
  const [honeypot, setHoneypot] = useState('')
  const [status, setStatus] = useState({ state: 'idle' })

  async function handleSubmit(event) {
    event.preventDefault()
    if (disabled) return
    setStatus({ state: 'loading' })
    try {
      await post('/api/subscribe', { email, plan, hp_leave_blank: honeypot })
      setStatus({ state: 'done', plan })
      setEmail('')
    } catch (error) {
      setStatus({ state: 'error', message: error.message })
    }
  }

  return (
    <form className="form" id="subscribe-form" onSubmit={handleSubmit} noValidate>
      <HoneypotField value={honeypot} onChange={setHoneypot} />
      <div className="chip-row" role="radiogroup" aria-label="Subscription plan">
        {plans.map((p) => (
          <button
            type="button"
            key={p.id}
            role="radio"
            aria-checked={plan === p.id}
            className={`chip ${plan === p.id ? 'is-active' : ''}`}
            onClick={() => setPlan(p.id)}
            disabled={disabled}
          >
            <span>{p.name}</span>
            <small>{p.note}</small>
          </button>
        ))}
      </div>

      <div className="field-row">
        <label className="field">
          <span className="field-label">Work email</span>
          <input
            type="email"
            required
            autoComplete="email"
            placeholder="you@clinic.com"
            value={email}
            disabled={disabled}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <button className="btn btn-primary" type="submit" disabled={disabled || status.state === 'loading'}>
          {status.state === 'loading' ? 'Joining…' : 'Join the digest'}
        </button>
      </div>

      {disabled && disabledMessage && (
        <p className="form-status err" role="status">
          {disabledMessage}
        </p>
      )}
      {status.state === 'done' && (
        <p className="form-status ok" role="status">
          {status.plan === 'free'
            ? 'You’re on the list — the next free edition lands Monday.'
            : 'You’re on the list. We’ll follow up about the paid plan. No payment is taken on this page.'}
        </p>
      )}
      {status.state === 'error' && (
        <p className="form-status err" role="status">
          {status.message}
        </p>
      )}
      <p className="form-fine">No spam. Unsubscribe in one click.</p>
    </form>
  )
}
