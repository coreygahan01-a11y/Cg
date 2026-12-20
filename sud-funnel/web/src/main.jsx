import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { AnalyticsConsentProvider } from './lib/analyticsConsent.js'
import './styles.css'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AnalyticsConsentProvider>
      <App />
    </AnalyticsConsentProvider>
  </React.StrictMode>,
)
