const tracks = [
  {
    n: '01',
    title: 'Research & policy digest',
    price: 'From $0 · $15/mo',
    text: 'Weekly plain-English analysis of FDA, SAMHSA and clinical trial data.',
    href: '#digest',
    cta: 'See plans',
    tone: 'blue',
  },
  {
    n: '02',
    title: 'B2B clinical writing',
    price: '$1.5k – $5k',
    text: 'Grant reviews, protocol teardowns and retainers for clinics, CROs and health-tech.',
    href: '#services',
    cta: 'View services',
    tone: 'cyan',
  },
  {
    n: '03',
    title: 'Trial readiness toolkit',
    price: '$49 – $149',
    text: 'Templates and trackers that make audit readiness and trial ops repeatable.',
    href: '#toolkit',
    cta: 'Browse toolkit',
    tone: 'slate',
  },
]

export default function Tracks() {
  return (
    <section className="section tracks" id="tracks">
      <div className="wrap">
        <div className="section-head">
          <p className="eyebrow">Three tracks</p>
          <h2>Pick where you are in the funnel</h2>
          <p className="section-sub">
            Stay current for $15 a month, hand off the heavy document work, or buy the
            systems outright. No discovery calls required to start.
          </p>
        </div>
        <div className="track-grid">
          {tracks.map((t) => (
            <a className={`track-card tone-${t.tone}`} href={t.href} key={t.n}>
              <span className="track-num">{t.n}</span>
              <h3>{t.title}</h3>
              <p>{t.text}</p>
              <span className="track-foot">
                <span className="track-price">{t.price}</span>
                <span className="track-cta">
                  {t.cta} <span aria-hidden="true">→</span>
                </span>
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
