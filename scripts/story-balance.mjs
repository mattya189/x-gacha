import fs from 'node:fs';
import assert from 'node:assert/strict';
const {storyTeam,createBattle,advance,statMix,checkCast}=Function(fs.readFileSync('engine.js','utf8')+';return {storyTeam,createBattle,advance,statMix,checkCast}')();
const source=JSON.parse(fs.readFileSync(process.argv[2]||'story.json'));
const cast=checkCast(source.flat());
// Benchmark quartets at the same level, with permanent front/rear positions and AI.
// Use a separate reference roster so the benchmark remains reproducible after sorting.
const refs=Array.from({length:2000},(_,i)=>['ref'+i,String(statMix(i+12)%1e9),0]);
const candidates=Array.from({length:60},(_,i)=>storyTeam(refs,i+1,true)).flat();
const plans=[['攻撃','攻撃','狙撃','速攻'],['タンク','防御','回復','回復'],['妨害','反撃','妨害','支援'],['タンク','攻撃','回復','支援'],['反撃','タンク','継続','妨害'],['速攻','攻撃','支援','狙撃']];
const teams=plans.map((roles,j)=>roles.map((role,i)=>{
 const count=v=>v.skills.concat(v.pass).filter(a=>a.tags.includes(role)).length;
 const v=candidates.slice(j*40+i*10,j*40+i*10+10).sort((a,b)=>count(b)-count(a))[0];
 return {...v,strategy:[1,2,5,0,6,4][j],ultimate:j}
}));
function grade(n,neutral=true){
 const enemies=storyTeam(cast,n,neutral);let points=0,wins=0;
 for(let r=0;r<6;r++)for(let j=0;j<teams.length;j++){
  const factor=[.84,.95,1,1.05,1.14,1.25][r];
  const player=teams[j].map(v=>({...v,hp:Math.round(v.hp*factor),atk:Math.round(v.atk*factor),int:Math.round(v.int*factor)}));
  const b=createBattle(player.concat(enemies),{seed:statMix(7119+r*17+j),mode:'story'});
  while(b.result===null)advance(b);
  assert(b.us.every(v=>Number.isFinite(v.life)));
  if(b.result===1)wins++;
  points+=b.us.reduce((s,u)=>s+(u.side?1:-1)*u.life/u.hp,0)
 }
 return {n,wins,points}
}
const compare=(a,b)=>a.wins-b.wins||a.points-b.points;
const scores=source.map((_,i)=>grade(i+1));
const ordered=[...scores].sort(compare);
console.log('Enemy wins in 36 neutral matches at percentiles', [0,49,124,249,374,449,499].map(i=>ordered[i].wins));
if(process.argv[2]){
 const sorted=ordered.map(({n})=>source[n-1]);
 fs.writeFileSync('story.json','[\n'+sorted.map(v=>JSON.stringify(v)).join(',\n')+'\n]\n')
}else{
 assert.deepEqual(scores,ordered);
 console.log('Ordering verified. Enemy wins by chapter after stage scaling, out of 1800:',Array.from({length:10},(_,i)=>Array.from({length:50},(_,j)=>grade(i*50+j+1,false).wins).reduce((x,y)=>x+y)))
}
