const faqs = [
  {
    q: 'Who is the digest for?',
    a: 'Clinic directors, behavioral health executives, digital health founders, regulatory consultants and investors who need to stay current without reading every source document.',
  },
  {
    q: 'Can I expense the subscription?',
    a: 'Yes. Individual and Team plans can be invoiced to your organization — reply to your welcome email and we’ll issue an invoice with your billing details.',
  },
  {
    q: 'What do I actually receive from a B2B engagement?',
    a: 'A written scope, a fixed quote and a dated deliverable: a reviewed grant narrative, a protocol teardown, or a white paper/SOP package — in your template, ready to circulate.',
  },
  {
    q: 'Is the toolkit clinical advice?',
    a: 'No. The checklists and trackers are operational templates built from trial experience. They support your compliance work; they do not replace your IRB, legal or regulatory counsel.',
  },
]

export default function FAQ() {
  return (
    <section className="section faq" id="faq">
      <div className="wrap faq-wrap">
        <div className="section-head">
          <p className="eyebrow">Questions</p>
          <h2>Before you commit</h2>
        </div>
        <div className="faq-list">
          {faqs.map((f) => (
            <details className="faq-item" key={f.q}>
              <summary>
                {f.q}
                <span aria-hidden="true">+</span>
              </summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
