import fs from 'node:fs'
import {fork} from 'node:child_process'
import assert from 'node:assert/strict'
const N=+process.argv[2]||1000000,threads=8
if(!process.argv[3]){
const results=await Promise.all(Array.from({length:threads},(_,i)=>new Promise((res,rej)=>{const f=fork(process.argv[1],[N,i+1]);f.on('message',res);f.on('exit',code=>code&&rej(Error('worker '+code)))})))
const out=results.reduce((acc,row)=>{for(const k in row)acc[k]=(acc[k]||0)+row[k];return acc},{})
console.log(out)
}else{
const {advance,createBattle,ability,card,seeded}=Function(fs.readFileSync('engine.js','utf8')+';return {advance,createBattle,ability,card,seeded}')()
const both=[false,true].map(p=>Array.from({length:1500},(_,i)=>ability(i+1,p))),rng=seeded(393939*process.argv[3]),ri=n=>Math.floor(rng()*n)
const units=Array.from({length:500},(_,i)=>card({handle:'u'+i,f:ri(100000),b:100,posts:ri(30000),m:ri(1000),joined:'2020-02-02',er:rng()*3},1797470000000))
let out={matches:0,steps:0,cap:0,events:0}
for(let i=process.argv[3]-1;i<N;i+=threads){
const pos=ri(8),form=i%3,team=Array.from({length:8},(_,j)=>({...units[ri(500)],unique:j!==pos?0:form===1?ri(250)+1:form===2?ri(150)+251:0,skills:[0,1,2].map(()=>both[0][ri(1500)]),pass:[0,1,2].map(()=>both[1][ri(1500)]),strategy:ri(8),ultimate:ri(8)}))
const b=createBattle(team,{seed:i+21})
while(b.result===null&&b.step<101)advance(b)
assert(b.result!==null&&b.us.every(u=>[u.life,u.mp,u.hp,u.gauge,u.shield].every(Number.isFinite)&&u.life>=0&&u.life<=u.hp&&u.mp>=0&&u.mp<=8))
out.matches++;out.steps+=b.step;out.cap+=+(b.step===100);out.events+=+(b.events>=12000)
out[form]=(out[form]||0)+(b.result===2?.5:Number(b.result===Number(pos>=4)))
if(out.matches%2500===0)console.log(process.argv[3],out.matches)
}
process.send(out)
}
