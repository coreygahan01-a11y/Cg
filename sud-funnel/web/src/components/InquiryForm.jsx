import { useState } from 'react'
import { post } from '../lib/api'
import HoneypotField from './HoneypotField.jsx'

export const services = [
  {
    id: 'grant-review',
    name: 'Grant & proposal data review',
    price: '$1,500',
    unit: 'per narrative review',
    text: 'Line-by-line check that your outcome metrics, protocol feasibility and compliance claims line up before submission.',
  },
  {
    id: 'protocol-teardown',
    name: 'Clinical protocol teardown & summary',
    price: '$2,500',
    unit: 'per document',
    text: 'A dense protocol turned into an investor white paper or an SOP your coordinators can actually run.',
  },
  {
    id: 'retainer',
    name: 'Custom B2B retainer',
    price: '$5,000',
    unit: 'per month',
    text: 'Ongoing regulatory document analysis, technical content and protocol reviews with a standing turnaround.',
  },
]

export default function InquiryForm({ disabled, disabledMessage }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    company: '',
    service: 'grant-review',
    budget: '',
    details: '',
    hp_leave_blank: '',
  })
  const [status, setStatus] = useState({ state: 'idle' })

  function update(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (disabled) return
    setStatus({ state: 'loading' })
    try {
      await post('/api/inquiries', form)
      setStatus({ state: 'done' })
      setForm({ name: '', email: '', company: '', service: 'grant-review', budget: '', details: '', hp_leave_blank: '' })
    } catch (error) {
      setStatus({ state: 'error', message: error.message })
    }
  }

  return (
    <form className="form form-card" onSubmit={handleSubmit} id="inquiry-form" noValidate>
      <h3>Request a scoping call</h3>
      <p className="form-sub">Tell me what’s on the desk. You’ll hear back within one business day.</p>
      <HoneypotField value={form.hp_leave_blank} onChange={(value) => update('hp_leave_blank', value)} />

      <div className="grid-2">
        <label className="field">
          <span className="field-label">Name</span>
          <input required disabled={disabled} value={form.name} onChange={(e) => update('name', e.target.value)} placeholder="Jordan Reyes" />
        </label>
        <label className="field">
          <span className="field-label">Work email</span>
          <input
            type="email"
            required
            disabled={disabled}
            value={form.email}
            onChange={(e) => update('email', e.target.value)}
            placeholder="you@clinic.com"
          />
        </label>
        <label className="field">
          <span className="field-label">Organization</span>
          <input
            required
            disabled={disabled}
            value={form.company}
            onChange={(e) => update('company', e.target.value)}
            placeholder="Clinic, CRO or platform"
          />
        </label>
        <label className="field">
          <span className="field-label">Service</span>
          <select disabled={disabled} value={form.service} onChange={(e) => update('service', e.target.value)}>
            {services.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} — {s.price}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="field">
        <span className="field-label">Budget range</span>
        <select disabled={disabled} value={form.budget} onChange={(e) => update('budget', e.target.value)}>
          <option value="">Select a range</option>
          <option value="1.5k">$1.5k – $2.5k</option>
          <option value="5k">$5k / month retainer</option>
          <option value="scope">Not sure yet — help me scope it</option>
        </select>
      </label>

      <label className="field">
        <span className="field-label">What are you working on?</span>
        <textarea
          rows="4"
          disabled={disabled}
          value={form.details}
          onChange={(e) => update('details', e.target.value)}
          placeholder="Grant narrative due in 3 weeks, 60-page protocol, DTx regulatory question…"
        />
      </label>

      <button className="btn btn-primary btn-block" type="submit" disabled={disabled || status.state === 'loading'}>
        {status.state === 'loading' ? 'Sending…' : 'Send request'}
      </button>

      {disabled && disabledMessage && (
        <p className="form-status err" role="status">
          {disabledMessage}
        </p>
      )}
      {status.state === 'done' && (
        <p className="form-status ok" role="status">
          Request received — I’ll reply within one business day with next steps and a call link.
        </p>
      )}
      {status.state === 'error' && (
        <p className="form-status err" role="status">
          {status.message}
        </p>
      )}
    </form>
  )
}
