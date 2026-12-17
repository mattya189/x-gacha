// Offline fixture transport only. No test account is bundled with the deployed Worker.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {setTimeout as nap} from 'node:timers/promises'
import {localDB} from '../scripts/local-db.mjs'
import app from '../worker/cloudflare.mjs'
const read=f=>fs.readFileSync(f,'utf8'),sample=JSON.parse(read('accounts.json')),DB=localDB(),env={DB,X_ADMIN:crypto.randomUUID()};
DB.prepare("CREATE TABLE cf_move(id INTEGER PRIMARY KEY, phase TEXT,idx INTEGER,cursor INTEGER,expiry INTEGER)").run();DB.prepare("INSERT INTO cf_move(id,phase) VALUES (1,'live')").run();
const changes=()=>DB.prepare("SELECT total_changes() AS n").first().n;
const before=changes()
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
console.log('10-pull',changes()-before)
const start=changes()
for(const u of ten.items)await ask('e','names',{id:u.cid})
console.log('10 lookups',changes()-start)
