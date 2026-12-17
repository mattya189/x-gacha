// The relationship graph never goes into the permanent database or a public response.
// Only short-lived public pages are cached. Rebuild the eligible set on each draw.
const graphCache=new Map(),scanClock=new Map();
const graphTTL=180000;
const graphID=u=>/^\d{1,22}$/.test(String(u?.id))&&(!Number.isInteger(u.id)||Number.isSafeInteger(u.id))?String(u.id):'';
function graphCachePut(k,v,ttl=graphTTL){
 const t=Date.now();
 for(const [key,item] of graphCache)if(item.until<=t)graphCache.delete(key);
 if(graphCache.size>=96)graphCache.delete(graphCache.keys().next().value);
 graphCache.set(k,{until:t+ttl,value:v});return v
}
function graphRead(k){
 const x=graphCache.get(k);if(x?.until>Date.now())return x.value;
 graphCache.delete(k)
}
function graphLimit(owner,now){
 if(scanClock.size>=1200)scanClock.delete(scanClock.keys().next().value);
 const a=(scanClock.get(owner)||[]).filter(t=>t>now-60000);
 requireX(a.length<12,'短時間の確認が多いため、1分ほど待ってね。',429);
 a.push(now);scanClock.set(owner,a)
}
function graphPause(){
 requireX(pauseUntil<=Date.now(),'取得先が混み合っています。'+Math.max(1,Math.ceil((pauseUntil-Date.now())/1000))+'秒後に試してね。',429)
}
function publicMember(u,h){
 return xHandle(h)&&u&&readable(u,h)&&!u.suspended&&!u.is_protected&&u.name&&!unsafeText(u.name)
}
// Try the same public author as a discovery post when a profile alias fails.
// Never accept the retweeted author's identity, or recover from a privacy denial.
function requestGraph(){
 const {once,inflight}=requestJobs();
async function networkProfile(h){
 const old=graphRead('author:'+h);if(old)return old;
 return once('author:'+h,async()=>{
  graphPause();
  const read=reader(h,'');
  let response=await read('',false,false,4000);
  const closed=r=>restricted(r)||!!r?.user||[401,403,429].includes(r?.http??r?.code);
  let u=response.user;
  if(!closed(response)){
   graphPause();
   const [legacy,posts]=await Promise.all([read('',false,true,4000),searchPage('ID:'+h,1)]);
   response=legacy;u=legacy.user;
   const own=publicRows((posts||[]).filter(t=>!t?.retweet&&!t?.retweetedStatus&&!t?.isRetweet)).find(t=>t.handle.toLowerCase()===h&&t.postId);
   if(!closed(legacy)&&own){
    graphPause();
    const source=await reader(h,own.postId)('',true,false,4000);
    if(!restricted(source)&&String(source.tweet?.id)===own.postId)u=source.tweet?.author;
   }
  }
  graphPause();
  if(!publicMember(u,h)||!graphID(u)){
   console.log('Network profile unavailable',response.http||response.code||0);
   return null
  }
  return graphCachePut('author:'+h,graphCard(u),60000)
 })
}
async function graphRoot(h){
 const u=await networkProfile(h);
 requireX(u,'公開プロフィールを確認できません。IDと公開設定を確認するか、時間をおいて試してね。',422);
 return {id:u.xid,handle:h}
}
async function graphPage(root,dir,cursor){
 const key='page:'+root.id+':'+root.handle+':'+dir+':'+cursor;
 const prior=graphRead(key);if(prior)return prior;
 graphPause();
 return once(key,async()=>{
  const tail='/'+dir+'?count=100'+(cursor?'&cursor='+encodeURIComponent(cursor):'');
  const route='by-id:'+root.id+':'+dir,byId=graphRead(route);
  let result=await reader(byId?'id:'+root.id:root.handle,'')(tail,false,false,5200);
  if(!byId&&result.http===404&&!restricted(result)){
   graphPause();
   result=await reader('id:'+root.id,'')(tail,false,false,5000);
   if(Array.isArray(result.results))graphCachePut(route,true)
  }
  graphPause();
  const rows=result?.results;
  if(!Array.isArray(rows)||result.code>=400||restricted(result)){
   console.log('Network page unavailable',dir,result.http||result.code||0);
   requireX(false,'公開一覧を取得できません。少し待ってからもう一度試してね。',422)
  }
  const members=[];
  for(const entry of rows.slice(0,100)){
   const u=entry?.user||entry,h=typeof u?.screen_name==='string'?u.screen_name.toLowerCase():'';
   if(!xHandle(h)||h===root.handle||u.protected||u.is_protected||u.suspended||graphID(u)===root.id||unsafeText(u.name))continue;
   members.push({handle:h,id:graphID(u),profile:publicMember(u,h)&&graphID(u)?graphCard(u):null})
  }
  const c=rows.length?result.cursor?.bottom:null;
  console.log('Network page',dir,rows.length,members.length);
  return graphCachePut(key,{members,next:typeof c==='string'&&c!=='0'&&c.length<2048?c:''})
 })
}
async function graphSide(root,dir,depth,deadline){
 const seen=new Set(),byName=new Map();let cursor='',pages=0,partial=false;
 do{
  if(Date.now()>deadline||seen.has(cursor))break;
  seen.add(cursor);
  let r;
  try{r=await graphPage(root,dir,cursor)}catch(e){if(!pages)throw e;partial=true;break}
  for(const m of r.members)if(!byName.has(m.handle))byName.set(m.handle,m);
  pages++;cursor=r.next
 }while(cursor&&pages<depth)
 return {rows:[...byName.values()],pages,more:!!cursor&&!seen.has(cursor)&&pages<5,partial:partial||!!cursor}
}
const edgeStamp=e=>{
 const ts=e.created_timestamp??e.createdAt??e.created_at??e.time??e.timestamp;
 if(Number(ts)>0)return Number(ts)*(ts<1e12?1000:1);
 if(typeof ts==='string'&&Number.isFinite(Date.parse(ts)))return Date.parse(ts);
 if(/^\d{17,20}$/.test(String(e.id)))return Number(BigInt(e.id)>>22n)+1288834974657;
 return 0
};
// Use explicit reply metadata. A mention alone, a repost, or a quote is not evidence.
const replyPath=url=>typeof url==='string'&&url.match(/^(?:https?:\/\/(?:www\.|mobile\.)?(?:twitter|x)\.com)?\/([a-z0-9_]{1,15})\/status\/(\d{8,21})(?:[?#/]|$)/i);
// Only cache a public profile tied to the exact reply. Do not retain the post body.
function rememberAuthor(t){
 const u=t?.author,h=typeof u?.screen_name==='string'?u.screen_name.toLowerCase():'';
 if(!t||!/^\d{8,21}$/.test(String(t.id))||!publicMember(u,h)||!graphID(u)||t.possibly_sensitive||t.reposted_by)return;
 return graphCachePut('sender:'+t.id,graphCard(u),60000)
}
function prepareSender(v){
 const key='sender:'+v.postId,prior=graphRead(key);
 if(prior)return Promise.resolve(prior);
 if(pauseUntil>Date.now())return Promise.resolve(null);
 return once(key,async()=>{
  const r=await reader(v.handle,v.postId)('',true,false,3800);
  if(!restricted(r)&&String(r.tweet?.id)===v.postId)return rememberAuthor(r.tweet);
 })
}
async function prepareFriends(rows){
 // Sample without changing any candidate's draw weight. No background retries.
 const pick=shuffle(rows.filter(v=>!graphRead('sender:'+v.postId))).slice(0,8);
 for(let i=0;i<pick.length&&pauseUntil<=Date.now();i+=4){
  await Promise.allSettled(pick.slice(i,i+4).map(prepareSender))
 }
}
function publicReply(e,cutoff,now,authors){
 if(!e||e.protected||e.possiblySensitive||e.possibly_sensitive||e.reposted_by||e.retweet||e.retweetedStatus||e.retweetId||e.isRetweet||e.is_retweet||e.author?.protected||e.user?.protected)return;
 const time=edgeStamp(e);
 if(time<cutoff||time>now+60000||!/^\d{8,21}$/.test(String(e.id)))return;
 const body=String(e.text??e.body??e.fullText??e.bodyText??'').replace(/<[^>]+>/g,'').trim();
 if(/^RT\s+@/i.test(body))return;
 const who=e.author?.screen_name??e.screenName??e.user?.screenName;
 if(!xHandle(who))return;
 const link=replyPath(e.replyUrl)||replyPath(e.inReplyTo?.url)||replyPath(e.inReplyTo);
 const parent=e.replying_to?.status??e.replying_to_status??e.inReplyToStatusId??e.in_reply_to_status_id??e.replyToStatusId??e.replyId??e.inReplyTo?.statusId??e.inReplyTo?.id??link?.[2]??e.inReplyTo;
 const peer=e.replying_to?.screen_name??e.replying_to??e.in_reply_to_screen_name??e.inReplyToScreenName??e.replyToScreenName??e.reply?.screenName??e.replyUser?.screenName??e.inReplyTo?.screenName??e.inReplyTo?.user?.screenName;
 const byParent=parent&&authors.get(String(parent));
 const target=(typeof peer==='string'&&peer.replace(/^@/,''))||byParent||(link&&link[1]!=='i'&&link[2]!==String(e.id)&&link[1]);
 if(!xHandle(target))return;
 return {id:String(e.id),from:who.toLowerCase(),to:target.toLowerCase()}
}
async function friendRows(root,blocked){
 const h=root.handle,key='replies:'+root.id+':'+h;
 let edges=graphRead(key);
 if(!edges){
  graphPause();
  edges=await once(key,async()=>{
   const now=Date.now(),cutoff=now-30*86400000,found=new Map();
   const authors=new Map();
   const absorb=rows=>{for(const row of Array.isArray(rows)?rows:[]){
    const edge=publicReply(row,cutoff,now,authors);
    if(!edge||(edge.from!==h&&edge.to!==h)||edge.from===edge.to)continue;
    const authorID=row.author?.id??row.user?.id??row.userId;
    if(edge.from===h&&authorID&&String(authorID)!==root.id)continue;
    if(edge.to===h&&authorID)edge.senderId=String(authorID);
    if(edge.to===h&&row.author)rememberAuthor(row);
    found.set(edge.id,edge)
   }};
   const [sent,received,timeline]=await Promise.all([searchPage('ID:'+h,1),searchPage('@'+h,1),reader('id:'+root.id,'')('/statuses?count=40&with_replies=1',false,false,6000)]);

   const second=await Promise.all([sent,received].map((r,i)=>r?.length===40?searchPage((i?'@':'ID:')+h,41):null));
   const samples=[...(sent||[]),...(received||[]),...second.flat().filter(Boolean),...(Array.isArray(timeline.results)?timeline.results:[])].filter(Boolean);
   for(const e of samples){
    const who=e.author?.screen_name??e.screenName??e.user?.screenName;
    if(xHandle(who)&&!e.protected&&!e.user?.protected&&!e.retweet&&!e.reposted_by)authors.set(String(e.id),who)
   }
   absorb(samples);
   // Some timeline entries omit the target. Resolve a bounded sample of
   // original posts from both directions. Never count the mention itself.
   const pending=new Set(),outbound=[],inbound=[];
   for(const r of samples){
    const id=String(r.id),txt=String(r.body??r.text??'').replace(/<[^>]*>/g,'').trim();
    if(!/^\d{8,21}$/.test(id)||found.has(id)||blocked.has('post:'+id)||edgeStamp(r)<cutoff||r.protected||r.possiblySensitive||r.retweet)continue;
    if(!(r.inReplyTo||r.replyMentions?.length||replyPath(r.replyUrl)||r.isReply||txt.startsWith('@')))continue;
    (authors.get(id)?.toLowerCase()===h?outbound:inbound).push(id)
   }
   for(let j=0;pending.size<8&&j<Math.max(outbound.length,inbound.length);j++){
    for(const set of [outbound,inbound])if(set[j]&&pending.size<8)pending.add(set[j])
   }
   const ids=[...pending];
   for(let i=0;i<ids.length&&Date.now()-now<10500&&Date.now()>=pauseUntil;i+=4){
    const batch=await Promise.all(ids.slice(i,i+4).map(id=>reader(h,id)('',true,false,3500)));
    absorb(batch.map(t=>t.tweet))
   }
   requireX(received||sent||Array.isArray(timeline.results),'公開返信を取得できません。時間をおいて試してね。',422);
   // A popular account's incoming results can be far busier than its own timeline.
   const sentTo=new Set(),receivedFrom=new Set();
   for(const v of found.values())if(v.from===h)sentTo.add(v.to);else receivedFrom.add(v.from);
   const missing=[...sentTo].filter(peer=>!receivedFrom.has(peer)&&!blocked.has(peer)).slice(0,4);
   if(missing.length&&Date.now()-now<9000){
    const targeted=await Promise.all(missing.map(peer=>searchPage('ID:'+peer+' @'+h,1)));
    targeted.forEach(absorb)
   }
   console.log('Exchange sample',sent?.length??-1,received?.length??-1,found.size);
   return graphCachePut(key,[...found.values()],found.size?graphTTL:30000)
  })
 }
 const counts=new Map();
 for(const v of edges){
  if(blocked.has('post:'+v.id))continue;
  const out=v.from===h,handle=out?v.to:v.from;
  if(blocked.has(handle))continue;
  const row=counts.get(handle)||{handle,in:0,out:0};
  if(out)row.out++;
  else{
   row.in++;
   if(!row.postId||graphRead('sender:'+v.id)){row.postId=v.id;row.id=v.senderId}
  }
  counts.set(handle,row)
 }
 return [...counts.values()].filter(v=>v.in&&v.out).sort((a,b)=>min(b.in,b.out)-min(a.in,a.out)||b.in+b.out-a.in-a.out).slice(0,30)
}
async function graphRoster(cat,spec,blocked,ctx,probe=false){
 const h=spec?.handle;
 requireX(xNetwork(cat)&&xHandle(h)&&h===h.toLowerCase()&&!blocked.has(h),'公開されている自分のX IDを確認してね。',422);
 const root=await graphRoot(h);
 requireX(!spec.xid||spec.xid===root.id,'IDの所有者が変わりました。設定をやり直してね。',422);
 const depth=min(5,max(1,Number.isInteger(spec.depth)?spec.depth:1));
 let rows=[],more=false,partial=false,pages=1;
 if(cat===13){rows=await friendRows(root,blocked);partial=true}
 else{
  const dirs=cat===12?['following','followers']:[cat===5?'following':'followers'];
  const until=Date.now()+12500;
  const sides=await Promise.all(dirs.map(d=>graphSide(root,d,depth,until)));
  rows=sides[0].rows;
  if(sides[1]){
   const followers=new Map(sides[1].rows.map(m=>[m.handle,m]));
   rows=rows.filter(v=>{
    const other=followers.get(v.handle);
    return other&&(!v.id||!other.id||v.id===other.id)
   })
  }
  pages=max(...sides.map(v=>v.pages));more=sides.some(v=>v.more);partial=sides.some(v=>v.partial);
  if(probe&&more&&ctx?.waitUntil)ctx.waitUntil(Promise.allSettled(dirs.map(d=>graphSide(root,d,min(depth+1,5),Date.now()+7500))))
 }
 const seen=new Set();
 rows=rows.filter(v=>{
  if(blocked.has(v.handle)||seen.has(v.id||v.handle))return false;
  seen.add(v.id||v.handle);return true
 });
 if(probe&&cat===13&&ctx?.waitUntil&&rows.length>=2)ctx.waitUntil(prepareFriends(rows));
 return {rows,more,partial,pages,root}
}
async function drawNetwork(cat,spec,n,blocked,recent,ctx){
 const roster=await graphRoster(cat,spec,blocked,ctx);
 const ready=[],seen=new Set(),candidates=shuffle(roster.rows);
 const rank=v=>recent.lastIndexOf(v.handle);
 candidates.sort((a,b)=>rank(a)-rank(b));
 const deadline=Date.now()+13500;
 for(let i=0;i<min(16,candidates.length)&&ready.length<max(2,n)&&Date.now()<deadline;i+=4){
  const batch=await Promise.all(candidates.slice(i,i+4).map(async v=>{
    if(v.profile)return {...v.profile,titles:[],phrases:[]};
    const key='sender:'+v.postId;
    const prepared=v.postId&&(graphRead(key)||await inflight.get(key)?.catch(()=>null));
    if(!prepared&&pauseUntil>Date.now())return null;
    const u=prepared||await (v.postId?once('profile:'+v.handle,()=>lookup(v.handle,v.postId)):networkProfile(v.handle)).catch(()=>null);
    if(!u?.live||u.partial||v.id&&String(u.xid)!==v.id||u.handle.toLowerCase()!==v.handle)return null;
    return prepared?{...u,titles:[],phrases:[]}:u
  }));
  for(const u of batch){
   if(!u?.live||!u.xid||seen.has(u.xid)||u.xid===roster.root.id||unsafeText(u.name)||blocked.has(u.handle.toLowerCase()))continue;
   seen.add(u.xid);ready.push(u)
  }
 }
 requireX(ready.length>=2,'公開状態を確認できた候補が2人未満です。対象を広げるか、別のガチャを選んでね。',422);
 const out=[];
 while(out.length<n)out.push(...shuffle(ready));
 return out.slice(0,n)
}

 return {graphRoster,drawNetwork}
}
