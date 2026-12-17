import assert from 'node:assert/strict'
import fs from 'node:fs'
import {localDB} from './local-db.mjs'
import app from '../worker/index.js'
const DB=localDB(),engine=Function(fs.readFileSync('engine.js','utf8')+';return {card,rollGrade,arenaCard,xDay,xWeek,advance,createBattle}')()
const real=Date.now
let t=Date.parse('2026-12-16T14:30:00Z')
Date.now=()=>t
const uid=()=>crypto.randomUUID().replaceAll('-','')
const raw=JSON.parse(fs.readFileSync('accounts.json'))[0]
const distribution=Array(6).fill(0)
for(let k=0;k<10000;k++)distribution[engine.rollGrade(()=>(k+.5)/10000)]++
assert.deepEqual(distribution,[5000,2800,1400,600,170,30])
for(const f of [0,1,100000000]){
 let prev
 for(let r=0;r<6;r++){
  const v=engine.card({...raw,f,rolledGrade:r})
  assert.equal(v.rarity,r)
  if(prev)for(const key of ['hp','atk','def','int','spd','crit','sup','res'])assert(v[key]>prev[key],key)
  prev=v
 }
}
async function ask(k,a,data={},expected=200){
 const res=await app.fetch(new Request('https://test/api/x',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({a,token:k.repeat(48),...data})}),{DB})
 const v=await res.json();assert.equal(res.status,expected,a+' '+JSON.stringify(v).slice(0,135));return v
}
const reg=(k,action='list',props={},code=200)=>ask(k,'arena',{action,...props},code)
const teams={}
for(const k of ['a','b']){
 const state=await ask(k,'state'),ids=[]
 for(let i=0;i<5;i++){
  const cid=uid(),handle='fixture'+k+i
  DB.prepare('INSERT INTO xcard(cid,owner,wk,handle,stats) VALUES(?,?,?,?,?)').bind(cid,state.owner,state.wk,handle,JSON.stringify({...raw,cid,day:t,handle,xid:handle,f:i===0?2000000:1,rolledGrade:[0,1,2,5,4][i]})).run()
  ids.push(cid)
 }
 const over=ids.slice(1);await reg(k,'register',{ids:over},422);await ask(k,'enroll',{ids:over},422)
 const team={ids:ids.slice(0,4)}
 await ask(k,'enroll',team)
 teams[k]=await reg(k,'register',team)
 assert.equal(teams[k].me.cost,12)
}
const other=teams.b.player
assert.equal(teams.a.player.length,12)
assert.equal((await reg('a')).board.length,2)
assert.equal((await reg('a','friendly',{target:other})).delta,0)
const credit=(await ask('a','state')).credit
for(const week of [true,false]){
 const view=()=>week?ask('a','week'):reg('a')
 const fight=(x,n)=>week?ask('a','weekFight',x,n):reg('a','match',x,n)
 for(let i=1;i<=30;i++){
  const info=await view()
  assert.equal(info.quota.used,i-1)
  const payload={target:week?info.other.player:other,op:uid(),day:info.quota.day,slot:i}
  if(i===21)await fight(payload,402)
  payload.buy=i>20
  if(i===21){
   const {owner,credit:before}=await ask('a','state')
   const setCoins=n=>DB.prepare('UPDATE xwallet SET coins=? WHERE owner=?').bind(n,owner).run()
   setCoins(0)
   await fight(payload,402)
   assert.equal((await view()).quota.used,20)
   setCoins(before)
   const both=await Promise.all([fight(payload),fight(payload)])
   assert.deepEqual(both[0],both[1])
  }
  const game=await fight(payload)
  assert.equal(game.price,Number(i>20))
  assert.deepEqual(game.cards.slice(0,4).map(v=>v.rarity),[0,1,2,5])
  if(i===1){
   const b=engine.createBattle(game.cards.map(engine.arenaCard),{seed:game.seed})
   while(b.result===null)engine.advance(b)
   assert.equal(game.result,b.result)
   await fight({...payload,op:uid()},409)
  }
  t+=21000
 }
 assert.equal((await view()).quota.used,30)
 await fight({target:other,slot:31,day:engine.xDay(t),op:uid(),buy:true},400)
 assert.equal((await ask('a','state')).credit,credit-(week?10:20))
}
assert.equal((await reg('a','friendly',{target:other})).delta,0)
assert.equal((await reg('b')).quota.used,0)
assert.equal((await ask('b','week')).quota.used,0)
assert.equal((await ask('a','week')).board.find(x=>x.mine).played,30)
assert.equal((await reg('a')).board.find(x=>x.player===teams.a.player).games,30)
t=Date.parse('2026-12-16T15:00:00Z')
for(const v of [await reg('a'),await ask('a','week')])assert.equal(v.quota.used,0)
t=Date.parse('2026-12-20T15:00:00Z')
assert((await reg('a')).reward>0)
assert((await ask('a','week',{past:1})).prize.amount>0)
assert.equal((await reg('a','remove')).me,null)
Date.now=real
console.log('Arena: grade bands, stats, cost 12, 2x30 battles, retries, limits, practice, JST and prizes passed')
