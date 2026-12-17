import fs from 'node:fs'
import assert from 'node:assert/strict'
import {fork} from 'node:child_process'
const standard=process.env.DRAW_ODDS==='1'
const n=+process.argv[2]||100000,parts=6;
const {advance,createBattle,ability,card,typesOf,formsX,seeded,rareRoll,rollGrade,formIndex}=Function(fs.readFileSync('engine.js','utf8')+';return {advance,createBattle,ability,card,typesOf,formsX,seeded,rareRoll,rollGrade,formIndex}')();
const totals={},incr=(key,v,z=0,m=1)=>{const t=totals[key]??=[0,0,0];t[0]+=m;t[1]+=v;t[2]+=z};
if(process.argv[3]){
 const job=+process.argv[3],random=seeded(job*30219267),ri=k=>Math.floor(random()*k);
 const moves=[0,1].map(p=>Array.from({length:1500},(_,i)=>ability(i+1,!!p)));
 for(let i=job-1;i<n;i+=parts){
 const cards=Array.from({length:8},(_,j)=>{
 const f=ri(6),count=[90,580,2050,15500,52000,1050000][f],forced=(i*8+j)%8;
 const unique=standard?rareRoll(random,{handle:'fixture'+j}):forced?formsX[forced][1]+ri(formsX[forced][2]):0;
 const fi=formIndex({unique});
 const v=card({handle:'fixture'+j,rolledGrade:rollGrade(random),f:count,b:ri(2000),posts:ri(55000),joined:'201'+ri(10)+'-01-01',er:random()*5,m:ri(10000),replyRate:random(),drawIds:[Array.from({length:3},()=>ri(1500)+1),Array.from({length:3},()=>ri(1500)+1)]},1797470000000);
 return {...v,unique,strategy:ri(8),ultimate:ri(8),fi}
 });
 // Fisher-Yates using the same published seed. No live account is simulated.
 for(let j=7;j>0;j--){const k=ri(j+1);[cards[j],cards[k]]=[cards[k],cards[j]]}
 const b=createBattle(cards,{seed:i*3377+1});
 while(b.result===null&&b.step<200)advance(b);
 assert(b.result!==null&&b.us.every(v=>Number.isFinite(v.life)&&v.life>=0&&v.life<=v.hp&&v.stacks<=100));
 incr('matches',b.step,Number(b.step===100));incr('events',b.events,Number(b.events>=12000));
 for(const [j,u] of cards.entries()){
 const w=b.result===2?.5:Number(b.result===Number(j>=4)),who=b.us[j];
 for(const k of ['rarity/'+u.rarity,'form/'+u.fi,'role/'+typesOf(u)[0],'f/'+u.f,'row/'+(j%4<2?'front':'rear')])incr(k,w,who.damage);
 for(const a of u.skills)incr('skill/'+a.id,w);
 for(const a of u.pass)incr('pass/'+a.id,w);
 for(const a of u.skills)for(const p of u.pass)incr('combo/'+a.k+'-'+p.k,w);
 if(u.unique)incr('exclusive/'+u.unique,w,Number(who.xUses>0))
 }
 }
 process.send(totals)
}else{
 await Promise.all(Array.from({length:parts},(_,i)=>new Promise((res,rej)=>{
 const job=fork(process.argv[1],[n,i+1]);job.on('message',m=>{for(const [k,[n,w,z]] of Object.entries(m))incr(k,w,z,n)});job.on('exit',c=>c?rej(Error('worker '+i)):res())
 })));
 fs.writeFileSync(standard?'../odds50.json':'../balance50.json',JSON.stringify(totals));
 for(const [k,[count,w,z]] of Object.entries(totals))if(!/^(skill|pass|combo|exclusive)/.test(k))console.log(k,count,(w/count).toFixed(4),z)
}
