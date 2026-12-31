'use strict'

const crypto = require('crypto')

const TABLES = {
  subscribers: 'sud_digest_subscribers',
  inquiries: 'sud_inquiries',
  orders: 'sud_toolkit_waitlist',
}

const memory = {
  subscribers: [],
  inquiries: [],
  orders: [],
}

function serviceKey() {
  return process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY || ''
}

function usingMemory() {
  return process.env.SUD_FUNNEL_STORE === 'memory'
}

function isConfigured() {
  if (usingMemory()) return true
  return Boolean(process.env.SUPABASE_URL && serviceKey())
}

function resetMemoryStore() {
  memory.subscribers = []
  memory.inquiries = []
  memory.orders = []
}

function listMemoryRecords(kind) {
  return memory[kind].map((row) => ({ ...row }))
}

function missingStorageError() {
  const error = new Error('Lead storage is not configured.')
  error.code = 'STORAGE_UNCONFIGURED'
  error.status = 503
  return error
}

function supabaseHeaders(key, prefer) {
  const headers = {
    apikey: key,
    'Content-Type': 'application/json',
    Prefer: prefer,
  }
  // New secret keys (`sb_secret_...`) are not JWTs. PostgREST rejects them as
  // Bearer tokens, so send those keys only on the `apikey` header. Legacy
  // service_role JWTs still need both headers.
  if (!key.startsWith('sb_')) headers.Authorization = `Bearer ${key}`
  return headers
}

async function supabaseRequest(table, { method = 'POST', query = '', body, prefer = 'return=representation' } = {}) {
  const base = String(process.env.SUPABASE_URL || '').replace(/\/$/, '')
  const key = serviceKey()
  if (!base || !key) throw missingStorageError()

  const response = await fetch(`${base}/rest/v1/${table}${query}`, {
    method,
    headers: supabaseHeaders(key, prefer),
    body: body === undefined ? undefined : JSON.stringify(body),
  })

  const text = await response.text()
  let data = null
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = { message: text }
    }
  }

  if (!response.ok) {
    const error = new Error(data?.message || data?.error || `Supabase request failed (${response.status})`)
    error.status = 502
    error.details = data
    throw error
  }

  return data
}

function firstRow(data) {
  if (Array.isArray(data)) return data[0]
  return data
}

async function saveSubscriber({ email, plan }) {
  if (!isConfigured()) throw missingStorageError()

  if (usingMemory()) {
    const existing = memory.subscribers.find((row) => row.email === email)
    if (existing) {
      existing.plan = plan
      existing.updated_at = new Date().toISOString()
      return { id: existing.id, plan: existing.plan }
    }
    const record = {
      id: crypto.randomUUID(),
      email,
      plan,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    memory.subscribers.push(record)
    return { id: record.id, plan: record.plan }
  }

  const data = await supabaseRequest(TABLES.subscribers, {
    query: '?on_conflict=email',
    prefer: 'resolution=merge-duplicates,return=representation',
    body: { email, plan, updated_at: new Date().toISOString() },
  })
  const row = firstRow(data)
  return { id: row.id, plan: row.plan }
}

async function saveInquiry(record) {
  if (!isConfigured()) throw missingStorageError()

  if (usingMemory()) {
    const row = { id: crypto.randomUUID(), ...record, created_at: new Date().toISOString() }
    memory.inquiries.push(row)
    return { id: row.id }
  }

  const data = await supabaseRequest(TABLES.inquiries, { body: record })
  return { id: firstRow(data).id }
}

async function saveOrder(record) {
  if (!isConfigured()) throw missingStorageError()

  if (usingMemory()) {
    const row = { id: crypto.randomUUID(), ...record, created_at: new Date().toISOString() }
    memory.orders.push(row)
    return { id: row.id }
  }

  const data = await supabaseRequest(TABLES.orders, { body: record })
  return { id: firstRow(data).id }
}

module.exports = {
  isConfigured,
  resetMemoryStore,
  listMemoryRecords,
  saveSubscriber,
  saveInquiry,
  saveOrder,
}
