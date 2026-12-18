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
const fmt=x=>x==null?'—':x.toLocaleString('ja-JP'),baseButton=(a,t,c='',dis=false)=>'<button class="'+c+'" data-a="'+a+'" '+(dis?'disabled':'')+'>'+t+'</button>';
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
function rareClass(u){return rareId(u)?' f'+formIndex(u)+(formIndex(u)===2?' eternal':formIndex(u)===1?' radiant':''):''}
function rareSymbol(u){return rareId(u)?formsX[formIndex(u)][4]+' ':''}
function rareBox(u){
 const a=u.special||rarePower(u);
 if(!a)return '';
 return '<section class="rareBox'+rareClass(u)+'"><small>'+rareSymbol(u)+rareLabel(u)+'個体 ・ '+a.tags[1]+' #'+a.id+'　継承不可</small><b>'+esc(a.name)+'</b>'+
 (a.eternal?'<strong>'+a.crest+' × '+a.cap+'　'+esc(a.effect)+(u.special?'　現在 '+u.charge+'/'+a.cap:'')+'</strong>':'')+
 (u.rarePost?'<small>原技　'+esc(a.standard)+'　'+age61(u.rarePost)+'</small>':'')+'<div>'+esc(a.desc)+'</div>'+terms61(a)+'</section>'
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
 btn('rolls:'+h,'技の再抽選　残り'+(u.tickets+Number(!u.release61))+'回','sub')+(u.release61?'':'<p>v61更新特典　このカードは1枠だけ無料で再抽選可能。下の比較から変更点を確認できるよ。</p>')+compare61(u)+'</div>'+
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
 dialog(roll?'技の再抽選':'技の移動','<h3>'+tag(u)+'</h3><p>'+(roll?'残り '+(u.tickets+Number(!u.release61))+'回。50%で本人の投稿・返信から命名。候補がない場合は通常名。':'変更する枠を選択。捨てたカードの技を名前ごと引き継ぎます。')+'</p>'+
 '<div class="chooseSlot">'+[0,2,4,1,3,5].map(j=>btn(mode+':'+h+':'+j,'<small>'+slotName(j)+'</small>'+esc(slots[j].name),j===i?'picked':'')).join('')+'</div>'+
 describe(current)+(roll?btn('confirmRoll:'+h+':'+i,'この枠を再抽選','action yellow',!u.tickets&&u.release61):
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
 const id=u.nextRollX||numberDraw(slots.filter((a,k)=>k!==i&&k%2===i%2).map(a=>a.k),slots[i].id),a=ability(id,passive);
 delete u.nextRollX;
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
 if(roll?!u.tickets&&u.release61:!t||t.passive!==!!(i%2)||slotList(u).some((a,k)=>k!==i&&k%2===i%2&&a.k===kind(t.id)))return;
 if(op.startsWith('confirm'))return dialog('技を上書きする？','<h3>'+tag(u)+' ・ '+slotName(i)+'</h3>'+describe(piece(slotList(u)[i],i))+(roll?'<p>'+(u.release61?'抽選権を1回消費':'v61特典で無料')+'でランダムな技に変更。</p>':'<p>↓ 保管技を1個消費</p>'+describe(t))+'<p>元の技は消えます。</p><div class="row">'+btn((roll?'rolls:':'moves:')+h+':'+i,'戻る','sub')+btn((roll?'rollSlot:':'moveSlot:')+h+':'+i+':'+num,roll?'抽選する':'移す','action yellow')+'</div>');
 const acquired=roll?randomMove(u,i):data.vault.splice(Number(num),1)[0];
 if(roll){if(u.release61)u.tickets--;u.release61=true}
 changeSlot(u,i,acquired);justRemoved=null;opp=[];save();render();
 dialog(roll?'抽選結果':'移動完了','<h3>'+slotName(i)+'</h3>'+describe(acquired)+'<div class="row">'+btn('grow:'+h,'育成へ','sub')+btn('info:'+h,'カード詳細','action blue')+'</div>')
}

const saveKey='tgb.m189.v1';let data={shards:0,vault:[],box:{},team:[],sound:false,draws:0,wins:0,speed:1};
let originalSave,saveLocked=false,lastSaved;
try{
 originalSave=lastSaved=localStorage.getItem(saveKey);
 const previous=JSON.parse(originalSave||'null');
 if(previous&&previous.schema!==42&&typeof localStorage.removeItem==='function'){
  const bak=saveKey+'.pre42';
  if(!localStorage.getItem(bak))localStorage.setItem(bak,originalSave)
 }
 Object.assign(data,previous||{})
}catch{saveLocked=true;try{Object.assign(data,JSON.parse(originalSave))}catch{}}
data.schema=42;data.cat??=data.mode===-2?9:0;data.edge??=0;data.lists??={};data.networks??={};
let inviteCards=[],networkTime=0,xState={},xSharing=null,xRefreshTimer,xLock=false;
const xNow=()=>Date.now()+networkTime;
const tickets=()=>xTickets(data.edge,xNow());
const xIcon=['✦','◈','◇','◉','★','＋','♡','◎','✷','⌕','◒','↗','⇄','◇','◈','◇','▶'];
const xHints=['公開投稿からランダムに抽選','国内外の俳優・歌手・選手など','国内外の企業・団体','VTuber・動画配信者','公開候補のうちフォロワー1万人以上','フォロー中の人','自分のフォロワー','招待と本人確認で参加','最近の投稿にいいね1,000件以上','1〜5文字で指定','利用できるカテゴリを混ぜて抽選','日本の急上昇ワード','お互いにフォロー','最近返信し合った人','日本国籍の俳優・歌手・選手など','日本の会社・株式会社','国内外の動画クリエイター'];
const xActions={};

// The account identifies the author. The serial identifies one specific draw.
const account=u=>u.handle.toLowerCase();
const cardId=u=>u.uid||'guest.'+account(u);
const frozenFields=['atk','def','hp','spd','int','days','ratio','rarity','seeds'];
let upgradedSpeed=false;
function snapshot(raw,serial,day,legacy=false){
 const u=card(raw,day);
 const saved=raw.fixed;
 if(saved)for(const k of frozenFields)if(saved[k]!=null)u[k]=saved[k];
 u.release61=raw.release61??!raw.fixed;
 u.uid='c.'+serial;u.serial=serial;
 u.priorities=[...(raw.priorities||[2,2,2])];
 u.titles=legacy?[]:(raw.titles||[]).map(x=>x?{...x}:null);
 u.limit=raw.limit||0;u.tickets=raw.tickets||0;
 const make=(a,i,passive)=>{
   const idx=2*i+Number(passive),entry=u.titles[idx];
   const changed=raw.edit?.[idx];
   if(changed){
     const def=ability(changed.id,passive);
     return {...def,name:!changed.post&&changed.name===oldAbility(def.id,passive).name?def.name:changed.name,standard:def.name,post:changed.post}
   }
   const def=saved?.ids?.[idx]?ability(saved.ids[idx],passive):a;
   const prev=saved?.names?.[idx];
   const name=prev&&!entry&&prev===oldAbility(def.id,passive).name?def.name:prev||entry?.title||def.name;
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
try{restore();rebuildTeam()}catch(e){
 saveLocked=true;
 try{Object.assign(data,JSON.parse(localStorage.getItem(saveKey+'.pre42')));restore();rebuildTeam()}catch{data.box={};data.team=[]}
}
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
  if(saveLocked)throw Error('backup');
  if(typeof localStorage.removeItem==='function'&&localStorage.getItem(saveKey)!==lastSaved){saveLocked=true;throw Error('stale')}
  if(typeof recordDex==='function')recordDex();
  const box=Object.fromEntries(Object.entries(data.box).map(([h,u])=>{
   const {skills,pass,seeds,atk,def,hp,spd,int,ratio,days,rules,rarity,...raw}=u;
   return [h,raw]
  }));
  const json=JSON.stringify({...data,box});localStorage.setItem(saveKey,json);lastSaved=json;return true
 }catch{if(typeof document.createElement==='function')toast(saveLocked?'保存保護中。ほかのタブを閉じて再読込してね':'端末の空き容量が不足しています');return false}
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
 const tabs=[['home','capsule','ホーム'],['xSelect','search','ガチャ'],['box','cards','カード'],['team','team','編成'],['xMore','list','その他']];
 return '<header><button class="brand" data-a="home"><b>𝕏<span>ガチャ</span></b></button><div class="tools">'+btn('items','<i>𝕏</i> '+fmt(data.coins),'xMoney')+btn('xPay',ico('clock')+'<span id="balance">'+tickets()+'/10</span>','xMoney')+actionIcon('sound','サウンド切替',data.sound?'audio':'mute')+'</div></header><nav>'+tabs.map(([k,i,n])=>btn(k,ico(i)+'<span>'+n+'</span>',(screen===k||k==='xMore'&&['battle','duel'].includes(screen)||k==='xSelect'&&screen==='result')?'active':'' )).join('')+'</nav>'
}
function render(){
 hubObserver?.disconnect();
 visuals?.stop();
 if(screen==='fight'){clearTimeout(clockTimer);fight();return}
 app.innerHTML=bar()+'<main class="'+screen+'">'+({home,box,team,result,battle:battleHub,duel:ready}[screen])()+'</main>';refreshClocks();ticketView()
 if(screen==='battle'){
  fitHub()
  if(typeof ResizeObserver!=='undefined'){
   hubObserver??=new ResizeObserver(()=>fitHub())
   hubObserver.observe($('.hubPages'))
  }
 }
}
function go(s){modal.close();screen=s;focusSlot=-1;render()}
const modeList=[["📈", "急上昇"], ["📰", "総合ニュース"], ["🏆", "スポーツ速報"], ["🎬", "芸能ニュース"], ["💻", "ITニュース"], ["💹", "経済ニュース"], ["🕒", "今の時間"], ["📆", "曜日"], ["🍁", "季節の景色"], ["🎊", "年中行事"], ["☕", "日常"], ["🍱", "おうちごはん"], ["🍜", "外食"], ["🍰", "甘いもの"], ["🫖", "カフェ"], ["🐾", "犬と猫"], ["🦜", "いきもの"], ["🪴", "暮らし"], ["📚", "勉強"], ["💼", "仕事"], ["🎮", "ゲーム"], ["🕹️", "対戦ゲーム"], ["💎", "ソシャゲ"], ["🃏", "カード・ボドゲ"], ["📺", "アニメ"], ["📖", "漫画"], ["🎤", "推し活"], ["📡", "配信"], ["🎧", "音楽"], ["🎥", "映画・ドラマ"], ["🎨", "イラスト"], ["✍️", "小説・読書"], ["📷", "写真"], ["🧵", "手作り"], ["🤖", "模型・ホビー"], ["👗", "ファッション"], ["💄", "美容"], ["🖥️", "ガジェット"], ["🛠️", "開発・AI"], ["😂", "ネタ・大喜利"], ["⚾", "野球"], ["⚽", "サッカー"], ["🏀", "球技・競技"], ["🏃", "運動・筋トレ"], ["🏕️", "アウトドア"], ["✈️", "旅行"], ["🚃", "鉄道・交通"], ["🏍️", "車・バイク"], ["🌦️", "空と天気"], ["🏙️", "街歩き"]];
const modeGroups=['いま','暮らし','エンタメ','趣味','外遊び'];
function keywordDialog(){
 dialog('キーワードガチャ','<form id="keywordForm"><label for="keywordInput">5文字まで ・ 無料権または1枚1 X</label>'+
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
 const c=data.cat,word=c===9?'「'+esc(data.keyword)+'」':c===0&&data.mode>=0?'・'+modeName(data.mode):'';
 const ready=data.fateDay===xDay(xNow());
 return '<div class="art" role="img" aria-label="Xガチャマシン"></div><section class="xHome">'+
 '<div class="xLead"><span>𝕏　G A C H A</span><h1>あなたのツイートが、<br><em>必殺技</em>になる。</h1></div>'+
 baseButton('xSelect','<i>'+xIcon[c]+'</i><strong>'+xCats[c]+'ガチャ'+word+'</strong><small>変更</small>','xPick')+
 (xNetwork(c)?baseButton('xCat:'+c,esc(data.networks[c]?'@'+data.networks[c].handle+' ・ 前回候補 '+data.networks[c].count+'人':'手動リスト ・ '+(data.lists[c]?.length||0)+'人')+'　設定','netHome'):'')+
 '<div class="xPull">'+baseButton('xPull:1','単発ガチャ<small id="cost1"></small>')+baseButton('xPull:10','10連ガチャ<small id="cost10"></small>','ten')+'</div>'+
 '<div class="xUtil">'+baseButton('xPay','<span id="tickText">無料権 '+tickets()+' / 10</span>')+baseButton('rates','提供割合')+baseButton('search','ID検索')+'</div>'+
 '<div class="xDest">'+baseButton('xFate',ico('star')+'<b>今日の運命のXユーザー</b><small>'+(ready?'結果を見る':'無料')+'</small>')+
 baseButton('battle',ico('battle')+'<b>バトル</b><small>モード選択</small>')+'</div>'+
 (data.pendingX?baseButton('xResume','未受取の抽選を確認','sub'):'')+'</section>'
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
const naming=new Set(),titleWait63=new WeakMap();
function missingNames62(u){
 return u.live&&!u.masked&&slotList(u).some((a,i)=>!u.edit?.[i]&&!a.post&&a.name===a.standard)
}
function repairNames62(u){
 if(!u||u.pendingTitles||!missingNames62(u))return
 u.repair62=true;u.pendingTitles=true
 queueNames()
}
function nameProgress(){
 const n=drawn.filter(d=>data.box[d.h]?.pendingTitles).length;
 return n?'技名取得中 '+n+'枚':drawn.filter(d=>data.box[d.h]).length+'枚獲得'
}
function titleStatus63(u){
 if(!u.live||u.masked)return ''
 const slots=slotList(u),n=slots.filter(a=>a.post).length
 const count=Math.max(n,u.titleCount63||0)
 const status=u.pendingTitles?'取得中…':missingNames62(u)?(u.nextTitle63>Date.now()?'再取得待ち':'不足分は原技名'):''
 return '<small data-naming="'+u.uid+'">投稿候補 '+count+'件 ・ 投稿名 '+n+'/6'+(status?' ・ '+status:'')+'</small>'
}
async function fillNames(card){
 const h=card.uid;
 let result;
 for(let attempt=0;attempt<2;attempt++){
   try{
     if(card.cid&&!card.outOfSync){result=await apiX('names',{id:card.cid},12500);break}
     const r=await fetch('/api/titles?id='+encodeURIComponent(account(card))+'&xid='+encodeURIComponent(card.xid||'')+(card.deepTitles||card.discoveryPost?'&deep=1&exclude='+encodeURIComponent(card.discoveryPost||''):''),{signal:AbortSignal.timeout(12500),cache:'no-store'});
     if(r.ok){result=await r.json();break}
     if(r.status<500)break
   }catch{}
   if(!attempt)await new Promise(resolve=>setTimeout(resolve,800))
 }
 const u=data.box[h];
 if(!u?.pendingTitles||u.masked||account(u)!==account(card))return;
 if(result?.busy63&&!result.titleCount63){
  titleWait63.set(u,Date.now()+3000)
  setTimeout(()=>{if(data.box[h]===u&&u.pendingTitles)queueNames()},3100)
  return
 }
 const slots=slotList(u),keep=(a,i)=>u.edit?.[i]||u.repair62&&(a.post||a.name!==a.standard);
 const kept=slots.filter(keep),seen=new Set(kept.map(a=>a.name)),ids=new Set(kept.map(a=>a.post?.id).filter(Boolean)),choices=[];
 if(u.rarePost){seen.add(u.rarePost.title);ids.add(u.rarePost.id)}
 for(const t of [...(result?.titles||[]),...(result?.phrases||[]),...u.titles,...(u.phrases||[])]){
   if(!t?.title||unsafeText(t.title)||xState.hidden?.includes(xHash('post:'+t.id))||(u.discoveryPost&&u.discoveryPost===String(t.id))||seen.has(t.title)||ids.has(t.id))continue;
   seen.add(t.title);ids.add(t.id);choices.push(t)
 }
 const titles=slots.map((a,i)=>keep(a,i)?u.titles[i]||null:choices.shift()||null);
 const names=slots.map((a,i)=>keep(a,i)?a.name:titles[i]?.title||a.standard);
 const rarePost=u.rarePost||(u.unique>0&&u.unique<=400?(result?.rarePost||(!u.cid?choices.shift():null)):null);
 const next=snapshot({...u,titles,rarePost:rarePost&&!unsafeText(rarePost.title)&&!xState.hidden?.includes(xHash('post:'+rarePost.id))?rarePost:null,phrases:choices.slice(0,14),fixed:{...u.fixed,names}},u.serial,u.day);
 delete next.pendingTitles;delete next.discoveryPost;delete next.deepTitles;
 next.titleCount63=Math.max(u.titleCount63||0,result?.titleCount63||0,ids.size)
 const retry=result?.busy63?3000:result?.after63?Math.min(21601000,result.after63+600):!result?30000:0
 next.nextTitle63=retry?Date.now()+retry:0
 next.repair62=true;next.titleSync63=true
 if(missingNames62(next)&&u.deepTitles){next.deepTitles=true;next.discoveryPost=u.discoveryPost}
 data.box[h]=next;save();
 if(missingNames62(next)&&(retry||!u.repair62))setTimeout(()=>{
   if(data.box[h]===next&&!document.hidden)repairNames62(next)
 },retry||12500);
 const progress=$('#nameProgress');
 if(progress)progress.textContent=nameProgress();
 if(modal.open&&modal.querySelector('[data-naming="'+h+'"]')){
   const y=modal.querySelector('section').scrollTop;
   info(next);modal.querySelector('section').scrollTop=y
 }
}
function queueNames(){
 for(const u of owned().reverse()){
   if(naming.size>=3||loading)break;
   if(!u.pendingTitles||naming.has(u.uid)||titleWait63.get(u)>Date.now())continue;
   naming.add(u.uid);
   fillNames(u).catch(()=>{delete u.pendingTitles}).finally(()=>{naming.delete(u.uid);queueNames()})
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
  base.rolledGrade=rollGrade();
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
const failedImages=new Map();
function faceURL(u){
 if(u.masked||!xHandle(u.handle)||/^hidden_?\d+$/i.test(u.handle))return '';
 const p=typeof u.avatar==='string'&&u.avatar.match(/^https:\/\/pbs\.twimg\.com(\/profile_images\/\d+\/[\w.-]+\.(?:jpe?g|png|webp|gif))(?:\?.*)?$/i);
 return '/api/face?id='+u.handle.toLowerCase()+(p?'&p='+encodeURIComponent(p[1]):'')
}
function faceError(im){
 const src=im.getAttribute('src');
 if(failedImages.size>=256)failedImages.delete(failedImages.keys().next().value);
 failedImages.set(src,Date.now()+12000);
 im.remove()
}

const mon=u=>u.handle.replaceAll('_','').slice(0,2).toUpperCase();
function avatar(u){
 const hue=[...u.handle].reduce((n,c)=>n*33+c.charCodeAt(0),1)%360;
 const src=faceURL(u);
 return '<div class="avatar'+rareClass(u)+'" style="--h:'+hue+'"><span>'+esc(mon(u))+'</span>'+(!src||failedImages.get(src)>Date.now()?'':'<img alt="" referrerpolicy="no-referrer" src="'+esc(src)+'" onerror="faceError(this)">')+'</div>'
}
function title(t,side=''){return '<div class="heading"><h2>'+t+'</h2>'+side+'</div>'}
function result(){
 const left=drawn.filter(d=>!d.dropped&&Object.hasOwn(data.box,d.h));
 const row=left.map((d,i)=>{
   const u=data.box[d.h];
   return '<div class="reveal" style="--c:'+colors[u.rarity]+';--i:'+i+'">'+btn('info:'+d.h,'<span class="grade">'+rareSymbol(u)+grades[u.rarity]+'</span><small>'+(rareLabel(u)||(d.new?'NEW':'#'+u.serial))+'</small>'+avatar(u)+'<b>'+esc(u.name)+'</b><span>@'+esc(u.handle)+'</span>','tile'+rareClass(u))+actionIcon('trash:'+d.h,'1枚捨てる　'+esc(u.name),'trash','bin')+'</div>'
 }).join('');
 return title(esc(drawLabel)+' <small id="nameProgress">'+nameProgress()+'</small>' ,justRemoved?btn('undoDrop','元に戻す','sub'):btn('home','戻る','sub'))+
 '<div class="scroll results '+(left.length===1?'solo':'')+'">'+(row||'<p>カードはありません</p>')+'</div><div class="row">'+baseButton('xShare:draw',ico('share')+'共有','sub')+baseButton('xPull:10','もう10連','sub')+(data.guide&&data.team.length===4?btn('xFirst','初戦へ','action yellow'):btn('battle',ico('battle')+'バトルへ','action yellow'))+'</div>'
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
 const count=new Map();for(const u of owned())count.set(account(u),(count.get(account(u))||0)+1);
 const items=owned().filter(u=>{
   if(!filterCardX(u,count))return false;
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
 return title('カード <small>'+owned().length+'枚</small>',xRow(xb('xDex:0','図鑑'),xb('xFilter','絞り込み'),justRemoved?btn('undoDrop','元に戻す','sub'):''))+(owned().length?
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
 return title('編成 <small>'+data.team.length+'/4 ・ コスト '+costOf(teamCards())+'</small>',justRemoved?btn('undoDrop','元に戻す','sub'):btn('battle',ico('battle')+'バトルへ','action yellow'))+
 formation(teamCards(),true)+'<div class="teamLinks">'+btn('xShare:team','共有','sub')+btn('plans','作戦・おまかせ編成','sub')+'<small>'+esc(labels(teamCards()).join(' ・ ')||'連携を探す')+'</small></div>'+'<div class="benchhead"><h3>'+(focusSlot<0?'入れ替える枠を選択':pos(focusSlot)+' と交代する相手を選択')+'</h3>'+sortField()+'</div>'+
 '<div class="bench scroll">'+(sorted().map(u=>{
 const i=data.team.indexOf(cardId(u));
 return '<div class="reserve">'+btn('swap:'+cardId(u),'<span>'+(i<0?'控え':pos(i))+'</span><b>'+esc(u.name)+' <small class="serial">#'+u.serial+'</small></b><small>'+grades[u.rarity]+'  C'+(u.rarity+1)+'　HP '+u.hp+'　攻 '+u.atk+'</small>',i<0?'':'deployed')+actionIcon('info:'+cardId(u),'詳細　'+esc(u.name),'info')+'</div>'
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
 const rewards=u.loot.map(i=>({...piece(slotList(u)[i],i),...(u.cid&&!u.outOfSync?{lootX:u.cid+'-'+i}:{})}));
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
 if(screen==='fight'&&u.side===1)return dialog('敵の詳細','<div class="profile">'+avatar(u)+'<div><b>'+esc(u.name)+'</b><small> @'+esc(u.handle)+'</small></div></div>'+enemyStats64(u)+inspect61(u).replace('<details open>','<details>')+enemyMoves64(u)+'<details><summary>タイプと相性</summary>'+xCardPanel(u,false)+'</details>',true);
 const h=cardId(u);
 const entries=u.storyEnemy?[['技の基準','固定'],['速さ補正','ID別']]:u.partial?[['プロフィール','未取得'],['直近の投稿への反応',fmt(u.reacts)]]:[['フォロワー',fmt(u.f)],['フォロー',fmt(u.b)],['投稿数',u.posts==null?'未取得':fmt(u.posts)],['メディア',u.m==null?'未取得':fmt(u.m)],['推定反応率',u.er==null?'未取得':u.er+'%'],['FF比',fmt(+(u.ratio||0).toFixed(2))],['開設年月',u.joined?.slice(0,7)],['経過',fmt(u.days)+'日']];
 const mine=Object.hasOwn(data.box,h)&&!u.boss&&screen!=='fight'&&!u.rental;
 if(mine&&!u.pendingTitles&&missingNames62(u)&&(!u.repair62||u.cid&&(!u.titleSync63||u.nextTitle63&&Date.now()>=u.nextTitle63)))repairNames62(u);
 if(mine&&typeof location!=='undefined')auditCard(u);
 const content=(items,passive)=>'<section class="'+(passive?'passive':'activeSkills')+'"><h3>'+(passive?'パッシブ':'スキル')+'</h3>'+items.map((a,i)=>
 '<div class="skill"><b><small>'+(a.exclusive&&!a.passive?'B':'#')+a.id+'</small> '+reading61(a.name)+'</b>'+
 (a.post&&/^\d{8,21}$/.test(a.post.id)?'<div class="origin">'+reading61(a.standard)+' ・ '+age61(a.post)+' · <a href="https://x.com/i/status/'+a.post.id+'" target="_blank" rel="noopener noreferrer">元の投稿 ↗</a></div>':'')+
 (passive?'':'<div class="skillmeta">MP '+a.cost+' ・ CT '+a.ct+'手'+(mine?'<label>優先度<select aria-label="スキル'+(i+1)+'の優先度" data-user="'+h+'" data-priority="'+i+'">'+[0,1,2,3].map(n=>'<option value="'+n+'" '+(n===priority(u,i)?'selected':'')+'>'+['使わない','低','標準','高'][n]+'</option>').join('')+'</select></label>':'')+'</div>')+
 '<div class="tags">'+powerText(a)+'</div><p class="brief61">'+esc(a.desc.split(/[。／]/)[0])+'</p><details><summary>効果と相性</summary><span>'+esc(a.desc)+'</span>'+terms61(a)+'<small>'+compatibility(a)+'</small></details></div>').join('')+'</section>';
 dialog('カード詳細',inspect61(u)+'<div class="profile">'+avatar(u)+'<div><h2>'+esc(u.name)+'</h2><a href="https://x.com/'+esc(u.handle)+'" target="_blank" rel="noopener noreferrer">@'+esc(u.handle)+'</a></div><b style="color:'+colors[u.rarity]+'">'+(u.storyEnemy?'敵':u.partial?'仮':grades[u.rarity])+(u.serial?' <small>#'+u.serial+'</small>':'')+'</b></div>'+
 (mine?'<p>コスト '+(u.rarity+1)+(validGrade(u.rolledGrade)?'　レア度補正 ＋'+5*u.rarity+'% ・ 会心と抵抗 ＋'+u.rarity:'　旧カード')+'</p>':'')+rareBox(u)+xCardPanel(u,mine)+'<div class="roleLine">'+roleText(u)+'　'+(frontFit(u)?'前衛向き':'後衛向き')+'</div>'+
 '<div class="metrics">'+['hp','atk','def','int','spd'].map((k,i)=>'<div>'+['HP','攻撃','防御','知力','速さ'][i]+' <b>'+u[k]+'</b></div>').join('')+'</div>'+
 (mine?'<div class="growNav">'+btn('grow:'+h,'◆ 育成　'+levelOf(u)+'凸　›','action yellow')+btn('moves:'+h,'技の移動　'+data.vault.length,'sub')+'</div><div class="row manage">'+btn('replace:'+h,data.team.includes(h)?'編成を確認':'編成に入れる','action blue')+btn('trash:'+h,ico('trash')+'捨てる','danger')+'</div>':'')+
 (mine?titleStatus63(u)+(!u.pendingTitles&&missingNames62(u)?btn('xRepairNames:'+h,'空き枠の技名を再取得','sub'):''):'')+
 '<div class="skills">'+content(u.skills,false)+content(u.pass,true)+'</div>'+
 (u.arena||u.boss?'':'<details><summary>入手時のデータと抽選値</summary><p>'+new Date(u.day).toLocaleString('ja-JP')+'</p><p>'+entries.map(x=>x.join(' ')).join('　')+'</p><p>スキル　'+u.seeds.slice(0,3).map(fmt).join(' / ')+'<br>パッシブ　'+u.seeds.slice(3).map(fmt).join(' / ')+'</p><p>'+source(u)+'</p></details>'),true)
}
function source(u){if(u.towerEnemy)return '公開投稿から抽選。技と速さはIDや投稿の反応をもとに決定し、能力は階数に応じて調整。';if(u.storyEnemy)return '公開名簿をもとにしたストーリー専用の敵。技はユーザー名（@ID）から算出して固定。能力はステージに応じたゲーム内の値です。';if(u.partial)return 'Yahoo!リアルタイム検索で投稿者を確認。プロフィール未取得のため共通の基礎値を使用。技はアカウントIDの下9桁を3桁ずつ分けた値（IDがなければユーザー名からの計算値）と投稿への反応数から仮決定。入手時の値を保持しています。';return (u.live?'FxTwitterで取得した公開値':'TwStalker掲載の公開値を丸めた参考データ。開設日は月初で計算')+'。'+(u.n?'反応率は確認できた投稿'+u.n+'件の返信・リポスト・いいねの合計を表示数で割った概算。':'反応率不明のため知力はFF比と基礎値から計算。')+(u.posts==null?' 総投稿数が不明のため、メディア投稿頻度・フォロー数・フォロワー数・経過日数とID補正で速さを算出（基礎値'+u.profileSpeed+'）。技の抽選には投稿数を加算しません。':'')+(u.m==null?' メディア数は不明。防御は共通の基礎値87、技の抽選では加算なし。':'')}
function rates(){
 dialog('提供割合','<h3>カードのレア度</h3><p>どのアカウントも同じ確率。1枚ずつ抽選し、特殊個体とは別に決まります。</p>'+grades.map((g,i)=>'<div class="rankline"><b style="color:'+colors[i]+'">'+g+'</b> コスト '+(i+1)+'　能力 ＋'+i*5+'%<b>'+gradeWeights[i]/100+'%</b></div>').join('')+'<p>新規カードのHP・攻撃・防御・知力・速度・支援に適用。会心と抵抗は1段階につき＋1。以前のカードは入手時のまま。</p><h3>特殊個体</h3><p>1枚につき専用枠を1回抽選。通常は98.74%。ID検索は従来どおり専用枠なし。</p>'+formsX.slice(1).map((f,i)=>'<div class="rankline">'+f[0]+'　'+f[2]+'種類 <b>'+f[3].toFixed(2)+'%</b>'+btn('xDemo:'+(i+1),'演出','sub')+'</div>').join('')+
 '<p>無料権は最大10回。1分で1回回復。コインは1枚1 X、ID検索は5 X。取得失敗時の消費なし。</p><details><summary>抽選対象・レア度</summary><p>全国は全公開投稿のうち検索で取得できた候補が対象。直近最大500枚の履歴から、最近引いていない人を優先。候補が少ない場合は重複あり。キーワードは最大100件。カテゴリは選定リストと公開情報で分類し、網羅性や本人性は保証しません。</p><p>通常技の抽選配分</p>'+bands.map((n,i)=>'<p>'+grades[i]+'　#'+((bands[i-1]||0)+1)+'〜'+n+'　'+odds[i]/100+'%</p>').join('')+'</details>'+btn('xDex:4','専用能力図鑑','sub'))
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
 const known=bookTab>=3?new Set(owned().filter(v=>rareId(v)&&rareId(v)<=400&&(rareId(v)>250)===(bookTab===4)).map(v=>rarePower(v).id)):new Set(owned().flatMap(u=>u[bookTab?'pass':'skills'].map(x=>x.id)));
 const pages=Math.max(1,Math.ceil(results.length/10));
 bookPage=Math.min(pages-1,Math.max(bookPage,0));
 $('.booklist').innerHTML=results.slice(bookPage*10,bookPage*10+10).map(a=>'<div class="skill"><b><small>'+(bookTab===2?'B':'#')+a.id+'</small> '+reading61(bookTab===4?a.crest+'・'+a.effect:a.name)+(bookTab===1||bookTab>=3?'':'　<small>MP '+a.cost+' ・ CT '+a.ct+'手</small>')+(bookTab!==2&&known.has(a.id)?' <small>所持</small>':'')+'</b><div class="tags">'+powerText(a)+'</div><span>'+a.desc+'</span>'+(bookTab>=3?btn('rareTrial:'+(a.id+(bookTab===4?250:0)),ico('play')+'貸出で試す','sub tryRare'+(bookTab===4?' eternal':' radiant')):'')+'</div>').join('')||'<p>該当する技がありません</p>';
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
 '<details><summary>Xコインと交換券</summary><p>最初に30 X。各カテゴリで無料権または1枚1 X、ID指定は5 X。取得できなければ消費しません。連勝の塔・ストーリー・毎日のボスで補充できます。特技とパッシブの交換券はストーリーの偶数ステージで交互に手に入ります。</p></details><details><summary>投稿が技名になる条件</summary><p>獲得後に本人の公開投稿・返信を年代別に抽選します。通常は20件から始め、時間と取得先の状況に応じて最大1,000件。全期間に候補があれば30日より前を65%の重みで選びます。取得できない年代は除外。反応数は使いません。スキルとパッシブに投稿中の短いフレーズを12文字以内で交互に割り振り、足りない分は通常名になります。名前だけが変わり、効果は図鑑と共通です。</p></details>'+
 '<details><summary>限界突破・技の移動</summary><p>カード詳細の育成から同じIDのカードか想いの欠片を使って、最大20凸まで強化。1凸で基本5能力＋5%と技の抽選権1回。捨てたカードの技は同じ種類の枠へ移せます。</p></details><h3>前衛と後衛</h3><p>編成で枠を押し、交代相手を選択。通常攻撃は生きている前衛を優先します。後衛を狙う技や列を貫く技もあります。4人未満なら不足分を借りて練習できます。</p>'+
 '<h3>自動戦闘</h3><p>速さに応じて水色のゲージが伸び、1,000で行動。緑はHP。全滅させると勝利。61手目から攻撃が強まり、81手目から回復が減少。通常100手、ボス160手で残りHP割合を比較します。前衛は被ダメージを10%軽減し、後衛は抵抗に加えて状態付与を5%回避。NとRはUR以上に与ダメージ＋15%。</p>'+
 '<details><summary>スキルとパッシブ</summary><p>各3つ。スキルはMPと再使用までの待ち時間（CT）が必要です。CTは自分の手番で減ります。作戦室で方針と行動条件を設定。個別条件を上から判定し、指定がなければ優先度と状況で判断します。MPは毎手1、通常攻撃で追加2、防御で追加3回復。弱体中でもパッシブは発動します。</p></details>'+
 '<details><summary>ストーリーと連勝の塔</summary><p>ストーリーは公開名簿（Wikidata、ツイナビなど）から選んだ2,000アカウントで構成。各チームを同じ強さで36戦ずつ試し、勝ちにくい順に終盤へ配置。塔は最近の公開投稿から抽選。実在の人物・団体とは無関係の非公式ゲームです。</p></details><details><summary>能力と保存</summary><p>攻撃はフォロワー数、防御はメディア数、知力は反応率とFF比、HPはフォロワー数と経過日数、速さは投稿頻度から計算。総投稿数が不明なら、メディア投稿頻度やフォロー数、フォロワー数、経過日数とID補正で決まります。投稿数などから計算した抽選値を1万周期で番号に変換。同系統は同レア内で次へ。技名は投稿から抽選し、効果は技番号で固定。</p><p>このブラウザに保存。能力はゲーム専用の数値です。非公式作品。<a href="/license" target="_blank">MIT License</a></p></details>')
}
// Tactical setup is optional. Defaults let a player start immediately.
const dateKey=()=>xDay(xNow());
const dayRule=()=>dateKey()%gameRules.length;
const powerText=a=>(a.exclusive?'':'<em class="tier" style="color:'+colors[a.rank]+'">'+grades[a.rank]+'</em> ')+a.tags.map(x=>'<i class="tag">'+esc(x)+'</i>').join(' ');
const roleText=u=>rolesOf(u).join(' / ');
const frontFit=u=>rolesOf(u).some(x=>['タンク','反撃'].includes(x))||u.def>u.int*1.2;
const costOf=arenaCost;
const ruleOK=(v,i)=>i===1?v.rarity<2:i===9?v.f<1000:i===39?!rareId(v):true;
const selectBox=(id,list,value)=>'<select aria-label="'+id+'" id="'+id+'">'+list.map((v,i)=>'<option value="'+i+'" '+(value===i?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select>';
function labels(team){
 const all=team.flatMap(c=>c.skills),set=new Set();
 for(const a of all)if(a.type===7&&all.some(t=>t.type===8&&t.element===a.element))set.add(statusList[a.element]+burstList[a.element]);
 const pair=team.map(u=>({roles:rolesOf(u)}));
 for(let i=0;i<2&&i<team.length;i++){const link=linkName(pair[i],pair[i+2]);if(link)set.add(link)}
 return [...set]
}
function autoTeam(type,silent=false,roster=owned()){
 const enemyMix=typeof storyCast!=='undefined'&&data.story<500?storyTeam(storyCast,data.story+1):[];
 const candidates=roster.filter(v=>type!==4||ruleOK(v,dayRule())),chosen=[];
 for(let i=0;i<4;i++){
  let best,value=-1;
  const cheapest=type===5?uniqueAuthors(candidates.filter(v=>!chosen.some(t=>key(t)===key(v))).sort((a,b)=>a.rarity-b.rarity)).slice(0,4-i):[];
  for(const c of candidates){
   if(chosen.some(v=>key(v)===key(c)))continue;
   if(type===5){
    const reserve=cheapest.filter(t=>key(t)!==key(c)).slice(0,3-i);
    if(reserve.length<3-i||costOf(chosen)+c.rarity+1+costOf(reserve)>12)continue
   }
   const tags=rolesOf(c);
   const benefit=labels(chosen.concat(c)).length;

   const danger=type===4&&dayRule()===17||!!enemyMix?.some(e=>e.skills.some(a=>a.type===7));
   const types=typesOf(c);
   const bonus=(danger?c.res*3:0)+(types.includes('ヒーラー')&&i>=2?c.sup*.55:0)+(types.includes('スタッカー')&&chosen.some(v=>frontFit(v))?55:0)+(types.includes('ジャマー')&&enemyMix?.some(e=>frontFit(e))?50:0)+(!chosen.some(v=>typesOf(v)[0]===types[0])?44:0);
   const score=bonus+(rareId(c)?95:0)+((i<2)===frontFit(c)?125:0)+c.hp*.1+c.def*(type===2?2:.5)+c.atk*(type===1?2:.6)+c.int*.45+c.spd*.4+benefit*(type===3?500:90)+(!chosen.some(v=>rolesOf(v).includes('回復'))&&tags.includes('回復')&&type!==1?140:0);
   if(score>value){best=c;value=score}
  }
  if(best)chosen.push(best)
 }
 if(!chosen.length||type>=4&&chosen.length<4){toast('条件に合うメンバーが足りません');return}
 data.team=chosen.map(cardId);opp=[];if(silent)return true;save();go('team');toast('編成を変更しました')
}
function planPanel(){
 const team=teamCards(),links=labels(team);
 const partial=team.flatMap(c=>c.skills).find(a=>a.type===7&&!team.some(u=>u.skills.some(t=>t.type===8&&t.element===a.element)));
 if(partial)links.push(burstList[partial.element]+'があれば連携')
 dialog('作戦室','<p>編成コスト '+costOf(team)+' ／ Xアリーナは12まで</p><div class="choices">'+['おまかせ','火力重視','耐久重視','連携重視','日替わり用','コスト12'].map((s,i)=>btn('auto:'+i,s,'sub')).join('')+'</div>'+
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
let hubObserver,hubIndex=0
function hubLayout(width,height,count){
 const columns=width>=860?5:width>=630?4:width>=465?3:2
 const gap=width<465?8:12
 const minHeight=width<360?74:78
 const rows=Math.ceil(count/columns)
 const paged=rows*minHeight+(rows-1)*gap>height
 const room=height-(paged?44+gap:0)
 const capacity=columns*Math.max(1,Math.floor((room+gap)/(minHeight+gap)))
 const pages=Math.ceil(count/capacity)
 // Balance the last page instead of leaving a single button on it.
 const size=pages===1?count:columns*Math.ceil(count/(pages*columns))
 return {columns,gap,pages,size}
}
function fitHub(step=0){
 const wrap=$('.hubPages')
 if(!wrap?.clientWidth)return
 const grid=wrap.querySelector('.modeTiles'),items=[...grid.children],pager=wrap.querySelector('.hubNav')
 const {columns,gap,pages,size}=hubLayout(wrap.clientWidth,wrap.clientHeight,items.length)
 const page=(Math.floor(hubIndex/size)+step+pages)%pages
 hubIndex=page*size
 wrap.style.setProperty('--hub-gap',gap+'px')
 grid.style.gridTemplateColumns='repeat('+columns+',minmax(0,1fr))'
 grid.style.gridTemplateRows='repeat('+Math.ceil(size/columns)+',minmax(0,1fr))'
 items.forEach((el,i)=>{el.hidden=i<hubIndex||i>=hubIndex+size})
 pager.hidden=pages===1
 pager.querySelector('output').textContent=(page+1)+' / '+pages
}
function battleHub(){
 const team=teamCards(),link=labels(team);
 const modes=[
  ['story','ストーリー',data.story+' / 500','book'],
  ['tower','連勝の塔','第'+(data.run?.floor||1)+'階 ・ 最高'+data.best+'連勝','up'],
  ['boss','トレンドボス',data.bossWin===dateKey()?'本日撃破済み':'初回撃破 ＋15 X','trophy'],
  ['daily','本日の最強編成',gameRules[dayRule()],'swap'],
  ['xDraft','デイリードラフト','12枚から4枚を選ぶ','cards'],
  ['xArena','Xアリーナ','通常・週間 各20戦','trophy'],
  ['duel','フリーバトル',link.join(' ・ ')||'4 vs 4　CPU対戦','battle'],
  ['xFriends','フレンド対戦','挑戦状と対戦記録','team'],
  ['summit','全国ランキング','連勝の塔 TOP 50','up'],
  ['replay','リプレイ',data.replay?'前回のアリーナ戦':'対戦後に記録','play']
 ]
 return title('バトル <small>'+data.wins+'勝</small>','<div class="fxHub">'+btn('xManual:0','戦闘ガイド','sub')+(visuals?btn('theater','演出','sub'):'')+btn('plans','作戦室','sub')+'</div>')+
 '<div class="battleMenu"><div class="deckStrip">'+btn('team',team.map(v=>avatar(v)).join('')+'<span>編成 '+team.length+'/4</span>','deckTeam')+'<small>'+(!team.length?'作戦室でおまかせ編成':esc(plans[data.strategy||0])+' ・ '+esc(supers[data.ultimate||0]))+'</small></div>'+
 '<div class="hubPages"><div class="modeTiles">'+modes.map(m=>menuCard(...m)).join('')+'</div>'+
 '<div class="hubNav" hidden><button class="sub" data-a="hubPage:-1" aria-label="前のページ">＜</button><output aria-live="polite"></output><button class="sub" data-a="hubPage:1" aria-label="次のページ">＞</button></div></div></div>'
}
function startMode(mode,enemy,opt={}){
 prepareParty();
 if(mode==='daily'&&party.some(v=>!ruleOK(v,dayRule())||v.rental&&[1,9].includes(dayRule()))){
  dialog('編成条件','<p>'+gameRules[dayRule()]+'に合う手持ち4枚で挑戦してね。</p>'+btn('auto:4','条件に合わせて編成','action blue'));return
 }

 if(!enemy){reroll();enemy=opp}
 if(mode==='daily'&&[1,9,39].includes(dayRule())){
  const list=mix(uniqueAuthors([...owned(),...pool.map(v=>card(v))].filter(v=>ruleOK(v,dayRule()))));
  enemy=list.slice(0,4)
 }
 if(mode==='daily'&&dayRule()===6){
  const reset=v=>{const core=card(v,v.day,[]);return {...v,bases:Object.fromEntries(growthStats.map(k=>[k,boost(core[k],levelOf(v))]))}};
  party=party.map(reset);enemy=enemy.map(reset)
 }
 if(mode==='daily'&&dayRule()===38){
  const flat=v=>v.fixed?{...v,...Object.fromEntries(growthStats.map(k=>[k,v.fixed[k]])),limit:0}:v;
  party=party.map(flat);enemy=enemy.map(flat)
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
 const old=opt.mode==='replay'&&!opt.engine&&typeof legacy60!=='undefined'
 battle=old?legacy60.createBattle(cards.map(legacy60.arenaCard),opt):createBattle(cards,opt);battle.legacy=old;battle.practice=!['arena','replay'].includes(opt.mode)&&cards.slice(0,4).some(u=>u.rental);
 battle.startCards=cards;
 visuals?.stop();screen='fight';modal.close();fight();planTick();visuals?.battle(battle,false,data.sound?audio:null,effectMode(),data.speed)
}
function rematch(){
 const b=battle,m=b.opt.mode;
 if(m==='rareTrial')return rareTrial(b.opt.unique);
 if(m==='tower')return towerMenu();
 if(m==='story')return storyMenu(b.opt.stage+(b.result?0:1));
 if(m==='replay'&&b.opt.source)return launch(b.startCards,{...b.opt});if(m==='arena'||m==='replay')return replayMatch();
 if(m==='boss')return openBoss();
 if(m==='daily')return startMode('daily',null,{rule:dayRule()});
 startFight()
}
function settle(b){
 if(b.paid)return;b.paid=true;
 const o=b.opt;
 if(['arena','replay','rareTrial'].includes(o.mode)||b.practice)return;
 if(b.us)trackBattle(b);if(!b.result)data.wins++;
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
  if(xCertified(teamCards())&&teamCards().length===4)apiX('storyClaim',{stage:o.stage,seed:o.seed,ids:onlineIds()}).catch(()=>{})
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
 towerHint64(n,r)+btn('climb',r?.pending?'中断した戦闘を再開':teamCards().length<4?'4人を編成する':'挑戦する','action yellow')+
 '<p>全階4対4。初めての'+(data.milestone+5)+'連勝で＋10 X。敗北・引き分け・精算で1勝につき1 X。</p>'+
 '<div class="row">'+btn('summit','全国順位','sub')+btn('xShare:tower','記録を共有','sub')+(r?btn('cash','精算 ＋'+(n-1)+' X','sub'):'')+'</div>'+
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
function enemyStats64(u){
 return '<div class="metrics" style="grid-template-columns:repeat(4,minmax(0,1fr));row-gap:10px;padding:10px 0">'+
 ['hp','atk','def','int','spd','crit','sup','res'].map((k,i)=>'<div>'+['HP','攻撃','防御','知力','速さ','会心','支援','抵抗'][i]+'<b>'+round(u[k])+(i===5||i===7?'%':'')+'</b></div>').join('')+'</div>'
}
function enemyMoves64(u){
 return [u.skills,u.pass].map((list,p)=>'<h3>'+(p?'パッシブ':'特技')+'</h3>'+list.map((a,i)=>
 '<details style="overflow-wrap:anywhere"><summary>'+(i+1)+'　'+reading61(a.name)+(p?'':'　<small>MP '+a.cost+' / CT '+a.ct+'</small>')+'</summary>'+
 '<small>'+(a.exclusive?'専用 ':'')+'#'+a.id+'　'+(a.tags||[]).map(esc).join(' ・ ')+'</small><p>'+esc(a.desc)+'</p>'+terms61(a)+
 (a.post&&/^\d{8,21}$/.test(a.post.id)?'<a href="https://x.com/i/status/'+a.post.id+'" target="_blank" rel="noopener noreferrer">'+esc(a.standard||'元の投稿')+' ↗</a>':'')+'</details>').join('')).join('')+
 (u.special?'<details><summary>特殊個体　'+esc(u.special.name)+'</summary>'+rareBox(u)+'</details>':'')
}
function enemyRoster(foes){return foes.map((v,j)=>'<details><summary class="enemySummary">'+avatar(v)+(j<2?'前衛':'後衛')+'　'+esc(v.name)+'</summary>'+enemyStats64(v)+'<small>@'+esc(v.handle)+' ・ '+plans[v.strategy]+'</small>'+enemyMoves64(v)+'</details>').join('')}
function towerHint64(n,r){
 if(r?.pending&&!r.pending.foes[0].tower64)return '<p>中断した階は旧ルールで再開</p>'
 const next=Math.ceil(n/5)*5,rule=floorRule64(next)
 return '<div class="weakness"><b>'+(next===n?'この階':next+'階の予告')+' ・ '+gameRules[rule]+'</b><span>両チーム共通　'+({21:'開幕時に最大HPの20%の盾',19:'後衛の攻撃・知力＋30%',17:'状態異常の持続＋1行動',18:'前衛の攻撃・知力＋30%',7:'消費MP半減（端数切り上げ）',3:'遅いほど先に動ける',20:'回復量＋70%',33:'追撃に追加ダメージ'})[rule]+'</span></div>'
}
function storyMenu(stage){
 leaveResult();
 const n=max(1,min(stage||data.story+1,500,data.story+1)),i=Math.floor((n-1)/50),[title,line]=chapters[i],p=storyPrize(n),foes=storyTeam(storyCast,n);
 const start=Math.floor((n-1)/10)*10+1;
 const {rank,plan}=formation64(n);
 dialog('ストーリー　'+data.story+' / 500','<div class="summit">第'+(i+1)+'章　'+title+'<h2>STAGE '+n+'</h2>'+(rank===3?'章決戦 ・ ':rank===2?'関門 ・ ':'')+plan[0]+'の陣 ×'+rank+'</div><p>'+plan[1]+'</p>'+
 '<p>'+(data.story===500&&n===500?'「おはよう、世界」——500通目の返信で、止まっていた時間が動き出した。':line)+'</p>'+
 '<div class="stages">'+Array.from({length:10},(_,k)=>btn('story:'+(start+k),start+k,start+k===n?'sel':start+k<=data.story?'won':'',start+k>data.story+1)).join('')+'</div>'+
 '<div class="row">'+btn('story:'+(start-10),'前の10','sub',start===1)+btn('story','最前線','sub')+btn('story:'+(start+10),'次の10','sub',start+10>min(500,data.story+1))+'</div>'+
 '<p>'+(n<=data.story?'クリア済み':'初回 ＋'+p.x+' Xコイン　'+(ticketNames[p.ticket-1]||''))+'</p>'+
 btn('episode:'+n,teamCards().length<4?'4人を編成する':'バトル開始','action yellow')+
 '<h3>敵の固定構成</h3><small>アイコンで能力を確認 ・ 技名で効果を開く</small>'+enemyRoster(foes))
}
function inventory(){
 dialog('アイテム一覧','<div class="summit">所持 Xコイン<h2>𝕏 '+data.coins+'</h2>追加ガチャ 1枚 1 X　・　ID指定 5 X</div>'+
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
 const finish=()=>{changeSlot(a,i,right);changeSlot(b,j,left);opp=[];justRemoved=null;data.ticketsX[type]--;save();render();inventory();toast('技を交換しました')};
 const local=()=>{xActions.xLocalTrade=()=>{delete xActions.xLocalTrade;if(a.cid)a.outOfSync=true;if(b.cid)b.outOfSync=true;finish()};dialog('端末の交換券を使用','<p>端末内の技交換に進むと、この2枚は週間大会・挑戦状・展覧会の対象外になります。</p>'+xRow(xb('close','やめる'),xb('xLocalTrade','端末で交換する')))};
 if(!a.cid&&!b.cid)return finish();
 if(!xCertified([a,b]))return local();
 if(growthLock)return;
 growthLock=true;
 return apiX('trade',{id:a.cid,other:b.cid,i,j}).then(finish).catch(e=>e.status===422?local():toast(e.message)).finally(()=>growthLock=false)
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
 const counters=b.boss.style===9?'全員の通常攻撃':teamCards().flatMap(v=>v.skills.filter((a,i)=>priority(v,i)&&counter64(b.boss.style,a)).map(a=>esc(v.name)+'「'+esc(a.name)+'」')).join('、')||'該当技なし';
 dialog('今日のトレンドボス','<div class="bossFace">'+btn('bossInfo:0',avatar(b)+'<small>能力を見る</small>','sub')+'<div><small>本日のゲスト外見</small><b>'+esc(b.name)+'</b><small>@'+esc(b.handle)+'</small></div></div>'+
 '<p>'+esc(state.fallback?'ゲスト取得失敗 ・ 保存名簿で代替':state.topic?state.topic+' ／ '+gameRules[state.rule]:'通常ルール')+'</p><h3>'+b.boss.title+'　HP '+b.hp+'</h3><p>'+b.boss.threshold+'スタックで予告、次の行動で'+bossPowers[b.boss.power]+'発動。予告中に対策成功で蓄積リセット・ゲージ−300。HP70%・35%で技が交代しゲージ＋180。初回撃破で欠片12個。</p>'+
 '<div class="weakness"><b>狙い　'+bossAim[b.boss.style]+'</b><span>'+mindsets[b.boss.style][1]+'</span><strong>対策　'+mindsets[b.boss.style][2]+'</strong><span>編成中の対策候補　'+counters+'</span><span>蓄積時　'+bossPowerText[b.boss.power]+'＋'+statusList[b.boss.form]+'</span></div>'+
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
   const page=await (await fetch('/api/recent?mode='+0,{signal:AbortSignal.timeout(12500)})).json();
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
   data.dailyBoss={day,rule:page.dynamic?[12,13,17,20,21,23,26,28,33,35][xHash(page.topic||day)%10]:undefined,topic:page.topic,id:seed%1000,person,titles,count:titles.length,cursor:'',pages:0};
   todayPool=new Map(titles.map(t=>[t.id,t]));save()
  }catch{
   if($('#bossLoading')){const seed=dailySeed(day);data.dailyBoss={day,id:seed%1000,person:pool[seed%pool.length],titles:[],count:0,end:true,locked:true,fallback:true};save();bossPanel()}return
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
 startMode('boss',[makeBoss(s.person,s.id,s.titles)],{boss:true,rule:s.rule})
}
const ladderNames=['新規アカウント','常連','人気者','インフルエンサー','バズ職人','トレンド入り','トレンド1位','レジェンド'];

function packTeam(){
 return teamCards().map(v=>compactArena({...v,strategy:data.strategy||0,ultimate:data.ultimate||0,timing:data.timing||0,moveset:slotList(v).map(a=>[a.id,a.name])}))
}
let regularX,arenaRequest=0;
function arenaHeader(week){
 return '<div class="xaTabs">'+[false,true].map(w=>btn(w?'xWeek':'xArena',w?'週間ガチャ大会':'通常部門',week===w?'chosen':'',week===w)).join('')+'</div>'
}
function arenaMeter(q){
 const left=max(0,arenaFree-q.used),added=max(0,q.used-arenaFree);
 return '<section class="xaMeter"><div><span>無料戦 <b>'+left+' / '+arenaFree+'</b></span><span>追加可能 <b>'+(arenaExtras-added)+' / '+arenaExtras+'</b></span></div>'+
 '<progress max="'+arenaFree+'" value="'+left+'"></progress><small>各部門とも毎日0時更新（日本時間）<br>無料戦の後は1戦 '+arenaPrice+' X ・ 利用可能 '+min(data.coins,q.credit)+' X</small></section>'+
 (data.pendingArena?xRow(xb('xArenaResume','前回の対戦を確認する')):'')
}
function arenaEligible(week){
 return owned().filter(u=>xCertified([u])&&(!week||xWeek(u.day)===weekX.wk))
}
function arenaLine(week){
 const team=teamCards(),eligible=arenaEligible(week),cost=costOf(team);
 const error=team.length!==4?'4枚を選んでね':!team.every(u=>eligible.includes(u))?(week?'今週引いた登録済みカードのみ':'サーバー登録済みのカードのみ'):cost>12?'コスト超過':'';
 return '<div class="xaLine"><b>現在の編成　'+cost+' / 12</b><small>'+team.map(v=>grades[v.rarity]).join(' ・ ')+'</small>'+
 '<p>対象 '+eligible.length+'枚　'+(error||team.map(v=>esc(v.name)).join(' / '))+'</p>'+
 xRow(xb('xArenaAuto:'+(week?1:0),'おまかせ',eligible.length<4),xb('team','手動編成'),xb(week?'xEnroll':'register','登録',!!error))+'</div>'
}
const canAttack=q=>q.used<arenaFree+arenaExtras&&!data.pendingArena;
async function arenaPanel(week=false,past=0,action='list'){
 const ticket=++arenaRequest;
 dialog('Xアリーナ','<p id="arenaWait">対戦情報を確認中…</p>');
 try{
  const v=week?await apiX('week',{past}):await apiX('arena',{action,...(action==='register'?{ids:onlineIds()}:{})});
  if(ticket!==arenaRequest||!modal.open||!$('#arenaWait'))return;
  if(week){weekX=v;return weekMenu(past)}
  regularX=v;
  const {board,me,season,reward,player,claimLeague,quota}=v;
  let paid=0;
  if(reward&&data['claimed'+claimLeague]!==season){data.shards+=reward;paid=reward;data['claimed'+claimLeague]=season;save()}
  const name=n=>ladderNames[min(7,max(0,Math.floor((n-1000)/75)))];
  dialog('Xアリーナ',arenaHeader(false)+arenaMeter(quota)+
   '<h3>通常部門　'+(me?name(me.rating)+' ・ '+me.rating+' pt':'未登録')+'</h3>'+
   (paid?'<p>前週報酬 ◆ '+paid+'</p>':'')+
   (me?'<p>防衛編成 '+me.cost+'/12　'+(me.ready?me.team.map(h=>'@'+esc(h)).join('　'):'条件外です。再登録してね。')+'</p>':'<p>獲得週を問わず4枚。登録した防衛編成で攻撃します。</p>')+
   arenaLine(false)+'<details><summary>友達と模擬戦・部門ルール</summary><p>友達コード　<b>'+player+'</b></p>'+
   (me?.ready?'<input id="friendCode" class="xInput" maxlength="12" placeholder="友達コード">'+xRow(xb('xFriendly','模擬戦（回数・レート対象外）')):'')+
   '<p>月曜0時に更新。前週の対戦者にはレートに応じて欠片を付与。防衛は残り回数に影響しません。</p>'+
   (me?xb('removeCheck','登録解除'):'')+'</details>'+
   xRow(xb('xHistory','対戦記録'),xb('replay','直近の再生',!data.replay))+
   '<h3>全国ランキング</h3>'+board.map((r,i)=>'<div class="rankLine"><span>'+(i+1)+'　'+r.player+(r.player===player?'（自分）':'')+'<small>'+name(r.rating)+'　'+r.rating+' pt</small></span>'+(me?.ready&&r.player!==player?xb('xRankFight:'+r.player,quota.price?'追加戦':'対戦',!canAttack(quota)):'')+'</div>').join('')+(!board.length?'<p>まだ登録者がいません</p>':''))
 }catch(e){
  if(ticket===arenaRequest&&$('#arenaWait'))dialog('Xアリーナ','<p>'+esc(e.message)+'</p>'+xRow(xb('xArena','通常部門'),xb('xWeek','週間ガチャ大会')))
 }
}
let arenaOffer;
function startRank(week,target){
 if(data.pendingArena)return resumeRank();
 const q=(week?weekX:regularX).quota;
 if(!canAttack(q))return toast('本日分は終了しました');
 arenaOffer={week,target,day:q.day,slot:q.used+1,op:crypto.randomUUID().replaceAll('-',''),buy:!!q.price};
 if(q.price)return dialog('追加戦を購入','<p>'+(week?'週間ガチャ大会':'通常部門')+'　追加 '+(q.used-arenaFree+1)+' / '+arenaExtras+'戦目</p><p>'+q.price+' Xコインを使って対戦しますか？<br>利用可能 '+min(q.credit,data.coins)+' X</p>'+xRow(xb(week?'xWeek':'xArena','戻る'),xb('xArenaBuy','購入して対戦',min(data.coins,q.credit)<q.price)));
 return commitRank()
}
function commitRank(){
 if(!arenaOffer||data.pendingArena)return;
 data.pendingArena=arenaOffer;arenaOffer=null;
 if(!save()){delete data.pendingArena;return}
 return resumeRank()
}
async function resumeRank(){
 const p=data.pendingArena;if(!p)return;
 dialog('Xアリーナ','<p>対戦結果を確認中…</p>');
 try{
  const m=await apiX(p.week?'weekFight':'arena',{...p,action:'match'});
  if(m.op!==p.op)throw Error('結果の確認が必要です');
  data.coins=max(0,data.coins-m.price);delete data.pendingArena;
  if(!p.week)data.replay=m;
  save();
  if(p.week)return watchX(m,'week');
  launch(m.cards.map(arenaCard),{mode:'arena',seed:m.seed,delta:m.delta})
 }catch(e){
  if(e.status<500){delete data.pendingArena;save()}
  dialog('Xアリーナ','<p>'+esc(e.message)+'</p>'+xRow(xb(p.week?'xWeek':'xArena','部門に戻る'),data.pendingArena?xb('xArenaResume','同じ対戦を確認'):''))
 }
}
function replayMatch(){
 if(!data.replay)return toast('アリーナで対戦すると記録されます');
 launch(data.replay.cards.map(arenaCard),{mode:'replay',engine:data.replay.engine,seed:data.replay.seed})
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
  return dialog('ボスの能力',enemyStats64(b)+'<div class="row">'+['開幕','HP70%','HP35%'].map((t,i)=>btn('bossInfo:'+i,t,n===i?'action blue':'sub')).join('')+'</div>'+enemyMoves64(b.phases[n])+btn('boss','ボスへ戻る','sub'))
 }
 case 'report':return report(battle);
 case 'rematch':return rematch();
 case 'ladder':return arenaPanel();
 case 'register':
   if(data.team.length!==4||costOf(teamCards())>12)return dialog('編成を確認','<p>4枚必要です。Xアリーナは合計12まで。</p>'+btn('auto:5','コスト12編成','sub'));
   return dialog('防衛編成を公開する？','<p>選択した4枚の公開アカウント名・アイコン・ステータス・技名と作戦を対戦用に送信します。友達コードとレートはランキングに載ります。</p><p>'+teamCards().map(v=>esc(v.name)).join(' ／ ')+'</p>'+btn('registerOK','この4枚で登録','action yellow'));
 case 'registerOK':return arenaPanel(false,0,'register');
 case 'removeCheck':return dialog('登録を解除する？','<p>通常部門の成績と前週分も削除します。本日の対戦回数は戻りません。手持ちは残ります。</p>'+btn('removeOK','登録を解除','danger'));
 case 'removeOK':return arenaPanel(false,0,'remove');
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
 do{(b.legacy?legacy60.advance:advance)(b)}while(skip&&b.result===null);
 if(b.result!==null)settle(b);
 fight(!skip);planTick();
 visuals?.battle(b,skip,data.sound?audio:null,effectMode(),data.speed)
}
function fighter(u){
 const e=battle.last,l=e?.hits[u.i]||[],isAct=e?.i===u.i;
 const from=100*(e?.priorLife?.[u.i]??u.life)/u.hp,to=100*u.life/u.hp;
 const label=l.find(x=>x[0]==='−')||l.find(x=>x[0]==='+')||l.find(x=>x[0]!=='◆');
 const flags=[u.special?.eternal?u.released?'∞ 解放済':'∞ '+u.charge+'/'+u.special.cap:'',...u.fx.map((n,i)=>n?statusList[i]:'').filter(Boolean),u.boss?'第'+(u.phase+1)+'形態　'+(u.stacks>=u.boss.threshold?'⚠ 次に大技 ':'蓄積 ')+u.stacks+'/'+u.boss.threshold:'',u.shield?'盾'+u.shield:'',u.guard?'防御':'',u.mute?'封印':'',u.burn?'火傷':'',u.weak?'防↓':'',u.buff?'攻↑':'',u.debuff?'攻↓':'',u.taunt?'挑発':''].filter(Boolean);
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
   return '<section class="squad '+(side?'foe':'')+'"><div class="slabel"><b>'+(b.opt.hostView?side?'YOU':'RIVAL':side?(b.opt.boss?'BOSS':b.opt.mode==='arena'||['friend','week'].includes(b.opt.source)?'RIVAL':'CPU'):'YOU')+'</b><span>'+us.filter(alive).length+' / '+us.length+'</span><small>BUZZ '+b.buzz[side]+'</small></div><div class="meter"><i style="width:'+b.buzz[side]+'%"></i></div><div class="lines">'+(us.length===1?fighter(us[0]):side?col(0)+col(2):col(2)+col(0))+'</div></section>'
 };
 const banner=done?'<strong class="outcome '+(b.comeback&&!b.result?'miracle':'')+'">'+[b.comeback?'逆転勝利！':'勝利！','敗北…','引き分け'][b.opt.hostView&&b.result!==2?1-b.result:b.result]+'</strong>'+(b.coins?' ＋'+b.coins+' X':'')+(b.ticket?' ＋'+ticketNames[b.ticket-1]:'')+(b.reward?' ◆ +'+b.reward:'')+(b.opt.delta!=null?' '+(b.opt.delta>0?'+':'')+b.opt.delta+' pt':''):e?'<span>'+esc(b.us[e.i].name)+'</span><b>'+esc(e.name)+'</b>':'<b>バトル開始！</b>';
 const rareFlash=b.specials?.map(x=>'<strong class="rareFlash '+(x.eternal?'eternal':'radiant')+'">'+(x.eternal?'∞ ':'✦ ')+esc(x.name)+(x.eternal?' ・ '+esc(x.effect):'')+'</strong>').join('')||'';
 const actions=done?btn('xShare:fight','共有','sub')+btn('finish','戻る','sub')+btn('report','分析','sub')+btn('rematch',['story','tower'].includes(b.opt.mode)?'次へ':['arena','replay'].includes(b.opt.mode)?'再生':'再戦','action yellow'):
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
 if(k==='hubPage'&&screen==='battle')return fitHub(Number(p));
 if(saveLocked&& !['xBackup','close'].includes(k))return toast('保存保護中。ページを再読み込みしてね');
 if(!loading&&Object.hasOwn(xActions,k)){
  if(xLock)return;
  const locked=['xPublish','xChallenge','xDraftFight','xWeekFight','xArenaBuy','xRankFight','xArenaResume','xFriendly','xEnroll','xAccept','xCreateRoom','xJoin'].includes(k);
  if(locked)xLock=true;
  return Promise.resolve().then(()=>xActions[k](p,code)).catch(e=>toast(e.message)).finally(()=>{if(locked)xLock=false})
 }
 if(xLock&&loading){
  if(['cancel','home','box','battle','team','xSelect','xMore'].includes(k)){
   cancelLoading();xLock=false;go('home');toast('受取はホームから確認できます');
   if(k!=='cancel'&&k!=='home')return act(code)
  }
  return
 }
 if(!loading){const handled=extraAction(k,p);if(handled!==false)return handled}
 if(!loading&&['drop','undoDrop','upgrade','rollSlot','moveSlot'].includes(k)&&(k==='undoDrop'?justRemoved?.u:data.box[p])?.cid)return signedGrowth(code).then(ok=>{if(ok===false){if(k==='drop')return drop(p);if(k==='undoDrop')return undoDrop();growthAction(code)}});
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
   data.mode=+p;data.cat=0;save();go('home');warmX();return
 }
 if(k==='pull10'||k==='pull1')return drawX(k==='pull1'?1:10);
 if(k==='album'){albumPage+=Number(p);$('.album').innerHTML=albumContents();return}
 if(k==='moveFilter'){moveFilter();return}
 if(['applyMove','clearMove','clearAlbum'].includes(k)){
   moveQuery=k==='applyMove'?$('#moveQuery').value.trim():'';
   moveType=moveQuery?$('#moveType').value:'all';
   if(k==='clearAlbum')filter='';
   albumPage=0;go('box');return
 }
 if(k==='info'){info(data.box[p]||(screen==='battle'||screen==='duel'?party.concat(opp).find(u=>cardId(u)===p):null)||inviteCards.find(u=>cardId(u)===p));return}
 if(k==='sample10')return drawX(10,false,2);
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
   if(b.opt.source==='draft'){go('battle');return act('xDraft')}
   if(b.opt.mode==='arena'||b.opt.source==='arena'){go('battle');return act('xArena')}
   if(b.opt.source==='week'){go('battle');return act('xWeek')}
   if(b.opt.source==='friend'){go('battle');return act('xFriends')}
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
   data.keyword=word;data.mode=customMode;data.cat=9;save();go('home');warmX();return
 }
 const id=parseHandle(modal.querySelector('input').value);
 if(!id){$('#idError').textContent='@ユーザー名（英数字と _ で15文字以内）か、XのプロフィールURLを入力してね。';return}
 draw(1,id)
})
modal.addEventListener('click',e=>{if(e.target===modal&&e.target!==modal.querySelector('section')){const r=modal.getBoundingClientRect();if(e.clientX<r.x||e.clientX>r.right||e.clientY<r.y||e.clientY>r.bottom)modal.close()}})
// BOOT42


const xShows=[
 ['開封','流星','夜明け'],['紫電','星の雨','極光'],['紅蓮','紅の彗星','桃源郷'],['黄金の扉','王冠の降臨','天の川'],
 ['光翼覚醒','太陽の破片','虹の輪舞'],['時空断裂','逆行する星々','無限回廊']
];
function showLevel(cards){
 return max(0,...cards.map(v=>rareId(v)>250?5:rareId(v)?4:v.rarity>=3?v.rarity-2:0))
}
function revealDraw(preview,choice){
 if(data.lite||data.soft)return;
 const picks=preview===undefined?drawn.map(d=>data.box[d.h]).filter(rareId):[];
 if(picks.length)return revealX(picks);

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

async function apiX(a,props={},ms=28000){
 if(props.ids&&['challenge','acceptFight','show','enroll','arena','storyClaim'].includes(a)){
  props.plan={strategy:data.strategy,ultimate:data.ultimate,timing:data.timing,units:props.ids.map(id=>{const u=owned().find(v=>v.cid===id);return {priorities:u?.priorities,rulesAI:u?.rulesAI}})}
 }
 const res=await fetch('/api/x',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...props,a,token:playerToken()}),signal:['draw','checkDraw'].includes(a)?limitSignal(ms):AbortSignal.timeout(ms)});
 const value=await res.json();
 if(!res.ok||value.error)throw Object.assign(Error(value.error||'通信失敗'),{status:res.status});
 if(value.now){
  xState={...xState,...value};networkTime=value.now-Date.now();data.edge=max(data.edge||0,value.edge||0);
  if(value.hidden?.length){applyHides(value.hidden);if(a==='state')save()}
 }
 return value
}
function ticketView(){
 if(typeof clearTimeout==='function')clearTimeout(xRefreshTimer);
 const balance=$('#balance'),tick=$('#tickText'),n=tickets();
 if(balance)balance.textContent=n+'/10';
 if(tick)tick.textContent=n===10?'無料権 10 / 10':('次の1回まで '+Math.ceil(max(1,data.edge-xNow()-(9-n)*60000)/1000)+'秒');
 for(const k of [1,10]){const el=$('#cost'+k);if(el)el.textContent=n>=k?'無料 ・ '+k+'枚':k+' Xコイン'}
 if(screen!=='fight'&&n<10)xRefreshTimer=setTimeout(ticketView,1000)
}
const xRow=(...parts)=>'<div class="row xRow">'+parts.join('')+'</div>';
const xb=(name,label,disabled=false)=>baseButton(name,label,'sub',disabled);
const xList=(items)=>'<div class="xGrid">'+items.join('')+'</div>';
const xText=(id,hint,v='')=>'<input class="xInput" id="'+id+'" placeholder="'+esc(hint)+'" value="'+esc(v)+'" autocomplete="off" autocapitalize="off">';
function warmX(){if([0,1,2,3,4,8,9,11,14,15,16].includes(data.cat)&&!data.pendingX&&!document.hidden)apiX('warm',{cat:data.cat,mode:data.mode,word:data.keyword},31000).catch(()=>{})}
const socialOrder=[5,6,12,13],regularOrder=[0,16,1,2,3,4,8,9,10,11,7];
async function showDirectory(){
 dialog('ガチャ候補の人数','<p id="dirStatus">名簿を確認中…</p>'+xb('xSelect','ガチャ選択へ'))
 const status=$('#dirStatus')
 for(let i=0;i<22&&modal.open&&status===$('#dirStatus');i++){
  try{
   const v=await apiX('directory',{},30500)
   if(!modal.open||status!==$('#dirStatus'))return
   status.innerHTML=[14,15,16,1,2,3,4,0].map(c=>'<span class="rankline">'+(c===0?'全国・追加候補':c===3?'VTuber・配信者':xCats[c])+'<b>'+fmt(v.counts[c])+' 件</b></span>').join('')+'<small>重複IDを除いた候補数。日本限定はWikidataの国籍・企業情報、YouTuberは職業で分類。全国の投稿検索分は別枠。公開状況や取得条件により実際の抽選人数は変わります。<br>出典　選定名簿・Wikidata（CC0）・VSinger &amp; Singer Tracker</small>'+(v.more&&i<21?'<br>名簿を更新中…　閉じても遊べます':'')
   if(!v.more)return
  }catch{status.textContent='名簿を確認できませんでした。時間をおいて試してね。';return}
  await new Promise(done=>setTimeout(done,2600))
 }
}
function categoriesX(){
 const tiles=ids=>xList(ids.map(i=>xb('xCat:'+i,'<b>'+xIcon[i]+' '+xCats[i]+'</b><small>'+xHints[i]+'</small>')));
 dialog('ガチャを選ぶ','<div class="socialHeading">つながりガチャ<small>公開IDで候補を探す</small></div>'+tiles(socialOrder)+
  '<div class="socialHeading">日本限定</div>'+tiles([14,15])+'<div class="socialHeading">みんなのガチャ</div>'+xRow(xb('choose','全国の詳細設定 ・ 50モード'),xb('search','ID検索'))+tiles(regularOrder)+xRow(xb('xDirectory','候補の人数'),xb('rates','抽選の仕組み')))
}
function socialMenu(c){
 const active=data.networks[c],last=active?.handle||data.networkID||'';
 const about={
  5:'自分がフォローしている公開アカウントから抽選。',
  6:'自分をフォローしている公開アカウントから抽選。',
  12:'フォロー・フォロワーの両方の一覧で確認できた人が対象。',
  13:'直近30日の公開投稿でお互いに返信した人を探すよ。双方の返信が多い順に最大30人。実際の親しさとは関係ありません。'
 }[c];
 const text=c===13?'公開返信を調べる':'一覧を調べる';
 const manual=c<7?'<details class="netManual"><summary>取得できないときはリストで登録</summary><p>フォロー関係の確認は省略。公開IDを2〜500人分、改行・空白・カンマで区切ってね。</p><textarea class="xInput" id="handles" aria-label="公開IDリスト" rows="4">'+esc((data.lists[c]||[]).join('\n'))+'</textarea>'+xRow(xb('xListSave:'+c,'リストを使う'),data.lists[c]?.length?xb('xListClear:'+c,'リストを消す'):'')+'</details>':'';
 dialog(xCats[c]+'ガチャ','<div class="network"><p>'+about+'</p>'+
  '<form id="networkForm" data-category="'+c+'"><label for="networkID">自分の公開X ID またはプロフィールURL</label>'+
  '<input id="networkID" class="xInput" type="text" inputmode="url" placeholder="@ユーザー名" autocomplete="off" spellcheck="false" autocapitalize="none" maxlength="300" value="'+esc(last)+'" required>'+
  '<button type="submit" class="action yellow">'+text+'</button></form>'+
  '<div id="netResult" aria-live="polite"></div>'+
  '<div class="netPrivacy">確認は無料。パスワード不要。公開情報の一部を使い、非公開・非表示の人は除きます。<details><summary>公開IDの扱い</summary>照会時にFxTwitterやYahoo!リアルタイム検索へIDを送ります。設定したIDはこの端末に保存し、ここから削除できます。本人確認は行いません。</details></div>'+
  (active?xRow(xb('xNetworkUse:'+c,'保存済みの設定で遊ぶ')):'')+manual+
  xRow(xb('xSelect','ガチャを選び直す'),data.networkID?xb('xForgetNetwork','自動取得の全IDを消す'):'')+'</div>');
 let choice=null,seq=0;
 const box=$('#netResult'),input=$('#networkID'),form=$('#networkForm'),button=form.querySelector('button');
 input.oninput=()=>{choice=null;seq++;box.replaceChildren();button.disabled=false;button.textContent=text};
 async function scan(depth){
  const h=parseHandle(input.value);
  if(!h){box.innerHTML='<p>公開IDを英数字・下線の15文字以内で入力してね。</p>';return}
  const ticket=++seq;
  choice=null;button.disabled=true;button.textContent='確認中…';
  box.innerHTML='<div class="xNote"><progress></progress>公開情報を確認中…</div>';
  try{
   const v=await apiX('network',{cat:c,network:{handle:h,depth}},27000);
   if(seq!==ticket||!box.isConnected)return;
   choice={handle:h,xid:v.xid,depth:v.pages,count:v.count,at:Date.now()};
   const caption=v.count<2?'抽選には公開候補が2人以上必要です。':v.count<10?'10連では同じ人が複数回出ることがあります。':'抽選時に公開プロフィールを確認します。';
   box.innerHTML='<div class="xNote netCount"><b>'+v.count+'人の候補</b><small>'+(c===13?'取得できた返信の範囲':v.pages+'ページ確認'+(v.partial?' ・ 一覧の一部':''))+'</small><small>'+caption+'</small></div>'+
    (v.count>=2?btn('xNetworkApply','このガチャを使う','action yellow'):'')+
    (v.more?xRow(xb('xNetworkNext','さらに探す')):'');
   if(v.more)xActions.xNetworkNext=()=>{if(choice&&box.isConnected)return scan(min(5,choice.depth+1))};
  }catch(e){
   if(seq===ticket&&box.isConnected)box.innerHTML='<div class="xNote"><b>確認できませんでした</b><small>'+esc(e.status?e.message:'接続を確認して再度試してね。')+'</small></div>'
  }finally{if(seq===ticket){button.disabled=false;button.textContent=text}}
 }
 form.onsubmit=e=>{e.preventDefault();e.stopPropagation();if(!button.disabled)scan(c===12?2:1)};
 xActions.xNetworkApply=()=>{
  if(!choice||choice.count<2||!box.isConnected||choice.handle!==parseHandle(input.value))return;
  data.networkID=choice.handle;data.networks[c]=choice;useNetwork(c)
 }
}
function useNetwork(c){
 if(!data.networks[c])return socialMenu(c);
 data.cat=c;save();go('home')
}
Object.assign(xActions,{
 xNetworkUse:p=>useNetwork(+p),
 xForgetNetwork:()=>{delete data.networkID;data.networks={};if(xNetwork(data.cat))data.cat=0;save();go('home');toast('自動取得用のIDを端末から消しました')},
 xListClear:p=>{delete data.lists[p];if(!data.networks[p]&&data.cat===+p)data.cat=0;save();render();socialMenu(+p)}
})

function xPick(c){
 if(c===9)return keywordDialog();
 if(c===7)return roomMenu(data.room);
 if(xNetwork(c))return socialMenu(c);
 data.cat=c;if(data.mode===customMode)data.mode=-1;save();go('home');warmX()
}
async function drawX(n,fate=false,cat=data.cat,pay=false){
 if(loading||xLock)return;
 if(data.pendingX)return resumeX(true);
 if(fate&&data.fateDay===xDay(xNow()))return showFate(data.fateCard);
 if(!fate&&!pay&&tickets()<n)return dialog('Xコインで引く','<p>無料権はそのまま。'+n+' Xコインを使って'+n+'枚引く？</p>'+xRow(xb('close','戻る'),xb('xPaid:'+n,n+' Xで引く',data.coins<n)));
 if(pay&&data.coins<n)return inventory();
 const op=crypto.randomUUID().replaceAll('-','');
 playerToken();
 data.pendingX={op,n,fateDate:fate?xDay(xNow()):undefined,cat:fate?0:cat,mode:fate?-1:data.mode,word:data.keyword,lists:!fate&&cat===10?Object.fromEntries(Object.entries(data.lists).filter(([k])=>!data.networks[k])):undefined,ids:!fate&&cat<7&&!data.networks[cat]?data.lists[cat]:undefined,network:!fate&&xNetwork(cat)?data.networks[cat]:undefined,networks:!fate&&cat===10?data.networks:undefined,room:data.room,coins:pay,legacy:pay&&data.coins>=n,fate};
 if(!save()){delete data.pendingX;return}
 await resumeX()
}
function showFate(u){
 if(!u)return toast('本日分は受取済みです');
 const stored=owned().find(v=>v.cid&&v.cid===u.cid)||snapshot(u,u.serial||1,u.day);
 xSharing={title:'今日の運命のXユーザー',list:[stored]};
 dialog(xSharing.title,avatar(stored)+'<h2>'+esc(stored.name)+'</h2><p>@'+esc(stored.handle)+' ・ '+grades[stored.rarity]+' '+rareLabel(stored)+'</p>'+xRow(xb('xShare:current','画像を共有'),xb('box','カードを見る')))
}
async function resumeX(check=false){
 const p=data.pendingX;
 if(!p||loading||xLock)return;
 xLock=true;const seq=beginLoading('公開プロフィールを確認中…');
 const start=performance.now();
 const line=$('.loading h2');
 const controls=line?.parentElement?.querySelector('.row');
 if(controls)controls.innerHTML=btn('cancel','ホームに戻る','sub')+btn('battle','バトルへ','action blue');
 const clock=setInterval(()=>{if(line)line.textContent=check?'受取状況を確認中…':(performance.now()-start<3000?'候補を確認中':'公開プロフィールを照合中')+' ・ '+p.n+'枚 / '+Math.floor((performance.now()-start)/1000)+'秒'},500);
 try{
 let r;
 if(!check){
  try{r=await apiX('draw',p,p.cat===10||xNetwork(p.cat)?25000:14500)}
  catch(e){
   if(seq!==version)return;
   if(e.status<500&&e.status!==409)throw e;
   check=true
  }
 }
 if(check)r=await apiX('checkDraw',{op:p.op,fate:p.fate,fateDate:p.fateDate},8000);
 if(seq!==version)return;
 loading=false;operation=null;xLock=false;
 if(r.cancelled){
  delete data.pendingX;save();go('home');
  return dialog('抽選は未成立です','<p>ガチャ権やコインの消費はありません。もう一度引けます。</p>'+xb('close','ホームへ'))
 }
 if(p.fate&&data.fateDay===(r.fateDate??r.day)){delete data.pendingX;save();go('home');return showFate(data.fateCard)}
 const fresh=!data.draws;
 drawn=[];justRemoved=null;drawLabel=p.fate?'今日の運命のXユーザー':xCats[p.cat]+'ガチャ';
 for(const raw of r.items){
   const first=!owned().some(v=>account(v)===account(raw));
   const u=snapshot(raw,++data.draws,raw.day);
   data.box[u.uid]=u;drawn.push({h:u.uid,author:account(u),new:first});
   if(p.fate){data.fateDay=r.fateDate??r.day;data.fateCard={...raw,serial:u.serial}}
 }
 data.history100=data.history100.concat(drawn.map(d=>d.author)).slice(-100);
 data.coins-=r.price;delete data.pendingX;
 rebuildTeam();
 if((fresh||data.guide)&&data.team.length===4&&!data.guideOff){data.guide=true;autoTeam(0,true)}
 if(r.hidden?.length)applyHides(r.hidden);
 if(!save()){saveLocked=true;go('home');return dialog('受取を保留中','<p>空き容量を確保して再読み込みしてね。サーバーの受取記録から再開します。</p>')}
 go('result');
 const ms=Math.round(performance.now()-start);
 data.lastSpeedX??={};data.lastSpeedX[p.n]=[ms,p.cat];
 revealDraw();setTimeout(queueNames,0);
 if(r.items.some(v=>v.localOnly))toast('旧コイン分は端末内カードです')
 }catch(e){
  if(seq!==version)return;
  loading=false;operation=null;xLock=false;
  if(!check&&e.status<500&&e.status!==409){delete data.pendingX;save()}
  go('home');dialog('ガチャの確認', '<p>'+esc(e.status?e.message:'接続が途切れました。受取を再開してね。')+'</p><p>'+(data.pendingX?'同じ受付番号で確認します。':'消費はありません。')+'</p>'+xRow(xb(data.pendingX?'xResume':'close',data.pendingX?'受取再開':'閉じる'),!data.pendingX&&xNetwork(p.cat)?xb('xCat:'+p.cat,'取得設定'):xb('xSelect','カテゴリ変更')))
 }finally{clearInterval(clock);if(seq===version){xLock=false;setTimeout(queueNames,0)}}
}
Object.assign(xActions,{
 xPull:p=>drawX(+p),xPaid:p=>drawX(+p,false,data.cat,true),xResume:()=>resumeX(true),xFate:()=>drawX(1,true),
 xFirst:()=>dialog('おすすめ4体を編成したよ',formation(teamCards())+'<p>前衛が攻撃を受け止め、後衛が援護。戦闘は自動で進むよ。</p>'+xRow(xb('xSkip','案内を終了'),xb('episode:1','最初のバトル'))),
 xSkip:()=>{data.guide=false;data.guideOff=true;save();modal.close()},
 xSelect:categoriesX,xDirectory:showDirectory,
 xCat:p=>xPick(+p),
 xListSave:p=>{const ids=[...new Set($('#handles').value.trim().split(/[\s,、]+/).map(h=>h.replace(/^@/,'').toLowerCase()))];if(ids.length<2||ids.length>500||!ids.every(xHandle))return toast('正しい公開IDを2〜500人分入力してね');data.lists[p]=ids;delete data.networks[p];data.cat=+p;save();go('home')},
 xPay:()=>dialog('無料ガチャ権 '+tickets()+' / 10','<p>1分ごとに1回、最大10回。Xコインなら待ち時間なし。</p><p>旧セーブ由来など、サーバーで確認できないコインで引いたカードは、挑戦状・週間大会・展示には使えません。</p>'+xRow(xb('xPaid:1','単発 1 X',!data.coins),xb('xPaid:10','10連 10 X',data.coins<10))),
 xMore:()=>dialog('その他',(data.badge?'<div class="xNote">称号　'+esc(data.badge)+'</div>':'')+xList([['battle','バトル'],['xDex:0','図鑑'],['xDex:7','実績・称号'],['xGallery','展覧会'],['items','アイテム'],['xShare:team','編成を共有'],['xSettings','演出・保存'],['xGuide','遊び方'],['xManual:0','戦闘ガイド'],['book:0','技を調べる']].map(([k,n])=>xb(k,n)))+'<p>Xガチャ v62 ・ 非公式ゲーム<br>能力はすべてゲーム専用。本人の知性・価値・性格とは無関係です。</p><details><summary>データの利用について</summary><p>Yahoo!リアルタイム検索とFxTwitterの公開情報を使います。入手情報は端末、対戦用の能力と抽選記録はサーバーにも保存。展示や対戦は選んだカード情報が他のプレイヤーに見えます。Xのパスワードは収集しません。削除済み投稿の検出には遅れが出ることがあります。</p></details>'),
 xRepairNames:h=>{const u=data.box[h];repairNames62(u);if(u)info(u)},xManual:n=>manual61(+n),xChapter:n=>chapter61(+n),xShelf:n=>shelf61(+n),xGuide:()=>dialog('遊び方','<p>無料10連を引き、おすすめの4枚でストーリーへ。バトルの「戦闘ガイド」から技や状態異常を確認できるよ。報酬のコインで追加抽選。余ったカードは育成素材や継承用に使えるよ。</p>'+xRow(xb('home','ガチャ'),xb('xTeach','初戦の案内'),xb('plans','作戦室'))),
 xTeach:()=>{data.guide=true;data.guideOff=false;save();if(data.team.length===4)xActions.xFirst();else go('home')},
 xSettings:()=>dialog('演出・保存',xList([['lite','演出簡略化'],['vibrate','振動'],['soft','点滅を抑える'],['sound','効果音']].map(([k,v])=>xb('xToggle:'+k,v+'　'+(data[k]?'ON':'OFF'))))+xRow(xb('xBackup','セーブを書き出す'),xb('xRestore','移行前に復元'))+(data.lastSpeedX?'<div class="xNote">直近の抽選時間'+Object.entries(data.lastSpeedX).map(([n,[ms,c]])=>'<small>'+esc(xCats[c])+' ・ '+n+'枚　'+Number(ms)+' ms</small>').join('')+'<small>結果画面の準備まで。演出と画像読込を除く。</small></div>':'')+'<p>手持ちはこのブラウザに保存。書き出しには本人確認用の秘密情報が入るので他人には渡さないでね。</p>'),
 xToggle:p=>{data[p]=!data[p];data.effectMode=data.lite?2:data.soft?1:0;save();xActions.xSettings()},
 xBackup:()=>downloadX(new Blob([localStorage.getItem(saveKey)],{type:'application/json'}),'XGacha-save.json'),
 xRestore:()=>dialog('移行前に戻す','<p>現在のデータは別に退避。復元後のカードやコインとサーバー記録は一致しない場合があります。</p>'+xb('xRestoreOK','復元する',!localStorage.getItem(saveKey+'.pre42'))),
 xRestoreOK:()=>{const old=localStorage.getItem(saveKey+'.pre42');if(!JSON.parse(old)?.box)return;localStorage.setItem(saveKey+'.beforeRestore',localStorage.getItem(saveKey));localStorage.setItem(saveKey,old);location.reload()}
})
function downloadX(blob,file){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=file;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),15000)}
const shareURL='https://x-gacha.mattya189.chatgpt.site/';
let shareTurn=0,shareFile=null;
function xShare(kind,code){
 const b=battle;
 if(kind==='draw')xSharing={title:drawLabel,list:drawn.map(d=>data.box[d.h]).filter(Boolean)};
 if(kind==='move'&&!code.split(':')[3]){
  const u=data.box[code.split(':')[2]];
  return dialog('共有する技を選ぶ',slotList(u).map((a,i)=>xRow(xb(code+':'+i,slotName(i)+'　「'+esc(a.name)+'」'))).join(''))
 }
 if(kind==='card'||kind==='move')xSharing={title:kind==='move'?'今日の必殺技':'マイカード',move:code.split(':')[3],list:[data.box[code.split(':')[2]]]};
 if(kind==='team')xSharing={title:'わたしの4人編成',list:teamCards()};
 const hostView=b?.opt?.hostView;
 if(kind==='fight')xSharing={title:({tower:'連勝の塔 '+b.opt.floor+'階',boss:'トレンドボス',story:'STAGE '+b.opt.stage,draft:'デイリードラフト',arena:'Xアリーナ 通常部門',week:'Xアリーナ 週間ガチャ大会',friend:'フレンド対戦',daily:'本日の最強編成'})[b.opt.source||b.opt.mode]||'4 vs 4',record:['勝利','敗北','引き分け'][hostView&&b.result!==2?1-b.result:b.result]+' ・ '+b.step+'手',list:hostView?b.startCards.slice(4,8):b.startCards.slice(0,4)};
 if(kind==='dex')xSharing={title:'図鑑の記録',record:'収集 '+Object.keys(data.dex.accounts).length+'人 ・ 技 '+Object.keys(data.dex.skills).length+'/1500',list:teamCards()};
 if(kind==='tower')xSharing={title:'連勝の塔',record:'最高 '+data.best+' 連勝',list:teamCards()};
 const {title,record,list}=xSharing;
 const u=list[0],msg=[title,record,u&&[rareLabel(u),grades[u.rarity],u.name,'「'+mainMove(u)+'」'].filter(Boolean).join(' '),'あなたのツイートが、必殺技になる。','#Xガチャ',shareURL].filter(Boolean).join('\n');
 dialog('共有プレビュー',xRow(xb('xSize:0','正方形'),xb('xSize:1','縦長'),xb('xSize:2','横長'))+'<div class="xCanvas">画像作成中…</div><textarea id="xPost" rows="5" class="xInput">'+esc(msg)+'</textarea>'+xRow(xb('xSavePic','画像保存'),xb('xCopyPost','文をコピー'),xb('xSend','共有'))+'<small>内容を確認してから共有してね。自動投稿はしません。</small>');paintX(0)
}
function mainMove(u){if(xSharing?.move!=null&&xSharing.list[0]===u)return slotList(u)[+xSharing.move].name;return [...u.skills,...u.pass].find(a=>a.post)?.name||u.skills[0].name}
async function paintX(size){
 const turn=++shareTurn,target=$('.xCanvas');shareFile=null;
 try{
 const {title,record,list}=xSharing,[w,h]=[[1080,1080],[1080,1920],[1200,630]][size],canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 const ctx=canvas.getContext('2d'),g=ctx.createLinearGradient(0,0,w,h);g.addColorStop(0,'#100e1c');g.addColorStop(.55,'#381770');g.addColorStop(1,'#090912');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 const write=(s,x,y,n,c='#fff',width=w-2*x)=>{ctx.fillStyle=c;ctx.font='bold '+n+'px system-ui,sans-serif';ctx.fillText(String(s),x,y,width)};
 const compact=h<800;
 write('𝕏 ガチャ',46,compact?54:87,compact?42:64);write('#Xガチャ',w-218,compact?52:80,32,'#dbbaff',180);
 write(title+(record?'　'+record:''),46,compact?112:174,compact?42:52);
 const photos=await Promise.all(list.map(u=>new Promise(resolve=>{
  const src=faceURL(u);if(!src)return resolve(null);
  const im=new Image(),timer=setTimeout(()=>resolve(null),8000);im.crossOrigin='anonymous';
  im.onload=()=>{clearTimeout(timer);resolve(im)};im.onerror=()=>{clearTimeout(timer);resolve(null)};
  im.src=src
 })));
 if(turn!==shareTurn)return;
 const top=compact?130:212,cols=list.length===1?1:compact&&list.length>6?5:2,rows=Math.ceil(list.length/cols),cw=(w-80)/cols,ch=(h-top-(compact?90:164))/rows;
 list.forEach((u,i)=>{
  const x=40+i%cols*cw,y=top+Math.floor(i/cols)*ch,c=colors[u.rarity]||'#ded2ff',line=cw-42;
  const large=list.length===1,side=min(ch*.66,cw*.25),n=min(large?52:32,ch*.168,cw*.079);
  ctx.fillStyle='#100d21dd';ctx.beginPath();ctx.roundRect(x+4,y+4,cw-9,ch-10,20);ctx.fill();
  const px=x+16,py=y+16;ctx.save();ctx.beginPath();ctx.arc(px+side/2,py+side/2,side/2,0,Math.PI*2);ctx.clip();ctx.fillStyle='#6547ad';ctx.fillRect(px,py,side,side);
  if(photos[i])ctx.drawImage(photos[i],px,py,side,side);else write(mon(u),px+8,py+side*.65,side*.44,'white',side-16);ctx.restore();
  const ox=px+side+12,width=cw-side-54;
  write(grades[u.rarity]+' '+rareLabel(u)+' '+typesOf(u)[0],ox,py+n,n*.82,c,width);
  write(u.name,ox,py+n*2.16,n,'white',width);
  write('@'+u.handle,ox,py+n*3.12,n*.72,'#baa9e4',width);
  const info=['「'+mainMove(u)+'」','HP '+u.hp+'　攻 '+u.atk+'　防 '+u.def+'　知 '+u.int,'速 '+u.spd+'　会心 '+u.crit+'　支援 '+u.sup+'　抵抗 '+u.res,rarePower(u)?.name||''];
  if(ch>280){const base=large&&compact?ox:px,yy=large&&compact?py+n*3.15:py+max(side,3.15*n),step=min(70,(ch-(yy-y)-12)/4);info.forEach((l,j)=>write(l,base,yy+(j+.8)*step,step*.66,j===0?c:'#eeeaff',base===ox?width:line))}
  else write(info[0],px,y+ch-17,n*.8,c,line)
 });
 write('あなたのツイートが、必殺技になる。',44,h-(compact?49:87),compact?26:36);
 write(shareURL,44,h-(compact?18:40),compact?21:25,'#c3b4ef');
 const out=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!out)throw Error();if(shareTurn!==turn)return;
 shareFile=new File([out],'XGacha.png',{type:out.type});target.replaceChildren(canvas)
 }catch{if(shareTurn===turn)target.textContent='画像を作成できません。投稿文を使ってね。'}
}
Object.assign(xActions,{xShare,xSize:n=>paintX(+n),xCopyPost:async()=>{try{await navigator.clipboard.writeText($('#xPost').value);toast('コピーしました')}catch{$('#xPost').select();toast('選択した文章をコピーしてね')}},
 xSavePic:()=>shareFile?downloadX(shareFile,'XGacha.png'):toast('画像の作成状況を確認してね'),
 xSend:async()=>{const text=$('#xPost').value;if(!navigator.share)return window.open('https://twitter.com/intent/tweet?text='+encodeURIComponent(text),'_blank','noopener,noreferrer');const files=shareFile?[shareFile]:[];try{await navigator.share(files.length&&navigator.canShare?.({files})?{text,files}:{text})}catch(e){if(e.name!=='AbortError')toast('共有できません。コピーを使ってね')}}})
function revealX(picks){
 if(data.lite||typeof document.createElement!=='function')return;
 const form=max(...picks.map(formIndex)),[label,,,,symbol,color]=formsX[form],show=Math.floor(Math.random()*4),el=document.createElement('button');
 el.className='xshow newX form'+form+' path'+show+(data.soft?' gentle':'');
 el.style.cssText='--light:'+color+';--span:2700ms';
 el.innerHTML='<div class="ring"></div>'+Array.from({length:28},(_,i)=>'<i style="--i:'+i+'">'+symbol+'</i>').join('')+'<div class="core">'+symbol+'</div><div class="claim"><small>'+(['特殊個体確定','昇格','フェイント','復活'][show])+'</small><strong>'+label+'個体'+(picks.length>1?' ほか '+(picks.length-1)+'枚':'')+'</strong>タップでスキップ</div>';
 el.onclick=()=>el.remove();document.body.append(el);setTimeout(()=>el.remove(),data.soft?950:2700);
 if(data.vibrate&&!data.soft)navigator.vibrate?.([28,50,42]);
 [1,1.5,2,2.5].forEach((v,i)=>setTimeout(()=>{if(el.isConnected)ding(v*(250+form*38),.18)},i*230))
}
const dexNames=['アカウント','特殊個体','スキル','パッシブ','専用能力','戦闘タイプ','ボス','実績・称号'];
const countKeys=o=>Object.keys(o||{}).length;
const career=()=>data.statsX??={};
const bump=(k,n=1)=>{const c=career();c[k]=(c[k]||0)+n};
function recordDex(){
 const d=data.dex??={accounts:{},skills:{},pass:{},ex:{},types:{},forms:{},boss:{},seen:{},cat:{},earned:{}};
 for(const u of owned()){
  const id=u.xid?'#'+u.xid:'@'+account(u);
  if(d.seen[u.uid]===JSON.stringify(u.fixed.ids))continue;
  if(!d.seen[u.uid]){
   const from=u.category??u.cat;if(xCats[from])d.cat[from]=(d.cat[from]||0)+1;
   if(rareId(u))d.forms[formIndex(u)]=(d.forms[formIndex(u)]||0)+1
  }
  d.seen[u.uid]=JSON.stringify(u.fixed.ids);
  d.accounts[id]={name:u.name,h:u.handle,company:u.cat===2||u.cat===15||d.accounts[id]?.company};
  for(const a of u.skills)d.skills[a.id]=1;
  for(const a of u.pass)d.pass[a.id]=1;
  for(const t of typesOf(u))d.types[t]=1;
  if(rareId(u))d.ex[u.unique]=1
 }
 if(data.dailyBoss)d.boss[data.dailyBoss.id]??=data.bossWin===data.dailyBoss.day?1:0;
 const list=achievementsX();for(const [name,value,goal] of list)if(value>=goal)d.earned[name]??=Date.now()
}
function achievementsX(){
 const d=data.dex,c=career(),lines=[],series=(name,value,milestones,genre=name)=>milestones.forEach((goal,i)=>lines.push([name+' '+(i+1),value||0,goal,genre]));
 const sets=[[1,4,10,20,30,50,75,100,150,200,300,500,750,1000],[1,2,3,4,5,8,10,15,20,30,40,50],[1,5,10,15,20,25,30,40,50,60,75,100]];
 series('召喚士',data.draws,sets[0],'ガチャ回数');series('探訪者',countKeys(d.accounts),sets[0],'異なるアカウント');
 for(let i=1;i<8;i++)series(formsX[i][0]+'の証',d.forms[i],[1,2,3,5,10,20],formsX[i][0]+'の入手数');
 xCats.forEach((v,i)=>series(v+'の旅',d.cat[i],[1,10,50,100],v+'の獲得枚数'));
 for(const [name,k] of [['技の研究','skills'],['常時効果','pass'],['固有の記憶','ex']])series(name,countKeys(d[k]),sets[0].filter(n=>k!=='ex'||n<=900),name+'の発見数');
 series('物語',data.story,[1,5,10,25,50,75,100,150,200,250,300,350,400,450,500],'ストーリー進度');
 series('登頂者',data.best,sets[2],'塔の最高連勝');
 for(const [name,k,unit] of [['大物狩り','boss','ボス討伐'],['即興戦術','draft','ドラフト勝利'],['好敵手','friend','フレンド対戦'],['競技者','week','週間大会出場'],['布陣','teams','異なる配置'],['連鎖','combo','連携発動戦'],['逆襲','upset','下剋上勝利'],['精鋭','perfect','無傷で全員生存勝利']])series(name,c[k],sets[1],unit);
 lines.push(['全国の旅人',countKeys(d.accounts),100,'異なるアカウント'],['百社収集',Object.values(d.accounts).filter(o=>o.company).length,100,'企業アカウント'],['永遠の観測者',d.forms[2]||0,10,'エターナル'],['技の研究者',countKeys(d.skills),500,'スキル発見'],['特異点の目撃者',d.forms[7]||0,1,'特異点'],['完全なる連携',c.chain4||0,1,'4人連携勝利'],['最後の一人',c.hidden||0,1,'隠し実績'],['週間入賞',c.prize||0,1,'大会10位以内']);
 return lines
}
function trackBattle(b){
 const own=b.us.slice(0,4),foes=b.us.slice(4);
 own.forEach(v=>{if(data.box[v.uid])data.box[v.uid].played=true});
 const k=data.team.join('-');data.arrangements??={};if(!data.arrangements[k]){data.arrangements[k]=1;bump('teams')}
 if(b.history.some(s=>/相互追撃|連携|反撃|爆発|妨害追撃/.test(s)))bump('combo');
 if(b.result!==0)return;
 if(own.every(v=>v.life===v.hp))bump('perfect');
 if(own.filter(alive).length===1)bump('hidden');
 const power=t=>t.reduce((n,v)=>n+v.hp+v.atk+v.def+v.int+v.spd,0);
 if(power(foes)>=1.25*power(own)){bump('upset');if(b.opt.stage)data.upsetX={stage:b.opt.stage,seed:b.opt.seed}}
 if(b.opt.boss)data.bossX={boss:data.dailyBoss.id,seed:b.opt.seed,rule:b.opt.rule};
 if(own.every(v=>v.link&&v.moves))bump('chain4');
 if(b.opt.boss){bump('boss');data.dex.boss[data.dailyBoss.id]=(data.dex.boss[data.dailyBoss.id]||0)+1}
 if(data.guide&&b.opt.stage===1){data.guide=false;data.guideOff=true;toast('初勝利！ カード詳細から育成できるよ')}
}
function xCardPanel(u,mine){
 const [a,b]=typesOf(u),t=typeX.find(v=>v[0]===a);
 return '<div class="xNote"><b>'+a+' / '+b+'</b><small>会心 '+u.crit+'% ・ 支援 '+u.sup+' ・ 抵抗 '+u.res+'%'+(mine?' ・ '+(xCertified([u])?'サーバー登録済み':'端末保存'):'')+'</small><details><summary>'+t[1]+'向き ・ '+t[2]+'</summary><p>苦手　'+t[3]+'<br>おすすめの相方　'+t[4]+'<br>連携　'+esc(labels([u,...teamCards().filter(v=>v.uid!==u.uid).slice(0,3)]).join('・')||t[4]+'と組んでみよう')+'</p>能力値はゲーム内限定です。</details></div>'+
 (mine?xRow(xb('xFav:'+u.uid,u.favorite?'★ 解除':'☆ お気に入り'),xb('xShare:card:'+u.uid,'共有'),xb('xShare:move:'+u.uid,'技名'),xCertified([u])?xb('xExhibit:'+u.uid,'展示'):''):'')
}
let xFilter={};
function filterCardX(u,counts){
 const f=xFilter;
 return (!f.r||u.rarity===f.r-1)&&(!f.f||formIndex(u)===f.f-1)&&(!f.t||typesOf(u).includes(typeX[f.t-1][0]))&&(!f.c||u.cat===f.c-1)&&(!f.l||levelOf(u)>=f.l)&&(!f.date||u.day>=f.date)&&(!f.stat||u[['hp','atk','def','int','spd','crit','sup','res'][f.stat-1]]>=f.min)&&(!f.flag||[true,u.favorite,!u.played,counts.get(account(u))>1,!!u.cid][f.flag])
}
function dexPage(tab=0,page=0){
 recordDex();save();
 const d=data.dex,labels=['accounts','forms','skills','pass','ex','types','boss','earned'],marks=d[labels[tab]],ach=achievementsX();
 const total=[countKeys(d.accounts),7,1500,1500,900,12,1000,ach.length][tab],pages=max(1,Math.ceil(total/12));
 const rows=Array.from({length:min(12,total-page*12)},(_,j)=>{
 const i=j+page*12,n=i+1;let title,body='',extra='',found=!!marks[n];
 if(tab===0){const u=Object.values(marks)[i];title=u.name;body='@'+u.h;found=true}
 if(tab===1){const f=formsX[n];title=f[0];body=(marks[n]||0)+'枚 ・ '+f[2]+'能力';extra=xb('xDemo:'+n,'演出')}
 if(tab===2||tab===3){const a=ability(n,tab===3);title='#'+n+' '+a.name;body=a.desc}
 if(tab===4){const a=rarePower({unique:n,name:'自分の名前'});title='#'+n+' '+a.name;body=a.desc;extra=xb('rareTrial:'+n,'体験戦')}
 if(tab===5){const t=typeX[i];title=t[0];body=t.slice(1,3).join(' ・ ')+' ／ 相方 '+t[4];found=!!marks[title]}
 if(tab===6){const a=bossPattern(i);title=a.title;body='撃破 '+(marks[i]||0)+'回　'+mindsets[a.style][2]+' ／ '+bossPowerText[a.power];found=Object.hasOwn(marks,i)}
 if(tab===7){const [name,v,goal,desc]=ach[i];found=!!marks[name];title=!found&&desc==='隠し実績'?'？？？':name;body=desc+'　'+v+' / '+goal+(found?'　'+new Date(marks[name]).toLocaleDateString('ja-JP'):'');extra='<progress max="'+goal+'" value="'+v+'"></progress>'+(found?xb('xBadge:'+i,data.badge===name?'設定中':'称号に設定'):'')}
 return '<div class="xNote"><b>'+(found?'◆ ':'◇ ')+esc(title)+'</b><small>'+esc(body)+'</small>'+extra+'</div>'
 }).join('');
 dialog('図鑑　'+countKeys(marks)+(tab?' / '+total+'　'+Math.floor(countKeys(marks)*100/total)+'%':'人'),xRow(selectBox('dexTab',dexNames,tab),xb('xShare:dex','達成度を共有'))+rows+'<div class="pagenav">'+xb('xDex:'+tab+':'+(page-1),'前',!page)+(page+1)+' / '+pages+xb('xDex:'+tab+':'+(page+1),'次',page+1>=pages)+'</div>')
}
document.addEventListener('change',e=>{if(e.target.id==='dexTab')dexPage(+e.target.value)});
Object.assign(xActions,{
 xDex:(n,s)=>dexPage(+n,Number(s.split(':')[2])||0),xBadge:n=>{data.badge=achievementsX()[n][0];save();toast('称号を設定しました')},xDemo:n=>{modal.close();revealX([{unique:formsX[n][1]}])},
 xFav:h=>{data.box[h].favorite=!data.box[h].favorite;save();info(data.box[h])},
 xFilter:()=>dialog('カードを絞り込む','<section class="xPanel">'+[['r','レアリティ',grades],['f','個体',['通常',...formsX.slice(1).map(v=>v[0])]],['t','タイプ',typeX.map(v=>v[0])],['c','入手先',xCats],['flag','状態',['お気に入り','未使用','重複','サーバー登録済み']],['stat','最低能力値',['HP','攻撃','防御','知力','速度','会心','支援','抵抗']]].map(([k,t,opts])=>selectBox('xf'+k,[t+' ・ 全て',...opts],xFilter[k]||0)).join('')+xText('xfmin','能力値の下限',xFilter.min||'')+xText('xfl','最低凸数',xFilter.l||'')+'獲得日以降<input class="xInput" type="date" id="xfdate" value="'+(xFilter.raw||'')+'">'+xRow(xb('xReset','全解除'),xb('xApply','適用'))+'</section>'),
 xApply:()=>{for(const k of ['r','f','t','c','flag','l','stat','min'])xFilter[k]=Number($('#xf'+k).value)||0;xFilter.raw=$('#xfdate').value;xFilter.date=Date.parse(xFilter.raw+'T00:00:00+09:00')||0;albumPage=0;go('box')},
 xReset:()=>{xFilter={};albumPage=0;go('box')}
})

const xCertified=team=>team.every(u=>u.cid&&!u.localOnly&&!u.outOfSync&&!u.masked);
const onlineIds=(list=teamCards())=>{
 if(!xCertified(list)||![1,4].includes(list.length))throw Error('更新後の登録済みカードを編成してね。旧カードは引き続きソロで遊べます。');
 return list.map(u=>u.cid)
}
function getPrize(v){
 if(!v?.key||!v.amount)return;
 const record=data.claimedX??={};if(record[v.key])return;
 record[v.key]=1;data.coins+=v.amount;
 if(v.key.startsWith('join'))bump('week');
 if(v.key.startsWith('rank')&&v.amount>=15)bump('prize');
 save();toast('報酬 ＋'+v.amount+' X')
}
const boardList=arr=>'<h3>全国ランキング</h3>'+(arr.map((r,i)=>'<div class="rankline">'+(i+1)+'　'+(r.mine?'あなた':r.player)+'<b>'+r.score+' pt ・ '+r.played+'戦</b></div>').join('')||'<p>まだ参加者はいません。</p>');
const xMission='更新後にガチャで獲得した登録済みカードを使います。登録前のカードと端末内だけの変更は対象外です。';
let draftX,weekX,inviteX,roomX,showX=[],gallerySort=0,gCat=-1,gPage=0;
function watchX(m,source,hostView=false){
 getPrize(m.prize);
 launch(m.cards.map(arenaCard),{mode:'replay',engine:m.engine,source,seed:m.seed,expected:m.result,hostView});
}
function draftMenu(){
 const {line,pool,played,score,board}=draftX;
 const locked=played>0;
 dialog('デイリードラフト','<div class="summit">本日の共通12枚　'+score+'勝 / '+played+'戦</div><p>前衛2枚、後衛2枚の順で選択。初戦で編成が確定し、全10戦。勝利で2 X、ほかは1 X。</p>'+
 xRow(xb('xDraftFight',played>=10?'本日分終了':'第'+(played+1)+'戦へ',line.length!==4||played>=10),xb('xDraftReset','選び直す',locked),played?xb('xDraftShare','成績を共有'):'')+
 xList(pool.map((item,i)=>{const v=arenaCard(item),j=line.indexOf(i);return '<div>'+xb('xDraftPick:'+i,'<b>'+(j<0?'＋':pos(j))+' '+esc(v.name)+'</b><small>'+typesOf(v)[0]+' ／ '+v.spd+'</small>',locked||j<0&&line.length>=4)+'<details><summary>能力と技</summary><small>HP '+v.hp+' 攻 '+v.atk+' 防 '+v.def+'<br>'+slotList(v).map(a=>esc(a.name)+'　'+esc(a.desc)).join('<br>')+'</small></details></div>'}))+boardList(board))
}
function weekMenu(past=0){
 const v=weekX;getPrize(v.prize);
 dialog('Xアリーナ',arenaHeader(true)+(past?'':arenaMeter(v.quota))+
 xRow(xb('xWeek:'+(past+1),'前の大会',past>=52),xb('xWeek:0','今週'),xb('xWeek:'+(past-1),'次の大会',!past))+
 '<div class="summit">'+new Date((v.epoch*7-3)*86400000).toISOString().slice(0,10)+' 〜<h2>'+(v.rank?v.rank+'位　'+v.score+' pt':'未登録')+'</h2>'+esc(v.team.join(' ・ '))+(v.rank?'　'+v.cost+'/12':'')+'</div>'+
 (past?'':('<p>今週引いた4枚 ・ 最大2凸。月曜0時更新。勝ち3点、引分1点。初参加3 X、前週の対戦者に5〜30 X。</p>'+
 arenaLine(true)+(v.other?xRow(xb('xWeekFight',(v.quota.price?'追加戦':'対戦')+'　'+v.other.player,!canAttack(v.quota))):'<p>'+(!v.ready?'条件を満たす編成を登録してね。':v.quota.used>=arenaFree+arenaExtras?'本日分は終了しました。':'現在、対戦可能な相手はいません。')+'</p>')))+
 xRow(xb('xShareWeek','大会記録を共有'),xb('xHistory','対戦記録'))+boardList(v.board))
}
const xLink=(kind,id)=>shareURL+'#'+kind+'='+id;
function linkBox(kind,id){return '<input id="link" class="xInput" readonly value="'+esc(xLink(kind,id))+'">'+xb('copy','招待URLをコピー')}
function friendMenu(){
 dialog('フレンド対戦','<p>'+xMission+'</p><p>現在の4枚を固定し、招待URLを発行。公平戦は凸を外し、基本5能力の差を35%に圧縮。オンラインでは標準作戦を使用。</p>'+
 xRow(xb('xChallenge:0','通常の挑戦状'),xb('xChallenge:1','公平な挑戦状'))+
 (data.lastInvite?linkBox('challenge',data.lastInvite):'')+xRow(xb('xHistory','戦績とリプレイ'),xb('team','編成'))+xText('xInvite','受け取ったURL')+xb('xVisit','挑戦状を開く'))
}
async function openXInvite(id){
 const v=await apiX('invite',{id});inviteX=id;inviteCards=v.cards.map(arenaCard);
 dialog(v.fair?'公平対戦':'通常対戦',formation(inviteCards)+'<p>上が挑戦状の編成。自分の登録済み4枚で挑むよ。</p>'+xRow(xb('team','編成'),xb('xAccept','対戦開始',v.mine)))
}
function handleLink(value,key){
 const id=value.split('#'+key+'=').pop();if(!/^[a-f0-9]{32}$/.test(id))throw Error('招待URLを確認してね');return id
}
async function roomMenu(id,action='room',handle=''){
 const open='<h3>身内ガチャを作る</h3>'+xText('roomName','ガチャ名')+xb('xCreateRoom','作成')+xText('roomLink','招待URL')+xb('xVisitRoom','開く')+
 (data.rooms||[]).map(v=>xRow(xb('xRoom:'+v.id,esc(v.name)))).join('');
 if(!id)return dialog('身内ガチャ',open);
 const v=await apiX(action,{id,handle});roomX=id;
 if(action==='leave'){if(data.room===id){delete data.room;data.cat=0}data.rooms=(data.rooms||[]).filter(v=>v.id!==id);save()}
 if(v.creator||v.mine!==undefined){data.rooms??=[];if(!data.rooms.some(x=>x.id===id)){data.rooms.push({name:v.name,id});save()}}
 dialog(esc(v.name),'<p>本人同意・承認済み '+v.count+' / 500人。2人から抽選できるよ。</p>'+
 (v.creator?linkBox('room',id):'')+xRow(xb('xUseRoom','このガチャを使う',v.count<2||!v.creator&&!v.mine),xb('xRoom:'+id,'更新'))+
 (v.mine===undefined?'<h3>参加に同意して申請</h3><p>公開プロフィールの自己紹介に一時的に次のコードを入れてね。確認後は削除できます。承認されると他の参加者があなたのカードを入手できます。</p><div class="xNote">'+v.proof+'</div>'+xText('xMe','自分の公開ID')+xb('xJoin','同意して本人確認'):xRow(xb('xLeave',v.mine?'登録解除':'承認待ち ・ 申請を取り消す'))) +
 v.rows.map(t=>xRow('@'+esc(t.handle),t.state?'':xb('xApprove:'+t.handle,'承認して追加'),xb('xRemove:'+t.handle,'削除'))).join('')+'<details><summary>別の身内ガチャ</summary>'+open+'</details>')
}
async function galleryX(){
 const {rows}=await apiX('gallery',{category:gCat,sort:gallerySort,page:gPage});showX=rows;
 dialog('珍しいカード展覧会',xRow(selectBox('gCat',['すべて',...xCategories],gCat+1),selectBox('gSort',['新着','週間人気','お気に入り','自分の展示'],gallerySort))+xRow(xb('xExhibit','編成を展示'),xb('box','カードから選ぶ'))+
 (rows.map((item,i)=>{
 const list=item.cards.map(arenaCard);
 return '<div class="xNote"><b>'+xCategories[item.category]+'</b>'+list.map(u=>'<p>'+esc(u.name)+'　'+grades[u.rarity]+' '+rareLabel(u)+'</p><small>'+esc(typesOf(u)[0]+'　「'+mainMove(u)+'」 '+(rarePower(u)?.name||''))+'</small>').join('')+
 xRow(xb('xLike:'+i,(item.liked?'♥ ':'♡ ')+item.likes),xb('xSaveEx:'+i,item.fav?'★':'☆'),xb('xShowShare:'+i,'共有'),item.mine?xb('xTake:'+i,'撤回'):'')+'</div>'
 }).join('')||'<p>この条件の展示はまだありません。</p>')+xRow(xb('xGalPrev','前',gPage===0),xb('xGalNext','次',rows.length<12)))
}
document.addEventListener('change',e=>{const t=e.target;if(['gCat','gSort'].includes(t.id)){if(t.id==='gCat')gCat=+t.value-1;else gallerySort=+t.value;gPage=0;galleryX().catch(e=>toast(e.message))}});
async function voteX(i,kind){
 const v=showX[i];await apiX('vote',{id:v.id,kind,on:!(kind==='like'?v.liked:v.fav)});return galleryX()
}
function applyHides(handles){
 if(!handles.length)return;
 const codes=new Set(handles),blocked={has:h=>!!h&&codes.has(xHash(h))};
 for(const u of owned()){
  if(u.rarePost&&blocked.has('post:'+u.rarePost.id))delete u.rarePost;
  for(const [i,a] of slotList(u).entries())if(a.post&&blocked.has('post:'+a.post.id)){
   a.name=a.standard;a.post=null;u.fixed.names[i]=a.name;u.titles[i]=null;
   if(u.edit?.[i])Object.assign(u.edit[i],{name:a.name,post:null})
  }
  u.phrases=(u.phrases||[]).filter(t=>!blocked.has('post:'+t?.id))
 }
 for(const p of data.vault)if(p.post&&blocked.has('post:'+p.post.id)){
  p.post=null;p.name=ability(p.id,!!p.passive).name
 }
 for(const u of owned())if(blocked.has(account(u))){
  u.masked=true;u.name='非表示カード';u.avatar='';u.handle='hidden_'+u.serial;u.pendingTitles=false;
  for(const a of slotList(u)){a.name=a.standard;a.post=null}
  delete u.rarePost;u.titles=[];u.phrases=[];u.fixed.names=slotList(u).map(a=>a.name);
  u.edit=u.edit?.map((v,i)=>v?{...v,name:u.fixed.names[i],post:null}:null)
 }
 if(data.dex)for(const u of Object.values(data.dex.accounts))if(blocked.has(u.h?.toLowerCase())){u.h='hidden';u.name='非表示'}
 if(data.dailyBoss?.person&&blocked.has(account(data.dailyBoss.person)))delete data.dailyBoss;
 if(data.fateCard&&blocked.has(account(data.fateCard)))delete data.fateCard;
 if(data.fateCard?.titles)data.fateCard.titles=data.fateCard.titles.map(t=>blocked.has('post:'+t?.id)?null:t);
 if(data.replay?.cards)for(const c of data.replay.cards){if(c.rarePost&&blocked.has('post:'+c.rarePost.id))delete c.rarePost;c.postIds?.forEach((id,i)=>{if(id&&blocked.has('post:'+id))c.moveset[i][1]=''})}
 if(data.replay?.cards?.some(v=>blocked.has(account(v))))delete data.replay;
 if(typeof storyCast!=='undefined')for(const r of storyCast)if(blocked.has(r[0].toLowerCase())){r[0]='hidden'+r[1];r[3]='非表示'}
}
const auditX=new Set();
async function auditCard(u){
 if(!u.live||u.masked||auditX.has(u.uid))return;
 auditX.add(u.uid);
 try{
 const {hide,removed}=await apiX('audit',{handle:u.handle,xid:u.xid,posts:slotList(u).map(a=>a.post?.id).concat(u.rarePost?.id).filter(Boolean)});
 if(hide)applyHides([xHash(account(u))]);
 if(removed.length)applyHides(removed.map(id=>xHash('post:'+id)));
 for(const [i,a] of slotList(u).entries())if(a.post&&(removed.includes(a.post.id)||unsafeText(a.name))){
  a.name=a.standard;a.post=null;u.fixed.names[i]=a.name;u.titles[i]=null;u.phrases=(u.phrases||[]).filter(v=>!removed.includes(v?.id));
  if(u.edit?.[i])Object.assign(u.edit[i],{name:a.name,post:null})
 }
 if(hide||removed.length){save();if(modal.open&&modal.querySelector('.profile'))info(u)}
 }catch{auditX.delete(u.uid)}
}
Object.assign(xActions,{
 xDraft:async()=>{draftX=await apiX('draft');for(const v of draftX.prizes)getPrize(JSON.parse(v.payload));draftMenu()},xDraftPick:n=>{const l=draftX.line,i=l.indexOf(+n);if(i<0&&l.length<4)l.push(+n);else if(i>=0)l.splice(i,1);draftMenu()},
 xDraftShare:()=>{xSharing={title:'デイリードラフト',record:draftX.played+'戦 '+draftX.score+'勝',list:draftX.line.map(i=>arenaCard(draftX.pool[i]))};xShare('current')},
 xDraftReset:()=>{draftX.line=[];draftMenu()},
 xDraftFight:async()=>{const m=await apiX('draftFight',{line:draftX.line,round:draftX.played});if(!m.result)bump('draft');watchX(m,'draft')},
 xArena:()=>arenaPanel(),xWeek:p=>arenaPanel(true,+p||0),
 xEnroll:async()=>{getPrize((await apiX('enroll',{ids:onlineIds()})).prize);return arenaPanel(true)},
 xArenaAuto:p=>{if(autoTeam(5,true,arenaEligible(+p))){save();return +p?weekMenu():arenaPanel()}},
 xWeekFight:()=>startRank(true,weekX.other.player),xRankFight:p=>startRank(false,p),
 xArenaBuy:commitRank,xArenaResume:resumeRank,
 xFriendly:async()=>{const m=await apiX('arena',{action:'friendly',target:$('#friendCode').value.trim().toLowerCase()});data.replay=m;save();launch(m.cards.map(arenaCard),{mode:'arena',seed:m.seed,delta:0})},
 xShareWeek:()=>{xSharing={title:'週間ガチャ大会',record:weekX.rank?weekX.rank+'位　'+weekX.score+' pt':'未参加',list:[]};xShare('current')},
 xFriends:friendMenu,xChallenge:async v=>{const {id}=await apiX('challenge',{ids:onlineIds(),fair:!!+v});data.lastInvite=id;save();friendMenu()},
 xVisit:()=>openXInvite(handleLink($('#xInvite').value,'challenge')),
 xAccept:async()=>{const m=await apiX('acceptFight',{id:inviteX,ids:onlineIds()});bump('friend');save();watchX(m,'friend')},
 xHistory:async()=>{const {rows}=await apiX('history');dialog('対戦記録',rows.map(v=>xRow(new Date(v.stamp).toLocaleDateString('ja-JP'),({arena:'通常',friend:'友人',week:'週間',draft:'ドラフト'})[v.mode],xb('xPlay:'+v.id+':'+(v.mine?0:1),(v.result===2?'引分':v.result===Number(!v.mine)?'勝利':'敗北')+' ・ 再生'))).join('')||'<p>対戦記録はありません。</p>')},
 xPlay:async (id,s)=>{const m=await apiX('replay',{id});watchX(m,m.mode,s.split(':')[2]==='1')},
 xCreateRoom:async()=>{const {id}=await apiX('createRoom',{name:$('#roomName').value});return roomMenu(id)},xVisitRoom:()=>roomMenu(handleLink($('#roomLink').value,'room')),xRoom:id=>roomMenu(id),
 xJoin:()=>roomMenu(roomX,'apply',$('#xMe').value),xLeave:()=>roomMenu(roomX,'leave'),xApprove:h=>roomMenu(roomX,'accept',h),xRemove:h=>roomMenu(roomX,'removeMember',h),
 xUseRoom:()=>{data.cat=7;data.room=roomX;save();go('home')},
 xGallery:galleryX,xGalPrev:()=>{gPage--;return galleryX()},xGalNext:()=>{gPage++;return galleryX()},
 xExhibit:h=>dialog('展示内容を確認','<p>選んだカードの名前・技・ゲーム内能力を展覧会に公開します。個人への評価やコメントは投稿できません。</p><p>'+esc((h?[data.box[h]]:teamCards()).map(v=>v.name).join(' ・ '))+'</p>'+selectBox('categoryX',xCategories,h?1:2)+xRow(xb('xPublish:'+(h||''),'展示する'),xb('close','やめる'))),
 xPublish:async h=>{const category=+$('#categoryX').value;await apiX('show',{ids:onlineIds(h?[data.box[h]]:teamCards()),category,...(category===3?data.upsetX:category===7?data.bossX:{})});gCat=-1;gPage=gallerySort=0;return galleryX()},
 xLike:i=>voteX(i,'like'),xSaveEx:i=>voteX(i,'fav'),
 xTake:async i=>{await apiX('withdraw',{id:showX[i].id});return galleryX()},
 xShowShare:i=>{xSharing={title:xCategories[showX[i].category],list:showX[i].cards.map(arenaCard)};xShare('current')},
})

let growthLock=false;
async function signedGrowth(code){
 if(growthLock)return;
 const [action,h,arg,idx]=code.split(':'),u=data.box[h],target=action==='undoDrop'?justRemoved?.u:u;
 if(!target?.cid||target.outOfSync)return false;
 const a=({upgrade:'enhance',drop:'discard',undoDrop:'restoreCard',rollSlot:'reroll',moveSlot:'inherit'})[action];
 if(!a)return false;
 const material=arg==='gem'?'gem':data.box[arg]?.cid;
 const loot=data.vault[+idx]?.lootX;
 if((a==='enhance'&&!material)||(a==='inherit'&&!loot)){
  dialog('端末内での育成','<p>この素材にはサーバーの記録がありません。使うとこのカードは週間大会・挑戦状・展覧会の対象外になります。</p>'+xRow(xb('close','やめる'),xb('xLocalOnly:'+code,'端末で育成する')));return true
 }
 growthLock=true;
 try{
  const v=await apiX(a,{id:target.cid,slot:Number(arg),material,loot,free61:!target.release61});
  if(a==='discard'){target.loot=v.loot;drop(h);return true}
  if(a==='restoreCard'){undoDrop();return true}
  if(a==='reroll')target.nextRollX=v.move;
  growthAction(code);return true
 }catch(e){
  if(a==='enhance'&&arg==='gem'&&e.status===400){
   dialog('端末の欠片を使用','<p>登録済みカード由来の欠片が足りません。端末の欠片で強化すると、このカードは新しいオンライン対戦の対象から外れます。</p>'+xb('xLocal:'+h,'端末で強化する'))
  }else toast(e.message);
  return true
 }finally{growthLock=false}
}
xActions.xLocalOnly=(_,s)=>{const code=s.slice(11);data.box[code.split(':')[1]].outOfSync=true;growthAction(code)};
xActions.xLocal=h=>{data.box[h].outOfSync=true;growthAction('upgrade:'+h+':gem')};
function bootX(){
 recordDex();
 if((migrating||upgradedSpeed||!originalSave?.includes('"schema":42'))&&owned().length&&!saveLocked)save();
 if(data.queue.length)syncWins();
 render();
 if(owned().some(u=>u.pendingTitles))setTimeout(queueNames,0);
 const resumeTitles=()=>{
  if(document.hidden||saveLocked)return
  for(const u of owned().reverse().filter(u=>u.cid&&!u.pendingTitles&&missingNames62(u)&&(!u.titleSync63||u.nextTitle63)).slice(0,20)){
   u.repair62=true;u.pendingTitles=true
  }
  queueNames()
 }
 if(typeof window!=='undefined')setTimeout(resumeTitles,3500);
 if(typeof location==='undefined'||typeof document.createElement!=='function')return;
 if(saveLocked)return dialog('保存データを保護中','<p>元のデータを上書きせずに停止しました。端末の空き容量を確認して再読み込みしてね。</p>'+xb('xBackup','現在の保存内容を書き出す'));
 document.addEventListener?.('visibilitychange',resumeTitles);
 window.addEventListener('storage',e=>{if(e.key===saveKey&&e.newValue!==lastSaved){saveLocked=true;toast('別のタブで更新されました。再読み込みしてね')}});
 const route=()=>{const [kind,id]=location.hash.slice(1).split('=');
  if(kind==='stage'&&/^[1-9]\d{0,2}$/.test(id)&&+id<=500&&screen==='home'){
   return dialog('STAGE '+id+'　敵の固定構成',enemyRoster(storyTeam(storyCast,+id))+xb('story','ストーリーへ'))
  }
  if(!/^[a-f0-9]{32}$/.test(id))return;
  (kind==='challenge'?openXInvite(id):kind==='room'?roomMenu(id):Promise.resolve()).catch(e=>toast(e.message))
 };
 window.addEventListener('hashchange',route);
 apiX('state').then(v=>{
  if(!loading){
   if(data.pendingX){ticketView();route();return toast('ホームで未受取の抽選を確認してね')}
   if(v.fate?.items?.length&&data.fateDay!==v.day&&!v.hidden.includes(xHash(account(v.fate.items[0])))){data.fateDay=v.day;data.fateCard=v.fate.items[0];if(!owned().some(u=>u.cid===data.fateCard.cid)){const u=snapshot(data.fateCard,++data.draws,data.fateCard.day);data.box[u.uid]=u}save()}
   save();ticketView();if(screen==='home')render();route();warmX()
  }
 }).catch(()=>toast('サーバーへの接続を確認してね'))
}
bootX()

function age61(post){
 const at=Number(post.date)||postTime61(post.id)
 if(!at||!Number.isFinite(at)||at<1136073600000||at>Date.now())return ''
 const days=(Date.now()-at)/86400000
 const j=[5475,3650,2920,1825,1095,365,90,0].findIndex(d=>days>=d)
 return '<span class="age61">'+['インターネット創世記','神話時代','古代文明','インターネット化石','黒歴史発掘','思い出の投稿','過去ログ','投稿'][j]+'　'+new Date(at).toLocaleDateString('ja-JP',{timeZone:'Asia/Tokyo'})+'</span>'
}
function guideRows61(){return `戦闘の流れ|4人を配置して、戦いは自動で進行。|ゲージ満了 → 継続ダメージ → 行動選択 → 攻撃・追撃 → 専用能力 → 手番終了。アイコンを押すと進行が止まり、残りCTや異常を確認できる。
ステータス|物理は攻撃、魔法は知力、高いほど強い。|HPは耐久、速さはゲージの伸び、防御は通常の直接ダメージを軽減。会心は基本1.5倍、支援は回復・盾、抵抗は異常の受けにくさ。カードの凸は最大20回。
前衛と後衛|前の2人が狙われやすい。|標準の直接攻撃は前衛で10%軽減。後衛は抵抗に5ポイント追加。後衛狙い・全体技には注意。同じ縦列の仲間が相方。片方の列が全滅すると残る列が対象になる。
MPとCT|MPは初期5、上限8。CTは再使用までの待ち。|生存して自分の手番を終えるとMP+1。通常攻撃はさらに+2、防御なら+3。CT2の技は使用後、自分の次の2行動は使えず、その次で再使用。
行動順|水色のゲージが1000で行動。|速さに応じて蓄積し、満了が同時なら抽選。遅延で減少、加速で増加。凍結中も行動は可能。全体の「1手」は誰か1人の手番。「2行動」は対象自身の手番2回。
勝敗条件|全滅で決着。時間切れは残りHP率の合計。|基本100手、ボス160手。残り半分の2人は満タン1人と同点。ボスのHP率は4倍換算。61手目から攻撃圧が増し、81手目から回復減少。特殊ルールは例外あり。
特技|1枚につき3枠。MPとCTを満たせば使える。|一言説明の下の「効果と相性」で詳細を確認。投稿名が違っても同じ技IDなら同じ性能。通常枠は継承可能。検索は標準名でもOK。
パッシブ|常時効果や条件を満たした時に働く3枠。|MP不要。攻撃前、被弾、行動終了、味方脱落など条件は技ごとに異なる。忘却は通常パッシブ1枠を一時停止。戦闘開始時に確定済みの能力値は巻き戻さない。
状態異常|対象の手番ごとに残り回数が減る。|付与判定は基本的に抵抗で防げる。同じ状態は長い残り時間を採用。行動不能を連続で付与できない。ボスへの睡眠・麻痺はゲージ−210。下から全40種を確認。
スタック|条件を満たして貯める技ごとのカウント。|同じ名前でも技ごとに別管理。例として焔核融合は熱量が2ずつ、炎上中なら3ずつ増え、6で全体攻撃して0になる。戦闘終了時は持ち越さない。
強化と弱体|攻撃上昇・盾などの恩恵と、敵による能力低下。|強化解除の対象は技によって異なる。攻撃強化を消しても永久成長は残る。敵に盾が多いなら防壁破壊、回復が多いなら回復阻害が有効。
特殊個体|通常6枠に継承できない能力を1つ追加。|かがやく250種は条件発動。エターナル150種は固有の蓄積から1戦1回の解放へ。解放後も追加効果が続く。技図鑑から貸出戦を試せる。
ダメージ計算|基本は攻撃能力 × 技倍率 × 防御補正。|防御補正は210÷（210＋有効防御）。攻撃100、威力150%、防御105なら補正前150、補正後100。前衛なら通常90。会心・強化・相性や固定攻撃では変わる。
会心と回避|会心は威力を増やし、回避は命中を防ぐ。|直接攻撃には通常会心判定がある。連撃は打撃ごとに判定する技もある。暗闇は攻撃そのものの失敗率を25ポイント増やす。抵抗は状態異常用。
追撃と反撃|追撃は攻撃に追加、反撃は被弾に反応。|追加の固定ダメージから反撃を繰り返さない。連撃と追撃は別扱い。逆鱗は同じ手の連撃をまとめて怒りを判定。
防壁と蘇生|盾が先に減り、貫通ダメージはHPに届く。|盾の上限は原則最大HP。致死耐性は生き残り、蘇生は倒れてから復帰。予約は次の致死時に発動。使用上限は個別の説明を確認。
AIと優先度|作戦室で全体の方針、カード詳細で個別の優先度を指定。|使わない・低・標準・高を設定。使える技の中から条件付き作戦や緊急回復、対象の状態を評価して選ぶ。MP不足や封印中は通常攻撃か防御。
コンボ|状態を付けて消費すると追加効果が起きる。|炎上を起爆、感電を放電、毒を拡散。消費技は異常がなくても先に付与を試みる。抵抗された場合も基本効果は残る。相方の配置による連携も確認。
ストーリー|500組の固定チームを順に攻略。|敵の技と配置を確認して対策。進めないときは後衛狙い、浄化、盾破壊を試す。同じステージでも行動順と会心で展開は変わる。
連勝の塔|勝ち進むほど強い個体と遭遇。|敗北や終了で連勝を精算。5連勝の節目や到達階層に応じて報酬を確認。挑戦中の編成は開始画面で確認できる。
トレンドボス|1体のボスに4人で挑む。|HP70%・35%付近で形態変化。専用技、蓄積、弱点は挑戦前に確認。割合ダメージには上限がある技もある。
Xアリーナ|通常・週間の2部門。各コスト12で編成。|登録済みのカードを使用する。部門ごとの残り対戦数を確認。旧版の対戦記録は旧ルールで再生。
挑戦状|対戦時の編成を保存して結果を再生。|相手と同時接続する必要はない。保存後に育成したカードの能力は以前の対戦に反映されない。技名は登録時点の表示を使用。
特殊ルール|日替わりの制約に合わせて編成しよう。|回復禁止なら防壁、速度逆転なら低速キャラ、パッシブ禁止なら特技単体の強さを重視。ルール名は挑戦前に確認。`.split('\n').map(x=>x.split('|'))}
function pager61(key,n,total){
 return '<div class="pager61">'+btn(key+':'+(n+total-1)%total,'〈','sub')+'<b>'+(n+1)+' / '+total+'</b>'+btn(key+':'+(n+1)%total,'〉','sub')+'</div>'
}
function manual61(n){
 const rows=guideRows61()
 dialog('戦闘ガイド','<div class="lead61">0'+(n+1)+'　'+['戦闘の基本','カードと能力','戦術と計算','モード別ルール'][n]+'</div><div class="grid61">'+rows.slice(n*6,n*6+6).map(([t],i)=>btn('xChapter:'+(n*6+i),'<small>0'+(i+1)+'</small>'+t,'sub')).join('')+'</div>'+pager61('xManual',n,4)+xRow(xb('xShelf:0','異常一覧'),xb('xShelf:10','蓄積一覧'),xb('book:0','技図鑑')))
}
function chapter61(n){
 const [t,short,long]=guideRows61()[n]
 dialog(t,'<p class="lead61">'+short+'</p><p>'+long+'</p>'+pager61('xChapter',n,24)+xRow(xb('xManual:'+Math.floor(n/6),'目次へ'),n===8||n===9?xb('xShelf:'+(n===8?0:10),'一覧へ'):xb('book:0','技図鑑')))
}
function shelf61(n){
 const is=n<10,idx=is?n:n-10,arr=is?states61:marks61.map((s,i)=>[s,side61[i]])
 dialog(is?'状態異常　40種':'通常の蓄積　32種',arr.slice(idx*4,idx*4+4).map(([t,v],i)=>'<div class="stat61"><b>'+t+'</b><small>'+(is?'基本 '+duration61(idx*4+i)+'行動':'共通の解放効果')+'</small><br>'+v+'</div>').join('')+pager61('xShelf',n,18)+xRow(xb('xManual:1','目次へ'),xb('xShelf:'+(is?10:0),is?'蓄積一覧':'異常一覧')))
}
function inspect61(u){
 if(screen!=='fight'||!u.fx)return ''
 const buffs=u.fx.flatMap((n,i)=>n?['<details><summary>'+statusList[i]+'　残り'+n+'行動　'+esc(battle.us[u.source[i]]?.name||'')+'</summary>'+states61[i][1]+'</details>']:[])
 const cells=[...u.skills,...u.pass].flatMap(a=>a.rune?[marks61[a.rune.t]+' '+(u.bank?.[(a.passive?'P':'S')+a.id]||0)+'/'+a.rune.cap+'　'+esc(a.name)]:[])
 for(const [k,t,n] of [['intent','殺意',4],['sword','剣技',5],['heat','熱量',6],['dust','星屑',8],['offer','供物',3],['clock','秒針',12],['anger','怒り',4],['soul','魂',3],['grief','悲嘆',5],['focus61','集中',4]])if(u[k]!=null)cells.push(t+' '+u[k]+'/'+n)
 return '<div class="inspect61"><b>第'+battle.step+'手　'+(battle.legacy?'旧ルール':'戦闘中')+'</b><p>HP '+u.life+'/'+u.hp+'　MP '+u.mp+'/8　盾 '+u.shield+'<br>ゲージ '+round(u.gauge)+'/1000　CT '+u.cd.join(' / ')+'</p>'+buffs.join('')+(cells.length?'<details open><summary>蓄積と発生源</summary>'+cells.join('<br>')+'</details>':'')+(u.released?'解放済み':'')+xRow(xb('xManual:0','戦闘ガイド'),xb('log','履歴'))+'</div>'
}
function compare61(u){
 return '<details><summary>v60との技の比較</summary>'+slotList(u).map(a=>{
 const old=enhance(oldAbility(a.id,a.passive),a.passive)
 return '<div class="stat61"><small>旧　'+esc(old.name)+'</small><br>'+esc(old.desc)+'<p><b>今　'+esc(a.standard||a.name)+'</b><br>'+esc(a.desc)+'</p></div>'
 }).join('')+'</details>'
}
function reading61(s){
 const y={'零距離葬送':'ゼロレンジ','月蝕の牙':'げっしょくのきば','断罪執行':'だんざいしっこう','因果切断':'いんがせつだん','黒雨':'こくう','七閃残光':'しちせんざんこう','天墜':'てんつい','散華':'さんげ','雷葬回廊':'らいそうかいろう','腐敗庭園':'ふはいていえん','忘却の檻':'ぼうきゃくのおり','鏡界反転':'きょうかいはんてん','聖域の雫':'せいいきのしずく','白夜の祈祷':'びゃくやのきとう','不落の方舟':'ふらくのはこぶね','命脈転生':'めいみゃくてんせい','焔核融合':'えんかくゆうごう','千刃の記憶':'せんじんのきおく','星屑の輪舞':'ほしくずのろんど','奈落への供物':'ならくへのくもつ','逆鱗':'げきりん','黒曜の外殻':'こくようのがいかく','運命改竄':'うんめいかいざん','天理崩壊':'てんりほうかい','極光聖域':'きょっこうせいいき','六翼の裁定':'ろくよくのさいてい','星骸落下':'せいがいらっか','黄昏の戴冠':'たそがれのたいかん','奇跡の残滓':'きせきのざんし'}
 return y[s]?'<ruby>'+esc(s)+'<rt>'+y[s]+'</rt></ruby>':esc(s)
}
function terms61(a){
 const words=states61.filter(([s])=>a.desc.includes(s))
 if(!words.length)return ''
 return '<div class="terms61">'+words.map(([s,d])=>'<details><summary>'+s+'</summary>'+d+'</details>').join('')+'</div>'
}
