import { createContext, createElement, useContext, useState } from 'react'

const AnalyticsConsentContext = createContext(null)

export function AnalyticsConsentProvider({ children }) {
  // A reload starts undecided; this provider never writes cookies or storage.
  const [status, setStatus] = useState('undecided')
  const consent = {
    status,
    analyticsAllowed: status === 'granted',
    grantAnalytics: () => setStatus('granted'),
    denyAnalytics: () => setStatus('denied'),
  }

  return createElement(AnalyticsConsentContext.Provider, { value: consent }, children)
}

export function useAnalyticsConsent() {
  const consent = useContext(AnalyticsConsentContext)
  if (consent === null) {
    throw new Error('useAnalyticsConsent must be used within AnalyticsConsentProvider')
  }
  return consent
}
