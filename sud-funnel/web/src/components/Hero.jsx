export default function Hero() {
  return (
    <section className="hero" id="top">
      <div className="hero-glow" aria-hidden="true" />
      <div className="wrap hero-inner">
        <div className="hero-copy">
          <p className="eyebrow">45 clinical trials · SUD research &amp; health-tech</p>
          <h1>
            De-risking SUD research
            <br />
            &amp; <span className="accent-text">health-tech</span>.
          </h1>
          <p className="hero-sub">
            I’ve managed 45 clinical trials from inception to FDA submission. Now I turn
            200-page regulatory reports, trial data and policy shifts into decisions your
            clinic, CRO or platform can act on this quarter.
          </p>
          <div className="hero-actions">
            <a className="btn btn-primary" href="#digest">
              Subscribe to the digest
            </a>
            <a className="btn btn-ghost" href="#services">
              Scope a B2B project
            </a>
          </div>
          <ul className="hero-proof">
            <li>
              <strong>45</strong> trials led
            </li>
            <li>
              <strong>10 hrs</strong> saved weekly
            </li>
            <li>
              <strong>3</strong> ways to work together
            </li>
          </ul>
        </div>

        <div className="hero-panel" aria-label="Sample digest issue">
          <div className="panel-head">
            <span className="panel-dot" aria-hidden="true" />
            <span className="panel-title">This week’s digest</span>
            <span className="panel-meta">Vol. 12</span>
          </div>
          <div className="panel-body">
            <p className="panel-kicker">FDA · SAMHSA · Trial data</p>
            <h3>What the 2026 MAT outcome data actually says</h3>
            <p className="panel-text">
              140 pages, four modalities, one plain-English takeaway per clinic decision.
            </p>
            <ul className="panel-list">
              <li>
                <span className="tag tag-blue">Policy</span>
                Telehealth prescribing waivers — the 3-minute brief
              </li>
              <li>
                <span className="tag tag-cyan">Trial</span>
                DTx vs. standard of care: 90-day retention
              </li>
              <li>
                <span className="tag tag-slate">Funding</span>
                SAMHSA notices worth applying to
              </li>
            </ul>
          </div>
          <div className="panel-foot">
            <span>Every Monday · 8:00 AM ET</span>
            <span className="panel-arrow" aria-hidden="true">
              →
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}
