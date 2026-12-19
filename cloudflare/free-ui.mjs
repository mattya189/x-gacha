import vm from 'node:vm'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const html=JSON.parse(fs.readFileSync('worker/free.mjs','utf8').split('const PAGE=')[1].split(';\nconst ART=')[0])
const code=html.split('<script>')[1].split('</script>')[0]
const map=new Map(),noop=()=>{},element={style:{},classList:{add:noop,remove:noop,toggle:noop},addEventListener:noop,querySelector:()=>null,querySelectorAll:()=>[],close:noop}
let batches=0
function load(){
 const sandbox={cancelAnimationFrame:noop,requestAnimationFrame:noop,location:{origin:'https://test'},addEventListener:noop,console,crypto,AbortSignal,TextEncoder,URL,URLSearchParams,performance,setInterval:noop,clearInterval:noop,setTimeout:noop,clearTimeout:noop,queueMicrotask,document:{querySelector:()=>element,querySelectorAll:()=>[],getElementById:()=>element,addEventListener:noop,body:element},localStorage:{getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)},fetch:async(url,opts)=>{
 const {a,ids,certs}=JSON.parse(opts.body)
 assert.equal(a,'titles64')
 assert.equal(ids.length,Object.keys(certs).length)
 batches++
 return Response.json({rows:ids.map(id=>({id,seal:'signature',titles:Array.from({length:6},(_,i)=>({id:String(8888888888+i),title:'月の庭'+i}))}))})
 }}
 sandbox.window=sandbox
 const context=vm.createContext(sandbox)
 vm.runInContext(code,context)
 return s=>vm.runInContext(s,context)
}
const run=load()
run(`for(let i=1;i<=10;i++){
 const raw={handle:'fixture'+i,day:Date.now(),name:'user',cid:String(i).padStart(32,'0'),xid:String(8888888888+i),live:true,posts:120,f:100,b:100,m:10,joined:'2019-01-01',titles:[],phrases:[],pendingTitles:true,drawIds:[[1,2,3],[4,5,6]],cert64:['signed','mac']}
 const v=snapshot(raw,++data.draws,raw.day);data.box[v.uid]=v
}save();queueNames()`)
await new Promise(r=>setTimeout(r,100))
assert.equal(batches,4)
const reload=load()
assert.equal(reload('owned().filter(u=>u.cert64&&u.seal64&&!u.pendingTitles).length'),10)
console.log('PASS 10 saved, 4 requests, 10 restored')
