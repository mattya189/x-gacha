// Regression tests for the old local draw and ID path. Worker draws are tested by service-test.
import assert from 'node:assert/strict';
import fs from 'node:fs';
let now=Date.now();
class Clock extends Date {static now(){return now}}
const read=f=>fs.readFileSync(f,'utf8');
const pool=JSON.parse(read('accounts.json'));
const store=new Map();
const storage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
function run(fetch){
 const node={addEventListener(){},close(){},showModal(){},querySelector(){return node}};
 const app={};
 const document={querySelector:q=>q==='#app'?app:node,addEventListener(){}};
 return Function('Date','document','fetch','localStorage','pool','setTimeout',read('engine.js')+'\n'+read('ui.js')+
 '\nreturn {act,data,app,draw,screen:()=>screen,loading:()=>loading,battle:()=>battle,results:()=>drawn};')(Clock,document,fetch,storage,pool,()=>0)
}
let state='ok',release;
async function mock(url){
 if(state==='wait')return new Promise(resolve=>release=resolve);
 if(state==='outage')throw Error('offline');
 if(url.startsWith('/api/recent?'))return Response.json({handles:Array.from({length:180},(_,i)=>'id'+i)});
 const handle=new URL(url,'https://test').searchParams.get('id');
 return Response.json({...pool[0],name:'Test '+handle,handle,live:true})
}
async function fight(g,practice){
 g.act('battle');g.act('start');
 const b=g.battle();
 assert.equal(b.practice,practice);
 assert.equal(new Set(b.us.map(c=>c.handle)).size,8);
 g.act('pause');assert.ok(b.paused);g.act('pause');g.act('speed');g.act('skip');
 assert.notEqual(b.result,null);assert.match(g.app.innerHTML,/再戦/);
 g.act('start');assert.equal(g.battle().step,0);
 g.act('finish');assert.equal(g.screen(),'battle')
}
let g=run(mock);
await fight(g,true);
assert.equal(g.data.wins,0);assert.deepEqual(g.data.box,{});
for(let j=1;j<=10;j++){
 const prev=g.results().map(d=>d.author);
 now+=60000;await g.draw(10);
 assert.equal(g.data.draws,10*j);assert.equal(g.loading(),false);assert.equal(g.screen(),'result');
 assert.equal(new Set(g.results().map(d=>d.author)).size,10);
 assert.ok(g.results().every(d=>!prev.includes(d.author)&&g.data.box[d.h].live));
}
g=run(mock);assert.equal(g.data.draws,100);assert.equal(new Set(g.data.history100).size,100);
g.act('box');assert.equal(g.app.innerHTML.match(/class="avatar"/g).length,6);
assert.equal(g.data.team.length,4);
const old=g.data.team[0],count=Object.keys(g.data.box).length;
g.act('team');g.act('slot:0');g.act('slot:3');assert.equal(g.data.team[3],old);
g.act('box');g.act('info:'+old);g.act('trash:'+old);g.act('drop:'+old);
assert.ok(!g.data.box[old]&&!g.data.team.includes(old));assert.equal(g.data.team.length,4);
g.act('undoDrop');assert.equal(Object.keys(g.data.box).length,count);assert.equal(g.data.team[3],old);
g.act('drop:'+old);assert.equal(Object.keys(g.data.box).length,count-1);g.act('undoDrop');
g.act('book:0');g.act('book:1');g.act('close');

await fight(g,false);
now+=60000;state='wait';const drawing=g.draw(10);assert.ok(g.loading());
g.act('battle');g.act('start');assert.equal(g.screen(),'fight');
release(Response.json({handles:[]}));await drawing;
assert.equal(g.screen(),'fight');assert.equal(g.data.draws,100);
g.act('finish');state='outage';now+=60000;await g.draw(10);
assert.equal(g.screen(),'home');assert.equal(g.data.draws,100);assert.equal(g.data.history100.length,100);state='ok';
await fight(g,false);
const api=Function('fetch',read('server.mjs').replace('export default','return'))(async url=>{
 if(url.endsWith('/status/1234567890123456789'))return Response.json({tweet:{author:{screen_name:'Test',followers:0,following:201,tweets:8,joined:'2020-01-01'},views:10,likes:1,reposts:0,replies:0}});
 throw Error('unexpected')
});
const val=await (await api.fetch(new Request('https://test/api/user?id=test&post=1234567890123456789'))).json();
assert.ok(val.live);assert.equal(val.er,10);
console.log('10 consecutive 10-pulls, restore, interrupted draw, outage, practice, formation, disposal, undo, automatic battle through rematch passed');

const save=JSON.parse(store.get('tgb.m189.v1'));save.team=save.team.slice(0,3);save.wins=31;
for(const u of Object.values(save.box)){u.rules=2;u.skills=[];u.pass=[]}
store.set('tgb.m189.v1',JSON.stringify(save));
g=run(mock);assert.equal(g.data.team.length,4);assert.deepEqual(g.data.team.slice(0,3),save.team);
assert.equal(g.data.wins,31);assert.equal(g.data.box[old].skills.length,3);
now+=60000;await g.draw(10);
const first=g.results()[0].h;g.act('trash:'+first);g.act('drop:'+first);
assert.equal(g.results().filter(d=>!d.dropped).length,9);
g.act('undoDrop');assert.equal(g.results().filter(d=>!d.dropped).length,10);
console.log('v9 save, draw result disposal and undo passed');
store.clear();
let attempts=0;
const chain=run(async url=>{
 if(url.startsWith('/api/recent?'))return Response.json({handles:Array.from({length:30},(_,i)=>'id'+i)});
 if(++attempts>10)return new Response('',{status:503});
 return Response.json({...pool[0],handle:new URL(url,'https://test').searchParams.get('id'),live:true})
});
await chain.draw(10);
const original=chain.data.history100.slice();
for(let i=2;i<=5;i++){
 now+=60000;await chain.draw(10);
 assert.equal(chain.data.draws,10);
 assert.equal(chain.screen(),'home');
 assert.deepEqual(chain.data.history100,original);
}
assert.equal(Object.keys(chain.data.box).length,10);
console.log('No fallback to owned cards on profile outage');
// Exercise real draw handlers with a controllable wall clock.
store.clear();
let requests=0, delay=8000,fail=false;
const timed=async path=>{
 requests++;
 if(path.startsWith('/api/recent?')){now+=delay;return Response.json({handles:['user']})}
 if(fail)return Response.json(null);
 return mockProfile(path)
};
function mockProfile(path){
 return Response.json({...pool[0],handle:new URL(path,'https://game.test').searchParams.get('id'),live:true})
}
let test=run(timed);
await test.draw(1);
assert.equal(test.data.draws,1);
assert.equal(test.data.cooldowns.normal-now,2000);
test=run(timed);
assert.equal(test.data.cooldowns.normal-now,2000);
await test.draw(10);await test.draw(10,'',true);
assert.equal(requests,2);
await test.draw(1,'target');
assert.equal(test.data.draws,2);
test.act('home');
assert.equal(test.data.cooldowns.direct-now,60000);
now+=1999;await test.draw(1);assert.equal(test.data.draws,2);
now++;delay=0;
await test.draw(10);
assert.equal(test.data.draws,3); // one out of ten still counts as success
test=run(timed);
await test.draw(1,'other');assert.equal(test.data.draws,3);
test.act('battle');test.act('start');now+=58000;test.act('skip');test.act('finish');
test.act('home');assert.equal(test.data.cooldowns.normal-now,2000);
fail=true;await test.draw(1,'other');assert.equal(test.data.draws,3);
fail=false;await test.draw(1,'other');assert.equal(test.data.draws,4);
now+=2000;fail=true;
await test.draw(1);assert.equal(test.data.draws,4);
fail=false;await test.draw(1);assert.equal(test.data.draws,5);
assert.equal(test.data.cooldowns.normal-now,10000);
console.log('Single, multi, ID, battle, reload, partial success, immediate failure retry passed');
const clocks=read('ui.js').split('// Deadlines')[1].split('function secondsLeft')[1].split('document.addEventListener')[0];
const caption={},button={dataset:{clock:'normal'},querySelector:()=>caption};
let tick;
const refresh=Function('data','document','Date','setTimeout','function secondsLeft'+clocks+';return refreshClocks')(test.data,{querySelectorAll:()=>[button]},Clock,cb=>{tick=cb});
refresh();assert.equal(caption.textContent,'あと10秒');assert.equal(button.disabled,true);
now+=9999;tick();assert.equal(caption.textContent,'あと1秒');
now++;tick();assert.equal(button.disabled,false);assert.equal(caption.textContent,'');

// Exercise the same paging calculation used by ResizeObserver, including rotation.
const hub=Function(read('ui.js').split('let hubObserver,hubIndex=0')[1].split('function fitHub')[0]+';return hubLayout')()
for(const w of [275,340,450,560,720,960])for(let h=125;h<=900;h++){
 const {pages,size,columns,gap}=hub(w,h,10)
 assert.equal(Math.ceil(10/size),pages)
 const rows=Math.ceil(size/columns)
 assert((h-(pages>1?44+gap:0)-(rows-1)*gap)/rows>=44)
}
assert.equal(hub(340,290,10).pages,2)
assert.equal(hub(340,475,10).pages,1)
assert.equal(hub(960,360,10).pages,1)
