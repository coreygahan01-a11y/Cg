import { useState } from 'react'
import { post } from '../lib/api'

const products = [
  { id: 'checklist', name: 'SUD Clinic Grant-Readiness & Compliance Checklist Pack', price: '$49' },
  { id: 'tracker', name: 'Automated SUD Trial & Policy Tracker', price: '$149' },
]

export default function OrderForm({ product, onProductChange }) {
  const [form, setForm] = useState({ name: '', email: '' })
  const [status, setStatus] = useState({ state: 'idle' })

  async function handleSubmit(event) {
    event.preventDefault()
    setStatus({ state: 'loading' })
    try {
      await post('/api/orders', { ...form, product })
      setStatus({ state: 'done' })
      setForm({ name: '', email: '' })
    } catch (error) {
      setStatus({ state: 'error', message: error.message })
    }
  }

  const selected = products.find((p) => p.id === product) || products[0]

  return (
    <form className="form form-card order-form" onSubmit={handleSubmit} id="order-form" noValidate>
      <h3>Reserve your copy</h3>
      <p className="form-sub">
        Card checkout is being finalized. Reserve now and a secure Stripe invoice lands in
        your inbox within one business day.
      </p>

      <label className="field">
        <span className="field-label">Product</span>
        <select value={product} onChange={(e) => onProductChange(e.target.value)}>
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
          <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Jordan Reyes" />
        </label>
        <label className="field">
          <span className="field-label">Email for delivery</span>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="you@clinic.com"
          />
        </label>
      </div>

      <button className="btn btn-primary btn-block" type="submit" disabled={status.state === 'loading'}>
        {status.state === 'loading' ? 'Reserving…' : `Reserve — ${selected.price}`}
      </button>

      {status.state === 'done' && (
        <p className="form-status ok" role="status">
          Reserved. Check your inbox for the invoice link — files arrive the moment it clears.
        </p>
      )}
      {status.state === 'error' && (
        <p className="form-status err" role="status">
          {status.message}
        </p>
      )}
      <p className="form-fine">Instant download after payment · Lifetime updates on the tracker</p>
    </form>
  )
}
