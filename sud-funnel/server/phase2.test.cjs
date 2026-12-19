const {test}=require('node:test')
const assert=require('node:assert/strict')
const {DatabaseSync}=require('node:sqlite')
const {mkdtempSync,rmSync}=require('node:fs')
const os=require('node:os'),path=require('node:path')
const {buildApp}=require('./app')
const {SCHEMA,createD1}=require('./phase2-store')
const token='x'.repeat(40)
const env={NODE_ENV:'test',CG_PHASE2_ENABLED:'true',CG_TEST_ACCESS_TOKEN:token,CG_STRIPE_TEST_SECRET:'sk_test_fake',CG_TEST_ORIGIN:'https://preview.example.com'}
const headers={'Content-Type':'application/json','x-cg-test-token':token}
async function serve(app,fn){const s=app.listen(0,'127.0.0.1');await new Promise(r=>s.once('listening',r));try{await fn('http://127.0.0.1:'+s.address().port)}finally{await new Promise(r=>s.close(r))}}
test('storage adapter sends parameterized D1 requests and fails closed',async()=>{
 const e={CG_D1_ACCOUNT_ID:'a'.repeat(32),CG_D1_DATABASE_ID:'a'.repeat(36),CG_D1_TOKEN:'fake'}
 const store=createD1(e,async(url,opts)=>{assert.match(url,/api.cloudflare.com/);assert.deepEqual(JSON.parse(opts.body),{sql:'SELECT ?',params:['x']});return Response.json({success:true,result:[{success:true,results:[{value:'x'}]}]})})
 assert.deepEqual(await store.query('SELECT ?',['x']),[{value:'x'}]);assert.equal(createD1({}),null)
})
test('preview gates, synthetic lead persistence across restart, fixed checkout, cancellation, verification and replay',async()=>{
 const dir=mkdtempSync(path.join(os.tmpdir(),'cg-test-'));const file=path.join(dir,'test.db')
 let db=new DatabaseSync(file);db.exec(SCHEMA)
 const store={query:async(sql,params=[])=>{const stmt=db.prepare(sql);return sql.startsWith('SELECT')?stmt.all(...params):(stmt.run(...params),[])}}
 let session,requests=0
 const request=async(url,opts)=>{requests++;assert.equal(opts.headers.Authorization,'Bearer sk_test_fake')
 if(opts.method==='POST'){const p=new URLSearchParams(opts.body);assert.equal(p.get('line_items[0][price_data][unit_amount]'),'4900');const id=p.get('metadata[order_id]');session={id:'cs_test_example',url:'https://checkout.stripe.com/c/pay/test',livemode:false,amount_total:4900,currency:'usd',mode:'payment',metadata:{order_id:id},client_reference_id:id,status:'open',payment_status:'unpaid'}}
 return Response.json(session)}
 let lead,order
 try {
 await serve(buildApp({env:{...env,VERCEL:'1',VERCEL_ENV:'production'},store,request}),async(u)=>{assert.equal((await fetch(u+'/api/test/checkout',{method:'POST',headers,body:'{"product":"checklist"}'})).status,503);assert.equal(requests,0)})
 await serve(buildApp({env:{...env,CG_STRIPE_TEST_SECRET:'sk_live_fake'},store,request}),async(u)=>{assert.equal((await fetch(u+'/api/test/checkout',{method:'POST',headers,body:'{"product":"checklist"}'})).status,503);assert.equal(requests,0)})
 await serve(buildApp({env,store,request}),async(u)=>{
 const post=(p,body,h=headers)=>fetch(u+'/api/test/'+p,{method:'POST',headers:h,body:JSON.stringify(body)})
 assert.equal((await post('leads',{email:'x@example.com',company:'Test CG'},{})).status,401)
 assert.equal((await post('leads',{email:'real@other.com',company:'Test CG'})).status,400)
 let r=await post('leads',{email:'x@example.com',company:'Test CG'});assert.equal(r.status,201);lead=(await r.json()).id
 assert.equal((await post('checkout',{product:'__proto__'})).status,400)
 r=await post('checkout',{product:'checklist',amount:1});assert.equal(r.status,201);order=(await r.json()).id
 assert.equal((await fetch(u+'/api/test/orders/'+order,{headers}).then(r=>r.json())).status,'pending')
 session.status='expired';assert.equal((await fetch(u+'/api/test/orders/'+order,{headers}).then(r=>r.json())).status,'expired')
 session.status='complete';session.payment_status='unpaid';assert.equal((await fetch(u+'/api/test/orders/'+order,{headers}).then(r=>r.json())).status,'pending')
 session.payment_status='paid';session.amount_total=1;assert.equal((await fetch(u+'/api/test/orders/'+order,{headers})).status,409)
 session.amount_total=4900;session.livemode=true;assert.equal((await fetch(u+'/api/test/orders/'+order,{headers})).status,503);session.livemode=false
 assert.equal((await fetch(u+'/api/test/orders/'+order,{headers}).then(r=>r.json())).status,'paid')
 assert.equal((await fetch(u+'/api/test/orders/'+order,{headers}).then(r=>r.json())).status,'paid')
 })
 db.close();db=new DatabaseSync(file)
 await serve(buildApp({env,store,request}),async(u)=>{assert.equal((await fetch(u+'/api/test/leads/'+lead,{headers})).status,200);assert.equal((await fetch(u+'/api/test/orders/'+order,{headers}).then(r=>r.json())).status,'paid')})
 }finally{db.close();rmSync(dir,{recursive:true,force:true})}
})
