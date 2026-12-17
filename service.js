// Worker. Pools are short lived and bounded. Never cache login or member lists.
const xPool=new Map();
const xID=()=>crypto.randomUUID().replaceAll('-',''),xKey=s=>/^[a-f0-9]{32}$/.test(s);
const waitMs=n=>new Promise(r=>setTimeout(r,n))
// Worker promises belong to one request. Only completed values can cross requests.
function requestJobs(){
 const inflight=new Map();
 function once(key,task){
 if(inflight.has(key))return inflight.get(key);
 const p=task().finally(()=>inflight.delete(key));inflight.set(key,p);return p
 }
 return {once,inflight}
}
function requireX(ok,msg='入力を確認してね',status=400){if(!ok)throw Object.assign(new Error(msg),{status})}
const checkProfile=async h=>{const u=(await reader(h,'')('')).user;return readable(u,h)?u:null}
const curated=[
 '', 'aiko_dochibi hikakin pamyurin matsu_bouzu ado1024imokenp ariyoshihiroiki masakisuda yonezu_kenshi utadahikaru kkeiko_official gackt tsuda_ken suzu_mg kaji__official uno_uno_0716 toshlofficial yoshikiofficial miyavi_official hayami_official yukitsunoda07 yui__ohashi yuzuruofficial_ hydeofficial_ takeshi_tsuruno leo_osaki 14soccer14tsuka 0414neymarlove mongoalhaseyu scandal_band nekoyanagi_line hayashi_akihir0 takuro815 sho___tta jessybondgirl kangoku_tantou kyusakamoto9 leijimatsumoto shoito0724 mika_sugimotooo nao_kodaira iamyuuki4424 ladygaga funaki_fit h_kanna_0203 kobari_77 tsuyoshi30 yoria04 kitoakari_1016 puffy misato_n428 a9_official kentarohohi gottsu6 tsukahara6 namashitsujijp yukiyaarashiro lovbus fukumura_mizuki kaito_yam hatoyamayukio rikiharakawa shunki_5 jtl_president izuryu1106 yui0630susaki shomacchi gliskm taiyoreysol2 tomi_shimomura paya238 mc_thanksgiving iwashi_azu1014 animo33 enma_dororon gontaro2520 yusukeshimada10 nasukawa24 kaz_yamauchi 13_hiroshi massahirof kohei198913 akb48_staff syunta0010 niekawaayumi yabejiro26 kaito219reysol8 tatsu1022soccer 110kazu28 komoge11 chantakexxx doan_ritsu nakayuji kojivvn8 imotodesse higashinokeigo_ matsuura_aya gotomaki923 takumina0116 remi_hirano keita03131117 chuntadanari britneyspears konotarogomame kikurin1004 miyanomamoru_pr 112syu kurobeteruaki09 kotarara1226 okamoto_taro_bt kobayu1023 astro_satoshi matayoshi0 daikichi22abe yuukimutou jockyyyy hina_0_8_2 ty36185 ayataka419 teruki826 harulife26 arinacchi tomiyama1226 tanakarie sanpehi sugitayuichi88 chiakiki_ito morningmusumemg shunta526 sho27sho borisheavyrocks nakashima_mika_ hiroki337 yasunorimitsuda yukiboo13 haragen24 i_shintaro kanda0914 tomoyawakahara akimotooo726 chiakikuriyama_ enashibs ta_ku0618 sayaka23isoyama uematsunobuo lucky_summer_ michinara3 suguruno1 fumybeppu jokanazawa aaa_staff tsutsuiyasutaka 14which earthquake_jp hojo_official satoshiishii mikitty_staff naokiwako nakata_cro d1sk61316 shunpei011710 n_o_m_u_r_a kouki__17 kawasenaomi dr_nakamats akie_official keeeeeiya kinggnu_jp maaya_ids goke_yuta shinji_mikami a__ryotaro mk22ymn taylorswift13 tetsuo14 kojishu27 fever_19 akane_gucchi66 igawa_yusuke sushitrash aoringohuzin fansite_staff yoshi2266 katsumi_yusa mebinuma junkotakeuchi45 hanryustar kazurobo29 mitttsumaru hamster10lefty tyjtkk 1104tetsu tsurumaki_kento yamachanoha ryo_nagai_12 akiton0501 shuntarot ninagawamika daisakuikeda_of miyaaa0825pink kuni32kun sakonyamamoto ku_ni_t t22ksoccer mitsukisaito ryohirakawa shuuty_ss yea0516 rey10tatsuya ko__matsubara onoskcr inosenaoki hriennatroi satosatomi58 tky_0206 kakitayuki37 emiryun rikkyo_rampo yoshitaka_kitao n28ami k22u yutomisao akira5423 yuuuma1555 shuto_machino to_tetsuya kiyo_saiore nicole_m09 soneck5jsp a_toyosaki_yoda yotake_19 infinity_rjp romiansaran k15189312431y suadd shinsuken juntamano1 meinagano_staff ckay26 d_matsuoka_41 kiyo9487 karaage_mayu mcz517_official m_daizen_1020 takahiro_6666 yu_suzuki_jp nagataka1014 1911ta niziu__official voice_nohara nahokawasumi_9 keita_ed _kazushi_10 aifukuhara1101 radwimps gatchman666 sharkaya koyayuruki25 hashiokadaiki fuki_0710 ananan6161 okuinho wataru0209 takekazunoko0 super_tomochika shoko55mmts shota_aoki10 keinishikori sora_haruyasumi 013021 jun_0411 tanukitikun50 sgss18 match_no3 suzukinorio0214 masunald yammaada10 darumasaki zakiyamagoryo9 onoderashiho exile_staff debuo0528 takuyawada22 soma270225 33kiji amisukeshigom kamui_kobayashi reihiguchi0128 goyahiro1313 kurumaya0405 moeka1207 kappa923 nkymyt aki_hoshide direngrey_jp shinjinakano24 aokimisako naoko_mori fion0806 akito12161 uenozoogardens hozumieri s_horizon_info s_star508 katyperry achato_5574 t_ttaattuu nakasonehirofu3 toshiki0645 nm_nanaparty mariko_dayo kei_yamaguchi_ 84ta_yu ashitaka_eva angerme_amerika harryken311 tmmh0130 shigeruishiba yousuck2020 tomo19900629 dohuzu y_erina17 yamadanobuhisa6 aki418challenge thashiratani rikkun05 airimania ayu_19980408 tanamina09 miya040115 keita13suzuki keikomatsui hideonakata s_bellmare8 abebra takuookubo21 naaaana777 hiro_hiraoka ryo6yama hentaimimura r100206 trch19 namidai0402 shibasaki26 mai_k_staff sogoooood_34 yokotaro wataseyuu_ th1_official maroyonebayashi babymetal_japan atsuto_mobile akiootsuka 29ryosuke hiroki___ito chaji30 tanakahideo006 anzaikazuki 910consa ta1121kuya tokurasaurus tokuiyoshimi to_toshimitsu m_pokorin mnymh22 yayuyo8 onodofficial kamiyu0424 htjfki7 shota_koide dohayato komandofochiken gambakosei s18kenji yohei_toyoda_ asano_inio koken0403 e11chi30 tmr15 yusuke_tasaka daigonishi22 tomo17hiro hayashi09615064 matsuyoshi1423 goto_michi727 not_hachi skyh47 aichan_nel i_amtachiharuka yaaaman34 onishi_takuya kaoru_mitoma honjotasuku yuking1125 takuya_kida0823 ppp0609 rukithegazette narumisoccer73 hosodamamoru ryo_miyaichi_ genshoji03 onima_7 1125yama keichinen 10132525yuta 1022nishimura megumi_ogata takumahidaka jypetwice js_eb_hn k_hinataaa forzayasu m_kumagai akihiroun noriaki_mrak crossfaithjapan funa_8 tatsu23440 sanga10shimpei 39saku_chan edanoyukio0531 takashipom kunori mggyy aquatimezstaff kensato16 gn2kr tiramisu11 okada_katsuya 0805mai mihotakagi_ss moriax291 shinkoyamada ozawa_jimusho azukidaaa 2ncho syogoshiozawa anemoneeze sugawitter tomarin0326 kalafina_staff shibakoya_yu keisuke_0728 k46293219 akitokawamoto flow_official tatsuya_choco mesfuerzo tashiro_yuzo kingjames takuzou22 fifi_egypt k_oyama0507 unasuke92 yutohorigome asuna0423 hiro6_m ugadybarikata3 yoshinari50 tanabe1969 tanigaki_s yyyoshiaaaki18 risa1020rr h_harasawa taku_takeuchi un4v5s8bgsvk9xp j_koizumi_japan xjapanofficial rn4koto miuraharuma_jp yamasekoji0922 chari_12_21 amano_akira_ taka4848mina kitaronetwork maronaaron0225 bakens77 sakurauchi_5 nobori_2 chicaumino kmiyoshi26 kobayashiyuzo13 y_sadamoto tadaoandoarcht takayanagiissei to_zawakun kyamikun tubuyakisayumin 2jiro2 dai19900115 kojimorisaki77 zumiogawa uverworld_dr2 marukarichan11 taromatsumura ayumub tomori_kusunoki sh0g0715 kengokitazume koheikawata1 maybe10_ wasako1131 mori_spsk mero1129 m1k1_ando aniki_z asahimasuyama hiro_mizushima konmari_co hanazawa_staff mr0831 hiro11orih daigo19780408 hiranokohta yoichiomar ssggwwrrr daiya61 8316happy kano9x nshinno taro_aso_ galneryusoffic2 hikaru_naomoto amigyon kawamata_kengo amo_re_02 kyatapi_5 hmikitani yamaguchilouis yamada8229 kitaxeri s_s1225 1117196911 galaxyponta c_shindo amano719 12094991 princessnana73 yoko10_official taka8rie sakiko_1_ikeda 14_kenta_kano versailles_p_q kairi_official seiji_juju yohei04fukumoto nino_honmono koji97130 nozomi_o11 nanao1028 horieyui_staff 33roasso yukari_tamura yukinakamura64 atsuki7soccer shusaku_1 shunsuke_ando21 no20ri haritomo0627 mrt_510 assano124 horikoshiko un1982 llllllllaalllll akirayamaoka kenji_arai nagasawamg shutoyamamoto16 cristiano kurihara_yuzo asataku29 taira13 mizuuchitakeshi junyaosaki2525 komatsubara_m jun_aoyama1988 kisho_yano_ rinkoxoxox ntakaharu rui_8mura sakura_ando yoshimuto18 hirotaka_mita boakwon suzukizion mr33mufy naotokan mwv7lxoao9enw97 hachialonso haru19881128 hiroki15mn moriya_kentaro rihanna atushiizaatu110 daiya_seto risako_1121 akimi20bara gekidanhitori takayuki_32 naomiosaka makotoyukimura atsuko_100 gehuw7ol9krwjhq rokutan_yuji go5jpn hidekikamiya_x bts_twt takiinoue hinata_1509 nakadai84 gou_____33 dento_to_souzo c9bmrbyfcpfaq5e okuno_gamba hiro_mashima aimer_and_staff mackenyu1116 tsujitail ore825 channelssaya ichise0804 makihorikita6 jlfcikeda h_ototake morihirotokyo tamedahirotaka tarodaniel93 zonotelli avatar1121 jinnai_tomonori annatsuchiya_ hanadayo0903 iru1408 nishio5016 midiplex cazi21_mr12 umebachi68 kohki_k8 jinz8710 yuji_ide koyakoya0416 ternp atoyuto_7 u_and_you 123_tomn nabeyan_23 ban11_mr12 super_32x moriwaki46ryota seikekiko yansoccer0420 yoshida_kyodai kenichi_kaga50 nunobetakanori muccofficial daishi73 saku6saku6 morimototaka9 spdfmg ecoyuri ryota_nagaki kitanotakashi45 dai_dream_0118 shion303030 billgates hakuhosho69 itoujky tsuchiyatao_fc 10cmd29 daichihayashi16 matsu_dice ryohei_h11 masakazukatsura takuya_suzumura mizunumakota graybil0810 teruki07301998 shuhei47 yoasobi_staff hayaosfbc shun_nagasawa cseiya10 hifumi110 rei_hirakawa nozomi_ssk0208 haginokosuke eijir0711 hatsuseryo tsunkuboy kosukenakamachi jimmyfallon shinobu63no_1 kojimurofushi iijikantai lenafujii ganbareina11 morigekun3 kikudai0412 wweasuka daichi55 so_so_2 c517partidaf 2026honoka aaaaai0110 kenakamatsu ystk_yrk doasinfinity929 astro_kimiya minobenaohiko nakata_dot_net torikoooooo f_junjun_music kazuyo_k ryoko_staff dfrf44a4 ikuta_erina0707 fujio_shota blueandredking shionhonma kk260796 yui_yoko1208 hassi37 hide_tani07 shinji_sid hashimoto_seiko wyasuto0611 dokoji12 rinasatoh kitamakochance tagawa_1999 toshiyafujita28 soccer_go mizuki_4_hamada elt_staff ayana_take k0ta14 mieko_kawakami yukachiofficial kyonpei11zwe oshii_mamoru takuya____ official_joeh asuchelerno dekamori20 barackobama mhayashibara_pr izzu9 ryoheimichi urasawa_naoki sono0203 kokiarita sio125 shin__444 tatsuma0609 ryotakj m_jun_staff sasakitoshinao kishida230 10matsu10matsu d_sugimoto21 kskgroup2017 shimo_reysol5 riki_matsuda10 14genki kshinzoreds30 shokichi_927 uesaka_official astro_wakata taisuke19890719 hashimoto_lo ataruesaka hiromispark gen_senden koikeryuta0829 haruya1226 astro_naoko kesuidawagayami masatouchishiba shogo_5269 worldjapan inoha19 namatahara yanshi2139 cyryy11 nakabayashi34 chibakazuhiko ttm0019 ryoya_ogawa ban_h18 fumiko_orikasa i7b_mami y_kota10 muratomo9 kitajimakosuke gakushibasaki_ ellendegeneres bros_1991 katokohei1 nomura60kg ytamura1207 hiranokai4521 junjiitofficial 110ryutaro daitojimari y_banana pla_staff koikejunki7 readingradio 2024noda staff_aoi isaoyama mai__nakahara akito42637507 atomini98 yuikanno sindyeye gaaasuuu09 magroooooon ayumucrz jamproject_0717 qrukq4c0b83fta1 teamuehara tada_daisuke matsu112125 h1r0_0705 satojima_x fujifuji0001 perfumeofficial shin_nago k_kameofficial moteging maimiyajima_ goshiokubo sawano_nzk okazakihanawo sancon28yoncon arashota34 bkame26 moeno8 kaina_yoshio doiyoshiharu okazakiofficial gjamdjpi nozawatakuya008 kazuma0810 saya_sao11 nakata_ichizo kozu_kazu nishikawaj221 shigeo0128 bee18_official kaishu_372725 mizuki19970508 shunito24 obata_ten vegalta_hirase ruriko_kojima ohashi_masahiro rihito_yamamoto aguri1960 mitsuru0106 hidetoshi_wakui shuichimase ryota_doi orangerangenow mayayoshida3 yokoono sotaro0318 kin__921 futagawa0010 justinbieber kengo19801031 nobchidori sakai_go1123 tite_official sugenotakanori matsureicheru achu501k 30xtk hamryu hikasayokosp yoshinoo3 koki_saito_1143 ake64 lespros_nounen mslpn5xiejmc2ho shimmoooo kasumistaff asako1970 icf83 199009081182 blackpink shootkohno gomesssuuu orukantakayama pokkii238 to_yumemarucas uetoayajapan masatokudo9 kengo_ishii11 hjofuku keijisuzuki594 takaichi_sanae yusukeminagawa eri_tosaka0830 sota10vent di19892 hiroakiokuno okamotolynn hirox246 keigonumata kazusoccer0322 miyuki0602_s kushi0212 watanabe_naomi chikashi_masuda katano4_jp tonji5 takumi_106 tomo_coco73 narusho51_10 h_723 seto_a_official rumicworld1010 iizukamayumi_os kazuki_info koikekazuo junya18tanaka _kanya_10 ucchi30 mayu012711 naoto_ex_3jsb_ sao_sao53 moririyo natsumitsunoda yokotanhi agr_0110 giant_babyparu shinjirokoiz shinkaimakoto shota33sakaki ozwspw 1110kazunari hanae0626 hi_five21 zono23 amano_vrproject abeshinzo 01096taku 386miyamura tm0414no5 biobiuj6rbxy1dv tsubasa8y 16champion1 hiroshiibusuki 0730_nami horinouchi20 nagasaman1216 1098daiki mutty_922 yutotakeoka17 fukushi_staff aki1008hiro rytosle2 r19kozawa yosukekun08 mari_navi jigaku51211 aaa001utan tanakayoko20 jun_bangking524 rimbaud1020 hatoofficial rolaworld rikamasuya hiroriku22 jworld0627 gonchan20 rikenyamamoto hayaaaaam 3552101010 toto19871005 ddlovato ryuichisakamoto kanaitakashi13 611football naragekijyo_oka higashi_kokuba 4_daisukesuzuki tokyo_hg 5consa rica_matsumoto3 s_hakase tomohisanine torushome coldrain_jp kura23kura atsushitsk yukiotsu23 adouuuu194507 ta_ku_ma_1213 oneokrock_japan moshsun45 27matsuken27 tsuyoshi4w koheisimizu27 ohashi7270 yui_staff satomasahisa masason astro_kanai takashi73784537 shakira okubonbon13 auuo kishinobuo bakarhythm ruzzju kodakuminet k_iwase yohei_takaoka41 tm_0424 takumasatoracer koji_1_homma 9osaru higashinodesu gakutsanfre kougogo1270 souichiro1222 musatoro genki011216 heartlove43 shibamuranaoya kamikawa_yoko seikintv kosuke444 tozawaakira crzsota10 kyogo_furuhashi susumu_fujita asano_tadanobu south0018 6mwpzfz5rnz64td kento0416 nogizaka46 kotochawanmoon katsuobushi02 takeda25hide masushima05 okamotoguppy sachiro_t shimofutball guemkgypas5vnoz inukaitomoya y26y9y kozue_ando jinizumisawa shunsukemito kitoochan shimizuhiroyasu takuyajinno kazamayahiro 1002ryoma 1010niwa _kayanomi sanfrecce_0728 kitaji9 yamanishi_toshi danito1975 mochireo1068 akahoshitakafu1 nanimorimori yugo30 varenti41 anno_moyoco evolfut20 9taniguchi retokani lisa_olive account_kkojima yoichiro0103 bakatonoshimura ayase_0404 ryota6210 kaaeden83 nexdes_victor kenjigotoip kikoxxx waka19890724 kinkikids_721 aripei2304 sktk10 soccer1076 aki_wismalu ryosuke_irie yoshi18nakano kanayanofficial sato_yuya23 sora_sakurai hoshiharakenta motokiohmori maayauchida glay_official ipad_naohisa selenagomez morsista44 ne0305 tsuda hkoreeda sayakamurata rie_k_0530 yujitkhs yuichi_komano_ han_meg_han t_masahiro18 akarifujinami naoko_kyoani edokko_dey km29soccer wtbakt shu_hiramatsu kazuyan_08 yujiono14 kawahara_kazu sbkai29 sosotakei yutonagatomo5 kojima_hideo lmc_staff ai_otsuka99 socceryu7 sagantos24 nasudaisuke02 kobayashiyu2411 takayuki8seto hiro19860317 yuki12137 jtimberlake bmyoshida portega09 crz_kakeru ota324 syouhei25 jfa_shota8 genki39o misakidoitennis tamukenchaaaaa miyagi_mai 87kanon oooobuuuu kenichiromogi yta14 suzukitoichi nadeshikoqueen seki0908 francocohawaii8 uret11 buchi_mana _maaayo23 ikutalilas hsmtd_0807 lunaseaofficial ryouhei0518',
 'nintendoamerica hondajp nitoriofficial nhk_pr nhk_news jal_official_jp francfranc_web usj_official toysrus_jp konami573ch hanshintigersjp swallowspr seganewsnavi reutersjapan flyteamnews ivoce voguejp ramenwalker betsumaganews 4gamernews comiketofficial rocketnews24 the_japan_news tdr_pr redsofficial googlejapan louisvuitton_jp t_features hawks_official gucci_jp sanrio_news fdma_japan cocacolajapan gap_jp oricon moussyofficial capcom_mhb nico_nico_info atcosmenet tbsnewsdig sushiro_pr bdff_official yahoonewstopics jfa_nadeshiko tgcnews jins_pr loveplusproject fctokyoofficial pokemon_cojp pawapuro_pro thankyoumart annasui_japan octopath_pr doraemonchannel netflixjp sankei_news lions_official utapri_official amazonjp dq_pr pad_sexy toyota_pr pokemon_movie gmobb_pr zeldaofficialjp xbox_jp wacoal_news japantimes bloombergjapan tbs_pr bnei876 dragonsofficial spotifyjp pokken_official akahata_pr evangelion_co daitogiken_jp xcorpjp youtubejapan gizmodojapan news_pia animateinfo mainichijpnews walkerplus_news nhkso_tokyo nhk_kabun nhk_n_sp nhk_kouhaku nhk_seikatsu toeikotsu calbee_jp tamiyainc nikkansports nissanjp nba nikon_chan subwayjp suntory akiko_lawson kantei rijingzhongwen famitsu mhlwitter udonmarugame asahibeer_jp tv_aichi tirol_jp tocho_koho plazastyle nihonfalcom chugokushimbun yoshinoyagyudon osaka_tabilog sukiya_jp beams_jp modelpress j_league morinaga_angel nittele_ntv kirin_brewery rakutenjp jfa xbox ministop_fan webmoney_info mainichi biccamerae nintendo google mutenkurasushi atlus_jp muji_net',
 'tokino_sora shirakamifubuki sakuramiko35 usadapekora houshoumarine ookamimio inugamikorone nekomataokayu suisei_hosimati robocosan oozorasubaru himemoriluna tsunomakiwatame ninomaeinanis takanashikiara moricalliope GawrGura MitoTsukino Kanae_2434 Vamp_Kuzu 1000000lome saku_sasaki Lize_Helesta higuchikaede yuzukichococh'
];
// Names from withdrawn posts must also disappear from saved match snapshots.
function redactX(payload,blocked){
 if(!blocked.size||!payload)return payload;
 const scrub=u=>{
  if(!u||!u.handle)return;
  if(u.rarePost&&blocked.has('post:'+u.rarePost.id))delete u.rarePost;
  if(u.titles)u.titles=u.titles.map(t=>blocked.has('post:'+t?.id)?null:t);
  if(u.phrases)u.phrases=u.phrases.filter(t=>!blocked.has('post:'+t?.id));
  if(u.postIds)u.postIds.forEach((id,i)=>{
   if(id&&blocked.has('post:'+id)){u.moveset[i][1]='';u.postIds[i]=null}
  })
 };
 for(const v of [payload,payload.fate,...(payload.rows||[])])for(const u of v?.cards||v?.items||[])scrub(u);
 return payload
}
const xRows=ids=>ids.map(handle=>({handle}))
function listIds(ids){
 requireX(Array.isArray(ids)&&ids.length<=500&&ids.every(xHandle),'IDを確認してね（最大500人）')
 const set=[...new Set(ids.map(h=>h.toLowerCase()))];requireX(set.length>=2,'異なる公開IDを2人以上登録してね');return set
}
// The negative source namespace is reserved for versioned public directory pages.
// Wikidata P2002 is only a candidate. Recheck the public profile at draw time.
const poolsByTopic=[
 [1,'P106','Q33999'],[2,'P31','Q4830453'],[3,'P5797',null],[4,'P106','Q17125263'],
 [1,'P106','Q177220'],[2,'P31','Q783794'],[3,'P106','Q17125263'],[4,'P106','Q33999'],
 [1,'P106','Q937857'],[2,'P31','Q43229'],[3,'P12229',null],[4,'P106','Q177220'],
 [0,'P27','Q17'],[2,'P31','Q3918'],[2,'P31','Q476028'],[1,'P106','Q10800557'],
 ...['jp','tw'].flatMap(region=>Array.from({length:16},(_,i)=>[3,'virtual',region+'/'+i.toString(16).padStart(2,'0')])),
 // Keep old page numbers stable. Country of citizenship is required for people.
 [14,'jpPeople','Q33999 Q177220 Q2405480 Q10800557 Q488205 Q10798782 Q28389 Q947873'],
 [15,'jpCompanies',null],
 [14,'jpPeople','Q937857 Q2066131 Q3665646 Q10871364 Q13382576 Q131524 Q2309784'],
 [15,'jpStock',null],
 [14,'jpPeople','Q17125263 Q1930187 Q6625963 Q36180 Q49757 Q644687 Q245068 Q486748 Q2259451']

]
const directoryCats=[0,1,2,3,4,14,15,16]
function topicQuery(c,prop,id){
 let pattern='?s wdt:'+prop+' '+(id?'wd:'+id:'?channel')+' .'
 if(prop==='jpPeople')pattern='VALUES ?job { '+id.split(' ').map(q=>'wd:'+q).join(' ')+' } ?s wdt:P106 ?job ; wdt:P27 wd:Q17 ; wdt:P31 wd:Q5 .'
 if(prop==='jpCompanies')pattern='VALUES ?kind { wd:Q4830453 wd:Q783794 wd:Q891723 wd:Q1480166 } ?s wdt:P31 ?kind ; wdt:P17 wd:Q17 .'
 if(prop==='jpStock')pattern='?s (wdt:P1454|wdt:P31) wd:Q1480166 . FILTER NOT EXISTS { ?s wdt:P17 ?country . FILTER (?country != wd:Q17) }'
 return 'SELECT '+(c>=14?'DISTINCT ':'')+'?h WHERE { '+pattern+' ?s wdt:P2002 ?h . } LIMIT 16000'
}
const directoryBase=c=>c===0||c>=14?[]:c===4?CAST.map(v=>v[0]):curated[c].split(' ').concat(c===2?SAMPLE.map(x=>x.handle):[])
const cleanIDs=rows=>[...new Set(rows.filter(xHandle).map(h=>h.toLowerCase()))]
const directoryMemo=new Map()
async function directory(db,c){
 const old=directoryMemo.get(c);
 if(old?.until>Date.now())return old.ids;
 const ids=directoryBase(c)
 if(db){
  // Only page 6 is occupation=YouTuber. The other streamer pages include Twitch and VTubers.
  const sql=c===16?'SELECT members FROM lineup WHERE source=-563 AND part=6':'SELECT members FROM lineup WHERE source=? AND part>=0'
  const {results}=await (c===16?db.prepare(sql):db.prepare(sql).bind(-560-c)).all()
  for(const row of results){
   const page=JSON.parse(row.members)
   if(page.ids&&page.time>Date.now()-28*86400000)ids.push(...page.ids)
  }
 }
 const unique=cleanIDs(ids)
 if(db)directoryMemo.set(c,{ids:unique,until:Date.now()+30000})
 return unique
}
let directoryCooldown=0
async function refillDirectory(db){
 const now=Date.now()
 if(now<directoryCooldown)return false
 const {results}=await db.prepare("SELECT part,json_extract(members,'$.next') AS expiry FROM lineup WHERE (source BETWEEN -564 AND -560 OR source IN (-574,-575)) AND part>=0").all()
 const until=new Map(results.map(v=>[v.part,v.expiry]))
 const todo=poolsByTopic.map((_,i)=>i).filter(i=>!(until.get(i)>now))
 if(!todo.length){directoryCooldown=now+60000;return false}
 // Serialize updates across Worker instances. Never wait for this during a draw.
 const lock=await db.prepare("INSERT INTO lineup(source,part,members) VALUES(-560,-1,?) ON CONFLICT(source,part) DO UPDATE SET members=excluded.members WHERE CAST(members AS INTEGER)<?").bind(String(now+32000),now).run()
 if(!lock.meta.changes)return Number((await db.prepare("SELECT members FROM lineup WHERE source=-560 AND part=-1").first())?.members)<now+33000
 let backoff=1500
 try{
  for(const part of todo.slice(0,todo[0]>=16?5:3)){
   const [c,prop,id]=poolsByTopic[part]
   const query=topicQuery(c,prop,id)
   const virtual=prop==='virtual'
   const url=virtual?new URL('https://raw.githubusercontent.com/himyjan/yt-vsinger-singer-disover/main/data/channels/virtual/'+id+'.json'):new URL('https://query.wikidata.org/sparql')
   if(!virtual)url.search=new URLSearchParams({query,format:'json'})
   let ids=[],status=0
   try{
    const r=await fetch(url,{headers:{Accept:virtual?'application/json':'application/sparql-results+json','User-Agent':'XGachaDirectory/1.0 (https://github.com/mattya189/x-gacha)'},signal:AbortSignal.timeout(11500)})
    status=r.status
    if(r.ok){
     const data=await r.json()
     if(virtual){
      // Read only handles associated with virtual performers, never description text.
      const handles=data.channels.filter(x=>x.kind==='virtual'&&x.role==='vtuber').map(x=>x.externals?.twitter||x.platforms?.find(p=>p.platform==='x'||p.platform==='twitter')?.handle)
      ids=cleanIDs(handles.filter(h=>typeof h==='string').map(h=>h.replace(/^@/,'')))
     }else ids=cleanIDs(data.results.bindings.map(x=>x.h?.value))
    }
    if(status===429||status===403){backoff=Math.max(3600000,(+r.headers.get('Retry-After')||60)*1000);break}
   }catch{}
   console.log('directory',part,status,ids.length)
   const next=now+(ids.length?7*86400000:1800000)
   const page=JSON.stringify({time:now,next,ids})
   await db.prepare("INSERT INTO lineup(source,part,members) VALUES(?,?,?) ON CONFLICT(source,part) DO UPDATE SET members=CASE WHEN ? THEN excluded.members ELSE json_set(members,'$.next',?) END").bind(-560-c,part,page,ids.length,next).run()
   directoryMemo.delete(c);if(part===6)directoryMemo.delete(16)
   if(Date.now()-now>11500)break
  }
 }finally{
  await db.prepare("UPDATE lineup SET members=? WHERE source=-560 AND part=-1 AND members=?").bind(String(Date.now()+backoff),String(now+32000)).run()
 }
 return true
}
const lastSeen=(history,u)=>Math.max(history.lastIndexOf(u.handle.toLowerCase()),u.xid?history.lastIndexOf('#'+u.xid):-1)
function diverse(rows,history,goal){
 const byID=new Map()
 for(const u of shuffle(rows))byID.set(u.xid?'#'+u.xid:u.handle.toLowerCase(),u)
 const ranked=[...byID.values()].map(u=>({u,last:lastSeen(history,u)})).sort((a,b)=>a.last-b.last)
 const out=[]
 while(out.length<goal&&ranked.length){
  const pass=ranked.map(v=>v.u)
  // Once a small category has been seen, randomize its oldest candidates.
  if(ranked[0].last!==-1&&ranked.length>goal){
   const size=Math.max(goal,Math.floor(pass.length/3))
   pass.splice(0,size,...shuffle(pass.slice(0,size)))
  }
  out.push(...pass.slice(0,goal-out.length))
  if(out.length<goal)ranked.splice(0,ranked.length,...shuffle(ranked))
 }
 return out
}
function sampleHandles(ids,n){
 if(ids.length<=n)return ids
 // Uniform sampling without replacement, bounded regardless of catalogue size.
 const selected=new Set()
 for(let i=ids.length-n;i<ids.length;i++){
  const v=ids[Math.floor(Math.random()*(i+1))]
  selected.add(selected.has(v)?ids[i]:v)
 }
 return [...selected]
}
async function candidates(c,p,db){
 if(c!==0&&directoryCats.includes(c))return xRows(sampleHandles(await directory(db,c),192));
 if([5,6,7].includes(c))return xRows(listIds(p.ids));
 if(c===8){
 const rows=await Promise.all(shuffle(['話題','速報','すごい','好き','動画','かわいい','発表','ありがとう']).slice(0,4).map(t=>searchPage(t+' min_faves:1000',1)));
 return publicRows(rows.flat().filter(e=>Number(e?.favoriteCount??e?.likeCount)>=1000)).map(r=>({...r,buzz:true}))
 }
 if(c===9){const v=keywordInfo(p.word);requireX(v.valid,'キーワードは1〜5文字');return (await keywordWindow(v.word)).rows}
 const m=c===11?0:Number.isInteger(p.mode)&&p.mode>=0&&p.mode<50?p.mode:Math.floor(Math.random()*50);
 const w=await searchWindow(m);if(c===11&&!w.dynamic)return [];
 if(c===0&&p.mode===-1&&db){
  const extra=sampleHandles(await directory(db,0),Math.max(8,Math.floor(w.rows.length/6)));
  return w.rows.concat(xRows(extra))
 }
 return w.rows
}
async function poolFetch(c,p,goal,blocked,history,ctx,warm=false,db=null){
 const {once}=requestJobs();
 const key=c+'|'+(c===0?p.mode:c===9?p.word:'');
 const shared=![5,6,7].includes(c),now=Date.now();
 let bucket=shared&&xPool.get(key);
 if(!bucket||bucket.until<now){
  bucket={until:now+75000,ready:new Map(),todo:[]};
  if(shared){if(xPool.size>=80)xPool.delete(xPool.keys().next().value);xPool.set(key,bucket)}
 }
 const seen=new Set(history);
 const recent=u=>seen.has(u.handle.toLowerCase())||u.xid&&seen.has('#'+u.xid);
 const permitted=()=>[...bucket.ready.values()].filter(v=>!blocked.has(v.handle.toLowerCase()));
 const deadline=Date.now()+(warm?14000:8500);
 const enough=()=>new Set(permitted().filter(v=>!recent(v)).map(v=>v.xid||v.handle.toLowerCase())).size>=(shared?goal:Math.max(2,goal));
 let notify,finished=false;
 const ready=new Promise(resolve=>{notify=resolve});
 const arrived=()=>{if(!warm&&enough()){finished=true;notify()}};
 const replenish=async (amount,tries)=>{
 let i=0;
 if(!bucket.todo.length){
  const rows=await candidates(c,p,db);
  const unique=new Map()
  for(const r of rows){
   if(!xHandle(r.handle))continue;
   const h=r.handle.toLowerCase();
   if(!blocked.has(h)&&!bucket.ready.has(h)&&!unique.has(h))unique.set(h,r)
  }
  bucket.todo=shuffle([...unique.values()])
 }
 // Pop unseen handles first, even on a newly started Worker.
 if(history.length){
  const old=[],fresh=[]
  for(const r of bucket.todo)(recent(r)?old:fresh).push(r)
  bucket.todo=old.concat(fresh)
 }
 async function runner(){
  while(!finished&&bucket.todo.length&&bucket.ready.size<amount&&i++<tries&&Date.now()<deadline&&Date.now()>=pauseUntil){
    const r=bucket.todo.pop(),h=r.handle.toLowerCase();
    if(bucket.ready.has(h))continue;
    const u=await once('profile:'+h,async()=>{
     // Skip slow candidates instead of retrying a single profile in series.
     const v=await lookup(h,r.postId||'',warm?4500:Math.min(2600,Math.max(1,deadline-Date.now())));
     return v
    }).catch(()=>null);
    if(c>=14&&u?.handle?.toLowerCase()!==h)continue;
    if(!u?.live||u.off||u.partial||c===4&&u.f<10000||unsafeText(u.name))continue;
    const copy={...u};
    if(c===9)Object.assign(copy,{titles:[],phrases:[],deepTitles:true,discoveryPost:r.postId||''});
    if(c!==9&&!copy.titles?.length&&r.snippet)copy.titles=[{id:r.postId,title:r.snippet}];
    bucket.ready.set(h,copy);arrived()
  }
 }
 await Promise.all(Array.from({length:min(warm?4:6,amount)},runner))
 };
 const fill=async(amount,tries)=>{
   if(warm)return replenish(amount,tries)
   if(finished||Date.now()>=deadline)return
   const job=replenish(amount,tries)
   let t
   try{await Promise.race([job,ready,new Promise(r=>{t=setTimeout(r,Math.max(0,deadline-Date.now()))})])}
   finally{clearTimeout(t)}
   if(finished||Date.now()>=deadline){finished=true;ctx?.waitUntil?.(job.catch(()=>{}))}
 };
 if(bucket.ready.size>=48){
  for(const [k,v] of bucket.ready)if(recent(v)&&bucket.ready.size>24)bucket.ready.delete(k)
 }
 if(warm){
  if(permitted().filter(v=>!recent(v)).length<10)await fill(Math.min(96,bucket.ready.size+14),c!==0&&directoryCats.includes(c)?30:20)
  if(directoryCats.includes(c))console.log('pool ready',c,permitted().length)
  return []
 }
 let rows=permitted()
 const need=shared?goal:Math.max(goal,2);
 const available=()=>new Set(rows.filter(u=>!recent(u)).map(u=>u.xid||u.handle)).size
 if(available()<need&&pauseUntil<=Date.now()){
  // Rotate the working set instead of getting stuck at the first 100 profiles.
  if(bucket.ready.size>=80){
   for(const [k,v] of bucket.ready)if(recent(v)&&bucket.ready.size>24)bucket.ready.delete(k)
  }
  await fill(bucket.ready.size+Math.max(need-available(),2),20);
  rows=permitted()
 }
 if(shared&&available()<goal&&bucket.todo.length&&pauseUntil<=Date.now()&&Date.now()<deadline&&bucket.todo.some(r=>!recent(r))){
  await fill(bucket.ready.size+goal-available(),12);rows=permitted()
 }
 if(shared&&ctx?.waitUntil&&bucket.ready.size<48&&bucket.todo.length&&pauseUntil<=Date.now()&&!finished)ctx.waitUntil(replenish(bucket.ready.size+5,7).catch(()=>{}))
 if(new Set(rows.map(u=>u.xid||u.handle)).size<(shared?goal:2))return [];
 return diverse(rows,history,goal)
}
function issue(raw,cat,t){
 const seed=crypto.getRandomValues(new Uint32Array(1))[0],s=card(raw,t).seeds.map((n,i)=>n+statMix(seed+i));
 return {...raw,release61:true,pendingTitles:!!raw.live,cat,day:t,rolledGrade:rollGrade(),cid:xID(),unique:rareRoll(Math.random,raw),drawIds:[draftNumbers(s.slice(0,3)),draftNumbers(s.slice(3))]}
}
function verified(raw,lv=0,mods=[],fair=false,plan={},unit={}){
 let v=card(raw,raw.day),moveset=v.skills.flatMap((a,i)=>[a,v.pass[i]]).map((a,i)=>[mods[i]||a.id,!mods[i]?raw.titles?.[i]?.title||a.name:'']);
 const passive=[1,3,5].map(i=>ability(moveset[i][0],true));
 v=card(raw,raw.day,passive);
 for(const [k,base] of Object.entries({hp:520,atk:98,def:89,int:105,spd:74})){
  v[k]=fair?round(.35*v[k]+.65*base):round(v[k]*(20+lv)/20)
 }
 const result=compactArena({...v,moveset,strategy:plan.strategy,ultimate:plan.ultimate,timing:plan.timing,priorities:unit.priorities,rulesAI:Array.isArray(unit.rulesAI)?unit.rulesAI.filter(Array.isArray):[]});
 result.postIds=moveset.map((m,i)=>!mods[i]?raw.titles?.[i]?.id||null:null);return result
}
// Jobs contain only a card ID. Resolve ownership, removals and edits at execution.
async function titleWork63(db,cid,blocked,manual=false){
 const q=(s,...v)=>db.prepare(s).bind(...v),now=Date.now()
 const drop=()=>q('DELETE FROM xtitle_job WHERE cid=?',cid).run()
 if(manual)await q('INSERT OR IGNORE INTO xtitle_job(cid,due) VALUES(?,?)',cid,now).run()
 const lease=now+35000
 const job=await q('UPDATE xtitle_job SET due=? WHERE cid=? AND due<=? RETURNING tries',lease,cid,now).first()
 if(!job)return
 const v=await q('SELECT handle,stats,moves FROM xcard WHERE cid=? AND deleted=0',cid).first()
 if(!v||blocked.has(v.handle))return drop()
 const raw=JSON.parse(v.stats),mods=JSON.parse(v.moves),h=v.handle,xid=raw.xid||'',key=h+'|'+xid
 const fixed=Array.from({length:6},(_,i)=>raw.named&&raw.titles?.[i]||null)
 const missing=()=>fixed.some((t,i)=>!t&&!mods[i])
 if(!missing())return drop()
 const saved=xid&&await q('SELECT choices FROM xtitle_cache WHERE author=? AND expires>?',key,now).first()
 const pool=new Map()
 const add=list=>{for(const t of list||[])if(t?.title&&!unsafeText(t.title)&&!blocked.has('post:'+t.id))pool.set(t.id,t)}
 if(saved)add(JSON.parse(saved.choices))
 add(raw.titles);add(raw.phrases)
 const eligible=()=>[...pool.values()].filter(t=>String(t.id)!==raw.discoveryPost&&t.id!==raw.rarePost?.id)
 let received=0
 if(!saved||new Set(eligible().map(t=>t.title)).size<6){
  const r=raw.deepTitles?await keywordTitles(h,xid,raw.discoveryPost||''):await backgroundTitles(h,xid)
  if(r.restricted){await q('DELETE FROM xtitle_cache WHERE author=?',key).run();return drop()}
  received=r.received63||0
  add(r.titles);add(r.phrases)
  if(xid&&pool.size)await q('INSERT OR REPLACE INTO xtitle_cache(author,expires,choices) VALUES(?,?,?)',key,now+3600000,JSON.stringify([...pool.values()].slice(-60))).run()
 }
 const taken=new Set([...fixed,raw.rarePost].filter(Boolean).map(t=>t.title))
 const choices=eligible().filter(t=>!taken.has(t.title))
 const draw=dealTitles({},choices,true),names=[...draw.titles,...draw.phrases]
 for(let i=0;i<6;i++)if(!fixed[i]&&!mods[i])fixed[i]=names.shift()||null
 raw.titles=fixed;raw.named=true;raw.titleCount63=Math.max(raw.titleCount63||0,received,eligible().length)
 if(!raw.rarePost&&raw.unique>0&&raw.unique<=400&&names.length)raw.rarePost=names.shift()
 raw.phrases=names.slice(0,14)
 const due=Date.now()+[10000,60000,300000,1800000,21600000][Math.min(4,job.tries)]
 raw.retryNamesAt=missing()?due:0
 const out=await q('UPDATE xcard SET stats=? WHERE cid=? AND stats=? AND moves=? AND deleted=0',JSON.stringify(raw),cid,v.stats,v.moves).run()
 if(!out.meta.changes)return
 if(!missing())return drop()
 await q('UPDATE xtitle_job SET tries=tries+1,due=? WHERE cid=? AND due=?',due,cid,lease).run()
}
async function titleDrain63(db,blocked,ids){
 const start=Date.now()
 const work=async list=>{
  const pending=[...list]
  await Promise.all(Array.from({length:Math.min(3,list.length)},async()=>{
   while(pending.length&&Date.now()-start<20000){
    try{await titleWork63(db,pending.shift(),blocked)}catch(e){console.warn('title retry',e.name)}
   }
  }))
 }
 const due=async()=> (await db.prepare('SELECT cid FROM xtitle_job WHERE due<=? ORDER BY due LIMIT 4').bind(Date.now()).all()).results.map(r=>r.cid)
 if(ids.length)await work(ids)
 else await work(await due())
 await db.prepare('DELETE FROM xtitle_cache WHERE author IN (SELECT author FROM xtitle_cache WHERE expires<=? LIMIT 30)').bind(Date.now()).run()
 if(ids.length&&Date.now()-start<14500){
  const next=await db.prepare('SELECT MIN(due) AS at FROM xtitle_job WHERE cid IN ('+ids.map(()=>'?').join(',')+')').bind(...ids).first()
  if(next?.at&&next.at-start<16500){
   await waitMs(Math.max(0,next.at-Date.now()+50))
   await work(ids)
  }
 }
}

async function xService(req,env,ctx){
 requireX(req.method==='POST'&&req.headers.get('Content-Type')?.includes('application/json'));
 const body=await req.text();requireX(body.length<32000);
 const p=JSON.parse(body),{a,token}=p;requireX(typeof token==='string'&&/^[a-f0-9]{48}$/.test(token));
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token));
 const owner=Array.from(new Uint8Array(digest).slice(0,12),n=>n.toString(16).padStart(2,'0')).join(''),now=Date.now(),day=xDay(now),wk=xWeek(now);
 const db=env.DB,q=(sql,...v)=>db.prepare(sql).bind(...v),one=(...args)=>q(...args).first(),all=async(...args)=>(await q(...args).all()).results,run=(...args)=>q(...args).run();
 const blocked=new Set((await all('SELECT handle FROM xhide')).map(v=>v.handle));
 const wallet=()=>one('SELECT * FROM xwallet WHERE owner=?',owner);
 let w=await wallet();
 if(!w){await run('INSERT OR IGNORE INTO xwallet(owner,edge,coins) VALUES(?,0,30)',owner);w=await wallet()}
 const readReceipt=async op=>JSON.parse((await one('SELECT payload FROM xreceipt WHERE owner=? AND op=?',owner,op))?.payload||'null');
 const self=()=>({edge:w.edge,now,day,wk,owner,hidden:[...blocked].map(xHash),proof:'XG-'+owner.slice(0,12),credit:w.coins});
 if(a==='state'){
  if(ctx?.waitUntil)ctx.waitUntil(titleDrain63(db,blocked,[]).catch(()=>{}))
  const fate=await readReceipt('day'+day);
  return redactX({...self(),fate:fate&&visibleX(fate.items,blocked)?fate:null},blocked)
 }
 if(a==='network'){
  graphLimit(owner,now);
  const {rows,more,pages,partial,root}=await requestGraph().graphRoster(p.cat,p.network,blocked,ctx,true);
  return {count:rows.length,more,pages,partial,xid:root.id}
 }
 if(a==='directory'){
  const more=await refillDirectory(db)
  const counts=Array(xCats.length).fill(0)
  await Promise.all(directoryCats.map(async c=>{counts[c]=(await directory(db,c)).filter(h=>!blocked.has(h)).length}))
  return {counts,more}
 }
 if(a==='warm'){
  if(ctx?.waitUntil&&directoryCats.includes(p.cat))ctx.waitUntil(refillDirectory(db).catch(()=>{}));
  if([...directoryCats,8,9,11].includes(p.cat))await poolFetch(p.cat,p,10,blocked,JSON.parse(w.history),null,true,db);
  return {ready:true}
 }
 if(a==='checkDraw'){
  requireX(xKey(p.op));
  // Fence an unfinished draw in the same database as its atomic wallet update.
  const op=p.fate?'day'+(Number.isInteger(p.fateDate)?p.fateDate:day):p.op;
  await run("INSERT OR IGNORE INTO xreceipt VALUES(?,?,?,?)",owner,'stop:'+p.op,now,'null');
  w=await wallet();
  const past=await readReceipt(op);
  return redactX({...self(),...(past||{cancelled:true})},blocked)
 }
 if(a==='draw'){
  const {n,fate}=p;requireX(xKey(p.op)&&[1,10].includes(n)&&Number.isInteger(p.cat)&&p.cat>=0&&p.cat<xCats.length&&(!fate||n===1));
  const fateDate=fate&&p.fateDate===day-1&&now%86400000>=54000000&&now%86400000<54600000?p.fateDate:day;
  const op=fate?'day'+fateDate:p.op;
  const past=await readReceipt(op);if(past)return redactX({...self(),...past},blocked);
  requireX(!fate||fateDate===day,'日付が変わりました。今日の運命を再度引いてね。');
  let cat=fate?0:p.cat,price=fate||!p.coins?0:n;
  if(cat===10){
   const options=[...directoryCats,8,11];
   if(keywordInfo(p.word).valid)options.push(9);
   for(let i of [5,6,12,13])if(p.networks?.[i]?.handle||i<7&&p.lists?.[i]?.length>=2)options.push(i);
   if(xKey(p.room))options.push(7);
   cat=pick(options);p.ids=p.lists?.[cat];p.network=p.networks?.[cat]
  }
  if(cat===7){
   requireX(xKey(p.room),'招待URLから参加してね');
   const members=await all('SELECT owner,handle FROM xmember WHERE room=? AND state=1',p.room);
   requireX(members.some(v=>v.owner===owner)||await one('SELECT id FROM xentry WHERE id=? AND owner=? AND kind=?',p.room,owner,'room'),'未参加です');
   p.ids=members.map(v=>v.handle)
  }
  requireX(price||fate||xTickets(w.edge,now)>=n,'無料ガチャ権が不足しています。1分で1回回復します。');
  const recent=JSON.parse(w.history);
  let list;
  if(xNetwork(cat)&&(p.network||cat>=12)){
   try{
    list=await requestGraph().drawNetwork(cat,p.network,n,blocked,recent,ctx)
   }catch(e){if(p.cat!==10||![400,422].includes(e.status))throw e;list=[]}
  }else list=await poolFetch(cat,p,n,blocked,recent,ctx,false,db);
  if(!list.length&&p.cat===10&&cat!==0&&pauseUntil<=Date.now()){cat=0;list=await poolFetch(0,p,n,blocked,recent,ctx,false,db)}
  requireX(list.length===n,pauseUntil>Date.now()?'取得先の回数制限中。約'+Math.ceil((pauseUntil-Date.now())/1000)+'秒後に再試行してね。':'公開プロフィールを必要人数分確認できませんでした。条件を変えるか時間をおいて再試行してね。',422);
  const items=list.map(v=>({...issue(v,cat,now),category:p.cat})),edge=price||fate?w.edge:max(now,w.edge)+60000*n;
  const result={items,price,fate:!!fate,op,...(fate?{fateDate:day}:{})},ranked=w.coins>=price;
  if(!ranked)requireX(p.legacy===true,'登録済みコインが足りません');
  if(!ranked)for(const u of items){delete u.cid;u.localOnly=true}
  const cond=' WHERE EXISTS (SELECT 1 FROM xwallet WHERE owner=? AND lastop=?)',drawLock=xID();
  const batch=[q('UPDATE xwallet SET rev=rev+1,edge=?,coins=coins-?,history=?,lastop=? WHERE owner=? AND rev=? AND NOT EXISTS (SELECT 1 FROM xreceipt WHERE owner=? AND op IN (?,?))',edge,ranked?price:0,JSON.stringify(recent.concat(list.flatMap(u=>[u.handle.toLowerCase(),u.xid?'#'+u.xid:'-'])).slice(-1000)),drawLock,owner,w.rev,owner,op,'stop:'+p.op),
   q('INSERT OR IGNORE INTO xreceipt SELECT ?,?,?,?'+cond,owner,op,now,JSON.stringify(result),owner,drawLock)];
  if(ranked)for(const u of items){
    const {phrases,pendingTitles,...raw}=u;
    batch.push(q('INSERT OR IGNORE INTO xcard(cid,owner,wk,handle,stats) SELECT ?,?,?,?,?'+cond,u.cid,owner,wk,u.handle.toLowerCase(),JSON.stringify(raw),owner,drawLock))
    if(u.live)batch.push(q('INSERT OR IGNORE INTO xtitle_job(cid,due) SELECT ?,?'+cond,u.cid,now,owner,drawLock))
  }
  await db.batch(batch);w=await wallet();
  const settled=await readReceipt(op);requireX(settled,'別の抽選が先に完了しました。もう一度確認してね',409);
  if(ctx?.waitUntil)ctx.waitUntil(run("DELETE FROM xreceipt WHERE rowid IN (SELECT rowid FROM xreceipt WHERE at<? AND (length(op)=32 OR op LIKE 'day%' OR op LIKE 'stop:%') LIMIT 30)",now-86400000*3));
  if(ctx?.waitUntil)ctx.waitUntil(titleDrain63(db,blocked,settled.items.filter(u=>u.live&&u.cid).map(u=>u.cid)).catch(()=>{}))
  return redactX({...self(),...settled},blocked)
 }
 return redactX(await community({p,a,owner,now,day,wk,db,q,one,all,run,w,blocked,env,self,readReceipt,ctx}),blocked)
}

function duelX(cards,seed,opt={}){
 const b=createBattle(cards.map(arenaCard),{...opt,seed});
 while(b.result===null)advance(b);
 return {engine:61,cards,seed,result:b.result,steps:b.step}
}
function draftPool(day,blocked){
 const rng=seeded(statMix(day)),source=CAST.filter(v=>!blocked.has(v[0].toLowerCase())),out=[];
 for(let i=0;i<52;i++){
  const [handle,id,,name]=source.splice(Math.floor(rng()*source.length),1)[0],base=card({handle,partial:true,accountSeed:+id,reacts:0,drawIds:[0,1].map(()=>draftNumbers(Array.from({length:3},()=>Math.floor(rng()*1e9))))},day*86400000);
  out.push(compactArena({...base,name:name||handle,moveset:base.skills.flatMap((a,j)=>[a,base.pass[j]]).map(a=>[a.id,a.name])}))
 }
 return out
}
const visibleX=(cards,blocked)=>cards.every(u=>!blocked.has(u.handle.toLowerCase()))
async function community({p,a,owner,now,day,wk,db,q,one,all,run,w,blocked,env,self,readReceipt,ctx}){
 const {id}=p,h=String(p.handle||'').trim().replace(/^@/,'').toLowerCase(),reqid=xID();
 const entry=async(kind,id2=id)=>{
  requireX(xKey(id2));const v=await one('SELECT * FROM xentry WHERE id=? AND kind=? AND hidden=0',id2,kind);
  requireX(v,'見つからないか、公開が終了しています',404);
  return {...v,...JSON.parse(v.payload)}
 }
 const insert=async(kind,payload)=>{const uid=xID();await run('INSERT INTO xentry VALUES(?,?,?,?,?,0)',uid,kind,owner,now,JSON.stringify(payload));return {id:uid}}
 const myCard=async cid=>{
  requireX(xKey(cid),'更新後の抽選で入手した登録済みカードを選んでね');
  const v=await one('SELECT * FROM xcard WHERE owner=? AND cid=? AND deleted=0',owner,cid);
  requireX(v&&!blocked.has(v.handle),'所持を確認できないカードがあります',403);
  return {...v,raw:JSON.parse(v.stats),mods:JSON.parse(v.moves)}
 }
 const getTeam=async(ids,mode='normal',solo=false)=>{
  requireX(Array.isArray(ids)&&ids.length===(solo?1:4)&&ids.every(xKey),'サーバー登録済みのカードを選択してね');
  const cards=await Promise.all(ids.map(myCard));
  requireX(new Set(cards.map(t=>t.raw.xid||t.handle)).size===ids.length,'同じアカウントは1人まで');
  if(mode==='week')requireX(cards.every(v=>v.wk===wk),'今週のガチャで引いたカードだけ使えます');
  return cards.map((v,i)=>verified(v.raw,mode==='week'?min(2,v.lvl):v.lvl,v.mods,mode==='fair',p.plan||{},p.plan?.units?.[i]||{}))
 }
 async function verify(){
  requireX(xHandle(h));
  const u=await checkProfile(h);
  requireX(u&&String(u.description||u.bio||'').includes(self().proof),'本人確認コードを公開プロフィールで確認できません。反映後に再試行してね。',422)
 }
 const fightSave=(kind,epoch,host,match,mid=xID())=>q('INSERT INTO xmatch VALUES(?,?,?,?,?,?,?,?)',mid,kind,epoch,host,owner,now,match.result,JSON.stringify(match))
 const claim=async(key,amount)=>{
  const old=await readReceipt(key);if(old)return old;
  const prize={key,amount,nonce:xID()};
  await db.batch([q('INSERT OR IGNORE INTO xreceipt VALUES(?,?,?,?)',owner,key,now,JSON.stringify(prize)),q("UPDATE xwallet SET coins=coins+?,rev=rev+1 WHERE owner=? AND EXISTS(SELECT 1 FROM xreceipt WHERE owner=? AND op=? AND payload=?)",amount,owner,owner,key,JSON.stringify(prize))]);
  return readReceipt(key)
 }
 async function suppress(){
  await db.batch([q('INSERT OR REPLACE INTO xhide VALUES(?,?)',h,now),q('DELETE FROM xmember WHERE handle=?',h),q("UPDATE xentry SET hidden=1 WHERE (kind LIKE 'show%' OR kind='challenge') AND instr(lower(payload),?)>0",'"handle":"'+h+'"')]);
  cache.delete(h);for(const bucket of xPool.values())bucket.ready.delete(h)
 }
 if(a==='admin'){
  requireX(env.X_ADMIN&&p.secret===env.X_ADMIN,'管理者の認証が必要です',403);
  if(xKey(id))await run('UPDATE xentry SET hidden=1 WHERE id=?',id);
  if(xHandle(h))await suppress();
  if(/^\d{8,21}$/.test(p.post))await run('INSERT OR IGNORE INTO xhide VALUES(?,?)','post:'+p.post,now);
  return {ok:true}
 }
 if(a==='names'){
  const v=await myCard(id)
  if(!v.raw.named||Array.from({length:6},(_,i)=>!v.raw.titles?.[i]&&!v.mods[i]).some(Boolean)){
   const task=titleWork63(db,id,blocked,true)
   ctx?.waitUntil?.(task.catch(()=>{}))
   await task
  }
  const fresh=(await myCard(id)).raw
  const job=await one('SELECT due,tries FROM xtitle_job WHERE cid=?',id)
  return {titleCount63:fresh.titleCount63||0,busy63:!!job&&job.due>Date.now()&&job.due!==fresh.retryNamesAt,
   after63:job?Math.max(1000,job.due-Date.now()):0,rarePost:fresh.rarePost&&!blocked.has('post:'+fresh.rarePost.id)?fresh.rarePost:null,titles:(fresh.titles||[]).map(t=>t&&!blocked.has('post:'+t.id)?t:null),phrases:(fresh.phrases||[]).filter(t=>t&&!blocked.has('post:'+t.id))}
 }
 if(a==='audit'){
  requireX(Array.isArray(p.posts)&&p.posts.length<=7&&xHandle(h));
  const removed=p.posts.filter(v=>blocked.has('post:'+v));
  if(!blocked.has(h)){
   const profile=await reader(h,'')('');
   if(restricted(profile)||profile.user?.protected||profile.user?.id&&p.xid&&String(profile.user.id)!==String(p.xid))return {hide:true,removed};
   for(let i=0;i<p.posts.length&&pauseUntil<=Date.now();i+=2)await Promise.all(p.posts.slice(i,i+2).map(async v=>{
    if(!/^\d{8,21}$/.test(v)||removed.includes(v))return;
    const t=await reader(h,v)('',true);
    if(restricted(t)||t.http===404||t.tweet&&unsafeText(t.tweet.text)){
     removed.push(v);
     if(restricted(t)||t.tweet&&unsafeText(t.tweet.text)||t.http===404&&(await one('SELECT 1 FROM xcard WHERE owner=? AND handle=? AND instr(stats,?)>0 LIMIT 1',owner,h,'"id":"'+v+'"')))await run('INSERT OR IGNORE INTO xhide VALUES(?,?)','post:'+v,now)
    }
   }))
  }
  return {hide:blocked.has(h),removed}
 }
 if(a==='createRoom'){
  requireX(typeof p.name==='string'&&p.name.trim()&&p.name.length<=40&&!unsafeText(p.name));
  return insert('room',{name:p.name.trim()})
 }
 if(['room','apply','accept','leave','removeMember'].includes(a)){
  const room=await entry('room'),creator=room.owner===owner;
  if(a==='apply'){
   requireX(!blocked.has(h),'掲載対象外です');await verify();
   await run('INSERT OR IGNORE INTO xmember SELECT ?,?,?,0 WHERE (SELECT count(*) FROM xmember WHERE room=?)<500',id,h,owner,id);
   requireX(await one('SELECT handle FROM xmember WHERE owner=? AND room=? AND handle=?',owner,id,h),'登録済み、または定員に達しました')
  }
  if(a==='accept'||a==='removeMember'){
   requireX(creator&&xHandle(h),'作成者のみ操作できます',403);
   await run(a==='accept'?'UPDATE xmember SET state=1 WHERE room=? AND handle=?':'DELETE FROM xmember WHERE room=? AND handle=?',id,h)
  }
  if(a==='leave')await run('DELETE FROM xmember WHERE room=? AND owner=?',id,owner);
  const rows=await all('SELECT * FROM xmember WHERE room=?',id);
  const me=rows.find(t=>t.owner===owner);
  return {creator,name:room.name,count:rows.filter(v=>v.state).length,mine:me?.state,proof:self().proof,rows:creator?rows.map(({handle,state})=>({handle,state})):[]}
 }
 // Server-authorized card changes. No client-provided stats, IDs of moves or level deltas.
 if(a==='discard'||a==='restoreCard'||a==='enhance'||a==='reroll'||a==='inherit'){
  if(a==='restoreCard'){
   const v=await one('SELECT * FROM xcard WHERE cid=? AND owner=? AND deleted>0',id,owner);
   requireX(v&&v.deleted>now-600000,'取り消し期限を過ぎました');
   const price=[1,3,6,12,24,48][card(JSON.parse(v.stats)).rarity];
   const out=await db.batch([q('UPDATE xwallet SET shards=shards-?,lastop=?,rev=rev+1 WHERE owner=? AND rev=? AND shards>=? AND NOT EXISTS(SELECT 1 FROM xloot WHERE source=? AND used=1)',price,reqid,owner,w.rev,price,id),q('UPDATE xcard SET deleted=0 WHERE cid=? AND EXISTS(SELECT 1 FROM xwallet WHERE owner=? AND lastop=?)',id,owner,reqid),q('DELETE FROM xloot WHERE source=? AND EXISTS(SELECT 1 FROM xwallet WHERE owner=? AND lastop=?)',id,owner,reqid)]);
   requireX(out[1].meta.changes,'取り消しできません');return {ok:true}
  }
  const v=await myCard(id),shards=[1,3,6,12,24,48][card(v.raw,v.raw.day).rarity],ops=[],result={};
  const ok=' AND EXISTS(SELECT 1 FROM xwallet WHERE owner=? AND lastop=?)';
  const update=(query,...params)=>ops.push(q(query+ok,...params,owner,reqid));
  let delta=0;
  if(a==='discard'){
   delta=shards;
   const r=Math.random();result.loot=shuffle([0,1,2,3,4,5]).slice(0,r<.05?3:r<.4?2:1);
   update('UPDATE xcard SET deleted=? WHERE cid=?',now,id);
   for(const i of result.loot)ops.push(q('INSERT INTO xloot SELECT ?,?,?,?,?,0 WHERE EXISTS(SELECT 1 FROM xwallet WHERE owner=? AND lastop=?)',id+'-'+i,owner,id,i,v.mods[i]||v.raw.drawIds[i%2][Math.floor(i/2)],owner,reqid))
  }
  if(a==='enhance'){
   requireX(v.lvl<20);
   if(p.material==='gem'){delta=-5*shards;requireX(w.shards>=-delta,'登録カードから得た欠片が不足しています')}
   else{const m=await myCard(p.material);requireX(m.handle===v.handle&&m.cid!==id);update('UPDATE xcard SET deleted=-1 WHERE cid=?',m.cid)}
   update('UPDATE xcard SET lvl=lvl+1,rolls=rolls+1 WHERE cid=?',id)
  }
  if(a==='reroll'||a==='inherit'){
   const i=p.slot;requireX(Number.isInteger(i)&&i>=0&&i<6);
   const ids=Array.from({length:6},(_,j)=>v.mods[j]||v.raw.drawIds[j%2][Math.floor(j/2)]),used=ids.filter((_,j)=>j!==i&&j%2===i%2).map(kind);
   const free=a==='reroll'&&p.free61===true&&!v.raw.release61;
   if(a==='reroll'){
    requireX(free||!p.free61&&v.rolls>0,'再抽選権を確認してね');
    if(free)update("UPDATE xcard SET stats=json_set(stats,'$.release61',1) WHERE cid=?",id)
    result.move=numberDraw(used,ids[i])
   }
   else{
    const loot=await one('SELECT * FROM xloot WHERE id=? AND owner=? AND used=0',p.loot,owner);
    requireX(loot&&loot.slot%2===i%2&&!used.includes(kind(loot.move)),'登録済みの保管技が必要です');
    result.move=loot.move;update('UPDATE xloot SET used=1 WHERE id=?',p.loot)
   }
   v.mods[i]=result.move;update('UPDATE xcard SET moves=?,rolls=rolls-? WHERE cid=?',JSON.stringify(v.mods),Number(a==='reroll'&&!free),id)
  }
  const out=await db.batch([q('UPDATE xwallet SET shards=shards+?,rev=rev+1,lastop=? WHERE owner=? AND rev=?',delta,reqid,owner,w.rev),...ops]);
  requireX(out[0].meta.changes,'変更が競合しました',409);return result
 }
 if(a==='trade'){
  const {i,j}=p,t=i%2;
  requireX(id!==p.other&&[i,j].every(n=>Number.isInteger(n)&&n>=0&&n<6&&n%2===t));
  const x=await myCard(id),y=await myCard(p.other);
  const ticket=await one('SELECT stage FROM xtrade WHERE owner=? AND kind=? AND used=0 LIMIT 1',owner,t);
  requireX(ticket,'登録済みの交換券が不足しています',422);
  const get=(v,k)=>v.mods[k]||v.raw.drawIds[k%2][Math.floor(k/2)];
  const left=get(x,i),right=get(y,j);
  const safe=(v,k,move)=>[t,t+2,t+4].every(z=>z===k||kind(get(v,z))!==kind(move));
  requireX(safe(x,i,right)&&safe(y,j,left),'同じ系統の技が重なります');
  x.mods[i]=right;y.mods[j]=left;
  const lock=' AND EXISTS(SELECT 1 FROM xwallet WHERE owner=? AND lastop=?)';
  const r=await db.batch([
   q('UPDATE xwallet SET lastop=?,rev=rev+1 WHERE owner=? AND rev=? AND EXISTS(SELECT 1 FROM xtrade WHERE owner=? AND stage=? AND used=0)',reqid,owner,w.rev,owner,ticket.stage),
   q('UPDATE xtrade SET used=1 WHERE owner=? AND stage=?'+lock,owner,ticket.stage,owner,reqid),
   ...[x,y].map(v=>q('UPDATE xcard SET moves=? WHERE cid=?'+lock,JSON.stringify(v.mods),v.cid,owner,reqid))
  ]);
  requireX(r[0].meta.changes,'変更が競合しました',409);return {ok:true}
 }
 if(a==='storyClaim'){
  requireX(Number.isInteger(p.stage)&&p.stage>=1&&p.stage<=500);
  const cards=await getTeam(p.ids),b=createBattle(cards.map(arenaCard).concat(storyTeam(CAST,p.stage)),{seed:p.seed>>>0,mode:'story',stage:p.stage});
  while(b.result===null)advance(b);
  requireX(b.result===0,'勝利を確認できません');
  if(p.stage%2===0)await run('INSERT OR IGNORE INTO xtrade VALUES(?,?,?,0)',owner,p.stage,p.stage%4?0:1);
  return claim('stage'+p.stage,p.stage%50===0?25:p.stage%5===0?5:2)
 }
 if(a==='challenge'){
  const cards=await getTeam(p.ids,p.fair?'fair':'normal');return insert('challenge',{cards,fair:!!p.fair})
 }
 if(a==='invite'||a==='acceptFight'){
  const v=await entry('challenge');requireX(visibleX(v.cards,blocked),'非表示のメンバーを含みます');
  if(a==='invite')return {cards:v.cards,fair:v.fair,mine:v.owner===owner};
  requireX(v.owner!==owner,'自分の挑戦状には参加できません');
  const team=await getTeam(p.ids,v.fair?'fair':'normal');
  const match=duelX(team.concat(v.cards),crypto.getRandomValues(new Uint32Array(1))[0]);
  await fightSave('friend',day,v.owner,{...match,invite:id}).run();return match
 }
 if(a==='history'){
  return {rows:await all("SELECT id,mode,stamp,result,guest=? AS mine FROM xmatch WHERE (host=? OR guest=?) ORDER BY stamp DESC LIMIT 40",owner,owner,owner)}
 }
 if(a==='replay'){
  const r=await one('SELECT * FROM xmatch WHERE id=? AND (host=? OR guest=?)',id,owner,owner);requireX(r,'戦績がありません',404);
  const m=JSON.parse(r.payload);requireX(visibleX(m.cards,blocked),'非表示のカードがあります');return {...m,mode:r.mode}
 }
 const board=(mode,epoch)=>all('SELECT substr(owner,1,10) AS player,owner=? AS mine,score,played FROM xboard WHERE mode=? AND epoch=? ORDER BY score DESC,stamp,owner LIMIT 100',owner,mode,epoch);
 const readBoard=(mode,epoch)=>one('SELECT * FROM xboard WHERE mode=? AND epoch=? AND owner=?',mode,epoch,owner);
 if(a==='draft'||a==='draftFight'){
  const pool=draftPool(day,blocked),me=await readBoard('draft',day);
  if(a==='draft')return {prizes:me?await all("SELECT payload FROM xreceipt WHERE owner=? AND op LIKE ?",owner,'d'+day+'-'+owner+'-%'):[],pool:pool.slice(0,12),score:me?.score||0,played:me?.played||0,line:me?JSON.parse(me.squad):[],board:await board('draft',day)};
  const line=me?JSON.parse(me.squad):p.line,round=me?.played||0;
  requireX(p.round===round&&round<10&&Array.isArray(line)&&line.length===4&&new Set(line).size===4&&line.every(i=>Number.isInteger(i)&&i>=0&&i<12),'当日の試合状況を確認してね');
  const match=duelX(line.map(i=>pool[i]).concat(pool.slice(12+4*round,16+4*round)),statMix(day*100+round));
  const win=Number(!match.result);
  const mid='d'+day+'-'+owner+'-'+round;
  await db.batch([fightSave('draft',day,owner,match,mid),q("INSERT INTO xboard VALUES('draft',?,?,?,?,?,?) ON CONFLICT(mode,epoch,owner) DO UPDATE SET played=played+1,score=score+excluded.score,stamp=excluded.stamp",day,owner,win,1,JSON.stringify(line),now)]);
  return {...match,prize:await claim(mid,1+win)}
 }
 if(['arena','week','enroll','weekFight'].includes(a))return arenaGames({p,a,owner,now,day,wk,db,q,one,all,run,w,blocked,getTeam,claim,board,readBoard});
 if(a==='show'){
  requireX(Number.isInteger(p.category)&&xCategories[p.category]);
  const cards=await getTeam(p.ids,'normal',p.ids?.length===1);
  if(p.category===0)requireX(cards.some(rareId),'特殊個体を選んでね');
  if(p.category===2)requireX(cards.length===4,'編成から展示してね');
  if(p.category===6)requireX(cards.some(v=>formIndex(v)===6),'オリジン個体を選んでね');
  if(p.category===3||p.category===7){
   const boss=p.category===7;requireX(cards.length===4&&(!boss||Number.isInteger(p.boss)&&p.boss>=0&&p.boss<1000),'直近の対象戦に勝利した4枚を選んでね');
   const enemy=boss?[makeBoss(SAMPLE[0],p.boss)]:storyTeam(CAST,p.stage);
   const own=cards.map(arenaCard),b=createBattle(own.concat(enemy),{boss,seed:p.seed>>>0,rule:boss&&[12,13,17,20,21,23,26,28,33,35].includes(p.rule)?p.rule:undefined});
   while(b.result===null)advance(b);
   const power=t=>t.reduce((n,v)=>n+v.hp+v.atk+v.int+v.def+v.spd,0);
   requireX(cards.length===4&&!b.result&&(boss||power(enemy)>=1.25*power(own)),'討伐・下剋上の勝利を再現できません');
  }
  requireX(!(await one("SELECT 1 FROM xentry WHERE kind LIKE 'show%' AND owner=? AND stamp>?",owner,now-30000)),'展示は30秒に1件までです');
  return insert('show'+p.category,{cards,category:p.category})
 }
 if(a==='withdraw'){requireX(xKey(id));await run("UPDATE xentry SET hidden=1 WHERE id=? AND owner=? AND kind LIKE 'show%'",id,owner);return {ok:true}}
 if(a==='vote'){
  requireX(xKey(id)&&['like','fav'].includes(p.kind));
  requireX(await one("SELECT id FROM xentry WHERE id=? AND hidden=0 AND kind LIKE 'show%'",id));
  if(p.on)await run('INSERT OR IGNORE INTO xvote VALUES(?,?,?,?)',id,owner,p.kind,now);
  else await run('DELETE FROM xvote WHERE id=? AND owner=? AND kind=?',id,owner,p.kind);
  return {ok:true}
 }
 if(a==='gallery'){
  const rows=await all(`SELECT e.id,e.owner=? AS mine,e.payload,e.stamp,
  (SELECT COUNT(*) FROM xvote v WHERE v.id=e.id AND kind='like' AND stamp>=?) AS likes,
  EXISTS(SELECT 1 FROM xvote v WHERE v.id=e.id AND v.owner=? AND kind='like') AS liked,
  EXISTS(SELECT 1 FROM xvote v WHERE v.id=e.id AND v.owner=? AND kind='fav') AS fav
  FROM xentry e WHERE hidden=0 AND kind LIKE ? AND (?=0 OR fav=1) AND (?=0 OR mine=1)
  ORDER BY CASE WHEN ?=1 THEN likes ELSE 0 END DESC,stamp DESC LIMIT 12 OFFSET ?`,owner,now-7*86400000,owner,owner,xCategories[p.category]?'show'+p.category:'show%',Number(p.sort===2),Number(p.sort===3),Number(p.sort===1),12*min(500,max(0,p.page||0)));
  return {rows:rows.map(({payload,...v})=>({...v,...JSON.parse(payload)})).filter(v=>visibleX(v.cards,blocked))}
 }
 requireX(false,'この操作は利用できません',404)
}

// Take the previous schema snapshot atomically, once, before the first write.
let backupDone=false;
async function save41(db){
 if(backupDone)return;
 if(!await db.prepare("SELECT 1 FROM xbackup41 WHERE source='done'").first()){
  const schema={arena:'season league player team rating wins games last',streak:'player run wins gifts',summit:'player wins reached',story_cast:'stage actors',lineup:'source part members'};
  const cmds=Object.entries(schema).map(([table,fields])=>{
   const columns=fields.split(' ').map(f=>"'"+f+"',"+f).join(',');
   return db.prepare("INSERT OR IGNORE INTO xbackup41 SELECT '"+table+"',rowid,json_object("+columns+") FROM "+table+" WHERE NOT EXISTS(SELECT 1 FROM xbackup41 WHERE source='done')")
  });
  await db.batch([...cmds,db.prepare("INSERT OR IGNORE INTO xbackup41 VALUES ('done',0,datetime('now'))")])
 }
 backupDone=true
}
