import InquiryForm, { services } from './InquiryForm.jsx'

export default function Services({ capture }) {
  return (
    <section className="section services" id="services">
      <div className="wrap">
        <div className="section-head">
          <p className="eyebrow">Track 02 · B2B services</p>
          <h2>Hand off the document work</h2>
          <p className="section-sub">
            Productized scopes with fixed pricing. Built for behavioral health startups,
            CROs, treatment networks and health-tech platforms that need clinical rigor
            without a full-time hire.
          </p>
        </div>

        <div className="services-layout">
          <div className="offer-list">
            {services.map((s, i) => (
              <article className="offer" key={s.id}>
                <span className="offer-num">0{i + 1}</span>
                <div className="offer-body">
                  <div className="offer-head">
                    <h3>{s.name}</h3>
                    <p className="offer-price">
                      {s.price} <small>{s.unit}</small>
                    </p>
                  </div>
                  <p>{s.text}</p>
                </div>
              </article>
            ))}

            <div className="offer-note">
              <strong>Every engagement starts with a 20-minute scoping call.</strong>
              <p>
                You leave with a written scope, a turnaround date and a fixed quote — or a
                clear “this isn’t worth your money.”
              </p>
            </div>
          </div>

          <InquiryForm
            disabled={!capture?.enabled}
            disabledMessage={capture?.loading ? '' : capture?.message}
          />
        </div>
      </div>
    </section>
  )
}
