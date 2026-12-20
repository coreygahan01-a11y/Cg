import AnalyticsConsentModal from './AnalyticsConsentModal.jsx'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-grid">
        <div className="footer-brand">
          <span className="brand-mark" aria-hidden="true">
            C
          </span>
          <div>
            <p className="footer-name">
              corey<span>EG589</span>
            </p>
            <p className="footer-tag">
              45 clinical trials managed · SUD research, policy &amp; health-tech
            </p>
          </div>
        </div>
        <nav className="footer-links" aria-label="Footer">
          <a href="#digest">Digest</a>
          <a href="#services">Services</a>
          <a href="#toolkit">Toolkit</a>
          <a href="#faq">FAQ</a>
          <a href={`${import.meta.env.BASE_URL}Grand_Rapids_Fundraiser_Impact_Flyer.pdf`} download>
            Download Grand Rapids fundraiser flyer (PDF)
          </a>
        </nav>
      </div>
      <div className="wrap footer-fine">
        <span>© {new Date().getFullYear()} coreyEG589. All rights reserved.</span>
        <span>Educational content only — not medical or legal advice.</span>
        <AnalyticsConsentModal />
      </div>
    </footer>
  )
}
