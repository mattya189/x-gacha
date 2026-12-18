const reply=(obj,status=200)=>Response.json(obj,{status,headers:{'Cache-Control':'no-store'}});
async function bossPosts(url){
 const h=url.searchParams.get('id')?.toLowerCase()||'',xid=url.searchParams.get('xid')||'',cursor=url.searchParams.get('cursor')||'';
 if(!/^\w{1,15}$/.test(h)||!/^\d{0,24}$/.test(xid)||cursor.length>4096)return reply(null,400);
 if(pauseUntil>Date.now())return reply({wait:Math.ceil((pauseUntil-Date.now())/1000)},429);
 const feed=await reader(h,'')('/statuses?count=100&with_replies=1'+(cursor?'&cursor='+encodeURIComponent(cursor):''),false,false,11000);
 if(restricted(feed)||[401,403,404].includes(feed.http??feed.code))return reply({end:true});
 if(feed.http===429)return reply({wait:Math.ceil((pauseUntil-Date.now())/1000)},429);
 if(!Array.isArray(feed.results))return reply({},503);
 const map=collectTitles({id:xid,screen_name:h},feed.results);
 const bottom=feed.cursor?.bottom??feed.cursor;
 return reply({items:[...map.values()],cursor:typeof bottom==='string'&&bottom.length<=4096&&bottom!==cursor&&feed.results.length?bottom:''})
}
// One unique row per (player, division, JST day, attack number). A conflicting
// insert rolls back the entire D1 batch, including rating and wallet changes.
const budgetSQL=column=>'('+[0,1,2,3].map(i=>"json_extract("+column+",'$["+i+"].rarity')").join('+')+' <= 8)';
async function arenaGames({p,a,owner,now,day,wk,db,q,one,all,run,w,blocked,getTeam,claim,board,readBoard}){
 const weekly=a!=='arena',mode=weekly?'week':'arena',player=owner.slice(0,12);
 const action=weekly?({week:'list',weekFight:'match',enroll:'register'})[a]:p.action;
 const past=weekly&&a==='week'?min(52,max(0,Math.floor(Number(p.past)||0))):0,epoch=wk-past;
 const start=day*86400000-32400000;
 const valid=cards=>cards.length===4&&arenaCost(cards)<=12&&visibleX(cards,blocked);
 const ensure=cards=>requireX(valid(cards),'両チームとも公開中の4枚、合計コスト12以内で登録してね。',422);
 const count=async()=> (await one('SELECT COUNT(*) n FROM xmatch WHERE mode=? AND guest=? AND stamp>=? AND stamp<?',mode,owner,start,start+86400000)).n;
 const used=await count(),price=used<arenaFree?0:arenaPrice;
 const quota={day,used,price,credit:w.coins};
 const slotKey=(d,n)=>'xa-'+mode+'-'+owner+'-'+d+'-'+n;
 const prior=async()=>{
  const r=await one('SELECT payload FROM xmatch WHERE id=? AND guest=?',slotKey(p.day,p.slot),owner);
  if(!r)return null;
  const result=JSON.parse(r.payload);
  requireX(result.op===p.op,'対戦数が変わりました。部門を開き直してね。',409);
  requireX(visibleX(result.cards,blocked),'非表示のカードがあります',403);
  return result
 };
 if(action==='match'){
  requireX(xKey(p.op)&&Number.isSafeInteger(p.day)&&Number.isInteger(p.slot)&&p.slot>=1&&p.slot<=arenaFree+arenaExtras,'部門を開き直してね');
  const done=await prior();if(done)return done;
  requireX(p.day===day&&p.slot===used+1,'日付か残り回数が変わりました。部門を開き直してね。',409);
  requireX(!price||p.buy===true,'追加戦には購入確認が必要です',402);
  requireX(w.coins>=price,'サーバー登録済みのXコインが不足しています',402)
 }
 async function finish(match,host,update){
  const result={...match,price,op:p.op};
  const batch=[q('INSERT INTO xmatch VALUES(?,?,?,?,?,?,?,?)',slotKey(day,used+1),mode,wk,host,owner,now,match.result,JSON.stringify(result))];
  // xwallet.coins is NOT NULL. A simultaneous purchase cannot overdraw it.
  if(price)batch.push(q('UPDATE xwallet SET rev=rev+1,coins=CASE WHEN coins>=? THEN coins-? END WHERE owner=?',price,price,owner));
  batch.push(update);
  try{await db.batch(batch)}catch(e){
   const done=await prior();if(done)return done;
   if(price&&(await one('SELECT coins FROM xwallet WHERE owner=?',owner)).coins<price)requireX(false,'Xコインが不足しています',402);
   throw e
  }
  return result
 }
 if(weekly){
  if(action==='register'){
   const cards=await getTeam(p.ids,'week');ensure(cards);
   await run("INSERT INTO xboard VALUES('week',?,?,0,0,?,?) ON CONFLICT(mode,epoch,owner) DO UPDATE SET squad=excluded.squad",wk,owner,JSON.stringify(cards),now);
   return {prize:await claim('join'+wk,3)}
  }
  const me=await readBoard('week',epoch),own=me?JSON.parse(me.squad):[],ready=valid(own);
  // Rotate through available opponents before rematching. Only attackers spend entries.
  let rival;
  if(!past&&ready&&used<arenaFree+arenaExtras){
   const rivals=await all(`SELECT b.owner,b.squad,substr(b.owner,1,10) player FROM xboard b
    LEFT JOIN (SELECT host,COUNT(*) n,MAX(stamp) last FROM xmatch WHERE guest=? AND mode='week' AND stamp>=? GROUP BY host) m ON b.owner=m.host
    WHERE b.mode='week' AND b.epoch=? AND b.owner<>? AND ${budgetSQL('b.squad')}
    AND NOT EXISTS(SELECT 1 FROM json_each(b.squad) j JOIN xhide x ON x.handle=lower(json_extract(j.value,'$.handle')))
    ORDER BY coalesce(m.n,0),abs(b.score-?),m.last,b.stamp,b.owner LIMIT 1`,owner,start,wk,owner,me.score);
   rival=rivals[0]
  }
  if(action==='list'){
   const rank=me?(await one("SELECT 1+COUNT(*) AS n FROM xboard WHERE mode='week' AND epoch=? AND (score>? OR (score=? AND stamp<?))",epoch,me.score,me.score,me.stamp)).n:0;
   const prize=me&&me.played&&past===1?await claim('rank'+epoch,rank<=3?30:rank<=10?15:5):null;
   return {quota,epoch,wk,rank,prize,score:me?.score,ready,cost:arenaCost(own),team:own.map(v=>blocked.has(v.handle.toLowerCase())?'非表示':v.name),other:rival?{player:rival.player}:null,board:await board('week',epoch)}
  }
  ensure(own);requireX(rival&&rival.player===p.target,'対戦相手が変わりました。部門を開き直してね。',409);
  const enemy=JSON.parse(rival.squad);ensure(enemy);
  const match=duelX(own.concat(enemy),crypto.getRandomValues(new Uint32Array(1))[0]);
  return finish(match,rival.owner,q("UPDATE xboard SET score=score+?,played=played+1,stamp=? WHERE epoch=? AND owner=? AND mode='week'",[3,0,1][match.result],now,wk,owner))
 }
 // Keep existing 12-cost records, falling back to the former open league.
 const find=(id,s=wk)=>one('SELECT * FROM arena WHERE season=? AND player=? ORDER BY league DESC LIMIT 1',s,id);
 let me=await find(player);
 if(action==='register'){
  const cards=await getTeam(p.ids);ensure(cards);
  await run('INSERT INTO arena(season,league,player,team) VALUES(?,?,?,?) ON CONFLICT(season,league,player) DO UPDATE SET team=excluded.team',wk,me?.league??1,player,JSON.stringify(cards));
  me=await find(player)
 }
 if(action==='remove'){await run('DELETE FROM arena WHERE player=?',player);me=null}
 const own=me?JSON.parse(me.team):[];
 if(action==='match'||action==='friendly'){
  ensure(own);requireX(/^[a-f0-9]{12}$/.test(p.target)&&p.target!==player,'自分以外の友達コードを確認してね');
  const enemy=await find(p.target);requireX(enemy,'相手が見つかりません',404);
  const other=JSON.parse(enemy.team);ensure(other);
  const match=duelX(own.concat(other),crypto.getRandomValues(new Uint32Array(1))[0]);
  if(action==='friendly')return {...match,delta:0};
  const delta=round(32*((match.result===0?1:match.result===1?0:.5)-1/(1+10**((enemy.rating-me.rating)/400))));
  return finish({...match,delta},enemy.player,q('UPDATE arena SET rating=MAX(0,rating+?),wins=wins+?,games=games+1,last=? WHERE season=? AND league=? AND player=?',delta,Number(!match.result),now,wk,me.league,player))
 }
 requireX(['list','register','remove'].includes(action));
 const rows=await all(`SELECT player,rating,wins,games FROM arena t WHERE season=? AND ${budgetSQL('team')}
  AND NOT EXISTS (SELECT 1 FROM arena s WHERE s.player=t.player AND s.season=t.season AND s.league>t.league)
  AND NOT EXISTS(SELECT 1 FROM json_each(t.team) j JOIN xhide x ON x.handle=lower(json_extract(j.value,'$.handle')))
  ORDER BY rating DESC,wins DESC,player LIMIT 50`,wk);
 const prev=await find(player,wk-1);
 return {quota,season:wk,player,board:rows,me:me?{rating:me.rating,wins:me.wins,ready:valid(own),cost:arenaCost(own),team:own.map(u=>blocked.has(u.handle.toLowerCase())?'非表示':u.handle)}:null,reward:prev?.games?max(5,Math.floor(prev.rating/100)):0,claimLeague:prev?.league}
}

async function summitAPI(req,db){
 if(req.method!=='POST')return reply(null,405);
 const raw=await req.text();if(raw.length>24000)return reply(null,413);
 const {token,entry}=JSON.parse(raw);
 if(!/^[0-9a-f]{48}$/.test(token))return reply(null,400);
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token));
 const player=Array.from(new Uint8Array(hash).slice(0,6),n=>n.toString(16).padStart(2,'0')).join('');
 const sql=(q,...a)=>db.prepare(q).bind(...a);
 if(!entry){
  const board=await db.prepare('SELECT player,wins FROM summit ORDER BY wins DESC,reached,player LIMIT 50').all();
  const me=await sql('SELECT wins,1+(SELECT COUNT(*) FROM summit b WHERE b.wins>a.wins) AS rank FROM summit a WHERE player=?',player).first();
  return reply({board:board.results,me,player})
 }
 const {id,n,team}=entry;
 if(!Number.isSafeInteger(id)||id<1||id>4294967295||!Number.isSafeInteger(n)||n<1)return reply(null,400);
 const read=()=>sql('SELECT * FROM streak WHERE player=? AND run=?',player,id).first();
 const old=await read();
 if(old?.wins>=n)return entry.draw?reply(null,409):reply({ok:true});
 if((old?.wins||0)!==n-1)return reply(null,409);
 // The previous version stored a list of perks here. Only server match state is read now.
 const state=JSON.parse(old?.gifts||'{}');
 if(entry.draw){
  if(state.floor===n)return reply({foes:state.foes});
  const drawn=await drawTowerOpponents(state.recent);
  if(!drawn)return reply({empty:true},503);
  for(const foe of drawn.foes)foe.tower64=true;
  const payload=JSON.stringify({...drawn,floor:n});
  if(old)await sql('UPDATE streak SET gifts=? WHERE player=? AND run=? AND wins=? AND gifts=?',payload,player,id,n-1,old.gifts).run();
  else await sql('INSERT OR IGNORE INTO streak(player,run,wins,gifts) VALUES(?,?,0,?)',player,id,payload).run();
  const chosen=JSON.parse((await read()).gifts);
  return chosen.floor===n?reply({foes:chosen.foes}):reply(null,409)
 }
 if(state.floor!==n||!Array.isArray(team)||team.length!==4||new Set(team.map(u=>u.handle.toLowerCase())).size!==4||entry.gifts?.length)return reply(null,409);
 const {cards,opt}=floorMatch(state.foes,entry),b=createBattle(cards,opt);
 while(b.result===null)advance(b);
 if(b.result!==0)return reply(null,422);
 await db.batch([
 sql('UPDATE streak SET wins=? WHERE player=? AND run=? AND wins=?',n,player,id,n-1),
 sql('INSERT INTO summit VALUES(?,?,?) ON CONFLICT(player) DO UPDATE SET wins=excluded.wins,reached=excluded.reached WHERE summit.wins<excluded.wins',player,n,Date.now())]);
 return reply({ok:true})
}
