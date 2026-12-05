const pillars = [
  {
    n: '01',
    title: 'Clinical research',
    text: '45 trials led across protocol design, operations and data integrity — from first draft to FDA submission.',
  },
  {
    n: '02',
    title: 'Software engineering',
    text: 'Tools that automate large-document parsing and data flow, so a 200-page guidance becomes a working checklist.',
  },
  {
    n: '03',
    title: 'Technical writing',
    text: 'Dense clinical frameworks translated into plain English for founders, clinic directors and investors.',
  },
]

export default function Authority() {
  return (
    <section className="section authority" id="about">
      <div className="wrap">
        <div className="section-head">
          <p className="eyebrow">Why this works</p>
          <h2>Three fields, one problem</h2>
          <p className="section-sub">
            SUD treatment is changing faster than the teams running it can read. Digital
            therapeutics are breaking regulatory ground, SAMHSA and FDA frameworks keep
            shifting, and novel MAT programs hit real-world deployment friction.
          </p>
        </div>

        <div className="pillar-grid">
          {pillars.map((p) => (
            <article className="pillar" key={p.n}>
              <span className="pillar-num">{p.n}</span>
              <h3>{p.title}</h3>
              <p>{p.text}</p>
            </article>
          ))}
        </div>

        <blockquote className="pull-quote">
          “The best SUD research is trapped inside 200-page PDFs, complex datasets and
          regulatory jargon. I pull it out and make it usable.”
        </blockquote>
      </div>
    </section>
  )
}
