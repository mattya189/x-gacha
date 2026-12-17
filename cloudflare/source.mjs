// Install on the original Site only after verifying the exact destination.
// The destination is operator-configured, never taken from a client.
async function oldMigration63(req,env){
 const path=new URL(req.url).pathname,origin=env.TRANSFER_ORIGIN
 if(!/^https:\/\/x-gacha\.[a-z0-9-]+\.workers\.dev$/.test(origin))return new Response('Unavailable',{status:503})
 if(path==='/migration/send'&&req.method==='GET'){
  const html=`<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Xガチャ 引き継ぎ</title>
  <body style="background:#070928;color:white;font:16px/1.8 system-ui;padding:24px"><h2>旧サイトのセーブを送る</h2>
  <p>送信先は ${origin} です。手持ちと本人確認情報を送ります。元のセーブは残ります。</p><button style="font-size:18px;padding:12px">新サイトに引き継ぐ</button><p id="msg"></p>
  <script>document.querySelector('button').onclick=()=>{
   const raw=localStorage.getItem('tgb.m189.v1')
   const msg=document.querySelector('#msg')
   if(!raw||!opener){msg.textContent='旧サイトで遊んだブラウザから、新サイトの引き継ぎを開いてね。';return}
   opener.postMessage({type:'xg-save-63',raw},'${origin}')
   msg.textContent='新サイトに戻って内容を確認してね。'
  }</script></body></html>`
  return new Response(html,{headers:{'content-type':'text/html;charset=utf-8','cache-control':'no-store','content-security-policy':"frame-ancestors 'none'"}})
 }
 if(path!=='/migration/read'||req.method!=='POST'||!['seed','final'].includes(env.COPY_PHASE))return new Response(null,{status:404})
 const {nonce,table,after,phase}=await req.json()
 if(phase!==env.COPY_PHASE||typeof nonce!=='string'||!/^[a-f0-9-]{72}$/.test(nonce)||!Number.isSafeInteger(after)||after<0||typeof table!=='string'||!cfTables.includes(table))return new Response(null,{status:400})
 const check=await fetch(origin+'/migration/verify',{method:'POST',redirect:'manual',headers:{'content-type':'application/json'},body:JSON.stringify({nonce,table,after,phase})})
 if(check.status!==200||await check.text()!=='ok')return new Response(null,{status:403})
 const rows=(await env.DB.prepare('SELECT rowid AS rid63,* FROM '+table+' WHERE rowid>? ORDER BY rowid LIMIT 21').bind(after).all()).results
 return Response.json({rows:rows.slice(0,20),last:rows.length<=20},{headers:{'cache-control':'no-store'}})
}
export default {async fetch(req,env,ctx){
 if(new URL(req.url).pathname.startsWith('/migration/'))return oldMigration63(req,env)
 if(env.COPY_PHASE==='moved'&&/^https:\/\/x-gacha\.[a-z0-9-]+\.workers\.dev$/.test(env.TRANSFER_ORIGIN)){
  if(req.method==='GET'&&new URL(req.url).pathname==='/')return new Response(null,{status:302,headers:{'Location':env.TRANSFER_ORIGIN+'/','Cache-Control':'no-store'}})
  return Response.json({error:'移行が完了しました。ページを再読み込みしてね。'},{status:409})
 }
 if(env.COPY_PHASE==='final'&&new URL(req.url).pathname==='/')return new Response('<!DOCTYPE html><html lang="ja"><meta charset="UTF-8"><meta name="viewport" content="width=device-width"><meta http-equiv="refresh" content="20"><title>Xガチャ｜移行中</title><body style="background:#070928;color:white;font:16px/1.8 system-ui;padding:28px"><h1>Xガチャ</h1><p>セーブデータの最終照合中です。完了すると新サイトに切り替わります。</p><p>このブラウザのデータは消さないでね。</p></body></html>',{headers:{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store'}})
 if(env.COPY_PHASE==='final'&&req.method==='POST')return Response.json({error:'セーブ移行の最終確認中です。時間をおいて再試行してください。'},{status:503})
 return oldGame63.fetch(req,env,ctx)
}}
