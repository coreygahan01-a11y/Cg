import { useId, useRef } from 'react'
import { useAnalyticsConsent } from '../lib/analyticsConsent.js'
import './AnalyticsConsentModal.css'

export default function AnalyticsConsentModal() {
  const dialog = useRef(null)
  const titleId = useId()
  const descriptionId = useId()
  const { status, analyticsAllowed, grantAnalytics, denyAnalytics } = useAnalyticsConsent()
  const preference = status === 'undecided' ? 'Not set (off)' : analyticsAllowed ? 'On' : 'Off'

  function choose(updateConsent) {
    updateConsent()
    dialog.current.close()
  }

  return (
    <>
      <button
        type="button"
        className="cookie-settings-trigger"
        aria-haspopup="dialog"
        onClick={() => dialog.current.showModal()}
      >
        Cookie settings
      </button>
      <dialog
        ref={dialog}
        className="cookie-settings-dialog"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
      >
        <h2 id={titleId}>Cookie settings</h2>
        <p id={descriptionId}>
          Choose whether to allow Google Analytics for this visit. Your choice resets when you reload the page.
          Google Analytics is not currently active on this site.
        </p>
        <p>Analytics preference: <strong>{preference}</strong></p>
        <div className="cookie-settings-actions">
          <button type="button" className="btn btn-sm" onClick={() => choose(denyAnalytics)}>
            Keep analytics off
          </button>
          <button type="button" className="btn btn-sm" onClick={() => choose(grantAnalytics)}>
            Allow analytics
          </button>
        </div>
        <form method="dialog">
          <button type="submit" className="cookie-settings-trigger">Close without changes</button>
        </form>
      </dialog>
    </>
  )
}
