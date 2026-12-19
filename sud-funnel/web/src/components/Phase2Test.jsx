import {useEffect,useState} from 'react'
export default function Phase2Test(){
  const [cap,setCap]=useState(null),[token,setToken]=useState(''),[product,setProduct]=useState('checklist'),[order,setOrder]=useState(new URLSearchParams(location.search).get('test_order')||''),[message,setMessage]=useState(''),[busy,setBusy]=useState(false)
  useEffect(()=>{fetch('/api/health').then(r=>r.json()).then(setCap).catch(()=>{})},[])
  async function run(kind){
    setBusy(true);setMessage('')
    try{
      const opts={headers:{'Content-Type':'application/json','x-cg-test-token':token}}
      if(kind==='lead'){opts.method='POST';opts.body=JSON.stringify({email:'preview@example.com',company:'Test CG'})}
      if(kind==='checkout'){opts.method='POST';opts.body=JSON.stringify({product})}
      const target=kind==='lead'?'/api/test/leads':kind==='checkout'?'/api/test/checkout':'/api/test/orders/'+encodeURIComponent(order)
      const r=await fetch(target,opts),d=await r.json();if(!r.ok)throw Error(d.error||'Test failed')
      if(kind==='lead'){const read=await fetch('/api/test/leads/'+encodeURIComponent(d.id),{headers:opts.headers});if(!read.ok)throw Error('Lead created but read failed');setMessage('Synthetic lead saved and read: '+d.id)}
      else if(kind==='checkout'){setOrder(d.id);location.assign(d.url)}
      else setMessage('Verified sandbox order: '+d.status)
    }catch(e){setMessage(e.message)}finally{setBusy(false)}
  }
  if(!cap?.testStorage)return null
  return <section className="section" id="phase2-test"><div className="wrap"><h2>Private sandbox tests</h2><p>Use synthetic data only. No real charges or fulfillment. Enter your preview access token again after returning from Checkout.</p><label>Preview test token <input type="password" value={token} onChange={e=>setToken(e.target.value)} autoComplete="off"/></label><button className="btn" disabled={!token||busy} onClick={()=>run('lead')}>Save test lead</button>{cap.testCheckout&&<><label>Test product <select value={product} onChange={e=>setProduct(e.target.value)}><option value="checklist">$49 checklist</option><option value="tracker">$149 tracker</option></select></label><button className="btn" disabled={!token||busy} onClick={()=>run('checkout')}>Open Stripe test checkout</button><label>Test order ID <input value={order} onChange={e=>setOrder(e.target.value)}/></label><button className="btn" disabled={!token||!order||busy} onClick={()=>run('status')}>Verify test payment</button></>}<p role="status">{message}</p></div></section>
}
