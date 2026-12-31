import SubscribeForm from './SubscribeForm.jsx'

const tiers = [
  {
    id: 'free',
    name: 'Free',
    price: '$0',
    cadence: 'forever',
    text: 'One high-level industry trend, twice a month.',
    features: [
      'Bi-weekly public post',
      'Major policy headlines',
      'Archive access',
    ],
  },
  {
    id: 'individual',
    name: 'Individual',
    price: '$15',
    cadence: 'per month · or $150/yr',
    text: 'The full weekly synthesis for operators and researchers.',
    features: [
      'Weekly plain-English synthesis',
      'Trial data teardowns',
      'Actionable compliance notes',
      'Funding & grant notices',
    ],
    featured: true,
  },
  {
    id: 'team',
    name: 'Team',
    price: '$99',
    cadence: 'per month · or $990/yr',
    text: 'Everything, for up to 10 seats on your team.',
    features: [
      'All Individual content',
      'Up to 10 seats',
      'Downloadable executive decks',
      'Quarterly Q&A briefing calls',
    ],
  },
]

export default function Digest({ capture }) {
  return (
    <section className="section digest" id="digest">
      <div className="wrap">
        <div className="section-head">
          <p className="eyebrow">Track 01 · The digest</p>
          <h2>SUD research &amp; policy, in plain English</h2>
          <p className="section-sub">
            I read the 140-page reports, the guidance drafts and the trial outputs. You get
            the ten things that change a clinic, CRO or product decision — every Monday.
          </p>
        </div>

        <div className="tier-grid">
          {tiers.map((t) => (
            <article className={`tier-card ${t.featured ? 'is-featured' : ''}`} key={t.id}>
              {t.featured && <span className="tier-badge">Most popular</span>}
              <h3>{t.name}</h3>
              <p className="tier-price">
                {t.price} <small>{t.cadence}</small>
              </p>
              <p className="tier-text">{t.text}</p>
              <ul className="tier-list">
                {t.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <div className="signup-card">
          <div className="signup-copy">
            <h3>Start with the free edition</h3>
            <p>Paid plans are captured as interest for now. No payment is taken on this page.</p>
          </div>
          <SubscribeForm
            disabled={!capture?.enabled}
            disabledMessage={capture?.loading ? '' : capture?.message}
          />
        </div>
      </div>
    </section>
  )
}
