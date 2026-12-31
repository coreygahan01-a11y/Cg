import { useEffect, useState } from 'react'
import { getHealth } from './api'

const FALLBACK =
  'Signups are temporarily unavailable because lead storage is not configured. Nothing was saved. Please try again later.'

export function useLeadCapture() {
  const [state, setState] = useState({
    loading: true,
    enabled: false,
    message: '',
  })

  useEffect(() => {
    let cancelled = false
    getHealth()
      .then((health) => {
        if (cancelled) return
        if (health.submissions) {
          setState({ loading: false, enabled: true, message: '' })
        } else {
          setState({ loading: false, enabled: false, message: FALLBACK })
        }
      })
      .catch(() => {
        if (cancelled) return
        setState({
          loading: false,
          enabled: false,
          message: 'Could not reach the signup service. Nothing was saved. Please try again later.',
        })
      })
    return () => {
      cancelled = true
    }
  }, [])

  return state
}
