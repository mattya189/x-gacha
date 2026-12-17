import fs from 'node:fs';
import assert from 'node:assert/strict';
const pool=JSON.parse(fs.readFileSync('accounts.json')),node={querySelector(){return node},close(){},addEventListener(){}};
let raw;
function boot(root){
 const read=f=>fs.readFileSync(root+'/'+f,'utf8');
 return Function('document','localStorage','setTimeout','pool',read('engine.js')+'\n'+read('ui.js')+'\nreturn {data,snapshot,save,slotList}')(node,{getItem:()=>raw,setItem:(k,v)=>raw=v},()=>0,pool)
}
const path='scripts/legacy-fixture.json';
if(process.argv[2]){
 const g=boot(process.argv[2]);
 for(let j=1;j<=5;j++){
 const src={...pool[j%4],handle:'sample'+j%4,name:'テスト',live:true,posts:j===2?null:990,limit:j*4,tickets:7,priorities:[0,3,2],titles:Array.from({length:6},(_,i)=>({id:String(123456789+i),title:'返信'+i})),edit:[{id:1499,name:'引き継ぎ',post:{id:'454545454',title:'引き継ぎ'}}]};
 delete src.source;
 g.data.box['c.'+j]=g.snapshot(src,j,1770000000000)
 }
 Object.assign(g.data,{draws:5,team:['c.1','c.2','c.3','c.4'],wins:74,shards:91,vault:[{id:1500,passive:true,name:'保管技の投稿',post:{title:'保管技の投稿',id:'99123456789'}}]});g.save();fs.writeFileSync(path,raw)
}
raw=fs.readFileSync(path,'utf8');
const old=JSON.parse(raw);
for(let i=0;i<2;i++){
 const g=boot('.');
 for(const k of ['vault','team','shards','wins','draws'])assert.deepEqual(g.data[k],old[k]);
 for(const [h,v] of Object.entries(old.box)){
 const u=g.data.box[h];for(const k of ['fixed','edit','limit','priorities','tickets','titles','day','handle'])assert.deepEqual(u[k],v[k]);
 assert.deepEqual(g.slotList(u).map(a=>a.name),v.fixed.names)
 }
 g.save()
}
console.log('v28 duplicate cards, IDs, titles, transfer, tickets, 20 limits and vault intact')
