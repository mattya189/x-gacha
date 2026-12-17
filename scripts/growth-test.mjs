import assert from 'node:assert/strict';
import fs from 'node:fs';
let now=Date.now();
class Clock extends Date {static now(){return now}}
const read=f=>fs.readFileSync(f,'utf8');
let saved,rand=.01;
const math=Object.create(Math);math.random=()=>rand;
const node={open:false,showModal(){this.open=true},close(){this.open=false},addEventListener(){},querySelector(){return this}};
const app={},doc={querySelector:q=>q==='#app'?app:node,addEventListener(){}};
const storage={getItem:()=>saved,setItem:(k,v)=>saved=v};
const pool=JSON.parse(read('accounts.json'));
const api=async path=>Response.json({...pool[0],live:true,handle:new URL(path,'https://test').searchParams.get('id'),f:20,
 phrases:[{id:'123456789',title:'寝落ち大王'}],titles:[{id:'123456780',title:'元の技'}]});
function boot(){
 return Function('Date','document','localStorage','pool','fetch','setTimeout','Math',read('engine.js')+'\n'+read('ui.js')+'\nreturn {data,act,draw,slotList,shardsFor,unit,kind,card};')(Clock,doc,storage,pool,api,()=>0,math)
}
let g=boot();
for(const h of ['user','user','other','donor']){now+=60000;await g.draw(1,h)}
const a='c.1',get=()=>g.data.box[a],base=get().fixed;
g.act('box');g.act('info:'+a);assert.match(node.innerHTML,/育成/);
g.act('grow:'+a);g.act('limit:'+a);g.act('confirmUp:'+a+':c.2');assert.match(node.innerHTML,/消費/);
for(const x of ['c.1','c.3','gem'])g.act('upgrade:'+a+':'+x);
assert.equal(get().limit,0);
g.act('upgrade:'+a+':c.2');assert.equal(get().tickets,1);assert.equal(get().hp,Math.round(base.hp*1.05));assert.ok(!g.data.box['c.2']);
g.act('drop:c.3');assert.equal(g.data.vault.length,3);assert.equal(g.data.shards,1);
g.act('undoDrop');assert.equal(g.data.vault.length,0);assert.equal(g.data.shards,0);
rand=.8;g.act('drop:c.3');assert.equal(g.data.vault.length,3);
g.act('undoDrop');
g.data.box['c.4'].loot=[0,1];g.act('drop:c.4');
g.act('moves:'+a);g.act('confirmMove:'+a+':0:0');assert.match(node.innerHTML,/上書き/);
g.act('moveSlot:'+a+':1:0');assert.equal(g.data.vault.length,2);
g.act('rolls:'+a);g.act('confirmRoll:'+a+':0');
rand=.49;g.act('rollSlot:'+a+':0');assert.equal(get().skills[0].name,'寝落ち大王');assert.equal(get().tickets,0);
g.act('moveSlot:'+a+':0:0');assert.equal(g.data.vault.length,1);assert.equal(get().skills[0].name,'元の技');
g.act('undoDrop');assert.equal(g.data.vault.length,1);
g=boot();assert.equal(get().skills[0].post.id,'123456780');assert.equal(get().limit,1);
g.data.shards=100;
for(let i=0;i<22;i++)g.act('upgrade:'+a+':gem');
assert.equal(get().limit,20);assert.equal(get().tickets,19);assert.equal(g.data.shards,5);
for(const k of ['atk','def','hp','spd','int'])assert.equal(get()[k],base[k]*2);
g=boot();assert.equal(g.unit(get(),0).life,base.hp*2);
rand=.5;g.act('rollSlot:'+a+':1');assert.equal(get().pass[0].name,get().pass[0].standard);
const after=get().hp;
g=boot();assert.equal(get().hp,after);assert.equal(get().tickets,18);
g.act('moveSlot:'+a+':1:0');assert.equal(get().hp,base.hp*2);assert.equal(g.data.vault.length,0);
for(const [i,n] of [1,3,6,12,24,48].entries())assert.equal(g.shardsFor({rarity:i}),n);
console.log('Growth, cap, rewards, undo, both skill types, 50% boundary and battle stats passed');
