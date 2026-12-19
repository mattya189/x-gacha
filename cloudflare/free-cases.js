const log=console.log
console.log=()=>{}
const op=id(),ten=await draw('e',{op})
await Promise.all(background.splice(0))
log('draw',changes()-before,ten.items.length,DB.prepare('SELECT length(payload) AS n FROM xreceipt').all())
const ids=ten.items.map(u=>u.cid)
const certs=Object.fromEntries(ten.items.map(u=>[u.cid,u.cert64]))
assert.deepEqual((await draw('e',{op})).items,ten.items)
const group=await ask('e','titles64',{ids:ids.slice(0,3),certs})
assert.equal(group.rows.length,3)
assert.equal(group.rows[0].titles.filter(Boolean).length,6)
const first=ids[0]
const row=group.rows[0]
certs[first]=[...certs[first],[row.titles,row.rarePost],row.seal]
const display={ids:ids.slice(0,4),certs,category:2}
await ask('e','show',display)
await ask('d','show',display,403)
await ask('e','show',{...display,certs:{...certs,[first]:[certs[first][0]+' ',certs[first][1]]}},403)
assert.equal(DB.prepare('SELECT count(*) n FROM xcard').first().n,0)
await ask('e','discard',{id:first,certs})
await ask('e','discard',{id:first,certs},403)
assert.equal(JSON.parse(DB.prepare('SELECT stats FROM xcard WHERE cid=?').bind(first).first().stats).titles.length,6)
await ask('e','restoreCard',{id:first})
time+=31000
await ask('e','show',display)
const old=await draw('a',{pack64:false})
await Promise.all(background.splice(0))
await ask('a','show',{category:2,ids:old.items.map(u=>u.cid).slice(0,4)})
log('PASS replay, titles, legacy, exhibition, owner, tamper, discard, restore')
const users=Number(process.env.USERS||2)
const expired=DB.prepare("INSERT INTO xreceipt VALUES('expired',?,?,?)")
for(let i=0;i<users*25;i++)expired.bind(id(),time-4*86400000,'{}').run()
const base=changes(),t0=performance.now()
let pulls=0,requests=0
for(let round=0;round<25;round++){
 time+=600001
 for(let player=1;player<=users;player++){
  const who=(player+100).toString(16)
  if(!round){
   await ask(who,'state');await ask(who,'draft');await ask(who,'week',{past:0});await ask(who,'warm',{cat:0,mode:10});requests+=4
   for(const url of ['/','/machine.webp']){
    await app.fetch(new Request('https://test'+url,{headers:{cookie:'xg_ready=1'}}),env,{waitUntil:p=>background.push(p)});requests++
   }
  }
  const r=await draw(who);requests++
  for(let i=0;i<10;i+=6){await ask(who,'faces64',{handles:r.items.slice(i,i+6).map(u=>u.handle)});requests++}
  if(!round){
   const squad=r.items.slice(0,4)
   await ask(who,'show',{category:2,ids:squad.map(u=>u.cid),certs:Object.fromEntries(squad.map(u=>[u.cid,u.cert64]))})
   requests++
  }
  for(let i=0;i<10;i+=3){
   const cards=r.items.slice(i,i+3)
   const result=await ask(who,'titles64',{ids:cards.map(u=>u.cid),certs:Object.fromEntries(cards.map(u=>[u.cid,u.cert64]))})
   requests++;pulls+=result.rows.length
  }
  await Promise.all(background.splice(0))
 }
 if(round%5===4)log({round,pulls,requests,rows:changes()-base,seconds:(performance.now()-t0)/1000})
}
assert.equal(pulls,250*users)
const overdue=DB.prepare("SELECT count(*) n FROM xreceipt WHERE owner='expired'").first().n
log({users,pulls,requests,overdue,changes:changes()-base,bytes:DB.prepare('SELECT page_count*page_size n FROM pragma_page_count,pragma_page_size').first().n,feeds,count})
const admin=(auth='')=>app.fetch(new Request('https://test/usage64',{method:'POST',headers:{authorization:'Bearer '+auth}}),env,{})
assert.equal((await admin()).status,403)
assert.equal((await admin(env.X_ADMIN)).status,200)
const dashboard=await app.fetch(new Request('https://test/usage64'),env,{})
assert.match(await dashboard.text(),/無料枠の使用状況/)
time+=4*86400000
DB.prepare("DELETE FROM xreceipt WHERE at<? AND length(op)=32").bind(time-3*86400000).run()
await ask('e','show',display)
log('PASS dashboard gate, team after receipt expiry')
