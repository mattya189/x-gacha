import assert from 'node:assert/strict';
import fs from 'node:fs';
let now=Date.now();
class Clock extends Date {static now(){return now}}
const read=f=>fs.readFileSync(f,'utf8'), server=read('server.mjs'), ui=read('ui.js');
const collect=Function(server.split('export default')[0]+';return collectTitles')();
const all=(a,r)=>[...collect(a,r).values()];
const author={screen_name:'Example',id:'98765',followers:100,following:8,tweets:100,joined:'2019-03-04'};
let seq=100000000;
const post=(text,likes,extra={})=>({id:String(seq++),text,likes,replies:0,reposts:0,author,created_timestamp:Math.floor(Date.now()/1000),...extra});
const rows=[post('@someone 返信が話題 https://t.co/abc',19,{replying_to:'someone',replies:6}),post('次の技',15),post('三番目',10),post('四番目',9),post('五番目',8),post('六番目',6),...Array.from({length:9},(_,i)=>post('投稿'+i,2))];
const exclude=[post('other',999,{author:{screen_name:'test'}}),post('priv',999,{author:{...author,protected:true}}),post('repeat',999,{reposted_by:author}),post('adult',999,{possibly_sensitive:true})];
assert.equal(all(author,rows.concat(exclude)).length,rows.length);
assert.equal(all(author,[post('単独',0)]).length,1);
const ancient=post('@foo 古い返信',0,{created_timestamp:1234,replying_to:'foo'});
delete ancient.likes;
assert.equal(all(author,[ancient,ancient])[0].title,'古い返信');
assert.equal(all(author,[ancient,ancient]).length,1);
let timeline=true;
function api(){
 return Function('fetch',server.replace('export default','return'))(async url=>{
  if(url.endsWith('/example'))return Response.json({user:author});
  if(url.includes('/statuses?count=20&with_replies=1')&&timeline)return Response.json({results:rows});
  throw Error('timeline down')
 })
}
const lookup=()=>api().fetch(new Request('https://test/api/user?id=example')).then(r=>r.json());
const sample={...await lookup(),...await (await api().fetch(new Request('https://test/api/titles?id=example'))).json()};assert.equal(sample.titles.length,6);
timeline=false;const plain=await lookup();assert.equal(plain.titles.length,0);assert.equal(plain.live,true);
let raw=JSON.stringify({box:{example:{...plain,copies:3,serial:3,day:1700000000000}},team:['example'],draws:3,wins:10});
const storage={getItem:()=>raw,setItem:(k,v)=>raw=v};
let received=sample;
function start(){
 const node={addEventListener(){},querySelector(){return node},close(){},showModal(){}};
 const doc={querySelector:()=>node,addEventListener(){}};
 return Function('Date','document','localStorage','pool','fetch','setTimeout',read('engine.js')+'\n'+ui+'\nreturn {act,draw,data,app};')(Clock,doc,storage,JSON.parse(read('accounts.json')),async()=>Response.json(received),()=>0)
}
let g=start();assert.equal(g.data.wins,10);assert.equal(Object.keys(g.data.box).length,3);
assert.equal(g.data.team.length,1);
const orig=g.data.box['c.3'];assert.ok(orig.skills.every(x=>!x.post));assert.equal(orig.day,1700000000000);
now+=60000;await g.draw(1,'example');
const a=g.data.box['c.6'];
assert.deepEqual(a.skills.flatMap((v,i)=>[v.name,a.pass[i].name]),sample.titles.map(t=>t.title));
a.priorities[0]=0;
received={...plain,f:1000000,titles:[{title:'<b>別の話題</b>',id:'100000001'}]};
now+=60000;await g.draw(1,'example');g=start();
const b=g.data.box['c.7'];assert.equal(b.pass[0].name,b.pass[0].standard);
assert.equal(b.priorities[0],2);
assert.equal(g.data.box['c.6'].priorities[0],0);assert.equal(g.data.box['c.6'].f,100);
assert.deepEqual(g.data.box['c.6'].fixed,a.fixed);assert.notEqual(b.atk,a.atk);
assert.equal(Object.keys(g.data.box).length,5);assert.equal(g.data.team.length,1);
g.act('info:c.7');assert.doesNotMatch(g.app.innerHTML,/再取得|<b>別の話題/);
assert.match(g.app.innerHTML,/元の投稿/);
g.act('team');g.act('slot:0');g.act('swap:c.7');assert.deepEqual(g.data.team,['c.7']);
g.act('box');g.act('drop:c.7');g=start();assert.equal(Object.keys(g.data.box).length,4);
assert.deepEqual(g.data.box['c.6'].fixed,a.fixed);
console.log('Reply selection, six labels, fallback, snapshots, migration, duplicate swaps, disposal and reload passed');
const recent=(text,days)=>post(text,1000,{created_timestamp:Math.floor(Date.now()/1000)-86400*days});
assert.deepEqual(all(author,[recent('過去の大ヒット',8),recent('みんな聞いてくれ、今日の必殺技は「爆裂プリン」だった！',2)]).map(t=>t.title),['過去の大ヒット','爆裂プリン']);
assert.equal(all(author,[recent('おはようございます。布団が優勝！',1)])[0].title,'布団が優勝！');
assert.equal(all(author,[recent('abcdefghijklmnopqrstuvwxyz',1)]).length,0);
let requests=0;
const paged=Function('fetch',server.replace('export default','return'))(async url=>{
 requests++;
 if(url.endsWith('/example'))return Response.json({user:author});
 const q=new URL(url).searchParams;
 assert.equal(q.get('with_replies'),'1');
 assert.equal(q.get('count'),q.has('cursor')?'100':'20');
 if(q.get('cursor')==='abc+=')return Response.json({results:rows.slice(1,5)});
 return Response.json({results:[rows[0],ancient,...Array(18).fill(0).map(()=>post('古い返信',0))],cursor:{bottom:'abc+='}})
});
const get=async()=> (await paged.fetch(new Request('https://test/api/titles?id=example'))).json();
const titles=(await get()).titles;
assert.deepEqual(titles.map(t=>t.title).sort(),['古い返信','返信が話題','次の技','三番目','四番目','五番目'].sort());
for(let i=0;i<5;i++)assert.equal((await get()).titles.length,6);
assert.equal(requests,2);
console.log('Old replies, duplicates, cursor and cache passed');
const calls=[];
const slow=Function('fetch',server.replace('export default','return'))(async url=>{
 if(url.endsWith('/example'))return Response.json({user:author});
 const q=new URL(url).searchParams;
 calls.push(q.get('count'));
 if(calls.length===1)throw Error('timeout');
 return Response.json({results:[ancient,...rows]})
});
const recovered=await (await slow.fetch(new Request('https://test/api/titles?id=example'))).json();
assert.deepEqual(calls,['20','20']);
assert.equal(recovered.titles.length,6);
const publicRows=Function(server.split('export default')[0]+';return publicRows')();
const found=publicRows([{id:123456789,screenName:'Example',body:'@abc 返信テスト https://t.co/a'},{id:123456788,screenName:'repost',body:'RT @other 本文'},{id:123456787,screenName:'private',body:'対象外',protected:true}]);
assert.equal(found.length,2);assert.equal(found[0].snippet,'返信テスト');assert.ok(!found[1].snippet);
const client=Function('fetch','version','$',ui.slice(ui.indexOf('const key='),ui.indexOf('let drawLabel='))+';return pullProfiles')(async()=>Response.json(plain),1,()=>({}));
const [rescued]=await client(['example'],found,1,1);
assert.equal(rescued.titles[0].title,'返信テスト');
console.log('20-post retry and same-author source post fallback passed');
let pending=[],store=null;
function background(){
 const docNode={addEventListener(){},querySelector(){return docNode},close(){},showModal(){}};
 const doc={querySelector:()=>docNode,addEventListener(){}};
 return Function('Date','document','localStorage','pool','fetch','setTimeout',read('engine.js')+'\n'+ui+'\nreturn {draw,data,queueNames,changeSlot,slotList,act,getScreen:()=>screen};')(Clock,doc,{getItem:()=>store,setItem:(k,v)=>store=v},JSON.parse(read('accounts.json')),async url=>url.startsWith('/api/titles')?new Promise(resolve=>pending.push(resolve)):Response.json(plain),()=>0)
}
let game=background();
await game.draw(1,'example');
assert.equal(game.getScreen(),'result');
assert.ok(game.data.box['c.1'].pendingTitles);
game=background();game.queueNames();game.queueNames();
assert.equal(pending.length,1);
const held=game.data.box['c.1'];
held.priorities[1]=0;
game.changeSlot(held,0,{id:100,name:'移動した技'});
pending.shift()(Response.json(sample));
await new Promise(resolve=>setImmediate(resolve));
game=background();game.queueNames();
const done=game.data.box['c.1'];
assert.equal(pending.length,0);
assert.equal(done.skills[0].name,'移動した技');
assert.equal(game.slotList(done).filter(x=>x.post).length,5);
assert.equal(done.priorities[1],0);
assert.equal(done.atk,held.atk);
assert.equal(done.day,held.day);
now+=61000;await game.draw(1,'example');game.queueNames();
game.act('drop:c.2');
pending.shift()(Response.json(sample));
await new Promise(resolve=>setImmediate(resolve));
assert.ok(!game.data.box['c.2']);
game.act('undoDrop');game.queueNames();
pending.shift()(Response.json(sample));
await new Promise(resolve=>setImmediate(resolve));
assert.equal(background().slotList(game.data.box['c.2']).filter(x=>x.post).length,6);
console.log('Immediate result, pending restart, fixed slots, transfer, disposal and undo passed');
