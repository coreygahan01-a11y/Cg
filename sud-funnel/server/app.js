const express = require('express')
const crypto = require('node:crypto')
const { createD1 } = require('./phase2-store')
const PRODUCTS = Object.freeze({ checklist: { amount: 4900, name: 'Grant-readiness checklist' }, tracker: { amount: 14900, name: 'SUD trial tracker' } })
const safeEqual = (a, b) => typeof a === 'string' && typeof b === 'string' && crypto.timingSafeEqual(crypto.createHash('sha256').update(a).digest(), crypto.createHash('sha256').update(b).digest())
function buildApp({ env = process.env, request = fetch, store = createD1(env, request) } = {}) {
  const app = express()
  app.disable('x-powered-by')
  app.use(express.json({ limit: '16kb' }))
  app.use((req,res,next) => { res.set('Cache-Control','no-store'); next() })
  const preview = env.VERCEL_ENV === 'preview' || (!env.VERCEL && env.NODE_ENV === 'test')
  const enabled = preview && env.CG_PHASE2_ENABLED === 'true' && typeof env.CG_TEST_ACCESS_TOKEN === 'string' && env.CG_TEST_ACCESS_TOKEN.length >= 32 && !!store
  const stripeKey = env.CG_STRIPE_TEST_SECRET || ''
  let origin
  try { const candidate = env.VERCEL ? 'https://' + env.VERCEL_URL : env.CG_TEST_ORIGIN; const u = new URL(candidate); if (u.protocol === 'https:' && u.origin === candidate && (!env.VERCEL || u.hostname.endsWith('.vercel.app'))) origin = u.origin } catch {}
  const checkoutEnabled = enabled && /^sk_test_[A-Za-z0-9]+$/.test(stripeKey) && !!origin
  const api = express.Router()
  api.get('/health', (req,res) => res.json({ ok:true, preview: !!preview, testStorage:!!enabled, testCheckout:!!checkoutEnabled }))
  function auth(req,res,next) {
    if (!enabled) return res.status(503).json({error:'Preview test service is not configured.'})
    if (!safeEqual(req.get('x-cg-test-token'), env.CG_TEST_ACCESS_TOKEN)) return res.status(401).json({error:'Test access required.'})
    next()
  }
  const run = fn => (req,res,next) => Promise.resolve(fn(req,res)).catch(next)
  // Only synthetic contacts in this preview; never use real customer data.
  api.post('/test/leads', auth, run(async (req,res) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : ''
    const company = typeof req.body?.company === 'string' ? req.body.company.trim() : ''
    if (!/^[a-z0-9._+-]{1,64}@example\.com$/.test(email) || !/^test[ -][a-z0-9 -]{1,80}$/i.test(company)) return res.status(400).json({error:'Use an example.com email and a company starting with Test.'})
    const id=crypto.randomUUID()
    await store.query('INSERT INTO cg_phase2_leads (id,email,company,created_at) VALUES (?,?,?,?)',[id,email,company,new Date().toISOString()])
    res.status(201).json({id})
  }))
  api.get('/test/leads/:id', auth, run(async(req,res) => {
    const rows=await store.query('SELECT id,created_at FROM cg_phase2_leads WHERE id=?',[req.params.id])
    return rows.length ? res.json(rows[0]) : res.status(404).json({error:'Not found.'})
  }))
  async function stripe(path, form, idempotency) {
    const response = await request('https://api.stripe.com/v1/'+path, {
      method: form ? 'POST' : 'GET', headers: {Authorization:'Bearer '+stripeKey, ...(form ? {'Content-Type':'application/x-www-form-urlencoded','Idempotency-Key':idempotency}: {})},
      ...(form ? {body:new URLSearchParams(form)} : {}), signal:AbortSignal.timeout(8000)
    })
    const session=await response.json()
    if (!response.ok || session.livemode !== false || !/^cs_test_/.test(session.id || '')) throw new Error('test checkout unavailable')
    return session
  }
  api.post('/test/checkout', auth, run(async(req,res) => {
    if (!checkoutEnabled) return res.status(503).json({error:'Stripe sandbox checkout is not configured.'})
    const product=req.body?.product
    if (typeof product !== 'string' || !Object.hasOwn(PRODUCTS,product)) return res.status(400).json({error:'Unknown product.'})
    const item=PRODUCTS[product], id=crypto.randomUUID()
    await store.query('INSERT INTO cg_phase2_orders (id,product,amount,created_at) VALUES (?,?,?,?)',[id,product,item.amount,new Date().toISOString()])
    const session=await stripe('checkout/sessions', {
      mode:'payment', 'payment_method_types[]':'card', 'line_items[0][price_data][currency]':'usd',
      'line_items[0][price_data][unit_amount]':String(item.amount), 'line_items[0][price_data][product_data][name]':item.name,
      'line_items[0][quantity]':'1', 'metadata[order_id]':id, client_reference_id:id,
      success_url:origin+'/?test_order='+id, cancel_url:origin+'/?cancelled=1'
    },id)
    const url=new URL(session.url)
    if (url.protocol!=='https:' || url.hostname!=='checkout.stripe.com' || session.amount_total!==item.amount || session.currency!=='usd') throw new Error('unexpected checkout')
    await store.query('UPDATE cg_phase2_orders SET session_id=? WHERE id=?',[session.id,id])
    res.status(201).json({id,url:session.url})
  }))
  api.get('/test/orders/:id', auth, run(async(req,res) => {
    if (!checkoutEnabled) return res.status(503).json({error:'Stripe sandbox checkout is not configured.'})
    const [order]=await store.query('SELECT * FROM cg_phase2_orders WHERE id=?',[req.params.id])
    if (!order) return res.status(404).json({error:'Not found.'})
    if (!order.session_id) return res.json({id:order.id,status:'pending'})
    const session=await stripe('checkout/sessions/'+encodeURIComponent(order.session_id))
    if (session.id!==order.session_id || session.metadata?.order_id!==order.id || session.client_reference_id!==order.id || session.amount_total!==order.amount || session.currency!=='usd' || session.mode!=='payment') return res.status(409).json({error:'Payment verification mismatch.'})
    let status= session.payment_status==='paid' && session.status==='complete' ? 'paid' : session.status==='expired' ? 'expired' : 'pending'
    // Repeated reads are idempotent; a paid record is never downgraded.
    await store.query("UPDATE cg_phase2_orders SET status=? WHERE id=? AND status!='paid'",[status,order.id])
    res.json({id:order.id,status:order.status==='paid'?'paid':status})
  }))
  api.post(['/subscribe','/inquiries','/orders'],(req,res)=>res.status(503).json({error:'Public submissions are disabled in this preview.'}))
  app.use('/api',api)
  app.use('/',api)
  app.use((err,req,res,next)=> { console.error('[phase2] request failed'); res.status(503).json({error:'Preview service unavailable.'}) })
  return app
}
module.exports = buildApp()
module.exports.buildApp = buildApp
