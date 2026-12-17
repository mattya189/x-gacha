import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=f=>fs.readFileSync(f,'utf8');
const {card,cycles,unit,mix,alive,choose,execute,advance,createBattle,ability,valid}=Function(read("engine.js")+';return {card,cycles,unit,mix,alive,choose,execute,advance,createBattle,ability,valid}')();
const pool=JSON.parse(read('accounts.json')).map(x=>card(x,Date.UTC(2026,11,15)));
assert.deepEqual(cycles([3,1501,0]),[3,1,1500]);assert.deepEqual(cycles([-1,1500,1501]),[1499,1500,1]);
function check(us){for(const u of us)assert.ok(u.life>=0&&u.life<=u.hp&&u.mp>=0&&u.mp<=8&&u.shield>=0&&u.shield<=u.hp&&u.gauge>=0&&u.gauge<=1000&&u.cd.every(x=>x>=0),JSON.stringify(u))}
for(const p of [true,false]){
 const all=Array.from({length:1500},(_,i)=>ability(i+1,p));
 for(const k of ['name','desc'])assert.equal(new Set(all.map(a=>a[k])).size,1500,k);
}
for(let i=1;i<=1500;i++){
 const us=pool.slice(0,8).map(unit),u=us[0],a=ability(i);
 u.moves=1;u.pass=[ability(i,true)];u.skills[0]=a;
 if(a.to==='dead')us[1].life=0;
 execute(us,{i:0,a,target:valid(us,u,a)[0].i,slot:0},()=>{});
 check(us)
}
const us=pool.slice(0,8).map(unit),u=us[0];
assert.deepEqual(valid(us,u,ability(1)).map(v=>v.i),[4,5]);
assert.deepEqual(valid(us,u,ability(502)).map(v=>v.i),[6,7]);
us[4].life=us[5].life=0;
assert.deepEqual(valid(us,u,ability(1)).map(v=>v.i),[6,7]);
u.priorities=[0,0,0];assert.ok(choose(us,u).a.k<0);
u.priorities=[3,3,3];u.cd.fill(2);assert.ok(choose(us,u).a.k<0);
let t=0,cap=0;
for(let j=0;j<500;j++){
 const team=mix(pool).slice(0,8).map((c,k)=>({...c,skills:cycles([3*j+k,3*j+k+1,3*j+k+2]).map(i=>ability(i)),pass:cycles([3*j+k,3*j+k+1,3*j+k+2]).map(i=>ability(i,true))}));
 const b=createBattle(team);
 while(b.result===null&&b.step<161){advance(b);check(b.us)}
 assert.ok([0,1,2].includes(b.result));t+=b.step;cap+=b.step===160;
}
console.log('3,000 unique abilities, 500 auto matches. Mean actions',t/500,'time limits',cap);
const feed=Function(read('server.mjs').split('export default')[0]+';return publicRows')();
assert.equal(feed([{screenName:'CaseTest'},{screenName:'casetest'},{screenName:'hidden',protected:true},{screenName:'nsfw',possiblySensitive:true}]).length,1)
