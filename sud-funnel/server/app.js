const express = require('express')
const fs = require('fs/promises')
const path = require('path')
const crypto = require('crypto')

// /data is the compose volume; serverless hosts only allow writes to /tmp, so
// submissions there are best-effort (see sud-funnel/README.md).
const DATA_DIR = process.env.DATA_DIR || (process.env.VERCEL ? '/tmp/sud-funnel' : '/data')
const FILE = path.join(DATA_DIR, 'funnel.json')

const PLANS = ['free', 'individual', 'team']
const SERVICES = ['grant-review', 'protocol-teardown', 'retainer']
const PRODUCTS = ['checklist', 'tracker']

const app = express()
const api = express.Router()

app.use(express.json({ limit: '32kb' }))

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function text(value, max = 200) {
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

async function readStore() {
  try {
    return JSON.parse(await fs.readFile(FILE, 'utf8'))
  } catch (error) {
    // Only a missing file means "no submissions yet". Anything else (corrupt
    // JSON, permissions) must fail the request instead of starting empty and
    // letting the next write overwrite real records.
    if (error.code === 'ENOENT') return { subscribers: [], inquiries: [], orders: [] }
    throw error
  }
}

// Serialize writes so two submissions can't clobber each other.
let queue = Promise.resolve()
function update(mutate) {
  const run = queue.then(async () => {
    const store = await readStore()
    const result = mutate(store)
    await fs.mkdir(DATA_DIR, { recursive: true })
    // Write to a sibling file and rename, so an interrupted write can never
    // leave truncated JSON in the live store.
    const temp = `${FILE}.${process.pid}.tmp`
    await fs.writeFile(temp, JSON.stringify(store, null, 2))
    await fs.rename(temp, FILE)
    return result
  })
  queue = run.catch(() => {})
  return run
}

api.get('/health', (req, res) => res.json({ ok: true }))

api.post('/subscribe', async (req, res, next) => {
  try {
    const email = text(req.body?.email, 254).toLowerCase()
    const plan = PLANS.includes(req.body?.plan) ? req.body.plan : 'free'
    if (!EMAIL_RE.test(email)) return res.status(400).json({ error: 'Enter a valid email address.' })

    const result = await update((store) => {
      const existing = store.subscribers.find((s) => s.email === email)
      if (existing) {
        existing.plan = plan
        existing.updatedAt = new Date().toISOString()
        return { id: existing.id, plan }
      }
      const record = { id: crypto.randomUUID(), email, plan, createdAt: new Date().toISOString() }
      store.subscribers.push(record)
      return { id: record.id, plan }
    })

    console.log(`[subscribe] ${email} → ${result.plan}`)
    res.status(201).json({ ok: true, ...result })
  } catch (error) {
    next(error)
  }
})

api.post('/inquiries', async (req, res, next) => {
  try {
    const name = text(req.body?.name, 120)
    const email = text(req.body?.email, 254).toLowerCase()
    const company = text(req.body?.company, 160)
    const service = SERVICES.includes(req.body?.service) ? req.body.service : ''
    const budget = text(req.body?.budget, 40)
    const details = text(req.body?.details, 4000)

    if (!name) return res.status(400).json({ error: 'Add your name so I know who I’m replying to.' })
    if (!EMAIL_RE.test(email)) return res.status(400).json({ error: 'Enter a valid work email address.' })
    if (!company) return res.status(400).json({ error: 'Add your organization.' })
    if (!service) return res.status(400).json({ error: 'Choose a service.' })

    const record = {
      id: crypto.randomUUID(),
      name,
      email,
      company,
      service,
      budget,
      details,
      createdAt: new Date().toISOString(),
    }

    await update((store) => store.inquiries.push(record))
    console.log(`[inquiry] ${company} → ${service}`)
    res.status(201).json({ ok: true, id: record.id })
  } catch (error) {
    next(error)
  }
})

api.post('/orders', async (req, res, next) => {
  try {
    const name = text(req.body?.name, 120)
    const email = text(req.body?.email, 254).toLowerCase()
    const product = PRODUCTS.includes(req.body?.product) ? req.body.product : ''

    if (!name) return res.status(400).json({ error: 'Add your name.' })
    if (!EMAIL_RE.test(email)) return res.status(400).json({ error: 'Enter a valid email address for delivery.' })
    if (!product) return res.status(400).json({ error: 'Choose a product.' })

    const record = { id: crypto.randomUUID(), name, email, product, createdAt: new Date().toISOString() }
    await update((store) => store.orders.push(record))
    console.log(`[order] ${product} → ${email}`)
    res.status(201).json({ ok: true, id: record.id })
  } catch (error) {
    next(error)
  }
})

// Locally and in compose the routes live under /api. Vercel's rewrite can hand
// the function the path without that prefix, so the same router answers both.
app.use('/api', api)
app.use('/', api)

app.use((error, req, res, next) => {
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Send a valid JSON request.' })
  }
  if (error.type === 'entity.too.large') {
    return res.status(413).json({ error: 'The request is too large.' })
  }
  if (error.type === 'charset.unsupported' || error.type === 'encoding.unsupported') {
    return res.status(415).json({ error: 'Send JSON using a supported encoding.' })
  }
  console.error('[error]', error.message)
  res.status(500).json({ error: 'Something went wrong on our side. Please try again.' })
})

module.exports = app
