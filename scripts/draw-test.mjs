import assert from 'node:assert/strict';
import fs from 'node:fs';
const server=fs.readFileSync('server.mjs','utf8');
const ui=fs.readFileSync('ui.js','utf8');
let starts=[],queries=new Set(),fail=false;
const page=async url=>{
 const start=1+40*(starts.length%5);assert.equal(url.searchParams.get("start"),"1");
 starts.push(start);
 queries.add(url.searchParams.get('p'));
 assert.equal(url.searchParams.get('results'),'40');
 if(fail&&start===81)throw Error();
 const entry=Array.from({length:45},(_,i)=>({id:String(100000000+start+i),screenName:i?'user'+(start+i):'Same',protected:i===3}));
 return Response.json({timeline:{entry}})
};
const search=Function('fetch',server.split('export default')[0]+';return searchWindow')(page);
let v=await search();
assert.deepEqual(starts,[1,41,81,121,161]);assert.equal(queries.size,5);
assert.equal(v.postCount,200);assert.equal(v.handles.length,191);
assert.deepEqual(Object.keys(v.rows[0]),['handle','postId']);
fail=true;v=await search();assert.equal(v.postCount,160);assert.equal(v.pages,4);
const api=Function('fetch',server.replace('export default','return'))(async url=>{
 const name=url.split('/').at(-1);
 if(name==='error')return new Response('',{status:503});
 if(name==='fail')throw Error('mock');
 if(name==='missing')return Response.json({},{status:404});
 if(name.startsWith('statuses'))return Response.json({});
 return Response.json({user:{screen_name:name==='alias'?'wrong':name,protected:name==='locked',followers:name==='bad'?null:0,following:4,statuses:5,joined:'2020-01-01'}})
});
let active=0,peak=0,calls=[];
async function query(path){
 const url=new URL(path,'https://game.test');
 const h=url.searchParams.get('id');
 calls.push(h);peak=Math.max(++active,peak);
 await new Promise(res=>setTimeout(res,1));active--;
 if(h==='stale')return Response.json({handle:h,partial:true});
 if(h==='offline')throw Error();
 if(h==='broken')return new Response('not JSON');
 return api.fetch(new Request(url))
}
const run=Function('fetch','version','$',ui.slice(ui.indexOf('const key='),ui.indexOf("let drawLabel="))+';return pullProfiles')(query,1,()=>({}));
const bad=['offline','broken','error','missing','stale','locked','bad','alias'];
const good=Array.from({length:20},(_,i)=>'ok'+i);
let list=await run([...bad,'OK0',...good],[],10,1);
assert.equal(list.length,10);assert.equal(new Set(list.map(x=>x.handle)).size,10);
assert.ok(list.every(x=>x.live&&x.handle.startsWith('ok')&&x.f===0));
assert.equal(calls.length,bad.length+10);assert.equal(peak,4);
assert.deepEqual(await run(bad,[],10,1),[]);
assert.equal((await run([...bad,'ok1'],[],10,1)).length,1);
assert.equal((await run([...bad,'ok2'],[],1,1))[0].handle,'ok2');
assert.deepEqual(await run(['missing'],[],1,1),[]);
assert.deepEqual(await run(good,[],10,2),[]);
calls=[];
const last=Array.from({length:201},(_,i)=>'id'+i);
const lastRun=Function('fetch','version','$',ui.slice(ui.indexOf('const key='),ui.indexOf("let drawLabel="))+';return pullProfiles')(path=>path.endsWith('id199')?query(path):(calls.push(path),Response.json(null)),1,()=>({}));
assert.equal((await lastRun(last,[],10,1))[0].handle,'id199');
assert.equal(calls.length,200);
console.log('200 posts, deduplication, failed page, profile rejection, refill, cancellation, exhaustion and 4-way limit passed');
const recovery=Function('fetch',server.replace('export default','return'))(async url=>{
 if(url.includes('/status/'))return Response.json({tweet:{author:{id:'777',screen_name:'abc'}}});
 if(url.includes('/statuses?'))return Response.json({results:[{author:{id:'777',screen_name:'abc',followers:3,following:8,tweets:15,joined:'2020-01-01'}}]});
 throw Error('timeout');
});
const recover=async id=>(await recovery.fetch(new Request('https://test/api/user?id='+id+'&post=123456789'))).json();
assert.equal((await recover('abc')).f,3);
assert.ok(!(await recover('xyz')).live);
const parse=Function(ui.slice(ui.indexOf('function parseHandle'),ui.indexOf('function search('))+';return parseHandle')();
for(const x of ['@Nintendo',' ＠Ｎintendo ','https://x.com/Nintendo?s=21','mobile.twitter.com/Nintendo/status/123','nintendo'])assert.equal(parse(x),'nintendo');
for(const x of ['@','https://bad.com/hello','1234567890123456','@名'])assert.equal(parse(x),'');
const paths=[];
const direct=Function('fetch',server.replace('export default','return'))(async url=>{
 paths.push(new URL(url).pathname);
 if(url.endsWith('/2/profile/test'))return new Response('',{status:404});
 return Response.json({user:{screen_name:'Test',followers:0,following:1,statuses:10,joined:'2018-01-01'}});
});
assert.equal((await (await direct.fetch(new Request('https://test/api/user?id=test'))).json()).handle,'Test');
assert.deepEqual(paths.slice(0,2),['/2/profile/test','/test']);
const limited=Function('fetch',server.replace('export default','return'))(async()=>new Response('',{status:429,headers:{'Retry-After':'45'}}));
const stalled=await limited.fetch(new Request('https://test/api/user?id=test'));
assert.equal(stalled.status,429);
assert.ok(+stalled.headers.get('Retry-After')>=44);
let tries=0;
const stop=Function('fetch','version','$',ui.slice(ui.indexOf('const key='),ui.indexOf('let drawLabel='))+';return pullProfiles')(async()=>{tries++;return stalled},1,()=>({}));
const stats={};
assert.deepEqual(await stop(good,[],1,1,stats),[]);
assert.equal(tries,1);assert.ok(stats.wait>=44);
console.log('Rate limit stops further requests and reports wait time');
// Simulate slow upstream endpoints without a real-time sleep.
const example={id:'777',screen_name:'abc',followers:400,following:8,tweets:15,joined:'2020-01-01'};
async function slowLookup(postMs,profileMs,feedMs,priv=false){
 const paths=[];
 let beganTogether=false;
 const upstream=async(url,{signal})=>{
   const type=url.includes('/status/')?'post':url.includes('/statuses?')?'feed':'profile';
   paths.push(type);
   if(type==='profile'){
     await Promise.resolve();
     beganTogether=paths.includes('feed')
   }
   if(({post:postMs,profile:profileMs,feed:feedMs})[type]>signal.ms)throw Error('timeout');
   return Response.json(type==='post'?{tweet:{author:example}}:type==='profile'?{user:{...example,protected:priv}}:{results:[{author:example}]})
 };
 const service=Function('fetch','AbortSignal',server.replace('export default','return'))(upstream,{timeout:ms=>({ms})});
 const res=await service.fetch(new Request('https://game.test/api/user?id=abc&post=123456789'));
 return {paths,beganTogether,value:await res.json(),status:res.status}
}
const slowPost=await slowLookup(4200,8000,8000);
assert.deepEqual(slowPost.paths,['post']);assert.equal(slowPost.value.f,400);
const slowProfile=await slowLookup(9000,5200,8000);
assert.ok(slowProfile.beganTogether);assert.equal(slowProfile.value.f,400);
const slowFeed=await slowLookup(9000,9000,6200);
assert.ok(slowFeed.beganTogether);assert.equal(slowFeed.value.f,400);
assert.equal((await slowLookup(9000,1000,500,true)).value.off,true);
assert.equal((await slowLookup(9000,9000,9000)).status,503);
console.log('Slow post, slow profile, concurrent timeline recovery, privacy and total outage passed');
const {tweets,...authorWithoutCount}=example;
let hits=0;
const statusOnly=Function('fetch',server.replace('export default','return'))(async()=>{hits++;return Response.json({tweet:{author:authorWithoutCount}})});
const fetchStatus=path=>statusOnly.fetch(new Request('https://test'+path));
const fetchOne=Function('fetch','version','$',ui.slice(ui.indexOf('const key='),ui.indexOf('let drawLabel='))+';return pullProfiles')(fetchStatus,1,()=>({}));
const [valid]=await fetchOne(['abc'],[{handle:'abc',postId:'123456789'}],1,1);
assert.equal(hits,1);assert.equal(valid.posts,null);
const unit=Function(fs.readFileSync('engine.js','utf8')+';return card')()(valid);
assert.ok(unit.spd>=38&&unit.profileSpeed<=112&&unit.seeds.every(Number.isFinite));
let tries429=0;
const retry=Function('fetch','version','$','setTimeout',ui.slice(ui.indexOf('const key='),ui.indexOf('let drawLabel='))+';return pullProfiles')(async path=>++tries429===1?new Response('',{status:429,headers:{'Retry-After':'15'}}):fetchStatus(path),1,()=>({}),cb=>cb());
assert.equal((await retry(['abc'],[],1,1)).length,1);
assert.equal(tries429,2);
console.log('Profile without total posts, speed and rate-limit recovery passed');
