const express = require('express')
const crypto = require('crypto')
const store = require('./store')

const PLANS = ['free', 'individual', 'team']
const SERVICES = ['grant-review', 'protocol-teardown', 'retainer']
const PRODUCTS = ['checklist', 'tracker']
const BUDGETS = ['', '1.5k', '5k', 'scope']

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const RATE_LIMIT_MAX = Number(process.env.SUD_FUNNEL_RATE_LIMIT_MAX) || 8
const RATE_LIMIT_WINDOW_MS = Number(process.env.SUD_FUNNEL_RATE_LIMIT_WINDOW_MS) || 10 * 60 * 1000

const hits = new Map()

const app = express()
const api = express.Router()

// Trust the platform proxy only on Vercel. Locally, ignore caller-supplied
// X-Forwarded-For so a client cannot pick its own rate-limit key.
if (process.env.VERCEL) app.set('trust proxy', 1)
app.use(express.json({ limit: '32kb' }))

function text(value, max = 200) {
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

function clientIp(req) {
  return req.ip || req.socket?.remoteAddress || 'unknown'
}

function pruneHits(now) {
  for (const [key, stamps] of hits) {
    const recent = stamps.filter((stamp) => now - stamp < RATE_LIMIT_WINDOW_MS)
    if (recent.length === 0) hits.delete(key)
    else hits.set(key, recent)
  }
}

function resetRateLimit() {
  hits.clear()
}

function rateLimit(req, res, next) {
  const now = Date.now()
  pruneHits(now)
  const key = clientIp(req)
  const recent = hits.get(key) || []
  if (recent.length >= RATE_LIMIT_MAX) {
    return res.status(429).json({ error: 'Too many requests. Please wait a few minutes and try again.' })
  }
  recent.push(now)
  hits.set(key, recent)
  next()
}

function honeypotTripped(body) {
  return Boolean(text(body?.hp_leave_blank, 300) || text(body?.website, 300) || text(body?.company_url, 300))
}

function requireStorage(req, res, next) {
  if (!store.isConfigured()) {
    return res.status(503).json({
      error: 'Lead capture is not configured, so this submission was not saved. Please try again later.',
    })
  }
  next()
}

api.get('/health', (req, res) => {
  res.json({
    ok: true,
    preview: false,
    submissions: store.isConfigured(),
  })
})

api.post('/subscribe', rateLimit, requireStorage, async (req, res, next) => {
  try {
    if (honeypotTripped(req.body)) {
      return res.status(201).json({ ok: true, id: crypto.randomUUID(), plan: 'free' })
    }

    const email = text(req.body?.email, 254).toLowerCase()
    const plan = PLANS.includes(req.body?.plan) ? req.body.plan : 'free'
    if (!EMAIL_RE.test(email)) return res.status(400).json({ error: 'Enter a valid email address.' })

    const result = await store.saveSubscriber({ email, plan })
    console.log(`[subscribe] ${email} → ${result.plan}`)
    res.status(201).json({ ok: true, ...result })
  } catch (error) {
    next(error)
  }
})

api.post('/inquiries', rateLimit, requireStorage, async (req, res, next) => {
  try {
    if (honeypotTripped(req.body)) {
      return res.status(201).json({ ok: true, id: crypto.randomUUID() })
    }

    const name = text(req.body?.name, 120)
    const email = text(req.body?.email, 254).toLowerCase()
    const company = text(req.body?.company, 160)
    const service = SERVICES.includes(req.body?.service) ? req.body.service : ''
    const budget = BUDGETS.includes(req.body?.budget) ? req.body.budget : ''
    const details = text(req.body?.details, 4000)

    if (!name) return res.status(400).json({ error: 'Add your name so I know who I’m replying to.' })
    if (!EMAIL_RE.test(email)) return res.status(400).json({ error: 'Enter a valid work email address.' })
    if (!company) return res.status(400).json({ error: 'Add your organization.' })
    if (!service) return res.status(400).json({ error: 'Choose a service.' })

    const record = { name, email, company, service, budget, details }
    const result = await store.saveInquiry(record)
    console.log(`[inquiry] ${company} → ${service}`)
    res.status(201).json({ ok: true, id: result.id })
  } catch (error) {
    next(error)
  }
})

api.post('/orders', rateLimit, requireStorage, async (req, res, next) => {
  try {
    if (honeypotTripped(req.body)) {
      return res.status(201).json({ ok: true, id: crypto.randomUUID() })
    }

    const name = text(req.body?.name, 120)
    const email = text(req.body?.email, 254).toLowerCase()
    const product = PRODUCTS.includes(req.body?.product) ? req.body.product : ''

    if (!name) return res.status(400).json({ error: 'Add your name.' })
    if (!EMAIL_RE.test(email)) return res.status(400).json({ error: 'Enter a valid email address.' })
    if (!product) return res.status(400).json({ error: 'Choose a product.' })

    const result = await store.saveOrder({ name, email, product })
    console.log(`[waitlist] ${product} → ${email}`)
    res.status(201).json({ ok: true, id: result.id })
  } catch (error) {
    next(error)
  }
})

// Locally and in compose the routes live under /api. Vercel's rewrite can hand
// the function the path without that prefix, so the same router answers both.
app.use('/api', api)
app.use('/', api)

app.use((error, req, res, next) => {
  if (error.code === 'STORAGE_UNCONFIGURED' || error.status === 503) {
    return res.status(503).json({
      error: 'Lead capture is not configured, so this submission was not saved. Please try again later.',
    })
  }
  console.error('[error]', error.message)
  res.status(error.status === 502 ? 502 : 500).json({
    error: 'Something went wrong on our side. Your submission was not saved. Please try again.',
  })
})

module.exports = app
module.exports.resetRateLimit = resetRateLimit
