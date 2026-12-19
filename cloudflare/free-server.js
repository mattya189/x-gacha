// A receipt is retained for recovery. The authenticated card travels with the save.
// Never rotate this key on deploy. Do not export the key in public game responses.
const keys64=new WeakMap(), enc64=new TextEncoder(), boards64=new Map(), failures64=new Map()
async function key64(db){
 if(keys64.has(db))return keys64.get(db)
 const q=s=>db.prepare(s)
 let stored
 try{stored=await q("SELECT secret FROM xseal64 WHERE id=1").first()}catch(e){if(!String(e).includes('no such table'))throw e}
 if(!stored){
 await q("CREATE TABLE IF NOT EXISTS xseal64(id INTEGER PRIMARY KEY, secret TEXT NOT NULL)").run()
 await q("CREATE INDEX IF NOT EXISTS xexpiry64 ON xreceipt(at) WHERE length(op)=32 OR substr(op,1,3)='day' OR substr(op,1,5)='stop:'").run()
 await q("INSERT OR IGNORE INTO xseal64 VALUES(1,lower(hex(randomblob(32))))").run()
 stored=await q("SELECT secret FROM xseal64 WHERE id=1").first()
 }
 const {secret}=stored
 const key=await crypto.subtle.importKey('raw',enc64.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign','verify'])
 keys64.set(db,key)
 return key
}
function base64(bytes){
 let s=''
 for(let i=0;i<bytes.length;i+=16384)s+=String.fromCharCode(...bytes.subarray(i,i+16384))
 return btoa(s)
}
async function encode64(obj){
 const json=JSON.stringify(obj)
 if(json.length<1200)return json
 const stream=new Response(json).body.pipeThrough(new CompressionStream('gzip'))
 return '~'+base64(new Uint8Array(await new Response(stream).arrayBuffer()))
}
async function decode64(s){
 if(!s)return null
 if(s[0]!=='~')return JSON.parse(s)
 const bytes=Uint8Array.from(atob(s.slice(1)),c=>c.charCodeAt(0))
 return new Response(new Response(bytes).body.pipeThrough(new DecompressionStream('gzip'))).json()
}
const fields64='cid xid handle name f b posts m joined replyRate n er live avatar release61 cat day rolledGrade unique drawIds category deepTitles discoveryPost partial accountSeed profileSpeed'.split(' ')
async function certify64(key,owner,raw){
 const compact=JSON.stringify(fields64.map(k=>raw[k]??null))
 const sig=await crypto.subtle.sign('HMAC',key,enc64.encode(owner+'|'+compact))
 return [compact,base64(new Uint8Array(sig))]
}
async function unpack64(db,owner,id,cert){
 requireX(Array.isArray(cert)&&typeof cert[0]==='string'&&typeof cert[1]==='string'&&cert[1].length===44,'カード証明がありません',403)
 const key=await key64(db)
 const ok=await crypto.subtle.verify('HMAC',key,Uint8Array.from(atob(cert[1]),c=>c.charCodeAt(0)),enc64.encode(owner+'|'+cert[0]))
 requireX(ok,'カードを確認できません',403)
 const values=JSON.parse(cert[0]),raw=Object.fromEntries(fields64.map((k,i)=>[k,values[i]]))
 requireX(raw.cid===id&&xKey(id),'カードが一致しません',403)
 if(cert[2]&&cert[3]){
  const msg=JSON.stringify([owner,id,cert[2]])
  if(await crypto.subtle.verify('HMAC',key,Uint8Array.from(atob(cert[3]),c=>c.charCodeAt(0)),enc64.encode(msg))){
   raw.titles=cert[2][0];raw.rarePost=cert[2][1];raw.named=true
  }
 }
 return raw
}
async function titles64(db,owner,p,blocked){
 const ids=p.ids
 requireX(Array.isArray(ids)&&ids.length>0&&ids.length<=3&&ids.every(x=>typeof x==='string'&&xKey(x)))
 const key=await key64(db)
 const rows=await Promise.all(ids.map(async id=>{
  const u=await unpack64(db,owner,id,p.certs?.[id])
  const h=u.handle.toLowerCase()
  if(blocked.has(h))return {id,titles:[],phrases:[]}
  const v=await db.prepare('SELECT deleted,stats FROM xcard WHERE cid=? AND owner=?').bind(id,owner).first()
  if(v)return {id,legacy:true}
  const r=await (u.deepTitles?keywordTitles(h,u.xid,u.discoveryPost||''):backgroundTitles(h,u.xid)).catch(()=>({}))
  const valid=t=>t?.title&&!unsafeText(t.title)&&!blocked.has('post:'+t.id)&&t.id!==u.discoveryPost
  const list=r.restricted?[]:[...(r.titles||[]),...(r.phrases||[])].filter(valid)
  const titles=Array.from({length:6},(_,i)=>!r.restricted&&valid(u.titles?.[i])?u.titles[i]:null)
  const used=new Set([...titles,u.rarePost].filter(Boolean).map(t=>t.title))
  const take=()=>{while(list.length){const t=list.shift();if(!used.has(t.title)){used.add(t.title);return t}}return null}
  for(let i=0;i<6;i++)titles[i]??=take()
  const rarePost=!r.restricted&&valid(u.rarePost)?u.rarePost:u.unique>0&&u.unique<=400?take():null
  const msg=JSON.stringify([owner,id,[titles,rarePost]])
  const seal=base64(new Uint8Array(await crypto.subtle.sign('HMAC',key,enc64.encode(msg))))
  return {id,titles,rarePost,seal,phrases:list.slice(0,14),titleCount63:r.received63||0,after63:titles.includes(null)?300000:0}
 }))
 return {rows}
}
async function rank64(all,owner,mode,epoch){
 const k=mode+'|'+epoch
 let hit=boards64.get(k)
 if(!hit||hit.until<=Date.now()){
  const rows=await all('SELECT owner,score,played FROM xboard WHERE mode=? AND epoch=? ORDER BY score DESC,stamp,owner LIMIT 100',mode,epoch)
  if(boards64.size>=32)boards64.delete(boards64.keys().next().value)
  boards64.set(k,hit={rows,until:Date.now()+15000})
 }
 return hit.rows.map(r=>({player:r.owner.slice(0,10),mine:Number(owner===r.owner),score:r.score,played:r.played}))
}
async function usage64(req,env){
 const headers={'Cache-Control':'no-store','Content-Type':'text/html;charset=utf-8','X-Frame-Options':'DENY','Content-Security-Policy':"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'"}
 if(req.method==='GET')return new Response(`<!doctype html><html lang=ja><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Xガチャ 運用状況</title>
 <style>body{max-width:34rem;background:#111827;color:white;margin:8vh auto;padding:20px;font:16px system-ui}input,button{font:inherit;padding:12px;border-radius:8px;border:0;max-width:65%}button{background:#5eead4}progress{width:100%;accent-color:#2dd4bf}small{color:#b8c5da}p{line-height:1.6}</style>
 <small>Xガチャ　管理者専用</small><h1>無料枠の使用状況</h1><p>アカウント全体の本日分。日本時間9時更新。集計には遅れがあります。</p>
 <form><input type=password autocomplete=off placeholder="管理者キー" required> <button>確認</button></form><section></section>
 <script>document.querySelector('form').onsubmit=async e=>{
 e.preventDefault();const input=document.querySelector('input'),out=document.querySelector('section');out.textContent='確認中…'
 try{const req=fetch('/usage64',{method:'POST',headers:{authorization:'Bearer '+input.value}});input.value=''
 const r=await (await req).json();out.textContent=r.error||''
 for(const [label,v,max] of [['リクエスト',r.requests,100000],['読込行',r.rowsRead,5000000],['書込行',r.rowsWritten,100000],['ゲームDB容量（MB）',r.size,500]]){
 if(!Number.isFinite(v))continue
 const p=document.createElement('p'),bar=document.createElement('progress');p.textContent=label+'　'+v.toLocaleString()+' / '+max.toLocaleString()+'　'+(v*100/max).toFixed(1)+'%';bar.max=max;bar.value=v;if(v>=max*.8)bar.style.accentColor='#fb923c';out.append(p,bar)
 }}catch{out.textContent='通信失敗'}}</script></html>`,{headers})
 if(req.method!=='POST'||!env.X_ADMIN||req.headers.get('authorization')!=='Bearer '+env.X_ADMIN)return reply({error:'認証が必要です'},403)
 const result={}
 try{const meta=await env.DB.prepare('SELECT 1').run();if(meta.meta.size_after)result.size=+(meta.meta.size_after/1e6).toFixed(2)}catch{}
 if(!env.X_ANALYTICS_TOKEN||!/^[a-f0-9]{32}$/.test(env.X_ACCOUNT_ID||''))return reply({...result,error:'利用集計の読み取り設定がありません'})
 const to=new Date().toISOString(),from=to.slice(0,10)+'T00:00:00Z'
 const query='{viewer{accounts(filter:{accountTag:"'+env.X_ACCOUNT_ID+'"}){workersInvocationsAdaptive(limit:1,filter:{datetime_geq:"'+from+'",datetime_lt:"'+to+'"}){sum{requests}} d1AnalyticsAdaptiveGroups(limit:1,filter:{date:"'+to.slice(0,10)+'"}){sum{rowsRead rowsWritten}}}}}'
 try{
  const res=await fetch('https://api.cloudflare.com/client/v4/graphql',{method:'POST',headers:{Authorization:'Bearer '+env.X_ANALYTICS_TOKEN,'Content-Type':'application/json'},body:JSON.stringify({query})})
  const obj=await res.json(),acc=obj.data?.viewer?.accounts?.[0]
  if(obj.errors?.length||!acc)throw Error()
  return reply({...result,requests:acc.workersInvocationsAdaptive[0]?.sum.requests??0,rowsRead:acc.d1AnalyticsAdaptiveGroups[0]?.sum.rowsRead??0,rowsWritten:acc.d1AnalyticsAdaptiveGroups[0]?.sum.rowsWritten??0})
 }catch{return reply({...result,error:'集計を取得できませんでした'})}
}
