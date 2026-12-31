'use strict'

const { describe, it, before, after } = require('node:test')
const assert = require('node:assert/strict')
const http = require('node:http')

describe('Supabase store round-trip', () => {
  let fake
  let received

  before(async () => {
    received = []
    fake = http.createServer((req, res) => {
      const chunks = []
      req.on('data', (chunk) => chunks.push(chunk))
      req.on('end', () => {
        const body = Buffer.concat(chunks).toString('utf8')
        received.push({
          method: req.method,
          url: req.url,
          apikey: req.headers.apikey,
          authorization: req.headers.authorization,
          prefer: req.headers.prefer,
          body: body ? JSON.parse(body) : null,
        })
        const row = body ? JSON.parse(body) : {}
        const payload = Array.isArray(row) ? row : [row]
        if (!payload[0].id) payload[0].id = '11111111-1111-4111-8111-111111111111'
        res.writeHead(201, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify(payload))
      })
    })
    await new Promise((resolve) => fake.listen(0, '127.0.0.1', resolve))
  })

  after(async () => {
    await new Promise((resolve, reject) => fake.close((err) => (err ? reject(err) : resolve())))
  })

  it('posts a validated inquiry to the Supabase REST API and returns the stored id', async () => {
    const { port } = fake.address()
    process.env.SUPABASE_URL = `http://127.0.0.1:${port}`
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'service-role-test-key'
    delete process.env.SUD_FUNNEL_STORE

    delete require.cache[require.resolve('./store')]
    const store = require('./store')

    const saved = await store.saveInquiry({
      name: 'Jordan Reyes',
      email: 'jordan@cro.example',
      company: 'Northstar CRO',
      service: 'grant-review',
      budget: '1.5k',
      details: 'Need a grant narrative review.',
    })

    assert.equal(saved.id, '11111111-1111-4111-8111-111111111111')
    assert.equal(received.length, 1)
    assert.equal(received[0].method, 'POST')
    assert.match(received[0].url, /\/rest\/v1\/sud_inquiries/)
    assert.equal(received[0].apikey, 'service-role-test-key')
    assert.equal(received[0].authorization, 'Bearer service-role-test-key')
    assert.equal(received[0].body.email, 'jordan@cro.example')
    assert.equal(received[0].body.company, 'Northstar CRO')
  })

  it('sends a new Supabase secret key only on the apikey header', async () => {
    const { port } = fake.address()
    process.env.SUPABASE_URL = `http://127.0.0.1:${port}`
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'sb_secret_test_key'
    delete process.env.SUD_FUNNEL_STORE
    received.length = 0

    delete require.cache[require.resolve('./store')]
    const store = require('./store')

    await store.saveInquiry({
      name: 'Jordan Reyes',
      email: 'jordan@cro.example',
      company: 'Northstar CRO',
      service: 'grant-review',
      budget: '1.5k',
      details: 'Need a grant narrative review.',
    })

    assert.equal(received.length, 1)
    assert.equal(received[0].apikey, 'sb_secret_test_key')
    assert.equal(received[0].authorization, undefined)
  })
})
