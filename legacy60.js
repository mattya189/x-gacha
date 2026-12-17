// Xガチャ. The display and battle scales are deliberately separate.
const round=Math.round, max=Math.max, min=Math.min;
let randomSource=null;
function seeded(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
function dice(){return (randomSource||Math.random)()}
const pick=a=>a[Math.floor(dice()*a.length)];
function mix(a){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(dice()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const grades=['N','R','SR','SSR','UR','LR'],colors=['#98b8d7','#52e4ae','#49ceff','#bc92ff','#ff69b2','#ffdb47'];
const techniques=[
 ['クソリプ','foe',2,'攻撃力の@%で攻撃',155],
 ['大炎上','foes',4,'敵全体に知力の@%で攻撃',86],
 ['拡散希望','foes',3,'敵全体に攻撃力の@%で攻撃',76],
 ['推し活','ally',2,'味方のHPを知力の@%回復',150],
 ['相互フォロー','all',4,'味方全体のHPを知力の@%回復',76],
 ['ミュート','foe',3,'知力の@%で攻撃、次のターンまで特技を封印',98],
 ['バズ到来','all',3,'今と次のターン、味方全体の与ダメージ+@%',27],
 ['晒し上げ','foe',2,'攻撃力の@%で攻撃、2ターン被ダメージ+35%',105],
 ['鍵アカ','all',3,'味方全体に知力の@%のバリアを付与',72],
 ['引用リポスト','foe',2,'知力の@%で防御を無視して攻撃',109],
 ['ブロック','ally',2,'味方に防御力の@%のバリアを付与',185],
 ['トレンド入り','foe',4,'攻撃と知力の合計の@%で攻撃',102],
 ['フォロー祭り','all',3,'味方全体のMPを2回復、HPを知力の@%回復',42],
 ['再投稿','foe',3,'攻撃力の@%で2回攻撃',87],
 ['通知爆撃','foes',4,'敵全体に知力の@%で攻撃、2ターン与ダメージ−20%',67],
 ['エゴサ','foe',2,'知力の@%で攻撃、与ダメージの半分を吸収',126],
 ['凍結解除','dead',4,'倒れた味方を最大HPの@%で復活',38],
 ['コミュニティノート','foe',2,'強化とバリアを消し、知力の@%で攻撃',128],
 ['タイムライン浄化','all',3,'味方全体の弱体を解除、HPを知力の@%回復',54],
 ['レスバ決着','foe',3,'攻撃力の@%で攻撃、相手のHPが半分以下なら威力1.5倍',137]
];
const traits=[
 ['万垢の威圧','攻撃力+@%',9],['古参の貫禄','最大HP+@%',11],['長文解説','知力+@%',11],['鍵付き','防御力+@%',12],['即レス','素早さ+@%',12],
 ['承認欲求','ターン終了時に最大HPの@%回復',3],['逆張り','フォロワー数が多い相手にダメージ+@%',16],['通知オン','1ターン目の与ダメージ+@%',19],['リプ返し','受けたダメージの@%を反射',10],['裏アカ','一度だけHP@%で自動復活',17],
 ['レスバ上手','通常攻撃の威力+@%',22],['トレンド予測','特技ダメージ+@%',11],['拡散力','全体攻撃の威力+@%',17],['夜更かし','HPが半分以下のとき与ダメージ+@%',21],['インプレ収入','与えたダメージの@%を吸収',8],
 ['炎上耐性','被ダメージ−@%',8],['エゴサ警戒','開幕に最大HPの@%のバリア',14],['神リプ','会心の確率+@ポイント',9],['メンバー限定','HPが半分以下のとき被ダメージ−@%',16],['追いバズ','3ターン目以降の与ダメージ+@%',14]
];
const families=[
 ['原点','基本効果を強化','基本効果を強化'],
 ['充電','自分のMP+1','奇数ターン終了時、自分のMP+1'],
 ['救援','HP割合が最低の味方を45回復','偶数ターン終了時、HP割合が最低の味方を32回復'],
 ['鉄壁','自分に防壁55','初回行動後に自分に防壁70'],
 ['応援','味方全員のHP+18','3ターンごとに味方全員のHP+26'],
 ['先読み','最速の敵のMP−1','偶数ターン終了時、最速の敵のMP−1'],
 ['一掃','自分の弱体を解除','行動後、自分の弱体を1種類解除'],
 ['逆転','HP半分以下なら自分のHP+95','HP半分以下で初めて行動後、自分のHP+70'],
 ['速攻','最速の敵に固定45','開幕ターンの行動後、最速の敵に固定55'],
 ['包囲','全敵に固定14','3ターンごとに全敵に固定18'],
 ['搾取','MP最大の敵からMPを1奪う','4ターンごとにMP最大の敵からMPを1奪う'],
 ['後押し','攻撃最大の味方のMP+1','偶数ターン終了時、攻撃最大の味方のMP+1'],
 ['挑戦','攻撃最大の敵に固定50','通常攻撃の後、攻撃最大の敵に固定24'],
 ['保険','HP割合が最低の味方に防壁65','防御した後、HP割合が最低の味方に防壁65'],
 ['加速','自分の速さ+12（上限+60）','特技後、自分の速さ+6（上限+60）'],
 ['追撃','HP割合が最低の敵に固定35','防御以外の行動後、HP割合が最低の敵に固定10'],
 ['分配','MP最低の味方のMP+2','3ターンごとにMP最低の味方のMP+2'],
 ['解除','防壁最大の敵の防壁を消す','通常攻撃の後、敵の最大防壁を45削る'],
 ['連帯','味方全員に防壁22','偶数ターン終了時、味方全員に防壁15'],
 ['節約','消費MP−1','防御した後、味方全員のMP+1'],
 ['妨害','知力最大の敵の速さ−12（下限1）','特技後、知力最大の敵の速さ−5（下限1）'],
 ['猛攻','自分の攻撃+8（上限+40）','通常攻撃の後、自分の攻撃+6（上限+40）'],
 ['集中','自分の知力+9（上限+45）','防御した後、自分の知力+12（上限+45）'],
 ['根性','自分の防御+15（上限+75）','被弾したターンの終了時、自分の防御+8（上限+75）'],
 ['援護','HP割合が最高の敵に固定55','HP半分以下で行動後、HP割合が最高の敵に固定30']
];
// 40 tactical actions × 25 secondary effects. Targets are resolved at cast time.
const tactics=[
 ['切り込み','front',2,'前列を攻撃力の105%で攻撃'],
 ['裏取り','rearOne',3,'後列の1人を攻撃力の155%で攻撃'],
 ['深夜便','rear',4,'後列を知力の92%で攻撃し、ゲージを100減らす'],
 ['縦読み','column',3,'同じ縦列の敵を攻撃力の109%で攻撃'],
 ['早押し','fast',2,'最速の敵を知力の103%で攻撃し、ゲージを240減らす'],
 ['拡散阻止','strong',3,'攻撃最大の敵に攻撃力の113%で攻撃し、2手の間攻撃を弱める'],
 ['急上昇','ready',3,'ゲージ最大の敵に攻撃力の124%で攻撃し、ゲージを半分にする'],
 ['追い打ち','low',2,'残りHP割合が最低の敵に知力の142%で攻撃'],
 ['固定ポスト','self',3,'自分に防壁100、敵の通常・単体近接攻撃を2手引きつける'],
 ['守りの輪','friendsF',3,'味方前列に防御力の115%の防壁と1手の防御'],
 ['自動送信','friendsR',3,'味方後列のゲージ+180、MP+1'],
 ['通知再開','all',4,'味方全員の封印解除とゲージ+120'],
 ['再同期','ally',3,'味方1人を知力の117%回復し、全スキルの待ち時間を1手短縮'],
 ['バックアップ','dead',5,'倒れた味方を最大HPの32%で復活させ、防壁65を付与'],
 ['交換日記','pair',2,'自分と同じ縦列の味方を知力の98%回復'],
 ['一斉返信','foes',4,'敵全員に攻撃力の64%で攻撃し、MPを1減らす'],
 ['空白時間','mind',3,'知力最大の敵を知力の105%で攻撃し、1手封印'],
 ['通行止め','front',3,'前列を防御力の104%で攻撃し、ゲージを130減らす'],
 ['深掘り','shield',3,'防壁最大の敵の防壁を壊し、攻撃力の140%で攻撃'],
 ['分割投稿','foe',2,'敵1人に攻撃力の57%で3連撃'],
 ['火種','front',3,'前列に知力の85%で攻撃し、2手の間、手番開始時に30ダメージ'],
 ['波及','rear',3,'後列に攻撃力の98%で攻撃し、2手の間被ダメージを35%増やす'],
 ['休眠','self',2,'自分のHPを最大値の24%回復、弱体を解除'],
 ['共同編集','pair',3,'自分と同じ縦列の味方に防壁60、2手の間与ダメージ+25%'],
 ['下書き保存','ally',3,'味方1人に防壁125とゲージ+200'],
 ['おすそわけ','friendsF',3,'味方前列を知力の89%回復し、弱体を解除'],
 ['再接続','friendsR',3,'味方後列を知力の85%回復し、待ち時間を1手短縮'],
 ['最前線','foe',2,'敵1人を攻撃力の143%で攻撃。自分が前衛なら威力1.4倍'],
 ['遠隔操作','rearOne',3,'後列の1人を知力の119%で攻撃。自分が後衛なら威力1.4倍'],
 ['二段認証','foe',3,'敵1人に攻撃力と知力の各98%で1回ずつ攻撃'],
 ['通知遅延','foes',4,'敵全員を知力の70%で攻撃し、ゲージを90減らす'],
 ['短期集中','self',2,'自分のゲージ+430、次の2手は与ダメージ+40%'],
 ['炎上対策','all',4,'味方全員の弱体解除と防壁42'],
 ['先行予約','ally',2,'味方1人のゲージ+380、MP+2'],
 ['リロード','fast',3,'最速の敵に攻撃力の110%で攻撃、自分のゲージ+250'],
 ['人気投票','high',3,'残りHP割合が最大の敵に最大HPの18%と固定45のダメージ'],
 ['上書き','strong',4,'攻撃最大の敵の強化と防壁を解除、知力の132%で攻撃'],
 ['助け舟','ally',3,'味方1人の最大HPの25%を回復。瀕死ならさらに80回復'],
 ['結束','all',4,'全員に生存中の味方数×18の防壁とMP+1'],
 ['最終通知','foes',4,'敵全体に攻撃力の76%で攻撃。残り2人以下なら威力1.6倍']
];
// New passives use explicit conditions. A passive cannot recursively trigger another.
const conditions=[
 ['開幕','戦闘開始時'],['構え','初回手番の開始時'],['先陣','前衛で初めて行動した後'],['見守り','後衛で初めて行動した後'],
 ['拍動','自分の偶数手の開始時'],['三拍子','自分の3手ごとの開始時'],['独走','自分の4手ごとの開始時'],['快調','HPが満タンで手番開始時'],
 ['危機','HPが半分以下で手番開始時'],['窮地','HPが30%以下で手番開始時'],['静寂','MPが2以下で手番開始時'],['充実','MPが6以上で手番開始時'],
 ['堅牢','防壁がある状態で手番開始時'],['逆境','弱体状態で手番開始時'],['奮起','味方が倒れている時に行動後'],['独壇場','味方が自分だけの時に行動後'],
 ['開拓','通常攻撃後'],['発信','スキルを使った後'],['集中','単体の敵を狙うスキルの後'],['共鳴','複数を狙うスキルの後'],
 ['支援','味方を対象とするスキルの後'],['防衛','防御行動後'],['突撃','前衛で通常攻撃後'],['狙撃','後衛で通常攻撃後'],
 ['防波堤','前衛で被弾後'],['警鐘','後衛で被弾後'],['残響','被弾後にHPが半分以下'],['初傷','最初にHPダメージを受けた後'],
 ['反骨','自分の手番までに被弾していた時'],['結界','攻撃で防壁を失った直後'],['連携','同じ列の仲間が生存している時の偶数手終了時'],['不屈','同じ列の仲間が倒れている時の手番開始時'],
 ['好機','敵が残り2人以下で手番開始時'],['追風','自分の行動で敵が倒れた後'],['起死','復活した後'],['再編','味方の前衛が全滅した状態で手番開始時'],
 ['猛進','3手目以降の奇数手終了時'],['省力','消費MPが2以下のスキル使用後'],['全力','消費MPが3以上のスキル使用後'],['包囲網','敵の後衛がいない状態で手番開始時']
];
const reactions=[
 ['背水','自分に防壁38'],['差し入れ','自分のMP+1'],['救護','HP割合が最低の味方を42回復'],['障壁','味方前列に防壁24'],
 ['継続','味方全員のHP+13'],['足止め','最速の敵のゲージ−110'],['浄化','自分の弱体を解除'],['治癒','自分の最大HPの8%を回復'],
 ['迎撃','最速の敵に固定33'],['反響','全敵に固定11'],['蓄積','自分のゲージ+125'],['連投','攻撃最大の味方のゲージ+128'],
 ['逆襲','攻撃最大の敵に固定34'],['保護','HP割合が最低の味方に防壁44'],['加速','自分の速さ+4（上限+60）'],['追跡','HP割合が最低の敵に固定30'],
 ['補給','MP最低の味方のMP+2'],['突破','防壁最大の敵の防壁を65削る'],['共助','味方全員に防壁14'],['短縮','自分の全スキルの待ち時間を1手短縮'],
 ['減速','知力最大の敵の速さ−4（下限1）'],['激励','自分の攻撃+5（上限+40）'],['覚醒','自分の知力+6（上限+45）'],
 ['忍耐','自分の防御+8（上限+75）'],['牽制','HP割合が最高の敵に固定38']
];
function kind(id){return id<=500?(id-1)%20:20+(id-501)%40}
function cycles(nums){
 const used=new Set();
 return nums.map(raw=>{let id=((raw-1)%1500+1500)%1500+1;while(used.has(kind(id)))id=id%1500+1;used.add(kind(id));return id})
}
function ability(id,p=false){return enhance(oldAbility(id,p),p)}
function oldAbility(id,p=false){
 if(!Number.isInteger(id)||id<1||id>1500)throw Error('Ability ID');
 const k=kind(id),family=id<=500?Math.floor((id-1)/20):Math.floor((id-501)/40);
 if(p&&k>=20){
   const c=conditions[k-20],r=reactions[family];
   return {id,k,family,name:c[0]+'・'+r[0],desc:c[1]+'、'+r[1],cost:0,val:0}
 }
 const row=k>=20?tactics[k-20]:(p?traits:techniques)[k],f=families[family];
 const val=p?row[2]+(family?0:3):k>=20?100:round(row[4]*(family?1:1.22));
 const base=row[p?1:3].replace('@',val);
 const extra=family?f[p?2:1]:k>=20?'自分のゲージ+90':'';
 const cost=p?0:row[2]-(family===19?1:0);
 const ct=p?0:k===16||k===33?5:k===51?3:Math.max(1,row[2]-1);
 return {id,k,family,name:f[0]+'・'+row[0],base,extra,desc:base+(extra?'。'+extra:''),to:p?'':row[1],cost,ct,val}
}
// Fixed secondary hits consume barriers and can trigger revival but do not chain.
function bonus(units,u,j,passive,mark){
 if(!j||!alive(u))return;
 const friends=units.filter(v=>v.side===u.side&&alive(v)),enemies=units.filter(v=>v.side!==u.side&&alive(v));
 if(!enemies.length)return;
 const top=(vs,f)=>vs.reduce((a,b)=>f(a)>=f(b)?a:b);
 const high=(vs,k)=>top(vs,t=>t[k]),low=vs=>top(vs,t=>-t.life/t.hp);
 const mp=(v,x)=>{let n=min(8,max(0,v.mp+x));if(n!==v.mp)mark(v,'MP'+(x>0?'+':'')+(n-v.mp));v.mp=n};
 const heal=(v,x)=>{x=min(healAmount(v,x),v.hp-v.life);v.life+=x;u.healing+=x;if(x)mark(v,'+'+x)};
 const shield=(v,x)=>{v.shield=min(v.hp,v.shield+x);mark(v,'盾+'+x)};
 const inc=(key,x,cap)=>{u[key]=min(u.initial[key]+cap,u[key]+x);mark(u,({spd:'速',atk:'攻',int:'知',def:'防'})[key]+'↑')};
 const hurt=(v,x)=>{
   const absorb=min(x,v.shield);v.shield-=absorb;
   let loss=min(x-absorb,v.life);v.life-=loss;u.damage+=loss;if(loss)v.struck=true;mark(v,loss?'−'+loss:'防壁');revive(v,mark)
 };
 const p=passive;
 switch(j){
 case 1:mp(u,1);break;
 case 2:heal(low(friends),p?32:45);break;
 case 3:shield(u,p?70:55);break;
 case 4:friends.forEach(v=>heal(v,p?26:18));break;
 case 5:mp(high(enemies,'spd'),-1);break;
 case 6:for(const k of ['mute','weak','debuff'])if(u[k]){u[k]=0;mark(u,'解除');if(p)break}break;
 case 7:if(u.life*2<=u.hp)heal(u,p?70:95);break;
 case 8:hurt(high(enemies,'spd'),p?55:45);break;
 case 9:enemies.forEach(v=>hurt(v,p?18:14));break;
 case 10:{let v=high(enemies,'mp');if(v.mp){mp(v,-1);mp(u,1)}break}
 case 11:mp(high(friends,'atk'),1);break;
 case 12:hurt(high(enemies,'atk'),p?24:50);break;
 case 13:shield(low(friends),65);break;
 case 14:inc('spd',p?6:12,60);break;
 case 15:hurt(low(enemies),p?10:35);break;
 case 16:mp(top(friends,v=>-v.mp),2);break;
 case 17:{let v=high(enemies,'shield');if(v.shield){v.shield=p?max(0,v.shield-45):0;mark(v,'盾↓')}break}
 case 18:friends.forEach(v=>shield(v,p?15:22));break;
 case 19:if(p)friends.forEach(v=>mp(v,1));break;
 case 20:{let v=high(enemies,'int');v.spd=max(1,v.spd-(p?5:12));mark(v,'速↓');break}
 case 21:inc('atk',p?6:8,40);break;
 case 22:inc('int',p?12:9,45);break;
 case 23:inc('def',p?8:15,75);break;
 case 24:hurt(top(enemies,t=>t.life/t.hp),p?30:55);break
 }
}
function revive(v,mark){
 if(!v.life&&v.xSurvive){v.life=1;v.xSurvive=false;mark(v,"◆致死回避");return}
 if(!v.life&&!v.used&&(hasP(v,11)||hasP(v,14)||aura(v,7)||v.boosts?.rebirth)){
   v.life=max(1,round(v.hp*(hasP(v,11)||hasP(v,14)?.3:aura(v,7)/100||.25)));v.reborn=v.used=true;
   if(hasP(v,14)){v.atk*=1.5;v.def*=.6}mark(v,'◆復活');return
 }
if(!v.life&&mod(v,9)&&!v.used){v.used=true;v.reborn=true;v.life=round(v.hp*mod(v,9));mark(v,'裏アカ復活')}}
function trigger(units,u,turn,k,mark){
 const end=k===null;
 for(const a of u.pass){
  if(a.k>=20)continue;const j=a.family;
  let active=false;
  if(end){
    if(j===1)active=turn%2===1;
    if([2,5,11,18].includes(j))active=turn%2===0;
    if([4,9,16].includes(j))active=turn%3===0;
    if(j===10)active=turn%4===0;
    if(j===23)active=!!u.struck;
  }else{
    if(j===3)active=!u.acted;
    if(j===6)active=true;
    if(j===7&&!u.saved&&u.life*2<=u.hp){u.saved=true;active=true}
    if(j===8)active=turn===1;
    if([12,17,21].includes(j))active=k===-1;
    if([13,19,22].includes(j))active=k===-2;
    if([14,20].includes(j))active=k>=0;
    if(j===15)active=k!==-2;
    if(j===24)active=u.life*2<=u.hp;
  }
  if(active&&a.k<20)bonus(units,u,j,true,mark)
 }
 if(!end)u.acted=true;
}
function quickCard(raw,day,override){
 // For a recent post with no profile metrics, never pass zero counts off as observed.
 const id=raw.accountSeed,reactions=raw.reacts;
 const pieces=[id%1000,Math.floor(id/1000)%1000,Math.floor(id/1000000)%1000];
 const [a,b,c]=pieces,seeds=[a+reactions,b-reactions,c+a,a-b+reactions,b+c,c-a-reactions];
 const learned=raw.drawIds;
 const skills=(learned?.[0]||cycles(seeds.slice(0,3))).map(i=>ability(i)),pass=override||(learned?.[1]||cycles(seeds.slice(3))).map(i=>ability(i,true));
 const base=(n,k)=>round(n*(1+(pass.find(x=>x.k===k)?.val||0)/100));
 return {...raw,day,rules:3,skills,pass,seeds,rarity:0,crit:7,sup:100,res:8,hp:base(475,1),atk:base(92,0),def:base(87,3),int:base(95,2),spd:base(60,4)}
}

// Only for cards with no total post count. Never infer or store a fake post count.
function profileSpeed(raw,days){
 const age=max(30,days);
 const media=min(38,30*Math.log10(1+10*(raw.m??0)/age));
 const network=min(18,6*Math.log10(1+10*(raw.b+raw.f)/age));
 let hash=2166136261;
 for(const c of String(raw.xid||raw.handle||'').toLowerCase())hash=Math.imul(hash^c.charCodeAt(0),16777619);
 return 38+round(media+network)+(hash>>>0)%19
}
// A draw stores the grade once. Rehydration, training and replays never roll.
const gradeWeights=[5000,2800,1400,600,170,30];
function rollGrade(random=Math.random){
 let ticket=Math.floor(random()*10000);
 for(let i=0;i<gradeWeights.length;i++)if((ticket-=gradeWeights[i])<0)return i;
 return 5
}
const validGrade=n=>Number.isInteger(n)&&n>=0&&n<grades.length;
const legacyGrade=f=>[300,1000,5000,25000,100000].filter(n=>f>=n).length;
const arenaCost=team=>team.reduce((n,v)=>n+(validGrade(v.rarity)?v.rarity+1:99),0);
const arenaFree=20,arenaExtras=10,arenaPrice=1;
function card(raw,day=Date.now(),override){
 const v=baseCard(raw,day,override);
 if(validGrade(raw.rolledGrade)){
  v.rarity=raw.rolledGrade;
  for(const k of ['hp','atk','def','int','spd','sup'])v[k]=round(v[k]*(100+5*v.rarity)/100);
  v.crit+=v.rarity;v.res+=v.rarity
 }
 return v
}
function baseCard(raw,day,override){
 if(raw.partial)return quickCard(raw,day,override);
 const p=raw.posts??0,{f,b,m,er}=raw,days=max(0,Math.floor(day/86400000)-Math.floor(Date.parse(raw.joined)/86400000));
 const media=m??0,ratio=f/max(1,b),e=round((er??0)*100);
 // Include scaled values to avoid identical residues when public counts are rounded.
 const daily=round(p/max(1,days)),thousands=Math.floor(f/1000),postsK=Math.floor(p/1000);
 const seeds=[f+b+thousands,p-media+e+daily+postsK,days+f-p+daily,p+b+postsK,media+days+thousands,f-b+media+daily-e];
 const learned=raw.drawIds;
 const skills=(learned?.[0]||cycles(seeds.slice(0,3))).map(i=>ability(i)),pass=override||(learned?.[1]||cycles(seeds.slice(3))).map(i=>ability(i,true));
 let val=k=>(pass.find(s=>s.k===k)?.val||0)/100;
 let log=v=>Math.log10(1+v),rarity=raw.fixed?.rarity??(raw.cid&&!validGrade(raw.rolledGrade)?legacyGrade(f):0);
 const speed=raw.posts==null?(raw.profileSpeed??profileSpeed(raw,days)):36+32*log(p/max(1,days));
 const age=Number.isFinite(days)?min(5,Math.sqrt(days/365)):2.5;
 const engagement=er==null?0.6:min(1.5,log(max(0,er)));
 const followers=f==null?3:min(7,log(f));
 return {...raw,...(raw.posts==null?{profileSpeed:speed}:{}),rules:4,day,days,ratio,rarity,skills,pass,seeds,
  atk:round((72+6.5*followers)*(1+val(0))),def:round((m==null?87:62+8*min(6,log(m)))*(1+val(3))),
  int:round((75+min(15,3*log(ratio||0))+34*engagement)*(1+val(2))),
  hp:round((417+followers*9+age*20)*(1+val(1))),spd:round(max(46,min(109,speed))*(1+val(4))),
  crit:round(3+engagement*8),sup:round(80+40*min(1,max(0,raw.replyRate??.5))),res:round(4+age*3)};
}
const mod=(u,k)=>(u.pass.find(s=>s.k===k)?.val||0)/100;
const alive=u=>u.life>0, basic={k:-1,name:'通常攻撃',to:'foe',cost:0,val:100},block={k:-2,name:'防御',to:'self',cost:0,val:0};
const byMax=(a,f)=>a.reduce((x,y)=>f(x)>=f(y)?x:y);
const weakest=a=>byMax(a,u=>-u.life/u.hp);
const friends=(us,u)=>us.filter(v=>alive(v)&&v.side===u.side);
const enemies=(us,u)=>us.filter(v=>alive(v)&&v.side!==u.side);
function row(group,front){
 const targets=group.filter(v=>v.front===front);
 return targets.length?targets:group
}
function unit(c,i){
 const x={...c,i,initial:{atk:c.atk,int:c.int,def:c.def,spd:c.spd},side:i<4?0:1,front:i%4<2,lane:i%2,
   pass:[...c.pass],skills:[...c.skills],roles:rolesOf(c),fx:Array(12).fill(0),source:[],taken:0,stacks:0,life:c.hp,mp:5,shield:round(c.hp*mod(c,16)),guard:0,used:false,buff:0,debuff:0,weak:0,mute:0,boost:0,
   burn:0,taunt:0,gauge:0,cd:[0,0,0],moves:0,hitCount:0,damage:0,healing:0};
 return x
}
function valid(us,u,a){
 const team=friends(us,u),foes=enemies(us,u);
 const first=row(foes,u.rule!==2),target=first.filter(v=>v.taunt);
 const one=(group,f)=>group.length?[byMax(group,f)]:[];
 switch(a.to){
 case 'self':return [u];
 case 'dead':return us.filter(v=>v.side===u.side&&!alive(v));
 case 'all':case 'ally':return team;
 case 'friendsF':return row(team,true);
 case 'friendsR':return row(team,false);
 case 'pair':return team.filter(v=>u.lane===v.lane);
 case 'foes':return foes;
 case 'front':return first;
 case 'rear':case 'rearOne':return row(foes,false);
 case 'column':{const col=foes.filter(v=>v.lane===u.lane);return col.length?col:foes}
 case 'ready':return one(foes,v=>v.gauge);
 case 'fast':return one(foes,v=>v.spd);
 case 'strong':return one(foes,v=>v.atk);
 case 'mind':return one(foes,v=>v.int);
 case 'mana':return one(foes,v=>v.mp);
 case 'shield':return one(foes,v=>v.shield);
 case 'low':return one(foes,v=>-v.life/v.hp);
 case 'high':return one(foes,v=>v.life/v.hp);
 default:return target.length?target:u.boss?valid(us,u,{to:mindsets[u.boss.style][3]}):first
 }
}
const wide=a=>['foes','front','rear','column','friendsF','friendsR','all','pair'].includes(a.to);
const support=a=>['self','ally','all','dead','friendsF','friendsR','pair'].includes(a.to);
const weight=[0,1,3,6];
const priority=(u,i)=>u.priorities?.[i]??2;
function choose(us,u){
 const bag=[];
 u.skills.forEach((a,i)=>{
   if(u.mute||u.cd[i]||u.mp<a.cost||!priority(u,i))return;
   const targets=valid(us,u,a);
   if(!targets.length)return;
   if([3,4,34,57].includes(a.k)&&targets.every(v=>v.life>=v.hp*.94))return;
   if(a.k===42&&u.life>u.hp*.82&&!u.burn&&!u.weak&&!u.debuff)return;
   const w=weight[priority(u,i)]*(a.to==='dead'?8:1);
   for(let j=0;j<w;j++)bag.push(i)
 });
 const slot=aiChoice(us,u,bag);
 const a=slot>=0?u.skills[slot]:slot===-2?block:basic;
 const vs=valid(us,u,a);
 const v=a.to==='ally'?weakest(vs):vs.find(x=>a.type===8&&x.fx?.[a.element])||vs.find(x=>x.fx?.[8])||(u.strategy===3?weakest(vs):pick(vs));
 return {i:u.i,a,target:v.i,slot}
}
const unbind=v=>{v.fx?.fill(0);v.burn=v.mute=v.weak=v.debuff=0};
const gauge=(v,n)=>{v.gauge=min(1000,max(0,v.gauge+n))};
const shorten=v=>{v.cd=v.cd.map(n=>max(0,n-1))};
function react(us,u,when,a,mark,kills=0){
 if(!alive(u))return;
 const fs=friends(us,u),es=enemies(us,u);
 if(!es.length)return;
 const n=u.moves,low=u.life/u.hp;
 const checks=when==='open'?[true]:
 when==='begin'?{1:n===1,4:n%2===0,5:n%3===0,6:n%4===0,7:low===1,8:low<=.5,9:low<=.3,10:u.mp<=2,11:u.mp>=6,
  12:u.shield>0,13:u.mute||u.debuff||u.burn||u.weak,28:u.struck,31:fs.filter(v=>v.front===u.front).length===1,
  32:es.length<=2,35:!fs.some(v=>v.front),39:!es.some(v=>!v.front)}:
 when==='hit'?{24:u.front,25:!u.front,26:low<=.5,27:u.hitCount===1}:
 when==='broken'?{29:true}:when==='revive'?{34:true}:
 {2:u.front&&n===1,3:!u.front&&n===1,14:fs.length<4,15:fs.length===1,16:a.k===-1,17:a.k>=0,
  18:a.k>=0&&!support(a)&&!wide(a),19:a.k>=0&&wide(a),20:a.k>=0&&support(a),21:a.k===-2,
  22:a.k===-1&&u.front,23:a.k===-1&&!u.front,30:n%2===0&&fs.filter(v=>v.front===u.front).length>1,
  33:kills>0,36:n>=3&&n%2===1,37:a.k>=0&&a.cost<=2,38:a.cost>=3};
 for(const p of u.pass){
   if(p.k<20||!checks[p.k-20]||!enemies(us,u).length)continue;
   mark(u,'◆'+p.name);
   const top=k=>byMax(enemies(us,u),v=>v[k]);
   const heal=(v,count)=>{let x=min(v.hp-v.life,healAmount(v,count));v.life+=x;u.healing+=x;if(x)mark(v,'+'+x)};
   const shield=(v,count)=>{v.shield=min(v.hp,v.shield+count);mark(v,'盾+'+count)};
   const hurt=(v,x)=>{let sub=min(x,v.shield);v.shield-=sub;x=min(x-sub,v.life);v.life-=x;u.damage+=x;mark(v,'−'+x);revive(v,mark)};
   switch(p.family){
    case 0:shield(u,38);break;
    case 1:u.mp=min(8,u.mp+1);break;
    case 2:heal(weakest(fs),42);break;
    case 3:row(fs,true).forEach(v=>shield(v,24));break;
    case 4:fs.forEach(v=>heal(v,13));break;
    case 5:gauge(top('spd'),-110);break;
    case 6:unbind(u);break;
    case 7:heal(u,round(u.hp*.08));break;
    case 8:hurt(top('spd'),33);break;
    case 9:enemies(us,u).forEach(v=>hurt(v,11));break;
    case 10:gauge(u,125);break;
    case 11:gauge(byMax(fs,v=>v.atk),128);break;
    case 12:hurt(top('atk'),34);break;
    case 13:shield(weakest(fs),44);break;
    case 14:u.spd=min(u.initial.spd+60,u.spd+4);break;
    case 15:hurt(weakest(enemies(us,u)),30);break;
    case 16:{const v=byMax(fs,x=>-x.mp);v.mp=min(8,v.mp+2);break}
    case 17:{const v=top('shield');v.shield=max(0,v.shield-65);break}
    case 18:fs.forEach(v=>shield(v,14));break;
    case 19:shorten(u);break;
    case 20:{const v=top('int');v.spd=max(1,v.spd-4);break}
    case 21:u.atk=min(u.initial.atk+40,u.atk+5);break;
    case 22:u.int=min(u.initial.int+45,u.int+6);break;
    case 23:u.def=min(u.initial.def+75,u.def+8);break;
    case 24:hurt(byMax(enemies(us,u),v=>v.life/v.hp),38);break
   }
 }
}

function execute(us,cmd,mark){
 const u=us[cmd.i],a=cmd.a,k=a.k,turn=u.moves;
 const list=valid(us,u,a);
 if(!list.length)return;
 const targets=wide(a)?list:[list.find(v=>v.i===cmd.target)||list[0]];
 cmd.targets=targets.map(t=>t.i);
 const before=enemies(us,u).length,hit=new Set(),broken=new Set();
 u.mp=min(8,u.mp-a.cost+(k<0?k===-1?2:3:0));
 if(cmd.slot>=0)u.cd[cmd.slot]=a.ct+1;
 const heal=(v,x)=>{if(alive(v)){const amount=healAmount(v,x*(u.sup??100)/100);let n=min(v.hp-v.life,amount);
 if(v.boosts?.overflow)v.shield=min(v.hp,v.shield+amount-n);v.life+=n;u.healing+=n;if(n)mark(v,'+'+n)}};
 function shield(v,x){v.shield=min(v.hp,max(v.shield,round(x*(u.sup??100)/100*(u.rule===21?1.6:1))));mark(v,'防壁')}
 function down(v,n){
  if(!alive(v))return 0;
  n=max(1,round(n));let sub=min(n,v.shield);v.shield-=sub;
  if(sub&&!v.shield)broken.add(v);
  let dealt=min(n-sub,v.life);v.life-=dealt;mark(v,dealt?'−'+dealt:'防壁');
  if(dealt){v.struck=true;hit.add(v);if(u!==v)u.damage+=dealt;else cmd.reflector.damage+=dealt}
  revive(v,mark);return dealt
 }
 const multiple=targets.length;
 for(const v of targets){
  if(!alive(u))break;
  const r=a.val/100;
  if(k===-2){v.guard=1;mark(v,'防御');continue}
  if(k===16||k===33){
    v.life=round(v.hp*(k===16?r:.32));u.healing+=v.life;v.reborn=true;v.gauge=0;unbind(v);if(k===33)shield(v,65);mark(v,'復活');continue
  }
  if(k===6||k===43||k===51){
   if(k===43)shield(v,60);
   if(k===51)gauge(v,430);
   v.boost=k===6?r:k===43?.25:.4;v.buff=2;mark(v,'威力↑');continue
  }
  if(k===8||k===10){shield(v,r*(k===8?u.int:u.def));continue}
  if([3,4,12,18].includes(k)){
    if(k===12){v.mp=min(8,v.mp+2);mark(v,'MP+2')}
    if(k===18){unbind(v);mark(v,'浄化')}
    heal(v,u.int*r);continue
  }
  if(k===28){shield(v,100);v.taunt=2;mark(v,'挑発');continue}
  if(k===29){shield(v,u.def*1.15);v.guard=1;continue}
  if(k===30){gauge(v,180);v.mp=min(8,v.mp+1);mark(v,'加速');continue}
  if(k===31){v.mute=0;gauge(v,120);mark(v,'加速');continue}
  if(k===32){heal(v,u.int*1.17);shorten(v);mark(v,'CT短縮');continue}
  if(k===34){heal(v,u.int*.98);continue}
  if(k===42){heal(v,v.hp*.24);unbind(v);continue}
  if(k===44){shield(v,125);gauge(v,200);continue}
  if(k===45){heal(v,u.int*.89);unbind(v);continue}
  if(k===46){heal(v,u.int*.85);shorten(v);mark(v,'CT短縮');continue}
  if(k===52){unbind(v);shield(v,42);continue}
  if(k===53){gauge(v,380);v.mp=min(8,v.mp+2);mark(v,'加速');continue}
  if(k===57){heal(v,v.hp*.25+(v.life<=v.hp*.3?80:0));continue}
  if(k===58){shield(v,multiple*18);v.mp=min(8,v.mp+1);continue}
  if(k===55){down(v,(v.boss?min(200,v.hp*.18):v.hp*.18)+45);continue}
  if(k===17||k===56)v.buff=v.shield=v.guard=v.taunt=0;
  if(k===38)v.shield=0;
  for(let t=0;t<(k===39?3:k===13||k===49?2:1)&&alive(v)&&alive(u);t++){
    if(hasP(v,7)&&!v.blocked&&!wide(a)){v.blocked=true;mark(v,'◆鍵垢');break}
    const critical=hasP(u,18)&&turn%5===0||dice()<((u.crit??7)/100+mod(u,17)+(u.boosts?.crit||0))*(hasP(u,4)?.5:1);
    if(critical)cmd.crit=true;
    let pow=k===11?u.atk+u.int:k===37?u.def:[1,5,9,14,15,17,22,24,27,36,40,48,50,56].includes(k)||k===49&&t?u.int:u.atk;
    const ratios={20:105,21:155,22:92,23:109,24:103,25:113,26:124,27:142,35:64,36:105,37:104,38:140,39:57,40:85,41:98,47:143,48:119,49:98,50:70,54:110,56:132,59:76};
    let amp=1+(u.buff?u.boost:0)+(u.debuff?-.2:0)+(v.f!=null&&u.f!=null&&v.f>u.f?mod(u,6):0)+(turn===1?mod(u,7):0)+mod(u,k===-1?10:11)+(a.to==='foes'?mod(u,12):0)+(u.life*2<=u.hp?mod(u,13):0)+(turn>=3?mod(u,19):0);
    if(u.awake>0)amp*=1.28;
    if(u.rule===22&&k===-1||u.rule===23&&k>=0||u.rule===26&&u.life<=u.hp*.4)amp*=1.55;
    if(u.rule===27)amp*=1+v.def/210;
    if((k===47&&u.front)||(k===48&&!u.front))amp*=1.4;
    if(k===59&&multiple<=2)amp*=1.6;
    if(v.front)amp*=.90;
    if(u.rarity===1&&v.rarity===5)amp*=1.08;
    if(hasP(v,8)&&v.lastAttacker===u.i)amp*=.7;
    v.lastAttacker=u.i;
    if(hasP(u,1))amp*=1+.1*enemies(us,u).filter(w=>w.burn||w.fx[0]).length;
    if(hasP(u,2)&&weakest(enemies(us,u))===v)amp*=1.5;
    if(hasP(u,17)&&wide(a))amp*=1.4;
    if(aura(u,11))amp*=1+(12+aura(u,11))/100;
    if(aura(v,11))amp*=1.12;
    if(u.link==='状態特効'&&mate(us,u)&&hasState(v))amp*=1.2;
    if(u.rarity<2&&v.rarity>=4)amp*=1.15;
    if(u.rarity===0&&v.f>max(1,u.f)*100)amp*=1.1;
    if(v.fx[5]){amp*=1.5;if(!(a.type===8&&a.element===5))v.fx[5]=0}
    if(v.fx[7])amp*=1.22;
    if(u.frenzy)amp*=1.25;
    const dmg=(u.pressure||1)*pow*(k>=20?ratios[k]/100:r)*amp*(k===9?1:210/(210+v.def))*(critical?hasP(u,4)?3:1.5:1)*(v.guard?.35:1)*(v.weak?1.35:1)*(1-mod(v,15))*(v.life*2<=v.hp?1-mod(v,18):1)*(k===19&&v.life*2<=v.hp?1.5:1);
    if(critical)mark(v,'会心');
    const hurt=down(v,dmg);heal(u,hurt*(mod(u,14)+(k===15?.5:0)));if(hurt&&mod(v,8)){cmd.reflector=v;down(u,hurt*mod(v,8))}
  }
  if(alive(v)&&v.rule!==16){
    if(k===7||k===41){v.weak=2;mark(v,'防御↓')}
    if(k===5||k===36){v.mute=1;mark(v,'封印')}
    if(k===14||k===25){v.debuff=2;mark(v,'攻撃↓')}
    if(k===40){v.burnSource=u.i;v.burn=2;mark(v,'火傷')}
    if(k===35)v.mp=max(0,v.mp-1);
    if([22,24,26,37,50].includes(k)){gauge(v,-({22:100,24:240,26:v.gauge/2,37:130,50:90}[k]));mark(v,'遅延')}
  }
  if(k===54)gauge(u,250)
 }
 for(const v of hit){v.hitCount++;
   if(v.rule===24||aura(v,3)||v.link==='共闘反撃'&&mate(us,v)||v.fx[9])strike(v,u,(aura(v,3)+15)*(v.boosts?.counter||1),mark);
   react(us,v,'hit',a,mark)}
 for(const v of broken)react(us,v,'broken',a,mark);
 if(!alive(u))return;
 if(k>=0)bonus(us,u,a.family,false,mark);
 if(k>=20&&a.family===0)gauge(u,90);
 trigger(us,u,turn,k,mark);
 react(us,u,'after',a,mark,before-enemies(us,u).length);
 trigger(us,u,turn,null,mark);
 heal(u,u.hp*mod(u,5))
}
function setupBattle(cards,opt){
 const us=cards.map(unit);
 const b={us,opt,buzz:[0,0],previous:[],events:0,step:0,result:null,history:[],last:null};
 equip(b);
 for(const u of mix(us))react(us,u,'open',null,(v,x)=>b.history.push('@'+v.handle+' '+x));
 return b
}
function win(us,step,cap=100){
 const score=[0,1].map(s=>us.filter(v=>v.side===s).reduce((t,v)=>t+v.life/v.hp*(v.boss?4:1),0));
 if(score.every(Boolean)&&step<cap)return null;
 return score[0]===score[1]?2:score[0]>score[1]?0:1
}
function nextStep(b){
 if(b.result!==null)return;
 const us=b.us,up=us.filter(alive),reverse=b.opt.rule===3||b.step<8&&up.some(v=>hasP(v,22));
 const pace=v=>(reverse?max(20,210-v.spd):v.spd)*(v.fx[1]?.6:1);
 const dt=min(...up.map(v=>(1000-v.gauge)/pace(v)));
 const priorLife=us.map(v=>v.life);
 b.chain=0;b.flash='';b.badges=[];b.cues=[];b.specials=[];
 up.forEach(v=>gauge(v,pace(v)*dt));
 const u=pick(up.filter(v=>v.gauge>=999.99999));
 u.gauge=0;u.moves++;b.step++;u.pressure=1+max(0,b.step-60)*.025;
 const hits={},mark=(v,x)=>{
  if(++b.events>12000)return;
  if(x.startsWith('−'))v.taken+=Number(x.slice(1))||0;
  if(x.startsWith('◆'))b.badges.push(v.i);
  (hits[v.i]??=[]).push(x)
 };
 for(const v of us)v.healFactor=b.opt.rule===0?0:max(.15,1-max(0,b.step-80)*.04);
 if(u.boss)switchPhase(u,b,mark);
 startStatus(b,u,mark);
 u.guard=0;shorten(u);
 if(u.burn){const loss=min(30,u.life);u.life-=loss;us[u.burnSource].damage+=loss;mark(u,'−'+loss);u.burn--;revive(u,mark)}
 react(us,u,'begin',null,mark);
 const prior=u.buff;
 let cmd;
 if(alive(u)&&enemies(us,u).length&&!u.fx[5]){
   cmd=choose(us,u);execute(us,cmd,mark);
   follow(b,u,cmd,mark,priorLife);
   senseBoss(b,u,cmd,mark);
 }else if(u.fx[5])mark(u,'睡眠');
 if(b.hasRare)triggerRare(b,u,cmd,mark,priorLife);
 finishStep(b,u,mark,priorLife);
 if(b.extended)specialStep(b,u,cmd,mark,priorLife);
 for(const v of us){
  if(v.rule===16)unbind(v);
  if(v.rule===25&&b.step%6===0)v.buff=v.shield=0;
  if(v.rule===29&&b.step%9===0&&alive(v))applyState(u,v,Math.floor(dice()*9),mark);
  if(v.rule===30&&v===u&&v.moves%2===0)v.mp=max(0,v.mp-2);
  if(v.rule===31&&v===u&&alive(v))v.shield=min(v.hp,v.shield+35);
  v.stacks=min(100,max(0,v.stacks));
 }
 u.fx=u.fx.map(n=>max(0,n-1));
 for(const v of us)if(v.reborn){v.reborn=false;react(us,v,'revive',null,mark)}
 for(const k of ['weak','debuff','mute'])if(u[k])u[k]--;
 if(u.buff&&prior&&![6,43,51].includes(cmd?.a.k))u.buff--;
 if(u.taunt&&cmd?.a.k!==28)u.taunt--;
 u.struck=false;
 if(alive(u))u.mp=min(8,u.mp+1);
 b.last={i:u.i,priorLife,action:cmd?.a,targets:cmd?.targets||[],fallen:us.filter(v=>priorLife[v.i]&&!alive(v)).map(v=>v.i),name:cmd?.a.name||'手番開始',hits,crit:!!cmd?.crit,art:cmd?.a.exclusive?cmd.a.id:0};
 const allies=us.filter(v=>v.side===0&&alive(v)).length,enemyCount=us.filter(v=>v.side===1&&alive(v)).length;
 if(allies===1&&enemyCount>=2)b.comeback=true;
 b.history.push(b.step+'　@'+u.handle+'　'+b.last.name+'　'+Object.entries(hits).map(([i,l])=>'@'+us[i].handle+' '+l.join(' ')).join('　'));
 b.result=win(us,b.step,b.events>12000?0:b.opt.boss?160:b.opt.rule===14?35:b.opt.rule===15?145:100)
}

// Skill IDs stay stable. Every eligible number shares its tier's draw weight.
const bands=[500,900,1200,1380,1470,1500],odds=[5000,2800,1400,600,170,30];
const tierOf=id=>bands.findIndex(end=>id<=end);
function numberDraw(blocked=[],old=0,random=Math.random,offset=0){
 let n=random()*10000,t=0;
 while(t<5&&n>=odds[t])n-=odds[t++];
 const start=(bands[t-1]||0)+1,size=bands[t]-start+1;
 const ids=Array.from({length:size},(_,i)=>start+i).filter(i=>i!==old&&!blocked.includes(kind(i)));
 return ids[((Math.floor(random()*ids.length)+offset)%ids.length+ids.length)%ids.length]
}
function statMix(n){
 n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);
 return (n^(n>>>16))>>>0
}
function draftNumbers(seeds){
 const used=[];
 return seeds.map((n,i)=>{
  // A fixed 10,000-position cycle driven by the original sums, no random draw.
  const r=((n%10000)+10000)%10000;
  let t=(r*7919+i*2999)%10000,rank=0;
  while(t>=odds[rank]&&rank<5)t-=odds[rank++];
  const lo=(bands[rank-1]||0)+1,size=bands[rank]-lo+1;
  let id=lo+((t+statMix(Math.floor(n/10000)+i*10007))%size);
  while(used.includes(kind(id)))id=lo+(id-lo+1)%size;
  used.push(kind(id));return id
 })
}
const statusList=['炎上','凍結','感電','毒','出血','睡眠','呪い','脆弱','刻印','挑発','沈黙','残響'];
const burstList=['爆発','氷砕','放電','拡散','吸血','覚醒','反転','貫通','集中','反撃','吸収','再演'];
const extraTypes=[
 ['単体攻撃','単体追撃',150],['範囲攻撃','全体追撃',120],['連撃','2連追撃',100],['回復','味方を回復',120],
 ['防御','味方に防壁',120],['強化','味方を加速',100],['妨害','敵を遅延',150],['継続','状態付与',180],
 ['爆発','状態を消費',180],['連携','相方が追撃',100],['特殊','直前の敵技を模倣',100],['犠牲','HPを消費し強打',80]
];
const auraTypes=[
 ['強化','攻防を強化',120],['開幕','初期ゲージ上昇',100],['攻撃','攻撃後に追撃',130],['反撃','被弾で反撃',130],
 ['連携','味方の会心に追撃',180],['継続','付与時に延長',180],['逆転','HP半分以下で回復',100],['復活','一度だけ自己蘇生',100],
 ['加速','行動後にMPとゲージ増加',120],['相互','相方に防壁',120],['特殊','敵の強化を解除',120],['犠牲','被ダメ増・与ダメ増',100]
];
const specialNames=['便乗','炎上商法','晒し上げ','連投','バズ狙い','追いポスト','引用攻撃','鍵垢','ブロック','相互フォロー','古参の意地','サブ垢','コミュニティノート','ミュート','垢消し転生','インプレゾンビ','フォロバ100','誤爆','バズ確定','逆張り','アカウント乗っ取り','全消し','アルゴリズム変更'];
const specialText=['会心に追撃','炎上1人につき火力+10%','最も弱った敵に+50%','15%で技を再演','会心率半減・会心3倍','撃破時に追撃','直前の敵技を60%で模倣','初回単体無効','同じ敵の連続攻撃軽減','回復時に相方も回復','味方脱落で防御上昇','一度だけHP30%で復活','敵の強化を解除','3手ごとに浄化','倒れると攻撃型で復活','誰かの行動ごとにHP+4','回復してくれた味方を回復','範囲攻撃強化・反動','5手ごとに確定会心','弱体を攻撃強化に変換','撃破時に相手のパッシブ1つを獲得','倒れた時に全員の強化と弱体解除','開幕8手は低速優先'];
function enhance(a,p){
 const rank=tierOf(a.id),list=p?auraTypes:extraTypes;
 let residue=((a.id-1)*337+(p?83:0))%1500;
 const type=list.findIndex(x=>(residue-=x[2])<0),element=(residue+list[type][2])%12;
 const perk=p&&a.id>1477?a.id-1478:-1;
 const label=perk>=0?specialNames[perk]:list[type][0],power=[12,16,21,27,35,46][rank];
 const tags=[label];
 if(!p)tags.push([3,4,12,18,32,34,42,45,46,57].includes(a.k)?'回復':a.to==='dead'?'復活':support(a)?([8,10,28,29,44,52,58].includes(a.k)?'防御':'強化'):['rear','rearOne'].includes(a.to)?'狙撃':[5,7,14,22,24,25,26,35,36,41,50].includes(a.k)?'妨害':'攻撃');
 if(!p&&[7,8].includes(type))tags.push(statusList[element]+(type===7?'付与':'・'+burstList[element]));
 const desc=perk>=0?specialText[perk]:p?['開幕の攻防+'+round(power/3),'開幕ゲージ+'+power*6,'攻撃後に'+power+'追撃','被弾時に'+power+'反撃','味方の会心に'+power+'追撃','付与を1手延長・追加'+power,'HP半分以下で行動後に'+power+'回復','一度だけHP'+power+'%で自己蘇生','行動後にMP+1・ゲージ+'+power*2,'行動後に相方に盾'+power,'行動後に敵の強化解除・遅延'+power,'被ダメ+12%・与ダメ+'+(power+12)+'%'][type]:
 ['単体に+'+power,'全員に+'+Math.ceil(power/2),Math.ceil(power*.7)+'×2回','最低HPの味方を'+power*2+'回復','味方1人に盾'+power*2,'味方1人を加速+'+power*5,'敵1人を遅延'+power*6,statusList[element]+'を2手付与・'+power+'追撃',statusList[element]+'を消費して'+burstList[element]+'・追加'+power*3,'相方の追撃+'+power*2,'直前の敵技を'+(40+power)+'%で模倣','HP5%消費・追撃'+power*4][type];
 return {...a,passive:p,rank,type,element,perk,power,tags:[...new Set(tags)],desc:a.desc+' ／ '+desc}
}
const roles=['攻撃','タンク','回復','速攻','支援','妨害','狙撃','継続','反撃','特殊'];
function rolesOf(u){
 const points=[u.atk/130,u.def/160,.1,u.spd/100,u.int/200,0,0,0,0,0];
 for(const a of u.skills.concat(u.pass))for(const t of a.tags||[]){
  const i=['攻撃 単体攻撃 範囲攻撃 連撃 犠牲 爆発','防御','回復 復活','加速','強化 相互 連携','妨害','狙撃','継続','反撃','特殊 逆転'].findIndex(s=>s.split(' ').includes(t));
  if(i>=0)points[i]+=a.passive?1:2
 }
 return roles.slice().sort((a,b)=>points[roles.indexOf(b)]-points[roles.indexOf(a)]).slice(0,2)
}
const plans=['おまかせ','ガンガン攻撃','命を大事に','集中攻撃','後衛崩し','妨害重視','コンボ重視','MP温存'];
const testsAI=['指定なし','味方HP40%以下','敵3体以上','敵に状態異常','敵HP25%以下','自分HP30%以下','MP6以上','味方戦闘不能','常に','敵が炎上中'];
const supers=['大炎上','トレンド1位','インプレ爆発','アカウント復旧','一斉ブロック','情報統制','拡散希望','タイムライン更新'];
const timings=['即発動','味方HP40%以下','弱体中の敵あり','味方が倒れた時'];
const gameRules=['回復禁止','N・R限定','後衛優先','速さ逆転','初期MP最大','毒3倍','パッシブ禁止','消費MP半減','脱落時爆発','フォロワー1,000未満','攻防交換'];
const hasP=(u,t)=>u.pass.some(a=>a.perk===t),aura=(u,t)=>u.pass.find(a=>a.type===t&&a.perk===-1)?.power||0;
const mate=(us,u)=>friends(us,u).find(v=>v.lane===u.lane&&v!==u);
const hasState=v=>v.fx?.some(Boolean)||v.weak||v.burn||v.mute;
function aiChoice(us,u,bag){
 const fs=friends(us,u),es=enemies(us,u),p=u.strategy||0;
 if(u.boss&&bag.length){
   const aim=mindsets[u.boss.style][3];
   if(u.stageMove==null)u.stageMove=u.phase%3;
   const favored=bag.find(i=>u.skills[i].to===aim);
   if(favored!==undefined&&u.moves%3===0)return favored;
   for(let j=0;j<3;j++){const index=((u.stageMove||0)+j)%3;if(bag.includes(index)){u.stageMove=index+1;return index}}
 }
 const tests=[false,fs.some(v=>v.life<=.4*v.hp),es.length>=3,es.some(hasState),es.some(v=>v.life<=.25*v.hp),u.life<=.3*u.hp,u.mp>=6,us.some(v=>v.side===u.side&&!alive(v)),true,es.some(v=>v.burn||v.fx?.[0])];
 for(const [c,i] of u.rulesAI||[])if(tests[c]&&(i>=3||bag.includes(i)))return i===3?-2:i===4?-1:i;
 if(!bag.length)return u.life<u.hp*.33&&dice()<.27?-2:-1;
 if(p===7&&u.mp<5&&u.skills.some(a=>a.cost>u.mp))return -1;
 const scores=[...new Set(bag)].map(i=>{
  const a=u.skills[i],s=support(a),burst=a.type===8&&es.some(v=>v.fx?.[a.element]),heal=a.tags.includes('回復');
  let score=priority(u,i)*4+dice()*2+(a.to==='dead'?50:0)+(burst?9:0)+(heal&&tests[1]?12:0)+(a.type===7?3:0);
  score+=[0,s?0:15,s?12:0,!s&&!wide(a)?12:0,a.tags.includes('狙撃')?20:0,a.tags.includes('妨害')||a.type===7?16:0,burst?25:a.type===7?12:0,a.cost*4][p]||0;
  return {i,score}
 });
 return byMax(scores,x=>x.score).i
}
function linkName(u,v){
 if(!v)return '';
 const pair=(a,b)=>u.roles.includes(a)&&v.roles.includes(b)||u.roles.includes(b)&&v.roles.includes(a);
 return pair('タンク','回復')?'守護回復':pair('攻撃','支援')?'強化加速':pair('速攻','妨害')?'妨害追撃':pair('反撃','タンク')?'共闘反撃':pair('継続','攻撃')?'状態特効':''
}
function createBattle(cards,opt={}){
 const rng=seeded(opt.seed??Math.floor(Math.random()*4294967296));
 const was=randomSource;randomSource=rng;
 try{const b=setupBattle(cards,opt);b.rng=rng;return b}finally{randomSource=was}
}
function advance(b){const was=randomSource;randomSource=b.rng;try{nextStep(b)}finally{randomSource=was}}
function healAmount(v,x){if(v.reverseHeal){v.life=max(1,v.life-round(x*.5));return 0}return round(x*(v.healFactor??1)*(v.fx?.[6]?.5:1)*(v.boosts?.heal||1))}
function mend(u,v,n,mark){
 if(!v||!alive(v))return;
 const x=min(healAmount(v,n*(u.sup??100)/100),v.hp-v.life);
 if(x){v.life+=x;u.healing+=x;mark(v,'+'+x)}
}
function strike(u,v,n,mark,pierce=false){
 if(!v||!alive(v)||n<=0)return;
 let shield=pierce?0:min(v.shield,round(n));v.shield-=shield;
 const d=min(v.life,round(n)-shield);v.life-=d;u.damage+=d;mark(v,'−'+d);revive(v,mark)
}
function applyState(u,v,j,mark){
 if(!v||!alive(v)||(v.rule===16||dice()<((v.res??8)/100+(v.front?0:.05)))){if(v)mark(v,'耐性');return}
 v.source[j]=u.i;v.fx[j]=max(v.fx[j],(j===5?1:2)+(aura(u,5)?1:0)+(u.rule===17?1:0));
 if(j===9)v.taunt=2;
 if(j===10)v.mute=1;
 mark(v,statusList[j]);if(aura(u,5))strike(u,v,aura(u,5),mark)
}
function startStatus(b,u,mark){
 const us=b.us;
 if(hasP(u,13)&&u.moves%3===1||hasP(u,19)&&hasState(u)){unbind(u);u.buff=2;u.boost=.25}
 for(const j of [0,2,3,4])if(u.fx[j]){
  const owner=us[u.source[j]]||u;
  const dmg=j===0?30*(owner.boosts?.fire||1):j===2?dice()<.5?40:0:j===3?min(u.hp*.04,110)*(u.rule===5?3:1)*(owner.boosts?.poison||1):18;
  strike(owner,u,dmg,mark)
 }
 if(u.reverseHeal)u.reverseHeal--;
 if(u.fx[10])u.mute=1;
}
function echoMove(b,u,source,scale,mark){
 const target=enemies(b.us,u),ally=friends(b.us,u);
 if(!source||!target.length||!ally.length)return;
 mark(u,'再演 '+source.name);
 const amount=round((support(source)?u.int:u.atk)*scale);
 if(support(source))mend(u,weakest(ally),amount,mark);
 else (wide(source)?target:[weakest(target)]).forEach(v=>strike(u,v,wide(source)?amount*.55:amount,mark))
}
function follow(b,u,cmd,mark,before){
 const us=b.us,a=cmd.a,es=enemies(us,u),fs=friends(us,u),buddy=mate(us,u);
 if(!alive(u)||!es.length)return;
 const v=es.find(w=>w.i===cmd.target)||weakest(es),w=weakest(fs),x=a.power||0;
 const chain=name=>{b.chain++;mark(u,'◆'+name)};
 const focus=es.find(t=>t.fx[a.element])||v;
 if(v.fx[2]&&[13,39,49].includes(a.k)){for(const t of es)strike(u,t,22,mark);chain('連鎖放電');if(!enemies(us,u).length)return}
 if(u.fx[4]&&!support(a))strike(us[u.source[4]]||u,u,20,mark);
 if(!alive(u))return;
 if(u.boss){if(a.exclusive)resolveExclusive(b,u,a,v,mark);bossTurn(b,u,v,mark)}
 if(a.k>=0)switch(a.type){
 case 0:strike(u,v,x,mark);break;
 case 1:es.forEach(t=>strike(u,t,Math.ceil(x/2),mark));break;
 case 2:for(let i=0;i<2;i++)strike(u,v,Math.ceil(x*.7),mark);break;
 case 3:mend(u,w,x*2,mark);break;
 case 4:w.shield=min(w.hp,w.shield+x*2);mark(w,'盾+'+x*2);break;
 case 5:gauge(w,x*5);break;
 case 6:gauge(v,-x*6);break;
 case 7:applyState(u,v,a.element,mark);strike(u,v,x,mark);break;
 case 8:{
  const j=a.element,t=focus;
  if(!t.fx[j]&&!(j===0&&t.burn))break;
  const n=t.fx[j]||t.burn;t.fx[j]=0;
  b.cues?.push(['burst',j,u.i,[t.i]]);chain(burstList[j]);strike(u,t,x*3*(u.boosts?.burst||1),mark,j===7);
  if(!j){t.burn=0;strike(u,t,n*30,mark)}
  if(j===1||j===5)strike(u,t,80,mark);
  if(j===2)es.forEach(e=>strike(u,e,35,mark));
  if(j===3)es.filter(e=>e!==t).forEach(e=>applyState(u,e,3,mark));
  if(j===4)mend(u,w,95,mark);
  if(j===6){strike(u,t,round(t.hp*.07),mark);t.reverseHeal=2}
  if(j===7)strike(u,t,90,mark,true);
  if(j===8)fs.forEach(e=>strike(e,t,23,mark));
  if(j===9){t.taunt=0;u.guard=1;strike(u,t,50,mark)}
  if(j===10){u.mp=min(8,u.mp+t.mp);t.mp=0}
  if(j===11)echoMove(b,u,b.previous[u.side],.8,mark);
  break}
 case 9:if(buddy){strike(buddy,v,x*2,mark);chain('相互追撃')}break;
 case 10:echoMove(b,u,b.previous[1-u.side],.4+x/100,mark);break;
 case 11:u.life=max(1,u.life-round(.05*u.hp));strike(u,v,x*4,mark);break
 }
 if(a.k>=0){
  if(hasP(u,3)&&dice()<.15)echoMove(b,u,a,.8,mark);
  if(hasP(u,6))echoMove(b,u,b.previous[1-u.side],.6,mark);
  b.previous[u.side]=a
 }
 if(hasP(u,17)&&wide(a)&&alive(u))u.life=max(1,u.life-round(u.hp*.05));
 if(cmd.crit)for(const t of fs){
  if(aura(t,4)||hasP(t,0)){strike(t,v,aura(t,4)||46,mark);chain('便乗')}
  if(t.boosts?.haste)shorten(t)
 }
 if(!support(a)&&fs.some(t=>t!==u&&t.front===u.front&&t.skills.some(q=>q.type===9))&&a.type===9){
  gauge(u,125);chain('横列連携')
 }
 if(aura(u,2)&&!support(a))strike(u,v,aura(u,2),mark);
 if(aura(u,6)&&u.life*2<=u.hp)mend(u,u,aura(u,6),mark);
 if(aura(u,8)){u.mp=min(8,u.mp+1);gauge(u,aura(u,8)*2)}
 if(aura(u,10)||hasP(u,12)){v.buff=0;gauge(v,-aura(u,10))}
 if(buddy){
  if(aura(u,9))buddy.shield=min(buddy.hp,buddy.shield+aura(u,9));
  if(u.link==='守護回復'&&(u.shield||buddy.shield))mend(u,w,30,mark);
  if(u.link==='強化加速'&&support(a))gauge(buddy,120);
  if(u.link==='妨害追撃'&&hasState(v))strike(buddy,v,40,mark);
  if(hasP(u,9)&&u.life>before[u.i])mend(u,buddy,45,mark)
 }
 for(const t of fs)if(hasP(t,16)&&t.life>before[t.i]&&t!==u)mend(t,u,45,mark);
 if(!support(a)&&u.atk<90&&a.type===11)strike(u,v,90-u.atk,mark);
 if(u.frenzy){strike(u,v,48,mark);u.frenzy--}
 if(u.boosts?.follow)strike(u,v,u.boosts.follow,mark);
 if(a.k<0&&u.mp<4)u.starved=(u.starved||0)+1;
 const saved=fs.some(t=>before[t.i]<t.hp*.4&&t.life>before[t.i]);
 b.buzz[u.side]+=((a.k>=0?3:2)+(cmd.crit?2:0)+(saved?5:0)+8*b.chain)*(u.boosts?.buzz||1)
}
function finishStep(b,u,mark,before){
 const us=b.us;
 for(const v of us){
  if(alive(v)&&hasP(v,15))mend(v,v,4,mark);
  if(!before[v.i]||alive(v))continue;
  v.fell??=b.step;b.buzz[v.side]+=10;
  if(hasP(v,21))for(const t of us){unbind(t);t.buff=t.shield=t.taunt=0}
  if(v.rule===8||v.boosts?.blast)for(const t of enemies(us,v))strike(v,t,90,mark);
  for(const t of friends(us,v))if(hasP(t,10))t.def+=30;
  if(u.side!==v.side&&alive(u)){
    if(hasP(u,20)&&v.pass.length&&u.pass.length<6)u.pass.push(pick(v.pass));
    if(hasP(u,5))strike(u,enemies(us,u)[0],75,mark);
    if(u.boosts?.spread&&v.fx[3])enemies(us,u).forEach(t=>applyState(u,t,3,mark))
  }
 }
 for(const s of [0,1]){
  b.buzz[s]=min(100,round(b.buzz[s]));
  const team=us.filter(v=>v.side===s),fs=team.filter(alive),es=us.filter(v=>v.side!==s&&alive(v));
  if(!fs.length||!es.length||b.buzz[s]<100)continue;
  const leader=fs[0],id=team[0].ultimate||0,dead=team.find(v=>!alive(v));
  if(![true,fs.some(v=>v.life<=.4*v.hp),es.some(hasState),!!dead][team[0].timing||0]||id===3&&!dead)continue;
  b.cues?.push(['super',id,leader.i,id===3?[dead.i]:([0,5,6].includes(id)?es:fs).map(t=>t.i)]);
  b.buzz[s]=0;b.flash=supers[id];mark(leader,'◆'+b.flash);
  if(id===0)es.forEach(t=>{strike(leader,t,70,mark);applyState(leader,t,0,mark)});
  if(id===1)fs.forEach(t=>gauge(t,460));
  if(id===2)fs.forEach(t=>t.frenzy=3);
  if(id===3){dead.life=round(dead.hp*.55);unbind(dead)}
  if(id===4)fs.forEach(t=>t.shield=min(t.hp,t.shield+210));
  if(id===5)es.forEach(t=>{t.buff=0;t.debuff=3;t.weak=3});
  if(id===6){const src=byMax(es,t=>t.fx.filter(Boolean).length);es.forEach(t=>src.fx.forEach((x,i)=>{if(x)applyState(leader,t,i,mark)}))}
  if(id===7)fs.forEach(t=>{t.cd.fill(0);t.mp=8})
 }
}
function equip(b){
 const {us,opt}=b;
 for(const v of us){
  v.special=rarePower(v);
  if(opt.rule===6&&v.special?.passive)v.special=null;
  if(v.special?.extended)b.extended=true;
  if(v.special){b.hasRare=true;v.charge=v.special.eternal?0:[2,1][v.special.j]||0}
  v.rule=opt.rule;v.boosts={};v.link=linkName(v,mate(us,v));
  if(opt.rule===6){
   if(v.bases)Object.assign(v,v.bases);
   v.pass=[];v.shield=0;v.link=''
  }
  if(opt.rule===4)v.mp=8;
  if(opt.rule===11){v.spd=round(v.spd*1.3);v.gauge=v.front?180:360;v.boosts.buzz=1.3}
  if(opt.rule===12)v.boosts.crit=.25;
  if(opt.rule===13)v.def=round(v.def*1.6);
  if(opt.rule===18&&v.front||opt.rule===19&&!v.front){v.atk=round(v.atk*1.3);v.int=round(v.int*1.3)}
  if(opt.rule===20)v.boosts.heal=1.7;
  if(opt.rule===21)v.shield=round(v.hp*.20);
  if(opt.rule===24)v.boosts.counter=2;
  if(opt.rule===28)v.boosts.buzz=1.8;
  if(opt.rule===32)v.res=55;
  if(opt.rule===33)v.boosts.follow=32;
  if(opt.rule===34&&v.f<1000)v.atk=round(v.atk*1.45);
  if(opt.rule===35)v.boosts.burst=2.2;
  if(opt.rule===36)v.boosts.fire=2.2;
  if(opt.rule===37)v.boosts.rebirth=true;
  if(opt.rule===7)v.skills=v.skills.map(a=>({...a,cost:Math.ceil(a.cost/2)}));
  if(opt.rule===10)[v.atk,v.def]=[v.def,v.atk];
  v.life=v.hp;v.shield=min(v.hp,v.shield);
  if(aura(v,0)){v.atk+=round(aura(v,0)/3);v.def+=round(aura(v,0)/3)}
  gauge(v,aura(v,1)*6);v.initial={spd:v.spd,atk:v.atk,def:v.def,int:v.int};
  if(!v.front)v.debuff=0;
  if(opt.rule===0)v.healFactor=0
 }
}
const mindsets=[
 ['先制屋','前衛が2人いると蓄積＋1','ゲージを下げる技で蓄積を1減らす','ready'],
 ['孤立狩り','HP半分以下の味方がいると蓄積＋1','回復技で蓄積を1減らす','low'],
 ['盾喰い','味方に防壁があると蓄積＋1','防御を下げると蓄積を1減らす','shield'],
 ['模倣者','直前の味方技が全体・範囲なら蓄積＋1','単体攻撃スキルで蓄積を1減らす','strong'],
 ['沈黙の司書','味方に弱体・状態異常があると蓄積＋1','浄化技で蓄積を1減らす','mind'],
 ['逆転屋','ボスがHP半分以下で蓄積＋1','爆発技が決まると蓄積を1減らす','high'],
 ['疾走者','味方のゲージが700以上なら蓄積＋1','攻撃力を下げると蓄積を1減らす','fast'],
 ['収集家','味方のMPが6以上なら蓄積＋1','MP消費4以上の技で蓄積を1減らす','mana'],
 ['包囲屋','味方が欠けると蓄積＋1','防壁技で蓄積を1減らす','rearOne'],
 ['挑戦者','味方の攻撃力が上昇中なら蓄積＋1','通常攻撃で蓄積を1減らす','strong']
];
const bossAim=['行動間近','瀕死','防壁最大','攻撃最大','知力最大','HP割合最大','最速','MP最大','後衛','攻撃最大'];
function senseBoss(b,u,cmd,mark){
 const v=b.us[4];if(!v?.boss||!v.life||u.side!==0||!cmd)return;
 const a=cmd.a,check=[[22,24,26,37,50].includes(a.k)||a.type===6,a.tags?.includes('回復'),[7,41].includes(a.k),
 a.k>=0&&!support(a)&&!wide(a),[18,42,45,52].includes(a.k),a.type===8&&b.chain>0,[14,25].includes(a.k),a.cost>=4,a.tags?.includes('防御'),a.k===-1];
 if(v.stacks&&check[v.boss.style]){v.stacks--;mark(v,'蓄積−1')}
}
function bossHabit(b,u){
 const targets=enemies(b.us,u),last=b.previous[0];
 return [targets.filter(v=>v.front).length===2,targets.some(v=>v.life*2<=v.hp),targets.some(v=>v.shield),last&&wide(last),
 targets.some(hasState),u.life*2<=u.hp,targets.some(v=>v.gauge>=700),targets.some(v=>v.mp>=6),targets.length<4,targets.some(v=>v.buff)][u.boss.style]
}

const bossForms=['炎上','氷結','放電','猛毒','出血','催眠','呪縛','破甲','標的','逆襲'];
const bossPowers=['暴走','鉄壁','連投','封印','吸収','加速','侵食','拡散','衝撃','浄化'];
function bossPattern(id){
 const form=Math.floor(id/100),power=Math.floor(id/10)%10,style=id%10;
 return {form,power,style,id,threshold:3+style%4,title:bossForms[form]+'の'+mindsets[style][0]+'・'+bossPowers[power]+' #'+(id+1)}
}
const bossCore=[20,21,22,23,24,25,26,27,35,36,37,38,39,40,41,49,50,54,56,59];
const bossNames=['開戦宣言','死角の通知','午前零時','貫通スレッド','速報逆流','主役交代','時限投票','追跡通知','一斉送信','無言の圧力','鉄壁回線','解除要求','三重投稿','火の海','波状攻撃','二重影','遅延領域','瞬間更新','白紙撤回','閉幕宣言'];
const motifs=['灼熱','氷獄','雷雲','猛毒','紅月','微睡','蝕','破砕','烙印','共鳴','強奪','反響','逆流','障壁','増幅','封鎖','号令','白夜','残像','転写','流星','再生','強襲','共振','潜伏','浄化','疾風','夜襲','再起','天秤'];
const bossMods=['敵に炎上','敵を凍結','敵に感電','敵に毒','敵に出血','敵に睡眠','敵に呪い','敵に脆弱','敵に刻印','蓄積をさらに1増やす','対象からMPを2吸収','直近の相手技を半分の威力で模倣','相手のバズを15減らす','自分に防壁120','味方側のバズを18増やす','対象の次の技を封印','2手の攻撃強化＋30%','対象の防壁と強化を解除','行動ゲージ＋320','対象の防壁を最大150奪う','最速の敵を60追撃','失ったHPの8%を回復','残りHPが最低の敵に55追撃','敵全体のゲージを120下げる','次の手まで防御','自身の弱体を解除','速さ＋12（初期値＋60まで）','後衛に各35追撃','全技のCTを1短縮','最もHPが高い敵の残りHPの8%を吸収（上限90）'];
function bossArt(id){
 const i=(id-1)%20,j=Math.floor((id-1)/20),k=bossCore[i];
 const a=ability(501+k-20);
 return {...a,id,exclusive:true,motif:j,family:0,type:-1,name:motifs[j]+'・'+bossNames[i],rank:5,tags:['専用',motifs[j]],desc:a.base+' ／ '+bossMods[j]+'。自分のゲージ+90'}
}
const bossPowerText=['3手の攻撃強化','防壁350','即時再行動','敵全体のスキル封印','140ダメージとHP180回復','速さ＋35','敵全体のMP−3','状態を全体に付与','全員に95ダメージ','浄化と防御＋25'];
// A block uses all 600 arts once. Its gap identifies the block even
// after sorting, so each of ten blocks has 100 distinct six-art sets.
function bossDeck(id){
 const block=Math.floor(id/100),base=id%100;
 return [0,1,2,3,4,5].map(i=>{
  const col=(base+(block+1)*i)%100;
  return 1+((col+100*i)*137+71)%600
 })
}
function makeBoss(raw,id,titles=[]){
 const b=bossPattern(id),c=card(raw),p=b.power,f=b.form,s=b.style,phases=[],taken=new Set();
 for(let phase=0;phase<3;phase++){
  const deck=bossDeck(id);
  const skills=[bossArt(deck[phase*2]),bossArt(deck[phase*2+1]),ability(501+((id*37+phase*213)%1000))];
  // Self-only encounters must have usable normal techniques.
  if(skills[2].to==='dead')skills[2]=ability(1+Math.floor((skills[2].id-501)/40)*20);
  const pass=[ability(1+((s*20+f+phase*101)%500),true),ability(501+(id*17+phase*119)%1000,true),ability(501+(40*p+(f+7)%40+phase*227)%1000,true)];
  for(let i=0;i<3;i++){
    while(taken.has(pass[i].id))pass[i]=ability(pass[i].id%1500+1,true);
    taken.add(pass[i].id)
  }
  pass[0]={...pass[0],exclusive:true,name:'専用・'+bossPowers[p],desc:b.threshold+'スタックで'+bossPowerText[p]+'＋'+statusList[f]+'付与。'+pass[0].desc};
  [...skills,...pass].forEach((a,i)=>{a.standard=a.name;const t=titles[phase*6+i];if(t){a.name=t.title;a.post=t}});
  phases.push({skills,pass})
 }
 return {...c,boss:b,phase:0,phases,...phases[0],hp:2180+s*85,atk:124+f*6,int:130+p*5,def:96+s*5,spd:158+s*7,ultimate:p%8,priorities:[3,3,2]}
}
function switchPhase(u,b,mark){
 const next=u.life<=u.hp*.35?2:u.life<=u.hp*.7?1:0;
 if(next<=u.phase)return;
 u.phase=next;Object.assign(u,u.phases[next]);u.pass=[...u.pass];
 u.cd.fill(0);u.mp=8;u.stageMove=0;
 b.cues?.push(['event',11,u.i,[u.i]]);b.flash='第'+(next+1)+'形態';mark(u,'◆'+b.flash);
 react(b.us,u,'open',null,mark)
}
function resolveExclusive(b,u,a,v,mark){
 const j=a.motif;
 if(j<9)applyState(u,v,j,mark);
 if(j===9)u.stacks++;
 if(j===10){const n=min(2,v.mp);v.mp-=n;u.mp=min(8,u.mp+n)}
 if(j===11)echoMove(b,u,b.previous[0],.5,mark);
 if(j===12)b.buzz[0]=max(0,b.buzz[0]-15);
 if(j===13)u.shield=min(u.hp,u.shield+120);
 if(j===14)b.buzz[1]+=18;
 if(j===15)v.mute=1;
 if(j===16){u.buff=2;u.boost=.30}
 if(j===17)v.buff=v.shield=0;
 if(j===18)gauge(u,320);
 if(j===19){const n=min(150,v.shield);v.shield-=n;u.shield=min(u.hp,u.shield+n)}
 const es=enemies(b.us,u);
 if(j===20)strike(u,byMax(es,t=>t.spd),60,mark);
 if(j===21)mend(u,u,(u.hp-u.life)*.08,mark);
 if(j===22)strike(u,weakest(es),55,mark);
 if(j===23)es.forEach(t=>gauge(t,-120));
 if(j===24)u.guard=1;
 if(j===25)unbind(u);
 if(j===26)u.spd=min(u.initial.spd+60,u.spd+12);
 if(j===27)row(es,false).forEach(t=>strike(u,t,35,mark));
 if(j===28)shorten(u);
 if(j===29){const t=byMax(es,e=>e.life),n=min(90,t.life*.08);strike(u,t,n,mark);mend(u,u,n,mark)}
}
function bossTurn(b,u,v,mark){
 const {power:p,form,threshold}=u.boss;
 u.stacks+=bossHabit(b,u)?2:1;
 if(u.stacks<threshold)return;
 b.cues?.push(['event',12,u.i,[u.i]]);u.stacks=0;b.flash='専用・'+bossPowers[p];mark(u,'◆'+b.flash);
 const targets=enemies(b.us,u);
 applyState(u,v,form,mark);
 if(p===0){u.buff=3;u.boost=.65}
 if(p===1)u.shield=min(u.hp,u.shield+350);
 if(p===2)gauge(u,1000);
 if(p===3)targets.forEach(t=>t.mute=1);
 if(p===4){strike(u,v,140,mark);mend(u,u,180,mark)}
 if(p===5)u.spd=min(390,u.spd+35);
 if(p===6)targets.forEach(t=>t.mp=max(0,t.mp-3));
 if(p===7)targets.forEach(t=>applyState(u,t,form,mark));
 if(p===8)targets.forEach(t=>strike(u,t,95,mark));
 if(p===9){unbind(u);u.def+=25}
}
function arenaCard(v){
 const clean=(n,lo,hi)=>Number.isFinite(n)?max(lo,min(hi,round(n))):lo;
 if(!v||typeof v.handle!=='string'||!/^\w{1,15}$/.test(v.handle)||!Array.isArray(v.moveset)||v.moveset.length!==6)throw Error('card');
 const c={handle:v.handle,name:String(v.name||v.handle).slice(0,70),avatar:/^https:\/\/pbs\.twimg\.com\/profile_images\/[\w.\/-]+$/.test(v.avatar)?v.avatar:'',f:clean(v.f,0,999999999),b:clean(v.b,0,999999999),posts:null,m:null,joined:'2020-01-01',day:0,ratio:0,days:0,seeds:[0,0,0,0,0,0],rental:true,arena:true,
 crit:clean(v.crit??7,3,20),sup:clean(v.sup??100,80,150),res:clean(v.res??10,4,24),hp:clean(v.hp,1,2300),atk:clean(v.atk,1,450),int:clean(v.int,1,600),spd:clean(v.spd,1,450),def:clean(v.def,1,500),
 priorities:[0,1,2].map(i=>clean(v.priorities?.[i]??2,0,3)),strategy:clean(v.strategy,0,7),timing:clean(v.timing,0,3),ultimate:clean(v.ultimate,0,7),
 rulesAI:Array.isArray(v.rulesAI)?v.rulesAI.slice(0,5).map(x=>[clean(x[0],0,9),clean(x[1],0,4)]):[]};
 if(rareId(v))c.unique=v.unique;
 c.rarity=validGrade(v.rarity)?v.rarity:legacyGrade(c.f);
 c.moveset=v.moveset.map(([id,name])=>[clean(id,1,1500),String(name).slice(0,64)]);
 const moves=c.moveset.map(([id,name],i)=>{const a=ability(id,i%2===1);return {...a,standard:a.name,name:name||a.name}});
 c.skills=moves.filter((a,i)=>i%2===0);c.pass=moves.filter((a,i)=>i%2===1);
 return c
}
function compactArena(v){
 const c=arenaCard(v),{skills,pass,...rest}=c;
 return rest
}

// Shared between the Worker and the draw form. Count a joined emoji as one letter.
const customMode=-2;
const keywordSegments=typeof Intl.Segmenter==='function'?new Intl.Segmenter('ja',{granularity:'grapheme'}):null;
function keywordInfo(raw){
 const word=typeof raw==='string'?raw.trim().normalize('NFC'):'';
 const count=word.length>256?Infinity:keywordSegments?Array.from(keywordSegments.segment(word)).length:Array.from(word).length;
 const valid=count>=1&&count<=5&&/[^\s\p{Cf}\p{M}]/u.test(word)&&!/[\p{Cc}\u202a-\u202e\u2066-\u2069]/u.test(word);
 return {word,count,valid}
}

// One immutable extra trait per draw. 1..250 radiant, 251..400 eternal.
// This ID never enters the six transferable slots or the passive-copy pool.
function rareRoll(random=Math.random,raw={}){
 let r=Math.floor(random()*10000);
 for(const [,start,n,prob] of formsX.slice(1)){
   const count=round(prob*100);
   if(r<count)return start+(start===751?xHash(raw.xid||raw.handle)%100:Math.floor(random()*n));
   r-=count
 }
 return 0
}
function rareId(u){return Number.isInteger(u?.unique)&&u.unique>=1&&u.unique<=900?u.unique:0}
function rareLabel(u){return formsX[formIndex(u)][0]}
const radiances=[
 ['星穿ち','攻撃最大の敵に防壁無視の200ダメージ'],
 ['極光','敵全員に95ダメージ。火傷中ならさらに65'],
 ['月蝕','HP割合最低の敵に145ダメージ。HP半分以下ならさらに145'],
 ['砕星','防壁最大の敵の盾を全て壊し、160ダメージ。壊した分を最大200まで自分の盾に'],
 ['雷鳴','最速の敵に135ダメージとゲージ−550'],
 ['双翼','敵後衛に各130ダメージと1手封印。後衛不在なら前衛へ'],
 ['白銀','敵前衛に各125ダメージと凍結。前衛不在なら後衛へ'],
 ['彗星群','HP割合の高い敵を狙い直して80ダメージを3回'],
 ['吸光','HP最大の敵に185ダメージ。自分と最も弱った味方を各100回復'],
 ['逆鱗','HP割合最低の敵に130＋自身の失ったHPの40%（追加上限180）'],
 ['聖泉','味方全員を110回復し、毒・炎上・封印などを解除'],
 ['天蓋','味方全員に盾115。前衛はさらに65'],
 ['不死鳥','倒れた味方1人をHP35%で復活。全員生存なら最も弱った味方に回復180と盾110'],
 ['流転','味方全員のスキル待ち時間を1短縮し、MP＋2'],
 ['祝祭','味方全員のゲージ＋250。最も弱った味方を120回復'],
 ['奪光','敵全員のMP−2。奪ったMP1につき味方全員を22回復'],
 ['断章','敵全員の攻撃強化を消し、攻撃を2手弱めて75ダメージ'],
 ['灼印','敵全員を炎上させ、2手の火傷と60ダメージ'],
 ['毒華','敵全員に毒と85ダメージ。すでに毒なら追加90'],
 ['輪舞','生存味方1人につき70ダメージをHP割合最低の敵に集中'],
 ['光速','自分のゲージ＋700、MP＋3、盾140'],
 ['天秤','HP最大の敵に防壁無視の最大HP20%（上限220）。最も弱った味方を150回復'],
 ['静寂','知力最大の敵に155ダメージと2手封印。敵のバズ−18'],
 ['鏡界','敵の直近の技を180%で再演。技がなければ敵全員に100ダメージ'],
 ['救星','HPが半分以下の味方全員を200回復。残りの味方に盾95']
];
const shineRules=[
 ['黎明','自分の初回行動後、以後3行動ごと。自身に盾65'],
 ['疾風','自分の2回目から3行動ごと。味方全員のゲージ＋110'],
 ['流火','自分のスキル2回ごと。HP割合最低の敵に追加75'],
 ['閃光','自分の攻撃行動2回ごと。最速の敵のゲージ−220'],
 ['祈願','自分の行動で支援なら2、その他は1蓄積。4で発動し味方全員を55回復'],
 ['守護','味方がHPダメージを受けた手番4回ごと。最も弱った味方に盾90'],
 ['報復','自分がHPダメージを受けた手番2回ごと。自身を100回復'],
 ['共鳴','味方のスキル使用5回ごと。味方全員にMP＋1'],
 ['逆光','味方の手番終了時に味方の誰かがHP半分以下なら＋2、他は＋1。8で発動し味方のバズ＋12'],
 ['星詠','敵がスキルを使うと＋2、その他の敵手番で＋1。9で発動し敵全員のゲージ−120']
];
// A stack engine provides both a charging condition and an immediate reaction.
// The release is a separate effect, so team composition changes the optimal engine.
const constellations=[
 ['砂時計','敵がスキル使用','行動者のゲージ−95',8],
 ['荊棘','味方が被弾','HP割合最低の敵に35反撃',9],
 ['雫','味方のHPが増加','HP割合最低の味方に盾60',7],
 ['導火線','味方が全体・複数対象の技を使用','敵前衛に各30ダメージ',7],
 ['黒月','敵の手番終了時に敵が状態異常中','状態異常中の敵に各35ダメージ',8],
 ['夜明け','味方が通常攻撃','味方全員のMP＋1',6],
 ['流星','味方が会心','最速の敵に防壁無視の85ダメージ',6],
 ['磁極','敵手番で行動者のMPが3以上','行動者からMPを1奪う',8],
 ['鎮魂','味方手番で戦闘不能の味方がいる','生存味方全員を42回復',7],
 ['反響','味方が連携','味方のバズ＋6',7],
 ['霜柱','敵の後衛が行動','行動者に凍結',7],
 ['天幕','味方手番で味方に防壁あり','防壁のある味方を各35回復',8],
 ['獅子','自身が行動','自身の攻撃力＋16（上限＋80）',6],
 ['翼','味方後衛が行動','味方前衛のゲージ＋145',7],
 ['日蝕','自身がHPダメージを受けた','最も弱った敵に65ダメージ、自身を65回復',6]
];
const releases=[
 ['時空停止','敵全員のゲージを0にし、最速の敵を眠らせる'],
 ['終焉崩壊','敵全員の防壁を消し、防壁無視の150ダメージ'],
 ['星霊回帰','倒れた味方1人をHP50%で復活させ、生存味方全員を140回復'],
 ['絶対領域','味方全員の弱体を解除し盾220、MP＋2'],
 ['無限連鎖','味方全員のスキル待ち時間を0にしてゲージ＋380、MP＋3'],
 ['王権剥奪','敵全員のMPを半減して1手封印。敵のバズを最大35奪う'],
 ['因果逆転','HP割合最低の味方を最大HPの60%回復し、HP最大の敵に防壁無視の250ダメージ'],
 ['紅蓮地獄','敵全員に炎上・毒・出血と90ダメージ'],
 ['星の裁き','HP割合最低の敵を狙い直して105ダメージを4回'],
 ['双極反転','敵全員の強化を消してゲージ−300。味方全員を2手攻撃強化しバズ＋25']
];
function rarePower(u){
 const id=rareId(u);if(!id)return null;
 if(id>400)return powerX(id);
 const eternal=id>250,passive=id>125,form=rareLabel(u);
 const i=eternal?id-251:id-1,k=eternal?i%15:i%25,j=Math.floor(i/(eternal?15:25));
 const [crest,condition,reaction,baseCap]=eternal?constellations[k]:shineRules[j];
 const cap=eternal?baseCap+5:baseCap;
 const [effect,text]=eternal?releases[j]:radiances[k];
 const name=eternal?'永遠の'+u.name:crest+'・'+effect;
 const desc=eternal?'解放は1戦1回。追加反応は全体6手に1回、解放後は停止。'+crest+'を味方の手番ごとに＋1。'+condition+'でさらに＋2、'+reaction+'。'+cap+'で全消費し「'+effect+'」発動。'+text+'。':condition+'。'+text+'。再発動は全体10手後、最大2回。';
 return {id:i+1,k,j,passive,eternal,cap,crest,effect,name,desc,exclusive:true,tags:[form,passive?'専用パッシブ':'専用スキル',crest,effect,'継承不可']}
}
function triggerRare(b,actor,cmd,mark,before){
 const us=b.us;
 // Evaluate triggers against the same snapshot. Bonus effects cannot trigger one another.
 const damage=us.map(t=>before[t.i]>t.life),healed=us.map(t=>before[t.i]<t.life);
 const pending=[];
 for(const u of us){
  const a=u.special;if(!a||a.extended||u.sealX>0||!alive(u))continue;
  const team=u.side===actor.side,own=u===actor,skill=cmd&&cmd.a.k>=0;
  const fs=friends(us,u),es=enemies(us,u);
  if(!es.length)continue;
  const hurt=us.some(t=>t.side===u.side&&damage[t.i]);
  if(a.eternal){
   if(u.released)continue;
   const bonus=b.step>=(u.nextBonus||0)&&[!team&&skill,hurt,fs.some(t=>healed[t.i]),team&&cmd?.targets?.length>1,!team&&es.some(hasState),team&&cmd?.a.k===-1,team&&cmd?.crit,!team&&actor.mp>=3,team&&us.some(t=>t.side===u.side&&!alive(t)),team&&b.chain>0,!team&&!actor.front,team&&fs.some(t=>t.shield),own,team&&!actor.front,damage[u.i]][a.k];
   if(bonus)u.nextBonus=b.step+6;
   u.charge+=Number(team)+(bonus?2:0);
   const full=u.charge>=a.cap;
   if(full){u.charge=0;u.released=true}
   if(bonus||full)pending.push({u,a,bonus,full})
  }else{
   if((u.shones||0)>=2||b.step<(u.nextShine||0))continue;
   const act=own&&!!cmd;
   const amount=[act,act,act&&skill,act&&!support(cmd.a),act?(support(cmd.a)?2:1):0,hurt,damage[u.i],team&&skill,team?(fs.some(t=>t.life<=t.hp/2)?2:1):0,team?0:skill?2:1][a.j];
   u.charge+=Number(amount||0);
   if(u.charge>=[3,3,2,2,4,4,2,5,8,9][a.j]){
    u.shones=(u.shones||0)+1;u.nextShine=b.step+10;u.charge=0;pending.push({u,a,full:true})
   }
  }
 }
 for(const {u,a,bonus,full} of pending){
  if(!alive(u)||!enemies(us,u).length)continue;
  const allies=()=>friends(us,u),foes=()=>enemies(us,u),fs=allies(),es=foes();
  const weak=()=>foes().length?weakest(foes()):null,low=()=>weakest(allies()),fast=byMax(es,v=>v.spd),high=byMax(es,v=>v.life);
  const hit=(v,n,p=false)=>strike(u,v,n,mark,p),heal=(v,n)=>mend(u,v,n,mark);
  const shield=(v,n)=>{v.shield=min(v.hp,v.shield+n);mark(v,'盾+'+n)};
  const mp=(v,n)=>{v.mp=min(8,max(0,v.mp+n))};
  const buzz=(s,n)=>{b.buzz[s]=min(100,max(0,b.buzz[s]+n))};
  const state=(v,n)=>applyState(u,v,n,mark);
  const raise=n=>{const t=us.find(t=>t.side===u.side&&!alive(t));if(!t)return false;
   t.life=max(1,round(t.hp*n));unbind(t);t.gauge=0;t.reborn=true;mark(t,'復活');return true};
  if(bonus)switch(a.k){
   case 0:gauge(actor,-95);break;
   case 1:hit(weak(),35);break;
   case 2:shield(low(),60);break;
   case 3:row(es,true).forEach(t=>hit(t,30));break;
   case 4:es.filter(hasState).forEach(t=>hit(t,35));break;
   case 5:fs.forEach(t=>mp(t,1));break;
   case 6:hit(fast,85,true);break;
   case 7:mp(actor,-1);mp(u,1);break;
   case 8:fs.forEach(t=>heal(t,42));break;
   case 9:buzz(u.side,6);break;
   case 10:state(actor,1);break;
   case 11:fs.filter(t=>t.shield).forEach(t=>heal(t,35));break;
   case 12:{const n=min(16,80-(u.rareAtk||0));u.atk+=n;u.rareAtk=(u.rareAtk||0)+n;break}
   case 13:row(fs,true).forEach(t=>gauge(t,145));break;
   case 14:hit(weak(),65);heal(u,65);break
  }
  if(!full)continue;
  mark(u,'◆'+a.name+(a.eternal?'・'+a.effect:''));
  b.specials.push({i:u.i,name:a.name,effect:a.effect,eternal:a.eternal});
  b.cues.push(['super',a.eternal?[5,0,3,4,7,5,1,0,2,6][a.j]:[2,0,1,4,7,3,6,5][a.k%8],u.i,[u.i]]);
  if(a.eternal)switch(a.j){
   case 0:es.forEach(t=>gauge(t,-1000));state(fast,5);break;
   case 1:es.forEach(t=>{t.shield=0;hit(t,150,true)});break;
   case 2:raise(.5);allies().forEach(t=>heal(t,140));break;
   case 3:fs.forEach(t=>{unbind(t);shield(t,220);mp(t,2)});break;
   case 4:fs.forEach(t=>{t.cd.fill(0);gauge(t,380);mp(t,3)});break;
   case 5:{const n=min(35,b.buzz[1-u.side]);buzz(1-u.side,-n);buzz(u.side,n);es.forEach(t=>{t.mp=Math.floor(t.mp/2);t.mute=max(1,t.mute)});break}
   case 6:heal(low(),low().hp*.6);hit(high,250,true);break;
   case 7:es.forEach(t=>{[0,3,4].forEach(n=>state(t,n));hit(t,90)});break;
   case 8:for(let i=0;i<4;i++)hit(weak(),105);break;
   case 9:es.forEach(t=>{t.buff=0;gauge(t,-300)});fs.forEach(t=>{t.buff=max(t.buff,2);t.boost=max(t.boost,.4)});buzz(u.side,25);break
  }else{
   switch(a.j){
    case 0:shield(u,65);break;
    case 1:fs.forEach(t=>gauge(t,110));break;
    case 2:hit(weak(),75);break;
    case 3:gauge(fast,-220);break;
    case 4:fs.forEach(t=>heal(t,55));break;
    case 5:shield(low(),90);break;
    case 6:heal(u,100);break;
    case 7:fs.forEach(t=>mp(t,1));break;
    case 8:buzz(u.side,12);break;
    case 9:es.forEach(t=>gauge(t,-120));break
   }
   switch(a.k){
    case 0:hit(byMax(es,t=>t.atk),200,true);break;
    case 1:es.forEach(t=>hit(t,t.burn||t.fx[0]?160:95));break;
    case 2:{const t=weak();if(t)hit(t,t.life<=t.hp/2?290:145);break}
    case 3:{const t=byMax(es,t=>t.shield);shield(u,min(200,t.shield));t.shield=0;hit(t,160);break}
    case 4:hit(fast,135);gauge(fast,-550);break;
    case 5:row(es,false).forEach(t=>{t.mute=max(1,t.mute);hit(t,130)});break;
    case 6:row(es,true).forEach(t=>{state(t,1);hit(t,125)});break;
    case 7:for(let i=0;i<3&&foes().length;i++)hit(byMax(foes(),t=>t.life/t.hp),80);break;
    case 8:hit(high,185);heal(u,100);heal(low(),100);break;
    case 9:hit(weak(),130+min(180,(u.hp-u.life)*.4));break;
    case 10:fs.forEach(t=>{unbind(t);heal(t,110)});break;
    case 11:fs.forEach(t=>shield(t,t.front?180:115));break;
    case 12:if(!raise(.35)){const t=low();heal(t,180);shield(t,110)}break;
    case 13:fs.forEach(t=>{shorten(t);mp(t,2)});break;
    case 14:fs.forEach(t=>gauge(t,250));heal(low(),120);break;
    case 15:{const n=es.reduce((n,t)=>n+min(2,t.mp),0);es.forEach(t=>mp(t,-2));fs.forEach(t=>heal(t,n*22));break}
    case 16:es.forEach(t=>{t.buff=0;t.debuff=max(t.debuff,2);hit(t,75)});break;
    case 17:es.forEach(t=>{state(t,0);t.burn=2;t.burnSource=u.i;hit(t,60)});break;
    case 18:es.forEach(t=>{const n=t.fx[3]?175:85;state(t,3);hit(t,n)});break;
    case 19:hit(weak(),70*fs.length);break;
    case 20:gauge(u,700);mp(u,3);shield(u,140);break;
    case 21:hit(high,min(220,high.hp*.2),true);heal(low(),150);break;
    case 22:{const t=byMax(es,t=>t.int);t.mute=max(2,t.mute);hit(t,155);buzz(1-u.side,-18);break}
    case 23:if(b.previous[1-u.side])echoMove(b,u,b.previous[1-u.side],1.8,mark);else es.forEach(t=>hit(t,100));break;
    case 24:fs.forEach(t=>t.life<=t.hp/2?heal(t,200):shield(t,95));break
   }
  }
 }
}

// Fixed account snapshots keep the six natural move IDs stable across days.
function encounter(roster,n,run=0,neutral=false){
 const rng=seeded(statMix(n^run)),out=[],list=[...roster];
 const scale=neutral?1:run?.54+n*.049+n*n*.00065:.62+.40*Math.sqrt(n/500)+n*.00086;
 for(let i=0;i<4;i++){
  const raw=run?list.splice(Math.floor(rng()*list.length),1)[0]:list[i],day=Date.UTC(2026,11,16);
  const {seeds}=card(raw,day);
  const v=card({...raw,drawIds:[draftNumbers(seeds.slice(0,3)),draftNumbers(seeds.slice(3))]},day);
  const roll=rng(),[sun,moon]=floorOdds(n);
  if(run)v.unique=roll<moon?251+Math.floor(rng()*150):roll<moon+sun?1+Math.floor(rng()*250):roll<moon+sun+.012?401+Math.floor(rng()*500):0;
  v.strategy=run?n%8:statMix(roster[0].accountSeed)%8;
  v.ultimate=run?Math.floor((n-1)/5)%8:statMix(roster[1].accountSeed)%8;
  for(const k of ['hp','atk','int','def','spd'])v[k]=max(1,round(v[k]*(k==='spd'||k==='def'?Math.sqrt(scale):scale)));
  if(v.storyEnemy||v.towerEnemy){
   // Spread initiative without requiring live profile metrics during a replay.
   v.spd=max(1,round(v.spd*(90+statMix(v.accountSeed)%21)/100))
  }
  out.push(v)
 }
 return out
}
function floorOdds(n){return [.001+.39*(n-1)/(n+40),.0001+.195*(n-1)/(n+80)]}
function floorMatch(roster,{id,n,team}){
 return {cards:team.map(v=>({...arenaCard(v),rental:false})).concat(encounter(roster,n,id)),opt:{mode:'tower',floor:n,seed:statMix(id+n*777)}}
}

function checkCast(cast){
 if(!Array.isArray(cast)||cast.length!==2000)throw Error('story size');
 const handles=new Set(),ids=new Set();
 for(const [h,id,reacts] of cast){
  if(!/^[a-z0-9_]{1,15}$/i.test(h)||!/^\d{1,9}$/.test(id)||!Number.isSafeInteger(reacts)||reacts<0)throw Error('story entry');
  handles.add(h.toLowerCase());ids.add(Number(id))
 }
 if(handles.size!==2000||ids.size!==2000)throw Error('duplicate story cast');
 return cast
}
function storyTeam(cast,n,neutral=false){
 if(!Number.isInteger(n)||n<1||n>500||cast.length!==2000)throw Error('story stage');
 const batch=cast.slice((n-1)*4,n*4).map(([handle,seed,reacts,name])=>({
  name:name||'@'+handle,handle,reacts,accountSeed:Number(seed),partial:true,storyEnemy:true
 }));
 return encounter(batch,n,0,neutral)
}
// Pure client/Worker definitions. All calendar boundaries are JST.
const xCats=['全国','有名人','企業','VTuber','インフルエンサー','フォロー','フォロワー','身内','バズ','キーワード','闇鍋','トレンド','相互フォロー','仲良し','日本の有名人','日本企業','YouTuber'];
const xNetwork=c=>[5,6,12,13].includes(c);
const xDay=t=>Math.floor((t+32400000)/86400000),xWeek=t=>Math.floor((xDay(t)+3)/7);
const xTickets=(edge,t)=>max(0,min(10,10-Math.ceil((edge-t)/60000)));
const xHash=s=>{let v=2166136261;for(const c of String(s).toLowerCase())v=Math.imul(v^c.charCodeAt(0),16777619);return v>>>0}
const xHandle=h=>typeof h==='string'&&/^[a-z0-9_]{1,15}$/i.test(h)
const unsafeText=t=>/(?:[\w.+-]+@[\w.-]+\.[a-z]{2,}|\d(?:[ .()\-ー]*\d){6,}|〒|丁目|番地|号室|自宅|住所|電話番号|本名|生年月日|口座|パスワード|殺[すせし]|死ね|しねよ|きえろ|消えろ|自殺|晒[すし]|ブス|キモ[いす]|ゴミ人間|ガイジ|障害者|在日|差別|レイプ|fuck|nigg|faggot|\p{Cf})/iu.test(String(t).normalize('NFKC'))
const xCategories=['珍しい特殊個体','面白い技名','意外な4体編成','下剋上','ジャンル収集','スキルコンボ','オリジン能力','ボス討伐'];
const formsX=[['',0,0,98.74,'',''],['かがやく',1,250,.5,'✦','#ffd349'],['エターナル',251,150,.1,'∞','#ae75ff'],['覚醒',401,100,.3,'♨','#ff7742'],['反転',501,100,.2,'◩','#82efff'],['カオス',601,150,.1,'⌁','#f064df'],['オリジン',751,100,.05,'◈','#49ecc0'],['特異点',851,50,.01,'◉','#dbdbff']]
const formIndex=u=>formsX.findLastIndex(a=>a[1]<=rareId(u));
gameRules.push('高速開幕','会心強化','防御強化','35手決戦','145手長期戦','状態異常無効','異常延長','前衛強化','後衛強化','回復増幅','初期盾・防壁強化','通常攻撃強化','スキル強化','全員反撃','6手ごとに強化解除','低HP強化','防御貫通','バズ加速','9手ごとに混沌','MP消耗戦','行動時に盾','抵抗強化','追加攻撃','無名の反逆','爆発強化','炎上強化','全員一度蘇生','凸無効','通常個体限定')
const typeX=[
 ['ブレイカー','前衛','単体火力・防御貫通','反撃','エンチャンター',/単体攻撃|貫通|連撃|防御無視/],
 ['ガーディアン','前衛','防壁で味方を守る','防御貫通','ヒーラー',/防御|防壁|盾|挑発/],
 ['アサシン','後衛','後列を先に落とす','挑発','コントローラー',/狙撃|後衛|加速|開幕ゲージ/],
 ['バーサーカー','前衛','瀕死から大ダメージ','集中攻撃','ガーディアン',/犠牲|HP半分|HP5%消費|HPが低|瀕死|背水/],
 ['コントローラー','後衛','状態異常で動きを止める','浄化','アサシン',/付与|妨害|遅延|凍結|睡眠/],
 ['ヒーラー','後衛','回復や蘇生で粘る','回復禁止','ガーディアン',/回復|復活|蘇生/],
 ['エンチャンター','後衛','支援で火力を伸ばす','強化解除','ブレイカー',/強化|連携|相互|相方|味方全員/],
 ['カウンター','前衛','被弾時の反撃・吸収','封印','ガーディアン',/反撃|吸収|反射|被弾/],
 ['スタッカー','後衛','継続・蓄積で長期戦に強い','短期決戦','ヒーラー',/蓄積|継続|ターン|手ごと|行動後|ずつ|経過/],
 ['ジャマー','後衛','強化解除・能力封印','通常攻撃','ブレイカー',/封印|解除|沈黙|MPを奪/],
 ['トリックスター','後衛','模倣や確率で逆転','安定した速攻','コントローラー',/模倣|逆転|コピー|確率|ランダム/],
 ['オールラウンダー','前後衛','攻守の穴を埋める','特化型の集中攻撃','ヒーラー',/$^/]
]
function typesOf(u){
 const s=typeX.map(()=>0);
 for(const a of [...u.skills,...u.pass]){
  const t=(a.tags||[]).join(' ')+' '+a.desc;
  typeX.forEach((row,i)=>{if(row[5].test(t))s[i]+=a.passive?2:3})
 }
 const sorted=s.map((v,i)=>[v,i]).sort((a,b)=>b[0]-a[0]);
 return [sorted[0][0]===sorted[2][0]||sorted[0][0]<4?11:sorted[0][1],sorted[0][0]===sorted[2][0]?sorted[0][1]:sorted[1][0]?sorted[1][1]:11].map(i=>typeX[i][0])
}
// IDs identify condition + reaction pairs. One pass over a frozen event, no reaction recursion.
const triggersX=['自身HP半分以下','味方脱落','自身3行動ごと','自身に異常','味方が会心','敵が範囲技','前衛が被弾','味方が回復','自身のMPが2以下','味方が通常攻撃'];
const invertX=['被ダメの25%を回復','弱体を解除し攻撃+20%を2行動','敵回復分の半分を追撃（上限80）','敵の盾を最大60奪取','異常を1つ敵へ返す','敵の会心を味方バズ+18に','味方脱落を防壁90に','敵の攻撃強化を消してMP+2','敵のスキルをゲージ+140に','自身のMP不足をMP+3に'];
const invertWhen=['被弾','攻撃か防御低下','敵回復','敵に防壁','自身に異常','敵会心','味方脱落','敵攻撃強化','敵スキル','自身のMPが2以下'];
const pulsesX=['最低HPの敵に貫通65','敵全体に24','後衛に各40','最低HPの味方を85回復','前衛に防壁各50','最速の敵を250遅延','味方の異常を解除','敵の攻撃強化と防壁を解除','相方の全CTを1短縮・MP+2','最大HPの敵に毒2行動'];
const oddX=['最速の敵を2手封印','現在の味方HPを前手開始時まで最大100復元','最低HPの味方のゲージを満タン','直近の味方技を60%で再演','自身に次の致死回避を1回付与'];
const sparkX=['追撃','乱射','裏取り','治癒','防壁','減速','浄化','消去','補給','毒針','封域','回帰','先行','反響','不死'];
function powerX(id){
 const f=formIndex({unique:id}),i=id-formsX[f][1],j=Math.floor(i/10),k=i%10;
 const trigger=f===4?invertWhen[k]:triggersX[k],cd=[0,0,0,8,7,6,7,12][f],limit=[0,0,0,2,4,5,4,1][f];
 const effect=f===7?oddX[j]:f===5&&j>=10?oddX[j-10]:pulsesX[j];
 const extra=f===3?'覚醒して次の2行動の直接火力+28%。':f===4?invertX[k]+'。':f===5?'基本65%（劣勢85%）で成功。失敗時は自身MP−1、ランダムな味方に防壁40。':f===6?'自分のゲージ+80。':'';
 return {id,f,j,k,trigger,cd,limit,passive:true,extended:true,exclusive:true,name:formsX[f][0]+'・'+trigger+'の'+sparkX[j+(f===7?10:0)],tags:[formsX[f][0],'専用パッシブ',trigger],desc:trigger+'で発動。'+extra+effect+'。即時処理、再発動まで全体'+cd+'手、最大'+limit+'回。'}
}
function specialStep(b,actor,cmd,mark,before){
 const us=b.us,tasks=[];
 for(const u of us){
  if(u.sealX){u.sealX--;continue}
  if(u.awake&&actor===u)u.awake--;
  const a=u.special;
  if(!a?.extended||!alive(u)||u.xUses>=a.limit||b.step<(u.xNext||0))continue;
  const fs=friends(us,u),es=enemies(us,u),team=actor.side===u.side,hurt=v=>before[v.i]>v.life,heal=v=>before[v.i]<v.life;
  if(!es.length)continue;
  const loss=us.some(v=>v.side===u.side&&before[v.i]>0&&!alive(v)),s=u.fx.findIndex(Boolean);
  const matches=a.f===4?[hurt(u),u.weak||u.debuff,es.some(heal),es.some(v=>v.shield),s>=0,!team&&cmd?.crit,loss,es.some(v=>v.buff),!team&&cmd?.a.k>=0,u.mp<=2]:
  [u.life*2<=u.hp,loss,actor===u&&u.moves%3===0,s>=0,team&&cmd?.crit,!team&&cmd?.targets?.length>1,fs.some(v=>v.front&&hurt(v)),fs.some(heal),u.mp<=2,team&&cmd?.a.k===-1];
  if(matches[a.k])tasks.push([u,a,s])
 }
 for(const [u,a,s] of tasks){
  const fs=friends(us,u),es=enemies(us,u);if(!alive(u)||!es.length||u.sealX)continue;
  const w=weakest(fs),v=weakest(es),fast=byMax(es,t=>t.spd),buddy=mate(us,u)||u;
  const shield=(t,n)=>{t.shield=min(t.hp,t.shield+n);mark(t,'盾+'+n)};
  const hit=(t,n,p=false)=>strike(u,t,n,mark,p);
  u.xNext=b.step+a.cd;u.xUses=(u.xUses||0)+1;
  mark(u,'◆'+a.name);b.specials.push({...a,i:u.i});
  if(a.f===3)u.awake=2;
  if(a.f===4)switch(a.k){
  case 0:mend(u,u,max(0,before[u.i]-u.life)*.25,mark);break;
  case 1:u.weak=u.debuff=0;u.boost=.2;u.buff=3;break;
  case 2:for(const t of es)hit(t,min(80,(t.life-before[t.i])*.5));break;
  case 3:{const t=byMax(es,t=>t.shield),n=min(60,t.shield);t.shield-=n;shield(u,n);break}
  case 4:u.fx[s]=0;applyState(u,v,s,mark);break;
  case 5:b.buzz[u.side]=min(100,b.buzz[u.side]+18);break;
  case 6:shield(u,90);break;
  case 7:es.forEach(t=>t.buff=0);u.mp=min(8,u.mp+2);break;
  case 8:gauge(u,140);break;
  case 9:u.mp=min(8,u.mp+3)
  }
  if(a.f===5&&dice()>(fs.length<es.length||u.life<u.hp*.35?.85:.65)){u.mp=max(0,u.mp-1);shield(pick(fs),40);continue}
  if(a.f===6)gauge(u,80);
  switch(a.j+(a.f===7?10:0)){
   case 0:hit(v,65,true);break;
   case 1:es.forEach(t=>hit(t,24));break;
   case 2:row(es,false).forEach(t=>hit(t,40));break;
   case 3:mend(u,w,85,mark);break;
   case 4:row(fs,true).forEach(t=>shield(t,50));break;
   case 5:gauge(fast,-250);break;
   case 6:fs.forEach(unbind);break;
   case 7:es.forEach(t=>t.shield=t.buff=0);break;
   case 8:shorten(buddy);buddy.mp=min(8,buddy.mp+2);break;
   case 9:applyState(u,byMax(es,t=>t.hp),3,mark);break;
   case 10:fast.sealX=3;fast.mute=2;break;
   case 11:fs.forEach(t=>{t.life=min(t.hp,max(t.life,min(t.life+100,before[t.i])))});break;
   case 12:gauge(w,1000);break;
   case 13:if(enemies(us,u).length)echoMove(b,u,b.previous[u.side]||basic,.6,mark);break;
   case 14:u.xSurvive=true;break
  }
 }
}
