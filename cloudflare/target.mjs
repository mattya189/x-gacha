// Keep the new database closed until the operator verifies a final copy.
const source63='https://x-gacha.mattya189.chatgpt.site'
const plain63=(s,status=200)=>new Response(s,{status,headers:{'content-type':'text/plain;charset=utf-8','cache-control':'no-store'}})
async function setup63(db){
 await db.prepare("CREATE TABLE IF NOT EXISTS cf_move (id INTEGER PRIMARY KEY, phase TEXT, idx INTEGER, cursor INTEGER, nonce TEXT, expiry INTEGER)").run()
 if(await db.prepare('SELECT id FROM cf_move WHERE id=1').first())return
 const existing=await db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='xwallet'").first()
 if(existing&&await db.prepare('SELECT 1 FROM xwallet LIMIT 1').first())throw Error('Use a fresh database')
 await db.batch([...cfSchema.map(s=>db.prepare(s)),db.prepare("INSERT OR IGNORE INTO cf_move VALUES(1,'staging',0,0,'',0)")])
}
async function move63(env){
 const db=env.DB
 let state
 try{state=await db.prepare('SELECT * FROM cf_move WHERE id=1').first()}catch{}
 if(!state)return setup63(db)
 if(state.phase==='final')env={...env,COPY_PHASE:'final'}
 if(state.phase==='live'){
  const blocked=new Set((await db.prepare('SELECT handle FROM xhide').all()).results.map(r=>r.handle))
  return titleDrain63(db,blocked,[])
 }
 if(!['seed','final'].includes(env.COPY_PHASE))return
 if(state.phase==='checked'&&env.COPY_PHASE==='final'&&env.OPEN_GAME==='yes'){
  await db.prepare("UPDATE cf_move SET phase='live' WHERE id=1 AND phase='checked'").run()
  return
 }
 if(state.phase==='checked'||state.phase==='seeded'&&env.COPY_PHASE==='seed')return
 if(state.phase==='staging'||state.phase==='seeded'){
  if(state.phase==='staging'&&env.COPY_PHASE!=='seed')return
  await db.prepare('UPDATE cf_move SET phase=?,idx=0,cursor=0 WHERE id=1 AND phase=?').bind(env.COPY_PHASE,state.phase).run()
  return
 }
 if(state.phase!==env.COPY_PHASE)return
 const nonce=crypto.randomUUID()+crypto.randomUUID(),table=cfTables[state.idx]
 const claim=await db.prepare("UPDATE cf_move SET nonce=?,expiry=? WHERE id=1 AND phase=? AND idx=? AND cursor=? AND expiry<?").bind(nonce,Date.now()+90000,state.phase,state.idx,state.cursor,Date.now()).run()
 if(!claim.meta.changes)return
 const response=await fetch(source63+'/migration/read',{method:'POST',redirect:'manual',headers:{'content-type':'application/json'},body:JSON.stringify({nonce,table,after:state.cursor,phase:state.phase})})
 if(!response.ok){
  await db.prepare("UPDATE cf_move SET expiry=0,nonce='' WHERE id=1 AND nonce=?").bind(nonce).run()
  throw Error('Source unavailable '+response.status)
 }
 const {rows,last}=await response.json()
 if(!Array.isArray(rows)||typeof last!=='boolean'||!last&&!rows.length)throw Error('Invalid migration page')
 const stmts=[],columns=(await db.prepare('PRAGMA table_info('+table+')').all()).results.map(r=>r.name)
 let cursor=state.cursor
 for(const row of rows){
  if(!Number.isSafeInteger(row.rid63)||row.rid63<=cursor)throw Error('Invalid cursor')
  cursor=row.rid63
  const fields=columns.map(c=>row[c])
  stmts.push(db.prepare('INSERT OR REPLACE INTO '+table+' (rowid,'+columns.join(',')+') VALUES (?,'+columns.map(()=>'?').join(',')+')').bind(cursor,...fields))
 }
 if(state.phase==='final'){
  const local=(await db.prepare('SELECT rowid AS rid63,* FROM '+table+' WHERE rowid>? AND rowid<=? ORDER BY rowid').bind(state.cursor,cursor).all()).results
  const ids=new Set(rows.map(r=>r.rid63))
  const stale=local.filter(r=>!ids.has(r.rid63)).map(r=>r.rid63)
  if(stale.length)stmts.push(db.prepare('DELETE FROM '+table+' WHERE rowid IN (SELECT value FROM json_each(?))').bind(JSON.stringify(stale)))
  if(last)stmts.push(db.prepare('DELETE FROM '+table+' WHERE rowid>?').bind(cursor))
 }
 if(stmts.length)await db.batch(stmts)
 const copied=(await db.prepare('SELECT rowid AS rid63,* FROM '+table+' WHERE rowid>? AND rowid<=? ORDER BY rowid').bind(state.cursor,cursor).all()).results
 if(copied.length!==rows.length||rows.some((row,i)=>['rid63',...columns].some(c=>row[c]!==copied[i][c])))throw Error('Copy mismatch')
 const idx=state.idx+Number(last)
 const phase=idx===cfTables.length?(state.phase==='seed'?'seeded':'checked'):state.phase
 await db.prepare("UPDATE cf_move SET phase=?,idx=?,cursor=?,nonce='',expiry=0 WHERE id=1 AND nonce=?").bind(phase,idx,last?0:cursor,nonce).run()
}
export default {
 async scheduled(event,env,ctx){ctx.waitUntil(move63({COPY_PHASE:'seed',...env}))},
 async fetch(req,env,ctx){
  env={COPY_PHASE:'seed',...env};const path=new URL(req.url).pathname,db=env.DB
  if(path==='/migration/verify'&&req.method==='POST'){
   const {nonce,table,after,phase}=await req.json()
   const row=await db.prepare("SELECT idx FROM cf_move WHERE id=1 AND phase=? AND cursor=? AND nonce=? AND expiry>?").bind(phase,after,nonce,Date.now()).first()
   return plain63(row&&cfTables[row.idx]===table?'ok':'no',row&&cfTables[row.idx]===table?200:403)
  }
  let stage;try{stage=await db.prepare('SELECT phase,idx,cursor,expiry FROM cf_move WHERE id=1').first()}catch{}
  if(path==='/migration/status'&&stage?.phase!=='live')return Response.json({phase:stage?.phase||'initializing',step:stage?.idx||0,total:cfTables.length,offset:stage?.cursor||0,waiting:stage?.expiry>Date.now()},{headers:{'Cache-Control':'no-store'}})
  if(path==='/migration/step'&&req.method==='POST'&&req.headers.get('Origin')===new URL(req.url).origin&&req.headers.get('X-Transfer')==='advance'&&stage?.phase!=='live'){
   if(!['seed','final'].includes(env.COPY_PHASE))return plain63('not enabled',409)
   try{await move63(env);return plain63('ok')}catch(e){return plain63(String(e.message).match(/^Source unavailable [0-9]+$/)?.[0]||'Sync paused',503)}
  }
  if(path==='/migration'&&stage?.phase!=='live'){
   return new Response(`<!doctype html><meta charset=utf-8><title>Xガチャ 引き継ぎ状況</title><h1>Xガチャ 移行状況</h1><p id=state></p><button>同期を進める</button><script>
    const statusLine=document.querySelector('#state'),btn=document.querySelector('button')
    async function report(){const s=await (await fetch('/migration/status')).json();statusLine.textContent=s.phase+' ・ '+s.step+'/'+s.total+' ・ '+s.offset+(s.waiting?' 処理中':'');return s}
    report()
    btn.onclick=async()=>{btn.disabled=true;try{for(let n=0;n<1500;n++){
     const r=await fetch('/migration/step',{method:'POST',headers:{'X-Transfer':'advance'}})
     if(!r.ok){statusLine.textContent+=' '+await r.text();break}
     const s=await report()
     if(['checked','seeded','live'].includes(s.phase)||s.waiting)break
    }}finally{btn.disabled=false}}
   </script>`,{headers:{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store','Content-Security-Policy':"frame-ancestors 'none'"}})
  }
  if(stage?.phase!=='live')return plain63('Xガチャは移行準備中です。現在のサイトで遊べます。\n'+source63,path==='/'?200:503)
  if(path==='/transfer'||path==='/'&&req.method==='GET'&&!req.headers.get('cookie')?.split(/; */).includes('xg_ready=1')){
   return new Response(cfTransfer,{headers:{'content-type':'text/html;charset=utf-8','cache-control':'no-store','referrer-policy':'no-referrer','content-security-policy':"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'"}})
  }
  if(path==='/migration/check'&&req.method==='POST'){
   const {token,ids}=await req.json()
   if(!/^[a-f0-9]{48}$/.test(token)||!Array.isArray(ids)||ids.length>40)return plain63('invalid',400)
   const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))
   const owner=Array.from(new Uint8Array(hash).slice(0,12),n=>n.toString(16).padStart(2,'0')).join('')
   const w=await db.prepare('SELECT 1 FROM xwallet WHERE owner=?').bind(owner).first()
   if(!w)return plain63('missing',409)
   if(ids.length){
    const row=await db.prepare('SELECT COUNT(*) AS n FROM xcard WHERE owner=? AND cid IN ('+ids.map(()=>'?').join(',')+')').bind(owner,...ids).first()
    if(row.n!==ids.length)return plain63('missing',409)
   }
   return plain63('ok')
  }
  return game63.fetch(req,env,ctx)
 }
}
