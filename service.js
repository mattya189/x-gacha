// Worker. Pools are short lived and bounded. Never cache login or member lists.
const xPool=new Map(), inflight=new Map();
const xID=()=>crypto.randomUUID().replaceAll('-',''),xKey=s=>/^[a-f0-9]{32}$/.test(s);
const waitMs=n=>new Promise(r=>setTimeout(r,n))
function once(key,task){
 if(inflight.has(key))return inflight.get(key);
 const p=task().finally(()=>inflight.delete(key));inflight.set(key,p);return p
}
function requireX(ok,msg='入力を確認してね',status=400){if(!ok)throw Object.assign(new Error(msg),{status})}
const checkProfile=async h=>{const u=(await reader(h,'')('')).user;return readable(u,h)?u:null}
const curated=[
 '', 'aiko_dochibi hikakin pamyurin matsu_bouzu ado1024imokenp ariyoshihiroiki MasakiSuda yonezu_kenshi utadahikaru KKeiko_official GACKT tsuda_ken Suzu_Mg KAJI__OFFICIAL uno_uno_0716 Toshlofficial YoshikiOfficial MIYAVI_OFFICIAL hayami_official yukitsunoda07 Yui__Ohashi YUZURUofficial_ HydeOfficial_ takeshi_tsuruno',
 'NintendoAmerica HondaJP NitoriOfficial NHK_PR nhk_news JAL_Official_jp Francfranc_web USJ_Official toysrus_jp KONAMI573ch hanshintigersjp swallowspr seganewsnavi ReutersJapan FlyTeamNews iVoCE voguejp ramenwalker BETSUMAGAnews 4GamerNews comiketofficial RocketNews24 The_Japan_News TDR_PR REDSOFFICIAL GoogleJapan LouisVuitton_JP t_features HAWKS_official gucci_jp sanrio_news FDMA_JAPAN CocaColaJapan Gap_JP oricon moussyofficial CAPCOM_MHB nico_nico_info atcosmenet tbsnewsdig sushiro_pr BDFF_OFFICIAL YahooNewsTopics jfa_nadeshiko TGCnews JINS_PR loveplusproject fctokyoofficial Pokemon_cojp pawapuro_pro thankyoumart ANNASUI_japan OCTOPATH_PR doraemonChannel NetflixJP Sankei_news lions_official utapri_official AmazonJP DQ_PR pad_sexy TOYOTA_PR pokemon_movie GMOBB_PR ZeldaOfficialJP Xbox_JP Wacoal_News japantimes BloombergJapan tbs_pr bnei876 DragonsOfficial SpotifyJP pokken_official akahata_PR evangelion_co DAITOGIKEN_JP XcorpJP YouTubeJapan gizmodojapan news_pia animateinfo mainichijpnews walkerplus_news NHKSO_Tokyo NHK_PR nhk_kabun nhk_n_sp nhk_kouhaku NHK_seikatsu',
 'tokino_sora shirakamifubuki sakuramiko35 usadapekora houshoumarine ookamimio inugamikorone nekomataokayu suisei_hosimati robocosan oozorasubaru himemoriluna tsunomakiwatame ninomaeinanis takanashikiara moricalliope GawrGura MitoTsukino Kanae_2434 Vamp_Kuzu 1000000lome saku_sasaki Lize_Helesta higuchikaede yuzukichococh'
];
// Names from withdrawn posts must also disappear from saved match snapshots.
function redactX(payload,blocked){
 if(!blocked.size||!payload)return payload;
 const scrub=u=>{
  if(!u||!u.handle)return;
  if(u.titles)u.titles=u.titles.map(t=>blocked.has('post:'+t?.id)?null:t);
  if(u.phrases)u.phrases=u.phrases.filter(t=>!blocked.has('post:'+t?.id));
  if(u.postIds)u.postIds.forEach((id,i)=>{
   if(id&&blocked.has('post:'+id)){u.moveset[i][1]='';u.postIds[i]=null}
  })
 };
 for(const v of [payload,payload.fate,...(payload.rows||[])])for(const u of v?.cards||v?.items||[])scrub(u);
 return payload
}
const xRows=ids=>ids.map(handle=>({handle}))
function listIds(ids){
 requireX(Array.isArray(ids)&&ids.length<=500&&ids.every(xHandle),'IDを確認してね（最大500人）')
 const set=[...new Set(ids.map(h=>h.toLowerCase()))];requireX(set.length>=2,'異なる公開IDを2人以上登録してね');return set
}
async function candidates(c,p){
 if(c===1||c===2||c===3)return xRows([...new Set(curated[c].split(' ').concat(c===2?SAMPLE.map(x=>x.handle):[]))]);
 if(c===4)return xRows(shuffle(CAST.map(a=>a[0])).slice(0,90));
 if([5,6,7].includes(c))return xRows(listIds(p.ids));
 if(c===8){
 const rows=await Promise.all(shuffle(['話題','速報','すごい','好き','動画','かわいい','発表','ありがとう']).slice(0,4).map(t=>searchPage(t+' min_faves:1000',1)));
 return publicRows(rows.flat().filter(e=>Number(e?.favoriteCount??e?.likeCount)>=1000)).map(r=>({...r,buzz:true}))
 }
 if(c===9){const v=keywordInfo(p.word);requireX(v.valid,'キーワードは1〜5文字');return (await keywordWindow(v.word)).rows}
 const m=c===11?0:Number.isInteger(p.mode)&&p.mode>=0&&p.mode<50?p.mode:Math.floor(Math.random()*50);
 const w=await searchWindow(m);if(c===11&&!w.dynamic)return [];return w.rows
}
async function poolFetch(c,p,goal,blocked,history,ctx,warm=false){
 const key=c+'|'+(c===0?p.mode:c===9?p.word:'');
 const shared=![5,6,7].includes(c),now=Date.now();
 let bucket=shared&&xPool.get(key);
 if(!bucket||bucket.until<now){
  bucket={until:now+75000,ready:new Map(),todo:[]};
  if(shared){if(xPool.size>=80)xPool.delete(xPool.keys().next().value);xPool.set(key,bucket)}
 }
 const permitted=()=>[...bucket.ready.values()].filter(v=>!blocked.has(v.handle.toLowerCase()));
 const replenish=async (amount,tries)=>{
 let i=0,deadline=Date.now()+22000;
 if(!bucket.todo.length){
  let rows=await candidates(c,p);
  bucket.todo=shuffle(rows).filter(r=>xHandle(r.handle)&&!blocked.has(r.handle.toLowerCase())&&!bucket.ready.has(r.handle.toLowerCase()))
 }
 async function runner(){
  while(bucket.todo.length&&bucket.ready.size<amount&&i++<tries&&Date.now()<deadline&&Date.now()>=pauseUntil){
    const r=bucket.todo.pop(),h=r.handle.toLowerCase();
    if(bucket.ready.has(h))continue;
    const u=await once('profile:'+h,async()=>{
     let v=await lookup(h,r.postId||'');
     if(v?.retryLater&&pauseUntil<=Date.now()&&Date.now()<deadline){
       for(let a=0;a<2&&v?.retryLater&&pauseUntil<=Date.now();a++){await waitMs(250*2**a+Math.random()*100);v=await lookup(h,r.postId||'')}
     }
     return v
    }).catch(()=>null);
    if(!u?.live||u.off||u.partial||c===4&&u.f<10000||unsafeText(u.name))continue;
    const copy={...u};
    if(c===9)Object.assign(copy,{titles:[],phrases:[],deepTitles:true,discoveryPost:r.postId||''});
    if(c!==9&&!copy.titles?.length&&r.snippet)copy.titles=[{id:r.postId,title:r.snippet}];
    bucket.ready.set(h,copy)
  }
 }
 await Promise.all(Array.from({length:min(4,amount)},runner))
 };
 const fill=(n,m)=>shared?once('fill:'+key,()=>replenish(n,m)):replenish(n,m);
 if(warm){if(permitted().length<10)await fill(14,20);return []}
 let rows=permitted(),fresh=rows.filter(v=>!history.includes(v.handle.toLowerCase()));
 const need=shared?goal:2;
 if(rows.length<need||fresh.length<goal&&bucket.todo.length){
  await fill(min(100,bucket.ready.size+max(goal,2)),20);
  rows=permitted()
 }
 if(shared&&rows.length<goal&&bucket.todo.length&&pauseUntil<=Date.now()){await fill(goal,12);rows=permitted()}
 if(shared&&ctx?.waitUntil&&bucket.ready.size<48&&bucket.todo.length&&pauseUntil<=Date.now())ctx.waitUntil(fill(bucket.ready.size+5,7).catch(()=>{}))
 if(rows.length<need)return [];
 // Small opt-in groups use replacement, never a guaranteed last uncollected account.
 if(!shared)return Array.from({length:goal},()=>pick(rows));
 return shuffle(rows).sort((a,b)=>history.lastIndexOf(a.handle.toLowerCase())-history.lastIndexOf(b.handle.toLowerCase())).slice(0,goal)
}
function issue(raw,cat,t){
 const seed=crypto.getRandomValues(new Uint32Array(1))[0],s=card(raw,t).seeds.map((n,i)=>n+statMix(seed+i));
 return {...raw,cat,day:t,cid:xID(),unique:rareRoll(Math.random,raw),drawIds:[draftNumbers(s.slice(0,3)),draftNumbers(s.slice(3))]}
}
function verified(raw,lv=0,mods=[],fair=false,plan={},unit={}){
 let v=card(raw,raw.day),moveset=v.skills.flatMap((a,i)=>[a,v.pass[i]]).map((a,i)=>[mods[i]||a.id,!mods[i]?raw.titles?.[i]?.title||a.name:'']);
 const passive=[1,3,5].map(i=>ability(moveset[i][0],true));
 v=card(raw,raw.day,passive);
 for(const [k,base] of Object.entries({hp:520,atk:98,def:89,int:105,spd:74})){
  v[k]=fair?round(.35*v[k]+.65*base):round(v[k]*(20+lv)/20)
 }
 const result=compactArena({...v,moveset,strategy:plan.strategy,ultimate:plan.ultimate,timing:plan.timing,priorities:unit.priorities,rulesAI:Array.isArray(unit.rulesAI)?unit.rulesAI.filter(Array.isArray):[]});
 result.postIds=moveset.map((m,i)=>!mods[i]?raw.titles?.[i]?.id||null:null);return result
}
async function xService(req,env,ctx){
 requireX(req.method==='POST'&&req.headers.get('Content-Type')?.includes('application/json'));
 const body=await req.text();requireX(body.length<32000);
 const p=JSON.parse(body),{a,token}=p;requireX(typeof token==='string'&&/^[a-f0-9]{48}$/.test(token));
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token));
 const owner=Array.from(new Uint8Array(digest).slice(0,12),n=>n.toString(16).padStart(2,'0')).join(''),now=Date.now(),day=xDay(now),wk=xWeek(now);
 const db=env.DB,q=(sql,...v)=>db.prepare(sql).bind(...v),one=(...args)=>q(...args).first(),all=async(...args)=>(await q(...args).all()).results,run=(...args)=>q(...args).run();
 const blocked=new Set((await all('SELECT handle FROM xhide')).map(v=>v.handle));
 const wallet=()=>one('SELECT * FROM xwallet WHERE owner=?',owner);
 let w=await wallet();
 if(!w){await run('INSERT OR IGNORE INTO xwallet(owner,edge,coins) VALUES(?,0,30)',owner);w=await wallet()}
 const readReceipt=async op=>JSON.parse((await one('SELECT payload FROM xreceipt WHERE owner=? AND op=?',owner,op))?.payload||'null');
 const self=()=>({edge:w.edge,now,day,wk,owner,hidden:[...blocked].map(xHash),proof:'XG-'+owner.slice(0,12),credit:w.coins});
 if(a==='state'){
  const fate=await readReceipt('day'+day);
  return redactX({...self(),moderation:!!env.X_ADMIN,fate:fate&&visibleX(fate.items,blocked)?fate:null},blocked)
 }
 if(a==='network'){
  graphLimit(owner,now);
  const {rows,more,pages,partial,root}=await graphRoster(p.cat,p.network,blocked,ctx,true);
  return {count:rows.length,more,pages,partial,xid:root.id}
 }
 if(a==='warm'){
  if([0,1,2,3,4,8,9,11].includes(p.cat))await poolFetch(p.cat,p,10,blocked,[],null,true);
  return {ready:true}
 }
 if(a==='draw'){
  const {n,fate}=p;requireX(xKey(p.op)&&[1,10].includes(n)&&Number.isInteger(p.cat)&&p.cat>=0&&p.cat<xCats.length&&(!fate||n===1));
  const fateDate=fate&&p.fateDate===day-1&&now%86400000>=54000000&&now%86400000<54600000?p.fateDate:day;
  const op=fate?'day'+fateDate:p.op;
  const past=await readReceipt(op);if(past)return redactX({...self(),...past},blocked);
  requireX(!fate||fateDate===day,'日付が変わりました。今日の運命を再度引いてね。');
  let cat=fate?0:p.cat,price=fate||!p.coins?0:n;
  if(cat===10){
   const options=[0,1,2,3,4,8,11];
   if(keywordInfo(p.word).valid)options.push(9);
   for(let i of [5,6,12,13])if(p.networks?.[i]?.handle||i<7&&p.lists?.[i]?.length>=2)options.push(i);
   if(xKey(p.room))options.push(7);
   cat=pick(options);p.ids=p.lists?.[cat];p.network=p.networks?.[cat]
  }
  if(cat===7){
   requireX(xKey(p.room),'招待URLから参加してね');
   const members=await all('SELECT owner,handle FROM xmember WHERE room=? AND state=1',p.room);
   requireX(members.some(v=>v.owner===owner)||await one('SELECT id FROM xentry WHERE id=? AND owner=? AND kind=?',p.room,owner,'room'),'未参加です');
   p.ids=members.map(v=>v.handle)
  }
  requireX(price||fate||xTickets(w.edge,now)>=n,'無料ガチャ権が不足しています。1分で1回回復します。');
  const recent=JSON.parse(w.history);
  let list;
  if(xNetwork(cat)&&(p.network||cat>=12)){
   try{
    list=await drawNetwork(cat,p.network,n,blocked,recent,ctx)
   }catch(e){if(p.cat!==10||![400,422].includes(e.status))throw e;list=[]}
  }else list=await poolFetch(cat,p,n,blocked,recent,ctx);
  if(!list.length&&p.cat===10&&cat!==0&&pauseUntil<=Date.now()){cat=0;list=await poolFetch(0,p,n,blocked,recent,ctx)}
  requireX(list.length===n,pauseUntil>Date.now()?'取得先の回数制限中。約'+Math.ceil((pauseUntil-Date.now())/1000)+'秒後に再試行してね。':'公開プロフィールを必要人数分確認できませんでした。条件を変えるか時間をおいて再試行してね。',422);
  const items=list.map(v=>({...issue(v,cat,now),category:p.cat})),edge=price||fate?w.edge:max(now,w.edge)+60000*n;
  const result={items,price,fate:!!fate,op,...(fate?{fateDate:day}:{})},ranked=w.coins>=price;
  if(!ranked)requireX(p.legacy===true,'登録済みコインが足りません');
  if(!ranked)for(const u of items){delete u.cid;u.localOnly=true}
  const cond=' WHERE EXISTS (SELECT 1 FROM xwallet WHERE owner=? AND lastop=?)',drawLock=xID();
  const batch=[q('UPDATE xwallet SET rev=rev+1,edge=?,coins=coins-?,history=?,lastop=? WHERE owner=? AND rev=?',edge,ranked?price:0,JSON.stringify(recent.concat(list.map(u=>u.handle.toLowerCase())).slice(-100)),drawLock,owner,w.rev),
   q('INSERT OR IGNORE INTO xreceipt SELECT ?,?,?,?'+cond,owner,op,now,JSON.stringify(result),owner,drawLock)];
  if(ranked)for(const u of items){
    const {phrases,pendingTitles,...raw}=u;
    batch.push(q('INSERT OR IGNORE INTO xcard(cid,owner,wk,handle,stats) SELECT ?,?,?,?,?'+cond,u.cid,owner,wk,u.handle.toLowerCase(),JSON.stringify(raw),owner,drawLock))
  }
  await db.batch(batch);w=await wallet();
  const settled=await readReceipt(op);requireX(settled,'別の抽選が先に完了しました。もう一度確認してね',409);
  if(ctx?.waitUntil)ctx.waitUntil(run("DELETE FROM xreceipt WHERE rowid IN (SELECT rowid FROM xreceipt WHERE at<? AND (length(op)=32 OR op LIKE 'day%') LIMIT 30)",now-86400000*3));
  return redactX({...self(),...settled},blocked)
 }
 return redactX(await community({p,a,owner,now,day,wk,db,q,one,all,run,w,blocked,env,self,readReceipt}),blocked)
}

function duelX(cards,seed,opt={}){
 const b=createBattle(cards.map(arenaCard),{...opt,seed});
 while(b.result===null)advance(b);
 return {cards,seed,result:b.result,steps:b.step}
}
function draftPool(day,blocked){
 const rng=seeded(statMix(day)),source=CAST.filter(v=>!blocked.has(v[0].toLowerCase())),out=[];
 for(let i=0;i<52;i++){
  const [handle,id,,name]=source.splice(Math.floor(rng()*source.length),1)[0],base=card({handle,partial:true,accountSeed:+id,reacts:0,drawIds:[0,1].map(()=>draftNumbers(Array.from({length:3},()=>Math.floor(rng()*1e9))))},day*86400000);
  out.push(compactArena({...base,name:name||handle,moveset:base.skills.flatMap((a,j)=>[a,base.pass[j]]).map(a=>[a.id,a.name])}))
 }
 return out
}
const visibleX=(cards,blocked)=>cards.every(u=>!blocked.has(u.handle.toLowerCase()))
async function community({p,a,owner,now,day,wk,db,q,one,all,run,w,blocked,env,self,readReceipt}){
 const {id}=p,h=String(p.handle||'').trim().replace(/^@/,'').toLowerCase(),reqid=xID();
 const entry=async(kind,id2=id)=>{
  requireX(xKey(id2));const v=await one('SELECT * FROM xentry WHERE id=? AND kind=? AND hidden=0',id2,kind);
  requireX(v,'見つからないか、公開が終了しています',404);
  return {...v,...JSON.parse(v.payload)}
 }
 const insert=async(kind,payload)=>{const uid=xID();await run('INSERT INTO xentry VALUES(?,?,?,?,?,0)',uid,kind,owner,now,JSON.stringify(payload));return {id:uid}}
 const myCard=async cid=>{
  requireX(xKey(cid),'更新後の抽選で入手した登録済みカードを選んでね');
  const v=await one('SELECT * FROM xcard WHERE owner=? AND cid=? AND deleted=0',owner,cid);
  requireX(v&&!blocked.has(v.handle),'所持を確認できないカードがあります',403);
  return {...v,raw:JSON.parse(v.stats),mods:JSON.parse(v.moves)}
 }
 const getTeam=async(ids,mode='normal',solo=false)=>{
  requireX(Array.isArray(ids)&&ids.length===(solo?1:4)&&ids.every(xKey),'サーバー登録済みのカードを選択してね');
  const cards=await Promise.all(ids.map(myCard));
  requireX(new Set(cards.map(t=>t.raw.xid||t.handle)).size===ids.length,'同じアカウントは1人まで');
  if(mode==='week')requireX(cards.every(v=>v.wk===wk),'今週のガチャで引いたカードだけ使えます');
  return cards.map((v,i)=>verified(v.raw,mode==='week'?min(2,v.lvl):v.lvl,v.mods,mode==='fair',p.plan||{},p.plan?.units?.[i]||{}))
 }
 async function verify(){
  requireX(xHandle(h));
  const u=await checkProfile(h);
  requireX(u&&String(u.description||u.bio||'').includes(self().proof),'本人確認コードを公開プロフィールで確認できません。反映後に再試行してね。',422)
 }
 const fightSave=(kind,epoch,host,match,mid=xID())=>q('INSERT INTO xmatch VALUES(?,?,?,?,?,?,?,?)',mid,kind,epoch,host,owner,now,match.result,JSON.stringify(match))
 const claim=async(key,amount)=>{
  const old=await readReceipt(key);if(old)return old;
  const prize={key,amount,nonce:xID()};
  await db.batch([q('INSERT OR IGNORE INTO xreceipt VALUES(?,?,?,?)',owner,key,now,JSON.stringify(prize)),q("UPDATE xwallet SET coins=coins+?,rev=rev+1 WHERE owner=? AND EXISTS(SELECT 1 FROM xreceipt WHERE owner=? AND op=? AND payload=?)",amount,owner,owner,key,JSON.stringify(prize))]);
  return readReceipt(key)
 }
 async function suppress(){
  await db.batch([q('INSERT OR REPLACE INTO xhide VALUES(?,?)',h,now),q('DELETE FROM xmember WHERE handle=?',h),q("UPDATE xentry SET hidden=1 WHERE (kind LIKE 'show%' OR kind='challenge') AND instr(lower(payload),?)>0",'"handle":"'+h+'"')]);
  cache.delete(h);for(const bucket of xPool.values())bucket.ready.delete(h)
 }
 if(a==='admin'){
  requireX(env.X_ADMIN&&p.secret===env.X_ADMIN,'管理者の認証が必要です',403);
  if(xKey(id))await run('UPDATE xentry SET hidden=1 WHERE id=?',id);
  if(xHandle(h))await suppress();
  if(/^\d{8,21}$/.test(p.post))await run('INSERT OR IGNORE INTO xhide VALUES(?,?)','post:'+p.post,now);
  return {reports:await all("SELECT id,payload,stamp FROM xentry WHERE kind='report' AND hidden=0 ORDER BY stamp DESC LIMIT 100")}
 }
 if(a==='report'){
  requireX(xHandle(h)||xKey(id));const reason=['掲載拒否','解除申請','不適切な表示','削除済み投稿'][p.reason]||'通報';
  const exists=await one("SELECT COUNT(*) AS n FROM xentry WHERE kind='report' AND owner=? AND stamp>?",owner,now-3600000);
  requireX(exists.n<10,'通報受付の上限に達しました',429);
  return insert('report',{h,id:xKey(id)?id:'',reason,post:/^\d{8,21}$/.test(p.post)?p.post:''})
 }
 if(a==='optout'){
  await verify();await suppress();return {hidden:[...blocked,h].map(xHash)}
 }
 if(a==='names'){
  const v=await myCard(id),raw=v.raw,handle=v.handle,xid=raw.xid||'';
  if(!raw.named){
   const result=raw.deepTitles?await keywordTitles(handle,xid,raw.discoveryPost||''):await backgroundTitles(handle,xid);
   const pool=new Map();
   for(const t of [...(result?.titles||[]),...(result?.phrases||[]),...(raw.titles||[])]){
    if(!t?.title||pool.has(t.title)||String(t.id)===raw.discoveryPost||unsafeText(t.title)||blocked.has('post:'+t.id))continue;
    pool.set(t.title,t)
   }
   const names=[...pool.values()];
   raw.titles=names.slice(0,6);raw.named=true;raw.phrases=names.slice(6,20);
   await run('UPDATE xcard SET stats=? WHERE cid=? AND owner=? AND stats=?',JSON.stringify(raw),id,owner,v.stats)
  }
  const fresh=(await myCard(id)).raw;
  return {titles:(fresh.titles||[]).filter(t=>t&&!blocked.has('post:'+t.id)),phrases:(fresh.phrases||[]).filter(t=>t&&!blocked.has('post:'+t.id))}
 }
 if(a==='audit'){
  requireX(Array.isArray(p.posts)&&p.posts.length<=6&&xHandle(h));
  const removed=p.posts.filter(v=>blocked.has('post:'+v));
  if(!blocked.has(h)){
   const profile=await reader(h,'')('');
   if(restricted(profile)||profile.user?.protected||profile.user?.id&&p.xid&&String(profile.user.id)!==String(p.xid))return {hide:true,removed};
   for(let i=0;i<p.posts.length&&pauseUntil<=Date.now();i+=2)await Promise.all(p.posts.slice(i,i+2).map(async v=>{
    if(!/^\d{8,21}$/.test(v)||removed.includes(v))return;
    const t=await reader(h,v)('',true);
    if(restricted(t)||t.http===404||t.tweet&&unsafeText(t.tweet.text)){
     removed.push(v);
     if(restricted(t)||t.tweet&&unsafeText(t.tweet.text)||t.http===404&&(await one('SELECT 1 FROM xcard WHERE owner=? AND handle=? AND instr(stats,?)>0 LIMIT 1',owner,h,'"id":"'+v+'"')))await run('INSERT OR IGNORE INTO xhide VALUES(?,?)','post:'+v,now)
    }
   }))
  }
  return {hide:blocked.has(h),removed}
 }
 if(a==='createRoom'){
  requireX(typeof p.name==='string'&&p.name.trim()&&p.name.length<=40&&!unsafeText(p.name));
  return insert('room',{name:p.name.trim()})
 }
 if(['room','apply','accept','leave','removeMember'].includes(a)){
  const room=await entry('room'),creator=room.owner===owner;
  if(a==='apply'){
   requireX(!blocked.has(h),'掲載対象外です');await verify();
   await run('INSERT OR IGNORE INTO xmember SELECT ?,?,?,0 WHERE (SELECT count(*) FROM xmember WHERE room=?)<500',id,h,owner,id);
   requireX(await one('SELECT handle FROM xmember WHERE owner=? AND room=? AND handle=?',owner,id,h),'登録済み、または定員に達しました')
  }
  if(a==='accept'||a==='removeMember'){
   requireX(creator&&xHandle(h),'作成者のみ操作できます',403);
   await run(a==='accept'?'UPDATE xmember SET state=1 WHERE room=? AND handle=?':'DELETE FROM xmember WHERE room=? AND handle=?',id,h)
  }
  if(a==='leave')await run('DELETE FROM xmember WHERE room=? AND owner=?',id,owner);
  const rows=await all('SELECT * FROM xmember WHERE room=?',id);
  const me=rows.find(t=>t.owner===owner);
  return {creator,name:room.name,count:rows.filter(v=>v.state).length,mine:me?.state,proof:self().proof,rows:creator?rows.map(({handle,state})=>({handle,state})):[]}
 }
 // Server-authorized card changes. No client-provided stats, IDs of moves or level deltas.
 if(a==='discard'||a==='restoreCard'||a==='enhance'||a==='reroll'||a==='inherit'){
  if(a==='restoreCard'){
   const v=await one('SELECT * FROM xcard WHERE cid=? AND owner=? AND deleted>0',id,owner);
   requireX(v&&v.deleted>now-600000,'取り消し期限を過ぎました');
   const price=[1,3,6,12,24,48][card(JSON.parse(v.stats)).rarity];
   const out=await db.batch([q('UPDATE xwallet SET shards=shards-?,lastop=?,rev=rev+1 WHERE owner=? AND rev=? AND shards>=? AND NOT EXISTS(SELECT 1 FROM xloot WHERE source=? AND used=1)',price,reqid,owner,w.rev,price,id),q('UPDATE xcard SET deleted=0 WHERE cid=? AND EXISTS(SELECT 1 FROM xwallet WHERE owner=? AND lastop=?)',id,owner,reqid),q('DELETE FROM xloot WHERE source=? AND EXISTS(SELECT 1 FROM xwallet WHERE owner=? AND lastop=?)',id,owner,reqid)]);
   requireX(out[1].meta.changes,'取り消しできません');return {ok:true}
  }
  const v=await myCard(id),shards=[1,3,6,12,24,48][card(v.raw,v.raw.day).rarity],ops=[],result={};
  const ok=' AND EXISTS(SELECT 1 FROM xwallet WHERE owner=? AND lastop=?)';
  const update=(query,...params)=>ops.push(q(query+ok,...params,owner,reqid));
  let delta=0;
  if(a==='discard'){
   delta=shards;
   const r=Math.random();result.loot=shuffle([0,1,2,3,4,5]).slice(0,r<.05?3:r<.4?2:1);
   update('UPDATE xcard SET deleted=? WHERE cid=?',now,id);
   for(const i of result.loot)ops.push(q('INSERT INTO xloot SELECT ?,?,?,?,?,0 WHERE EXISTS(SELECT 1 FROM xwallet WHERE owner=? AND lastop=?)',id+'-'+i,owner,id,i,v.mods[i]||v.raw.drawIds[i%2][Math.floor(i/2)],owner,reqid))
  }
  if(a==='enhance'){
   requireX(v.lvl<20);
   if(p.material==='gem'){delta=-5*shards;requireX(w.shards>=-delta,'登録カードから得た欠片が不足しています')}
   else{const m=await myCard(p.material);requireX(m.handle===v.handle&&m.cid!==id);update('UPDATE xcard SET deleted=-1 WHERE cid=?',m.cid)}
   update('UPDATE xcard SET lvl=lvl+1,rolls=rolls+1 WHERE cid=?',id)
  }
  if(a==='reroll'||a==='inherit'){
   const i=p.slot;requireX(Number.isInteger(i)&&i>=0&&i<6);
   const ids=Array.from({length:6},(_,j)=>v.mods[j]||v.raw.drawIds[j%2][Math.floor(j/2)]),used=ids.filter((_,j)=>j!==i&&j%2===i%2).map(kind);
   if(a==='reroll'){requireX(v.rolls>0);result.move=numberDraw(used,ids[i])}
   else{
    const loot=await one('SELECT * FROM xloot WHERE id=? AND owner=? AND used=0',p.loot,owner);
    requireX(loot&&loot.slot%2===i%2&&!used.includes(kind(loot.move)),'登録済みの保管技が必要です');
    result.move=loot.move;update('UPDATE xloot SET used=1 WHERE id=?',p.loot)
   }
   v.mods[i]=result.move;update('UPDATE xcard SET moves=?,rolls=rolls-? WHERE cid=?',JSON.stringify(v.mods),Number(a==='reroll'),id)
  }
  const out=await db.batch([q('UPDATE xwallet SET shards=shards+?,rev=rev+1,lastop=? WHERE owner=? AND rev=?',delta,reqid,owner,w.rev),...ops]);
  requireX(out[0].meta.changes,'変更が競合しました',409);return result
 }
 if(a==='trade'){
  const {i,j}=p,t=i%2;
  requireX(id!==p.other&&[i,j].every(n=>Number.isInteger(n)&&n>=0&&n<6&&n%2===t));
  const x=await myCard(id),y=await myCard(p.other);
  const ticket=await one('SELECT stage FROM xtrade WHERE owner=? AND kind=? AND used=0 LIMIT 1',owner,t);
  requireX(ticket,'登録済みの交換券が不足しています',422);
  const get=(v,k)=>v.mods[k]||v.raw.drawIds[k%2][Math.floor(k/2)];
  const left=get(x,i),right=get(y,j);
  const safe=(v,k,move)=>[t,t+2,t+4].every(z=>z===k||kind(get(v,z))!==kind(move));
  requireX(safe(x,i,right)&&safe(y,j,left),'同じ系統の技が重なります');
  x.mods[i]=right;y.mods[j]=left;
  const lock=' AND EXISTS(SELECT 1 FROM xwallet WHERE owner=? AND lastop=?)';
  const r=await db.batch([
   q('UPDATE xwallet SET lastop=?,rev=rev+1 WHERE owner=? AND rev=? AND EXISTS(SELECT 1 FROM xtrade WHERE owner=? AND stage=? AND used=0)',reqid,owner,w.rev,owner,ticket.stage),
   q('UPDATE xtrade SET used=1 WHERE owner=? AND stage=?'+lock,owner,ticket.stage,owner,reqid),
   ...[x,y].map(v=>q('UPDATE xcard SET moves=? WHERE cid=?'+lock,JSON.stringify(v.mods),v.cid,owner,reqid))
  ]);
  requireX(r[0].meta.changes,'変更が競合しました',409);return {ok:true}
 }
 if(a==='storyClaim'){
  requireX(Number.isInteger(p.stage)&&p.stage>=1&&p.stage<=500);
  const cards=await getTeam(p.ids),b=createBattle(cards.map(arenaCard).concat(storyTeam(CAST,p.stage)),{seed:p.seed>>>0,mode:'story',stage:p.stage});
  while(b.result===null)advance(b);
  requireX(b.result===0,'勝利を確認できません');
  if(p.stage%2===0)await run('INSERT OR IGNORE INTO xtrade VALUES(?,?,?,0)',owner,p.stage,p.stage%4?0:1);
  return claim('stage'+p.stage,p.stage%50===0?25:p.stage%5===0?5:2)
 }
 if(a==='challenge'){
  const cards=await getTeam(p.ids,p.fair?'fair':'normal');return insert('challenge',{cards,fair:!!p.fair})
 }
 if(a==='invite'||a==='acceptFight'){
  const v=await entry('challenge');requireX(visibleX(v.cards,blocked),'非表示のメンバーを含みます');
  if(a==='invite')return {cards:v.cards,fair:v.fair,mine:v.owner===owner};
  requireX(v.owner!==owner,'自分の挑戦状には参加できません');
  const team=await getTeam(p.ids,v.fair?'fair':'normal');
  const match=duelX(team.concat(v.cards),crypto.getRandomValues(new Uint32Array(1))[0]);
  await fightSave('friend',day,v.owner,{...match,invite:id}).run();return match
 }
 if(a==='history'){
  return {rows:await all("SELECT id,mode,stamp,result,guest=? AS mine FROM xmatch WHERE (host=? OR guest=?) ORDER BY stamp DESC LIMIT 40",owner,owner,owner)}
 }
 if(a==='replay'){
  const r=await one('SELECT * FROM xmatch WHERE id=? AND (host=? OR guest=?)',id,owner,owner);requireX(r,'戦績がありません',404);
  const m=JSON.parse(r.payload);requireX(visibleX(m.cards,blocked),'非表示のカードがあります');return {...m,mode:r.mode}
 }
 const board=(mode,epoch)=>all('SELECT substr(owner,1,10) AS player,owner=? AS mine,score,played FROM xboard WHERE mode=? AND epoch=? ORDER BY score DESC,stamp,owner LIMIT 100',owner,mode,epoch);
 const readBoard=(mode,epoch)=>one('SELECT * FROM xboard WHERE mode=? AND epoch=? AND owner=?',mode,epoch,owner);
 if(a==='draft'||a==='draftFight'){
  const pool=draftPool(day,blocked),me=await readBoard('draft',day);
  if(a==='draft')return {prizes:me?await all("SELECT payload FROM xreceipt WHERE owner=? AND op LIKE ?",owner,'d'+day+'-'+owner+'-%'):[],pool:pool.slice(0,12),score:me?.score||0,played:me?.played||0,line:me?JSON.parse(me.squad):[],board:await board('draft',day)};
  const line=me?JSON.parse(me.squad):p.line,round=me?.played||0;
  requireX(p.round===round&&round<10&&Array.isArray(line)&&line.length===4&&new Set(line).size===4&&line.every(i=>Number.isInteger(i)&&i>=0&&i<12),'当日の試合状況を確認してね');
  const match=duelX(line.map(i=>pool[i]).concat(pool.slice(12+4*round,16+4*round)),statMix(day*100+round));
  const win=Number(!match.result);
  const mid='d'+day+'-'+owner+'-'+round;
  await db.batch([fightSave('draft',day,owner,match,mid),q("INSERT INTO xboard VALUES('draft',?,?,?,?,?,?) ON CONFLICT(mode,epoch,owner) DO UPDATE SET played=played+1,score=score+excluded.score,stamp=excluded.stamp",day,owner,win,1,JSON.stringify(line),now)]);
  return {...match,prize:await claim(mid,1+win)}
 }
 if(a==='week'||a==='enroll'||a==='weekFight'){
  const epoch=a==='week'?wk-min(52,max(0,Number(p.past)||0)):wk;
  if(a==='enroll'){
   const cards=await getTeam(p.ids,'week');
   await run("INSERT INTO xboard VALUES('week',?,?,0,0,?,?) ON CONFLICT(mode,epoch,owner) DO UPDATE SET squad=excluded.squad",wk,owner,JSON.stringify(cards),now);
   return {prize:await claim('join'+wk,3)}
  }
  const me=await readBoard('week',epoch);
  if(a==='week'){
   const past=epoch<wk;
   const other=me&&!past?await one("SELECT substr(owner,1,10) AS player FROM xboard b WHERE mode='week' AND epoch=? AND owner<>? AND NOT EXISTS(SELECT 1 FROM xmatch WHERE mode='week' AND epoch=? AND host=b.owner AND guest=?) ORDER BY ABS(b.score-?),b.stamp LIMIT 1",wk,owner,wk,owner,me.score):null;
   const rank=me?(await one("SELECT 1+COUNT(*) AS n FROM xboard WHERE mode='week' AND epoch=? AND (score>? OR (score=? AND stamp<?))",epoch,me.score,me.score,me.stamp)).n:0;
   const prize=me&&me.played&&past&&epoch===wk-1?await claim('rank'+epoch,rank<=3?30:rank<=10?15:5):null;
   return {epoch,wk,rank,prize,score:me?.score,team:me?JSON.parse(me.squad).map(v=>blocked.has(v.handle.toLowerCase())?'非表示':v.name):[],other,board:await board('week',epoch)}
  }
  requireX(me&&typeof p.target==='string');
  const target=await one("SELECT * FROM xboard WHERE mode='week' AND epoch=? AND substr(owner,1,10)=? AND owner<>?",wk,p.target,owner);
  requireX(target,'対戦相手がいません');
  const mid='w'+wk+'-'+owner+'-'+target.owner;
  requireX(!await one('SELECT id FROM xmatch WHERE id=?',mid),'この相手との対戦は今週終了しています');
  const cards=JSON.parse(me.squad).concat(JSON.parse(target.squad));requireX(visibleX(cards,blocked));
  const match=duelX(cards,statMix(wk^xHash(mid)));
  await db.batch([fightSave('week',wk,target.owner,match,mid),q("UPDATE xboard SET score=score+?,played=played+1,stamp=? WHERE epoch=? AND owner=? AND mode='week'",[3,0,1][match.result],now,wk,owner)]);
  return match
 }
 if(a==='show'){
  requireX(Number.isInteger(p.category)&&xCategories[p.category]);
  const cards=await getTeam(p.ids,'normal',p.ids?.length===1);
  if(p.category===0)requireX(cards.some(rareId),'特殊個体を選んでね');
  if(p.category===2)requireX(cards.length===4,'編成から展示してね');
  if(p.category===6)requireX(cards.some(v=>formIndex(v)===6),'オリジン個体を選んでね');
  if(p.category===3||p.category===7){
   const boss=p.category===7;requireX(cards.length===4&&(!boss||Number.isInteger(p.boss)&&p.boss>=0&&p.boss<1000),'直近の対象戦に勝利した4枚を選んでね');
   const enemy=boss?[makeBoss(SAMPLE[0],p.boss)]:storyTeam(CAST,p.stage);
   const own=cards.map(arenaCard),b=createBattle(own.concat(enemy),{boss,seed:p.seed>>>0,rule:boss&&[12,13,17,20,21,23,26,28,33,35].includes(p.rule)?p.rule:undefined});
   while(b.result===null)advance(b);
   const power=t=>t.reduce((n,v)=>n+v.hp+v.atk+v.int+v.def+v.spd,0);
   requireX(cards.length===4&&!b.result&&(boss||power(enemy)>=1.25*power(own)),'討伐・下剋上の勝利を再現できません');
  }
  requireX(!(await one("SELECT 1 FROM xentry WHERE kind LIKE 'show%' AND owner=? AND stamp>?",owner,now-30000)),'展示は30秒に1件までです');
  return insert('show'+p.category,{cards,category:p.category})
 }
 if(a==='withdraw'){requireX(xKey(id));await run("UPDATE xentry SET hidden=1 WHERE id=? AND owner=? AND kind LIKE 'show%'",id,owner);return {ok:true}}
 if(a==='vote'){
  requireX(xKey(id)&&['like','fav'].includes(p.kind));
  requireX(await one("SELECT id FROM xentry WHERE id=? AND hidden=0 AND kind LIKE 'show%'",id));
  if(p.on)await run('INSERT OR IGNORE INTO xvote VALUES(?,?,?,?)',id,owner,p.kind,now);
  else await run('DELETE FROM xvote WHERE id=? AND owner=? AND kind=?',id,owner,p.kind);
  return {ok:true}
 }
 if(a==='gallery'){
  const rows=await all(`SELECT e.id,e.owner=? AS mine,e.payload,e.stamp,
  (SELECT COUNT(*) FROM xvote v WHERE v.id=e.id AND kind='like' AND stamp>=?) AS likes,
  EXISTS(SELECT 1 FROM xvote v WHERE v.id=e.id AND v.owner=? AND kind='like') AS liked,
  EXISTS(SELECT 1 FROM xvote v WHERE v.id=e.id AND v.owner=? AND kind='fav') AS fav
  FROM xentry e WHERE hidden=0 AND kind LIKE ? AND (?=0 OR fav=1) AND (?=0 OR mine=1)
  ORDER BY CASE WHEN ?=1 THEN likes ELSE 0 END DESC,stamp DESC LIMIT 12 OFFSET ?`,owner,now-7*86400000,owner,owner,xCategories[p.category]?'show'+p.category:'show%',Number(p.sort===2),Number(p.sort===3),Number(p.sort===1),12*min(500,max(0,p.page||0)));
  return {rows:rows.map(({payload,...v})=>({...v,...JSON.parse(payload)})).filter(v=>visibleX(v.cards,blocked))}
 }
 requireX(false,'この操作は利用できません',404)
}

// Take the previous schema snapshot atomically, once, before the first write.
let backupDone=false;
async function save41(db){
 if(backupDone)return;
 if(!await db.prepare("SELECT 1 FROM xbackup41 WHERE source='done'").first()){
  const schema={arena:'season league player team rating wins games last',streak:'player run wins gifts',summit:'player wins reached',story_cast:'stage actors',lineup:'source part members'};
  const cmds=Object.entries(schema).map(([table,fields])=>{
   const columns=fields.split(' ').map(f=>"'"+f+"',"+f).join(',');
   return db.prepare("INSERT OR IGNORE INTO xbackup41 SELECT '"+table+"',rowid,json_object("+columns+") FROM "+table+" WHERE NOT EXISTS(SELECT 1 FROM xbackup41 WHERE source='done')")
  });
  await db.batch([...cmds,db.prepare("INSERT OR IGNORE INTO xbackup41 VALUES ('done',0,datetime('now'))")])
 }
 backupDone=true
}
