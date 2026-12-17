function feedTime61(id){
 if(!/^\d{16,20}$/.test(String(id)))return 0
 const t=Number(BigInt(id)>>22n)+1288834974657
 return t<=Date.now()?t:0
}

// Return handles, post IDs and at most one short fallback title, never full timelines.
const channels=`📈 急上昇 トレンド入り 急上昇 話題沸騰 大反響 初公開 トレンド入りした 解禁 サプライズ 話題の まさかの 速報 バズってる 注目の 突然の発表 神回 新情報 リアルタイム おすすめ欄 タイムライン 初登場
📰 総合ニュース ニュース 速報 報道 号外 記者会見 取材 発表 国内ニュース 国際情勢 続報 最新情報 政府 社会問題 統計 現地 新制度 報道発表 政策 会見 共同通信
🏆 スポーツ速報 試合速報 優勝 逆転 決勝 記録更新 代表入り スタメン 先発 完封 延長戦 初勝利 大会 試合結果 新記録 得点 選手権 予選 日本代表 移籍 開幕
🎬 芸能ニュース 芸能 新番組 初主演 電撃発表 俳優 舞台挨拶 キャスト 新ドラマ 主演 女優 新曲発表 映画化 出演決定 番宣 独占インタビュー 授賞式 結婚発表 主題歌 新ビジュアル 共演
💻 ITニュース 新機能 アップデート 新製品 生成AI 公式発表 プラットフォーム 新型 発売日 テクノロジー 最新モデル 開発者 半導体 スマートフォン 新サービス 発表会 ITニュース ベータ版 新端末 バージョン 新技術
💹 経済ニュース 株価 為替 円安 円高 決算 日経平均 物価 賃上げ 金利 市場 日銀 景気 値上げ 値下げ 業績 企業 取引所 通期 インフレ 消費者
🕒 今の時間 おはよう 朝活 昼休み 退勤 仕事終わり 寝起き おやすみ 夜更かし 始発 二度寝 残業 お昼 寝不足 この時間 さっき 今から ただいま 今日も 眠い 起きた
📆 曜日 月曜 火曜 水曜 木曜 金曜 土曜 日曜 週末 平日 週明け 明日 昨日 今週 来週 一週間 お休み 定休日 連休 休日 今夜
🍁 季節の景色 季節 旬の 風景 気温 季節限定 空模様 日の出 日の入り 花のある暮らし 気候 風物詩 空の色 夜空 青空 朝晩 草花 木々 散歩道 季節感 四季
🎊 年中行事 イベント 開催中 期間限定 毎年 今年 記念日 祝日 フェス 祭り 恒例行事 前夜祭 特別企画 キャンペーン 限定品 お祝い 風物詩 シーズン 準備中 会場 行事
☕ 日常 今日は 最近 さっき 明日は さすがに ちょっと なんか うれしい たのしい めっちゃ 眠い ふと思った お疲れ様 休日 帰宅 ひとりごと やっと ほんとに よかった つぶやき
🍱 おうちごはん 晩ご飯 朝ごはん お弁当 自炊 料理 献立 手作り 作り置き おうちごはん 炊飯 おかず 晩酌 味噌汁 煮物 揚げ物 食卓 卵焼き レシピ 夕飯 おにぎり
🍜 外食 ラーメン カレー 焼肉 寿司 うどん そば 定食 居酒屋 ハンバーガー 中華 パスタ 食べ歩き つけ麺 ランチ 食堂 辛い 餃子 海鮮 グルメ 大盛り
🍰 甘いもの ケーキ プリン アイス チョコ ドーナツ パフェ お菓子 和菓子 クッキー シュークリーム スイーツ マカロン タルト パンケーキ チーズケーキ おやつ 大福 たい焼き いちご モンブラン
🫖 カフェ カフェ 喫茶店 珈琲 コーヒー 紅茶 抹茶 ラテ エスプレッソ カフェ巡り モーニング ドリップ 豆焙煎 ハーブティー ミルクティー ティータイム カフェオレ 純喫茶 テラス席 ココア アフタヌーンティー
🐾 犬と猫 犬 猫 わんこ にゃんこ 柴犬 子猫 子犬 黒猫 肉球 愛犬 愛猫 ねこ いぬ 保護猫 うちの子 猫好き 犬好き 散歩中 茶トラ 三毛猫
🦜 いきもの 鳥 インコ ハムスター うさぎ カワウソ ペンギン パンダ 動物園 水族館 魚 爬虫類 カメ レッサーパンダ フクロウ モルモット 野鳥 昆虫 カブトムシ メダカ アクアリウム
🪴 暮らし 部屋 掃除 片付け 断捨離 引っ越し インテリア 家具 洗濯 収納 観葉植物 ベランダ 模様替え 家事 キッチン 家電 一人暮らし 日用品 庭 生活雑貨 お風呂
📚 勉強 勉強 テスト 試験 資格 講義 課題 レポート ノート 授業 参考書 図書館 大学 受験 模試 英語 合格 学習 演習 暗記 勉強垢
💼 仕事 仕事 出勤 退勤 残業 会議 会社 休憩 転職 就活 通勤 職場 研修 業務 出張 面接 社会人 同僚 在宅勤務 テレワーク バイト
🎮 ゲーム ゲーム 攻略 プレイ中 クリア レベル上げ 周回 ボス戦 アプデ ゲーマー ゲーム実況 エンディング 積みゲー トロコン 体験版 新作ゲーム RPG アクションゲーム インディーゲーム Switch Steam
🕹️ 対戦ゲーム ランクマ ランク戦 レート 連勝 対戦 格ゲー コンボ ガチ勢 マッチング エイム バトロワ チーム戦 勝率 eスポーツ FPS 大会出場 フルパ マスター 対あり 昇格戦
💎 ソシャゲ ソシャゲ ガチャ 天井 すり抜け リセマラ 限定キャラ ピックアップ 無課金 課金 推しキャラ 育成 イベント周回 ログボ 石貯め 単発 完凸 神引き 復刻 スタミナ デイリー
🃏 カード・ボドゲ カードゲーム トレカ デッキ 構築 対戦会 ボドゲ ボードゲーム カードショップ パック開封 レアカード TCG ポケカ 遊戯王 デュエマ ルール 盤面 ダイス TRPG 人狼 マダミス
📺 アニメ アニメ 作画 最終回 声優 今期アニメ 劇場版 アニソン 神回 新アニメ オープニング エンディング アニメ化 第一期 第二期 見逃し配信 放送中 先行上映 推しキャラ アニメ好き 次回予告
📖 漫画 漫画 マンガ コミック 単行本 新刊 最新話 連載 少年漫画 少女漫画 漫画家 休載 読み切り 電子書籍 原作 伏線 ネタバレ 作画 コマ割り 漫画好き 一気読み
🎤 推し活 推し 推し活 現場 参戦 ファンミ チェキ グッズ 生写真 アクスタ ペンライト うちわ 応援 尊い 推し色 同担 誕生祭 特典会 ファンクラブ 沼落ち 推し事
📡 配信 配信 生放送 アーカイブ 配信中 初配信 配信者 雑談枠 歌枠 実況 コメント欄 生配信 同時視聴 切り抜き VTuber ライブ配信 YouTube Twitch スパチャ メンバーシップ 耐久配信
🎧 音楽 音楽 新曲 ライブ バンド ギター ベース アルバム ボカロ ロック ラップ プレイリスト フェス セトリ 弾き語り ピアノ 歌ってみた カラオケ イヤホン 作曲 サブスク
🎥 映画・ドラマ 映画 ドラマ 映画館 上映 主演 監督 脚本 劇場 吹替 字幕 予告編 配信開始 最終話 邦画 洋画 海外ドラマ 連ドラ 観賞 名作 Netflix
🎨 イラスト イラスト 絵描き お絵描き 落書き 線画 着彩 厚塗り ラフ ファンアート 描いてみた 水彩 デジタル絵 アナログ絵 スケッチ クリスタ 絵師 創作 キャラデザ 塗り練習 ドット絵
✍️ 小説・読書 小説 読書 読了 本屋 文庫 新書 短編 長編 物語 執筆 エッセイ 詩 作品紹介 図書館 読書記録 積読 読書好き ラノベ ミステリー 書店
📷 写真 写真 カメラ 撮影 レンズ 一眼 ミラーレス フィルム ポートレート 風景写真 夜景 スナップ 現像 望遠 広角 写真好き ファインダー シャッター 写真展 モノクロ 星空撮影
🧵 手作り ハンドメイド 手芸 編み物 ミシン 裁縫 刺繍 レジン 羊毛フェルト 布小物 アクセサリー 工作 ものづくり 粘土 手編み かぎ針編み DIY 陶芸 制作中 革細工 手作り
🤖 模型・ホビー プラモデル フィギュア ガンプラ 模型 塗装 パーツ ジオラマ 改造 組み立て 完成品 造形 ミニ四駆 ラジコン ガチャガチャ ぬいぐるみ カプセルトイ ソフビ ミニチュア ドール 食玩
👗 ファッション コーデ ファッション 服 靴 スニーカー 古着 バッグ ジャケット ニット シャツ デニム パーカー ワンピース 帽子 着こなし ブーツ アウター スカート 私服 新作コーデ
💄 美容 コスメ メイク 美容 スキンケア ネイル ヘアカラー 髪型 美容室 リップ アイシャドウ 香水 シャンプー 化粧水 ファンデ 美容液 カラコン コスメ購入品 ヘアケア 日焼け止め マスカラ
🖥️ ガジェット スマホ パソコン タブレット イヤホン デスク環境 ガジェット 自作PC キーボード マウス モニター 充電器 ヘッドホン スマートウォッチ Android iPhone ノートPC バッテリー グラボ メモリ SSD
🛠️ 開発・AI コード プログラミング エンジニア 開発 アプリ開発 バグ 実装 デプロイ Python GitHub JavaScript クラウド データベース API 生成AI プロンプト 機械学習 ゲーム制作 3DCG 個人開発
😂 ネタ・大喜利 大喜利 ネタ おもしろい 爆笑 笑った じわる ツッコミ ボケ お笑い 漫才 コント 芸人 面白すぎる ミーム 草生える パロディ あるある ダジャレ 笑いすぎ 腹筋崩壊
⚾ 野球 野球 プロ野球 ホームラン 投手 打者 打線 先発 甲子園 球場 本塁打 打率 奪三振 完封 サヨナラ勝ち ドラフト ベースボール 高校野球 MLB 侍ジャパン 外野手
⚽ サッカー サッカー フットサル ゴール キックオフ Jリーグ スタジアム PK サポーター 得点 アシスト 移籍 ワールドカップ 日本代表 フォワード ディフェンス GK フリーキック 海外サッカー 前半 後半
🏀 球技・競技 バスケ バレー 卓球 テニス バドミントン ラグビー ハンドボール ゴルフ 陸上 水泳 柔道 体操 スケート バレーボール NBA ダンク サーブ リーグ戦 部活 選手権
🏃 運動・筋トレ 筋トレ ジム ランニング マラソン ウォーキング プロテイン スクワット ダンベル 腹筋 ベンチプレス トレーニング ヨガ ストレッチ ピラティス フィットネス 運動不足 ジョギング 朝ラン 有酸素 筋肉痛
🏕️ アウトドア キャンプ テント 焚き火 登山 ハイキング 山頂 山歩き アウトドア 釣り 釣果 ルアー 海釣り キャンプ場 ソロキャンプ バーベキュー 渓流 紅葉 トレッキング 山小屋 自然
✈️ 旅行 旅行 旅 温泉 観光 ホテル 旅館 空港 飛行機 絶景 観光地 一人旅 海外旅行 国内旅行 お土産 宿泊 旅先 旅好き 出発 リゾート 観光スポット
🚃 鉄道・交通 鉄道 電車 列車 新幹線 特急 快速 乗り換え 改札 乗車 地下鉄 終電 バス 車両 路線 駅前 駅弁 通勤電車 ローカル線 鉄道写真 運行情報
🏍️ 車・バイク 車 バイク ドライブ ツーリング 愛車 洗車 納車 走行 サーキット エンジン タイヤ マフラー ガソリン 高速道路 モータースポーツ 車好き ライダー ロードバイク 自転車 サイクリング
🌦️ 空と天気 天気 雨 晴れ 曇り 風 雪 雷 台風 虹 夕焼け 朝焼け 気温 天気予報 青空 雲 星空 月 夜空 日差し 空模様
🏙️ 街歩き 駅前 商店街 街歩き 公園 散歩 お出かけ 地元 近所 路地裏 神社 お寺 博物館 美術館 動物園 水族館 街並み 夜景 市内 近くの 公園散歩`.split("\n").map(row=>{const [icon,name,...words]=row.split(" ");return {icon,name,words}});
function publicRows(entries){
 const ids=new Map();
 for(const e of Array.isArray(entries)?entries:[]){
  if(!e||[e.possiblySensitive,e.protected,e.user?.protected].some(t=>[1,true,'1','true'].includes(t)))continue;
  const h=e.screenName??e.user?.screenName;
  if(typeof h!=='string'||!/^[a-z0-9_]{1,15}$/i.test(h)||ids.has(h.toLowerCase()))continue;
  const row={handle:h,postId:/^\d{8,21}$/.test(String(e.id))?String(e.id):''};
  if(row.postId&&!e.retweet&&!e.retweetedStatus&&!e.retweetId&&!e.isRetweet&&!e.sensitive&&!e.possibly_sensitive){
    const text=[e.body,e.text,e.fullText,e.bodyText].find(t=>typeof t==='string'&&t.trim());
    if(text)try{
      const author={screen_name:h};
      const t=collectTitles(author,[{id:row.postId,author,text:text.replace(/<[^>]+>/g,' ').replace(/&(?:#\d+|[a-z]+);/gi,' ')}]).get(row.postId);
      if(t)row.snippet=t.title
    }catch{}
  }
  ids.set(h.toLowerCase(),row)
 }
 return [...ids.values()]
}
const pageSize=40;
async function searchPage(q,start){
 try{
  const url=new URL('https://search.yahoo.co.jp/realtime/api/v1/pagination');
  url.search=new URLSearchParams({p:q,rkf:'3',results:String(pageSize),start:String(start)});
  const r=await fetch(url,{headers:{Accept:'application/json, text/plain, */*','User-Agent':'XGacha/2.0'},signal:AbortSignal.timeout(3600)});
  if(!r.ok)return null;
  // Keep 64-bit status IDs intact even if the upstream encodes them as JSON numbers.
  const body=(await r.text()).replace(/("(?:id|userId)"\s*:\s*)(\d{16,21})(?=\s*[,}])/g,'$1"$2"');
  const timeline=JSON.parse(body)?.timeline;
  if(timeline&&timeline.entry==null)return [];
  const entries=timeline?.entry;
  return Array.isArray(entries)?entries.slice(0,pageSize):null
 }catch{return null}
}
const shuffle=values=>{
 const a=Array.from(values);
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
};
const contexts='今日 昨日 明日 今夜 今週 今月 来週 最近 今回 今年 毎日 週末 初めて 久しぶり いつも 本当に 最高 すごい 大好き 好き 嬉しい 楽しい 欲しい おすすめ 気になる 楽しみ よかった ありがとう 見たい 行きたい 食べたい 買った やってみた 見た 感想 写真 新しい もっと とても めっちゃ ちょっと ずっと やっぱり ついに もう また 一緒に いいね みんな 自分 友達 最高だった すごく たくさん 気分 幸せ めちゃくちゃ 素敵 これ この'.split(' ');
function calendarTerms(mode,now){
 const jp=new Date(now+9*3600000),month=jp.getUTCMonth(),hour=jp.getUTCHours();
 if(mode===6)return (hour<5?'深夜 夜更かし 眠れない 夜勤 おやすみ 真夜中':hour<10?'おはよう 朝ごはん 朝活 通勤 いってきます 朝日':hour<14?'お昼 ランチ おなかすいた 昼休み 昼ご飯 午前中':hour<17?'午後 おやつ 休憩 夕方 昼寝 ティータイム':hour<21?'お疲れ様 退勤 ただいま 晩ご飯 夕食 帰り道':'こんばんは おやすみ 夜更かし 寝る 明日の準備 今日も').split(' ');
 if(mode===7){
   const d='日月火水木金土'[jp.getUTCDay()];
   return [d+'曜日',d+'曜',d+'曜の朝',d+'曜の夜',...['日','土'].includes(d)?['週末','休日']:['平日','仕事']]
 }
 if(mode===8)return ['冬 寒い 雪 暖房 こたつ 冬空','春 桜 花見 新生活 暖かい 花粉','夏 暑い 海 夏休み 猛暑 花火','秋 紅葉 秋晴れ 涼しい 落ち葉 秋空'][Math.floor(((month+1)%12)/3)].split(' ');
 if(mode===9)return ['正月 初詣 お年玉 成人式 箱根駅伝','節分 恵方巻 バレンタイン 豆まき 雪まつり','ひな祭り 卒業式 ホワイトデー 春休み お花見','入学式 入社式 新学期 新年度 桜祭り','ゴールデンウィーク 母の日 こどもの日 鯉のぼり 連休','父の日 衣替え 梅雨入り 紫陽花 夏至','七夕 海の日 夏祭り 花火大会 夏休み','お盆 帰省 盆踊り 夏コミ 夏休み','敬老の日 お月見 秋分の日 文化祭 シルバーウィーク','ハロウィン 運動会 学園祭 体育祭 秋祭り','七五三 文化の日 紅葉狩り ブラックフライデー 勤労感謝の日','クリスマス 冬コミ 年末 大晦日 忘年会'][month].split(' ');
 return []
}
const feedCache=new Map();
const topics=['','主要','スポーツ','エンタメ','IT','経済'];
function feedUrls(mode){
 if(mode===0)return ['https://trends.google.com/trending/rss?geo=JP'];
 const cat=['','top-picks','sports','entertainment','it','business'][mode];
 const suffix=mode===1?'':'/search?q='+encodeURIComponent(topics[mode]+' when:1d');
 return ['https://news.yahoo.co.jp/rss/topics/'+cat+'.xml','https://news.google.com/rss'+suffix+(suffix?'&':'?')+'hl=ja&gl=JP&ceid=JP:ja']
}
function extractKeywords(xml,mode,now){
 const words=new Set();
 for(const item of xml.slice(0,600000).matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)){
   const date=Date.parse(item[1].match(/<pubDate>(.*?)<\/pubDate>/i)?.[1]||'');
   if(!Number.isFinite(date)||date<now-48*3600000||date>now+3600000)continue;
   const title=(item[1].match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]||'').replace(/<!\[CDATA\[|\]\]>|&[#\w]+;/g,' ').normalize('NFKC').trim().split(' - ')[0];
   const terms=mode===0&&/^[\p{L}\p{N}ー々]{2,24}$/u.test(title)?[title]:title.match(/[\p{Script=Han}々]{2,10}|[\p{Script=Katakana}ー]{3,18}|[a-zA-Z][a-zA-Z0-9]{1,14}/gu)||[];
   for(const t of terms.slice(0,4))if(!/^(?:OR|AND|NOT|速報|写真|動画|発表|報道|解説|独自|特集|ニュース|Yahoo|トップ|記事|SANSPO)$/i.test(t))words.add(t);
   if(words.size>=48)break
 }
 return [...words]
}
async function liveWords(mode,now){
 if(mode>=6)return calendarTerms(mode,now);
 const cached=feedCache.get(mode);
 if(cached?.exp>now)return cached.words;
 for(const url of feedUrls(mode)){
   try{
     const r=await fetch(url,{signal:AbortSignal.timeout(2400),headers:{Accept:'application/rss+xml,application/xml,text/xml,*/*'}});
     if(!r.ok)continue;
     const words=extractKeywords(await r.text(),mode,now);
     if(words.length){feedCache.set(mode,{words,exp:now+300000});return words}
   }catch{}
 }
 feedCache.set(mode,{words:[],exp:now+30000});return []
}
// Four independent OR groups plus a topic-context search. Keep at least one
// broad group even when the current headline or the context is very niche.
function buildQueries(mode,live){
 const base=shuffle(channels[mode].words),fresh=shuffle(live);
 const queries=[];
 for(let i=0;i<4;i++){
   let group=base.slice(i*4,i*4+4);
   if(fresh.length&&i<3){
     const count=mode<6?3:2;
     group=[...new Set([...fresh.slice(i*count,i*count+count),...group])].slice(0,4);
     if(i===0&&fresh.length>=4)group=fresh.slice(0,4)
   }
   queries.push('('+group.join(' OR ')+')')
 }
 const topic=base[16],context=shuffle(contexts).find(w=>w!==topic);
 queries.push(topic+' '+context);
 return queries
}
function postBody(e){
 const text=t=>typeof t==='string'?t:Array.isArray(t)?t.map(text).join(''):t&&typeof t==='object'?text(t.text??t.value??t.content??t.body??t.word):'';
 return [e.body,e.text,e.fullText,e.bodyText,e.tweetText,e.displayText,e.description,e.content].map(text).filter(Boolean)
}
function hasKeyword(entry,needle){
 if(!entry||[entry.retweet,entry.retweetedStatus,entry.retweetId,entry.isRetweet,entry.sensitive,entry.possibly_sensitive].some(v=>v&&v!=='0'&&v!=='false'))return false;
 return postBody(entry).some(t=>{
  if(typeof t!=='string')return false;
  const plain=t.replace(/<\/?(?:a|span|em|strong|b|mark|wbr|br)\b[^>]*>/gi,'').replace(/&(amp|lt|gt|quot|#39);/g,(_,s)=>({amp:'&',lt:'<',gt:'>',quot:'"','#39':"'"}[s]));
  return foldKeyword(plain).includes(needle)
 })
}
function foldKeyword(s){return s.normalize('NFKC').toLowerCase().replace(/[\ufe0e\ufe0f]/g,'').replace(/\s+/g,' ')}
async function keywordWindow(word){
 const needle=foldKeyword(word);
 const pages=await Promise.all([1,41,81].map(start=>searchPage(word,start)));
 const entries=pages.filter(Boolean).flat().slice(0,100);
 const rows=publicRows(entries.filter(e=>hasKeyword(e,needle))).map(({handle,postId})=>({handle,postId}));
 const complete=pages.every(Boolean)||pages[0]&&pages[0].length<pageSize;
 return {mode:customMode,status:rows.length?'ok':complete?'empty':'unavailable',postCount:entries.length,rows,handles:rows.map(r=>r.handle.toLowerCase())}
}
async function searchWindow(mode=10){
 const live=await liveWords(mode,Date.now());
 const queries=buildQueries(mode,live);
 const pages=await Promise.all(queries.map(q=>searchPage(q,1)));
 const initial=pages.filter(Boolean).flat();
 let rows=publicRows(initial);
 if(rows.length<20&&pages.some(Boolean)){
   // Single terms also work when compound queries are too restrictive.
   const words=shuffle(channels[mode].words).sort((a,b)=>a.length-b.length);
   const terms=shuffle(words.slice(0,10)).slice(0,3);
   const extra=await Promise.all(terms.map(q=>searchPage(q,1)));
   pages.push(...extra);
   const byAuthor=new Map(rows.map(row=>[row.handle.toLowerCase(),row]));
   for(const row of publicRows(extra.filter(Boolean).flat())){
     const key=row.handle.toLowerCase();
     if(!byAuthor.has(key))byAuthor.set(key,row)
   }
   rows=[...byAuthor.values()].slice(0,200)
 }
 const available=pages.filter(Boolean),entries=available.flat().slice(0,200);
 const dynamic=mode<10&&live.length>0;
 console.log('modes',mode,live.length,pages.map(p=>p?.length??-1).join(','),rows.length,rows.filter(r=>r.snippet).length);
 return {status:rows.length?'ok':available.length?'empty':'unavailable',mode,dynamic,topic:dynamic?live[0]:null,pages:available.length,postCount:entries.length,rows,handles:rows.map(x=>x.handle.toLowerCase())}
}
// Only read public profiles. No user tokens, tracking, or social actions.
const okNum=x=>Number.isSafeInteger(x)&&x>=0;
// Keep a complete phrase from the author's own text, never a clipped prefix.
function phrase(text){
 const candidates=new Map();
 function add(raw,bonus){
   const t=raw.trim(),n=[...t].length;
   if(!n||n>12||!/[\p{L}\p{N}]/u.test(t)||/^(?:おはようございます|こんにちは|こんばんは|ありがとうございます|よろしくお願いします|詳細はこちら|拡散希望|速報|お知らせ|[wｗ笑]+)$/iu.test(t))return;
   const score=bonus+Math.min(n,8)+Math.min(5,(t.match(/[一-龯ァ-ヴ]/gu)||[]).length)
      +(/[!?！？]$/u.test(t)?3:0)-(/(?:を|の|が|は|と|に|で|けど|から|ので|って)$/u.test(t)?7:0);
   candidates.set(t,Math.max(score,candidates.get(t)??-Infinity));
 }
 if([...text].length<=12)return text;
 for(const m of text.matchAll(/[「『【“]([^」』】”]{1,12})[」』】”]/gu))add(m[1],30);
 for(const m of text.matchAll(/[#＃]([\p{L}\p{N}_]+)/gu))add(m[1],17);
 for(const part of text.split(/[。、，,：:;；…「」『』【】“”\n]|(?<=[!！?？])/u)){
   add(part,10);
   for(const word of part.split(/[\s・／/]+/u))add(word,4);
   for(const m of part.matchAll(/[一-龯々ァ-ヺーA-Za-z0-9０-９]{2,}/gu))add(m[0],0);
 }
 const top=[...candidates].sort((a,b)=>b[1]-a[1]).slice(0,4);const near=top.filter(x=>x[1]>=top[0][1]-3);return near[Math.floor(Math.random()*near.length)]?.[0];
}
// Keep only eligible snippets and IDs. Sample posts before deduplicating names.
function collectTitles(author,rows,own=new Map()){
 const h=author.screen_name.toLowerCase();
 for(const p of rows){
   const a=p?.author;
   if(typeof a?.screen_name!=='string'||a.screen_name.toLowerCase()!==h||a.protected||p.possibly_sensitive||p.sensitive||p.reposted_by||p.retweeted_status||p.reposted_status||p.is_retweet||/^RT\s+@/i.test(p.text||''))continue;
   if(author.id&&a.id&&String(author.id)!==String(a.id))continue;
   if(typeof p.id!=='string'||!/^\d{8,21}$/.test(p.id)||own.has(p.id))continue;
   if(typeof p.text!=='string'||typeof unsafeText==='function'&&unsafeText(p.text))continue;
   const clean=p.text.replace(/\r?\n/g," 。 ").replace(/https?:\/\/\S+|www\.\S+|@[A-Za-z0-9_]+/gi,' ').replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g,' ').replace(/\s+/gu,' ').trim();
   if(!/[\p{Letter}\p{Number}]/u.test(clean)||/\d[\d -]{8,}\d/.test(clean))continue;
   const title=phrase(clean);
   if(title&&title.length<=100){
     const date=Number(p.created_timestamp||0)*1000||Date.parse(p.created_at)||feedTime61(p.id)
     own.set(p.id,{title,id:p.id,...(date>1136073600000&&date<=Date.now()?{date}:{})})
   }
 }
 return own
}
const titleLimit=20;
function dealTitles(val,choices,spread=false){
 const unique=[],seen=new Set(),ids=new Set(),bins=[[],[],[],[],[],[],[],[]],weights=[20,15,15,15,15,10,10,10];
 for(const t of shuffle([...choices])){
  if(!t||ids.has(t.id)||seen.has(t.title))continue
  ids.add(t.id);seen.add(t.title)
  const at=t.date||feedTime61(t.id),age=(Date.now()-at)/86400000
  bins[at&&age>=0?[7,30,91,365,1095,1825,Infinity].findIndex(n=>age<=n):7].push(t)
 }
 // Draw once from each represented era before filling by the existing weights.
 if(spread)for(const group of [[0,1],[2,3],[4,5,6]]){
  const i=shuffle(group.filter(n=>bins[n].length))[0]
  if(i!=null)unique.push(bins[i].pop())
 }
 while(unique.length<20){
  const total=bins.reduce((s,x,i)=>s+(x.length?weights[i]:0),0)
  if(!total)break
  let r=Math.random()*total
  for(let i=0;i<8;i++)if(bins[i].length&&(r-=weights[i])<0){unique.push(bins[i].pop());break}
 }
 return {...val,...(spread?{received63:ids.size}:{}),titles:unique.slice(0,6),phrases:unique.slice(6)}
}
const cache=new Map();
let pauseUntil=0;
function readable(u,h){
  return !!u&&!u.protected&&typeof u.screen_name==='string'&&u.screen_name.toLowerCase()===h&&okNum(u.followers)&&okNum(u.following)&&((u.statuses??u.tweets)==null||okNum(u.statuses??u.tweets))&&typeof u.joined==='string'&&Number.isFinite(Date.parse(u.joined))&&Date.parse(u.joined)<=Date.now()
}
const unavailable={retryLater:true};
const restricted=x=>x.reason==='suspended'||x.reason==='protected'||x.user?.protected||x.tweet?.possibly_sensitive||x.tweet?.author?.protected;

function reader(h,postId){return async (tail,post=false,legacy=false,ms=6000)=>{
    try{
      const r=await fetch('https://api.fxtwitter.com/'+(post?'status/'+postId:(legacy?'':'2/profile/')+h+tail),{signal:AbortSignal.timeout(ms),headers:{Accept:'application/json','User-Agent':'XGacha/2.0'}});
      if(r.status===429){pauseUntil=Date.now()+Math.max(15,Number(r.headers.get('Retry-After'))||30)*1000;return {http:429}}
      if(!r.ok){if(r.status===404){const j=await r.json().catch(()=>null);if(['suspended','protected'].includes(j?.reason))return {reason:j.reason}}return {unavailable:true,http:r.status}}
      const body=(await r.json())||{};
      if(tail.startsWith('/statuses?')){
       const tweets=body.results??body.tweets??body.timeline?.tweets??body.data?.tweets??body.data
       if(Array.isArray(tweets))body.results=tweets.map(row=>{const t=row?.tweet||row;return {...t,id:String(t?.id_str??t?.id??''),author:t?.author||t?.user,text:t?.text||t?.full_text}})
      }
      return body
    }catch{return {http:0}}
  };
}
const timelinePath=cursor=>'/statuses?count='+titleLimit+'&with_replies=1'+(cursor?'&cursor='+encodeURIComponent(cursor):'');
const titleCache=new Map();
// Keyword draws cannot rely on the discovery post. Try the author's own feed
// first, then search by author only. Never return the original search hit.
async function keywordTitles(h,id,exclude){
 const key='deep|'+h+'|'+id,old=titleCache.get(key),author={screen_name:h,id};
 const usable=rows=>rows.filter(t=>t.id!==exclude);
 const choices=new Map();
 if(old?.exp>Date.now()){
  const list=usable(old.choices);
  if(new Set(list.map(t=>t.title)).size>=6)return dealTitles({},list,true)
 }
 const read=reader(h,''),seen=new Set();
 const enough=()=>new Set(usable([...choices.values()]).map(t=>t.title)).size>=6;
 let cursor='',count=100;const diag=[],started=Date.now();
 for(let page=0;page<10&&Date.now()-started<4500&&pauseUntil<=Date.now();page++){
  const path='/statuses?count='+count+'&with_replies=1'+(cursor?'&cursor='+encodeURIComponent(cursor):'');
  const feed=await read(path,false,false,2300);
  diag.push([feed.http??feed.code,feed.results?.length,Object.keys(feed).slice(0,6)]);
  if(restricted(feed))return {restricted:true,titles:[],phrases:[]};
  if([401,403].includes(feed.http??feed.code))break;
  if(!feed.results?.length){
   if(!page&&feed.http!==429){count=20;continue}
   break
  }
  collectTitles(author,feed.results.slice(0,count),choices);
  const next=feed.cursor?.bottom??feed.cursor;
  if(typeof next!=='string'||!next||seen.has(next)||next.length>4096)break;
  seen.add(next);cursor=next
 }
 if(!enough()&&pauseUntil<=Date.now()&&Date.now()-started<12000){
  const hits=await searchPage('from:'+h,1);
  const same=(hits||[]).filter(e=>String(e?.screenName??e?.user?.screenName).toLowerCase()===h);
  diag.push([hits?.length,same.length,publicRows(same).length,same.filter(e=>hasKeyword(e,'')).length,same.filter(e=>String(e.user?.id??e.userId)===id).length,Object.keys(same[0]||{}).slice(0,35)]);
  for(const e of hits||[]){
   if(!e||(e.screenName??e.user?.screenName)?.toLowerCase()!==h||!publicRows([e]).length)continue;
   const uid=e.user?.id??e.userId;
   if(id&&uid&&String(uid)!==id)continue;
   if(!hasKeyword(e,''))continue;
   const text=(postBody(e)[0]||'').replace(/<[^>]+>/g,' ').replace(/&(?:#\d+|[a-z]+);/gi,' ');
   collectTitles(author,[{id:String(e.id),author,text}],choices)
  }
 }
 const list=[...choices.values()];
 console.log('deepstats',JSON.stringify(diag),list.length);
 if(enough()){
  if(titleCache.size>=300)titleCache.delete(titleCache.keys().next().value);
  titleCache.set(key,{exp:Date.now()+60000,choices:list})
 }
 return dealTitles({},usable(list),true)
}
async function backgroundTitles(h,id){
 const key=h+'|'+id,old=titleCache.get(key);
 if(old?.exp>Date.now())return dealTitles({},old.choices,true);
 const author={screen_name:h,id},choices=new Map(),read=reader(h,'');
 let cursor='',pages=0,count=20,total=0,retries=0
 const seen=new Set(),start=Date.now()
 while(total<1000&&pages<12&&Date.now()-start<4200&&pauseUntil<=Date.now()){
   const feed=await read('/statuses?count='+Math.min(count,1000-total)+'&with_replies=1'+(cursor?'&cursor='+encodeURIComponent(cursor):''),false,false,2100)
   if(restricted(feed)||[401,403].includes(feed.http??feed.code))return {restricted:true,titles:[],phrases:[]}
   if(!feed.results?.length){if(!pages&&feed.http===0&&retries++===0)continue;if(count>20&&feed.http===400){count=20;continue}break}
   const rows=feed.results.slice(0,1000-total)
   collectTitles(author,rows,choices);total+=rows.length;pages++
   const next=feed.cursor?.bottom??feed.cursor
   if(!next||typeof next!=='string'||seen.has(next)||next.length>4096)break
   if(total>=100&&choices.size>=12&&Date.now()-start>1300)break
   seen.add(next);cursor=next;count=100
 }
 // A profile lookup often contains just the discovery post. Use independent
 // public author results if the timeline is missing or too short.
 if(new Set([...choices.values()].map(t=>t.title)).size<6){
   const hits=await searchPage('from:'+h,1)
   for(const e of hits||[]){
    const handle=e?.screenName??e?.user?.screenName
    if(typeof handle!=='string'||handle.toLowerCase()!==h.toLowerCase()||!publicRows([e]).length||!hasKeyword(e,''))continue
    const uid=e.user?.id??e.userId
    if(id&&uid&&String(uid)!==String(id))continue
    const text=(postBody(e)[0]||'').replace(/<[^>]+>/g,' ').replace(/&(?:#\d+|[a-z]+);/gi,' ')
    collectTitles(author,[{id:String(e.id),author,text}],choices)
   }
 }
 const list=[...choices.values()],result=dealTitles({},list,true);
 if(result.titles.length===6){
   if(titleCache.size>=300)titleCache.delete(titleCache.keys().next().value);
   titleCache.set(key,{exp:Date.now()+60000,choices:list})
 }
 console.log('title recovery',pages,result.titles.length);
 return result
}
async function lookup(h,postId,budget=0){
  const past=cache.get(h);
  if(past?.exp>Date.now())return dealTitles(past.val,past.choices);

  if(pauseUntil>Date.now())return unavailable;
  const hasPost=/^\d{8,21}$/.test(postId);
  const baseRead=reader(h,postId),expires=Date.now()+budget;
  const read=(tail,post,legacy,ms=6000)=>budget&&Date.now()>=expires?Promise.resolve({http:0}):baseRead(tail,post,legacy,budget?Math.min(ms,Math.max(1,expires-Date.now())):ms);
  const post=hasPost?await read('',true,false,5000):{};
  if(restricted(post))return {off:true};
  if([401,403,429].includes(post.http))return unavailable;
  let u=post.tweet?.author,s,feed;
  if(readable(u,h)){
    s={results:[post.tweet]}
  }else{
    if(pauseUntil>Date.now())return unavailable;
    // A slow status endpoint should not leave just 2.5s for a timeline.
    // Let both recovery routes run together only after a transport failure.
    const delayed=post.http===0||post.http>=500;
    const rescue=delayed?read(timelinePath(''),false,false,7000):null;
    let profile=await read('');
    if(pauseUntil>Date.now())return unavailable;
    if(!rescue&&(!hasPost||profile.http===404) && !restricted(profile) && !readable(profile.user,h)
        && ![401,403,429].includes(profile.http??profile.code)
        && !profile.user){
      const fallback=await read('',false,true,4000);
      if(fallback.user||restricted(fallback)||fallback.http!==404)profile=fallback;
    }
    if(restricted(profile))return {off:true};
    u=profile.user;
    if(post.tweet?.author?.id&&u?.id&&String(post.tweet.author.id)!==String(u.id))return null;
    if(!readable(u,h)){
      const transient=profile.http===0||[401,403,429].includes(profile.http)||profile.http>=500;
      if(pauseUntil>Date.now()||[401,403,429].includes(profile.http??profile.code))return unavailable;
      if((rescue&&!profile.user)||profile.http===0||profile.http>=500||(!profile.user&&profile.http===404)){
        feed=await (rescue||read(timelinePath(''),false,false,7000));
        if(restricted(feed))return {off:true};
        const authors=Array.isArray(feed.results)?feed.results.map(t=>t?.author):[];
        if(authors.some(a=>a?.protected&&a.screen_name?.toLowerCase()===h))return {off:true};
        u=authors.find(a=>readable(a,h)&&(!post.tweet?.author?.id||!a.id||String(a.id)===String(post.tweet.author.id)));
      }
      if(!u||!readable(u,h)){
      console.log('lookup miss',post.http??post.code??'-',profile.http??profile.code??'-',feed?.http??feed?.code??'-',!!post.tweet?.author,!!u);
      return transient?unavailable:null
      }
    }

  }
  console.log('profile resolved',feed?'timeline':s?'post':'profile',post.http??post.code??'-');
  feed??={};
  const rows=Array.isArray(feed.results)?feed.results:[];
  s??={results:rows.slice(0,20)};
  const choices=new Map();
  try{collectTitles(u,[...rows,post.tweet],choices)}catch{}
  if(feed.results&&new Set([...choices.values()].map(t=>t.title)).size>=6){
    if(titleCache.size>=300)titleCache.delete(titleCache.keys().next().value);
    titleCache.set(h+'|'+String(u.id||''),{exp:Date.now()+60000,choices:[...choices.values()]})
  }
  let count=0,views=0,n=0;
  for(let a of (Array.isArray(s.results)?s.results:[]).slice(0,20)){
    if(typeof a?.author?.screen_name!=='string'||a.author.screen_name.toLowerCase()!==h||a.reposted_by||!okNum(a.views)||!a.views||![a.likes,a.reposts,a.replies].every(okNum))continue;
    count+=a.likes+a.reposts+a.replies;views+=a.views;n++;
  }
  const val=graphCard(u,rows,n,views?+(100*count/views).toFixed(3):null);
  if(cache.size>=400)cache.delete(cache.keys().next().value);
  cache.set(h,{val,choices:[...choices.values()],exp:Date.now()+60000});
  return dealTitles(val,choices.values());
}
function graphCard(u,rows=[],n=0,er=null){
  const h=u.screen_name.toLowerCase();
  return {pendingTitles:true,titles:[],phrases:[],xid:String(u.id||""),handle:u.screen_name,name:String(u.name||h).slice(0,70),f:u.followers,b:u.following,posts:u.statuses??u.tweets??null,
     m:okNum(u.media_count)?u.media_count:null,joined:new Date(u.joined).toISOString().slice(0,10),
     replyRate:rows.length?rows.filter(t=>t.replying_to||t.replying_to_status||t.in_reply_to_status_id).length/rows.length:null,n,er,live:true,
     avatar:photoPath(u)?'https://pbs.twimg.com'+photoPath(u):''
  };
}
// Only store completed, public avatar paths. Never reuse a Worker fetch promise.
const facePaths=new Map();
const facePattern=/^\/(?:profile_images\/\d+|sticky\/default_profile_images)\/[\w-]+(?:\.[\w-]+)*\.(?:jpe?g|png|webp|gif)$/i;
function photoPath(u){
 for(const src of [u?.avatar_url,u?.profile_image_url_https,u?.profile_image_url,u?.avatar?.image_url]){
  if(typeof src!=='string'||!src.startsWith('https://pbs.twimg.com/'))continue;
  const path=src.slice('https://pbs.twimg.com'.length).split('?')[0];
  if(facePattern.test(path))return path.replace(/_normal\./,'_bigger.')
 }
 return ''
}
async function currentPhoto(h){
 const hit=facePaths.get(h);
 if(hit?.until>Date.now())return hit.path;
 const known=cache.get(h);
 if(known?.exp>Date.now()&&known.val?.avatar)return photoPath({avatar_url:known.val.avatar});
 if(pauseUntil>Date.now())return '';
 const path=await resolvePhoto(h);
 if(facePaths.size>=512)facePaths.delete(facePaths.keys().next().value);
 facePaths.set(h,{path,until:Date.now()+(path?120000:10000)});
 if(!path)console.log('face: public profile unavailable');
 return path
}
async function resolvePhoto(h){
 const read=reader(h,'');
 for(const legacy of [false,true]){
  const r=await read('',false,legacy,3000),u=r.user;

  if(restricted(r)||u?.is_protected||u?.suspended){
   console.log('face: excluded',u?.protected||u?.is_protected||r.reason==='protected'?'protected':'unavailable');
   return ''
  }
  if([401,403,429].includes(r.http??r.code))return '';
  if(!u)continue;
  if(u.screen_name?.toLowerCase()!==h){
   console.log('face: account mismatch');
   continue
  }
  const path=photoPath(u);
  if(path)return path
 }
 // Match the author, never the author of a quoted or reposted message.
 const feed=await read(timelinePath(''),false,false,4000);
 if(restricted(feed)||[401,403,429].includes(feed.http??feed.code))return '';
 for(const t of Array.isArray(feed.results)?feed.results:[]){
  const u=t?.author;
  if(u?.screen_name?.toLowerCase()!==h)continue;
  if(u.protected||u.is_protected||u.suspended)return '';
  if(!t.possibly_sensitive&&photoPath(u))return photoPath(u)
 }
 const hits=await searchPage('ID:'+h,1);
 let post;
 for(const e of hits||[]){
  if(e?.retweet||e?.retweetedStatus||e?.isRetweet||e?.retweetId||e?.sensitive||e?.possibly_sensitive)continue;
  const row=publicRows([e])[0];
  if(row?.handle.toLowerCase()!==h)continue;
  for(const src of [e.profileImage,e.profileImageUrl,e.user?.profileImageUrl,e.profileImageUrlHttps,e.iconUrl]){
   const p=photoPath({avatar_url:src});
   if(p)return p
  }
  post ||= row.postId
 }
 if(post){
  const r=await reader(h,post)('',true,false,3500),u=r.tweet?.author;
  if(!restricted(r)&&!u?.is_protected&&!u?.suspended&&String(r.tweet?.id)===post&&u?.screen_name?.toLowerCase()===h)return photoPath(u)
 }
 return ''
}
async function serveFace(url,env){
 const h=(url.searchParams.get('id')||'').toLowerCase(),p=url.searchParams.get('p')||'';
 const miss=()=>new Response(null,{status:404,headers:{'Cache-Control':'no-store'}});
 if((h&&!xHandle(h))||(p&&!facePattern.test(p))||(!p&&!h))return new Response(null,{status:400});
 if(h&&env?.DB&&await env.DB.prepare('SELECT 1 FROM xhide WHERE handle=?').bind(h).first())return miss();
 const tried=new Set();
 for(let i=0;i<2;i++){
  const path=i===0&&p?p:h?await currentPhoto(h):'';
  if(!facePattern.test(path)||tried.has(path))break;
  for(const file of new Set([path,path.replace(/_bigger\./,'_normal.')])){
   tried.add(file);
   try{
    const pic=await fetch('https://pbs.twimg.com'+file,{redirect:'manual',signal:AbortSignal.timeout(3500)});
    const mime=pic.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase();
    if(pic.ok&&/^image\/(jpeg|png|webp|gif)$/.test(mime)){
     return new Response(pic.body,{headers:{'Content-Type':mime,'Cache-Control':'private,max-age=300','X-Content-Type-Options':'nosniff'}})
    }
    console.log('face: image status',pic.status,mime);
    await pic.body?.cancel();
    if(pic.status===429)return miss()
   }catch(e){
     console.log('face: image transport error',e.name,String(e.message).slice(0,80));
     return Response.redirect('https://pbs.twimg.com'+file,302)
    }
  }
  if(!p)break
 }
 return miss()
}
export default {async fetch(req,env,ctx){
 const url=new URL(req.url);
 if(url.pathname==='/robots.txt')return new Response('User-agent: *\nDisallow: /\n');
 if(url.pathname==='/favicon.ico')return new Response(null,{status:204});
 if(env?.DB&&req.method==='POST'&&typeof save41==='function')try{await save41(env.DB)}catch(e){console.error('snapshot',e.message);return reply({error:'データ保護中です。しばらくお待ちください。'},503)}
 if(url.pathname==='/api/x')try{return reply(await xService(req,env,ctx))}catch(e){if(!e.status)console.warn('x-service',e.name,String(e.message).slice(0,100));return reply({error:e.status?e.message:'通信に失敗しました。同じ操作を再開できます。'},e.status||503)}
 if(url.pathname==='/api/face')return serveFace(url,env).catch(()=>new Response(null,{status:503}));
 if(env?.DB&&['/api/titles','/api/user','/api/boss-posts'].includes(url.pathname)&&await env.DB.prepare('SELECT 1 FROM xhide WHERE handle=?').bind((url.searchParams.get('id')||'').toLowerCase()).first())return reply({off:true,end:true});
 // Continue serving clients that still have the original rollout page open.
 if(url.pathname==='/api/story'&&req.method==='GET')return reply({count:2000,cast:JSON.parse(PAGE.split('const storyCast=')[1].split(';\nconst pool=')[0])});
 if(url.pathname==='/api/tower')return summitAPI(req,env.DB).catch(()=>reply(null,503));
 if(url.pathname==='/api/arena')return reply({error:'再読み込みしてXアリーナを開いてね。'},410);
 if(url.pathname==='/api/boss-posts'&&req.method==='GET')return bossPosts(url);
 if(req.method!=='GET')return new Response('',{status:405});
 if(url.pathname==='/api/recent'){
   if(url.searchParams.has('keyword')){
     const info=keywordInfo(url.searchParams.get('keyword'));
     if(!info.valid)return Response.json({error:'キーワードは1〜5文字で入力してね'},{status:400});
     return Response.json(await keywordWindow(info.word),{headers:{'Cache-Control':'no-store'}})
   }
   const mode=Number(url.searchParams.get('mode')??10);
   if(!Number.isInteger(mode)||mode<0||mode>=channels.length)return Response.json(null,{status:400});
   return Response.json(await searchWindow(mode),{headers:{'Cache-Control':'no-store'}})
 }
 if(url.pathname==='/api/titles'){
   const h=(url.searchParams.get('id')||'').toLowerCase(),id=url.searchParams.get('xid')||'';
   if(!/^[a-z0-9_]{1,15}$/.test(h)||!/^\d{0,24}$/.test(id))return Response.json(null,{status:400});
   const exclude=url.searchParams.get('exclude')||'';
   if(exclude&&!/^\d{8,21}$/.test(exclude))return Response.json(null,{status:400});
   const result=url.searchParams.get('deep')==='1'?await keywordTitles(h,id,exclude):await backgroundTitles(h,id);
   return Response.json(result,{headers:{'Cache-Control':'no-store'}})
 }
 if(url.pathname==='/api/user'){
   const h=(url.searchParams.get('id')||'').toLowerCase();
   if(!/^[a-z0-9_]{1,15}$/.test(h))return Response.json(null,{status:400});
   const value=await lookup(h,url.searchParams.get('post')||'').catch(()=>unavailable);
   if(value?.retryLater&&pauseUntil>Date.now()){
     const seconds=Math.ceil((pauseUntil-Date.now())/1000);
     return Response.json(value,{status:429,headers:{'Retry-After':String(seconds),'Cache-Control':'no-store'}})
   }
   return Response.json(value,{status:value?.retryLater?503:200,headers:{'Cache-Control':'no-store'}});
 }
 if(url.pathname==='/machine.webp')return new Response(Uint8Array.from(atob(ART),c=>c.charCodeAt(0)),{headers:{'Content-Type':'image/webp','Cache-Control':'private,max-age=86400'}});
 if(url.pathname==='/license')return new Response(LICENSE, {headers:{'content-type':'text/plain;charset=utf-8'}});
 if(url.pathname!=='/')return new Response('',{status:404});
 return new Response(PAGE,{headers:{'Content-Type':'text/html;charset=utf-8','Referrer-Policy':'no-referrer','Cache-Control':'private,no-store','X-Robots-Tag':'noindex,nofollow','X-Content-Type-Options':'nosniff'}});
}}

async function drawTowerOpponents(seen=[]){
 const blocked=new Set(seen),handles=new Set(),users=new Map();
 const words=shuffle([...new Set([...contexts,...channels.flatMap(c=>c.words)])]);
 for(let pass=0;pass<2;pass++){
  const terms=[...words.splice(0,3),shuffle(contexts)[0]];
  const pages=await Promise.all(terms.map(q=>searchPage(q,1)));
  for(const e of pages.filter(Boolean).flat()){
   if(!e||[e.protected,e.user?.protected,e.sensitive,e.possiblySensitive,e.possibly_sensitive,e.isRetweet,e.retweetId,e.retweetedStatus,e.retweet].some(t=>t&&t!=='0'&&t!=='false'))continue;
   const handle=e.screenName??e.user?.screenName,id=String(e.user?.id??e.userId??'');
   if(typeof handle!=='string'||!/^\w{1,15}$/.test(handle)||!/^\d{1,21}$/.test(id)||!/^\d{8,21}$/.test(String(e.id)))continue;
   const key=handle.toLowerCase();
   if(users.has(id)||handles.has(key)||blocked.has(key)||blocked.has('#'+id))continue;
   const reacts=[e.favoriteCount??e.likeCount,e.retweetCount,e.replyCount].reduce((s,v)=>s+(Number.isSafeInteger(+v)&&v>0?+v:0),0);
   const avatar=[e.profileImage,e.profileImageUrl,e.user?.profileImageUrl].find(s=>/^https:\/\/pbs\.twimg\.com\/profile_images\/\d+\/[\w.-]+$/.test(s))||'';
   const name=String(e.userName||e.user?.name||'@'+handle).replace(/<[^>]*>/g,'').slice(0,50);
   users.set(id,{handle,name,avatar,reacts,accountSeed:Number(id.slice(-9)),partial:true,towerEnemy:true});
   handles.add(key)
  }
  if(users.size>=4)break
 }
 if(users.size<4)return null;
 const chosen=shuffle(users.entries()).slice(0,4);
 return {foes:chosen.map(x=>x[1]),recent:seen.concat(chosen.flatMap(([id,v])=>['#'+id,v.handle.toLowerCase()])).slice(-200)}
}
