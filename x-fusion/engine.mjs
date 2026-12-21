export function fusionEngine() {
  const modes = ['通常','優性','劣性','共鳴','反転','交差','時空','突然変異']
  const MAX = (1n << 64n) - 1n
  function xid(value) {
    if (typeof value !== 'string' || !/^[1-9]\d{0,19}$/.test(value) || BigInt(value)>MAX)
      throw Error('固有IDは先頭が0でない、64ビット範囲内の数字を文字列で指定してね。')
    return value
  }
  function input(value) {
    const s=String(value??'').trim().replace(/^https?:\/\/(?:www\.|mobile\.)?(?:x|twitter)\.com\/([a-z0-9_]{1,20})\/?(?:[?#].*)?$/i,'@$1')
    if (/^\d+$/.test(s)) return {id:xid(s)}
    if(!/^@?[a-z0-9_]{1,20}$/i.test(s)) throw Error('親には @ユーザー名、プロフィールURL、数字の固有IDが使えるよ。')
    return {handle:s.replace(/^@/,'').toLowerCase()}
  }
  function account(u) {
    if (!u || u.protected!==false || u.suspended || u.deleted || u.withheld ||
        !/^[A-Za-z0-9_]{1,20}$/.test(u.username||'') || typeof u.username!=='string') return null
    try {
      return {id:xid(u.id),username:u.username,name:String(u.name||u.username).slice(0,80),
        protected:false,profile_image_url:/^https:\/\/pbs\.twimg\.com\/profile_images\/[a-z0-9_./-]+$/i.test(u.profile_image_url||'')?u.profile_image_url:''}
    } catch { return null }
  }
  function clean(list) {
    if(!Array.isArray(list)) throw Error('公開アカウントの配列を選んでね。')
    const ids=new Map(), names=new Map(), blocked=new Set()
    for(const raw of list) {
      const u=account(raw)
      if (!u) { if(typeof raw?.id==='string') blocked.add(raw.id); continue }
      const h=u.username.toLowerCase(), prev=ids.get(u.id)
      if ((prev && prev.username.toLowerCase()!==h) || (names.has(h)&&names.get(h)!==u.id))
        throw Error('同じIDに複数の名前、または同じ名前に複数のIDがあるよ。最新データに揃えてね。')
      ids.set(u.id,u); names.set(h,u.id)
    }
    return [...ids.values()].filter(u=>!blocked.has(u.id)).sort((a,b)=>cmp(BigInt(a.id),BigInt(b.id)))
  }
  const cmp=(a,b)=>a<b?-1:a>b?1:0
  // Input keys use only ASCII. Fixed, non-security-related 64-bit ranking.
  function rank(s) {
    let x=14695981039346656037n
    for(let i=0;i<s.length;i++) x=((x^BigInt(s.charCodeAt(i)))*1099511628211n)&MAX
    x=((x^(x>>30n))*0xbf58476d1ce4e5b9n)&MAX
    x=((x^(x>>27n))*0x94d049bb133111ebn)&MAX
    return x^(x>>31n)
  }
  function root(n) {
    let a=n,b=(n+1n)/2n
    while(b<a){a=b;b=(n/b+b)/2n}
    return a
  }
  function recipe(first,second,m=0) {
    let a=BigInt(xid(first)),b=BigInt(xid(second))
    if(a===b) throw Error('別々の親を2人選んでね。')
    if(!Number.isInteger(m)||!modes[m]) throw Error('配合方法が不正だよ。')
    if(a>b) [a,b]=[b,a]
    const key=['v1',m,a,b].join('-'), seed=rank(key), mid=(a+b)/2n, mask=0x5555555555555555n
    const n=[mid,(3n*a+b)/4n,(a+3n*b)/4n,root(a*b),MAX+1n-mid,
      (a&mask)|(b&(MAX^mask)),(mid&~4194303n)|(seed&4194303n),seed][m] || 1n
    const letters='abcdefghijklmnopqrstuvwxyz0123456789_'
    let word='',x=rank(key+'-query')
    for(let i=0;i<3;i++){word+=letters[Number(x%37n)];x/=37n}
    const common=['空','月','花','音','写真','日常','猫','旅','ゲーム','art','music','game','sky','food','cafe','film','life','sun','love','photo','猫咪','하늘','música','星','viaje','seni','海','tech','sport','foto','blue','漫画']
    return {key,parents:[String(a),String(b)],mode:m,target:String(n),
      queries:[word,word.slice(0,2),common[Number(x%BigInt(common.length))]]}
  }
  function choose(r,list) {
    let best=null,low=null
    for(const u of clean(list)){
      if(r.parents.includes(u.id)) continue
      if(u.id===r.target) return u
      const score=rank(r.key+'-'+r.target+'-'+u.id)
      if(low===null||score<low){best=u;low=score}
    }
    return best
  }
  function find(list,s) {
    const q=input(s)
    return list.find(u=>q.id?u.id===q.id:u.username.toLowerCase()===q.handle)
  }
  function pack(list) {
    const rows=clean(list)
    if(rows.length<3) throw Error('有効な公開データが3人分必要だよ。IDは文字列、protected は false を指定してね。')
    const version='D1-'+rank(rows.map(u=>u.id).join(',')).toString(16).padStart(16,'0')
    const rejected=new Set(list.filter(u=>!account(u)&&typeof u?.id==='string').map(u=>u.id))
    return {rows,version,rejected}
  }
  async function online({first,second,mode},api,db) {
    const look=async raw=>{
      const q=input(raw)
      const u=account(await api.lookup(q))
      if(!u || (q.id ? u.id!==q.id : u.username.toLowerCase()!==q.handle))
        throw Error('アカウントの公開状態を確認できなかったよ。')
      return u
    }
    input(first);input(second)
    const [a,b]=await Promise.all([look(first),look(second)])
    const r=recipe(a.id,b.id,mode)
    let id=await db.get(r.key), via='確定済み', user
    if (!id) {
      if(!r.parents.includes(r.target)) user=choose(r,await api.exact(r.target))
      if (user?.id!==r.target) user=null
      via='ID一致'
      if(!user){
        for(const q of r.queries) {
          user=choose(r,await api.search(q))
          if(user){via='公開検索「'+q+'」';break}
        }
      }
      if(!user) throw Error('公開候補が見つからなかったよ。未確定のまま、別の方法を試せるよ。')
      id=await db.claim(r.key,user.id)
      if(id!==user.id){user=null;via='確定済み'}
    }
    if(r.parents.includes(xid(id))) throw Error('配合記録が不正だよ。')
    if(!user) user=await look(id)
    return {a,b,r,user,via,version:'LIVE-v1'}
  }
  return {modes,account,clean,input,xid,recipe,choose,find,pack,online}
}

export function parseData(raw,verified,engine) {
  const s=raw.replace(/^\uFEFF/,'').trim()
  if (!s) throw Error('データを貼り付けるか、ファイルを選んでね。')
  let rows
  if(/^[{\[]/.test(s)){
    const data=JSON.parse(s)
    rows=Array.isArray(data)?data:(data.data??data.includes?.users)
    if(data.errors?.length) throw Error('取得エラーを含むJSONは使えないよ。')
    if(!Array.isArray(rows) || rows.some(u=>typeof u?.id!=='string')) throw Error('IDを文字列として保存したユーザー配列が必要だよ。')
  }else{
    if(!verified) throw Error('手入力したアカウントの公開状態を確認してね。')
    rows=s.split(/\r?\n/).filter(v=>v.trim()).map(line=>{
      const m=line.trim().match(/^([1-9]\d{0,19})[,\s，]+@?([a-zA-Z0-9_]{1,20})$/)
      if(!m)throw Error('1行に1人、数字の固有IDと @ユーザー名をカンマで区切ってね。')
      return {id:engine.xid(m[1]),username:m[2],protected:false}
    })
  }
  return {...engine.pack(rows),total:rows.length}
}

export function xClient(token,request=fetch) {
  if(!token) throw Error('X_BEARER_TOKEN が未設定だよ。')
  const missing=e=>e?.type?.endsWith('/resource-not-found')===true
  async function get(path, params='', allowMissing=false) {
    const url='https://api.x.com/2/users'+path+'?user.fields=protected,profile_image_url,withheld'+params
    const res=await request(url,{headers:{Authorization:'Bearer '+token},redirect:'error',signal:globalThis.AbortSignal?.timeout(10000)})
    if(res.status===429) throw Error('Xの利用上限に達したよ。時間をおいて再試行してね。')
    if(res.status===401||res.status===403) throw Error('Xの認証や読み取り権限を確認してね。')
    if(res.status===402) throw Error('X APIのクレジットを確認してね。')
    if(!res.ok && !(allowMissing && res.status===404)) throw Error('Xと通信できなかったよ。')
    const payload=await res.json()
    if(allowMissing && payload?.errors?.length && payload.errors.every(missing) && !payload.data?.length) return []
    if(!res.ok||payload?.errors?.length) throw Error('Xの照会が不完全だったので配合を中断したよ。')
    if(payload?.data==null && payload?.meta?.result_count===0) return []
    if(payload?.data==null) throw Error('Xの応答が不正だよ。')
    return payload.data
  }
  function list(data) {
    if(!Array.isArray(data)||data.some(u=>typeof u?.protected!=='boolean'||typeof u.id!=='string'||typeof u.username!=='string'))
      throw Error('公開状態が不明なため、確定を保留したよ。')
    return data
  }
  return {
    lookup:q=>get(q.id?'/'+q.id:'/by/username/'+encodeURIComponent(q.handle),'',true),
    exact:async id=>list(await get('','&ids='+id,true)),
    search:async q=>list(await get('/search','&max_results=12&query='+encodeURIComponent(q)))
  }
}
