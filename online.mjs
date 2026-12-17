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
async function arenaAPI(req,db){
 if(req.method!=='POST'||!req.headers.get('content-type')?.includes('application/json'))return reply(null,405);
 const raw=await req.text();if(raw.length>20000)return reply(null,413);
 const {token,action,league,target,team}=JSON.parse(raw);
 if(!/^[a-f0-9]{48}$/.test(token)||![0,1].includes(league))return reply(null,400);
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token));
 const player=Array.from(new Uint8Array(hash).slice(0,6),n=>n.toString(16).padStart(2,'0')).join('');
 const now=Date.now(),season=Math.floor((now+9*3600000+3*86400000)/604800000);
 const sql=(q,...args)=>db.prepare(q).bind(...args);
 const find=(id,s=season)=>sql('SELECT * FROM arena WHERE season=? AND league=? AND player=?',s,league,id).first();
 if(action==='register'){
  if(!Array.isArray(team)||team.length!==4)return reply(null,400);
  const members=team.map(compactArena);
  if(new Set(members.map(v=>v.handle.toLowerCase())).size!==4||league&&members.reduce((n,v)=>n+v.rarity+1,0)>12)return reply({error:'編成条件を確認してね'},400);
  await sql('INSERT INTO arena(season,league,player,team) VALUES(?,?,?,?) ON CONFLICT(season,league,player) DO UPDATE SET team=excluded.team',season,league,player,JSON.stringify(members)).run();
  await sql('DELETE FROM arena WHERE season < ?',season-1).run()
 }
 if(action==='remove')await sql('DELETE FROM arena WHERE player=? AND league=?',player,league).run();
 let me=await find(player);
 if(action==='match'||action==='friendly'){
  if(!me||typeof target!=='string'||target===player)return reply({error:'先に防衛チームを登録してね'},400);
  const enemy=await find(target);
  if(!enemy)return reply({error:'相手が見つかりません'},404);
  const seed=crypto.getRandomValues(new Uint32Array(1))[0],cards=JSON.parse(me.team).concat(JSON.parse(enemy.team));
  const b=createBattle(cards.map(arenaCard),{seed});
  while(b.result===null)advance(b);
  const delta=action==='friendly'?0:Math.round(32*((b.result===0?1:b.result===1?0:.5)-1/(1+10**((enemy.rating-me.rating)/400))));
  if(action==='match'){
   const updated=await sql('UPDATE arena SET rating=MAX(0,rating+?), wins=wins+?, games=games+1,last=? WHERE season=? AND league=? AND player=? AND last<?',delta,Number(!b.result),now,season,league,player,now-20000).run();
   if(!updated.meta.changes)return reply({error:'ランク戦は20秒おきに挑戦できます'},429)
  }
  return reply({cards,seed,delta,result:b.result})
 }
 const board=await sql('SELECT player,rating,wins,games FROM arena WHERE season=? AND league=? ORDER BY rating DESC,wins DESC,player LIMIT 50',season,league).all();
 const prev=await find(player,season-1);
 return reply({player,season,board:board.results,me:me?{rating:me.rating,wins:me.wins,team:JSON.parse(me.team).map(u=>u.handle)}:null,reward:prev?.games?Math.max(5,Math.floor(prev.rating/100)):0})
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
