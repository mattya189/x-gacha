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
const same=id(),race=await Promise.all([draw('f',{op:same}),draw('f',{op:same})]);
assert.deepEqual(race[0].items,race[1].items);
assert.equal(DB.prepare("SELECT COUNT(*) AS n FROM xcard").first().n,10);
// A migrated card has exactly one free reroll, checked on the server.
const oldCid=race[0].items[0].cid
await ask('f','reroll',{id:oldCid,slot:0,free61:true},400)
DB.prepare("UPDATE xcard SET stats=json_remove(stats,'$.release61') WHERE cid=?").bind(oldCid).run()
assert((await ask('f','reroll',{id:oldCid,slot:0,free61:true})).move>0)
await ask('f','reroll',{id:oldCid,slot:1,free61:true},400)
const A=await ask('a','state'),B=await ask('b','state');
assert.equal(A.credit,30);
const op=id(),first=await draw('a',{op});assert.equal(first.items.length,10);
assert.deepEqual((await draw('a',{op})).items,first.items);
await draw('a',{},400);time+=59999;await draw('a',{n:1},400);time++;await draw('a',{n:1});
const credit=(await ask('a','state')).credit;
await draw('a',{cat:5,ids:['locked','deleted'],coins:true},422);
assert.equal((await ask('a','state')).credit,credit);
const fate=await draw('a',{fate:true,n:1});assert.deepEqual(fate.items,(await draw('a',{fate:true,n:1})).items);
assert.notEqual((await draw('b',{fate:true,n:1})).items[0].cid,fate.items[0].cid);
const second=await draw('b'),ids=first.items.slice(0,4).map(u=>u.cid),idsB=second.items.slice(0,4).map(u=>u.cid);
await ask('a','challenge',{ids:idsB},403);await ask('a','challenge',{ids:[ids[0],ids[0],ids[0],ids[0]]},400);
for(const fair of [true,false]){
 const {id}=await ask('a','challenge',{ids,fair,hp:999999});
 assert((await ask('b','invite',{id})).cards.every(v=>v.hp<2000));
 const m=await ask('b','acceptFight',{ids:idsB,id});
 const history=(await ask('a','history')).rows;
 const re=await ask('a','replay',{id:history.at(-1).id});assert(re.seed!==undefined);
 const play=await ask('b','replay',{id:history.find(v=>v.mode==='friend'&&v.id===history.at(-1).id).id});assert.deepEqual(re,play);
 await ask('c','replay',{id:history[0].id},404);time++;
}
// Make these fixture grades deterministic for the cost cap.
for(const cid of ids.concat(idsB))DB.prepare("UPDATE xcard SET stats=json_set(stats,'$.rolledGrade',2) WHERE cid=?").bind(cid).run();
for(const [k,line] of [['a',ids],['b',idsB]])await ask(k,'enroll',{ids:line});
const other=(await ask('a','week')).other.player;const turn={day:(await ask('a','state')).day,slot:1,op:id(),target:other};
const match1=await ask('a','weekFight',turn);
assert.deepEqual(await ask('a','weekFight',turn),match1);
await ask('a','weekFight',{...turn,op:id()},409);
assert.equal((await ask('b','week')).board.length,2);
const pool=(await ask('a','draft')).pool;assert.deepEqual(pool,(await ask('b','draft')).pool);
for(let round=0;round<10;round++)await ask('a','draftFight',{round,line:[1,2,3,4]});
await ask('a','draftFight',{round:10,line:[0,1,2,3]},400);assert.equal((await ask('b','draft')).board[0].played,10);
const ex=(await ask('a','show',{category:2,ids})).id;
for(let i=0;i<2;i++)await ask('b','vote',{kind:'like',on:true,id:ex});
await ask('b','vote',{kind:'fav',on:true,id:ex});
assert.equal((await ask('b','gallery',{sort:2})).rows[0].likes,1);
await ask('b','report',{id:ex},404);
await ask('b','report',{handle:'fixture1',reason:2},404);
assert.equal(DB.prepare("SELECT COUNT(*) n FROM xentry WHERE kind='report'").first().n,0);
await ask('b','admin',{},403);
assert.equal((await ask('b','gallery')).rows[0].id,ex);
await ask('a','withdraw',{id:ex});assert.equal((await ask('b','gallery')).rows.length,0);
const trade={id:ids[0],other:ids[1],i:0,j:0};
await ask('a','trade',trade,422);
DB.prepare('INSERT INTO xtrade VALUES(?,?,?,0)').bind(A.owner,2,0).run();
let traded=false;
for(const i of [0,2,4])for(const j of [0,2,4]){
 if(traded)break;
 const r=await call('a',{a:'trade',...trade,i,j});traded=r.status===200;
}
assert(traded);await ask('a','trade',trade,422);
const room=(await ask('a','createRoom',{name:'テスト'})).id;
for(const [k,h,v] of [['a','fixture1',A],['b','fixture2',B]]){
 await ask(k,'apply',{id:room,handle:h},422);proofs[h]=v.proof;
 await ask(k,'apply',{id:room,handle:h});await ask('a','accept',{id:room,handle:h})
}
const pair=await draw('a',{cat:7,room,coins:true});
assert(pair.items.every(u=>['fixture1','fixture2'].includes(u.handle))&&new Set(pair.items.map(u=>u.cid)).size===10);
await ask('b','leave',{id:room});await draw('a',{cat:7,room,coins:true},400);
const u=pair.items[0],material=pair.items.slice(1).find(t=>t.handle===u.handle);
if(material){await ask('a','enhance',{id:u.cid,material:material.cid});await ask('a','reroll',{id:u.cid,slot:0});await ask('a','reroll',{id:u.cid,slot:0},400)}
await ask('a','discard',{id:ids[0]});await ask('a','challenge',{ids},403);
await ask('a','restoreCard',{id:ids[0]});await ask('a','challenge',{ids});
const named=await ask('a','names',{id:ids[0]});
await ask('b','names',{id:ids[0]},403);
const pid=named.titles[0]?.id;
assert(pid);if(pid){
 const z=await ask('a','challenge',{ids});
 await ask('c','admin',{secret:env.X_ADMIN,post:pid});
 assert.equal((await ask('b','invite',{id:z.id})).cards[0].moveset[0][1],'')
}
await ask('a','optout',{handle:'fixture1'},404);
assert.equal(DB.prepare("SELECT COUNT(*) n FROM xhide WHERE handle='fixture1'").first().n,0);
await ask('c','admin',{secret:env.X_ADMIN,handle:'fixture1'});
await draw('a',{cat:5,ids:['fixture1','fixture2'],coins:true},422);
console.log('Ownership, growth, replay, removed routes, suppression, invitation, weekly, draft, votes OK');
time+=8*86400000;
await ask('a','enroll',{ids:first.items.filter(t=>t.handle!=='fixture1').slice(0,4).map(t=>t.cid)},400);
const store=new Map(),storage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
let failOnce=false;
async function browserFetch(path,opts){
 if(path!=='/api/x')return Response.json({});
 await nap(60);const res=await app.fetch(new Request('https://test'+path,opts),env);
 if(failOnce){failOnce=false;throw Error('after commit')}
 return res
}
function boot(){
 const el={querySelector(){return el},addEventListener(){},open:false,showModal(){this.open=true},close(){this.open=false}},app={},doc={querySelector:q=>q==='#app'?app:el,addEventListener(){}};
 return Function('document','localStorage','pool','storyCast','setTimeout','fetch',read('engine.js')+'\n'+read('ui.js')+';return {data,act,apiX,drawX,save,app,teamCards,screen:()=>screen,recordDex,achievementsX,b:()=>battle}')(doc,storage,sample,JSON.parse(read('story.json')).flat(),(cb,t)=>{if(t===450||t===900)queueMicrotask(cb)},browserFetch)
}
let g=boot();g.data.mode=10;g.save();
await g.apiX('warm',{cat:0,mode:10});
for(const n of [1,10]){
 const times=[];
 for(let i=0;i<8;i++){
 time+=600000;g.data.edge=0;
 const prev=g.data.draws,t=performance.now();await g.drawX(n);
 times.push(Math.round(performance.now()-t));
 assert.equal(g.data.draws,prev+n);assert.equal(g.screen(),'result');assert(g.data.lastSpeedX[n][0]>=0)
 }
 console.log('UI to result, fixture latency 60 ms, '+n,times);
}
g=boot();assert.equal(g.data.draws,88);assert(g.achievementsX().length>=200);
failOnce=true;time+=600000;g.data.edge=0;await g.drawX(10);
assert.equal(g.data.draws,98);assert(!g.data.pendingX);g=boot();assert.equal(g.data.draws,98);
g.act('episode:1');g.act('skip');assert.equal(g.data.story,1);
console.log('Reload, 98 draws, HTTP response loss, first battle, achievements',g.achievementsX().length);

// An abandoned request must not lock navigation or overwrite a newer screen.
time+=600000;g.data.edge=0;g.act('home')
const abandoned=g.drawX(1)
assert.ok(g.data.pendingX)
g.act('cancel');g.act('box');assert.equal(g.screen(),'box')
await abandoned
assert.equal(g.screen(),'box')
await g.act('xResume')
assert.equal(g.data.draws,99);assert(!g.data.pendingX)
const stopped=id(),prior=await ask('b','state')
assert.equal((await ask('b','checkDraw',{op:stopped})).cancelled,true)
await draw('b',{op:stopped,coins:true,n:1},409)
assert.equal((await ask('b','state')).credit,prior.credit)

console.log('Interrupted draw, stale reply, navigation, receipt recovery and late debit protection OK')

// Let the previous transport finish its asynchronous title requests before swapping mocks.
await Promise.all(background)
// Requests use only the public profile and the fixed X image host.
const urls=[]
global.fetch=async input=>{
 const url=new URL(input);urls.push(url)
 if(url.hostname==='api.fxtwitter.com'){
  const h=url.pathname.split('/').pop()
  return Response.json({user:{screen_name:h,protected:h==='locked',avatar_url:'https://pbs.twimg.com/profile_images/123/current_normal.jpg'}})
 }
 assert.equal(url.hostname,'pbs.twimg.com')
 return url.pathname.endsWith('/current_normal.jpg')?new Response(new Uint8Array([1]),{headers:{'Content-Type':'image/jpeg'}}):new Response(null,{status:404})
}
const face=query=>app.fetch(new Request('https://test/api/face?'+query),env)
assert.equal((await face('id=0526yyy')).status,200)
assert.equal((await face('id=0526yyy&p=/profile_images/1/old.png')).status,200)
assert.equal(urls.filter(x=>x.hostname==='api.fxtwitter.com').length,1)
assert.equal((await face('id=locked')).status,404)
assert.equal((await face('id=fixture1')).status,404)
assert.equal((await face('id=a&p=https://other.test')).status,400)
assert.equal((await face('id=a/b')).status,400)
console.log('Avatar lookup, size fallback, cache, stale URLs and exclusions OK')
// Exercise the real directory, history and receipt paths against an isolated DB.
// Transport fixtures never enter the deployed Worker.
const dirs=localDB(),testToken=token('d')
const testCall=async p=>{
 const resp=await app.fetch(new Request('https://test/api/x',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...p,token:testToken})}),{DB:dirs})
 const value=await resp.json();assert.equal(resp.status,200,value.error);return value
}
global.fetch=async input=>{
 const url=new URL(input)
 if(url.hostname==='query.wikidata.org'){
  const q=url.searchParams.get('query')
  const prefix=q.includes('VALUES ?job')?'person':q.includes('P17')?'company':q.includes('P106 wd:Q17125263')?'creator':'fixture'
  if(prefix==='person')assert(q.includes('wdt:P27 wd:Q17')&&q.includes('wdt:P31 wd:Q5'))
  if(prefix==='company')assert(q.includes('wdt:P17 wd:Q17')||q.includes('Q1480166'))
  return Response.json({results:{bindings:Array.from({length:10500},(_,i)=>({h:{value:prefix+i}}))}})
 }
 if(url.hostname==='raw.githubusercontent.com')return Response.json({channels:[{kind:'virtual',role:'vtuber',externals:{twitter:'fixtureV'}}]})
 assert.equal(url.hostname,'api.fxtwitter.com')
 const h=url.pathname.split('/').pop()
 return Response.json({user:{id:h,screen_name:h,name:h,followers:20000,following:5,tweets:5,joined:'2019-01-01'}})
}
for(let i=0;i<16;i++){time+=60000;if(!(await testCall({a:'directory'})).more)break}
const counts=(await testCall({a:'directory'})).counts
assert([0,1,2,3,4,14,15,16].every(c=>counts[c]>=10500))
for(const cat of [1,2,3,4,14,15,16]){
 const last=[]
 for(let turn=0;turn<60;turn++){
  time+=600001
  const result=await testCall({a:'draw',op:id(),cat,n:10})
  for(const row of result.items){
   if(cat>=14)assert(row.cat===cat&&row.handle.startsWith(['person','company','creator'][cat-14]))
   assert(!last.slice(-500).includes(row.handle),row.handle)
   last.push(row.handle)
  }
 }
 assert.equal(last.length,600)
 console.log('Category',cat,'600 cards, no repeat within 500')
}
