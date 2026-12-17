// Visual timelines are consumers of battle events. Nothing here advances the simulation.
const CombatFX=(()=>{
const colors={sun:'#ffbd37',fire:'#ff572e',rose:'#ff417f',sky:'#4aceff',ice:'#94fff9',mint:'#36ffab',lime:'#b7ff53',void:'#ac69ff',pink:'#ff74ed',moon:'#b8bbff',gold:'#ffe966'};
// Each row combines a delivery path, impact drawing, particle motion, light and sound.
const catalog=[],groups={};
function group(key,label,names,score){
 const rows=score.trim().split(/\s+/);
 if(rows.length!==names.length)throw Error('Cue count '+key);
 groups[key]=rows.map((row,i)=>{
  const [path,shape,trail,hue,sound]=row.split('/');
  const cue={key,label,name:names[i],path,shape,trail,color:colors[hue],sound,id:catalog.length};
  catalog.push(cue);return cue
 })
}
group('skill','スキル',[...techniques,...tactics].map(r=>r[0]),`
dart/cross/sparks/sun/slash rain/flame/embers/fire/fire fan/wave/stars/sky/wind arch/heart/hearts/rose/heal link/lotus/plus/mint/heal
zip/lock/squares/void/jam rise/up/stars/gold/power ray/sight/shards/rose/shot halo/hive/hex/sky/guard pierce/lance/sparks/moon/shot
drop/shield/hex/ice/guard comet/star/stars/sun/star helix/plus/notes/mint/chime twin/cross/shards/sky/double storm/bomb/sparks/sun/blast
drain/eye/drops/rose/drain rise/wings/plus/gold/revive zip/break/squares/lime/glass rain/lotus/bubbles/ice/wash blade/claw/sparks/rose/slash
blade/crescent/shards/sun/slash hook/claw/stars/void/slash arch/moon/drops/moon/sleep drop/lance/sparks/sky/shot bolt/clock/squares/gold/zap
chain/lock/hex/rose/jam rise/lance/shards/lime/power comet/sight/stars/pink/shot halo/sight/hex/sun/guard link/shield/plus/sky/guard
fan/up/notes/ice/power helix/wave/notes/sky/chime link/clock/plus/mint/heal drop/wings/hex/mint/revive twin/heart/plus/pink/heal
fan/bomb/squares/rose/blast halo/moon/squares/void/jam drop/bars/shards/sun/metal beam/break/shards/gold/glass triple/claw/sparks/sky/triple
arch/flame/sparks/fire/fire helix/wave/drops/void/wind halo/moon/plus/mint/sleep link/hive/stars/gold/guard arch/shield/squares/sky/guard
fan/plus/hearts/mint/heal zip/lotus/notes/ice/wash dart/crescent/sparks/fire/slash beam/sight/squares/rose/shot twin/lance/hex/moon/double
rain/clock/drops/void/slow halo/up/sparks/sun/power rain/hive/bubbles/ice/wash rise/clock/notes/sky/chime hook/cross/squares/lime/shot
comet/crown/hearts/rose/star blade/break/squares/pink/glass rise/heart/bubbles/mint/heal helix/shield/notes/ice/guard storm/star/shards/gold/blast
`);
group('state','状態異常',statusList,`
rise/flame/embers/fire/fire drop/snow/shards/ice/glass bolt/bolt/sparks/gold/zap arch/bubble/bubbles/lime/venom blade/drop/drops/rose/slash halo/moon/notes/moon/sleep
helix/eye/hex/void/curse dart/break/sparks/sun/glass ray/seal/squares/pink/metal hook/sight/sparks/fire/jam chain/bars/hex/void/jam link/wave/notes/sky/chime
drain/drop/bubbles/lime/venom storm/bubble/drops/void/venom drop/bomb/embers/sun/blast dart/flame/sparks/rose/fire link/eye/drops/lime/drain helix/break/squares/moon/curse
chain/bolt/hex/gold/zap storm/eye/notes/pink/jam rise/eye/embers/void/curse hook/lock/shards/ice/slow rain/moon/hex/void/sleep chain/seal/sparks/sky/jam zip/eye/squares/moon/curse drop/clock/hex/rose/slow
twin/heart/shards/void/curse drain/heart/embers/fire/drain blade/shield/shards/sun/glass halo/break/squares/pink/metal zip/lock/notes/moon/sleep helix/drop/drops/ice/venom
drop/clock/embers/void/curse rise/flame/stars/gold/power fan/bubble/drops/lime/venom ray/bolt/sparks/sky/zap hook/seal/hex/rose/curse comet/crown/stars/gold/star ray/sight/shards/moon/shot triple/break/shards/fire/blast
`);
;[9,15,19,17,0,2,39,59,40,24,41,5,22,42,36,25,3,45,52,33,4,1,13,31,47,32].forEach((k,i)=>{groups.skill[61+i]={...groups.skill[k],name:cuts61[i][0]}})
group('burst','状態連携',burstList,`
storm/flame/shards/sun/blast beam/snow/sparks/sky/glass fan/bolt/shards/ice/zap rain/bubble/drops/lime/venom drain/heart/drops/rose/drain rise/star/plus/moon/revive
drain/seal/squares/pink/curse pierce/break/shards/gold/shot triple/sight/sparks/rose/triple hook/crescent/shards/sun/metal drain/lock/notes/void/drain twin/wave/stars/ice/double
`);
group('boss','ボス専用',motifs,`
comet/flame/embers/fire/fire storm/snow/hex/sky/glass storm/bolt/sparks/gold/zap helix/bubble/bubbles/lime/venom blade/moon/drops/rose/slash fan/moon/notes/pink/sleep
halo/eye/drops/void/curse triple/break/squares/sun/blast drop/seal/embers/rose/metal helix/seal/notes/sky/chime drain/claw/hex/void/drain twin/eye/stars/moon/double
drain/wave/shards/ice/wind chain/hive/hex/sky/guard rise/crown/sparks/sun/power zip/bars/squares/pink/jam fan/crown/embers/fire/metal beam/star/hex/ice/star
triple/crescent/drops/moon/triple link/eye/squares/void/jam rain/star/embers/sun/blast helix/heart/plus/mint/heal pierce/claw/shards/rose/slash storm/wave/notes/void/wind
halo/lock/drops/moon/guard rise/lotus/stars/ice/wash hook/up/shards/lime/wind twin/moon/sparks/void/double halo/wings/stars/gold/revive chain/seal/drops/pink/curse
`);
group('super','必殺技',supers,`
storm/bomb/embers/fire/blast rise/crown/stars/gold/star bolt/star/embers/sun/power helix/wings/hearts/mint/revive drop/hive/hex/ice/guard
chain/eye/squares/void/curse fan/seal/bubbles/pink/wind halo/clock/stars/sky/chime
`);
group('event','バトル',['通常攻撃','防御','会心','チェイン','パッシブ','撃破','復活','開戦','勝利','敗北','引き分け','形態変化','ボス能力'],`
dart/slash/sparks/sun/hit halo/shield/hex/sky/guard blade/star/shards/gold/metal chain/star/sparks/sky/zap halo/seal/stars/ice/chime
drop/break/squares/rose/fall rise/wings/hearts/mint/revive twin/cross/stars/gold/start rise/crown/notes/gold/win rain/break/drops/moon/loss
link/bars/squares/sky/draw halo/flame/shards/void/phase storm/eye/embers/rose/curse
`);
const {PI,sin,cos,abs}=Math,T=2*PI,clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>1-(1-x)**3;
const noise=i=>{const n=sin(i*213.23+490)*2731;return n-Math.floor(n)};
const polar=(a,r)=>[cos(a)*r,sin(a)*r];
const white='#fff';
function brushes(c){
 function line(color,w,...pts){
  c.strokeStyle=color;c.lineWidth=w;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()
 }
 function solid(color,...pts){
  c.fillStyle=color;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()
 }
 function ring(r,col,w=.05,x=0,y=0,a=0,b=T){
  c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(x,y,r,a,b);c.stroke()
 }
 function turn(x,y,a,scale,draw){
  c.save();c.translate(x,y);c.rotate(a);c.scale(scale,scale);draw();c.restore()
 }
 function repeat(n,f){for(let i=0;i<n;i++)f(i*T/n,i)}
 function wheel(n,r,angle=0,inner=r){
  return Array.from({length:n+1},(_,i)=>polar(angle+i*T/n,i%2?inner:r))
 }
 function light(x,y,r,col){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,'#ffffffe0');g.addColorStop(.17,col+'be');g.addColorStop(.46,col+'54');g.addColorStop(1,col+'00');
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
 }
 function star(x,y,r,col){turn(x,y,0,r,()=>solid(col,...wheel(8,1,0,.21)))}
 function heart(col){
  c.fillStyle=col;c.beginPath();c.moveTo(0,.92);c.bezierCurveTo(-2,-.44,-.55,-1.42,0,-.48);c.bezierCurveTo(.55,-1.42,2,-.44,0,.92);c.fill()
 }
 function plus(col){line(col,.53,[-.85,0],[.85,0]);line(col,.53,[0,-.85],[0,.85])}
 function emblem(shape,t,h){
  const q=ease(t);
  const ink=(...p)=>{line(h,.148,...p);line(white,.052,...p)};
  const spin=(n,angle,fn)=>repeat(n,(a,i)=>turn(0,0,a+angle,1,()=>fn(i)));
  const cut=(x,y,a,s)=>turn(x,y,a,s,()=>{solid(h,[-1.6,0],[.16,-.18],[1.4,0],[0,.18]);solid(white,[-1.42,0],[.15,-.08],[1.32,0],[0,.075])});
  switch(shape){
   case 'slash':cut(0,0,-.65,1);break;
   case 'cross':cut(0,0,-.79,1);if(t>.11)cut(0,0,.8,.84);break;
   case 'flame':for(let i=-2;i<=2;i++){
    let x=i*.31,y=.9-abs(i)*.18;
    turn(x,.42-q*.5,0,y,()=>{solid(h,[-.53,.5],[-.3,-.7],[0,-.28],[.18*sin(t*9+i),-1.58],[.52,.35],[0,.86]);solid(white,[-.24,.44],[.13,-.7],[.27,.36],[0,.6])})
   }break;
   case 'wave':for(let i=0;i<3;i++)ring(.16+((q+.24*i)%1)*1.08,i===1?white:h,.07);break;
   case 'heart':heart(h);turn(0,0,0,.68,()=>heart(white));break;
   case 'lotus':spin(8,t,i=>{c.beginPath();c.ellipse(.46,0,.48,.15,0,0,T);c.lineWidth=.06;c.strokeStyle=i%2?h:white;c.stroke()});break;
   case 'lock':ring(.37,white,.12,0,-.25,PI,T);c.fillStyle=h;c.fillRect(-.56,-.24,1.12,.91);line(white,.15,[0,0],[0,.38]);break;
   case 'up':for(let i=0;i<3;i++)ink([-.59,.56-i*.44],[0,.14-i*.44],[.59,.56-i*.44]);break;
   case 'sight':ring(.76,h,.09);ring(.42,white);spin(4,-q,()=>ink([.55,0],[1.15,0]));break;
   case 'hive':spin(6,t,()=>line(h,.064,...wheel(6,.39,PI/6).map(([x,y])=>[x+.68,y])));line(white,.08,...wheel(6,.39,PI/6+t));break;
   case 'lance':turn(0,0,-.3,1,()=>{cut(0,0,0,1.3);ink([.39,-.41],[1.05,0],[.39,.41])});break;
   case 'shield':{const rim=[[0,-.89],[.78,-.61],[.63,.31],[0,.93],[-.63,.31],[-.78,-.61],[0,-.89]];solid(h+'66',...rim);ink(...rim);ink([0,-.53],[0,.54]);break}
   case 'star':solid(h,...wheel(16,1.35,t,.34));solid(white,...wheel(10,.8,-PI/2,.39));break;
   case 'plus':ring(.96,h);turn(0,0,0,.88,()=>plus(h));turn(0,0,0,.64,()=>plus(white));break;
   case 'bomb':solid(h,...wheel(24,1.08,t,.62));solid(white,...wheel(18,.8,-t,.38));ring(1.21,h,.1);break;
   case 'eye':ink([-.99,0],[-.45,-.4],[0,-.5],[.45,-.4],[.99,0],[0,.54],[-.99,0]);ring(.3,h,.16);break;
   case 'wings':for(const d of [-1,1])for(let i=0;i<4;i++)solid(i%2?h:white,[0,.43],[d*(1.15-i*.15),-.89+i*.42],[d*.64,.05+i*.2]);ring(.34,white,.06,0,-.63);break;
   case 'break':spin(9,0,i=>solid(i%2?h:white,[q*.6,0],[1.25,.12],[.74,-.24]));break;
   case 'claw':for(let i=0;i<3;i++)if(t>=i*.1)cut((i-1)*.46,0,-1,.81);break;
   case 'crescent':for(let i=0;i<4;i++)ring(.97-i*.067,i===2?white:h,.072,0,0,q+i*.18,4.2+q-i*.34);break;
   case 'moon':ring(.72,h,.33,0,0,-.81,3.54);ring(.67,white,.075,0,0,-.81,3.54);star(-.27,-.34,.38,white);break;
   case 'clock':ring(.82,h,.1);spin(12,0,()=>line(white,.04,[.65,0],[.74,0]));ink([0,-.54],[0,0],polar(-q*7,.49));break;
   case 'bars':for(let i=-1;i<=1;i++)ink([-.84,i*.42],[.84,i*.42]);cut(0,0,-1.1,.83);break;
   case 'crown':ink([-.63,.39],[-.94,-.5],[-.38,-.12],[0,-.85],[.38,-.12],[.94,-.5],[.63,.39],[-.63,.39]);ink([-.59,.64],[.59,.64]);break;
   case 'snow':spin(6,t,()=>{ink([0,0],[.98,0]);line(white,.06,[.81,-.25],[.56,0],[.81,.25])});break;
   case 'bolt':spin(3,t,()=>ink([0,0],[.52,.16],[.44,-.15],[1.29,.04]));break;
   case 'bubble':repeat(7,(a,i)=>ring(.29+i*.018,i%2?h:white,.06,...polar(a+t,.66)));break;
   case 'drop':solid(h,[0,-.94],[.56,.21],[.31,.73],[-.31,.73],[-.56,.21]);line(white,.08,[-.21,.12],[-.14,.46],[.06,.51]);break;
   case 'seal':line(h,.1,...wheel(3,.95,t));line(white,.06,...wheel(3,.95,t+PI));ring(1.02,h);break;
  }
 }
 function scatter(type,t,h,n){
  repeat(n,(a,i)=>{
   const u=noise(i*12+3),v=noise(i+9),s=.055+v*.12,b=a+u;
   let [x,y]=polar(b,(.26+ease(t)*(1.65*u+.45)));
   if(['plus','hearts','embers','bubbles','notes'].includes(type)){x=(v-.5)*2.6+sin(i+t*6)*.18;y=.7-u*.86-t*(.9+v*1.52)}
   if(['squares','drops','shards'].includes(type))y+=1.2*t*t;
   const col=i%3?h:white;
   turn(x,y,type==='hearts'||type==='plus'?0:b+t,s,()=>{
    switch(type){
     case 'sparks':solid(col,[-3,0],[1,-.29],[2,0],[1,.29]);break;
     case 'shards':solid(col,[-1.65,0],[.5,-.6],[1.42,.18],[.15,.37]);break;
     case 'stars':star(0,0,1.42,col);break;
     case 'embers':solid(col,[0,-1.8],[.65,0],[0,.91],[-.65,0]);break;
     case 'plus':plus(col);break;
     case 'hearts':heart(col);break;
     case 'hex':line(col,.26,...wheel(6,1));break;
     case 'bubbles':ring(1,col,.18);break;
     case 'notes':ring(.47,col,.42);line(col,.31,[.42,0],[.42,-1.6],[1.14,-1]);break;
     case 'drops':ring(.49,col,.66);break;
     case 'squares':c.fillStyle=col;c.fillRect(-.62,-.62,1.24,1.24);break;
    }
   })
  })
 }
 function travel({path:p,color:h},a,b,f,s){
  const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1;
  const perp=[-dy/d,dx/d],wide=['beam','ray','link','chain','bolt','zip','pierce'].includes(p);
  const count=({fan:3,helix:2,twin:2,triple:3,rain:5,storm:4})[p]||1;
  for(let k=0;k<count;k++){
   const lane=k-(count-1)/2;
   function point(u){
    const arc=sin(u*PI);
    let offset=0,x=a.x+dx*u,y=a.y+dy*u;
    switch(p){
     case 'rise':x=b.x;y=b.y+(1-u)*s*2.35;break;
     case 'rain':case 'drop':case 'storm':x=b.x+s*lane*(1.55-u);y=b.y-s*(1-u)*(p==='storm'?6:3.5);break;
     case 'comet':y-=s*1.55*arc;x+=s*.57*arc;break;
     case 'halo':return [b.x+cos(u*T)*(1-u)*s*1.6,b.y+sin(u*T)*(1-u)*s*1.6];
     case 'bolt':offset=(noise(Math.floor(u*23)+Math.floor(f*6))-.5)*arc*1.25;break;
     case 'drain':offset=sin(u*PI*3)*arc*.55;break;
     case 'helix':offset=sin(u*PI*5)*arc*lane*1.25;break;
     case 'chain':offset=sin(u*PI*10)*.17;break;
     case 'zip':offset=sin(Math.round(u*4)*1.6)*arc*.5;break;
     case 'blade':offset=-.51*arc;break;
     case 'arch':offset=1.18*arc;break;
     case 'hook':offset=-1.85*arc;break;
     case 'fan':offset=lane*1.1*arc;break;
     case 'twin':offset=lane*1.46*arc;break;
     case 'triple':offset=lane*arc*.42;break;
     case 'pierce':x+=dx/d*s*u;y+=dy/d*s*u;break;
    }
    return [x+perp[0]*s*offset,y+perp[1]*s*offset]
   }
   const end=clamp((f-.06*k)/(1-.06*(count-1))),from=wide?0:Math.max(0,end-(p==='comet'?.48:.29));
   const n=wide?32:13,pts=Array.from({length:n+1},(_,j)=>point(from+(end-from)*j/n));
   const w=s*(p==='beam'?.37:p==='blade'?.24:p==='ray'?.066:count>1?.085:.14);
   c.save();c.globalAlpha*=.28;line(h,w*2.4,...pts);c.restore();
   line(h,w,...pts);line(white,w*.36,...pts.slice(wide?0:3));
   if(p==='link'||p==='chain')for(let i=3;i<n;i+=4)ring(s*.11,h,s*.04,...pts[i]);
   const [x,y]=pts[n];
   light(x,y,s*(count>1?.42:.82),h);star(x,y,s*(p==='dart'?.3:.21),white)
  }
 }
 function draw(cue,a,b,t,s,small,fast,grand){
  if(t<0||t>=1)return;
  const h=cue.color,contact=fast?.14:.31;
  c.save();c.lineCap='round';c.lineJoin='round';c.globalCompositeOperation='lighter';
  if(t<contact+.13&&!small&&a!==b){
   const f=clamp(t/contact);
   c.save();c.globalAlpha=(fast?.43:.9)*clamp(1-(t-contact)/.13);
   turn(a.x,a.y,t*4,s*(.5+.55*f),()=>{
    light(0,0,1.53,h);ring(.86,h,.08,0,0,0,4.8);
    line(white,.036,...wheel(6,1));repeat(6,r=>star(...polar(r,1),.13,h))
   });
   travel(cue,a,b,f,s);c.restore()
  }
  if(a===b&&t<contact&&!small){
   const charge=clamp(t/contact);
   turn(b.x,b.y,t*6,s*(1.42-charge*.95),()=>{
    ring(1,h,.06);line(white,.035,...wheel(6,1));repeat(6,z=>star(...polar(z,1),.16,h));light(0,0,1,h)
   })
  }
  const v=clamp((t-contact)/(1-contact));
  if(v>0){
   c.globalAlpha=clamp((1-v)*2.25)*(small?.71:fast?.76:1);
   turn(b.x,b.y,0,s,()=>{
    light(0,0,(grand?2:1.55)*(1-v*.6),h);
    ring(.22+ease(v)*(grand?1.6:1.09),h,.08*(1-v));
    if(grand){
     ring(.48+ease(v)*1.46,white,.03);
     turn(0,0,v*1.2,1.6,()=>line(h,.024,...wheel(8,1,0,.74)));
     repeat(14,(a,i)=>line(h,.028,polar(a,.62+v),polar(a,1.34+noise(i)*1.4+v)))
    }
    turn(0,0,0,.42+.67*ease(clamp(v*4))-.16*v,()=>emblem(cue.shape,v,h));
    scatter(cue.trail,v,h,small||fast?6:grand?26:14)
   });
   if(cue.path==='drain'&&!small)travel(cue,b,a,clamp(v*1.21),s*.7)
  }
  c.restore()
 }
 function streaks(w,h,t,col,fast){
  if(t>.77||fast)return;
  c.save();c.globalAlpha=sin(t/.77*PI)*.48;
  const g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,col+'85');g.addColorStop(.26,col+'00');g.addColorStop(.74,col+'00');g.addColorStop(1,col+'85');
  c.fillStyle=g;c.fillRect(0,0,w,h);
  repeat(42,(_,i)=>{
   const x=i%2?w:0,y=h*noise(i),l=(i%2?-1:1)*w*(.04+noise(i+1)*.29)*(1-.6*t);
   solid(i%3?col:white,[x,y],[x,y+1+noise(i)*5],[x+l,y+(h/2-y)*.24])
  });c.restore()
 }
 return {draw,streaks}
}
// Web Audio score. Short tonal transients, filtered noise and pitched tails.
let buffer,context,bus,voices=new Set(),lastSound=-1;
function mute(){
 for(const voice of voices){try{voice.stop()}catch{}}
 voices.clear();lastSound=-1
}
const songs={
 heal:[523,659,784],chime:[784,1175,1568],revive:[392,523,659,784,1046],power:[330,494,659],star:[587,880,1175,1760],
 start:[262,392,523],win:[392,523,659,784,1046,1318],loss:[349,330,261,196],draw:[494,440,494],sleep:[880,659,554],wash:[988,1318,1976]
};
// oscillator, start/end Hz, body seconds, noise centre Hz
const tones={
 hit:['triangle',230,61,.105,1300],slash:['triangle',530,96,.15,3800],double:['triangle',440,98,.12,2550],triple:['triangle',390,73,.1,3400],
 shot:['sawtooth',1050,82,.125,1600],blast:['triangle',161,36,.36,360],fire:['sine',219,52,.26,770],wind:['sine',576,164,.22,1640],
 zap:['sawtooth',1100,65,.095,4600],jam:['square',392,156,.14,620],guard:['sine',740,554,.23,2200],metal:['triangle',1300,720,.24,3150],
 glass:['sine',1661,1046,.27,5500],drain:['triangle',157,612,.23,630],venom:['sine',244,585,.12,780],slow:['sine',660,220,.32,1200],
 curse:['sawtooth',164,65,.35,430],fall:['triangle',293,58,.32,850],phase:['sawtooth',55,175,.45,307]
};
function play(ac,cue,delay,speed,pan=0,big=false){
 if(!ac||!cue)return;
 try{
  if(ac!==context){
   mute();context=ac;bus=ac.createGain();bus.gain.value=.58;bus.connect(ac.destination);
   buffer=ac.createBuffer(1,Math.ceil(ac.sampleRate*.55),ac.sampleRate);
   const samples=buffer.getChannelData(0);
   for(let i=0;i<samples.length;i++)samples[i]=2*noise(i)-1
  }
  const now=ac.currentTime;
  if(speed>=4&&now-lastSound<.145&&!big)return;
  lastSound=now;
  const rate=speed>=4?.61:speed===2?.82:1,base=now+delay,level=speed>=4?.58:1;
  const sound=cue.sound;
  function note(type,f,end,at,dur,volume){
   const t=base+at*rate,d=dur*rate;
   const g=ac.createGain(),hiss=type==='noise',src=hiss?ac.createBufferSource():ac.createOscillator();
   if(hiss){
    src.buffer=buffer;
    const filter=ac.createBiquadFilter();filter.type='bandpass';filter.Q.value=.75;
    filter.frequency.setValueAtTime(f,t);filter.frequency.exponentialRampToValueAtTime(end,t+d);
    src.connect(filter);filter.connect(g)
   }else{
    src.type=type;src.frequency.setValueAtTime(f,t);src.frequency.exponentialRampToValueAtTime(end,t+d);src.connect(g)
   }
   g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(volume*level,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+d);
   if(ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=pan;g.connect(p);p.connect(bus)}else g.connect(bus);
   voices.add(src);src.onended=()=>voices.delete(src);src.start(t);src.stop(t+d+.01)
  }
  if(delay>.09)note('noise',640,4200,-delay,.14,.14);
  if(big){note('sine',139,41,0,.41,.33);note('noise',1900,270,0,.36,.34)}
  if(songs[sound]){
   const pace=sound==='win'||sound==='loss'?.105:.056;
   songs[sound].forEach((f,i)=>{
    note('sine',f*1.006,f,i*pace,.37,.17);
    if(speed<=2)note('triangle',f*2,f*2,i*pace,.19,.043)
   })
  }else{
   const [wave,start,end,d,cut]=tones[sound];
   const count=['triple','venom','zap'].includes(sound)?3:sound==='double'?2:1;
   for(let i=0;i<count;i++){
    const at=i*(sound==='zap'?.032:.076);
    note(wave,start*(1+.21*i),end,at,d,['sawtooth','square'].includes(wave)?.071:.22);
    note('noise',cut,cut*.32,at,d,.39)
   }
   if(['metal','guard','glass'].includes(sound))note('sine',start*1.51,start*1.5,.009,.31,.091);
   if(['hit','shot','slash','blast','fire'].includes(sound))note('sine',156,47,.012,.18,.26)
  }
 }catch{/* Silent devices still animate. */}
}
function sequence(b,skip=false){
 const jobs=[],e=b.last;
 const add=(cue,from,to,scale=1,delay=0,priority=1,small=false)=>{
  if(cue&&to.length)jobs.push({cue,from,to,scale,delay,priority,small})
 };
 const event=groups.event;
 if(!e)add(event[7],-1,[-1],1.45,0,6);
 if(e&&!skip){
  const a=e.action,ts=e.targets||[];
  if(a)add(a.exclusive?groups.boss[a.motif]:a.k<0?event[-1-a.k]:groups.skill[a.k],e.i,ts,a.exclusive?1.31:1+(a.rank||0)*.044,0,a.exclusive?6:2);
  if(e.crit)add(event[2],e.i,ts,1.24,.14,4,true);
  if(b.chain)add(event[3],e.i,[e.i],.85,.11,3,true);
  for(const i of new Set(b.badges))add(event[4],i,[i],.72,.04,0,true);
  for(const [idx,marks] of Object.entries(e.hits)){
   const i=+idx,j=marks.map(m=>statusList.indexOf(m)).find(n=>n>=0);
   if(j!=null)add(groups.state[j],e.i,[i],.85,.19,3,false);
   if(marks.some(x=>['復活','◆復活','裏アカ復活'].includes(x)))add(event[6],i,[i],1.18,.16,5);
   else if(!ts.includes(i)&&j==null){
    const secondary=marks.some(x=>x.startsWith('+'))?groups.skill[45]:marks.some(x=>x.startsWith('盾+'))?event[1]:marks.some(x=>x.startsWith('−'))?event[0]:null;
    add(secondary,i,[i],.76,.14,1,true)
   }
  }
  if(e.fallen?.length)add(event[5],e.i,e.fallen,1.13,.27,4,true);
  for(const [key,id,from,to] of b.cues||[])add(groups[key][id],from,to,1.31,.1,7)
 }
 if(b.result!==null)add(event[8+b.result],-1,[-1],1.72,skip?0:.3,10);
 return jobs
}
let frame=0,canvas;
function stop(){cancelAnimationFrame(frame);frame=0;canvas?.remove();mute()}
function run(stage,jobs,speed,ac,mode,ms){
 cancelAnimationFrame(frame);
 if(!stage||!jobs.length||document.hidden){canvas?.remove();return}
 const fast=speed>=4,major=jobs.reduce((a,b)=>b.priority>=a.priority?b:a);
 const box=stage.getBoundingClientRect(),w=box.width,h=box.height;
 if(!w||!h)return;
 const points=new Map([[-1,{x:w/2,y:h/2}]]);
 function point(i){
  if(!points.has(i)){
   const node=stage.querySelector('[data-a="inspect:'+i+'"] .avatar')||stage.querySelector('[data-fx="'+i+'"]');
   if(!node)return points.get(-1);
   const r=node.getBoundingClientRect();
   points.set(i,{x:r.left+r.width/2-box.left,y:r.top+r.height/2-box.top})
  }
  return points.get(i)
 }
 const simplified=mode===1||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const big=major.priority>=6;
 const impact=job=>ms/1000*(job.delay+(1-job.delay)*(fast?.14:.31));
 play(ac,major.cue,mode===2||simplified?0:impact(major),speed,(point(major.to[0]).x/w-.5)*.84,big);
 if(!fast&&major!==jobs[0]&&jobs[0].priority>=2&&major.priority<10)play(ac,jobs[0].cue,impact(jobs[0]),speed);
 if(mode===2)return;
 canvas??=document.createElement('canvas');
 canvas.className='fxCanvas';canvas.setAttribute('aria-hidden','true');
 const ratio=Math.min(window.devicePixelRatio||1,fast?1:1.75,Math.sqrt(1900000/(w*h)));
 const W=Math.round(w*ratio),H=Math.round(h*ratio);
 if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
 const c=canvas.getContext('2d');if(!c)return;
 stage.appendChild(canvas);
 const brush=brushes(c),unit=Math.min(72,Math.max(32,Math.min(w,h)*.096));
 const list=jobs.slice().sort((a,b)=>b.priority-a.priority).slice(0,fast?3:9).reverse();
 const layers=list.flatMap(job=>job.to.map(i=>({job,a:point(job.from),b:point(i)})));
 const start=performance.now();
 function paint(now){
  const t=clamp((now-start)/ms);
  if(!canvas.isConnected||document.hidden||t>=1){canvas.remove();frame=0;return}
  c.setTransform(ratio,0,0,ratio,0,0);c.clearRect(0,0,w,h);
  if(big&&!simplified)brush.streaks(w,h,t,major.cue.color,fast);
  for(const {job,a,b} of layers){
   const grand=job.priority>=6,progress=(t-job.delay)/(1-job.delay);
   if(simplified&&job!==major)continue;
   const size=unit*job.scale*(job.to.length>=3?.8:1)*(simplified?.72:1);
   brush.draw(job.cue,a,b,simplified?.62:progress,size,simplified||job.small,fast,grand&&!simplified)
  }
  if(simplified){frame=0;return}
  frame=requestAnimationFrame(paint)
 }
 paint(start)
}
function battle(b,skip,ac,mode,speed){
 try{
  const done=b.result!==null;
  if(skip||done)mute();
  run(document.querySelector('.arena'),sequence(b,skip),done?1:speed,ac,mode,done?1280:665/speed)
 }catch{stop()}
}
function preview(id,ac,mode){
 stop();
 const cue=catalog[id],big=['super','boss'].includes(cue.key)||id>=catalog.length-6;
 run(document.querySelector('.fxStage'),[{cue,from:0,to:[1],scale:1,delay:0,priority:big?7:2}],1,ac,mode,1090)
}
return {catalog,groups,sequence,preview,battle,stop,mute}
})();
