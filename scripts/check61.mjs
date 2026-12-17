import fs from 'node:fs'
import assert from 'node:assert/strict'
const src=fs.readFileSync('engine.js','utf8')
const {ability,rarePower,states61,marks61,card,createBattle,advance,applyState,setupBattle,execute,dealTitles,backgroundTitles}=Function(src+';'+fs.readFileSync('server.mjs','utf8').replace('export default','const worker61=')+';return {ability,rarePower,states61,marks61,card,createBattle,advance,applyState,setupBattle,execute,dealTitles,backgroundTitles}')()
let all=[],eff=new Map(),tags=new Set()
for(let p of [false,true])for(let i=1;i<=1500;i++){
 const a=ability(i,p);all.push(a.name);assert(a.desc&&!/undefined|NaN/.test(a.desc));if(a.rune)tags.add(a.rune.j)
 let key=Number(p)+a.desc.replace(/[0-9０-９]+/g,'#')
 if(eff.has(key))console.log('same',eff.get(key),a.id)
 eff.set(key,a.id)
}
for(let i=1;i<=400;i++){const a=rarePower({unique:i,name:'test'});all.push(a.standard);assert(a.desc&&!/undefined|NaN/.test(a.desc))}
console.log('names',new Set(all).size,'ordinary',eff.size,'states',tags.size,'stacks',marks61.length)
assert.equal(new Set(all).size,3400)
assert.equal(eff.size,3000);assert.equal(tags.size,40)
const raw=JSON.parse(fs.readFileSync('accounts.json'))[0]
const unit=(i)=>card({...raw,drawIds:[[1,5,22],[1,2,6]],handle:'test'+i},1790000000000)
const team=Array.from({length:8},(_,i)=>unit(i))
let b=createBattle(team,{seed:88}),u=b.us[0],v=b.us[4]
u.atk=100;u.crit=0;v.hp=v.life=2000;v.shield=30
execute(b.us,{i:0,a:u.skills[0],target:4,slot:0},()=>{})
assert(v.life<1800&&!v.shield)
for(const i of [0,1,2]){
 u.mp=8;execute(b.us,{i:0,a:u.skills[2],target:4,slot:2},()=>{})
}
assert.equal(u.heat,0)
for(let j=0;j<40;j++){
 const test=createBattle(team,{seed:j+6})
 const x=test.us[4];x.res=0;applyState(test.us[0],x,j,()=>{});assert(x.fx[j])
 while(test.result===null)advance(test)
 assert(test.us.every(v=>v.life>=0&&v.life<=v.hp))
}
let recent=0
for(let i=0;i<5000;i++){
 const d=dealTitles({},[2,14,60,200,500,1300,3000].map((x,j)=>({id:String(j),title:'test'+j,date:Date.now()-x*86400000})))
 if(+d.titles[0].id<2)recent++
}
console.log('older than 30 days',1-recent/5000)
assert(recent>1400&&recent<2100)
let hits=0
global.fetch=async()=>{let i=hits++;return Response.json({results:Array.from({length:20},(_,j)=>({author:{screen_name:'test',id:'998'},id:String(100000000+20*i+j),text:'星空に願う'+i+j,created_timestamp:Math.floor(Date.now()/1000)-i*86400*365})),cursor:i<4?{bottom:'next'+i}:null})}
const res=await backgroundTitles('test','998');assert(hits===5&&res.titles.length===6);assert(res.titles.concat(res.phrases).some(x=>x.date<Date.now()-300*86400000));console.log('5 pages incl replies OK')
