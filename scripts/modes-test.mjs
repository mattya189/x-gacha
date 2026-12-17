import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=f=>fs.readFileSync(f,'utf8');
const server=read('server.mjs'),ui=read('ui.js');
const {channels,contexts,buildQueries,calendarTerms,extractKeywords}=Function(server.split('export default')[0]+';return {channels,contexts,buildQueries,calendarTerms,extractKeywords}')();
const modeList=JSON.parse(ui.match(/const modeList=(.*);/)[1]);
assert.equal(channels.length,50);
assert.deepEqual(modeList,channels.map(c=>[c.icon,c.name]));
for(const [mode,c] of channels.entries()){
 assert.equal(new Set(c.words).size,20);
 assert.ok(new Set(c.words.flatMap(w=>contexts.filter(v=>v!==w).map(v=>w+' '+v))).size>=1000);
 const signatures=new Set();
 for(let i=0;i<50;i++){
  const queries=buildQueries(mode,[]);
  assert.equal(new Set(queries).size,5);
  signatures.add(queries[0]);
 }
 assert.ok(signatures.size>40);
}
for(const i of [6,7,8,9])assert.notDeepEqual(calendarTerms(i,Date.UTC(2026,0,1,0)),calendarTerms(i,Date.UTC(2026,6,3,12)));
const date=new Date().toUTCString();
const rss='<item><title><![CDATA[話題のテスト]]></title><pubDate>'+date+'</pubDate></item>';
assert.deepEqual(extractKeywords(rss,0,Date.now()),['話題のテスト']);
assert.deepEqual(extractKeywords(rss,1,Date.now()),['話題','テスト']);
assert.deepEqual(extractKeywords(rss,0,Date.now()+50*3600000),[]);
for(const mode of [0,1,2,3,4,5]){
 const requests=[];
 const api=Function('fetch',server.replace('export default','return'))(async url=>{
 if(typeof url==='string')return new Response(rss);
 requests.push(url.searchParams.get('p'));return Response.json({timeline:{entry:[]}})
 });
 const result=await (await api.fetch(new Request('https://test/api/recent?mode='+mode))).json();
 assert.ok(result.dynamic);assert.equal(requests.length,8);assert.equal(result.status,"empty");assert.ok(requests[0].includes('話題'));
}
const {card}=Function(read('engine.js')+';return {card}')(),base={...JSON.parse(read('accounts.json'))[0],cid:'legacy'};
for(const [i,f] of [0,300,1000,5000,25000,100000].entries()){
 assert.equal(card({...base,f}).rarity,i);
 if(i)assert.equal(card({...base,f:f-1}).rarity,i-1)
}
console.log('50 modes, unique terms and random search patterns, feed freshness, calendar and grade boundaries passed');
for(const count of [0,3,20]){
 const queries=[];
 const search=Function('fetch',server.split('export default')[0]+';return searchWindow')(async url=>{
   queries.push(url.searchParams.get('p'));
   const size=queries.length>5?35:count;
   const entry=Array.from({length:size},(_,i)=>({screenName:'user'+i,id:String(123456789+i)}));
   return Response.json({timeline:{entry}})
 });
 const result=await search(10);
 assert.equal(result.handles.length,count<20?35:20);
 assert.equal(queries.length,count<20?8:5);
 assert.ok(queries.slice(5).every(q=>channels[10].words.includes(q)));
}
console.log('Empty and sparse results recovered with same-mode single terms, duplicates removed');
