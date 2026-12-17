import assert from 'node:assert/strict'
import {localDB} from './local-db.mjs'
import app from '../worker/index.js'
const DB=localDB(),env={DB},real=Date.now
let now=real(),fail=false,revoked=false
Date.now=()=>now
const root='basefixture',profile=(h,id)=>({name:'test',id:id||String(10000+[...h].reduce((n,ch)=>n*3+ch.charCodeAt(0),0)),screen_name:h,protected:h==='locked',followers:25,following:64,tweets:150,joined:'2015-01-02'})
const fixtures={following:['one','two','one','same','three','locked','blocked',root],followers:['two','one','same','four','locked',root]}
const reqs=[]
const reply=(id,from,to,extra={})=>({id:String(id+100000000000),screenName:from,inReplyToScreenName:to,created_timestamp:Math.floor(now/1000)-60,text:'@'+to+' hello',...extra})
global.fetch=async input=>{
 const url=new URL(input);reqs.push(url.pathname)
 if(url.pathname==='/2/profile/recovery'||url.pathname==='/recovery')return Response.json({code:404},{status:404})
 if(url.pathname==='/status/111222333')return Response.json({tweet:{id:'111222333',author:profile('recovery')}})
 if(url.pathname==='/status/100000000030'||url.pathname==='/status/100000000031'){
  const id=url.pathname.split('/').at(-1)
  return Response.json({tweet:{id,author:profile(id.endsWith('0')?'alpha':'beta'),replying_to:root}})
 }
 if(url.hostname==='search.yahoo.co.jp'){
  const q=url.searchParams.get('p')
  if(q==='ID:recovery')return Response.json({timeline:{entry:[{screenName:'recovery',id:'111222333'}]}})
  if(q==='ID:'+root)return Response.json({timeline:{entry:[reply(1,root,'alpha',{inReplyToScreenName:null,replyUrl:'https://x.com/alpha/status/8888888888'}),reply(2,root,'beta',{inReplyToScreenName:null,inReplyTo:'100000000031'}),reply(3,root,'unilateral'),reply(4,root,'ancient',{created_timestamp:Math.floor(now/1000)-31*86400}),reply(7,root,'retweet',{retweet:true}),reply(8,root,'mention',{inReplyToScreenName:null})]}})
  if(q==='@'+root)return Response.json({timeline:{entry:['alpha','beta','outsider','ancient','retweet','mention'].map((from,i)=>reply(30+i,from,root))}})
  throw Error('unexpected query')
 }
 const [,v,path,h,kind]=url.pathname.split('/')
 if(!kind)return Response.json({user:profile(h)})
 if(kind==='statuses')return Response.json({results:[]})
 if(fail)return Response.json({code:503},{status:503})
 const next=url.searchParams.has('cursor')
 const rows=(next?['last']:fixtures[kind]).map(x=>profile(x,x==='same'&&kind==='followers'?'987':undefined))
 if(revoked)rows.forEach(u=>u.protected=true)
 return Response.json({code:200,results:rows,cursor:{bottom:next?null:'cursor-value'}})
}
const op=()=>crypto.randomUUID().replaceAll('-','')
async function ask(a,data={},expected=200,k='c',ctx){
 const result=await app.fetch(new Request('https://local/api/x',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token:k.repeat(48),a,...data})}),env,ctx)
 const v=await result.json()
 assert.equal(result.status,expected,[a,v.error].join(' '));return v
}
const spec=(cat,depth=1)=>({cat,network:{handle:root,depth}})
DB.prepare('INSERT INTO xhide VALUES(?,?)').bind('blocked',now).run()
for(const [cat,count] of [[5,4],[6,4],[12,2],[13,2]]){
 const s=await ask('network',spec(cat));assert.equal(s.count,count)
 assert(!s.rows);assert(!s.members);assert.equal(s.more,cat!==13)
 const key=op(),d=await ask('draw',{...spec(cat),ids:['cheat','locked'],op:key,n:10,coins:cat!==5})
 assert.equal(d.items.length,10);assert.equal(new Set(d.items.map(u=>u.cid)).size,10)
 assert(d.items.every(u=>u.cat===cat&&u.category===cat&&!['cheat','locked','blocked',root].includes(u.handle)))
 if(cat===12||cat===13)assert.deepEqual([...new Set(d.items.map(u=>u.handle))].sort(),cat===12?['one','two']:['alpha','beta'])
 assert.deepEqual((await ask('draw',{...spec(cat),op:key,n:10})).items,d.items)
}
assert.equal(reqs.filter(s=>s.endsWith('/following')).length,1)
assert.equal((await ask('network',spec(12,2))).count,3)
assert.equal((await ask('network',spec(5,2))).more,false)
const b=await ask('state')
await ask('draw',{cat:12,n:1,coins:true,ids:['one','two'],op:op()},422)
for(const handle of ['blocked','locked','../../foo','@name'])await ask('network',{cat:5,network:{handle}},422,'a')
await ask('network',{cat:5,network:{handle:root,xid:'1'}},422,'a')
now+=200000;fail=true
await ask('draw',{...spec(6),op:op(),n:1,coins:true},422)
fail=false;revoked=true
await ask('draw',{...spec(5),op:op(),n:1},422)
const after=await ask('state');assert.equal(b.edge,after.edge);assert.equal(b.credit,after.credit)
assert.equal(DB.prepare('SELECT COUNT(*) n FROM xcard').first().n,40)
console.log('Four categories, pagination, public filtering, bidirectional replies, stale/forged identity, retries, no charge on outage OK')

now+=200000;revoked=false
assert.equal((await ask('network',{cat:5,network:{handle:'recovery'}})).count,5)

const jobs=[]
const pre=await ask('network',spec(13),200,'d',{waitUntil(job){jobs.push(job)}})
assert.equal(pre.count,2)
assert(jobs.length)
await Promise.all(jobs)
const calls=reqs.length
const quick=await ask('draw',{...spec(13),op:op(),n:1},200,'d')
assert.equal(quick.items.length,1)
assert.equal(reqs.length,calls)
console.log('Warm social draw without a new outbound request OK')
