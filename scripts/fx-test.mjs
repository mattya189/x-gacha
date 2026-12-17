import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
const read=f=>fs.readFileSync(f,'utf8');
let ops=[],notes=[],when=0,next,depth=0;
function record(key,...args){
 for(const n of args)if(typeof n==='number')assert.ok(Number.isFinite(n),key);
 ops.push([key,...args])
}
const ctx=new Proxy({globalAlpha:1,save(){depth++},restore(){depth--},
 createRadialGradient(){return {addColorStop(){}}},createLinearGradient(){return {addColorStop(){}}}},
 {get:(t,k)=>t[k]??((...args)=>record(k,...args))});
const canvas={getContext:()=>ctx,setAttribute(){},remove(){this.isConnected=false}};
const stage={getBoundingClientRect:()=>({left:0,top:0,width:352,height:418}),
 querySelector:s=>({getBoundingClientRect:()=>({left:s.includes('0')?46:270,top:120,width:36,height:36})}),
 appendChild(el){el.isConnected=true}};
const doc={querySelector:()=>stage,createElement:()=>canvas};
const param={setValueAtTime(...a){notes.push(a)},linearRampToValueAtTime(){},exponentialRampToValueAtTime(...a){notes.push(a)}};
const node=()=>({frequency:param,Q:{},gain:param,pan:{},start(t){notes.push(['start',t])},stop(){},connect(){}});
const ac={currentTime:10,sampleRate:44100,createGain:node,createBiquadFilter:node,createBufferSource:node,createOscillator:node,createStereoPanner:node,createBuffer:()=>({getChannelData:()=>new Float32Array(24000)})};
const fn=Function('document','performance','requestAnimationFrame','cancelAnimationFrame','window',read('engine.js')+'\n'+read('battle-fx.js')+'\n return {CombatFX,card,createBattle,advance,makeBoss,ability,bossArt}');
const {CombatFX:fx,card,advance,createBattle,ability,bossArt,makeBoss}=fn(doc,{now:()=>when},cb=>{next=cb;return 1},()=>{next=null},{devicePixelRatio:3});
const geometry=new Set(),sounds=new Set();
function step(ms){const cb=next;next=null;cb(when+=ms)}
for(const cue of fx.catalog){
 ops=[];notes=[];assert.ok(cue.color);
 fx.preview(cue.id,ac,0);
 for(const ms of [130,122,181,210,188,270])step(ms);
 assert.ok(notes.some(x=>x[0]==='start'),cue.sound);
 assert.equal(depth,0);assert.equal(next,null);assert.equal(canvas.isConnected,false);
 geometry.add(createHash('sha256').update(JSON.stringify(ops)).digest('hex'));
 sounds.add(JSON.stringify(notes))
}
assert.equal(geometry.size,135);assert.equal(new Set(fx.catalog.map(x=>x.sound)).size,30);assert.ok(sounds.size>=30);
notes=[];fx.preview(0,null,1);assert.equal(next,null);assert.equal(notes.length,0);fx.preview(1,null,2);assert.equal(canvas.isConnected,false);
const skills=new Set(),boss=new Set(),statuses=new Set(),bursts=new Set();
for(let i=1;i<=1500;i++){
 const a=ability(i);skills.add(fx.groups.skill[a.k].name);
 if(a.type===7)statuses.add(a.element);
 if(a.type===8)bursts.add(a.element)
}
for(let i=1;i<=600;i++)boss.add(fx.groups.boss[bossArt(i).motif].name);
assert.deepEqual([skills.size,boss.size,statuses.size,bursts.size],[60,30,12,12]);
const pool=JSON.parse(read('accounts.json')),team=pool.slice(0,8).map(x=>card(x,1797346800000));
const seen=new Set();
for(let seed=0;seed<40;seed++){
 const opt={seed,boss:!!(seed%2)};
 const cards=opt.boss?[...team.slice(0,4),makeBoss(pool[8],seed)]:team;
 const b=createBattle(cards,opt),ref=createBattle(cards,opt);
 const speed=[1,2,4,8][seed%4];
 while(b.result===null){
  advance(b);advance(ref);
  const jobs=fx.sequence(b);
  for(const job of jobs){
   seen.add(job.cue.key);assert.ok(job.to.every(i=>i===-1||b.us[i]))
  }
  if(seed<4&&jobs.length){
   fx.battle(b,false,null,0,speed);assert.ok(next);
   step(335/speed);step(b.result===null?340/speed:1320);assert.equal(next,null)
  }
 }
 assert.deepEqual(b.history,ref.history);assert.equal(b.result,ref.result);
 assert.equal(fx.sequence(b,true).length,1);
}
// Trigger each status payoff on a living front-row target.
for(const j of bursts){
 const list=Array.from({length:1500},(_,i)=>ability(i+1)).filter(a=>a.type===8&&a.element===j&&a.to!=='dead');
 const b=createBattle(team,{seed:100+j});
 b.us[0].skills=[list[0],list[0],list[0]];
 b.us[0].gauge=1000;
 for(const u of b.us.slice(4)){u.fx[j]=2;u.source[j]=0;u.life=u.hp=10000}
 advance(b);
 const job=fx.sequence(b).find(job=>job.cue===fx.groups.burst[j]);
 assert.ok(job,'burst '+j);seen.add(job.cue.key)
}
assert.equal(seen.size,6);
fx.stop();
console.log('FX OK',geometry.size,'color-independent drawing sequences,',sounds.size,'audio schedules including accents,',Array.from(seen),'40 deterministic matches');
