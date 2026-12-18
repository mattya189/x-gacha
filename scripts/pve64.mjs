import assert from 'node:assert/strict'
import fs from 'node:fs'
const read=p=>fs.readFileSync(p,'utf8')
const pool=JSON.parse(read('accounts.json')),cast=JSON.parse(read('story.json')).flat()
const el={querySelector(){return el},addEventListener(){},open:true,showModal(){},close(){}}
const doc={querySelector:()=>el,addEventListener(){}}
const g=Function('pool','storyCast','document','localStorage','setTimeout',read('engine.js')+'\n'+read('ui.js')+'\n'+read('online.mjs')+
 '\nreturn {checkCast,card,makeBoss,storyTeam,createBattle,advance,floorMatch,storyMenu,ability,senseBoss,bossTurn,inspect(b){screen="fight";battle=b;info(b.us[4])}}')(pool,cast,doc,{getItem(){},setItem(){}},()=>{})
g.checkCast(cast)
const own=pool.slice(0,4).map(x=>g.card(x,Date.UTC(2026,11,16)))
const run=(cards,opt)=>{
 const b=g.createBattle(cards,opt)
 while(b.result===null)g.advance(b)
 assert(b.us.every(u=>Number.isFinite(u.life)))
 return [b.result,b.step,b.us.map(v=>v.life)]
}
g.storyMenu(1)
assert.match(el.innerHTML,/先陣/)
assert(el.innerHTML.indexOf('metrics')<el.innerHTML.indexOf('<h3>特技'))
assert.equal(el.innerHTML.match(/<summary>[123]　/g).length,24)
for(let n=1;n<=500;n++){
 const foes=g.storyTeam(cast,n)
 assert.deepEqual(foes.map(v=>v.handle),cast.slice(n*4-4,n*4).map(x=>x[0]))
 run(own.concat(foes),{seed:n,mode:'story',stage:n})
}
const team=own.map(v=>({...v,moveset:v.skills.flatMap((a,i)=>[[a.id,a.name],[v.pass[i].id,v.pass[i].name]])}))
for(let n=1;n<=40;n++){
 const entry={id:7,n,team},roster=pool.slice(4,8)
 assert.equal(g.floorMatch(roster,entry).opt.rule,undefined)
 const modern=roster.map(v=>({...v,tower64:true,towerEnemy:true}))
 const {cards,opt}=g.floorMatch(modern,entry)
 assert.equal(opt.rule!==undefined,n%5===0)
 const replay=g.floorMatch(JSON.parse(JSON.stringify(modern)),entry)
 assert.deepEqual(run(cards,opt),run(replay.cards,replay.opt))
}
const b=g.createBattle([...own,g.makeBoss(pool[0],0)],{seed:82,boss:true}),v=b.us[4]
v.stacks=v.boss.threshold-1
g.bossTurn(b,v,b.us[0],()=>{})
assert.equal(v.stacks,v.boss.threshold)
v.gauge=800
g.senseBoss(b,b.us[0],{a:g.ability(8)},()=>{})
assert.equal(v.stacks,0);assert.equal(v.gauge,500)
g.inspect(b)
assert.match(el.innerHTML,/敵の詳細/)
assert(!el.innerHTML.includes('<details open>'))
assert.equal(el.innerHTML.match(/<summary>[123]　/g).length,6)
console.log('500 stages, tower replays, interrupt and enemy panels passed')
