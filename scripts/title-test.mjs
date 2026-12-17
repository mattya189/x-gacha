// Offline fixture transport only. No test account is bundled with the deployed Worker.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {setTimeout as nap} from 'node:timers/promises'
import {localDB} from './local-db.mjs'
import app from '../worker/index.js'
const read=f=>fs.readFileSync(f,'utf8'),sample=JSON.parse(read('accounts.json')),DB=localDB(),env={DB,X_ADMIN:crypto.randomUUID()};
const realNow=Date.now;let time=realNow();Date.now=()=>time;
const token=k=>k.repeat(48),id=()=>crypto.randomUUID().replaceAll('-',''),proofs={}
let outage=false,delay=0,count=0;
const handles=Array.from({length:200},(_,i)=>'fixture'+i);
global.fetch=async input=>{
 count++;if(delay)await nap(delay);
 if(outage)throw Error('fixture failure');
 const url=new URL(input);
 if(url.hostname==='search.yahoo.co.jp'){
 const start=+url.searchParams.get('start')||1;
 const entry=handles.slice(start-1,start+39).map((screenName,i)=>({screenName,id:String(1000000000+start+i),text:'猫 また今日も',favoriteCount:1101}));
 return Response.json({timeline:{entry}})
 }
 if(url.hostname!=='api.fxtwitter.com')return new Response('',{status:404});
 const tail=url.pathname.split('/').pop(),post=url.pathname.startsWith('/status/'),h=post?handles[Number(tail)-1000000001]:tail;
 const user={id:String(10000000000+(h?.startsWith('fixture')?+h.slice(7):[...String(h)].reduce((s,c)=>s*31%10000007+c.charCodeAt(0),0))),name:'Fixture '+h,screen_name:h,protected:h==='locked',followers:20000,following:50,tweets:3200,media_count:14,joined:'2019-01-02',description:proofs[h]||''};
 if(h==='deleted')return Response.json({reason:'suspended'},{status:404});
 return Response.json(post?{tweet:{author:user,id:tail,text:'猫の冒険',likes:12,views:110,replies:3,reposts:2}}:{user})
}
const background=[]
const call=(k,obj)=>app.fetch(new Request('https://test/api/x',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token:token(k),...obj})}),env,{waitUntil:p=>background.push(Promise.resolve(p).catch(console.error))});
async function ask(k,a,p={},expected=200){
 const res=await call(k,{a,...p}),v=await res.json();assert.equal(res.status,expected,a+': '+JSON.stringify(v).slice(0,240));return v
}
const draw=(k,p={},s=200)=>ask(k,'draw',{op:id(),cat:0,n:10,mode:10,...p},s);
// Close after the receipt. No names request, open page, or browser timer.
const oldFetch=global.fetch
let ready=false,feeds=0
global.fetch=async input=>{
 const url=new URL(input)
 if(!url.pathname.endsWith('/statuses'))return oldFetch(input)
 feeds++
 const screen_name=url.pathname.split('/').at(-2)
 const author={screen_name,id:String(10000000000+Number(screen_name.slice(7)))}
 const tweets=['月の庭','夜を裂く','暁の詩','星の墓標','亡霊船','空の向こう','雪の記憶','最後の約束','彼岸花'].map((text,i)=>({
  text,id:String(8888800000+i),author,created_timestamp:Math.floor(time/1000)-[2,95,900][i%3]*86400
 }))
 await nap(15)
 return Response.json({tweets:ready?tweets:[]})
}
ready=true
const ten=await draw('e')
const get=cid=>JSON.parse(DB.prepare('SELECT stats FROM xcard WHERE cid=?').bind(cid).first().stats)
await Promise.all(background)
for(const u of ten.items){
 const t=get(u.cid).titles
 assert.equal(new Set(t.map(x=>x.title)).size,6)
 for(const age of [2,95,900])assert(t.some(x=>Math.floor((time-x.date)/86400000)===age))
}
assert.equal(DB.prepare('SELECT COUNT(*) AS n FROM xtitle_job').first().n,0)
const u=ten.items[0],cid=id(),v=DB.prepare('SELECT * FROM xcard WHERE cid=?').bind(u.cid).first()
const raw=JSON.parse(v.stats)
raw.titles=[raw.titles[0]]
DB.prepare('INSERT INTO xcard(cid,owner,handle,stats,moves) VALUES(?,?,?,?,?)').bind(cid,v.owner,v.handle,JSON.stringify(raw),JSON.stringify([null,13])).run()
const before=feeds
const result=await ask('e','names',{id:cid})
assert.equal(feeds,before)
assert.equal(result.titles[1],null)
assert.deepEqual(result.titles[0],raw.titles[0])
assert.equal(result.titles.filter(Boolean).length,5)
console.log('Detached ten-draw, six distinct names, three ages, cache and edit protection passed')
// Simulate a short first feed and then an unrelated visit after backoff.
const rescue=id()
const short={...raw,xid:'10000000999',titles:[raw.titles[0]],rarePost:null,phrases:[]}
DB.prepare('INSERT INTO xcard(cid,owner,handle,stats) VALUES(?,?,?,?)').bind(rescue,v.owner,'fixture999',JSON.stringify(short)).run()
ready=false
const partial=await ask('e','names',{id:rescue})
assert(partial.after63>0)
const requests=feeds
await ask('e','names',{id:rescue})
assert.equal(feeds,requests)
time+=11000;ready=true
await ask('b','state')
await Promise.all(background)
const fixed=get(rescue)
assert.deepEqual(fixed.titles[0],short.titles[0])
assert.equal(fixed.titles.filter(Boolean).length,6)
console.log('Server retry after disconnect and preservation of the original name passed')
