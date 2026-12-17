import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=f=>fs.readFileSync(f,'utf8'),engine=read('engine.js'),ui=read('ui.js'),pool=JSON.parse(read('accounts.json'));
const card=Function(engine+';return card')();
const day=Date.UTC(2026,11,15);
const rows=pool.map((a,i)=>({...a,posts:null,live:true,day,xid:String(10000000+i),serial:i+1}));
const speeds=rows.map(a=>card(a,day).profileSpeed);
assert.ok(new Set(speeds).size>=10);
assert.ok(speeds.every(n=>n>=38&&n<=112));
assert.equal(card({...rows[0],posts:0},day).profileSpeed,undefined);
assert.ok(card({...rows[0],m:100000},day).profileSpeed>card({...rows[0],m:0},day).profileSpeed);
assert.ok(new Set(rows.map(a=>card({...rows[0],m:null,xid:a.xid},day).profileSpeed)).size>5);
let saved;
const node={addEventListener(){},querySelector(){return node}};
function boot(){
 return Function('document','localStorage','pool','setTimeout',engine+'\n'+ui+'\nreturn {data,snapshot,slotList,boost,save};')({addEventListener(){},querySelector:()=>node},{getItem:()=>saved,setItem:(k,v)=>saved=v},pool,()=>0)
}
const g=boot();
const first=g.snapshot({...rows[0],limit:7,tickets:3,priorities:[0,2,3],titles:[{id:'100000000',title:'テスト技'}]},1,day);
const known=g.snapshot({...pool[1],live:true},2,day);
g.data.box={'c.1':first,'c.2':known};g.data.draws=2;g.save();
const old=JSON.parse(saved),target=old.box['c.1'];
delete target.profileSpeed;
target.fixed.spd=Math.round(60*(1+(first.pass.find(a=>a.k===4)?.val||0)/100));
saved=JSON.stringify(old);
const migrated=boot().data.box;
assert.deepEqual(migrated['c.1'].fixed,first.fixed);
assert.equal(migrated['c.1'].spd,first.spd);
assert.equal(migrated['c.1'].tickets,3);
assert.deepEqual(migrated['c.1'].priorities,[0,2,3]);
assert.deepEqual(migrated['c.2'].fixed,known.fixed);
assert.equal(JSON.parse(saved).box['c.1'].profileSpeed,speeds[0]);
assert.equal(boot().data.box['c.1'].spd,first.spd);
console.log('Speed migration and reload passed',speeds.length,new Set(speeds).size,Math.min(...speeds),Math.max(...speeds));
