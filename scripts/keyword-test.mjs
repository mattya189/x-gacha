import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=f=>fs.readFileSync(f,'utf8'),engine=read('engine.js'),pool=JSON.parse(read('accounts.json'));
let requests=[],status='ok';
const api=Function('fetch',engine+'\n'+read('server.mjs').replace('export default','return'))(async url=>{
 const p=url.searchParams.get('p'),start=Number(url.searchParams.get('start'));
 requests.push([p,start]);
 if(status==='error')throw Error();
 const entry=Array.from({length:40},(_,i)=>({screenName:'user'+(start+i),id:String(100000000+start+i),body:'今日の<em>'+p+'</em>です'}));
 entry[0].protected=true;entry[1].body='関係なし';entry[2].retweet=true;entry[3].screenName=entry[4].screenName.toUpperCase();
 return Response.json({timeline:{entry:status==='empty'?[]:entry}})
});
const get=word=>api.fetch(new Request('https://test/api/recent?keyword='+encodeURIComponent(word)));
for(const word of ['','  ','あいうえおか','123456','\u200b'])assert.equal((await get(word)).status,400);
assert.equal(requests.length,0);
for(const word of ['猫','野球大好き','🐱🎉🌸👍🏽👨‍👩‍👦','#音楽','C++','A&B']){
 requests=[];
 const v=await (await get(word)).json();
 assert.deepEqual(requests,[[word,1],[word,41],[word,81]]);
 assert.ok(v.rows.every(row=>!('snippet' in row)));assert.equal(v.postCount,100);assert.equal(v.handles.length,88);assert.equal(new Set(v.handles).size,88);
 assert.ok(!v.handles.some(h=>['user1','user2','user3'].includes(h)))
}
status='error';assert.equal((await (await get('猫')).json()).status,'unavailable');
status='empty';assert.equal((await (await get('猫')).json()).status,'empty');
let saved,submit,el,feed=[];
function boot(){
 el={addEventListener(k,fn){if(k==='submit')submit=fn},showModal(){},close(){},querySelector:()=>el,focus(){},select(){},classList:{toggle(){}}};
 const app={},doc={querySelector:q=>q==='#app'?app:el,addEventListener(){}};
 const storage={getItem:()=>saved,setItem:(k,v)=>saved=v};
 const fetch=async path=>{
  if(path.startsWith('/api/recent?'))return api.fetch(new Request('https://test'+path));
  if(path.startsWith('/api/titles?'))return Response.json({titles:feed.slice(0,6),phrases:feed.slice(6)});
  const handle=new URL('https://test'+path).searchParams.get('id');
  return Response.json({...pool[0],handle,live:true,pendingTitles:true,titles:[{id:new URL('https://test'+path).searchParams.get('post'),title:'検索投稿'}],phrases:[{id:'100000010',title:'検索キャッシュ'}]})
 };
 return Function('document','localStorage','pool','setTimeout','fetch',engine+'\n'+read('ui.js')+'\nreturn {data,act,app,draw,fillNames,slotList};')(doc,storage,pool,()=>0,fetch)
}
let game=boot();
function choose(value){
 game.act('keyword');el.value=value;submit({target:{id:'keywordForm'},preventDefault(){}})
}
choose('123456');assert.equal(game.data.mode,-1);
choose('  C++  ');assert.equal(game.data.mode,-2);assert.equal(game.data.keyword,'C++');
await game.draw(1);assert.equal(game.data.draws,0);assert.ok(!game.data.cooldowns?.normal);
assert.equal(game.data.coins,30);status='ok';await game.draw(10);assert.equal(game.data.coins,20);assert.equal(game.data.draws,10);assert.ok(game.data.cooldowns.normal>Date.now());
assert.ok(game.app.innerHTML.includes('「C++」'));
game=boot();assert.equal(game.data.coins,20);assert.ok(game.app.innerHTML.includes('「C++」'));assert.equal(game.data.mode,-2);
await game.draw(1);assert.equal(game.data.draws,10);
game.act('chooseMode:2');assert.equal(game.data.mode,2);
console.log('Keyword validation, three pages, 100 candidate limit, exclusions, no fallback, draw, cooldown and reload passed')

const [first,second]=Object.values(game.data.box);
assert.ok(first.discoveryPost);
assert.ok(game.slotList(first).every(a=>a.name===a.standard));
feed=[{id:first.discoveryPost,title:'検索投稿'},...Array.from({length:7},(_,i)=>({id:String(300000000+i),title:'通常の投稿・返信'+i}))];
await game.fillNames(first);
const named=game.data.box[first.uid];
assert.deepEqual(game.slotList(named).map(a=>a.name),feed.slice(1,7).map(t=>t.title));
assert.deepEqual(named.phrases,feed.slice(7));
feed=[];
await game.fillNames(second);
assert.ok(game.slotList(game.data.box[second.uid]).every(a=>a.name===a.standard));
assert.ok(!game.data.box[second.uid].pendingTitles);
console.log('Search post excluded, independent timeline slots, reroll pool, and no-post defaults passed');
// A full first page with the discovery post still needs a sixth unrelated title.
const author={id:'700',screen_name:'author'};
const own=i=>({author,id:String(100000000+i),text:'@person 返信その'+i});
const deepPath='https://test/api/titles?id=author&xid=700&deep=1&exclude=100000000';
const server=read('server.mjs').replace('export default','return');
let pages=0;
const paged=Function('fetch',server)(async uri=>{
 const q=new URL(uri).searchParams;
 assert.equal(q.get('count'),'100');assert.equal(q.get('with_replies'),'1');
 pages++;
 if(pages===1)return Response.json({results:[0,1,2,3,4,5].map(own),cursor:{bottom:'two'}});
 assert.equal(q.get('cursor'),'two');
 return Response.json({results:[own(6)]})
});
let deep=await (await paged.fetch(new Request(deepPath))).json();
assert.equal(pages,2);assert.equal(deep.titles.length,6);assert.ok(deep.titles.every(t=>t.id!=='100000000'));
const fallback=Function('fetch',server)(async uri=>{
 if(typeof uri==='string')return Response.json({results:[]});
 assert.equal(uri.searchParams.get('p'),'from:author');
 const entry=Array.from({length:10},(_,i)=>({screenName:'Author',id:String(100000000+i),body:'@person 返信その'+i}));
 entry[1].screenName='other';entry[2].protected=true;entry[3].isRetweet=true;
 return Response.json({timeline:{entry}})
});
deep=await (await fallback.fetch(new Request(deepPath))).json();
assert.equal(deep.titles.length,6);assert.ok(deep.titles.every(t=>Number(t.id)>=100000004));
console.log('Six names excluding discovery hit across pages and independent public author fallback passed')
