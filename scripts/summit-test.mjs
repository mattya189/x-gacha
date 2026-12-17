import assert from 'node:assert/strict';
import fs from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
const read=f=>fs.readFileSync(f,'utf8'),pool=JSON.parse(read('accounts.json'));
const el={querySelector(){return el},addEventListener(){},open:true,showModal(){this.open=true},close(){this.open=false}};
const doc={querySelector:s=>s==='#app'?{}:el,addEventListener(){}};
const sql=new DatabaseSync(':memory:');sql.exec(read('drizzle/0001_streak.sql'));
const db={batch:ops=>ops.map(o=>o.run()),prepare(query){const s=sql.prepare(query);return {all:()=>({results:s.all()}),bind(...a){return {first:()=>s.get(...a),run:()=>s.run(...a)}}}}};
let stored;
const cast=JSON.parse(read('story.json')).flat();
let serial=0;
const searchPage=async()=>Array.from({length:20},()=>({screenName:'user'+(++serial),id:String(100000000+serial),userId:String(123000000+serial)}));
const g=Function('searchPage','shuffle','contexts','channels','storyCast','document','localStorage','pool','setTimeout','fetch',read('engine.js')+'\n'+read('ui.js')+'\n'+read('online.mjs')+'\n'+read('server.mjs').slice(read('server.mjs').indexOf('async function drawTowerOpponents'))+'\nreturn {draw,checkCast,storyTeam,data,act,encounter,advance,createBattle,settle,summitAPI,packTeam,syncWins,showLevel,b:()=>battle};')(searchPage,x=>Array.from(x),['word'],[],cast,doc,{getItem:()=>null,setItem:(k,v)=>stored=v},pool,()=>{},async(path,opts)=>g.summitAPI(new Request('https://test/api/tower',opts),db,pool));
await g.draw(10,'',true);g.act('battle');
const combos=new Set(),handles=new Set(),builds=new Set(),skills=new Set();
g.checkCast(cast);
assert.equal(new Set(cast.map(a=>a[3])).size,2000);
assert.throws(()=>g.checkCast(cast.slice(1)));
const duplicate=structuredClone(cast);duplicate[0][0]=duplicate[1][0].toUpperCase();
assert.throws(()=>g.checkCast(duplicate));
assert.throws(()=>g.storyTeam(cast,0));assert.throws(()=>g.storyTeam(cast,501));
for(let n=1;n<=500;n++){
 const foes=g.storyTeam(cast,n);
 assert.deepEqual(foes,g.storyTeam(cast,n));
 assert.equal(foes.length,4);
 for(const v of foes){
  handles.add(v.handle.toLowerCase());
  assert.ok(cast.slice((n-1)*4,n*4).some(([h])=>h===v.handle));
  assert.equal(v.skills.length,3);assert.equal(v.pass.length,3);
  skills.add(v.skills.map(a=>a.id).join(','));
  builds.add(v.skills.concat(v.pass).map(a=>a.id).join(','))
 }
 combos.add(foes.map(v=>v.handle).join());
 const b=g.createBattle(g.encounter(pool,1).concat(foes),{seed:n,mode:'story',stage:n});
 while(b.result===null)g.advance(b);
 assert.ok(b.us.every(v=>Number.isFinite(v.life)));
}
assert.equal(handles.size,2000);assert.equal(builds.size,2000);assert.equal(skills.size,2000);
console.log('Unique story accounts / moves / builds:',handles.size,skills.size,builds.size);
console.log('500 simulations',combos.size,'distinct enemy teams');
for(const u of Object.values(g.data.box))Object.assign(u,{hp:2000,atk:420,def:450,int:590,spd:430});
g.act('story');g.act('episode:1');assert.deepEqual(g.b().us.slice(4).map(v=>v.handle),g.storyTeam(cast,1).map(v=>v.handle));g.act('skip');assert.equal(g.data.story,1);g.act('finish');
for(let n=2;n<=500;n++){const b={opt:{stage:n,mode:'story'},result:0};g.settle(b);g.settle({...b,paid:false})}
assert.equal(g.data.story,500);assert.deepEqual(g.data.ticketsX,[125,125]);
const initial=g.data.coins;
for(let n=1;n<=21;n++){
 g.act('tower');await g.act('climb');assert.equal(g.b().us.length,8);
 const {id,foes}=g.data.run.pending;
 assert.equal(new Set(foes.map(a=>a.handle)).size,4);
 assert.ok(foes.every(a=>a.towerEnemy&&!pool.some(b=>a.handle===b.handle)));
 const ask=async entry=>g.summitAPI(new Request('https://test/api/tower',{method:'POST',body:JSON.stringify({token:g.data.playerToken,entry})}),db);
 const retry=await (await ask({id,n,draw:true})).json();
 assert.deepEqual(retry.foes,foes);
 assert.equal((await ask({id,n,team:g.packTeam(),gifts:[110]})).status,409);
 g.act('skip');
 assert.equal(g.b().result,0);await g.syncWins();assert.equal(g.data.queue.length,0);
 assert.ok(!g.data.run.picks&&!g.data.run.gifts&&!g.b().opt.gifts);g.act('rematch')
}
assert.equal(g.data.coins,initial+40);
g.act('bank');assert.equal(g.data.coins,initial+61);
const readBoard=async entry=>g.summitAPI(new Request('https://test/api/tower',{method:'POST',body:JSON.stringify({token:g.data.playerToken,entry})}),db,pool);
const board=await (await readBoard()).json();assert.equal(board.me.wins,21);
assert.equal((await readBoard({id:1,n:2,gifts:[2],team:g.packTeam()})).status,409);
for(let i=0;i<2;i++)g.settle({opt:{mode:'boss',day:10},result:0});
assert.equal(g.data.coins,initial+76);
assert.deepEqual([0,1,2,3,4,5].map(rarity=>g.showLevel([{rarity}])),[0,0,0,1,2,3]);
assert.equal(g.showLevel([{unique:1,rarity:0},{unique:251,rarity:0}]),5);
console.log('streak + rank + rewards + reveal checks passed')
