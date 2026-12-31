'use strict'

process.env.SUD_FUNNEL_STORE = 'memory'
process.env.SUD_FUNNEL_RATE_LIMIT_MAX = '5'
process.env.SUD_FUNNEL_RATE_LIMIT_WINDOW_MS = '60000'

const { describe, it, before, after, beforeEach } = require('node:test')
const assert = require('node:assert/strict')
const app = require('./app')
const { resetRateLimit } = app
const { resetMemoryStore, listMemoryRecords } = require('./store')

let server
let base

async function request(path, { method = 'GET', body, ip = '203.0.113.10' } = {}) {
  const res = await fetch(`${base}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      'X-Forwarded-For': ip,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const data = await res.json().catch(() => ({}))
  return { status: res.status, data }
}

describe('sud-funnel lead capture API', () => {
  before(async () => {
    server = app.listen(0, '127.0.0.1')
    await new Promise((resolve) => server.once('listening', resolve))
    const { port } = server.address()
    base = `http://127.0.0.1:${port}`
  })

  after(async () => {
    await new Promise((resolve, reject) => server.close((err) => (err ? reject(err) : resolve())))
  })

  beforeEach(() => {
    resetMemoryStore()
    resetRateLimit()
  })

  it('reports storage readiness on health', async () => {
    const { status, data } = await request('/api/health')
    assert.equal(status, 200)
    assert.equal(data.ok, true)
    assert.equal(data.submissions, true)
    assert.equal(data.preview, false)
  })

  it('round-trips a digest signup into storage', async () => {
    const { status, data } = await request('/api/subscribe', {
      method: 'POST',
      ip: '203.0.113.11',
      body: { email: 'Editor@Clinic.com', plan: 'individual' },
    })
    assert.equal(status, 201)
    assert.equal(data.ok, true)
    assert.equal(data.plan, 'individual')
    assert.ok(data.id)

    const rows = listMemoryRecords('subscribers')
    assert.equal(rows.length, 1)
    assert.equal(rows[0].email, 'editor@clinic.com')
    assert.equal(rows[0].plan, 'individual')
    assert.equal(rows[0].id, data.id)
  })

  it('updates an existing digest signup instead of duplicating it', async () => {
    await request('/api/subscribe', {
      method: 'POST',
      ip: '203.0.113.12',
      body: { email: 'same@clinic.com', plan: 'free' },
    })
    const second = await request('/api/subscribe', {
      method: 'POST',
      ip: '203.0.113.12',
      body: { email: 'same@clinic.com', plan: 'team' },
    })
    assert.equal(second.status, 201)
    assert.equal(second.data.plan, 'team')
    const rows = listMemoryRecords('subscribers')
    assert.equal(rows.length, 1)
    assert.equal(rows[0].plan, 'team')
  })

  it('round-trips a B2B inquiry into storage', async () => {
    const { status, data } = await request('/api/inquiries', {
      method: 'POST',
      ip: '203.0.113.13',
      body: {
        name: 'Jordan Reyes',
        email: 'jordan@cro.example',
        company: 'Northstar CRO',
        service: 'grant-review',
        budget: '1.5k',
        details: 'Need a grant narrative review.',
      },
    })
    assert.equal(status, 201)
    assert.equal(data.ok, true)
    const rows = listMemoryRecords('inquiries')
    assert.equal(rows.length, 1)
    assert.equal(rows[0].company, 'Northstar CRO')
    assert.equal(rows[0].id, data.id)
  })

  it('round-trips a toolkit waitlist request into storage', async () => {
    const { status, data } = await request('/api/orders', {
      method: 'POST',
      ip: '203.0.113.14',
      body: { name: 'Alex Chen', email: 'alex@clinic.com', product: 'tracker' },
    })
    assert.equal(status, 201)
    assert.equal(data.ok, true)
    const rows = listMemoryRecords('orders')
    assert.equal(rows.length, 1)
    assert.equal(rows[0].product, 'tracker')
    assert.equal(rows[0].id, data.id)
  })

  it('rejects invalid emails and missing inquiry fields', async () => {
    const badEmail = await request('/api/subscribe', {
      method: 'POST',
      ip: '203.0.113.15',
      body: { email: 'not-an-email', plan: 'free' },
    })
    assert.equal(badEmail.status, 400)

    const missing = await request('/api/inquiries', {
      method: 'POST',
      ip: '203.0.113.15',
      body: { name: '', email: 'ok@clinic.com', company: 'Clinic', service: 'retainer' },
    })
    assert.equal(missing.status, 400)
    assert.equal(listMemoryRecords('subscribers').length, 0)
    assert.equal(listMemoryRecords('inquiries').length, 0)
  })

  it('drops honeypot submissions without saving them', async () => {
    const { status, data } = await request('/api/subscribe', {
      method: 'POST',
      ip: '203.0.113.16',
      body: { email: 'bot@spam.test', plan: 'free', hp_leave_blank: 'https://spam.test' },
    })
    assert.equal(status, 201)
    assert.equal(data.ok, true)
    assert.equal(listMemoryRecords('subscribers').length, 0)
  })

  it('rate-limits repeated posts from the same client', async () => {
    let last
    for (let i = 0; i < 6; i += 1) {
      last = await request('/api/subscribe', {
        method: 'POST',
        ip: `198.51.100.${20 + i}`,
        body: { email: `user${i}@clinic.com`, plan: 'free' },
      })
    }
    assert.equal(last.status, 429)
    assert.match(last.data.error, /too many/i)
  })

  it('does not let a spoofed X-Forwarded-For header bypass the rate limit', async () => {
    let last
    for (let i = 0; i < 6; i += 1) {
      last = await request('/api/subscribe', {
        method: 'POST',
        ip: `203.0.113.${40 + i}`,
        body: { email: `spoof${i}@clinic.com`, plan: 'free' },
      })
    }
    assert.equal(last.status, 429)
    assert.equal(listMemoryRecords('subscribers').length, 5)
  })
})

describe('sud-funnel storage configuration', () => {
  it('fails closed when durable storage is not configured', async () => {
    const previousStore = process.env.SUD_FUNNEL_STORE
    const previousUrl = process.env.SUPABASE_URL
    const previousKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    delete process.env.SUD_FUNNEL_STORE
    delete process.env.SUPABASE_URL
    delete process.env.SUPABASE_SERVICE_ROLE_KEY
    delete process.env.SUPABASE_SECRET_KEY

    const isolated = require('./app')
    // Recreate the module graph with storage unset.
    delete require.cache[require.resolve('./app')]
    delete require.cache[require.resolve('./store')]
    const freshApp = require('./app')
    const freshServer = freshApp.listen(0, '127.0.0.1')
    await new Promise((resolve) => freshServer.once('listening', resolve))
    const { port } = freshServer.address()

    try {
      const health = await fetch(`http://127.0.0.1:${port}/api/health`).then((r) => r.json())
      assert.equal(health.ok, true)
      assert.equal(health.submissions, false)

      const res = await fetch(`http://127.0.0.1:${port}/api/subscribe`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'lead@clinic.com', plan: 'free' }),
      })
      const data = await res.json()
      assert.equal(res.status, 503)
      assert.match(data.error, /not configured|unavailable|could not save/i)
      assert.equal(data.ok, undefined)
    } finally {
      await new Promise((resolve, reject) => freshServer.close((err) => (err ? reject(err) : resolve())))
      process.env.SUD_FUNNEL_STORE = previousStore
      if (previousUrl) process.env.SUPABASE_URL = previousUrl
      if (previousKey) process.env.SUPABASE_SERVICE_ROLE_KEY = previousKey
      delete require.cache[require.resolve('./app')]
      delete require.cache[require.resolve('./store')]
      void isolated
    }
  })
})
