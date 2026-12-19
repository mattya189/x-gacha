import fs from 'node:fs'
const read=p=>fs.readFileSync('cloudflare/'+p,'utf8')
let src=read('release.js')
const start=src.indexOf('const PAGE='),end=src.indexOf(';\nconst ART=',start)
if(start<0||end<0)throw Error('release bundle missing')
let page=JSON.parse(src.slice(start+11,end))
const assets=patch(src.slice(end),"const stage=await db.prepare(","if(path==='/usage64')return usage64(req,env);const stage=await db.prepare(")
src=src.slice(0,start)
function patch(s,a,b){
 if(s.split(a).length!==2)throw Error('unexpected match count '+a.slice(0,90))
 return s.replace(a,()=>b)
}
const change=(a,b)=>src=patch(src,a,b), ui=(a,b)=>page=patch(page,a,b)
const cut=(a,b,r)=>{const i=src.indexOf(a),j=src.indexOf(b,i);if(i<0||j<i)throw Error(a);src=src.slice(0,i)+r+src.slice(j)}
ui('async function apiX(a,props={},ms=28000){',read('free-client.js')+'\nasync function apiX(a,props={},ms=28000){\n props={...props};attach64(a,props);')
ui("result=await apiX('names',{id:card.cid},12500)","result=await (card.cert64?batchNames64(card):apiX('names',{id:card.cid},12500))")
ui('delete next.pendingTitles;', 'if(result?.seal)next.seal64=result.seal;delete next.pendingTitles;')
ui('if(naming.size>=3||loading)break;', 'if(naming.size>=3||loading||naming.size&&u.cert64&&!group64.length)break;')
ui("return '/api/face?id='","if(p)return 'https://pbs.twimg.com'+p[1];\n return '/api/face?id='")
ui('function faceError(im){',"function faceError(im){\n if(im.src.startsWith('https://pbs.twimg.com/')&&!im.dataset.fallback){im.dataset.fallback='1';im.src='/api/face?p='+encodeURIComponent(new URL(im.src).pathname);return}")
ui('function warmX(){','let lastWarm64=0;function warmX(){if(Date.now()-lastWarm64<60000)return;lastWarm64=Date.now();')
change('async function xService(req,env,ctx){',read('free-server.js')+'\nasync function xService(req,env,ctx){')
change('requireX(body.length<32000)','requireX(body.length<64000)')
change("const readReceipt=async op=>JSON.parse(", "if(a==='titles64')return titles64(db,owner,p,blocked);\n const readReceipt=async op=>decode64(")
change("const cond=' WHERE EXISTS (SELECT 1 FROM xwallet WHERE owner=? AND lastop=?)',drawLock=xID();",`const packed=ranked&&p.pack64===true&&!fate&&n===10
  if(packed){
   const key=await key64(db)
   await Promise.all(items.map(async u=>{u.cert64=await certify64(key,owner,u)}))
  }
  const cond=' WHERE EXISTS (SELECT 1 FROM xwallet WHERE owner=? AND lastop=?)',drawLock=xID();`)
change('now,JSON.stringify(result),owner,drawLock)];','now,packed?await encode64(result):JSON.stringify(result),owner,drawLock)];')
change('if(ranked)for(const u of items){','if(ranked&&!packed)for(const u of items){')
change('if(ctx?.waitUntil)ctx.waitUntil(titleDrain63(db,blocked,settled.items','if(!packed&&ctx?.waitUntil)ctx.waitUntil(titleDrain63(db,blocked,settled.items')
change('const v=await one(\'SELECT * FROM xcard WHERE owner=? AND cid=? AND deleted=0\',owner,cid);',`let v=await one('SELECT * FROM xcard WHERE owner=? AND cid=?',owner,cid)
  if(!v&&p.certs?.[cid]){
   const raw=await unpack64(db,owner,cid,p.certs[cid])
   const handle=raw.handle.toLowerCase()
   requireX(!blocked.has(handle),'非表示のカードです',403)
   redactX({items:[raw]},blocked)
   const wk=xWeek(raw.day),stats=JSON.stringify(raw)
   if(['discard','enhance','reroll','inherit','trade','names'].includes(a)){
    await run('INSERT OR IGNORE INTO xcard(cid,owner,wk,handle,stats) VALUES(?,?,?,?,?)',cid,owner,wk,handle,stats)
    v=await one('SELECT * FROM xcard WHERE owner=? AND cid=?',owner,cid)
   }else v={cid,owner,wk,handle,stats,lvl:0,deleted:0,moves:'[]',rolls:0}
  }
  requireX(v&&v.deleted===0,'所持を確認できません',403);`)
cut('const board=(mode,epoch)=>all(', ' const readBoard=', 'const board=(mode,epoch)=>rank64(all,owner,mode,epoch);\n')
change('until:now+75000','until:now+300000')
src=src.replaceAll('exp:Date.now()+60000','exp:Date.now()+86400000')
change('async function lookup(h,postId,budget=0){',`async function lookup(h,postId,budget=0){
 if(failures64.get(h)>Date.now())return unavailable
 const v=await lookup64(h,postId,budget)
 if(!v||v.off||v.retryLater){
  if(failures64.size>=800)failures64.delete(failures64.keys().next().value)
  failures64.set(h,Date.now()+300000)
 }
 return v
}
async function lookup64(h,postId,budget=0){`)
change('if(ctx?.waitUntil)ctx.waitUntil(run("DELETE FROM xreceipt','if(ctx?.waitUntil&&(!packed||parseInt(drawLock[0],16)<2))ctx.waitUntil(run("DELETE FROM xreceipt')
change("op LIKE 'day%' OR op LIKE 'stop:%') LIMIT 30","substr(op,1,3)='day' OR substr(op,1,5)='stop:') LIMIT 12")
ui('(!u.titleSync63||u.nextTitle63)).slice(0,20)','(!u.titleSync63||u.nextTitle63&&u.nextTitle63<=Date.now())).slice(0,20)')
ui('if(missingNames62(next)&&(retry||!u.repair62))','if(!u.cert64&&missingNames62(next)&&(retry||!u.repair62))')


change("if(a==='titles64')return titles64(db,owner,p,blocked);",`if(a==='faces64'){
   requireX(Array.isArray(p.handles)&&p.handles.length<=6&&p.handles.every(xHandle))
   const faces=await Promise.all(p.handles.map(async handle=>{
    const h=handle.toLowerCase()
    if(blocked.has(h))return ''
    const path=await currentPhoto(h).catch(()=>'')
    return facePattern.test(path)?path:''
   }))
   return {faces}
  }
  if(a==='titles64')return titles64(db,owner,p,blocked);`)
ui("function faceURL(u){","function faceURL(u,canvas=false){")
ui("if(p)return 'https://pbs.twimg.com'+p[1]", "if(p&&!canvas)return 'https://pbs.twimg.com'+p[1]")
ui("const src=faceURL(u);if(!src)return resolve(null);","const src=faceURL(u,true);if(!src)return resolve(null);")
ui(`'<img alt="" referrerpolicy="no-referrer" src="'+esc(src)+'" onerror="faceError(this)">'`,`'<img alt="" referrerpolicy="no-referrer" '+(src.startsWith('/api/face?id=')&&typeof IntersectionObserver!=='undefined'&&typeof MutationObserver!=='undefined'?'data-face64="'+esc(u.handle.toLowerCase())+'" style="min-width:1px;min-height:1px"':'src="'+esc(src)+'"')+' onerror="faceError(this)">'`)
fs.mkdirSync('worker',{recursive:true})
fs.writeFileSync('worker/free.mjs',src+'const PAGE='+JSON.stringify(page)+assets)
