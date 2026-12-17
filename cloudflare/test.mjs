import assert from 'node:assert/strict'
import {localDB} from '../scripts/local-db.mjs'
import old from '../worker/source.mjs'
import dest from '../worker/cloudflare.mjs'
import {createHash} from 'node:crypto'
const src={DB:localDB(),TRANSFER_ORIGIN:'https://x-gacha.test.workers.dev',COPY_PHASE:'seed'},env={DB:localDB(),COPY_PHASE:'seed'}
const token='e'.repeat(48),owner=createHash('sha256').update(token).digest('hex').slice(0,24)
const oldURL='https://x-gacha.mattya189.chatgpt.site'
global.fetch=(url,init)=>{const r=new Request(url,init);if(new URL(url).origin===oldURL)return old.fetch(r,src);assert.equal(new URL(url).origin,src.TRANSFER_ORIGIN);return dest.fetch(r,env)}
const tick=async()=>{let task;await dest.scheduled({},env,{waitUntil:p=>task=p});await task}
const get=(path,opts)=>fetch(src.TRANSFER_ORIGIN+path,opts)
const check=async phase=>{
 for(let i=0;i<80;i++){
  await tick()
  if(env.DB.prepare('SELECT phase FROM cf_move').first().phase===phase)return
 }
 throw Error(phase)
}
assert.match(await (await get('/')).text(),/移行準備中/)
src.DB.prepare('INSERT INTO xwallet(owner,edge,coins) VALUES(?,0,55)').bind(owner).run()
for(let i=1;i<=42;i++)src.DB.prepare("INSERT INTO xcard(cid,owner,stats) VALUES(?,?,?)").bind(String(i),owner,JSON.stringify({sample:'テスト',i})).run()
await check('seeded')
assert.match(await (await get('/')).text(),/移行準備中/)
assert.equal((await fetch(oldURL+'/migration/read',{method:'POST',body:JSON.stringify({nonce:'a'.repeat(72),phase:'seed',after:0,table:'xwallet'})})).status,403)
src.DB.prepare('DELETE FROM xcard WHERE cid=?').bind('2').run()
src.DB.prepare('UPDATE xwallet SET coins=95').run()
src.COPY_PHASE=env.COPY_PHASE='final'
await check('checked')
assert.equal(env.DB.prepare('SELECT count(*) as n FROM xcard').first().n,41)
assert.equal(env.DB.prepare('SELECT coins FROM xwallet').first().coins,95)
assert.match(await (await get('/')).text(),/移行準備中/)
env.OPEN_GAME='yes';await tick()
for(const [ids,status] of [[['1','42'],200],[['2'],409]])assert.equal((await get('/migration/check',{method:'POST',body:JSON.stringify({token,ids})})).status,status)
for(const res of [await get('/'),await get('/',{headers:{cookie:'xg_ready=1'}}),await fetch(oldURL+'/migration/send')]){
 assert.equal(res.status,200)
 const html=await res.text()
 new Function(html.split('<script>')[1].split('</script>')[0])
}
console.log('Server copy, delta, gated activation, wrong nonce, card check, JS parse OK')
const transfer=(await (await get('/transfer')).text()).split('<script>')[1].split('</script>')[0]
const nodes={},doc={querySelector:k=>nodes[k]??={}},popup={}
let receive,redirect,confirmCount=0
const store=new Map([['tgb.m189.v1','original']])
const local={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}
const win={open:()=>popup,addEventListener:(name,fn)=>receive=fn}
new Function('window','location','document','localStorage','fetch','confirm',transfer)(win,{pathname:'/transfer',hash:'',replace:p=>redirect=p},doc,local,get,()=>{confirmCount++;return true})
nodes['#openOld'].onclick()
const raw=JSON.stringify({schema:42,box:{a:{cid:'1'},b:{cid:'42'}},playerToken:token,team:['a'],wins:17})
const msg={origin:oldURL,source:popup,data:{type:'xg-save-63',raw}}
await receive({...msg,origin:'https://invalid.example'})
assert.equal(confirmCount,0)
await receive(msg)
assert.equal(confirmCount,1)
assert.equal(store.get('tgb.m189.v1'),raw)
assert.equal([...store.values()].includes('original'),true)
assert.equal(redirect,'/')
console.log('Verified origin, saved data, overwrite backup and local redirect OK')
