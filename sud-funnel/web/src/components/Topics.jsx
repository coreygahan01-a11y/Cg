const topics = [
  {
    kind: 'Data teardown',
    title: 'The 2026 MAT data breakdown',
    text: 'Retention across modalities, real-world adherence vs. controlled trials, and the operational takeaways for outpatient clinics.',
  },
  {
    kind: 'Policy',
    title: 'Telehealth SUD rules: what changed',
    text: 'Remote prescribing waivers, state-level compliance markers and EHR integration requirements for digital platforms.',
  },
  {
    kind: 'Trial design',
    title: 'Anatomy of a perfect clinical trial protocol',
    text: 'The four red flags in SUD study design — retention incentives, tracking burden, endpoint choice and more.',
  },
  {
    kind: 'Digital therapeutics',
    title: 'DTx vs. standard of care',
    text: 'What phase-III data says about 30, 60 and 90-day drop-off, plus the cost per successful outcome.',
  },
  {
    kind: 'Grants',
    title: 'SAMHSA grant narrative teardown',
    text: 'The three structural mistakes that sink behavioral health applications — and the data rigor that fixes them.',
  },
  {
    kind: 'Operations',
    title: 'Value-based care metrics for clinics',
    text: 'Readmission windows, functional outcome scoring and automated reporting for insurance submission.',
  },
]

export default function Topics() {
  return (
    <section className="section topics" id="topics">
      <div className="wrap">
        <div className="section-head">
          <p className="eyebrow">Inside the digest</p>
          <h2>What lands in your inbox</h2>
          <p className="section-sub">
            Original analysis, not link roundups. Each issue takes one decision your team
            is facing and gives you the data behind it.
          </p>
        </div>

        <div className="topics-grid">
          {topics.map((t) => (
            <article className="topic-card" key={t.title}>
              <span className="topic-kind">{t.kind}</span>
              <h3>{t.title}</h3>
              <p>{t.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
