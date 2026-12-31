import { useState } from 'react'
import { post } from '../lib/api'
import HoneypotField from './HoneypotField.jsx'

const products = [
  { id: 'checklist', name: 'SUD Clinic Grant-Readiness & Compliance Checklist Pack', price: '$49' },
  { id: 'tracker', name: 'Automated SUD Trial & Policy Tracker', price: '$149' },
]

export default function OrderForm({ product, onProductChange, disabled, disabledMessage }) {
  const [form, setForm] = useState({ name: '', email: '', hp_leave_blank: '' })

  function update(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }
  const [status, setStatus] = useState({ state: 'idle' })

  async function handleSubmit(event) {
    event.preventDefault()
    if (disabled) return
    setStatus({ state: 'loading' })
    try {
      await post('/api/orders', { ...form, product })
      setStatus({ state: 'done' })
      setForm({ name: '', email: '', hp_leave_blank: '' })
    } catch (error) {
      setStatus({ state: 'error', message: error.message })
    }
  }

  const selected = products.find((p) => p.id === product) || products[0]

  return (
    <form className="form form-card order-form" onSubmit={handleSubmit} id="order-form" noValidate>
      <h3>Join the toolkit waitlist</h3>
      <p className="form-sub">
        Checkout is not open yet. Leave your name and email and we’ll write when the {selected.name} is
        ready. No payment is taken.
      </p>
      <HoneypotField value={form.hp_leave_blank} onChange={(value) => update('hp_leave_blank', value)} />

      <label className="field">
        <span className="field-label">Product</span>
        <select disabled={disabled} value={product} onChange={(e) => onProductChange(e.target.value)}>
          {products.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} — {p.price}
            </option>
          ))}
        </select>
      </label>

      <div className="grid-2">
        <label className="field">
          <span className="field-label">Name</span>
          <input required disabled={disabled} value={form.name} onChange={(e) => update('name', e.target.value)} placeholder="Jordan Reyes" />
        </label>
        <label className="field">
          <span className="field-label">Email</span>
          <input
            type="email"
            required
            disabled={disabled}
            value={form.email}
            onChange={(e) => update('email', e.target.value)}
            placeholder="you@clinic.com"
          />
        </label>
      </div>

      <button className="btn btn-primary btn-block" type="submit" disabled={disabled || status.state === 'loading'}>
        {status.state === 'loading' ? 'Joining…' : `Join waitlist — ${selected.price}`}
      </button>

      {disabled && disabledMessage && (
        <p className="form-status err" role="status">
          {disabledMessage}
        </p>
      )}
      {status.state === 'done' && (
        <p className="form-status ok" role="status">
          You’re on the waitlist. We’ll email you when this toolkit is ready. No payment was taken.
        </p>
      )}
      {status.state === 'error' && (
        <p className="form-status err" role="status">
          {status.message}
        </p>
      )}
      <p className="form-fine">Waitlist only · No card checkout on this page</p>
    </form>
  )
}
