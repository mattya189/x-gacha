import fs from 'node:fs'
import assert from 'node:assert/strict'
const read=f=>fs.readFileSync(f,'utf8'),key='tgb.m189.v1';
const v=JSON.parse(read('scripts/legacy-fixture.json'));
Object.assign(v,{coins:129,story:301,best:49,ticketsX:[9,25],queue:[],badge:'テスト',bossWins:93});
Object.assign(v.box['c.1'],{favorite:true,unique:355,xid:'12345678901234567'});
const orig=JSON.stringify(v),store=new Map([[key,orig]]);
function boot(full=false){
 const node={querySelector(){return node},close(){},addEventListener(){}},storage={getItem:k=>store.get(k)??null,setItem:(k,v)=>{if(full)throw Error('QuotaExceeded');store.set(k,v)},removeItem:k=>store.delete(k)};
 return Function('document','localStorage','setTimeout','pool',read('engine.js')+'\n'+read('ui.js')+'\nreturn {data,save,saveLocked,slotList}')(node,storage,()=>0,JSON.parse(read('accounts.json')))
}
const blocked=boot(true);assert(blocked.saveLocked);assert(!blocked.save());assert.equal(store.get(key),orig)
for(let i=0;i<2;i++){
 const g=boot();assert(g.save());assert.equal(store.get(key+'.pre42'),orig);
 for(const k of ['team','coins','story','best','ticketsX','shards','wins','draws','vault','bossWins'])assert.deepEqual(g.data[k],v[k]);
 const a=g.data.box['c.1'];assert.equal(a.uid,'c.1');assert(a.favorite);assert.equal(a.unique,355);assert.equal(a.xid,v.box['c.1'].xid);
 assert.deepEqual(g.slotList(a).map(s=>s.name),v.box['c.1'].fixed.names)
}
store.set(key,'invalid');const corrupt=boot();assert(corrupt.saveLocked);assert(!corrupt.save());assert.equal(store.get(key),'invalid')
console.log('pre42 snapshot, quota failure, malformed JSON, progression and rare card roundtrip OK')
