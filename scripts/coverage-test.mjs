// Exercise every exclusive skill alongside every normal and passive ID.
// This measures co-equipment and battle completion, not simultaneous activation.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {fork} from 'node:child_process'
const {advance,createBattle,card,kind}=Function(fs.readFileSync('engine.js','utf8')+';return {advance,createBattle,card,kind}')()
const lanes=6,n=900*500/8
const trio=k=>[k+1,k+501,k+1001]
for(let k=0;k<500;k++)assert.equal(new Set(trio(k).map(kind)).size,3)
if(process.argv[2]){
 const lane=Number(process.argv[2]);let matches=0,steps=0,timeout=0,over=0,acts=0
 for(let i=lane;i<n;i+=lanes){
  const cards=Array.from({length:8},(_,j)=>{
   const key=((8*i+j)*7919+13)%450000,unique=1+Math.floor(key/500),k=key%500
   const drawIds=[trio(k),trio((k*43+unique)%500)]
   const c=card({handle:'fixture'+j,posts:23000,joined:'2020-01-01',er:2.1,m:51,b:90,f:3000,drawIds},1797470000000)
   assert(c.skills.every((a,p)=>a.id===drawIds[0][p])&&c.pass.every((a,p)=>a.id===drawIds[1][p]))
   return {...c,unique}
  })
  const b=createBattle(cards,{seed:i*701+997})
  while(b.result===null&&b.step<201)advance(b)
  assert([0,1,2].includes(b.result))
  for(const [j,u] of b.us.entries()){
   assert(u.unique===cards[j].unique&&u.special.id+(u.special.eternal?250:0)===u.unique)
   assert(Number.isFinite(u.life)&&u.life>=0&&u.life<=u.hp&&u.stacks<=100)
   acts+=Number(u.xUses>0)
  }
  matches++;steps+=b.step;timeout+=Number(b.step>=100);over+=Number(b.events>=12000)
 }
 process.send({matches,steps,timeout,over,acts})
}else{
 const keys=new Set(Array.from({length:450000},(_,k)=>(k*7919+13)%450000))
 assert.equal(keys.size,450000)
 assert.equal(new Set(Array.from({length:500},(_,i)=>i*43%500)).size,500)
 const total={}
 await Promise.all(Array.from({length:lanes},(_,i)=>new Promise((ok,fail)=>{
  const p=fork(process.argv[1],[String(i)])
  p.on('message',v=>{for(const [k,n] of Object.entries(v))total[k]=(total[k]||0)+n})
  p.on('exit',code=>code?fail(Error('failure in lane '+i)):ok())
 })))
 assert.equal(total.matches,n);assert.equal(total.over,0)
 console.log('2700000 equipped pairs',total)
}
