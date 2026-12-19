function proof64(u){
 const c=u?.cert64
 if(!c)return null
 return u.seal64?[...c,[Array.from({length:6},(_,i)=>u.titles?.[i]||null),u.rarePost||null],u.seal64]:c
}
function attach64(a,p){
 if(a==='draw')p.pack64=true
 const ids=[p.id,p.other,p.material,...(Array.isArray(p.ids)?p.ids:[])].filter(x=>typeof x==='string'&&/^[a-f0-9]{32}$/.test(x))
 if(!ids.length||ids.length>4)return
 const certs={}
 for(const u of owned())if(u.cert64&&ids.includes(u.cid))certs[u.cid]=proof64(u)
 if(Object.keys(certs).length)p.certs=certs
}
let group64=[]
function batchNames64(u){
 return new Promise((resolve,reject)=>{
  group64.push({u,resolve,reject})
  if(group64.length!==1)return
  queueMicrotask(async()=>{
   const jobs=group64.splice(0,3)
   try{
    const result=await apiX('titles64',{ids:jobs.map(j=>j.u.cid)},17500)
    for(const j of jobs){
     const row=result.rows.find(v=>v.id===j.u.cid)
     j.resolve(row?.legacy?apiX('names',{id:j.u.cid},12500):row)
    }
   }catch(e){for(const j of jobs)j.reject(e)}
  })
 })
}
// Resolve only visible images missing a verified CDN path. Keep canvas downloads same-origin.
const pendingFaces64=new Set(),resolvedFaces64=new Map()
let busyFaces64=false
async function faces64(){
 if(busyFaces64)return
 busyFaces64=true
 try{
  while(pendingFaces64.size){
   const handles=[...pendingFaces64].slice(0,6)
   handles.forEach(h=>pendingFaces64.delete(h))
   let rows=[]
   try{rows=(await apiX('faces64',{handles},20000)).faces}catch{}
   for(const [i,h] of handles.entries()){
    const path=rows[i]
    if(resolvedFaces64.size>=1000)resolvedFaces64.delete(resolvedFaces64.keys().next().value)
    resolvedFaces64.set(h,{path,until:Date.now()+(path?3600000:300000)})
    for(const el of document.querySelectorAll('img[data-face64="'+h+'"]')){
     if(path)el.src='https://pbs.twimg.com'+path
     else el.remove()
    }
   }
  }
 }finally{busyFaces64=false}
}
if(typeof IntersectionObserver!=='undefined'&&typeof MutationObserver!=='undefined'){
 const visible=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries)if(isIntersecting){
   visible.unobserve(target)
   const h=target.dataset.face64,hit=resolvedFaces64.get(h)
   if(hit?.until>Date.now()){if(hit.path)target.src='https://pbs.twimg.com'+hit.path;else target.remove()}
   else pendingFaces64.add(h)
  }
  faces64()
 },{rootMargin:'100px'})
 new MutationObserver(records=>{
  for(const record of records)for(const el of record.addedNodes){
   if(el.matches?.('img[data-face64]'))visible.observe(el)
   for(const img of el.querySelectorAll?.('img[data-face64]')||[])visible.observe(img)
  }
 }).observe(document.body,{childList:true,subtree:true})
}
