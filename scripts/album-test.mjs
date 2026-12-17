import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=f=>fs.readFileSync(f,'utf8');
const pool=JSON.parse(read('accounts.json'));
const box={};
for(let i=1;i<=13;i++)box['c.'+i]={...pool[0],name:i===13?'あ'.repeat(70):'カード'+i,handle:'test'+i,serial:i,avatar:'https://pbs.twimg.com/profile_images/1/test.png',f:i*10000,titles:[{title:'必殺技'+i,id:'123456789'}]};
const storage={getItem:()=>JSON.stringify({format:2,draws:13,box,team:[]}),setItem(){}};
const listeners={},nodes={};
const doc={querySelector:q=>nodes[q]??={querySelector:doc.querySelector,addEventListener(){},close(){},showModal(){}},addEventListener:(ev,fn)=>(listeners[ev]??=[]).push(fn)};
const g=Function('document','localStorage','pool','setTimeout',read('engine.js')+'\n'+read('ui.js')+'\nreturn {act,data,collectionItems,albumContents,page:()=>albumPage}')(doc,storage,pool,()=>0);
g.act('box');
const count=()=>g.albumContents().match(/class="albumCard"/g)?.length||0;
assert.equal(count(),6);
assert.equal(g.albumContents().match(/<img/g).length,6);
assert.match(g.albumContents(),/info:c.13/);
g.act('album:1');assert.equal(count(),6);
g.act('album:1');assert.equal(count(),1);
g.act('drop:c.1');assert.equal(g.page(),1);assert.equal(count(),6);
g.act('undoDrop');
const query=value=>listeners.input.forEach(fn=>fn({target:{id:'filter',value}}));
query('＠test13');assert.equal(count(),1);assert.equal(g.page(),0);
const target=g.data.box['c.13'];
function filter(type,value){
 g.act('moveFilter');doc.querySelector('#moveType').value=type;doc.querySelector('#moveQuery').value=value;g.act('applyMove')
}
filter('active','必殺技13');assert.equal(count(),1);
filter('passive','必殺技13');assert.equal(count(),0);
filter('active',target.skills[0].standard);assert.equal(count(),1);
filter('passive',target.pass[1].desc);assert.equal(count(),1);
filter('active','#'+target.skills[1].id);assert.equal(count(),1);
g.act('clearAlbum');assert.equal(count(),6);
for(const value of ['old','hp','hpAsc','limit','rarity','skills','pass']){
 listeners.change.forEach(fn=>fn({target:{id:'albumSort',value,dataset:{}}}));
 const list=g.collectionItems();
 assert.equal(list.length,13);
 if(value==='old')assert.equal(list[0].serial,1);
 if(value.startsWith('hp'))assert.ok(list.every((u,i)=>!i||(value==='hp'?u.hp<=list[i-1].hp:u.hp>=list[i-1].hp)))
}
console.log('Collection paging 6/6/1, delete/undo, combined filters, icons and ordering passed');

// Story opponents have no embedded profile URLs. Resolve them by screen name.
const ui=Function('document','localStorage','pool','setTimeout',read('engine.js')+'\n'+read('ui.js')+'\nreturn {avatar,storyTeam,faceError}')(doc,storage,pool,()=>0)
const team=ui.storyTeam(JSON.parse(read('story.json')).flat(),26)
assert.match(ui.avatar(team[3]),/src="\/api\/face\?id=0526yyy"/)
assert.doesNotMatch(ui.avatar({...team[3],masked:true}),/<img/)
assert.doesNotMatch(g.albumContents(),/unavatar\.io/)
