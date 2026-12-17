// Keep the new database closed until the operator verifies a final copy.
const source63='https://x-gacha.mattya189.chatgpt.site'
const plain63=(s,status=200)=>new Response(s,{status,headers:{'content-type':'text/plain;charset=utf-8','cache-control':'no-store'}})
export default {
 async fetch(req,env,ctx){
  const path=new URL(req.url).pathname,db=env.DB
  const stage=await db.prepare('SELECT phase FROM cf_move WHERE id=1').first()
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
