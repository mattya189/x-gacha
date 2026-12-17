const $=s=>document.querySelector(s),app=$('#app'),modal=$('#modal');
const icons={
 trash:'<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>',
 swap:'<path d="M3 8h17l-5-5M21 16H4l5 5"/>',
 trophy:'<path d="M7 3h10v6a5 5 0 0 1-10 0zM7 5H3q0 7 5 7m9-7h4q0 7-5 7M12 14v6m-5 1h10"/>',
 up:'<path d="M6 16l6-6 6 6M6 10l6-6 6 6"/>',
 down:'<path d="M6 8l6 6 6-6M6 14l6 6 6-6"/>',
 right:'<path d="m9 5 7 7-7 7"/>',
 play:'<path d="M6 3v18l15-9z" fill="currentColor"/>',
 pause:'<path d="M8 5v14M16 5v14" stroke-width="4"/>',play:'<path d="M6 4v16l14-8z" fill="currentColor"/>',
 fast:'<path d="M3 5v14l9-7zM12 5v14l9-7z" fill="currentColor"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',

 share:'<path d="M12 15V2M7 7l5-5 5 5M6 10H4v11h16V10h-2"/>',
 book:'<path d="M12 6q-4-4-10-2v15q5-2 10 2 5-4 10-2V4q-5-2-10 2v15"/>',
 capsule:'<g transform="rotate(-30 12 12)"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M7 9q1-2 3-2"/></g>',
 cards:'<rect x="8" y="5" width="13" height="16" rx="2"/><path d="M5 17 2 5q0-2 2-2l8-1M12 13h5m-2.5-2.5v5"/>',
 battle:'<path d="m3 3 4 1 12 12-3 3L4 7zM14 20l6-6m-2 4 3 3M3 21l7-7M4 14l6 6M14 10l6-7 1 4-4 5"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 5 2q-2 1-2 3M12 17h.01"/>',
 audio:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14"/>',
 mute:'<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m-6 0 6-6"/>',
 team:'<circle cx="9" cy="8" r="4"/><path d="M2 20v-2a7 5 0 0 1 14 0v2M16 5a3 3 0 0 1 0 6m2 3q4 1 4 6"/>',
 list:'<path d="M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1"/>',
 search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',close:'<path d="m5 5 14 14M19 5 5 19"/>',
 star:'<path fill="currentColor" d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/>',
 more:'<path d="M5 12h14M12 5v14"/>'
};
const ico=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">'+icons[k]+'</svg>';
const esc=x=>String(x).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const fmt=x=>x.toLocaleString('ja-JP'),baseButton=(a,t,c='',dis=false)=>'<button class="'+c+'" data-a="'+a+'" '+(dis?'disabled':'')+'>'+t+'</button>';
// Deadlines are wall-clock times. Only successful draws commit them.
function secondsLeft(group){
 return Math.max(0,Math.ceil(((data.cooldowns?.[group]||0)-Date.now())/1000))
}
function btn(action,label,cls='',disabled=false){
 const group=action==='search'?'direct':/^(pull1|pull10|sample10)$/.test(action)?'normal':'';
 if(!group)return baseButton(action,label,cls,disabled);
 const left=secondsLeft(group);
 return '<button class="'+cls+'" data-a="'+action+'" data-clock="'+group+'" '+(left||disabled?'disabled':'')+'>'+label+'<small class="remain">'+(left?'あと'+left+'秒':'')+'</small></button>'
}
let clockTimer;
function refreshClocks(){
 clearTimeout(clockTimer);
 let waiting=false;
 for(const button of document.querySelectorAll?.('[data-clock]')||[]){
   const left=secondsLeft(button.dataset.clock);
   const caption=button.querySelector('.remain'),text=left?'あと'+left+'秒':'';
   if(caption.textContent!==text)caption.textContent=text;
   button.disabled=left>0;
   waiting||=left>0
 }
 if(waiting&&!document.hidden)clockTimer=setTimeout(refreshClocks,250)
}
document.addEventListener('visibilitychange',refreshClocks);
if(typeof window!=='undefined')window.addEventListener('pageshow',refreshClocks);
const shardsFor=u=>[1,3,6,12,24,48][u.rarity];
const growthStats=['hp','atk','def','int','spd'];
const statLabels=['HP','攻撃','防御','知力','速さ'];
const levelOf=u=>u.limit||0;
const boost=(base,lv)=>Math.round(base*(20+lv)/20);
const slotList=u=>u.skills.flatMap((a,i)=>[a,u.pass[i]]);
const slotName=i=>(i%2?'パッシブ':'スキル')+(1+Math.floor(i/2));
function rareClass(u){return rareId(u)>250?' eternal':rareId(u)?' radiant':''}
function rareSymbol(u){return rareId(u)>250?'∞ ':rareId(u)?'✦ ':''}
function rareBox(u){
 const a=rarePower(u);
 if(!a)return '';
 return '<section class="rareBox'+rareClass(u)+'"><small>'+rareSymbol(u)+rareLabel(u)+'個体 ・ '+a.tags[1]+' #'+a.id+'　継承不可</small><b>'+esc(a.name)+'</b>'+
 (a.eternal?'<strong>'+a.crest+' × '+a.cap+'　'+a.effect+(u.special?'　現在 '+u.charge+'/'+a.cap:'')+'</strong>':'')+
 '<div>'+esc(a.desc)+'</div></section>'
}
const tag=u=>rareSymbol(u)+(rareLabel(u)?rareLabel(u)+'個体　':'')+esc(u.name)+'　#'+u.serial+' ・ '+levelOf(u)+'凸';
const piece=(a,i)=>({id:a.id,name:a.name,post:a.post||null,passive:!!(i%2)});
const describe=t=>'<div class="moveDesc"><small>'+(t.passive?'パッシブ':'スキル')+' #'+t.id+'</small><b>'+esc(t.name)+'</b><span>'+ability(t.id,t.passive).desc+'</span></div>';
const wallet=()=>'<div class="wallet"><strong>◆ 想いの欠片　'+fmt(data.shards)+'</strong><span>保管技　'+data.vault.length+'</span></div>';
function growth(u){
 const h=u.uid;
 dialog('育成・技の移動','<h3>'+tag(u)+'</h3>'+wallet()+
 '<div class="growHero"><b>'+levelOf(u)+' / 20 凸</b>　全能力 +'+levelOf(u)*5+'%<progress max="20" value="'+levelOf(u)+'"></progress></div>'+
 '<div class="growList">'+btn('limit:'+h,'限界突破　＋5%','action yellow',levelOf(u)>=20)+
 btn('moves:'+h,'技の移動　'+data.vault.length+'個','action blue')+
 btn('rolls:'+h,'技の再抽選　残り'+u.tickets+'回','sub')+'</div>'+
 '<details><summary>強化と入手のルール</summary><p>同じIDの別カード1枚か、共通の欠片で1凸。このカード専用の抽選権を1回獲得。素材にしたカードの強化・技・抽選権は消えます。</p><p>捨てると6枠からランダムで1個（60%）、2個（35%）、3個（5%）の技を保管。名前と効果を同じ種類の枠に1回移せます。</p>'+
 grades.map((g,i)=>'<div class="wallet"><b style="color:'+colors[i]+'">'+g+'</b>捨てる ＋'+shardsFor({rarity:i})+'　／　1凸 '+5*shardsFor({rarity:i})+'</div>').join('')+'</details>')
}
function limitMenu(u){
 const h=u.uid,cost=5*shardsFor(u),lv=levelOf(u);
 const copies=owned().filter(v=>v.uid!==h&&account(u)===account(v));
 dialog('限界突破', '<h3>'+tag(u)+'</h3><p>次は '+(lv+1)+'凸　全能力 +'+(lv+1)*5+'% ・ 抽選権 +1</p>'+
 '<div class="growStats">'+growthStats.map((k,i)=>'<div>'+statLabels[i]+'<b>'+u[k]+' → '+boost(u.fixed[k],lv+1)+'</b></div>').join('')+'</div>'+
 wallet()+'<div class="growList">'+btn('confirmUp:'+h+':gem','欠片 '+cost+'個で強化','action yellow',data.shards<cost)+'</div><h3>同じIDのカード</h3>'+
 (copies.length?'<div class="growList">'+copies.map(v=>btn('confirmUp:'+h+':'+v.uid,grades[v.rarity]+'　'+tag(v)+(data.team.includes(v.uid)?'（編成中）':''),'sub')).join('')+'</div>':'<p>素材にできるカードがありません。</p>')+btn('grow:'+h,'戻る','sub'))
}
function moveMenu(u,roll,i=0){
 const h=u.uid,mode=roll?'rolls':'moves',slots=slotList(u);
 const available=data.vault.map((t,j)=>({t,j})).filter(({t})=>t.passive===!!(i%2));
 const current=piece(slots[i],i);
 dialog(roll?'技の再抽選':'技の移動','<h3>'+tag(u)+'</h3><p>'+(roll?'残り '+u.tickets+'回。50%で本人の投稿・返信から命名。候補がない場合は通常名。':'変更する枠を選択。捨てたカードの技を名前ごと引き継ぎます。')+'</p>'+
 '<div class="chooseSlot">'+[0,2,4,1,3,5].map(j=>btn(mode+':'+h+':'+j,'<small>'+slotName(j)+'</small>'+esc(slots[j].name),j===i?'picked':'')).join('')+'</div>'+
 describe(current)+(roll?btn('confirmRoll:'+h+':'+i,'この枠を再抽選','action yellow',!u.tickets):
 '<h3>保管中の'+(i%2?'パッシブ':'スキル')+'　'+available.length+'</h3>'+btn('moves:'+h+':'+(i%2?0:1),(i%2?'スキル':'パッシブ')+' '+(data.vault.length-available.length)+'個を見る','sub')+
 (available.length?'<div class="growList">'+available.reverse().map(({t,j})=>{
 const conflict=slots.some((a,k)=>k!==i&&k%2===i%2&&a.k===kind(t.id));
 return btn('confirmMove:'+h+':'+i+':'+j,describe(t)+(conflict?'別枠と同系統':'この技を移す'),'carry',conflict)
 }).join('')+'</div>':'<p>この種類の技はまだありません。</p>'))+
 '<p>'+btn('grow:'+h,'育成に戻る','sub')+'</p>')
}
function changeSlot(u,i,t){
 const edit=[...(u.edit||[])];edit[i]=t;
 data.box[u.uid]=snapshot({...u,edit},u.serial,u.day)
}
function randomMove(u,i){
 const slots=slotList(u),passive=!!(i%2);
 const id=numberDraw(slots.filter((a,k)=>k!==i&&k%2===i%2).map(a=>a.k),slots[i].id),a=ability(id,passive);
 const choices=(u.phrases||u.titles).filter(t=>t?.title&&!slots.some(x=>x.name===t.title));
 const post=Math.random()<.5&&choices.length?choices[Math.floor(Math.random()*choices.length)]:null;
 return {id,passive,post,name:post?.title||a.name}
}
function growthAction(code){
 const [op,h,arg,num]=code.split(':'),u=data.box[h],v=data.box[arg],gem=arg==='gem',i=Number(arg??0);
 if(!u||screen==='fight')return;
 const cost=5*shardsFor(u);
 if(op==='grow')return growth(u);
 if(['limit','confirmUp','upgrade'].includes(op)){
   if(levelOf(u)>=20)return;
   if(op==='limit')return limitMenu(u);
   if(gem?data.shards<cost:!v||v===u||account(v)!==account(u))return;
   if(op==='confirmUp')return dialog('1凸進める？','<h3>'+tag(u)+'</h3><p>'+(gem?'想いの欠片 '+cost+'個を消費。':'素材 '+tag(v)+(data.team.includes(v.uid)?'（編成中）':'')+' を消費。素材の専用能力・技・強化・抽選権は消え、欠片や技の獲得はありません。')+'元には戻せません。</p><div class="row">'+btn('limit:'+h,'戻る','sub')+btn('upgrade:'+h+':'+arg,'強化する','action yellow')+'</div>');
   if(gem)data.shards-=cost;
   else{
     delete data.box[arg];
     data.team=data.team.map(x=>x===arg?h:x);rebuildTeam();
     drawn=drawn.filter(d=>d.h!==arg)
   }
   data.box[h]=snapshot({...u,limit:levelOf(u)+1,tickets:u.tickets+1},u.serial,u.day);
   justRemoved=null;opp=[];save();render();growth(data.box[h]);ding(900,.3);return
 }
 if(!Number.isInteger(i)||i<0||i>=6)return;
 if(op==='moves'||op==='rolls')return moveMenu(u,op==='rolls',op==='moves'&&arg==null&&data.vault[0]?.passive?1:i);
 const roll=op==='confirmRoll'||op==='rollSlot',t=data.vault[Number(num)];
 if(roll?!u.tickets:!t||t.passive!==!!(i%2)||slotList(u).some((a,k)=>k!==i&&k%2===i%2&&a.k===kind(t.id)))return;
 if(op.startsWith('confirm'))return dialog('技を上書きする？','<h3>'+tag(u)+' ・ '+slotName(i)+'</h3>'+describe(piece(slotList(u)[i],i))+(roll?'<p>抽選権を1回消費してランダムな技に変更。</p>':'<p>↓ 保管技を1個消費</p>'+describe(t))+'<p>元の技は消えます。</p><div class="row">'+btn((roll?'rolls:':'moves:')+h+':'+i,'戻る','sub')+btn((roll?'rollSlot:':'moveSlot:')+h+':'+i+':'+num,roll?'抽選する':'移す','action yellow')+'</div>');
 const acquired=roll?randomMove(u,i):data.vault.splice(Number(num),1)[0];
 if(roll)u.tickets--;
 changeSlot(u,i,acquired);justRemoved=null;opp=[];save();render();
 dialog(roll?'抽選結果':'移動完了','<h3>'+slotName(i)+'</h3>'+describe(acquired)+'<div class="row">'+btn('grow:'+h,'育成へ','sub')+btn('info:'+h,'カード詳細','action blue')+'</div>')
}

const saveKey='tgb.m189.v1';let data={shards:0,vault:[],box:{},team:[],sound:false,draws:0,wins:0,speed:1};
try{Object.assign(data,JSON.parse(localStorage.getItem(saveKey))||{})}catch{}
// The account identifies the author. The serial identifies one specific draw.
const account=u=>u.handle.toLowerCase();
const cardId=u=>u.uid||'guest.'+account(u);
const frozenFields=['atk','def','hp','spd','int','days','ratio','rarity','seeds'];
let upgradedSpeed=false;
function snapshot(raw,serial,day,legacy=false){
 const u=card(raw,day);
 const saved=raw.fixed;
 if(saved)for(const k of frozenFields)if(saved[k]!=null)u[k]=saved[k];
 u.uid='c.'+serial;u.serial=serial;
 u.priorities=[...(raw.priorities||[2,2,2])];
 u.titles=legacy?[]:(raw.titles||[]).map(x=>x?{...x}:null);
 u.limit=raw.limit||0;u.tickets=raw.tickets||0;
 const make=(a,i,passive)=>{
   const idx=2*i+Number(passive),entry=u.titles[idx];
   const changed=raw.edit?.[idx];
   if(changed){
     const def=ability(changed.id,passive);
     return {...def,name:changed.name,standard:def.name,post:changed.post}
   }
   const def=saved?.ids?.[idx]?ability(saved.ids[idx],passive):a;
   const name=saved?.names?.[idx]||entry?.title||def.name;
   return {...def,name,standard:def.name,post:entry}
 };
 u.skills=u.skills.map((a,i)=>make(a,i,false));u.pass=u.pass.map((a,i)=>make(a,i,true));
 const defs=u.skills.flatMap((a,i)=>[a,u.pass[i]]);
 // v27 saved the old 60 with passive bonuses already applied.
 if(saved&&raw.live&&!raw.partial&&raw.posts===null&&raw.profileSpeed==null){
   u.spd=card(raw,day,u.pass).spd;
   upgradedSpeed=true
 }
 if(raw.edit?.some((v,i)=>v&&i%2)){
   const updated=card(raw,day,u.pass);
   for(const k of growthStats)u[k]=updated[k]
 }
 u.fixed=Object.fromEntries(frozenFields.map(k=>[k,u[k]]));
 u.fixed.ids=defs.map(a=>a.id);u.fixed.names=defs.map(a=>a.name);
 for(const k of growthStats)u[k]=boost(u.fixed[k],u.limit);
 delete u.copies;
 return u
}
const migrating=data.format!==2;
function restore(){
 const before=data.box,next={},remap=new Map();
 let serial=Number(data.draws)||0;
 for(const u of Object.values(before))serial=Math.max(serial,Number(u.serial)||0);
 for(const [id,u] of Object.entries(before)){
   const count=migrating&&Number.isSafeInteger(u.copies)&&u.copies>0?u.copies:1;
   for(let i=0;i<count;i++){
     const no=i===0&&u.serial>0&&!next['c.'+u.serial]?u.serial:++serial;
     const c=snapshot(u,no,u.day||Date.now(),migrating);
     if(i===0)remap.set(id,c.uid);
     next[c.uid]=c
   }
 }
 data.box=next;data.team=data.team.map(h=>remap.get(h)).filter(Boolean);
 data.draws=serial;data.format=2
}
function uniqueAuthors(items){
 const seen=new Set();
 return items.filter(u=>{
   const h=account(u);if(seen.has(h))return false;
   seen.add(h);return true
 })
}
function rebuildTeam(){
 data.team=uniqueAuthors([...data.team,...Object.keys(data.box)].filter(id=>Object.hasOwn(data.box,id)).map(id=>data.box[id])).slice(0,4).map(cardId)
}
restore();rebuildTeam();
data.coins??=30;data.milestone??=0;data.best??=0;data.story??=0;data.ticketsX??=[0,0];data.queue??=[];
if(!data.run?.id)data.run=null;
if(data.run){
 delete data.run.gifts;delete data.run.picks;
 if(!data.run.pending?.foes)delete data.run.pending
}
if(data.queue.some(v=>v.gifts)){
 data.previousTowerQueue=data.queue.filter(v=>v.gifts);
 if(data.run&&data.previousTowerQueue.some(v=>v.id===data.run.id))data.run.legacyUnsent=true;
 data.queue=data.queue.filter(v=>!v.gifts)
}
data.keyword=keywordInfo(data.keyword).valid?keywordInfo(data.keyword).word:'';
if(!(data.mode===customMode&&data.keyword)&&(!Number.isInteger(data.mode)||data.mode<0||data.mode>=50))data.mode=-1;
if(!Array.isArray(data.history100))data.history100=Object.values(data.box).filter(u=>u.live).sort((a,b)=>a.serial-b.serial).slice(-100).map(account);
function save(){
 try{
  const box=Object.fromEntries(Object.entries(data.box).map(([h,u])=>{
   const {skills,pass,seeds,atk,def,hp,spd,int,ratio,days,rules,rarity,...raw}=u;
   return [h,raw]
  }));
  localStorage.setItem(saveKey,JSON.stringify({...data,box}))
 }catch{toast('容量不足のためこの画面でのみ保存されます')}
}
let filter='',justRemoved=null;
const actionIcon=(a,label,icon,cl='round')=>'<button class="'+cl+'" data-a="'+a+'" aria-label="'+label+'" title="'+label+'">'+ico(icon)+'</button>';
let audio,timer,screen='home',drawn=[],loading=false,sort='new',battle=null,version=0,focusSlot=-1;
const visuals=typeof CombatFX==='undefined'?null:CombatFX;
const effectMode=()=>[1,2].includes(data.effectMode)?data.effectMode:0;
let fxIndex=0;
function theater(id){
 const list=visuals.catalog;
 fxIndex=(id+list.length)%list.length;
 const cue=list[fxIndex];
 const opts=Object.values(visuals.groups).map(group=>'<option value="'+group[0].id+'" '+(cue.key===group[0].key?'selected':'')+'>'+group[0].label+'　'+group.length+'</option>').join('');
 const names=visuals.groups[cue.key].map(x=>'<option value="'+x.id+'" '+(x.id===fxIndex?'selected':'')+'>'+esc(x.name)+'</option>').join('');
 dialog('戦闘演出　<small>'+(fxIndex+1)+' / '+list.length+'</small>',
 '<div class="fxChoices"><select aria-label="種類" id="fxGroup">'+opts+'</select><select aria-label="演出名" id="fxName">'+names+'</select></div>'+
 '<div class="fxStage" style="--fx:'+cue.color+'"><i data-fx="0" class="ball"></i><i data-fx="1" class="ball"></i></div>'+
 '<div class="row">'+btn('theater:'+(fxIndex-1),'＜','sub')+btn('fxPlay',ico('play')+'もう一度','action blue')+btn('theater:'+(fxIndex+1),'＞','sub')+'</div>'+
 '<div class="fxOptions">'+btn('sound',ico(data.sound?'audio':'mute')+(data.sound?'音あり':'音なし'),'sub')+'<label>演出 <select id="fxMode">'+['標準','控えめ','オフ'].map((s,i)=>'<option value="'+i+'" '+(effectMode()===i?'selected':'')+'>'+s+'</option>').join('')+'</select></label></div>'+
 '<small class="fxNote">'+(effectMode()===2?'演出をオフにしています。音だけ試せます。':window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?'端末の設定に合わせて動きを抑えています。':'音と演出の設定はすべてのバトルに反映されます。')+'</small>');
 visuals.preview(fxIndex,data.sound?audio:null,effectMode())
}
function ding(f=600,d=.08){
 if(!data.sound)return;
 try{audio??=new (window.AudioContext||window.webkitAudioContext)();audio.resume();let a=audio.createOscillator(),g=audio.createGain();a.frequency.value=f;a.type='triangle';g.gain.setValueAtTime(.15,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+d);a.connect(g);g.connect(audio.destination);a.start();a.stop(audio.currentTime+d)}catch{}
}
function toast(t){clearTimeout(timer);$('#toast').textContent=t;$('#toast').className='on';timer=setTimeout(()=>$('#toast').className='',2800)}
function dialog(title,body,wide=false){
 if(screen==='fight')visuals?.stop();
 modal.className=wide?'wide':'';
 modal.innerHTML='<div class="dtop"><h2>'+title+'</h2><button class="round" data-a="close" aria-label="閉じる">'+ico('close')+'</button></div><section>'+body+'</section>';
 if(!modal.open)modal.showModal();modal.querySelector('section').scrollTop=0;refreshClocks();
}
function bar(){
 const tabs=[['home','capsule','ガチャ'],['box','cards','コレクション'],['team','team','編成'],['battle','battle','バトル']];
 return '<header><button class="brand" data-a="home"><b>𝕏<span>ガチャ</span></b></button><div class="tools">'+btn('items','<b>𝕏 '+data.coins+'</b> アイテム','purse')+actionIcon('book:0','技図鑑','book')+actionIcon('share','友達に共有','share')+actionIcon('sound','サウンド切替',data.sound?'audio':'mute')+actionIcon('help','遊び方','info')+'</div></header><nav>'+tabs.map(([k,i,n])=>btn(k,ico(i)+'<span>'+n+'</span>',(screen===k||k==='battle'&&screen==='duel'||k==='home'&&screen==='result')?'active':'' )).join('')+'</nav>'
}
function render(){
 visuals?.stop();
 if(screen==='fight'){clearTimeout(clockTimer);fight();return}
 app.innerHTML=bar()+'<main class="'+screen+'">'+({home,box,team,result,battle:battleHub,duel:ready}[screen])()+'</main>';refreshClocks()
}
function go(s){modal.close();screen=s;focusSlot=-1;render()}
const modeList=[["📈", "急上昇"], ["📰", "総合ニュース"], ["🏆", "スポーツ速報"], ["🎬", "芸能ニュース"], ["💻", "ITニュース"], ["💹", "経済ニュース"], ["🕒", "今の時間"], ["📆", "曜日"], ["🍁", "季節の景色"], ["🎊", "年中行事"], ["☕", "日常"], ["🍱", "おうちごはん"], ["🍜", "外食"], ["🍰", "甘いもの"], ["🫖", "カフェ"], ["🐾", "犬と猫"], ["🦜", "いきもの"], ["🪴", "暮らし"], ["📚", "勉強"], ["💼", "仕事"], ["🎮", "ゲーム"], ["🕹️", "対戦ゲーム"], ["💎", "ソシャゲ"], ["🃏", "カード・ボドゲ"], ["📺", "アニメ"], ["📖", "漫画"], ["🎤", "推し活"], ["📡", "配信"], ["🎧", "音楽"], ["🎥", "映画・ドラマ"], ["🎨", "イラスト"], ["✍️", "小説・読書"], ["📷", "写真"], ["🧵", "手作り"], ["🤖", "模型・ホビー"], ["👗", "ファッション"], ["💄", "美容"], ["🖥️", "ガジェット"], ["🛠️", "開発・AI"], ["😂", "ネタ・大喜利"], ["⚾", "野球"], ["⚽", "サッカー"], ["🏀", "球技・競技"], ["🏃", "運動・筋トレ"], ["🏕️", "アウトドア"], ["✈️", "旅行"], ["🚃", "鉄道・交通"], ["🏍️", "車・バイク"], ["🌦️", "空と天気"], ["🏙️", "街歩き"]];
const modeGroups=['いま','暮らし','エンタメ','趣味','外遊び'];
function keywordDialog(){
 dialog('キーワードガチャ','<form id="keywordForm"><label for="keywordInput">5文字まで ・ 1枚 1 Xコイン</label>'+
 '<div class="keywordEntry">'+ico('search')+'<input id="keywordInput" type="text" placeholder="例　猫、音楽、ゲーム" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="done" value="'+esc(data.keyword||'')+'"><output id="wordCount" for="keywordInput"></output></div>'+
 '<small id="wordHelp" aria-live="polite"></small><button type="submit" class="action yellow">この言葉に決定</button></form>');
 updateKeyword();
 const input=$('#keywordInput');input.focus();input.select()
}
function updateKeyword(){
 const info=keywordInfo($('#keywordInput').value),bad=!info.valid&&!!info.word;
 $('#wordCount').textContent=(Number.isFinite(info.count)?info.count:'6+')+' / 5';
 $('#keywordForm').classList.toggle('invalid',bad);
 $('#keywordForm button').disabled=!info.valid;
 $('#wordHelp').textContent=bad?(info.count>5?'5文字以内に短くしてね。':'検索できる文字を入力してね。'):'この言葉を含む最近の公開投稿から抽選。決定後に1回か10連を選べます。';
 return info
}
function modeName(i){return i===customMode?'🔍 「'+esc(data.keyword)+'」':modeList[i]?.join(' ')||'🎲 おまかせ'}
function chooseMode(group=data.mode>=0?Math.floor(data.mode/10):0){
 const option=i=>'<button data-a="chooseMode:'+i+'" aria-pressed="'+(data.mode===i)+'"><span>'+modeName(i).split(' ')[0]+'</span>'+modeName(i).split(' ')[1]+'</button>';
 dialog('ガチャモード','<button class="wordMode" data-a="keyword" aria-pressed="'+(data.mode===customMode)+'">'+ico('search')+'キーワード指定<small>'+(data.keyword?esc(data.keyword):'5文字まで')+'</small></button><div class="modeTabs">'+modeGroups.map((g,i)=>'<button data-a="modeTab:'+i+'" aria-pressed="'+(i===group)+'">'+g+'</button>').join('')+'</div>'+
 '<div class="modeGrid">'+Array.from({length:10},(_,i)=>option(group*10+i)).join('')+'</div>'+
 '<div class="modeAny">'+option(-1)+'<small>毎回50種から選ぶ</small></div>'+
 (group===0?'<p>急上昇は日本の検索トレンド、ニュースは新着見出しを使用。時間・曜日・季節・行事は日本時間に連動します。</p>':'<p>テーマの言葉で最近の公開投稿を探します。別の話題の人も登場します。</p>'))
}
function orderCandidates(handles){
 const seen=new Map(data.history100.map((h,i)=>[h,i+1]));
 const unique=[...new Set(handles.filter(h=>typeof h==='string').map(h=>h.toLowerCase()))];
 return mix(unique).sort((a,b)=>(seen.get(a)||0)-(seen.get(b)||0))
}
function home(){
 return '<div class="art"></div><div class="glints" aria-hidden="true"><i>✦</i><i>✦</i><i>✧</i></div><section class="promo">'+
 '<div class="xmark"><small>4 vs 4　 AUTO BATTLE</small><h1>𝕏<span>ガチャ</span></h1></div>'+
 '<div class="pullbox"><button class="modePick" data-a="choose"><small>'+(data.mode===customMode?'1枚 1 X':'無料')+'</small><b>'+modeName(data.mode)+'</b><span>変更 '+ico('right')+'</span></button><div class="pull">'+btn('pull1','<i class="ball"></i><b>1</b>回引く','action blue')+btn('pull10','<i class="ball"></i><b>10</b>連ガチャ','action yellow')+'</div><div class="links">'+btn('keyword',ico('search')+'キーワード 1X')+btn('search','ID指定 5X')+btn('rates','提供割合')+'</div></div></section>'
}
const key=u=>u.handle.toLowerCase();
const owned=()=>Object.values(data.box);
const teamCards=()=>data.team.map(h=>data.box[h]);

let operation;
function cancelLoading(){
 version++;loading=false;operation?.abort();operation=null
}
function limitSignal(ms){
 const time=AbortSignal.timeout(ms);
 return operation&&AbortSignal.any?AbortSignal.any([operation.signal,time]):time
}
const again=Symbol('temporary failure');
async function loadCard(h,row,deadline,stats){
 try{
   const timeout=limitSignal(Math.max(1,Math.min(19000,deadline-Date.now())));
   const r=await fetch('/api/user?id='+encodeURIComponent(h)+(row?.postId?'&post='+encodeURIComponent(row.postId):''),{cache:'no-store',signal:timeout});
   if(r.status===429){
     stats.wait=Math.max(1,Math.ceil(Number(r.headers.get('Retry-After'))||30));
     stats.outage=true;return again
   }
   if(!r.ok)return r.status>=500?again:null;
   const v=await r.json();
   if(v?.off)stats.off=true;
   if(v?.live!==true||v.off||v.partial||typeof v.handle!=='string'||key(v)!==h)return null;
   if(![v.f,v.b,v.posts===null?0:v.posts].every(x=>Number.isSafeInteger(x)&&x>=0)||!Number.isFinite(Date.parse(v.joined)))return null;
   // Search posts identify the account. Only the separate timeline draw names its moves.
   if(stats.keyword){
     v.titles=[];v.phrases=[];v.pendingTitles=true;v.deepTitles=true;
     if(row?.postId)v.discoveryPost=String(row.postId)
   }else if(!v.titles?.length&&row?.snippet&&key(row)===h&&/^\d{8,21}$/.test(row.postId)){
     v.titles=[{id:row.postId,title:row.snippet}]
   }
   return v
 }catch{return again}
}
async function pullProfiles(ids,rows,n,seq,stats={}){
 stats.outage=false;
 const candidates=[...new Set(ids.filter(h=>typeof h==='string'&&/^[a-z0-9_]{1,15}$/i.test(h)).map(h=>h.toLowerCase()))].slice(0,200);
 const byId=new Map(rows.filter(Boolean).map(row=>[key(row),row]));
 const result=[],deadline=stats.deadline??(Date.now()+30000);
 let next=0,checked=0,errors=0;
 // Reserve each slot for a single worker until it has a readable account.
 let slot=0;
 async function fill(){
   while(slot<n&&seq===version){
     const index=slot++;
     while(next<candidates.length&&seq===version&&Date.now()<deadline&&!stats.outage){
       const h=candidates[next++],u=await loadCard(h,byId.get(h),deadline,stats);
       if(seq!==version)return;
       checked++;
       if(u===again){
         stats.failed=true;
         if(++errors>=6)stats.outage=true
       }else{
         errors=0;
         if(u)result[index]=u
       }
       const progress=$('.loading h2');
       if(progress)progress.textContent=stats.outage?'確認済みの候補を集計中…':errors?'プロフィールの取得が遅れています…':'取得 '+result.filter(Boolean).length+' / '+n+'人　'+checked+'人を確認';
       if(result[index])break
     }
   }
 }
 await Promise.all(Array.from({length:Math.min(4,n)},fill));
 if(seq===version&&!result.length&&stats.wait&&stats.wait<=18&&!stats.retried&&Date.now()+stats.wait*1000+5000<deadline){
   const progress=$('.loading h2');
   if(progress)progress.textContent='取得制限中。約'+stats.wait+'秒後に自動再試行…';
   stats.retried=true;
   const until=Date.now()+stats.wait*1000+250;
   await new Promise(resolve=>{
     const timer=setTimeout(resolve,until-Date.now());
     operation?.signal.addEventListener('abort',()=>{clearTimeout(timer);resolve()},{once:true})
   });
   if(seq!==version)return [];
   stats.wait=0;stats.deadline=deadline;
   return pullProfiles(ids,rows,n,seq,stats)
 }
 stats.outage||=seq===version&&Date.now()>=deadline;
 return seq===version?result.filter(Boolean):[]
}
const naming=new Set();
function nameProgress(){
 const n=drawn.filter(d=>data.box[d.h]?.pendingTitles).length;
 return n?'技名取得中 '+n+'枚':drawn.filter(d=>data.box[d.h]).length+'枚獲得'
}
async function fillNames(card){
 const h=card.uid;
 let result;
 for(let attempt=0;attempt<2;attempt++){
   try{
     const r=await fetch('/api/titles?id='+encodeURIComponent(account(card))+'&xid='+encodeURIComponent(card.xid||'')+(card.deepTitles||card.discoveryPost?'&deep=1&exclude='+encodeURIComponent(card.discoveryPost||''):''),{signal:AbortSignal.timeout(33000),cache:'no-store'});
     if(r.ok){result=await r.json();break}
     if(r.status<500)break
   }catch{}
   if(!attempt)await new Promise(resolve=>setTimeout(resolve,800))
 }
 const u=data.box[h];
 if(!u?.pendingTitles||account(u)!==account(card))return;
 const slots=slotList(u),seen=new Set(slots.filter((a,i)=>u.edit?.[i]).map(a=>a.name)),ids=new Set(),choices=[];
 for(const t of [...(result?.titles||[]),...(result?.phrases||[]),...u.titles,...(u.phrases||[])]){
   if(!t?.title||(u.discoveryPost&&u.discoveryPost===String(t.id))||seen.has(t.title)||ids.has(t.id))continue;
   seen.add(t.title);ids.add(t.id);choices.push(t)
 }
 const titles=slots.map((a,i)=>u.edit?.[i]?null:choices.shift()||null);
 const names=slots.map((a,i)=>u.edit?.[i]?a.name:titles[i]?.title||a.standard);
 const next=snapshot({...u,titles,phrases:choices.slice(0,14),fixed:{...u.fixed,names}},u.serial,u.day);
 delete next.pendingTitles;delete next.discoveryPost;delete next.deepTitles;
 data.box[h]=next;save();
 const progress=$('#nameProgress');
 if(progress)progress.textContent=nameProgress();
 if(modal.open&&modal.querySelector('[data-naming="'+h+'"]')){
   const y=modal.querySelector('section').scrollTop;
   info(next);modal.querySelector('section').scrollTop=y
 }
}
function queueNames(){
 for(const u of owned()){
   if(naming.size>=3)break;
   if(!u.pendingTitles||naming.has(u.uid))continue;
   naming.add(u.uid);
   fillNames(u).finally(()=>{naming.delete(u.uid);queueNames()})
 }
}
let drawLabel='';
function beginLoading(message){
 operation=new AbortController();
 loading=true;modal.close();screen='home';render();
 $('.home').innerHTML='<div class="loading"><div class="charging"></div><h2>'+message+'</h2><div class="row">'+btn('cancel','キャンセル','sub')+btn('battle','バトルへ','action blue')+'</div></div>';
 return ++version
}
function recover(seq){
 if(seq!==version)return;
 cancelLoading();go('home');toast('取得を中断しました。もう一度引けます')
}
async function draw(n,id='',sample=false){
 if(loading)return;
 if(id&&!/^[a-zA-Z0-9_]{1,15}$/.test(id)){toast('英数字と _ で15文字以内のIDを入力');return}
 const price=id?5:!sample&&data.mode===customMode?n:0;
 if(data.coins<price)return dialog('Xコイン不足','<p>必要 '+price+' X　所持 '+data.coins+' X</p>'+btn('story','ストーリーへ','action yellow')+btn('chooseMode:-1','無料モード','sub'));
 const group=id?'direct':'normal',left=secondsLeft(group);
 if(left){toast('あと'+left+'秒で引けます');refreshClocks();return}
 const deadline=Date.now()+(id||n===10?60000:10000);
 const seq=beginLoading('アカウント抽選中…');
 try{
 await resolveDraw(n,id,sample,seq,group,deadline)
 }catch{recover(seq)}
}
async function resolveDraw(n,id,sample,seq,group,deadline){
 const stats={direct:!!id,keyword:!id&&!sample&&data.mode===customMode};
 let ids=[],label='',rows=[],limited=false;
 if(id){ids=[id];label='ID指定'}
 else if(sample){ids=mix(pool).slice(0,n).map(x=>x.handle);label='お試し'}
 else{
   const mode=data.mode===-1?Math.floor(Math.random()*modeList.length):data.mode;
   const custom=mode===customMode;
   label=custom?'「'+data.keyword+'」':modeList[mode][1];
   $('.loading h2').textContent=label+'の投稿を検索中…';
   try{
     const r=await fetch(custom?'/api/recent?keyword='+encodeURIComponent(data.keyword):'/api/recent?mode='+mode,{cache:'no-store',signal:limitSignal(12000)});
     if(!r.ok)throw Error();
     const v=await r.json();
     if(v.mode!==undefined&&v.mode!==mode)throw Error();
     stats.empty=v.status==='empty';
     ids=orderCandidates(v.handles||[]);
     rows=v.rows||[];
     limited=!custom&&mode<6&&!v.dynamic;
   }catch{}
 }
 if(seq!==version)return;
 let list=[];
 if(sample)list=ids.map(h=>pool.find(u=>u.handle===h));
 else if(ids.length){
    $('.loading h2').textContent=id?'プロフィールを確認中…':ids.length+'人から抽選中…';
    list=await pullProfiles(ids,rows,n,seq,stats);
 }
 if(seq!==version)return;
 loading=false;operation=null;
 if(!list.length){
   render();
   const wait=stats.wait?'プロフィール取得の回数制限中です。約'+stats.wait+'秒後にもう一度試してね。':'';
   if(id){
     search(id,wait||(stats.off?'公開対象外のアカウントです。':stats.failed?'取得先が混雑しているか、通信が途切れました。少し待って再試行してね。':'公開プロフィールを確認できませんでした。表示名ではなく @ から始まるIDを確認してね。'));
     return
   }
   if(data.mode===customMode&&stats.empty&&!ids.length){
     dialog('該当する投稿がありません','<p>「'+esc(data.keyword)+'」を含む最近の公開投稿が見つかりませんでした。待ち時間なしで引き直せます。</p><div class="row">'+btn('keyword','言葉を変える','action blue')+btn('choose','モード変更','sub')+'</div>');return
   }
   const why=wait||(!ids.length
     ?stats.empty?'検索語を変えても公開投稿が見つかりませんでした。':'投稿検索に接続できませんでした。'
     :stats.failed||stats.outage?'投稿者は見つかりましたが、プロフィールの取得が遅れています。':'候補の中に公開プロフィールを確認できる人がいませんでした。');
   dialog('抽選を完了できませんでした','<p>'+why+' 今回のクールタイムはありません。</p><div class="row">'+btn('pull'+n,'再試行','action yellow')+btn('choose','モード変更','sub')+'</div>');return
 }
 data.coins-=id?5:stats.keyword?list.length:0;
 drawn=[];drawLabel=label+(limited?'（関連語）':'');justRemoved=null;
 for(const raw of list){
  const author=account(raw),first=!owned().some(v=>account(v)===author);
  const {fixed,limit,tickets,edit,loot,unique, ...base}=raw;
  const special=!id&&!sample?rareRoll():0;
  if(special)base.unique=special;
  const when=Date.now(),sums=card(base,when).seeds;
  const drawIds=[draftNumbers(sums.slice(0,3)),draftNumbers(sums.slice(3))];
  const u=snapshot({...base,drawIds,priorities:[2,2,2]},++data.draws,when),h=u.uid;
  data.box[h]=u;
  drawn.push({h,author,new:first});
 }
 rebuildTeam();
 if(!sample)data.history100=data.history100.concat(drawn.map(d=>d.author)).slice(-100);
 data.cooldowns??={};data.cooldowns[group]=deadline;
 save();go('result');revealDraw();setTimeout(queueNames,0);ding(760,.2);setTimeout(()=>ding(1140,.3),140);
 const prized=drawn.map(d=>data.box[d.h]).filter(rareId);
 if(prized.length){
  toast(prized.map(v=>rareSymbol(v)+rareLabel(v)+'個体').join(' ・ ')+' 出現！');
  [784,988,1175,1568].forEach((f,i)=>setTimeout(()=>ding(f,.29),320+i*95))
 }else if(drawn.length<n)toast('公開プロフィールを確認できた'+drawn.length+'人を入手');
}
const failedImages=new Set();
const mon=u=>u.handle.replaceAll('_','').slice(0,2).toUpperCase();
function avatar(u){
 const hue=[...u.handle].reduce((n,c)=>n*33+c.charCodeAt(0),1)%360;
 const src=u.avatar||(u.live?'':'https://unavatar.io/x/'+u.handle+'?fallback=false');
 return '<div class="avatar'+rareClass(u)+'" style="--h:'+hue+'"><span>'+esc(mon(u))+'</span>'+(!src||failedImages.has(src)?'':'<img alt="" referrerpolicy="no-referrer" src="'+esc(src)+'" onerror="failedImages.add(this.getAttribute(&quot;src&quot;));this.remove()">')+'</div>'
}
function title(t,side=''){return '<div class="heading"><h2>'+t+'</h2>'+side+'</div>'}
function result(){
 const left=drawn.filter(d=>!d.dropped&&Object.hasOwn(data.box,d.h));
 const row=left.map((d,i)=>{
   const u=data.box[d.h];
   return '<div class="reveal" style="--c:'+colors[u.rarity]+';--i:'+i+'">'+btn('info:'+d.h,'<span class="grade">'+rareSymbol(u)+grades[u.rarity]+'</span><small>'+(rareLabel(u)||(d.new?'NEW':'#'+u.serial))+'</small>'+avatar(u)+'<b>'+esc(u.name)+'</b><span>@'+esc(u.handle)+'</span>','tile'+rareClass(u))+actionIcon('trash:'+d.h,'1枚捨てる　'+esc(u.name),'trash','bin')+'</div>'
 }).join('');
 return title(esc(drawLabel)+' <small id="nameProgress">'+nameProgress()+'</small>' ,justRemoved?btn('undoDrop','元に戻す','sub'):btn('home','戻る','sub'))+
 '<div class="scroll results '+(left.length===1?'solo':'')+'">'+(row||'<p>カードはありません</p>')+'</div><div class="row">'+btn(drawLabel==='お試し'?'sample10':'pull10','もう10連','sub')+btn('team',ico('team')+'編成','action blue')+btn('battle',ico('battle')+'バトルへ','action yellow')+'</div>'
}
function empty(){return '<div class="empty"><div class="ball"></div><h2>最初の仲間を引こう</h2>'+btn('pull10','10連ガチャ','action yellow')+'</div>'}
function sorted(q=''){
 q=parseHandle(q)||q.normalize('NFKC');
 return owned().filter(u=>(u.name+' @'+u.handle).toLowerCase().includes(q.toLowerCase().trim())).sort((a,b)=>sort==='new'?b.serial-a.serial:sort==='name'?a.name.localeCompare(b.name,'ja'):b[sort]-a[sort])
}
function sortField(){
 return '<select aria-label="並び順" id="sort">'+['新着順','名前順','攻撃順','防御順','知力順','HP順','速さ順'].map((t,i)=>{let v=['new','name','atk','def','int','hp','spd'][i];return '<option value="'+v+'" '+(v===sort?'selected':'')+'>'+t+'</option>'}).join('')+'</select>'
}
let albumPage=0,albumOrder='new',moveType='all',moveQuery='';
const normalizeText=s=>String(s).normalize('NFKC').toLowerCase().trim();
function collectionItems(){
 const q=normalizeText(parseHandle(filter)||filter);
 const words=normalizeText(moveQuery).split(/\s+/).filter(Boolean);
 const items=owned().filter(u=>{
   if(q&&!normalizeText(u.name+' @'+u.handle+' '+rareLabel(u)).includes(q))return false;
   if(!words.length)return true;
   const list=moveType==='active'?u.skills:moveType==='passive'?u.pass:slotList(u);
   const special=rarePower(u);
   if(special&&(moveType==='active'?!special.passive:moveType==='passive'?special.passive:true))return [...list,special].some(matches);
   return list.some(matches);
   function matches(a){
     const text=normalizeText(a.name+' '+a.standard+' '+a.desc+' '+a.tags.join(' ')+' '+grades[a.rank]);
     return words.every(w=>/^#?\d+$/.test(w)?a.id===Number(w.replace('#','')):text.includes(w))
   }
 });
 return items.sort((a,b)=>{
   const key=albumOrder.replace(/Asc$/,'');
   if(key==='special')return rareId(b)-rareId(a)||b.serial-a.serial;
   if(key==='skills'||key==='pass')return a[key][0].name.localeCompare(b[key][0].name,'ja')||b.serial-a.serial;
   const d=key==='name'?a.name.localeCompare(b.name,'ja'):key==='old'?a.serial-b.serial:key==='new'?b.serial-a.serial:b[key]-a[key];
   return (albumOrder.endsWith('Asc')?-d:d)||b.serial-a.serial
 })
}
function albumContents(){
 const items=collectionItems(),pages=Math.max(1,Math.ceil(items.length/6));
 albumPage=Math.max(0,Math.min(albumPage,pages-1));
 const cards=items.slice(albumPage*6,albumPage*6+6).map(u=>
   '<button class="albumCard'+rareClass(u)+'" style="--tone:'+colors[u.rarity]+'" data-a="info:'+cardId(u)+'" aria-label="'+esc(u.name)+' @'+esc(u.handle)+' #'+u.serial+'">'+
   avatar(u)+'<b>'+rareSymbol(u)+esc(u.name)+'</b><small>#'+u.serial+'</small></button>').join('');
 const arrow=(delta,label,disabled)=>'<button data-a="album:'+delta+'" aria-label="'+label+'" '+(disabled?'disabled':'')+'>'+ico('right')+'</button>';
 return '<div class="albumGrid">'+(cards||'<div class="noCards">該当するカードなし'+btn('clearAlbum','条件をクリア','sub')+'</div>')+'</div>'+
 '<div class="albumPager">'+arrow(-1,'前のページ',albumPage===0)+'<span aria-live="polite"><b>'+(albumPage+1)+'</b> / '+pages+'　<small>'+items.length+'枚</small></span>'+arrow(1,'次のページ',albumPage+1===pages)+'</div>'
}
function albumSort(){
 const opts=[['new','新着順'],['old','古い順'],['special','特別個体順'],['name','名前順'],['skills','技1の名前順'],['pass','パッシブ1の名前順']];
 for(const [key,label] of [['rarity','レア度'],['limit','凸数'],['atk','攻撃'],['def','防御'],['int','知力'],['hp','HP'],['spd','速さ']]){
   opts.push([key,label+' ↓'],[key+'Asc',label+' ↑'])
 }
 return '<select id="albumSort" aria-label="コレクションの並び替え">'+opts.map(([k,label])=>'<option value="'+k+'" '+(albumOrder===k?'selected':'')+'>'+label+'</option>').join('')+'</select>'
}
function moveFilter(){
 dialog('技で絞り込み','<div class="moveFilter"><select id="moveType" aria-label="技の種類">'+[['all','スキル・パッシブ'],['active','スキルのみ'],['passive','パッシブのみ']].map(([v,t])=>'<option value="'+v+'" '+(moveType===v?'selected':'')+'>'+t+'</option>').join('')+'</select>'+
 '<input type="search" id="moveQuery" aria-label="技名・効果・番号" placeholder="技名・効果・番号" value="'+esc(moveQuery)+'"><p>投稿由来の名前や元の技名でも検索できます。例「回復」「#123」</p><div class="row">'+btn('clearMove','解除','sub')+btn('applyMove','適用','action blue')+'</div></div>')
}
function box(){
 return title('コレクション <small>'+owned().length+'枚</small>',justRemoved?btn('undoDrop','元に戻す','sub'):'')+(owned().length?
 '<div class="filters"><label>'+ico('search')+'<input id="filter" type="search" placeholder="名前・ID" aria-label="名前・IDで検索" value="'+esc(filter)+'"></label>'+
 btn('moveFilter',moveQuery?'技：'+esc(moveQuery):'技で絞る',moveQuery?'filterOn':'')+albumSort()+'</div><div class="album">'+albumContents()+'</div>':empty())
}
const pos=i=>(i<2?'前衛':'後衛')+' '+(i%2+1);
function slot(u,i,edit=false){
 return btn(edit?'slot:'+i:'info:'+cardId(u),u?avatar(u)+'<div><b>'+esc(u.name)+'</b><small>'+(u.rental?'貸出　':'')+rolesOf(u)[0]+'　HP '+u.hp+'</small></div>':ico('more')+'空き','slot '+(i<2?'front':'back')+(edit&&focusSlot===i?' sel':''))
}
function formation(list,edit=false){
 return '<div class="formation">'+[0,2].map(i=>'<div class="rank"><h3>'+ico(i?'down':'up')+(i?'後衛':'前衛')+'</h3>'+[i,i+1].map(k=>slot(list[k],k,edit)).join('')+'</div>').join('')+'</div>'
}
function team(){
 return title('編成 <small>'+data.team.length+' / 4</small>',justRemoved?btn('undoDrop','元に戻す','sub'):btn('battle',ico('battle')+'バトルへ','action yellow'))+
 formation(teamCards(),true)+'<div class="teamLinks">'+btn('plans','作戦・おまかせ編成','sub')+'<small>'+esc(labels(teamCards()).join(' ・ ')||'連携を探す')+'</small></div>'+'<div class="benchhead"><h3>'+(focusSlot<0?'入れ替える枠を選択':pos(focusSlot)+' と交代する相手を選択')+'</h3>'+sortField()+'</div>'+
 '<div class="bench scroll">'+(sorted().map(u=>{
 const i=data.team.indexOf(cardId(u));
 return '<div class="reserve">'+btn('swap:'+cardId(u),'<span>'+(i<0?'控え':pos(i))+'</span><b>'+esc(u.name)+' <small class="serial">#'+u.serial+'</small></b><small>HP '+u.hp+'　攻 '+u.atk+'　防 '+u.def+'</small>',i<0?'':'deployed')+actionIcon('info:'+cardId(u),'詳細　'+esc(u.name),'info')+'</div>'
 }).join('')||btn('home','ガチャで入手','action blue'))+'</div>'
}
function swap(h){
 const from=data.team.indexOf(h);justRemoved=null;
 if(focusSlot<0){info(data.box[h]);return}
 const same=data.team.findIndex(id=>account(data.box[id])===account(data.box[h]));
 if(from<0&&same>=0&&same!==focusSlot){toast('同じアカウントの枠を選んで交代してね');return}
 if(from>=0)[data.team[from],data.team[focusSlot]]=[data.team[focusSlot],data.team[from]];
 else data.team[focusSlot]=h;
 focusSlot=-1;save();render()
}
function promptDrop(h){
 const u=data.box[h];if(!u)return;
 const last=(rareId(u)?rareBox(u)+'<p>この個体の専用能力は失われます。保管できるのは通常6枠の技だけです。</p>':'')+(data.team.includes(h)?'<p>このカードは編成から外れます。</p>':'');
 dialog('この1枚を捨てる？','<h3>'+esc(u.name)+'</h3><p>@'+esc(u.handle)+'　#'+u.serial+'</p>'+last+'<p>'+levelOf(u)+'凸 ・ 抽選権 '+u.tickets+'回も失います。<br>◆ 欠片 ＋'+shardsFor(u)+' ・ 技 1〜3個を獲得</p><div class="row">'+btn('close','キャンセル','sub')+btn('drop:'+h,'1枚捨てる','danger')+'</div>')
}
function drop(h){
 if(!Object.hasOwn(data.box,h))return;
 const u=data.box[h];
 const chance=Math.random();
 u.loot??=mix([0,1,2,3,4,5]).slice(0,chance<.05?3:chance<.4?2:1);
 const rewards=u.loot.map(i=>piece(slotList(u)[i],i));
 data.shards+=shardsFor(u);data.vault.push(...rewards);
 justRemoved={h,u,team:[...data.team],drawn:drawn.map(d=>({...d}))};
 delete data.box[h];data.team=data.team.filter(x=>x!==h);rebuildTeam();opp=[];
 drawn=drawn.map(d=>d.h===h?{...d,dropped:true}:d);
 save();go(screen);
 dialog('想いの欠片 ＋'+shardsFor(u),wallet()+rewards.map(describe).join('')+'<p>カード詳細の「育成」から移せます。</p><div class="row">'+btn('undoDrop','元に戻す','sub')+btn('close','OK','action blue')+'</div>')
}
function undoDrop(){
 if(!justRemoved)return;
 const {h,u,team,drawn:before}=justRemoved;
 data.shards-=shardsFor(u);data.vault.splice(-u.loot.length);
 Object.defineProperty(data.box,h,{value:u,enumerable:true,configurable:true,writable:true});
 data.team=team;drawn=before;justRemoved=null;opp=[];save();go(screen);setTimeout(queueNames,0)
}
function info(u){
 if(!u)return;
 const h=cardId(u);
 const entries=u.storyEnemy?[['技の基準','固定'],['速さ補正','ID別']]:u.partial?[['プロフィール','未取得'],['直近の投稿への反応',fmt(u.reacts)]]:[['フォロワー',fmt(u.f)],['フォロー',fmt(u.b)],['投稿数',u.posts==null?'未取得':fmt(u.posts)],['メディア',u.m==null?'未取得':fmt(u.m)],['推定反応率',u.er==null?'未取得':u.er+'%'],['FF比',fmt(+u.ratio.toFixed(2))],['開設年月',u.joined.slice(0,7)],['経過',fmt(u.days)+'日']];
 const mine=Object.hasOwn(data.box,h)&&!u.boss&&screen!=='fight'&&!u.rental;
 const content=(items,passive)=>'<section class="'+(passive?'passive':'activeSkills')+'"><h3>'+(passive?'パッシブ':'スキル')+'</h3>'+items.map((a,i)=>
 '<div class="skill"><b><small>'+(a.exclusive&&!a.passive?'B':'#')+a.id+'</small> '+esc(a.name)+'</b>'+
 (a.post&&/^\d{8,21}$/.test(a.post.id)?'<div class="origin">'+esc(a.standard)+' · <a href="https://x.com/i/status/'+a.post.id+'" target="_blank" rel="noopener noreferrer">元の投稿 ↗</a></div>':'')+
 (passive?'':'<div class="skillmeta">MP '+a.cost+' ・ CT '+a.ct+'手'+(mine?'<label>優先度<select aria-label="スキル'+(i+1)+'の優先度" data-user="'+h+'" data-priority="'+i+'">'+[0,1,2,3].map(n=>'<option value="'+n+'" '+(n===priority(u,i)?'selected':'')+'>'+['使わない','低','標準','高'][n]+'</option>').join('')+'</select></label>':'')+'</div>')+
 '<div class="tags">'+powerText(a)+'</div><details><summary>効果と相性</summary><span>'+esc(a.desc)+'</span><small>'+compatibility(a)+'</small></details></div>').join('')+'</section>';
 dialog('カード詳細','<div class="profile">'+avatar(u)+'<div><h2>'+esc(u.name)+'</h2><a href="https://x.com/'+esc(u.handle)+'" target="_blank" rel="noopener noreferrer">@'+esc(u.handle)+'</a></div><b style="color:'+colors[u.rarity]+'">'+(u.storyEnemy?'敵':u.partial?'仮':grades[u.rarity])+(u.serial?' <small>#'+u.serial+'</small>':'')+'</b></div>'+
 rareBox(u)+'<div class="roleLine">'+roleText(u)+'　'+(frontFit(u)?'前衛向き':'後衛向き')+'</div>'+
 '<div class="metrics">'+['hp','atk','def','int','spd'].map((k,i)=>'<div>'+['HP','攻撃','防御','知力','速さ'][i]+' <b>'+u[k]+'</b></div>').join('')+'</div>'+
 (mine?'<div class="growNav">'+btn('grow:'+h,'◆ 育成　'+levelOf(u)+'凸　›','action yellow')+btn('moves:'+h,'技の移動　'+data.vault.length,'sub')+'</div><div class="row manage">'+btn('replace:'+h,data.team.includes(h)?'編成を確認':'編成に入れる','action blue')+btn('trash:'+h,ico('trash')+'捨てる','danger')+'</div>':'')+
 (mine&&u.pendingTitles?'<small data-naming="'+h+'">投稿・返信から技名を取得中…</small>':'')+
 '<div class="skills">'+content(u.skills,false)+content(u.pass,true)+'</div>'+
 (u.arena||u.boss?'':'<details><summary>入手時のデータと抽選値</summary><p>'+new Date(u.day).toLocaleString('ja-JP')+'</p><p>'+entries.map(x=>x.join(' ')).join('　')+'</p><p>スキル　'+u.seeds.slice(0,3).map(fmt).join(' / ')+'<br>パッシブ　'+u.seeds.slice(3).map(fmt).join(' / ')+'</p><p>'+source(u)+'</p></details>'),true)
}
function source(u){if(u.towerEnemy)return '公開投稿から抽選。技と速さはIDや投稿の反応をもとに決定し、能力は階数に応じて調整。';if(u.storyEnemy)return '公開名簿をもとにしたストーリー専用の敵。技はユーザー名（@ID）から算出して固定。能力はステージに応じたゲーム内の値です。';if(u.partial)return 'Yahoo!リアルタイム検索で投稿者を確認。プロフィール未取得のため共通の基礎値を使用。技はアカウントIDの下9桁を3桁ずつ分けた値（IDがなければユーザー名からの計算値）と投稿への反応数から仮決定。入手時の値を保持しています。';return (u.live?'FxTwitterで取得した公開値':'TwStalker掲載の公開値を丸めた参考データ。開設日は月初で計算')+'。'+(u.n?'反応率は確認できた投稿'+u.n+'件の返信・リポスト・いいねの合計を表示数で割った概算。':'反応率不明のため知力はFF比と基礎値から計算。')+(u.posts==null?' 総投稿数が不明のため、メディア投稿頻度・フォロー数・フォロワー数・経過日数とID補正で速さを算出（基礎値'+u.profileSpeed+'）。技の抽選には投稿数を加算しません。':'')+(u.m==null?' メディア数は不明。防御は共通の基礎値87、技の抽選では加算なし。':'')}
function rates(){
 dialog('抽選の仕組み','<details><summary>確定演出を見る ・ 各3パターン</summary><p>実際の入手はありません。</p>'+['SSR','UR','LR','かがやく','エターナル'].map((n,i)=>'<h3>'+n+'</h3><div class="row">'+xShows[i+1].map((name,k)=>btn('demo:'+((i+1)*3+k),name,'sub')).join('')+'</div>').join('')+'</details><h3>特別個体</h3><p>通常・キーワードガチャで1枚ごとに抽選。ID指定とお試しは対象外。</p><div class="rareOdds">'+btn('book:3','✦ かがやく　0.1%','sub radiant')+btn('book:4','∞ エターナル　0.01%','sub eternal')+'</div><p>通常6枠とは別に専用能力を1つ所持。発動は自動でMP不要。継承・再抽選はできません。専用パッシブはパッシブ無効ルールの対象です。</p><details><summary>技のレア度・番号</summary><p>公開数値から決まる1万通りの配分。凸の再抽選にも同じレア率を使用。実際の出現率はアカウントの分布により変わります。</p>'+bands.map((n,i)=>'<p>'+grades[i]+'　#'+((bands[i-1]||0)+1)+'〜'+n+'　'+odds[i]/100+'%</p>').join('')+'</details><h3>次に引けるまで</h3><p>単発は10秒、10連は60秒。通常・キーワード・お試しは共通で、ID指定は別枠で60秒。抽選開始から数え、獲得が0枚なら待ち時間はありません。</p><h3>キーワードガチャ</h3><p>1〜5文字で指定。最近の検索結果を最大100件調べ、本文にその言葉を含む公開投稿の投稿者から抽選します。別の言葉での補充はありません。</p><h3>テーマ別ガチャ</h3><p>1モードにつき基本語20個から4語を組み合わせる4,845通りと、関連語を足した1,000通り以上の検索式を用意。5つの検索で候補が20人未満なら同じモードの単語3つで再検索し、最大200人から抽選します。急上昇とニュースは外部の話題語も使用し、取得できない場合は「関連語」と表示します。</p><p>同じ投稿者をまとめ、直近100枚に含まれない人を優先。検索に出てくる公開アカウントが対象です。最大30秒でプロフィールを確認できた人数だけ獲得し、手持ちからの補充はしません。</p><h3>新規カードのレア度</h3><p>フォロワー300未満はN、300からR、1,000からSR、5,000からSSR、25,000からUR、10万からLR。入手済みのレア度は変わりません。</p><h3>お試しガチャ</h3><p>下記の28件から重複なしで10件を抽選。通常ガチャとは別枠です。</p><div class="row">'+btn('sample10','お試し10連','action yellow')+'</div><div class="roster">'+pool.map(u=>'<div><a href="https://x.com/'+u.handle+'" target="_blank" rel="noopener noreferrer">@'+u.handle+'</a><small>'+esc(u.name)+'</small></div>').join('')+'</div>')
}
function parseHandle(value){
 const input=value.normalize('NFKC').replace(/[\u200b-\u200f\ufeff]/g,'').trim();
 const match=input.match(/^(?:https?:\/\/)?(?:(?:mobile|www|m)\.)?(?:x|twitter)\.com\/@?([a-z0-9_]{1,15})(?:\/status\/\d+)?\/?(?:[?#].*)?$/i);
 const h=match?match[1]:input.replace(/^@\s*/,'');
 return /^[a-z0-9_]{1,15}$/i.test(h)?h.toLowerCase():''
}
function search(value='',error=''){
 dialog('ID指定で入手　5 X','<p>Xのユーザー名かプロフィールURLを入力</p><form id="idLookup"><input autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" required maxlength="2048" placeholder="@Nintendo" aria-label="Xユーザー名" value="'+esc(value)+'"><button type="submit" class="action yellow">'+(error?'再試行':'入手')+'</button></form><p role="alert" id="idError">'+esc(error)+'</p><p>公開プロフィールを確認できた本人だけを追加します。</p>');
 const input=modal.querySelector('input');input.focus();if(error)input.select()
}
let bookTab=0,bookQ='',bookPage=0;
function book(tab=0){
 bookTab=tab;bookQ='';bookPage=0;
 dialog('技図鑑','<div class="booknav">'+[0,1,2,3,4].map(i=>btn('book:'+i,['スキル 1500','パッシブ 1500','ボス 600','✦ かがやく 250','∞ エターナル 150'][i],'sub '+(i===tab?'chos':''))).join('')+'<input type="search" id="query" placeholder="番号・名前・効果" aria-label="技を検索"></div><div class="booklist"></div><div class="pagenav"></div>',true);
 $('#query').oninput=e=>{bookQ=e.target.value.trim().toLowerCase();bookPage=0;showBook()};showBook()
}
function showBook(){
 const all=Array.from({length:[1500,1500,600,250,150][bookTab]},(_,i)=>bookTab>=3?rarePower({unique:i+1+(bookTab===4?250:0),name:'〇〇'}):bookTab===2?bossArt(i+1):ability(i+1,!!bookTab));
 const results=all.filter(a=>!bookQ||String(a.id)===bookQ.replace(/^[#b]/,'')||(!/^#?\d+$/.test(bookQ)&&(a.name+a.desc+a.tags.join(' ')+grades[a.rank]).toLowerCase().includes(bookQ)));
 const known=bookTab>=3?new Set(owned().filter(v=>rareId(v)&&(rareId(v)>250)===(bookTab===4)).map(v=>rarePower(v).id)):new Set(owned().flatMap(u=>u[bookTab?'pass':'skills'].map(x=>x.id)));
 const pages=Math.max(1,Math.ceil(results.length/10));
 bookPage=Math.min(pages-1,Math.max(bookPage,0));
 $('.booklist').innerHTML=results.slice(bookPage*10,bookPage*10+10).map(a=>'<div class="skill"><b><small>'+(bookTab===2?'B':'#')+a.id+'</small> '+(bookTab===4?a.crest+'・'+a.effect:a.name)+(bookTab===1||bookTab>=3?'':'　<small>MP '+a.cost+' ・ CT '+a.ct+'手</small>')+(bookTab!==2&&known.has(a.id)?' <small>所持</small>':'')+'</b><div class="tags">'+powerText(a)+'</div><span>'+a.desc+'</span>'+(bookTab>=3?btn('rareTrial:'+(a.id+(bookTab===4?250:0)),ico('play')+'貸出で試す','sub tryRare'+(bookTab===4?' eternal':' radiant')):'')+'</div>').join('')||'<p>該当する技がありません</p>';
 $('.pagenav').innerHTML=btn('page:-1','前へ','sub',!bookPage)+'<small>'+results.length+' 件　'+(bookPage+1)+' / '+pages+'</small>'+btn('page:1','次へ','sub',bookPage>=pages-1);
 modal.querySelector('section').scrollTop=0
}
function sharing(){
 dialog('友達と遊ぶ','<p>このURLを送ると、友達もログインなしで遊べます。アリーナでは友達コードで対戦できます。集めたカードは各ブラウザに保存されます。</p><input readonly id="link" aria-label="ゲームのURL" value="'+esc(location.origin+'/')+'"><div class="row">'+btn('copy','URLをコピー','action blue')+'</div>')
}

function compatibility(a){
 if(a.exclusive)return 'ボス専用';
 if(!a.passive&&[7,8].includes(a.type))return statusList[a.element]+'付与 × '+burstList[a.element];
 return '相性　'+(a.tags.includes('回復')?'防御・挑発':a.tags.includes('防御')?'回復・反撃':a.tags.includes('妨害')?'加速・追撃':'刻印・強化')
}
function help(){
 dialog('遊び方','<h3>集める</h3><p>ガチャで集めた最初の4人を自動編成。同じ人を引いても別のカードとして保存。能力と技名は入手時に固定し、同じ人はチームに1枚までです。名前を押すと詳細、スキル優先度、捨てる操作が開きます。</p>'+
 '<details><summary>Xコインと交換券</summary><p>最初に30 X。通常モードは無料。キーワードは入手1枚につき1 X、ID指定は5 X。取得できなければ消費しません。連勝の塔・ストーリー・毎日のボスで補充できます。特技とパッシブの交換券はストーリーの偶数ステージで交互に手に入ります。</p></details><details><summary>投稿が技名になる条件</summary><p>獲得後に本人の公開投稿・返信を20件まで確認し、異なる候補が6個未満で続きがあれば、さらに20件まで確認します。反応数に関係なくランダム抽選し、検索時の投稿も不足分に使います。スキルとパッシブに投稿中の短いフレーズを12文字以内で交互に割り振り、足りない分は通常名になります。名前だけが変わり、効果は図鑑と共通です。</p></details>'+
 '<details><summary>限界突破・技の移動</summary><p>カード詳細の育成から同じIDのカードか想いの欠片を使って、最大20凸まで強化。1凸で全能力＋5%と技の抽選権1回。捨てたカードの技は同じ種類の枠へ移せます。</p></details><h3>前衛と後衛</h3><p>編成で枠を押し、交代相手を選択。通常攻撃は生きている前衛を優先します。後衛を狙う技や列を貫く技もあります。4人未満なら不足分を借りて練習できます。</p>'+
 '<h3>自動戦闘</h3><p>速さに応じて水色のゲージが伸び、1,000で行動。緑はHP。全滅させると勝利。61手目から攻撃が強まり、81手目から回復が減少。通常100手、ボス160手で残りHP割合を比較します。前衛は被ダメージを10%軽減し、後衛は状態付与を10%回避。NとRはUR以上に与ダメージ＋15%。</p>'+
 '<details><summary>スキルとパッシブ</summary><p>各3つ。スキルはMPと再使用までの待ち時間（CT）が必要です。CTは自分の手番で減ります。作戦室で方針と行動条件を設定。個別条件を上から判定し、指定がなければ優先度と状況で判断します。MPは毎手1、通常攻撃で追加2、防御で追加3回復。弱体中でもパッシブは発動します。</p></details>'+
 '<details><summary>ストーリーと連勝の塔</summary><p>ストーリーは公開名簿（Wikidata、ツイナビなど）から選んだ2,000アカウントで構成。各チームを同じ強さで36戦ずつ試し、勝ちにくい順に終盤へ配置。塔は最近の公開投稿から抽選。実在の人物・団体とは無関係の非公式ゲームです。</p></details><details><summary>能力と保存</summary><p>攻撃はフォロワー数、防御はメディア数、知力は反応率とFF比、HPはフォロワー数と経過日数、速さは投稿頻度から計算。総投稿数が不明なら、メディア投稿頻度やフォロー数、フォロワー数、経過日数とID補正で決まります。投稿数などから計算した抽選値を1万周期で番号に変換。同系統は同レア内で次へ。技名は投稿から抽選し、効果は技番号で固定。</p><p>このブラウザに保存。能力はゲーム専用の数値です。非公式作品。<a href="/license" target="_blank">MIT License</a></p></details>')
}
// Tactical setup is optional. Defaults let a player start immediately.
const dateKey=()=>Math.floor((Date.now()+32400000)/86400000);
const dayRule=()=>statMix(dateKey())%gameRules.length;
const powerText=a=>(a.exclusive?'':'<em class="tier" style="color:'+colors[a.rank]+'">'+grades[a.rank]+'</em> ')+a.tags.map(x=>'<i class="tag">'+esc(x)+'</i>').join(' ');
const roleText=u=>rolesOf(u).join(' / ');
const frontFit=u=>rolesOf(u).some(x=>['タンク','反撃'].includes(x))||u.def>u.int*1.2;
const costOf=team=>team.reduce((s,u)=>s+u.rarity+1,0);
const ruleOK=(v,i)=>i===1?v.rarity<2:i===9?v.f<1000:true;
const selectBox=(id,list,value)=>'<select aria-label="'+id+'" id="'+id+'">'+list.map((v,i)=>'<option value="'+i+'" '+(value===i?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select>';
function labels(team){
 const all=team.flatMap(c=>c.skills),set=new Set();
 for(const a of all)if(a.type===7&&all.some(t=>t.type===8&&t.element===a.element))set.add(statusList[a.element]+burstList[a.element]);
 const pair=team.map(u=>({roles:rolesOf(u)}));
 for(let i=0;i<2&&i<team.length;i++){const link=linkName(pair[i],pair[i+2]);if(link)set.add(link)}
 return [...set]
}
function autoTeam(type){
 const candidates=owned().filter(v=>type!==4||ruleOK(v,dayRule())),chosen=[];
 for(let i=0;i<4;i++){
  let best,value=-1;
  for(const c of candidates){
   if(chosen.some(v=>key(v)===key(c)))continue;
   if(type===5&&costOf(chosen)+c.rarity+1+3-i>12)continue;
   const tags=rolesOf(c);
   const benefit=labels(chosen.concat(c)).length;
   const score=(rareId(c)>250?220:rareId(c)?135:0)+((i<2)===frontFit(c)?125:0)+c.hp*.1+c.def*(type===2?2:.5)+c.atk*(type===1?2:.6)+c.int*.45+c.spd*.4+benefit*(type===3?500:90)+(!chosen.some(v=>rolesOf(v).includes('回復'))&&tags.includes('回復')&&type!==1?140:0);
   if(score>value){best=c;value=score}
  }
  if(best)chosen.push(best)
 }
 if(!chosen.length||type>=4&&chosen.length<4){toast('条件に合うメンバーが足りません');return}
 data.team=chosen.map(cardId);opp=[];save();go('team');toast('編成を変更しました')
}
function planPanel(){
 const team=teamCards(),links=labels(team);
 const partial=team.flatMap(c=>c.skills).find(a=>a.type===7&&!team.some(u=>u.skills.some(t=>t.type===8&&t.element===a.element)));
 if(partial)links.push(burstList[partial.element]+'があれば連携')
 dialog('作戦室','<p>編成コスト '+costOf(team)+' ／ 制限リーグは12まで</p><div class="choices">'+['おまかせ','火力重視','耐久重視','連携重視','日替わり用','コスト12'].map((s,i)=>btn('auto:'+i,s,'sub')).join('')+'</div>'+
 '<h3>相互フォロー・コンボ</h3><p>'+esc(links.join('　')||'付与と爆発を同じ状態でそろえよう')+'</p>'+
 '<div class="setting"><label>作戦'+selectBox('strategy',plans,data.strategy||0)+'</label><label>バズ技'+selectBox('ultimate',supers,data.ultimate||0)+'</label><label>発動'+selectBox('timing',timings,data.timing||0)+'</label></div>'+
 '<p>ゲージ100で自動発動。変更は自動保存。</p><details><summary>必殺技の効果</summary>'+supers.map((s,i)=>'<p>'+s+'　'+['敵全体に70＋炎上','全員の行動ゲージ＋460','3手の攻撃強化と追撃','倒れた1人をHP55%で蘇生','全員に防壁210','敵全員の強化解除と攻防低下','敵の状態異常を拡散','全員のCTを解消しMP全回復'][i]+'</p>').join('')+'</details><h3>行動条件を編集</h3>'+team.map(v=>btn('ai:'+v.uid,esc(v.name)+'　'+roleText(v),'planrow')).join('')+btn('close','完了','action blue'))
}
function aiPanel(h){
 const u=data.box[h];if(!u)return;
 const names=u.skills.map((a,i)=>(i+1)+' '+a.name).concat(['防御','通常攻撃']);
 dialog('個別AI','<p>'+esc(u.name)+'　上から判定。使えない技は飛ばします。</p>'+Array.from({length:5},(_,i)=>'<div class="ifrow">'+selectBox('cond'+i,testsAI,u.rulesAI?.[i]?.[0]||0)+selectBox('slot'+i,names,u.rulesAI?.[i]?.[1]||0)+'</div>').join('')+btn('aiSave:'+h,'条件を保存','action yellow'))
}
function menuCard(k,caption,body,icon){
 return btn(k,'<b>'+ico(icon)+'</b><span>'+caption+'<small>'+esc(body)+'</small></span>','modeTile')
}
function battleHub(){
 const team=teamCards(),link=labels(team);
 return title('バトル <small>'+data.wins+'勝</small>','<div class="fxHub">'+(visuals?btn('theater','演出','sub'):'')+btn('plans','作戦室','sub')+'</div>')+
 '<div class="battleMenu scroll"><div class="deckStrip">'+btn('team',team.map(v=>avatar(v)).join('')+'<span>編成 '+team.length+'/4</span>','deckTeam')+'<small>'+esc(plans[data.strategy||0])+' ・ '+esc(supers[data.ultimate||0])+'</small></div>'+
 '<div class="modeTiles">'+menuCard('story','ストーリー',data.story+' / 500　敵2,000人','book')+
 menuCard('tower','連勝の塔','第 '+(data.run?.floor||1)+' 階　最高 '+data.best+' 連勝','up')+
 menuCard('summit','全国ランキング','連勝の塔　TOP 50','trophy')+menuCard('boss','今日のトレンドボス',data.bossWin===dateKey()?'本日撃破済み':'初回撃破 ＋15 X','trophy')+
 menuCard('duel','フリーバトル',link.join(' ・ ')||'4 vs 4　CPU対戦','battle')+
 menuCard('daily','今日の特殊ルール',gameRules[dayRule()],'swap')+
 menuCard('ladder:0','アリーナ','ランキング・友達と模擬戦','team')+
 menuCard('replay','リプレイ',data.replay?'前回のアリーナ戦':'対戦後に記録','play')+'</div>'+
 '<p class="hint">初めてなら「作戦室」でおまかせ編成</p></div>'
}
function startMode(mode,enemy,opt={}){
 prepareParty();
 if(mode==='daily'&&party.some(v=>!ruleOK(v,dayRule())||v.rental&&[1,9].includes(dayRule()))){
  dialog('編成条件','<p>'+gameRules[dayRule()]+'に合う手持ち4枚で挑戦してね。</p>'+btn('auto:4','条件に合わせて編成','action blue'));return
 }

 if(!enemy){reroll();enemy=opp}
 if(mode==='daily'&&[1,9].includes(dayRule())){
  const list=mix(uniqueAuthors([...owned(),...pool.map(v=>card(v))].filter(v=>ruleOK(v,dayRule()))));
  enemy=list.slice(0,4)
 }
 if(mode==='daily'&&dayRule()===6){
  const reset=v=>{const core=card(v,v.day,[]);return {...v,bases:Object.fromEntries(growthStats.map(k=>[k,boost(core[k],levelOf(v))]))}};
  party=party.map(reset);enemy=enemy.map(reset)
 }
 const own=party.map(v=>({...v,strategy:data.strategy||0,timing:data.timing||0,ultimate:data.ultimate||0}));
 const cards=own.concat(enemy);
 launch(cards,{...opt,mode,day:dateKey(),seed:Math.floor(Math.random()*4294967296)})
}
function rareTrial(unique){
 if(!rareId({unique}))return;
 const cards=pool.slice(0,8).map((raw,i)=>({...card(raw),rental:true,unique:i?0:unique}));
 launch(cards,{mode:'rareTrial',unique,seed:Math.floor(Math.random()*4294967296)})
}
function launch(cards,opt){
 if(battle)clearTimeout(battle.timer);
 battle=createBattle(cards,opt);battle.practice=!['arena','replay'].includes(opt.mode)&&cards.slice(0,4).some(u=>u.rental);
 battle.startCards=cards;
 visuals?.stop();screen='fight';modal.close();fight();planTick();visuals?.battle(battle,false,data.sound?audio:null,effectMode(),data.speed)
}
function rematch(){
 const b=battle,m=b.opt.mode;
 if(m==='rareTrial')return rareTrial(b.opt.unique);
 if(m==='tower')return towerMenu();
 if(m==='story')return storyMenu(b.opt.stage+(b.result?0:1));
 if(m==='arena'||m==='replay')return replayMatch();
 if(m==='boss')return openBoss();
 if(m==='daily')return startMode('daily',null,{rule:dayRule()});
 startFight()
}
function settle(b){
 if(b.paid)return;b.paid=true;
 const o=b.opt;
 if(['arena','replay','rareTrial'].includes(o.mode)||b.practice)return;
 if(!b.result)data.wins++;
 let gain=0;
 if(o.mode==='tower'){
  const r=data.run;
  if(!r||r.floor!==o.floor||!r.pending)return;
  if(!b.result){
   data.queue.push({id:r.id,n:r.floor,team:r.pending.team});delete r.pending;
   data.best=max(data.best,r.floor);
   if(r.floor%5===0&&r.floor>data.milestone){gain=10;data.milestone=r.floor}
   r.floor++;syncWins()
  }else{gain=r.floor-1;data.run=null}
 }
 if(!b.result&&o.mode==='story'&&o.stage===data.story+1){
  data.story++;const prize=storyPrize(o.stage);gain=prize.x;
  if(prize.ticket){data.ticketsX[prize.ticket-1]++;b.ticket=prize.ticket}
 }
 if(!b.result&&['boss','daily'].includes(o.mode)&&data[o.mode+'Win']!==o.day){
   data[o.mode+'Win']=o.day;b.reward=o.mode==='boss'?12:5;data.shards+=b.reward;
   if(o.mode==='boss')gain=15
 }
 data.coins+=gain;b.coins=gain;save()
}
async function summitRequest(entry){
 const res=await fetch('/api/tower',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token:playerToken(),entry}),signal:AbortSignal.timeout(12000)});
 if(!res.ok)throw Error('通信エラー');return res.json()
}
let syncing;
function syncWins(){
 if(!data.queue.length||syncing)return syncing;
 syncing=(async()=>{while(data.queue.length){
  if(!(await summitRequest(data.queue[0])).ok)break;
  data.queue.shift();save()
 }})().catch(()=>{}).finally(()=>syncing=null);
 return syncing
}
async function summit(){
 dialog('全国ランキング','<p id="rankload">連勝記録を確認中…</p>');
 let content;
 try{
  await syncWins();
  const {board,me,player}=await summitRequest();
  content='<div class="summit">あなた　#'+player.slice(0,6)+'<h2>'+(me?me.rank+'位　'+me.wins+'連勝':'記録なし')+'</h2></div>'+
   (data.queue.length?'<p>未送信 '+data.queue.length+' 戦</p>'+btn('summit','再送','sub'):'')+
   (board.length?board.map((v,i)=>'<div class="rankline '+(v.player===player?'mine':'')+'"><b>'+(board.findIndex(x=>x.wins===v.wins)+1)+'位</b><span>#'+esc(v.player.slice(0,6))+'</span><strong>'+v.wins+'連勝</strong></div>').join(''):'<p>最初の1勝で全国に記録を残そう。</p>')
 }catch{content='<p>記録を取得できませんでした。未送信の勝利は端末に保存しています。</p>'+btn('summit','再試行','sub')}
 if(modal.open&&$('#rankload'))dialog('全国ランキング',content+btn('tower','連勝の塔','sub'))
}
function leaveResult(){if(battle?.result!=null){battle=null;go('battle')}}
function towerMenu(){
 leaveResult();syncWins();
 const r=data.run,n=r?.floor||1,odds=floorOdds(n);
 if(r?.legacyUnsent)return dialog('旧ルールの連勝','<p>未送信の旧ルールの勝利は新しい塔で再検証できません。'+(n-1)+'連勝分のコインを受け取り、新しい挑戦を開始できます。</p>'+btn('bank','精算 ＋'+(n-1)+' X','action yellow'));
 dialog('連勝の塔','<div class="summit">自己最高 '+data.best+' 連勝<h2>第 '+n+' 階</h2>✦ '+(odds[0]*100).toFixed(2)+'%　∞ '+(odds[1]*100).toFixed(2)+'%</div>'+
 btn('climb',r?.pending?'中断した戦闘を再開':teamCards().length<4?'4人を編成する':'挑戦する','action yellow')+
 '<p>全階4対4。初めての'+(data.milestone+5)+'連勝で＋10 X。敗北・引き分け・精算で1勝につき1 X。</p>'+
 '<div class="row">'+btn('summit','全国順位','sub')+(r?btn('cash','精算 ＋'+(n-1)+' X','sub'):'')+'</div>'+
 '<details><summary>対戦相手の抽選</summary><p>毎階、最近の公開投稿を複数の言葉で検索。投稿者から無作為に4人を選びます。直近100人は同じ挑戦中に再登場しません。✦はかがやく個体、∞はエターナル個体の1人ごとの確率です。</p></details>')
}
function cash(){
 if(!data.run)return;
 const gain=data.run.floor-1;
 data.coins+=gain;data.run=null;save();go('battle');toast(gain+'連勝　＋'+gain+' Xコイン')
}
let drawingFloor=false;
async function climb(){
 if(drawingFloor)return toast('対戦相手を抽選中です');
 if(!data.run?.pending&&teamCards().length!==4)return go('team');
 const r=data.run??={id:crypto.getRandomValues(new Uint32Array(1))[0]||1,floor:1};
 if(!r.pending){
  drawingFloor=true;save();
  dialog('第 '+r.floor+' 階','<p id="floorDraw">公開投稿から4人を抽選中…</p>');
  const target=$('#floorDraw');
  try{
   await syncWins();
   if(data.queue.some(v=>v.id===r.id))throw Error();
   const {foes}=await summitRequest({draw:true,id:r.id,n:r.floor});
   if(foes?.length!==4)throw Error();
   if(!modal.open||$('#floorDraw')!==target||data.run!==r||teamCards().length!==4)return;
   r.pending={id:r.id,n:r.floor,team:packTeam(),foes};save()
  }catch{
   if(modal.open&&$('#floorDraw')===target)dialog('第 '+r.floor+' 階','<p>通信か対戦相手の取得に失敗しました。連勝はそのままです。</p>'+btn('tower','戻る','sub')+btn('climb','再試行','action yellow'));
   return
  }finally{drawingFloor=false}
 }
 const {cards,opt}=floorMatch(r.pending.foes,r.pending);launch(cards,opt)
}
const chapters=[
 ['消えた一行','最初の投稿だけが、全員の記録から消えた。残っていたのは空白の返信。'],
 ['返信の港','返信をたどると、海の底から明日の通知が届いた。'],
 ['鏡の街','街には同じ顔が二人ずつ。片方だけが昨日を覚えている。'],
 ['鍵の庭','閉ざされた庭で、未来の自分が鍵を投げてよこした。'],
 ['夜行列車','車内の窓に、捨てられた言葉が一つずつ浮かぶ。'],
 ['凍結海峡','氷の下の声は、誰にも届かなかった最初の挨拶だ。'],
 ['逆転放送','放送局が過去を書き換えている。送信機を止めろ。'],
 ['記憶の雨','取り戻した言葉が雨になった。あの一行だけが降ってこない。'],
 ['最後の受信塔','塔の頂上で、空白の返信の送り主が待っている。'],
 ['はじまりの空','送り主は未来の君だった。消えた挨拶に、今こそ返信しよう。']
];
const ticketNames=['特技交換券','パッシブ交換券'];
function storyPrize(n){return {x:n%50===0?25:n%5===0?5:2,ticket:n%2?0:n%4?1:2}}
function storyMenu(stage){
 leaveResult();
 const n=max(1,min(stage||data.story+1,500,data.story+1)),i=Math.floor((n-1)/50),[title,line]=chapters[i],p=storyPrize(n),foes=storyTeam(storyCast,n);
 const start=Math.floor((n-1)/10)*10+1;
 dialog('ストーリー　'+data.story+' / 500','<div class="summit">第'+(i+1)+'章　'+title+'<h2>STAGE '+n+'</h2>'+plans[foes[0].strategy]+'</div>'+
 '<p>'+(data.story===500&&n===500?'「おはよう、世界」——500通目の返信で、止まっていた時間が動き出した。':line)+'</p>'+
 '<div class="stages">'+Array.from({length:10},(_,k)=>btn('story:'+(start+k),start+k,start+k===n?'sel':start+k<=data.story?'won':'',start+k>data.story+1)).join('')+'</div>'+
 '<div class="row">'+btn('story:'+(start-10),'前の10','sub',start===1)+btn('story','最前線','sub')+btn('story:'+(start+10),'次の10','sub',start+10>min(500,data.story+1))+'</div>'+
 '<p>'+(n<=data.story?'クリア済み':'初回 ＋'+p.x+' Xコイン　'+(ticketNames[p.ticket-1]||''))+'</p>'+
 btn('episode:'+n,teamCards().length<4?'4人を編成する':'バトル開始','action yellow')+
 '<h3>敵の固定構成</h3><small>模擬戦で苦戦したチームほど後半に登場</small>'+foes.map((v,j)=>'<details><summary>'+(j<2?'前衛':'後衛')+'　'+esc(v.name)+'</summary><p>@'+esc(v.handle)+'</p><p>特技　'+esc(v.skills.map(a=>a.name).join(' / '))+'</p><p>パッシブ　'+esc(v.pass.map(a=>a.name).join(' / '))+'</p></details>').join(''))
}
function inventory(){
 dialog('アイテム一覧','<div class="summit">所持 Xコイン<h2>𝕏 '+data.coins+'</h2>キーワード 1枚 1 X　・　ID指定 5 X</div>'+
 '<p>想いの欠片　'+data.shards+' 個<br>保管中の技　'+data.vault.length+' 個</p>'+
 ticketNames.map((t,i)=>'<div class="rankline">'+t+' × '+data.ticketsX[i]+btn('exchange:'+i,'使う','sub',!data.ticketsX[i]||owned().length<2)+'</div>').join('')+
 '<p>交換券1枚で手持ち2枚の通常技を名前ごと交換。専用能力は対象外。</p>'+btn('story','ストーリーで入手','action blue')+btn('book:0','技図鑑','sub'))
}
function exchange(type,apply=false){
 if(![0,1].includes(type)||!data.ticketsX[type])return;
 const options=owned().map(u=>slotList(u).map((a,i)=>i%2===type?'<option value="'+u.uid+','+i+'">#'+u.serial+' '+esc(u.name)+' ｜ '+esc(a.name)+'</option>':'').join('')).join('');
 if(!apply)return dialog(ticketNames[type],'<p>入れ替える2つの技を選択</p><select class="trade" id="one">'+options+'</select><select class="trade" id="two">'+options+'</select>'+btn('trade:'+type,'1枚使って交換','action yellow'));
 const read=s=>{const [id,i]=$(s).value.split(',');return [data.box[id],+i]};
 const [a,i]=read('#one'),[b,j]=read('#two');
 if(!a||!b||a===b||i%2!==type||j%2!==type)return toast('異なるカードを選んでね');
 const left=piece(slotList(a)[i],i),right=piece(slotList(b)[j],j);
 const dup=(u,s,t)=>slotList(u).some((m,k)=>k!==s&&k%2===type&&m.k===kind(t.id));
 if(dup(a,i,right)||dup(b,j,left))return toast('同じ系統の技が重なります');
 changeSlot(a,i,right);changeSlot(b,j,left);opp=[];justRemoved=null;data.ticketsX[type]--;save();render();inventory();toast('技を交換しました')
}
function report(b){
 const team=b.us.slice(0,4),early=team.some(v=>v.front&&v.fell<=10),starve=team.some(v=>v.starved>1),combo=labels(team);
 const tip=early?'前衛が10手以内に脱落。防壁か反撃を前衛に。':starve?'MPが足りない手が続いた。低コスト技やMP回復を入れよう。':!combo.length?'付与と爆発を同じ状態でそろえると追撃が狙える。':'後衛崩しの作戦や前衛の配置も試してみよう。';
 dialog('戦績分析','<div class="statgrid"><b>味方</b><b>与ダメ</b><b>回復</b><b>被ダメ</b>'+team.map(v=>'<span>'+esc(v.name)+'</span><b>'+v.damage+'</b><b>'+v.healing+'</b><b>'+v.taken+'</b>').join('')+'</div><p>'+tip+'</p><div class="row">'+btn('team','編成','sub')+btn('rematch','再挑戦','action blue')+'</div>')
}
function playerToken(){
 if(!data.playerToken){
  data.playerToken=Array.from(crypto.getRandomValues(new Uint8Array(24)),n=>n.toString(16).padStart(2,'0')).join('');save()
 }
 return data.playerToken
}
function dailySeed(day){
 const token=playerToken();
 return statMix(parseInt(token.slice(0,8),16)^statMix(day))
}
let bossLoading=false,sampling=false;
function bossMovesHTML(skills){return skills.map(a=>'<span><small>'+(a.exclusive?'専用':a.passive?'常時':'通常')+'</small> '+esc(a.name)+'</span>').join('')}
function bossPanel(){
 const state=data.dailyBoss;
 if(!state||state.day!==dateKey())return;
 const b=makeBoss(state.person,state.id,state.titles);
 const skills=b.skills.concat(b.pass);
 dialog('今日のトレンドボス','<div class="bossFace">'+avatar(b)+'<div><small>本日のゲスト外見</small><b>'+esc(b.name)+'</b><small>@'+esc(b.handle)+'</small></div></div>'+
 '<h3>'+b.boss.title+'　HP '+b.hp+'</h3><p>'+b.boss.threshold+'スタックで'+bossPowers[b.boss.power]+'発動。HP70%・35%で技が交代。初回撃破で欠片12個。</p>'+
 '<div class="weakness"><b>狙い　'+bossAim[b.boss.style]+'</b><span>'+mindsets[b.boss.style][1]+'</span><strong>対策　'+mindsets[b.boss.style][2]+'</strong><span>蓄積時　'+bossPowerText[b.boss.power]+'＋'+statusList[b.boss.form]+'</span></div>'+
 '<div class="meter"><i style="width:'+min(100,state.count/30)+'%"></i></div><p id="bossCount">'+bossStatus(state)+'</p>'+
 '<div class="row">'+btn('bossGo',data.bossWin===dateKey()?'撃破済み・練習':'挑戦 ＋15 X','action yellow')+(!state.locked&&!state.end&&!sampling?btn('morePosts','抽出を再開','sub'):'')+btn('bossInfo:0','全形態の技','sub')+'</div>'+
 (!state.locked&&!state.end?'<small>先に挑戦すると、現在の候補で今日の技名が確定します。</small>':'')+
 '<div class="bossMoves">'+bossMovesHTML(skills)+'</div><small>本人の公開投稿・返信を使用。能力はゲーム専用。毎日0時に変更。</small>')
}
function bossStatus(s){
 return '投稿・返信 '+s.count.toLocaleString('ja-JP')+' / 3,000件　'+(s.locked?(s.count===3000?'確定':'取得分で確定'):s.end?'取得できた分で抽選':sampling?'抽出中':s.message||'一時停止')
}
function sampleTexts(posts,random=Math.random){
 const a=[...posts];
 for(let i=0;i<min(3000,a.length);i++){
  const j=i+Math.floor(random()*(a.length-i));[a[i],a[j]]=[a[j],a[i]]
 }
 const used=new Set(),out=[];
 for(const t of a.slice(0,3000))if(!used.has(t.title)){
  used.add(t.title);out.push(t);if(out.length===18)break
 }
 return out
}
let todayPool=new Map();
async function openBoss(){
 if(battle?.result!=null){battle=null;go('battle')}
 if(bossLoading)return;
 const day=dateKey();
 if(data.dailyBoss?.day!==day){
  bossLoading=true;dialog('今日のトレンドボス','<p id="bossLoading">今日のゲストを抽選中…</p>');
  try{
   const seed=dailySeed(day);
   const page=await (await fetch('/api/recent?mode='+(statMix(seed)%50),{signal:AbortSignal.timeout(12500)})).json();
   const rows=page.rows||[],options=mix(rows).slice(0,4);
   let person;
   for(const r of options){
    if(!modal.open||!$('#bossLoading'))return;
    const stats={};
    const found=await loadCard(account(r),r,Date.now()+16500,stats);
    if(found?.live){person=found;break}
    if(stats.wait)break
   }
   if(!person||dateKey()!==day)throw Error();
   const titles=person.titles||[];
   data.dailyBoss={day,id:seed%1000,person,titles,count:titles.length,cursor:'',pages:0};
   todayPool=new Map(titles.map(t=>[t.id,t]));save()
  }catch{
   if($('#bossLoading'))dialog('ゲストの確認待ち','<p>公開プロフィールを取得できませんでした。時間をおいてもう一度試してね。</p>'+btn('boss','再試行','sub'));return
  }finally{bossLoading=false}
  if(!$('#bossLoading'))return
 }
 bossPanel();await sampleBoss()
}
async function sampleBoss(){
 const s=data.dailyBoss;
 if(!s||s.locked||s.end||sampling||s.day!==dateKey())return;
 if(s.until>Date.now()){s.message='制限中 あと'+Math.ceil((s.until-Date.now())/1000)+'秒';bossPanel();return}
 if(!todayPool.size){
  try{todayPool=new Map(JSON.parse(sessionStorage.getItem('tgb.boss.'+s.day)||'[]').map(t=>[t.id,t]))}catch{}
  if(!todayPool.size){s.cursor='';s.pages=0;todayPool=new Map(s.titles.map(t=>[t.id,t]))}
 }
 sampling=true;bossPanel();
 try{
  const seen=new Set();
  while(!s.locked&&s.day===dateKey()&&modal.open&&$('#bossCount')&&s.pages<160){
   if(seen.has(s.cursor)){s.end=s.locked=true;break}
   seen.add(s.cursor);
   const q=new URLSearchParams({id:s.person.handle,xid:s.person.xid||'',cursor:s.cursor});
   const res=await fetch('/api/boss-posts?'+q,{signal:AbortSignal.timeout(13500),cache:'no-store'});
   const feed=await res.json();
   if(s.locked||data.dailyBoss!==s||s.day!==dateKey())break;
   if(!res.ok){
    if(feed?.wait)s.until=Date.now()+feed.wait*1000;
    s.message=feed?.wait?'制限中 あと'+feed.wait+'秒':'通信待ち';break
   }
   for(const t of feed.items||[])todayPool.set(t.id,t);
   s.pages++;s.cursor=feed.cursor||'';
   s.count=min(3000,todayPool.size);
   s.titles=sampleTexts(todayPool.values());
   s.end=!!(!s.cursor||todayPool.size>=3200||s.pages>=160);
   if(s.end)s.locked=true;
   try{if(!s.end)sessionStorage.setItem('tgb.boss.'+s.day,JSON.stringify([...todayPool.values()]));else sessionStorage.removeItem('tgb.boss.'+s.day)}catch{}
   save();
   if($('#bossCount')){
     $('#bossCount').textContent=bossStatus(s);
     const preview=modal.querySelector('.bossMoves');
     if(preview&&preview!==modal){const current=makeBoss(s.person,s.id,s.titles);preview.innerHTML=bossMovesHTML(current.skills.concat(current.pass))}
     const meter=modal.querySelector('.meter i');if(meter?.style)meter.style.width=s.count/30+'%';
    }
   if(s.end)break;
   await new Promise(resolve=>setTimeout(resolve,750))
  }
 }catch{s.message='通信待ち'}
 finally{sampling=false;save();if(modal.open&&$('#bossCount'))bossPanel()}
}
function battleBoss(){
 if(teamCards().length<4)return go('team');
 const s=data.dailyBoss;if(!s||s.day!==dateKey())return openBoss();
 s.locked=true;save();try{sessionStorage.removeItem('tgb.boss.'+s.day)}catch{}
 startMode('boss',[makeBoss(s.person,s.id,s.titles)],{boss:true})
}
const ladderNames=['新規アカウント','常連','人気者','インフルエンサー','バズ職人','トレンド入り','トレンド1位','レジェンド'];
let league=0,ladderRequest=0;
function packTeam(){
 return teamCards().map(v=>compactArena({...v,strategy:data.strategy||0,ultimate:data.ultimate||0,timing:data.timing||0,moveset:slotList(v).map(a=>[a.id,a.name])}))
}
async function ladder(action='list',target=''){
 const ticket=++ladderRequest;
 const payload={action,target,token:playerToken(),league};
 if(action==='register')payload.team=packTeam();
 dialog('アリーナ','<p id="ladderWait">リーグに接続中…</p>');
 try{
  const res=await fetch('/api/arena',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(18000)});
  const obj=await res.json();
  if(!res.ok)throw Error(obj.error||'対戦データを確認できませんでした');
  if(ticket!==ladderRequest||!modal.open||!$('#ladderWait'))return;
  if(obj.cards){
    data.replay=obj;save();return launch(obj.cards.map(arenaCard),{mode:'arena',seed:obj.seed,delta:obj.delta})
  }
  const {board,me,season,reward,player}=obj;
  let paid=0;
  if(reward&&data['claimed'+league]!==season){data.shards+=reward;paid=reward;data['claimed'+league]=season;save()}
  const name=n=>ladderNames[min(7,max(0,Math.floor((n-1000)/75)))];
  dialog('アリーナ','<div class="row">'+[0,1].map(i=>btn('ladder:'+i,i?'コスト12':'無制限',league===i?'action blue':'sub')).join('')+'</div>'+
    '<p>友達コード　<b>'+player+'</b></p>'+(paid?'<p>前週報酬 ◆ '+paid+'</p>':'')+
    (me?'<h3>'+name(me.rating)+'　'+me.rating+' pt</h3><p>'+me.team.map(h=>'@'+esc(h)).join('　')+'</p>':'<p>4枚の防衛編成を登録して参戦。登録したチームで攻撃します。</p>')+
    '<div class="row">'+btn('register',me?'編成を更新':'防衛登録','action yellow')+(me?btn('removeCheck','登録解除','sub'):'')+'</div>'+
    '<p>月曜0時に更新。前週に対戦していれば次週の訪問時にレートに応じて欠片を獲得。模擬戦はレート対象外。</p>'+
    (me?'<div class="row"><input id="friendCode" maxlength="12" placeholder="友達コード">'+btn('friendly','模擬戦','sub')+'</div>':'')+
    '<h3>ランキング</h3>'+board.map((v,i)=>'<div class="rankLine"><span>'+(i+1)+'　'+v.player+(v.player===player?'（自分）':'')+'<small>'+name(v.rating)+'　'+v.rating+' pt</small></span>'+(me&&v.player!==player?btn('match:'+v.player,'対戦','sub'):'')+'</div>').join('')+(!board.length?'<p>まだ登録者がいません</p>':''))
 }catch(e){if(ticket===ladderRequest&&$('#ladderWait'))dialog('アリーナ','<p>'+esc(e.message)+'</p>'+btn('ladder:'+league,'リーグへ','sub'))}
}
function replayMatch(){
 if(!data.replay)return toast('アリーナで対戦すると記録されます');
 launch(data.replay.cards.map(arenaCard),{mode:'replay',seed:data.replay.seed})
}
function extraAction(k,p){
 switch(k){
 case 'theater':return theater(p===undefined?fxIndex:Number(p));
 case 'fxPlay':return visuals.preview(fxIndex,data.sound?audio:null,effectMode());
 case 'plans':return planPanel();
 case 'auto':return autoTeam(+p);
 case 'ai':return aiPanel(p);
 case 'aiSave':data.box[p].rulesAI=Array.from({length:5},(_,i)=>[+$('#cond'+i).value,+$('#slot'+i).value]);save();return planPanel();
 case 'duel':screen='duel';modal.close();render();return;
 case 'demo':modal.close();return revealDraw(Math.floor(+p/3),+p%3);
 case 'items':return inventory();
 case 'exchange':return exchange(+p);
 case 'trade':return exchange(+p,true);
 case 'story':return storyMenu(+p);
 case 'episode':if(Number.isInteger(+p)&&+p>=1&&+p<=min(500,data.story+1))return teamCards().length<4?go('team'):startMode('story',storyTeam(storyCast,+p),{stage:+p});return;
 case 'summit':return summit();
 case 'cash':return dialog('ここで精算する？','<p>連勝を終了して '+(data.run.floor-1)+' Xコインを受け取ります。</p>'+btn('tower','戻る','sub')+btn('bank','精算','action yellow'));
 case 'bank':return cash();
 case 'tower':return towerMenu();
 case 'climb':return climb();
 case 'daily':return startMode('daily',null,{rule:dayRule()});
 case 'boss':return openBoss();
 case 'bossGo':return battleBoss();
 case 'morePosts':return sampleBoss();
 case 'bossInfo':{
  const s=data.dailyBoss,b=makeBoss(s.person,s.id,s.titles),n=Number(p)||0;
  const moves=b.phases[n].skills.concat(b.phases[n].pass);
  return dialog('ボスの技','<div class="row">'+['開幕','HP70%','HP35%'].map((t,i)=>btn('bossInfo:'+i,t,n===i?'action blue':'sub')).join('')+moves.map((a,i)=>'<div class="skill"><small>'+(i<3?'スキル':'パッシブ')+' ・ '+(a.exclusive?'専用':'通常')+'</small><b> '+esc(a.name)+'</b><span>'+esc(a.desc)+'</span>'+(a.post&&/^\d{8,21}$/.test(a.post.id)?'<a href="https://x.com/i/status/'+a.post.id+'" target="_blank" rel="noopener noreferrer">元の投稿</a>':'')+'</div>').join('')+btn('boss','ボスへ戻る','sub'))
 }
 case 'report':return report(battle);
 case 'rematch':return rematch();
 case 'ladder':league=+p;return ladder();
 case 'register':
   if(data.team.length!==4||league&&costOf(teamCards())>12)return dialog('編成を確認','<p>4枚必要です。制限リーグは合計12まで。</p>'+btn('auto:5','コスト12編成','sub'));
   return dialog('防衛編成を公開する？','<p>選択した4枚の公開アカウント名・アイコン・ステータス・技名と作戦を対戦用に送信します。友達コードとレートはランキングに載ります。</p><p>'+teamCards().map(v=>esc(v.name)).join(' ／ ')+'</p>'+btn('registerOK','この4枚で登録','action yellow'));
 case 'registerOK':return ladder('register');
 case 'removeCheck':return dialog('登録を解除する？','<p>このリーグの成績と前週分も削除します。手持ちは残ります。</p>'+btn('removeOK','登録を解除','danger'));
 case 'removeOK':return ladder('remove');
 case 'friendly':return ladder('friendly',$('#friendCode').value.trim().toLowerCase());
 case 'match':return ladder('match',p);
 case 'replay':return replayMatch();
 default:return false
 }
}

let opp=[],party=[];
function prepareParty(){
 rebuildTeam();party=teamCards();
 for(const raw of pool){
   if(party.length===4)break;
   if(!party.some(u=>account(u)===account(raw)))party.push({...card(raw),rental:true})
 }
}
function reroll(){
 const allies=new Set(party.map(key));
 const found=uniqueAuthors(mix(owned().filter(u=>u.live&&!allies.has(account(u))))).slice(0,4);
 const used=new Set([...allies,...found.map(key)]);
 const extra=mix(pool.filter(x=>!used.has(key(x)))).slice(0,4-found.length).map(x=>card(x));
 opp=mix([...found,...extra])
}
function ready(){
 prepareParty();if(!opp.length||party.some(v=>opp.some(u=>account(u)===account(v))))reroll();
 const loan=4-data.team.length;
 const side=(list,isCPU)=>'<section><h3>'+(isCPU?'対戦相手　CPU':'マイチーム')+'</h3>'+formation(list)+'</section>';
 return title('オートバトル <small>'+ico('trophy')+data.wins+'勝</small>',btn('reroll',ico('swap')+'相手を変更','sub'))+
 '<div class="versus scroll">'+side(party,false)+'<strong>VS</strong>'+side(opp,true)+'</div>'+
 (loan?'<div class="loan">レンタル '+loan+'人　練習戦は戦績に含まれません</div>':'')+
 '<div class="row">'+btn('team','編成を変更','sub')+btn('start',ico('battle')+(loan?'練習開始':'対戦開始'),'action yellow')+'</div>'
}
function startFight(){
 prepareParty();if(!opp.length||party.some(v=>opp.some(u=>account(u)===account(v))))reroll();
 startMode('free',opp)
}
function planTick(){
 const b=battle;
 clearTimeout(b.timer);
 if(b.paused||b.result!==null||modal.open)return;
 b.timer=setTimeout(()=>{if(b===battle&&!b.paused&&!modal.open)tick(false)},680/data.speed)
}
function tick(skip){
 const b=battle;
 if(!b||b.result!==null)return;
 clearTimeout(b.timer);
 do{advance(b)}while(skip&&b.result===null);
 if(b.result!==null)settle(b);
 fight(!skip);planTick();
 visuals?.battle(b,skip,data.sound?audio:null,effectMode(),data.speed)
}
function fighter(u){
 const e=battle.last,l=e?.hits[u.i]||[],isAct=e?.i===u.i;
 const from=100*(e?.priorLife?.[u.i]??u.life)/u.hp,to=100*u.life/u.hp;
 const label=l.find(x=>x[0]==='−')||l.find(x=>x[0]==='+')||l.find(x=>x[0]!=='◆');
 const flags=[u.special?.eternal?'∞ '+u.charge+'/'+u.special.cap:'',...u.fx.map((n,i)=>n?statusList[i]:'').filter(Boolean),u.boss?'第'+(u.phase+1)+'形態　蓄積 '+u.stacks+'/'+u.boss.threshold:'',u.shield?'盾'+u.shield:'',u.guard?'防御':'',u.mute?'封印':'',u.burn?'火傷':'',u.weak?'防↓':'',u.buff?'攻↑':'',u.debuff?'攻↓':'',u.taunt?'挑発':''].filter(Boolean);
 return btn('inspect:'+u.i,avatar(u)+'<div class="meta"><b>'+esc(u.name)+'</b><div class="hp"><i style="width:'+to+'%;--prev:'+from+'%"></i></div><div class="gauge"><i style="width:'+u.gauge/10+'%"></i></div><small>'+(alive(u)?u.life+'　MP '+u.mp:'戦闘不能')+'</small></div>'+
 (flags.length&&alive(u)?'<span class="flags">'+flags.join(' ')+'</span>':'')+
 (label?'<strong class="hit '+(label.startsWith('+')?'heal':'')+'">'+esc(label)+'</strong>':''),
 'fighter '+rareClass(u)+' '+(u.boss?'giant ':'')+(battle.badges?.includes(u.i)?'glow ':'')+(isAct?'acting ':'')+(alive(u)?'':'down ')+(label?.startsWith('−')?'hurt':''))
}
function fight(animate=false){
 const b=battle,done=b.result!==null,e=b.last;
 const duel=b.us.filter(alive).length===2&&!done;
 if(duel&&!b.duel)b.duel=true
 const group=(side)=>{
   const us=b.us.slice(side*4,side*4+4);
   const col=i=>'<div class="column"><h4>'+(i?'後衛':'前衛')+'</h4>'+us.slice(i,i+2).map(fighter).join('')+'</div>';
   return '<section class="squad '+(side?'foe':'')+'"><div class="slabel"><b>'+(side?(b.opt.boss?'BOSS':b.opt.mode==='arena'?'RIVAL':'CPU'):'YOU')+'</b><span>'+us.filter(alive).length+' / '+us.length+'</span><small>BUZZ '+b.buzz[side]+'</small></div><div class="meter"><i style="width:'+b.buzz[side]+'%"></i></div><div class="lines">'+(us.length===1?fighter(us[0]):side?col(0)+col(2):col(2)+col(0))+'</div></section>'
 };
 const banner=done?'<strong class="outcome '+(b.comeback&&!b.result?'miracle':'')+'">'+[b.comeback?'逆転勝利！':'勝利！','敗北…','引き分け'][b.result]+'</strong>'+(b.coins?' ＋'+b.coins+' X':'')+(b.ticket?' ＋'+ticketNames[b.ticket-1]:'')+(b.reward?' ◆ +'+b.reward:'')+(b.opt.delta!=null?' '+(b.opt.delta>0?'+':'')+b.opt.delta+' pt':''):e?'<span>'+esc(b.us[e.i].name)+'</span><b>'+esc(e.name)+'</b>':'<b>バトル開始！</b>';
 const rareFlash=b.specials?.map(x=>'<strong class="rareFlash '+(x.eternal?'eternal':'radiant')+'">'+(x.eternal?'∞ ':'✦ ')+esc(x.name)+(x.eternal?' ・ '+x.effect:'')+'</strong>').join('')||'';
 const actions=done?btn('finish','戻る','sub')+btn('report','分析','sub')+btn('rematch',['story','tower'].includes(b.opt.mode)?'次へ':['arena','replay'].includes(b.opt.mode)?'再生':'再戦','action yellow'):
 btn('pause',ico(b.paused?'play':'pause')+(b.paused?'再開':'一時停止'),'sub')+btn('speed','×'+data.speed,'sub speed')+btn('skip',ico('fast')+'結果へ','sub');
 app.innerHTML='<div class="field '+(animate&&!effectMode()&&!b.paused?'fxOn ':'')+(data.speed>=4?'turbo ':'')+'" style="--beat:'+(done?1280:665/data.speed)+'ms"><div class="ftop"><b>'+(b.opt.mode==='rareTrial'?rareSymbol(b.us[0])+'体験戦':b.practice?'練習戦':b.opt.mode==='replay'?'再生':b.duel?'1 vs 1':b.opt.mode==='story'?'STAGE '+b.opt.stage:b.opt.mode==='tower'?b.opt.floor+'階':'AUTO')+' <span>'+b.step+'手'+(b.step>60?'　攻撃↑':'')+'</span></b>'+actionIcon('sound','サウンド切替',data.sound?'audio':'mute')+btn('log',ico('list')+'履歴','sub')+(!done?btn('exit','退出','sub'):'')+'</div>'+
 '<div class="arena '+(e?.crit?'impact':'')+'">'+group(0)+'<i>VS</i>'+group(1)+'</div><div class="banner '+(!done&&b.flash?'flash':!done&&e?.art?'artBanner':'')+'">'+(!done&&b.flash?'<strong>'+esc(b.flash)+'</strong>':'')+(!done&&b.chain?'<strong>'+(b.chain+1)+' CHAIN!</strong>':'')+(!done&&e?.crit?'<strong>会心</strong>':'')+(!done&&e?.art?'<small>専用 B'+e.art+'</small>':'')+banner+'</div>'+(rareFlash?'<div class="rareAlerts">'+rareFlash+'</div>':'')+'<div class="row">'+actions+'</div></div>'
}
function historyPanel(){
 const b=battle;
 dialog('戦闘履歴','<div class="scores">'+b.us.map(v=>'<p><b>'+esc(v.name)+'</b>与ダメージ '+v.damage+'　回復 '+v.healing+'</p>').join('')+'</div><div class="log">'+(b.history.slice().reverse().map(x=>'<p>'+esc(x)+'</p>').join('')||'まだ行動していません')+'</div>',true)
}
function act(code){
 let [k,p]=code.split(':'),b=battle;
 if(!loading){const handled=extraAction(k,p);if(handled!==false)return handled}
 if(k==='rareTrial'&&!loading)return rareTrial(+p);
 if(k==='book'){book(+p);return}
 if(k==='page'){bookPage+=Number(p);showBook();return}
 if(k==='share'&&!loading){sharing();return}
 if(k==='copy'){
  let inp=$('#link');inp.select();
  const el=modal.querySelector('[data-a="copy"]');
  Promise.resolve().then(()=>navigator.clipboard.writeText(inp.value)).then(()=>el.textContent='コピーしました').catch(()=>el.textContent='選択したURLをコピーしてね');return
 }
 if(k==='close'){modal.close();return}
 if(k==='cancel'){cancelLoading();go('home');return}
 if(k==='sound'){
  data.sound=!data.sound;save();
  if(data.sound)ding();else visuals?.mute();
  const button=$('[data-a="sound"]');
  if(button)button.innerHTML=ico(data.sound?'audio':'mute');
  if(modal.open&&$('#fxMode'))theater(fxIndex);
  return
 }
 if(k==='help'){help();return}
 if(['home','box','team','battle'].includes(k)){
   if(k!==screen)justRemoved=null;
   if(screen==='fight'){clearTimeout(battle?.timer);battle=null}
   if(k==='battle')opp=[];
   if(k==='box'&&screen!=='box'){filter='';albumPage=0;moveQuery='';moveType='all'}
   if(loading)cancelLoading();
   go(k);return
 }
 if(loading)return;
 if(k==='keyword'){keywordDialog();return}
 if(k==='choose'){chooseMode();return}
 if(k==='modeTab'){chooseMode(+p);return}
 if(k==='chooseMode'){
   if(!Number.isInteger(+p)||+p< -1||+p>=modeList.length)return;
   data.mode=+p;save();go('home');return
 }
 if(k==='pull10'||k==='pull1')return draw(k==='pull1'?1:10);
 if(k==='album'){albumPage+=Number(p);$('.album').innerHTML=albumContents();return}
 if(k==='moveFilter'){moveFilter();return}
 if(['applyMove','clearMove','clearAlbum'].includes(k)){
   moveQuery=k==='applyMove'?$('#moveQuery').value.trim():'';
   moveType=moveQuery?$('#moveType').value:'all';
   if(k==='clearAlbum')filter='';
   albumPage=0;go('box');return
 }
 if(k==='info'){info(data.box[p]||(screen==='battle'||screen==='duel'?party.concat(opp).find(u=>cardId(u)===p):null));return}
 if(k==='sample10')return draw(10,'',true);
 if(k==='rates'){rates();return}
 if(k==='search'){if(!secondsLeft('direct'))search();return}
 if(['grow','moves','rolls','limit','confirmUp','upgrade','confirmRoll','rollSlot','confirmMove','moveSlot'].includes(k))return growthAction(code);
 if(k==='trash'){promptDrop(p);return}
 if(k==='drop'){drop(p);return}
 if(k==='undoDrop'){undoDrop();return}
 if(k==='replace'){
   justRemoved=null;
   if(data.team.includes(p)){go('team');return}
   const occupied=data.team.findIndex(id=>account(data.box[id])===account(data.box[p]));
   dialog('交代するメンバー',teamCards().map((u,i)=>occupied!==-1&&occupied!==i?'':btn('put:'+p+':'+i,avatar(u)+'<b>'+pos(i)+'　'+esc(u.name)+'</b>','slot')).join(''));return
 }
 if(k==='put'){const slot=Number(code.split(':')[2]);if(data.team.some((id,i)=>slot!==i&&account(data.box[id])===account(data.box[p])))return;data.team[slot]=p;save();go('team');return}
 if(k==='slot'){
   if(!data.team[+p]){go('home');return}
   if(focusSlot>=0&&focusSlot!==+p)swap(data.team[+p]);
   else {focusSlot=focusSlot===+p?-1:+p;render()}
   return
 }
 if(k==='swap'){swap(p);return}
 if(k==='reroll'){reroll();render();return}
 if(k==='start'){startFight();return}
 if(!b)return;
 if(k==='finish'){
   if(b.opt.mode==='tower'&&b.result===null){clearTimeout(b.timer);battle=null;return cash()}
   clearTimeout(b.timer);battle=null;opp=[];
   if(b.opt.mode==='rareTrial'){go('home');book(bookTab);return}
   go('battle');return
 }
 if(k==='exit'){dialog(b.opt.mode==='tower'?'連勝を終了して精算する？':'バトルを終了する？','<div class="row">'+btn('close','続ける','sub')+btn('finish','終了する','sub')+'</div>');return}
 if(k==='speed'){visuals?.stop();data.speed=data.speed===1?2:data.speed===2?4:data.speed===4?8:1;save();fight();planTick();return}
 if(k==='log'){historyPanel();return}
 if(k==='inspect'){info(b.us[p]);return}
 if(k==='pause'){visuals?.stop();b.paused=!b.paused;fight();planTick();return}
 if(k==='skip')tick(true)
}
document.addEventListener('change',ev=>{
 const el=ev.target;
 if(['fxGroup','fxName'].includes(el.id))return theater(+el.value);
 if(el.id==='fxMode'){data.effectMode=+el.value;save();return theater(fxIndex)}
 if(['strategy','ultimate','timing'].includes(el.id)){data[el.id]=+el.value;save();return}
 if(el.id==='albumSort'){albumOrder=el.value;albumPage=0;$('.album').innerHTML=albumContents();return}
 if(el.id==='sort'){sort=el.value;render()}
 if(el.dataset.priority!=null){
   const u=data.box[el.dataset.user];if(!u)return;
   u.priorities??=[2,2,2];u.priorities[+el.dataset.priority]=+el.value;save()
 }
});
document.addEventListener('input',ev=>{if(ev.target.id==='filter'){filter=ev.target.value;albumPage=0;$('.album').innerHTML=albumContents()}});
modal.addEventListener('close',()=>{if(screen==='fight'&&battle)planTick();else visuals?.stop()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)visuals?.stop()});
document.addEventListener('click',ev=>{let el=ev.target.closest('button[data-a]');if(el&&!el.disabled){if(el.dataset.a!=='sound')ding(480,.04);act(el.dataset.a)}})
modal.addEventListener('keydown',ev=>{if(ev.target.id==='moveQuery'&&ev.key==='Enter'&&!ev.isComposing){ev.preventDefault();act('applyMove')}});
modal.addEventListener('input',ev=>{if(ev.target.id==='keywordInput')updateKeyword()});
modal.addEventListener('submit',ev=>{
 ev.preventDefault();
 if(ev.target.id==='keywordForm'){
   const {word,valid}=updateKeyword();
   if(!valid||loading)return;
   data.keyword=word;data.mode=customMode;save();go('home');return
 }
 const id=parseHandle(modal.querySelector('input').value);
 if(!id){$('#idError').textContent='@ユーザー名（英数字と _ で15文字以内）か、XのプロフィールURLを入力してね。';return}
 draw(1,id)
})
modal.addEventListener('click',e=>{if(e.target===modal&&e.target!==modal.querySelector('section')){const r=modal.getBoundingClientRect();if(e.clientX<r.x||e.clientX>r.right||e.clientY<r.y||e.clientY>r.bottom)modal.close()}})
if((migrating||upgradedSpeed)&&owned().length)save();
if(data.queue.length)syncWins();
render();
if(owned().some(u=>u.pendingTitles))setTimeout(queueNames,0);

const xShows=[
 ['開封','流星','夜明け'],['紫電','星の雨','極光'],['紅蓮','紅の彗星','桃源郷'],['黄金の扉','王冠の降臨','天の川'],
 ['光翼覚醒','太陽の破片','虹の輪舞'],['時空断裂','逆行する星々','無限回廊']
];
function showLevel(cards){
 return max(0,...cards.map(v=>rareId(v)>250?5:rareId(v)?4:v.rarity>=3?v.rarity-2:0))
}
function revealDraw(preview,choice){
 if(typeof document.createElement!=='function'||!document.body?.append)return;
 const level=preview??showLevel(drawn.map(d=>data.box[d.h])),pattern=choice??Math.floor(Math.random()*3);
 const color=['#51dcff','#c096ff','#ff5098','#ffcb34','#fff68a','#81fff6'][level];
 const label=['OPEN','SSR','UR','LR','✦ かがやく個体','∞ エターナル個体'][level];
 const layer=document.createElement('button'),duration=level>=4?3400:level?2450:1250;
 layer.className='xshow type'+level+' pat'+pattern;layer.style.setProperty('--light',color);
 layer.style.setProperty('--span',duration+'ms');
 layer.innerHTML='<div class="xm"></div><div class="ring"></div>'+Array.from({length:28},(_,i)=>'<i style="--i:'+i+'">✦</i>').join('')+'<div class="core">'+(level===5?'∞':level===4?'✧':level===3?'♛':'𝕏')+'</div><div class="claim"><small>'+xShows[level][pattern]+'</small><strong>'+label+(level?' 確定':'')+'</strong></div><span>'+(preview==null?'タップでスキップ':'演出見本 ・ タップで終了')+'</span>';
 document.body.append(layer);
 layer.onclick=()=>layer.remove();
 setTimeout(()=>layer.remove(),duration);
 const chord=[[1,1.25,1.5,2],[2,1.5,1.25,1,2],[1,1.5,2,1.5,3]][pattern];
 chord.forEach((x,i)=>setTimeout(()=>{if(layer.isConnected)ding((220+level*44)*x,.24)},duration*(.16+.12*i)))
}
