import fs from 'node:fs';
import assert from 'node:assert/strict';
const read=f=>fs.readFileSync(f,'utf8'),source=read('engine.js'),pool=JSON.parse(read('accounts.json'));
const g=Function(source+';return {formIndex,card,rarePower,rareRoll,createBattle,advance,compactArena,arenaCard,makeBoss,triggerRare,ability}')();
const team=pool.slice(0,8).map(x=>g.card(x,1797346800000));
const odds=Array(8).fill(0);
for(let i=0;i<10000;i++){
 const id=g.rareRoll(()=>(i+.5)/10000);
 odds[g.formIndex({unique:id})]++
}
assert.deepEqual(odds,[9874,50,10,30,20,10,5,1]);
const all=new Set(),names=new Set(),fired=new Set();
function verify(b){
 for(const v of b.us){
  assert.ok(v.life>=0&&v.life<=v.hp&&v.mp>=0&&v.mp<=8&&v.shield>=0&&v.shield<=v.hp&&Number.isFinite(v.gauge));
  if(v.special?.eternal)assert.ok(v.charge>=0&&v.charge<v.special.cap)
 }
}
function finish(b){
 while(b.result===null){
  g.advance(b);verify(b);assert.ok(b.step<=160);
  for(const s of b.specials)fired.add(b.us[s.i].unique)
 }
 return b.history
}
for(let unique=1;unique<=400;unique++){
 const v={...team[0],unique};
 const a=g.rarePower(v);all.add(a.desc);
 assert.ok(!a.desc.includes('undefined'));
 if(a.eternal)assert.equal(a.name,'永遠の'+v.name);else names.add(a.name);
 const copy=g.arenaCard(g.compactArena({...v,moveset:v.skills.flatMap((x,i)=>[x,v.pass[i]]).map(x=>[x.id,x.name])}));
 assert.equal(copy.unique,unique);assert.equal(copy.pass.length,3);assert.equal(copy.skills.length,3);
 const cards=[v,...team.slice(1)];
 const b=g.createBattle(cards,{seed:unique}),u=b.us[0];
 b.cues=[];b.specials=[];b.chain=1;
 const before=b.us.map(t=>t.life);
 u.charge=99;
 g.triggerRare(b,u,{a:g.ability(1),targets:[4]},()=>{},before);
 if(unique>=126&&unique<=130)assert.equal(a.rare61,unique);else assert.equal(b.specials[0].name,a.name);verify(b);
 const hist=finish(g.createBattle(cards,{seed:unique}));
 assert.deepEqual(hist,finish(g.createBattle(cards,{seed:unique})))
}
assert.equal(names.size,250);assert.equal(all.size,400);
for(let seed=0;seed<150;seed++){
 const cards=team.map((u,i)=>({...u,unique:1+(seed*13+i*53)%400}));
 finish(g.createBattle(cards,{seed,rule:seed%11}));
 finish(g.createBattle([...cards.slice(0,4),g.makeBoss(pool[10],seed)],{seed,boss:true}))
}
console.log('Odds',odds,'400 distinct descriptions and releases, 1100 matches, observed activations',fired.size);
let stored;
const storage={getItem:()=>stored,setItem:(_,v)=>stored=v};
const node={open:false,showModal(){this.open=true},close(){this.open=false},addEventListener(){},querySelector(){return this}};
const app={},doc={querySelector:q=>q==='#app'?app:node,addEventListener(){}};
const fetch=async path=>path.includes('recent?')?Response.json({handles:['test']}):Response.json({...pool[0],handle:'test',live:true,titles:[{id:'12345678',title:'以前の技名'}]});
function boot(){return Function('document','localStorage','pool','setTimeout','fetch',source+'\n'+read('ui.js')+'\nreturn {data,draw,save,act,slotList,game:()=>battle,roll:r=>{rareRoll=()=>r}}')(doc,storage,pool,()=>0,fetch)}
let game=boot();game.roll(400);await game.draw(1);game=boot();
const first=game.data.box['c.1'];assert.equal(first.unique,400);assert.equal(first.skills[0].name,'以前の技名');
game.data.shards=1e5;game.act('upgrade:c.1:gem');game.act('rollSlot:c.1:2');game=boot();
assert.equal(game.data.box['c.1'].unique,400);assert.equal(game.data.box['c.1'].limit,1);
const legal=game.slotList(game.data.box['c.1']).map(a=>a.name);
game.act('drop:c.1');assert.ok(game.data.vault.length&&game.data.vault.every(t=>legal.includes(t.name)));
game.act('undoDrop');assert.equal(game.data.box['c.1'].unique,400);
game.act('rareTrial:251');assert.equal(game.game().us[0].unique,251);game.act('skip');assert.equal(game.data.wins,0);
assert.equal(Object.keys(game.data.box).length,1);
console.log('Persistence, limit, reroll, transfer, undo, arena packing and loan trial passed');
