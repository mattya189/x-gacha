import assert from 'node:assert/strict';
import fs from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
const read=f=>fs.readFileSync(f,'utf8'),pool=JSON.parse(read('accounts.json'));
const el={querySelector(){return el},addEventListener(){},open:true,showModal(){this.open=true},close(){this.open=false}};
const app={},doc={querySelector:s=>s==='#app'?app:el,addEventListener(){}};
let pages=0;
const mock=async path=>{
 if(path==='/api/tower')return Response.json({foes:pool.slice(0,4),ok:true});
 if(path.startsWith('/api/recent'))return Response.json({rows:[{handle:'guest'}]});
 if(path.startsWith('/api/user'))return Response.json({...pool[0],live:true,handle:'guest'});
 if(path.startsWith('/api/boss-posts')){
  const n=pages++;return Response.json({items:Array.from({length:100},(_,i)=>({id:String(100000000+n*100+i),title:'返信'+(n*100+i)})),cursor:'page'+(n+1)})
 }
};
const fn=Function('document','localStorage','pool','setTimeout','fetch',read('engine.js')+'\n'+read('ui.js')+'\n'+read('online.mjs')+'\nreturn {draw,data,act,card,advance,createBattle,makeBoss,ability,tierOf,draftNumbers,arenaAPI,arenaCard,packTeam,day:dateKey,b:()=>battle,rolesOf,sampleTexts,towerMenu};');
const g=fn(doc,{getItem:()=>null,setItem(){}},pool,(cb,ms)=>{if(ms===750)cb()},mock);
const odds=Array(6).fill(0);
for(let i=0;i<10000;i++)odds[g.tierOf(g.draftNumbers([i])[0])]++;
assert.deepEqual(odds,[5000,2800,1400,600,170,30]);
for(const p of [true,false]){
 const set=new Set();for(let i=1;i<=1500;i++){
  const a=g.ability(i,p);assert.ok(a.tags.length&&a.power>0&&!a.desc.includes('undefined'));set.add(a.type)
 }
 assert.equal(set.size,12)
}
const team=pool.slice(0,8).map(u=>g.card(u));
const finish=b=>{while(b.result===null){
 g.advance(b);assert.ok(b.step<=160);
 for(const v of b.us)assert.ok(v.life>=0&&v.life<=v.hp&&Number.isFinite(v.spd)&&v.mp>=0&&v.mp<=8&&v.shield<=v.hp)
}return b.result};
const signatures=new Set();let wins=0,stacks=0;const arts=new Map(),decks=new Set(),uses=Array(600).fill(0);
for(let n=0;n<1000;n++){
 const v=g.makeBoss(pool[9],n);
 for(const phase of v.phases)for(const a of phase.skills)if(a.exclusive){arts.set(a.id,a.name);uses[a.id-1]++}
 decks.add(v.phases.flatMap(p=>p.skills.filter(a=>a.exclusive).map(a=>a.id)).sort((x,y)=>x-y).join(','));
 assert.equal(new Set(v.phases.flatMap(p=>p.skills.filter(a=>a.exclusive).map(a=>a.id))).size,6);
 assert.equal(new Set(v.phases.flatMap(p=>p.pass.map(a=>a.id))).size,9);
 assert.equal(new Set(v.phases.flatMap(p=>p.skills.map(a=>(a.exclusive?'B':'#')+a.id))).size,9);
 signatures.add([v.boss.power,v.boss.threshold,...v.skills.map(a=>a.id),...v.pass.map(a=>a.id)].join());
 const b=g.createBattle(team.slice(0,4).concat(v),{seed:n,boss:true});
 if(finish(b)===0)wins++;
 if(b.us[4].moves>=v.boss.threshold)stacks++
}
assert.equal(signatures.size,1000);assert.equal(arts.size,600);assert.equal(new Set(arts.values()).size,600);assert.equal(decks.size,1000);assert.ok(uses.every(n=>n===10));console.log("600 exclusive skills used 10 times each, 1000 distinct unordered decks");
for(let i=0;i<110;i++){
 const b=g.createBattle(team,{rule:i%11,seed:i,gifts:[i%96]});
 finish(b)
}
console.log({odds,bosses:signatures.size,wins,stacks});
await g.draw(10,'',true);g.act('battle');g.act('plans');g.act('auto:0');g.act('battle');
assert.match(app.innerHTML,/アリーナ/);
g.act('tower');await g.act('climb');g.act('skip');g.act('report');g.act('rematch');
assert.ok(!g.data.run?.picks);
g.act('close');g.act('battle');await g.act('boss');
assert.equal(g.data.dailyBoss.count,3000);assert.equal(pages,32);assert.equal(g.data.dailyBoss.titles.length,18);
g.act('bossGo');assert.equal(g.b().us.length,5);g.act('skip');g.act('finish');
await g.act('boss');assert.equal(pages,32);g.act('close');
const sql=new DatabaseSync(':memory:');sql.exec(read('drizzle/0000_arena.sql'));
const db={prepare(query){const s=sql.prepare(query);return {bind(...a){return {first:()=>s.get(...a),run:()=>({meta:s.run(...a)}),all:()=>({results:s.all(...a)})}}}}};
const req=async(action,key='a',target='',team=g.packTeam(),league=0)=>{
 const res=await g.arenaAPI(new Request('https://test/api/arena',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token:key.repeat(48),league,action,target,team})}),db);return res.json()
};
const me=await req('register'),other=await req('register','b');
assert.notEqual(me.player,other.player);
const game=await req('match','a',other.player);
assert.equal(game.result,finish(g.createBattle(game.cards.map(g.arenaCard),{seed:game.seed})));
assert.ok((await req('match','a',other.player)).error);
assert.equal((await req('friendly','a',other.player)).delta,0);
assert.equal((await req('list')).board.length,2);
assert.equal((await req('remove')).me,null);
console.log('Boss paging, tower, strategies, two-player league, replay, practice, cooldown and removal passed')
