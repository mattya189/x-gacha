import {readFile} from 'node:fs/promises'
import {fusionEngine,xClient,parseData} from './engine.mjs'
const html=await readFile(new URL('./X-Fusion.html',import.meta.url),'utf8')
for(const fn of [fusionEngine,parseData])if(!html.includes(fn.toString()))throw Error('HTML and module differ')
async function test(E,parseData,xClient){
  let checks=0, pairs=0
  const ok=(v,msg='test failed')=>{if(!v)throw Error(msg);checks++}
  async function fails(fn) {
    let failed=false
    try{await fn()}catch{failed=true}
    ok(failed,'Expected rejection')
  }
  const row=id=>({id:String(id),username:'u'+String(id).slice(-13),protected:false})
  const rows=Array.from({length:18},(_,i)=>row(1726723313000000000n+BigInt(i)))
  const shuffled=[...rows].reverse().concat(rows[0])
  ok(E.pack(rows).version===E.pack(shuffled).version)
  for(let i=0;i<18;i++)for(let j=i+1;j<18;j++)for(let mode=0;mode<8;mode++){
    const a=rows[i].id,b=rows[j].id
    const x=E.recipe(a,b,mode),y=E.recipe(b,a,mode)
    ok(JSON.stringify(x)===JSON.stringify(y))
    const u=E.choose(x,rows)
    ok(u.id===E.choose(y,shuffled).id)
    ok(!x.parents.includes(u.id))
    ok(u.id===E.choose(x,rows.map(v=>({...v,username:'x'+v.username,public_metrics:{followers_count:9}}))).id)
    pairs++
  }
  ok(E.recipe('1','18446744073709551615').target==='9223372036854775808')
  ok(E.recipe('9','16',3).target==='12')
  ok(E.input('@123').handle==='123')
  ok(E.input('https://x.com/u11?s=02').handle==='u11')
  ok(E.find([row(1)],'@U1').id==='1')
  const r=E.recipe('11','13'),p={...row(12),protected:true}
  ok(E.choose(r,[p,row(12),row(11),row(13)])===null)
  ok(E.choose(r,[row(12),row(22)]).id==='12')
  ok(!E.account({...row(12),protected:undefined}))
  ok(!E.account({...row(12),withheld:{}}))
  ok(!E.account({...row(12),deleted:true}))
  ok(!E.account({...row(12),suspended:true}))
  ok(!E.account({...row(12),profile_image_url:'http://bad.example/'}).profile_image_url)
  await fails(()=>E.pack([row(1),row(2),row(3),{...row(4),username:'U1'}]))
  await fails(()=>E.recipe('123','123'))
  await fails(()=>E.input('18446744073709551616'))
  await fails(()=>E.xid(1111111111111111111))
  await fails(()=>E.input('user/../../abc'))
  await fails(()=>parseData('1,@u1\n2,@u2\n3,@u3',false,E))
  ok(parseData('1,@u1\n2,@u2\n3,@u3',true,E).rows.length===3)
  ok(parseData(JSON.stringify({data:[...rows,p]}),false,E).rows.length===18)
  await fails(()=>parseData('[{"id":1874000000000000000}]',true,E))
  const memory=new Map()
  const db={get:k=>memory.get(k),claim:(k,v)=>{if(!memory.has(k))memory.set(k,v);return memory.get(k)}}
  let calls=0
  const api={lookup:q=>row(q.id||q.handle.slice(1)),exact:()=>[],search:()=>{calls++;return calls===1?[p,row(11)]:[row(14),row(13),p]}}
  const args={first:'@u11',second:'13',mode:0}
  const f=await E.online(args,api,db)
  ok(f.user.id==='14'&&calls===2)
  ok((await E.online({...args,first:'13',second:'11'},api,db)).user.id==='14'&&calls===2)
  await fails(()=>E.online(args,{...api,lookup:q=>q.id==='14'?{...row(14),protected:true}:api.lookup(q)},db))
  ok(memory.get(r.key)==='14'&&calls===2)
  memory.clear()
  await fails(()=>E.online(args,{...api,search:()=>[]},db))
  ok(!memory.size)
  await fails(()=>E.online(args,{...api,exact:()=>{throw Error('timeout')}},db))
  ok(!memory.size)
  ok((await E.online(args,{...api,exact:()=>[row(12)]},db)).user.id==='12')
  memory.clear()
  const wins=await Promise.all([14,15].map(id=>E.online(args,{...api,search:()=>[row(id)]},db)))
  ok(wins[0].user.id===wins[1].user.id&&memory.size===1)
  const client=(status,json)=>xClient('mock',async url=>({status,ok:status===200,json:()=>json}))
  ok((await client(200,{data:[row(12)]}).exact('12'))[0].id==='12')
  ok((await client(200,{errors:[{type:'https://api.x.com/2/problems/resource-not-found'}]}).exact('12')).length===0)
  for(const status of [401,402,403,429,500])await fails(()=>client(status,{}).search('abc'))
  await fails(()=>client(200,{data:[{id:'1',username:'u1'}]}).search('abc'))
  await fails(()=>client(200,{errors:[{}],data:[row(1)]}).search('abc'))
  ok((await client(200,{meta:{result_count:0}}).search('abc')).length===0)
  return {pairs,checks}
}
console.log(await test(fusionEngine(),parseData,xClient))
