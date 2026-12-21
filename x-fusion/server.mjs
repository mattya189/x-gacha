import http from 'node:http'
import { readFile, mkdir, link, writeFile, unlink } from 'node:fs/promises'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'
import { fusionEngine,xClient } from './engine.mjs'

const engine=fusionEngine()
const file=await readFile(new URL('./X-Fusion.html',import.meta.url))
const token=process.env.X_BEARER_TOKEN
const api=token?xClient(token):null
const addr='127.0.0.1:8787'
const folder=join(homedir(),'.x-fusion','live-v1')
if (api) await mkdir(folder,{recursive:true,mode:0o700})
const db={
  async get(key) {
    try {return engine.xid(await readFile(join(folder,key),'utf8'))}
    catch(err){ if(err.code!=='ENOENT') throw err }
  },
  async claim(key,id) {
    // Publish a fully written record with create-if-absent semantics.
    const temp=join(folder,'.'+randomUUID())
    await writeFile(temp,engine.xid(id),{mode:0o600,flag:'wx'})
    try {await link(temp,join(folder,key))}
    catch(err){if(err.code!=='EEXIST') throw err}
    finally {await unlink(temp)}
    return this.get(key)
  }
}
let busy=false
http.createServer(async(req,res)=>{
  const reply=(status,data,type='application/json; charset=utf-8')=>{
    res.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; img-src https://pbs.twimg.com; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"})
    res.end(Buffer.isBuffer(data)?data:JSON.stringify(data))
  }
  if(req.headers.host!==addr) return reply(403,{})
  if(req.method==='GET' && req.url==='/') return reply(200,file,'text/html; charset=utf-8')
  if(req.method==='GET' && req.url==='/status') return reply(200,{live:!!api})
  if(req.method!=='POST'||req.url!=='/fusion') return reply(404,{})
  if(req.headers.origin!=='http://'+addr || req.headers['content-type']!=='application/json') return reply(403,{})
  if(!api)return reply(503,{error:'X API未設定。データ配合を利用してね。'})
  if(busy)return reply(409,{error:'別の配合を処理中だよ。'})
  busy=true
  try{
    let body=''
    for await(const p of req){body+=p;if(body.length>2048)return reply(413,{error:'入力が長すぎるよ。'})}
    const {first,second,mode}=JSON.parse(body)
    if(typeof first!=='string'||typeof second!=='string'||!Number.isInteger(mode)||!engine.modes[mode]) return reply(400,{error:'入力を確認してね。'})
    return reply(200,await engine.online({first,second,mode},api,db))
  }catch(err){
    const safe=err.name==='Error' && !err.code && /[ぁ-ん]/.test(err.message)
    return reply(502,{error:safe?err.message:'通信か記録に失敗したよ。時間をおいて再試行してね。'})
  }finally{busy=false}
}).listen(8787,'127.0.0.1',()=>console.log('http://'+addr+'  '+(api?'X検索を利用可能':'データ配合のみ')))
