import { useState } from 'react'
import OrderForm from './OrderForm.jsx'

const products = [
  {
    id: 'checklist',
    name: 'Grant-Readiness & Compliance Checklist Pack',
    price: '$49',
    tag: 'One-time',
    text: 'The exact templates I use to get clinics audit-ready and grant-submission ready.',
    features: [
      'Audit readiness checklist',
      'Protocol checklist templates',
      'Data tracking frameworks',
      'Editable Notion + PDF versions',
    ],
  },
  {
    id: 'tracker',
    name: 'Automated SUD Trial & Policy Tracker',
    price: '$149',
    tag: 'One-time',
    text: 'A pre-populated Notion/Airtable system that watches trial structures and policy milestones for you.',
    features: [
      'Active SUD trial structures',
      'Regulatory milestone timeline',
      'Automated review schedules',
      'Quarterly dataset refresh',
    ],
    featured: true,
  },
]

export default function Toolkit({ capture }) {
  const [product, setProduct] = useState('tracker')

  function choose(id) {
    setProduct(id)
    document.getElementById('order-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  return (
    <section className="section toolkit" id="toolkit">
      <div className="wrap">
        <div className="section-head">
          <p className="eyebrow">Track 03 · Digital toolkit</p>
          <h2>Join the waitlist for the system, skip the build</h2>
          <p className="section-sub">
            For independent clinics, research coordinators and compliance leads who need
            structure now — not a six-week implementation. Checkout is not open yet.
          </p>
        </div>

        <div className="product-grid">
          {products.map((p) => (
            <article className={`product-card ${p.featured ? 'is-featured' : ''}`} key={p.id}>
              <div className="product-top">
                <span className="tag tag-slate">{p.tag}</span>
                <p className="product-price">{p.price}</p>
              </div>
              <h3>{p.name}</h3>
              <p className="product-text">{p.text}</p>
              <ul className="tier-list">
                {p.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              <button className="btn btn-primary btn-block" type="button" onClick={() => choose(p.id)}>
                Join waitlist — {p.price}
              </button>
            </article>
          ))}
        </div>

        <OrderForm
          product={product}
          onProductChange={setProduct}
          disabled={!capture?.enabled}
          disabledMessage={capture?.loading ? '' : capture?.message}
        />
      </div>
    </section>
  )
}
