// Offline marketing report. No network, no emails, no writes.
const fs = require('node:fs');
const stages = ['identified','qualified','contacted','replied','meeting','proposal','won','lost','do not contact'];
function summarize(store, pipeline = []) {
  for (const k of ['subscribers','inquiries','orders']) if (!Array.isArray(store[k])) throw Error('Invalid funnel store: '+k);
  if (!Array.isArray(pipeline)) throw Error('Invalid pipeline');
  const stageCounts = Object.fromEntries(stages.map(s=>[s,0]));
  const ids = new Set();
  let verifiedRevenueCents=0, verifiedPayments=0;
  for(const lead of pipeline){
    if(typeof lead.id!=='string'||!lead.id||ids.has(lead.id)||!stages.includes(lead.stage)) throw Error('Invalid or duplicate lead');
    ids.add(lead.id); stageCounts[lead.stage]++;
    if(lead.paymentVerified === true){
      if(lead.stage!=='won'||!Number.isSafeInteger(lead.paidCents)||lead.paidCents<0) throw Error('Invalid verified payment');
      verifiedRevenueCents+=lead.paidCents; verifiedPayments++;
    }
  }
  return {funnel:{subscribers:store.subscribers.length,inquiries:store.inquiries.length,orderReservations:store.orders.length},pipeline:stageCounts,verifiedPayments,verifiedRevenueCents,notes:['Reservations are not purchases.','Revenue reflects only manually verified payment records.','Counts are lifetime totals for supplied files, not weekly conversion rates.']};
}
module.exports={summarize};
if(require.main===module){
  try{
    const [storePath,pipelinePath]=process.argv.slice(2);
    if(!storePath||!pipelinePath) throw Error('Usage: node marketing/report.cjs /secure/funnel.json /secure/pipeline.json');
    const load=p=>JSON.parse(fs.readFileSync(p,'utf8'));
    console.log(JSON.stringify(summarize(load(storePath),load(pipelinePath)),null,2));
  }catch(e){console.error(e.message);process.exitCode=1;}
}
