// Shared deterministic rules. No host calls, funds, assets or relationship writes.
var ThomasReputation = (function () {
  'use strict';
  var VERSION='1.4.1',CIRCLES=['商界资本','上流名门','娱乐圈媒体','市井网络','体制官方'];
  var SCOPES=['私下','现场','圈内','城市','全国','国际'];
  var WEIGHTS={'事业成果':20,'作品成功':20,'公益行动':15,'资产曝光':10,'采访':10,'争议':20,'澄清':10,'装逼打脸':14};
  var KIND_ALIASES={'高调炫富':'装逼打脸','公开打脸':'装逼打脸','公开装逼':'装逼打脸','装逼炫富':'装逼打脸'};
  var SHOWOFF_TIERS={D:{weight:6,heatBoost:0},C:{weight:10,heatBoost:0},B:{weight:16,heatBoost:0},A:{weight:22,heatBoost:5},S:{weight:30,heatBoost:10},SS:{weight:40,heatBoost:20}};
  var WORLD_REP_LABELS={
    modern:{metric:'名望等级',tiers:['无名之辈','小有名气','崭露头角','声名鹊起','名动一方','名震全国','名扬四海','时代风云'],circles:{商界资本:'商界资本',上流名门:'上流名门',娱乐圈媒体:'娱乐圈媒体',市井网络:'市井网络',体制官方:'体制官方'}},
    huaguo:{metric:'朝野名望',tiers:['籍籍无名','小有名声','崭露锋芒','名动京华','声震四海','名满天下','盖世名流','当世巨擘'],circles:{商界资本:'商界巨贾',上流名门:'豪门世家',娱乐圈媒体:'文娱舆论',市井网络:'坊间市井',体制官方:'体制朝野'}},
    xiuxian:{metric:'仙途声望',tiers:['凡尘无名','初入仙途','小有威名','声名远扬','名动一域','震慑九州','举世共仰','万古留名'],circles:{商界资本:'商会灵脉',上流名门:'仙门世家',娱乐圈媒体:'传音坊闻',市井网络:'散修坊市',体制官方:'宗门仙盟'}},
    cyberpunk:{metric:'街头威望',tiers:['无籍黑户','街角新丁','帮派熟脸','城区狠人','夜城名宿','公司通缉','暗网传奇','霓虹神话'],circles:{商界资本:'巨企财团',上流名门:'上城权贵',娱乐圈媒体:'超梦媒体',市井网络:'街头暗网',体制官方:'安保警局'}},
    kaidan:{metric:'涉密评级',tiers:['未录档案','边缘目击','异闻流传','局内挂号','高危异常','特级档案','禁忌之名','不可名状'],circles:{商界资本:'黑市交易',上流名门:'隐秘结社',娱乐圈媒体:'都市传说',市井网络:'民间怪谈',体制官方:'特别调查局'}},
    wasteland:{metric:'战团威望',tiers:['无名拾荒','营地熟人','荒原好手','据点名将','战区枭雄','联邦传奇','废土霸主','新纪元之光'],circles:{商界资本:'商队军火',上流名门:'避难所权贵',娱乐圈媒体:'电台传闻',市井网络:'营地拾荒客',体制官方:'战团议会'}},
    fantasy:{metric:'王国声望',tiers:['籍籍旅人','镇中熟面','小有名号','名扬郡县','王国勋爵','大陆英杰','圣殿赞歌','史诗英灵'],circles:{商界资本:'行会商会',上流名门:'王公贵族',娱乐圈媒体:'吟游诗篇',市井网络:'酒馆冒险者',体制官方:'王室圣殿'}},
    retro:{metric:'全港名望',tiers:['街头仔','区里熟面','小有名堂','名动九龙','香江名流','全港皆知','华商巨头','时代大亨'],circles:{商界资本:'洋行实业',上流名门:'山顶名门',娱乐圈媒体:'报馆影圈',市井网络:'九龙街坊',体制官方:'港府警署'}},
    steampunk:{metric:'沙龙清誉',tiers:['雾中无名','街区常客','沙龙新贵','郡内名流','伦敦显贵','帝国栋梁','大陆名宿','时代先驱'],circles:{商界资本:'工坊银行',上流名门:'贵族沙龙',娱乐圈媒体:'报业剧院',市井网络:'雾都街巷',体制官方:'议会王室'}},
    interstellar:{metric:'星域勋望',tiers:['尘星公民','港站熟面','星港新锐','星系名流','星域显赫','联邦勋贵','银河传奇','星海丰碑'],circles:{商界资本:'星际财阀',上流名门:'星域世家',娱乐圈媒体:'星网全息',市井网络:'星港民众',体制官方:'星联议会'}},
    infinite:{metric:'主神评价',tiers:['新人菜鸟','初露锋芒','资深轮回','队内王牌','位面强者','高阶霸主','传奇行者','触及终极'],circles:{商界资本:'积分商盟',上流名门:'顶级战队',娱乐圈媒体:'空间传闻',市井网络:'广场轮回者',体制官方:'主神序列'}},
    ancient:{metric:'朝野清名',tiers:['布衣白丁','乡里小名','崭露才名','名动州府','声震京师','名满天下','当世大儒','青史留名'],circles:{商界资本:'皇商大贾',上流名门:'勋贵世家',娱乐圈媒体:'诗社画舫',市井网络:'市井茶肆',体制官方:'朝堂百官'}},
    academy:{metric:'校园风云',tiers:['透明新生','班里熟脸','社团红人','年级名人','全校皆知','学园偶像','校史传奇','青春传奇'],circles:{商界资本:'校董资助',上流名门:'名门校花团',娱乐圈媒体:'校报论坛',市井网络:'同窗校友',体制官方:'学生会校方'}},
    douluo:{metric:'大陆威名',tiers:['无名魂士','小有薄名','城中好手','名动一城','扬名帝国','威震大陆','封号传颂','神榜留名'],circles:{商界资本:'商会拍卖行',上流名门:'宗门世家',娱乐圈媒体:'学院魂师圈',市井网络:'坊市魂客',体制官方:'武魂殿皇室'}},
    neolithic:{metric:'部族威望',tiers:['无名生客','火塘熟面','族中勇士','河谷扬名','诸部皆知','盟会共尊','九州传颂','大荒共主'],circles:{商界资本:'盐玉易货',上流名门:'诸部酋长',娱乐圈媒体:'巫祝歌谣',市井网络:'火塘族众',体制官方:'祭坛长老'}}
  };
  function worldProfile(worldId){return WORLD_REP_LABELS[worldId]||WORLD_REP_LABELS.modern;}
  function normalizeKind(raw){var k=text(raw,40);return KIND_ALIASES[k]||k;}
  function parseShowoffGrade(val){
    if(val===null||val===undefined||val==='')return {grade:'',score:null,weight:WEIGHTS['装逼打脸'],heatBoost:0};
    if(typeof val==='string'){
      var s=val.trim().toUpperCase().replace(/级$/,'').replace(/\+$/,'');
      if(Object.prototype.hasOwnProperty.call(SHOWOFF_TIERS,s))return Object.assign({grade:s,score:null},SHOWOFF_TIERS[s]);
      var m=s.match(/(SS|[SABCDF])/);
      if(m&&Object.prototype.hasOwnProperty.call(SHOWOFF_TIERS,m[1]))return Object.assign({grade:m[1],score:null},SHOWOFF_TIERS[m[1]]);
    }
    var n=Number(val);
    if(Number.isFinite(n)&&n>=0){
      var sc=clamp(Math.round(n),0,100);
      var g=sc>=96?'SS':sc>=86?'S':sc>=71?'A':sc>=51?'B':sc>=31?'C':'D';
      return Object.assign({grade:g,score:sc},SHOWOFF_TIERS[g]);
    }
    return {grade:'',score:null,weight:WEIGHTS['装逼打脸'],heatBoost:0};
  }
  function normalizeCircleList(raw,exclude){
    var arr=Array.isArray(raw)?raw:(typeof raw==='string'?raw.split(/[，,、；;\/|\s]+/):[]);
    var out=[];
    arr.forEach(function(item){
      var k=text(item,24);
      if(CIRCLES.includes(k)&&(!exclude||!exclude.includes(k))&&!out.includes(k))out.push(k);
    });
    return out;
  }
  function anchorKey(s){
    return text(s,100000).normalize('NFKC').toLowerCase().replace(/[\s\p{P}\p{S}]+/gu,'');
  }
  function anchorMatchesBody(body,anchor){
    if(!body||!anchor)return false;
    if(body.includes(anchor))return true;
    var nb=anchorKey(body),na=anchorKey(anchor);
    if(na.length>=4&&nb.includes(na))return true;
    if(na.length>=10){
      var parts=text(anchor,240).split(/[，,。！？；;：:\n]+/).map(anchorKey).filter(function(p){return p.length>=4;});
      if(parts.length>=2){
        var hit=parts.filter(function(p){return nb.includes(p);});
        if(hit.some(function(p){return p.length>=8;})&&hit.length>=1)return true;
        if(hit.length>=2&&hit.length/parts.length>=0.5)return true;
      }
      var maxWin=Math.min(na.length,12);
      for(var w=maxWin;w>=8;w--){
        for(var i=0;i+w<=na.length;i+=2){
          if(nb.includes(na.slice(i,i+w)))return true;
        }
      }
    }
    return false;
  }
  var TIERS=[[7000,'时代风云'],[4000,'名扬四海'],[2000,'名震全国'],[1000,'名动一方'],[500,'声名鹊起'],[200,'崭露头角'],[50,'小有名气'],[0,'无名之辈']];
  var OPENING_REACH={'从零开始':0,'小范围':50,'圈内':200,'本地':500,'全国':2000};
  function obj(v){return v&&typeof v==='object'&&!Array.isArray(v)?v:{};}
  function clone(v){return JSON.parse(JSON.stringify(v));}
  function text(v,max){return typeof v==='string'?v.trim().slice(0,max||1200):'';}
  function num(v,d){var n=Number(v);return v!==null&&v!==undefined&&v!==''&&Number.isFinite(n)?n:(d||0);}
  function clamp(n,a,b){return Math.min(b,Math.max(a,n));}
  function hash(v){var s=String(v),h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return (h>>>0).toString(36);}
  function zeroCircles(){var out={};CIRCLES.forEach(function(k){out[k]=0;});return out;}
  function selectedCircles(value){var list=value===undefined||value===null||value===''?[]:typeof value==='string'?[value]:value;if(!Array.isArray(list)||list.some(function(k){return !CIRCLES.includes(k);}))throw Error('相关圈层无效，请重新选择');return CIRCLES.filter(function(k){return list.includes(k);});}
  function blank(){return {名望值:0,对外身价:0,名望等级:'无名之辈',圈层声望:zeroCircles(),公众形象:'籍籍无名',舆论热度:0,舆论倾向:'中性',近期舆论:[]};}
  function tier(v){for(var i=0;i<TIERS.length;i++)if(num(v)>=TIERS[i][0])return TIERS[i][1];return TIERS[7][1];}
  function derive(rep){rep.名望等级=tier(rep.名望值);var active=(Array.isArray(rep.近期舆论)?rep.近期舆论:[]).filter(function(x){return x&&x.状态==='发酵中';});rep.舆论热度=active.length?Math.max.apply(null,active.map(function(x){return clamp(num(x.热度),0,100);})):0;var hot=active.filter(function(x){return num(x.热度)>=40;}),pos=hot.some(function(x){return x.倾向==='正';}),neg=hot.some(function(x){return x.倾向==='负';});rep.舆论倾向=pos&&neg?'争议':neg?'负面':pos?'正面':'中性';return rep;}
  function legacy(S){var rep=obj(S.名望系统),missing=[];['名望值','对外身价','圈层声望'].forEach(function(k){if(!Object.prototype.hasOwnProperty.call(rep,k))missing.push(k);});return {版本:VERSION,基线:{状态:'需核对',来源:'旧版基线',身份:'',依据:'旧档数值保留，公开身份尚未核对',确认编号:'',名望初值:num(rep.名望值)},缺失字段:missing,公开身份:[],待处理事件:[],去重摘要:{},结算记录:[],公开资产:{},里程碑:{},未核身价:num(rep.对外身价),时钟:{有效分钟:null,状态:'待核对'},预算:{},提示:''};}
  function state(S){var raw=obj(S.名望状态);if(raw.版本==='未迁移'){var old=legacy(S);old.缺失字段=Array.isArray(obj(S.名望系统)._缺失字段)?clone(S.名望系统._缺失字段):old.缺失字段;old.待处理事件=Array.isArray(raw.待处理事件)?clone(raw.待处理事件):[];return old;}var out=Object.assign(legacy(S),clone(raw));out.基线=Object.assign(legacy(S).基线,obj(raw.基线));['去重摘要','公开资产','里程碑','时钟','预算'].forEach(function(k){out[k]=obj(out[k]);});['公开身份','待处理事件','结算记录','缺失字段'].forEach(function(k){out[k]=Array.isArray(out[k])?out[k]:[];});out.版本=VERSION;return out;}
  function prepare(S){if(!S||typeof S!=='object'||Array.isArray(S))return S;return Object.prototype.hasOwnProperty.call(S,'名望状态')?S:Object.assign({},S,{名望状态:legacy(S)});}
  function clock(date,time){ var raw=String(date||'').trim().replace(/^[（(]|[）)]$/g,'').trim();if(!raw)return null;var eraSign=0,hasEraPrefix=false;var s=raw;var bcPre=s.match(/^(?:(?:大荒|史前|新石器|上古|远古|神话|古朝|大晟|盛唐|斗罗历?)\s*)?(?:公元前|前|B\.?\s*C\.?\s*E?\.?)\s*/i);if(bcPre){eraSign=-1;hasEraPrefix=true;s=s.slice(bcPre[0].length).trim();} else{ var adPre=s.match(/^(?:(?:公元|大荒历?|新石器|贞观|开元|天宝|大晟|盛唐|斗罗历?)\s*)(?:第\s*)?/);if(adPre){eraSign=1;hasEraPrefix=true;s=s.slice(adPre[0].length).trim();} } var bcSuf=false;var dm=s.match(/^(-?\d{1,6}|元)\s*年\s*(\d{1,2})\s*月\s*(\d{1,2})\s*[日号]?(?:\s*(?:B\.?\s*C\.?\s*E?\.?))?(?:\s.*)?$/i);if(!dm)dm=s.match(/^(-?\d{1,6})\s*[-/.]\s*(\d{1,2})\s*[-/.]\s*(\d{1,2})(?:\s*(B\.?\s*C\.?\s*E?\.?))?(?:\s.*)?$/i);if(!dm)return null;if(dm[4])bcSuf=true;var yRaw=dm[1]==='元'?1:parseInt(dm[1],10);if(!Number.isFinite(yRaw))return null;var y;if(eraSign===-1||bcSuf){if(yRaw<=0)return null;y=1-yRaw;} else{y=yRaw;} if(!hasEraPrefix&&!bcSuf&&y===0)return null;var m=+dm[2],day=+dm[3];if(y<-200000||y>200000||m<1||m>12||day<1||day>31)return null;var tm=String(time||'').trim().match(/^(\d{1,2})(?:[:：时])(\d{1,2})分?(?::\d{2})?$/);if(!tm)return null;var h=+tm[1],min=+tm[2];if(h>23||min>59)return null;var check=new Date(0);check.setUTCFullYear(y,m-1,day);check.setUTCHours(h,min,0,0);var utc=check.getTime();return Number.isFinite(utc)&&check.getUTCFullYear()===y&&check.getUTCMonth()===m-1&&check.getUTCDate()===day?utc/60000:null;}
  function stamp(S){return text(S.日期,60)+' '+text(S.时间,30);}
  function snapshot(S){return JSON.stringify([obj(S.名望系统),state(S)]);}
  function preview(S,request){var st=state(S),p=text(request.档位,40),circles=selectedCircles(request.圈层),basis=text(request.依据),identity=text(request.身份,180);
    var modern=Object.prototype.hasOwnProperty.call(OPENING_REACH,p),rep=clone(Object.keys(obj(S.名望系统)).length?S.名望系统:blank());
    if(modern){
      identity=identity||'普通人';
      if(!basis||/^(?:无|暂无|没有)(?:公开履历)?[。！! ]*$/.test(basis)){
        if(OPENING_REACH[p]>0){
          var error=Error('要保留这档名望，请在「公开履历」里写一句别人怎么认识你。');
          error.code='REPUTATION_OPENING_BASIS_REQUIRED';
          throw error;
        }
        basis='无公开履历';
      }
      rep.圈层声望=zeroCircles();rep.名望值=OPENING_REACH[p];rep.公众形象=identity;
    }else{
      if(!basis)throw Error('请填写公开履历或核对依据');
      if(!identity&&p!=='沿用现值')throw Error('请填写公开身份');
      if(p!=='沿用现值'){rep.圈层声望=zeroCircles();var levels={'普通人':0,'隐秘富豪':0,'行业老板':200,'全国知名':2000,'争议人物':2000};if(!Object.prototype.hasOwnProperty.call(levels,p))throw Error('请选择身份档位');rep.名望值=levels[p];if(['行业老板','全国知名','争议人物'].includes(p)){if(!circles.length)throw Error('请至少选择一个有公开依据的相关圈层');circles.forEach(function(k){rep.圈层声望[k]=p==='行业老板'?30:p==='争议人物'?-30:40;});}rep.公众形象=identity;}
    }
    derive(rep);return {档位:p,身份:identity||st.基线.身份||'旧版身份待补',依据:basis,圈层:circles,结果:rep,之前名望:num(obj(S.名望系统).名望值),更正:st.基线.来源!=='新开局',编号:'baseline.'+hash(JSON.stringify([p,identity,basis,circles.length===1?circles[0]:circles.length?circles:'']))};
  }
  function confirm(S,request,expected){if(snapshot(S)!==expected)throw Error('名望数据已变化，请重新预览');var st=state(S),p=preview(S,request);if(st.基线.确认编号===p.编号)return false;if(st.基线.来源==='新开局'&&st.基线.状态==='已确认')throw Error('新开局基线已确认，不能重复初始化');var rep=clone(p.结果);st.基线={状态:'已确认',来源:st.基线.来源,身份:p.身份,依据:p.依据,圈层:p.圈层,确认编号:p.编号,名望初值:rep.名望值};st.公开身份=[{身份:p.身份,依据:p.依据,圈层:p.圈层,剧情时间:stamp(S)}];st.缺失字段=[];st.提示='';st.结算记录.push({编号:p.编号,状态:'已结算',类型:p.更正?'旧档核对':'开局确认',事实:p.身份,来源:p.依据,名望变化:rep.名望值-p.之前名望,时间:stamp(S)});st.结算记录=st.结算记录.slice(-20);S.名望系统=rep;S.名望状态=st;return true;}
  function decay(S,st,rep){var now=clock(S.日期,S.时间),prev=st.时钟.有效分钟;if(now===null||prev!==null&&prev!==undefined&&now<prev){st.时钟.状态='待核对';st.时钟.说明=now===null?'剧情日期或时间无法解析，热度暂不变化':'剧情时间倒退，保留上次有效热度';return null;}if(prev!==null&&prev!==undefined&&now>prev){var days=(now-prev)/1440;(rep.近期舆论||[]).forEach(function(n){if(n.状态!=='发酵中')return;var rate=n.事件类型==='争议'?15:n.里程碑?10:20;var value=num(n.精确热度,num(n.热度));n.精确热度=clamp(value-rate*days,0,100);n.热度=Math.round(n.精确热度);n.状态=n.热度<=10?'已平息':'发酵中';});}st.时钟={有效分钟:now,状态:'有效',说明:''};return now;}
  function currentShare(asset,fallback){
    if(typeof asset.持有比例==='number'){if(!Number.isFinite(asset.持有比例)||asset.持有比例<=0||asset.持有比例>100)throw Error('当前持有比例无效');return asset.持有比例;}
    var match=text(asset.描述).match(/持有比例\s*[：:]\s*(\d+(?:\.\d+)?)\s*%/),share=match?+match[1]:fallback;
    if(!Number.isFinite(share)||share<=0||share>100)throw Error('旧公司股权份额不明确，先核对');return share;
  }
  function assetRef(S,ref){
    ref=obj(ref);var receiptId=text(ref.回执编号,140),assetKey=text(ref.资产键,180),asset=obj(obj(obj(S.user).名下资产)[assetKey]),receipt=obj(obj(obj(S.商城状态).购买回执)[receiptId]),info=obj(obj(receipt.商品).资产信息);
    if(receiptId){
      if(!Object.keys(receipt).length||info.名称!==assetKey)throw Error('公开资产与购买回执不匹配');
      if(!Object.keys(asset).length&&ref.动作==='公开持有')throw Error('实际资产记录不存在');
      var share=num(info.持有比例),value=num(info.估值);
      if(ref.动作==='公开持有'&&Object.keys(asset).length){share=asset.类型==='公司股权'?currentShare(asset,share):100;value=num(asset.估值);}
      if(ref.公开估值!==undefined){if(num(ref.公开估值,-1)!==num(asset.估值,-2))throw Error('公开估值与当前持有份额记录不一致');value=num(ref.公开估值);if(asset.类型==='公司股权')share=currentShare(asset,share);}
      if(ref.公开持有比例!==undefined&&num(ref.公开持有比例)!==share)throw Error('公开持股比例与当前权属记录不一致');
      if(share<=0||share>100)throw Error('持有比例无效');return {key:'asset.'+receiptId,名称:assetKey,估值:value,持有比例:share,来源:'商城回执 '+receiptId};
    }
    if(!Object.keys(asset).length||!text(ref.旧档依据))throw Error('旧资产须提供实际资产键与旧档核对依据');
    var share=asset.类型==='公司股权'?currentShare(asset):100;
    if(ref.公开持有比例!==undefined&&num(ref.公开持有比例)!==share)throw Error('公开持股比例与当前权属记录不一致');
    return {key:'legacyasset.'+hash(JSON.stringify([assetKey,asset.获得时间,asset.类型])),名称:assetKey,估值:num(asset.估值),持有比例:share,来源:text(ref.旧档依据)};
  }
  function assetPreview(S,request){var st=state(S),basis=text(request.依据),included=num(request.原身价已计入金额,-1);if(!basis||included<0||included>num(st.未核身价))throw Error('请填写公开依据，原身价已计入金额须在待核金额范围内');var a=assetRef(S,{资产键:request.资产键,回执编号:request.回执编号,动作:'公开持有',旧档依据:basis,公开估值:obj(obj(obj(S.user).名下资产)[request.资产键]).估值});if(st.公开资产[a.key]||Object.values(st.公开资产).some(function(x){return x.名称===a.名称;}))throw Error('该资产已有公开记录，不能再次核对入账');return {类型:'旧资产核对',资产:a,依据:basis,原已计入:included,之前身价:num(obj(S.名望系统).对外身价),之后身价:Math.max(0,num(obj(S.名望系统).对外身价)+a.估值-included)};}
  function assetConfirm(S,request,expected){if(snapshot(S)!==expected)throw Error('名望数据已变化，请重新预览');var p=assetPreview(S,request),st=state(S),rep=clone(Object.keys(obj(S.名望系统)).length?S.名望系统:blank());st.公开资产[p.资产.key]=Object.assign({},p.资产,{状态:'公开持有',公开依据:p.依据,时间:stamp(S)});st.未核身价=Math.max(0,num(st.未核身价)-p.原已计入);rep.对外身价=p.之后身价;record(st,{编号:'asset-check.'+p.资产.key,类型:'旧资产核对',状态:'已结算',事实:p.资产.名称,来源:p.依据,名望变化:0,原因:'核对公开财富组成，没有重复累计旧身价',时间:stamp(S)});S.名望系统=rep;S.名望状态=st;return true;}
  function record(st,r){st.结算记录.push(r);st.结算记录=st.结算记录.slice(-20);}
  function factKey(value){
    return text(value,12000).normalize('NFKC').toLowerCase().replace(/\s+/g,'').replace(/[。.!！?？]+$/u,'');
  }
  function findOriginal(st,kind,facts,anchor,clarified){
    var fact=factKey(facts),quote=factKey(anchor),recent=new Map();
    st.结算记录.forEach(function(r){if(r.状态==='已结算'&&!recent.has(r.编号))recent.set(r.编号,r.事实);});
    var hits=Object.entries(st.去重摘要).filter(function(pair){
      var item=obj(pair[1]);
      if(item.类型!==kind||!pair[0].startsWith('event.')||(kind==='澄清'&&item.澄清对象!==clarified))return false;
      var savedFact=factKey(item.事实||recent.get(pair[0]));
      if(fact.length>=8&&savedFact===fact)return true;
      return quote.length>=10&&factKey(item.锚点)===quote&&(!savedFact||savedFact===fact);
    });
    if(hits.length>1)throw Error('有多条相同的公开事迹，请引用已保存的原事件编号');
    return hits[0]?.[0];
  }
  function sourceReceipt(st,S,e,reason){
    record(st,{编号:'rejected.'+hash(JSON.stringify(e)),状态:'需核对',类型:text(e.类型,40),事实:text(e.事实),来源:text(e.来源,240),名望变化:0,原因:reason,时间:stamp(S)});
  }
  function bindPending(incoming,st,S,ctx,floor){
    var previous=st.待处理事件.map(function(e){return JSON.stringify(e);}),bound=[];
    for(var raw of incoming){
      var e=obj(raw),index=previous.indexOf(JSON.stringify(raw)),saved=index>=0;
      if(saved)previous.splice(index,1);
      if(saved&&(e.来源楼层==='本轮'||!Number.isInteger(e.候选回复标识))){
        sourceReceipt(st,S,e,'来源待核对：旧的待处理事件缺少原回复或候选版本');continue;
      }
      var origin=e.来源楼层==='本轮'?floor:Number(e.来源楼层);
      if(Number.isInteger(origin)&&origin>=0&&origin<=floor){
        var swipe=origin===floor?ctx.swipe:ctx.readSource?.(origin)?.swipe;
        if(typeof ctx.readSource==='function'&&(!Number.isInteger(swipe)||e.候选回复标识!==undefined&&e.候选回复标识!==swipe)){
          sourceReceipt(st,S,e,'来源待核对：原回复已移除或候选版本已切换');continue;
        }
        e.来源楼层=origin;
        if(Number.isInteger(swipe))e.候选回复标识=swipe;
      }
      bound.push(e);
    }
    return bound;
  }
  function settle(S,before,ctx){ctx=ctx||{};before=before||S;var incoming=Array.isArray(obj(S.名望状态).待处理事件)?clone(S.名望状态.待处理事件):[];var st=state(before),rep=clone(Object.keys(obj(before.名望系统)).length?before.名望系统:blank());st.提示='';var now=decay(S,st,rep),floor=Number(ctx.floor);if(!Number.isInteger(floor)||floor<0){st.提示='消息楼层不可确认，暂停事件结算';derive(rep);S.名望系统=rep;S.名望状态=st;return;}
    if(st.预算.楼层!==floor)st.预算={楼层:floor,日常名望:0,圈层:zeroCircles(),里程碑:false};
    if(incoming.length>16){st.待处理事件=clone(state(before).待处理事件).slice(0,16);st.提示='候选队列超过16项，本轮候选未接收；请减少新增事件，原待处理项保留';derive(rep);S.名望系统=rep;S.名望状态=st;return;}
    incoming=bindPending(incoming,st,S,ctx,floor);st.待处理事件=incoming;
    if(st.基线.状态!=='已确认'){if(!incoming.length){st.提示='基线尚未确认，发生公开事件时将自动激活，也可在名望页手动核对';derive(rep);S.名望系统=rep;S.名望状态=st;return;}var autoId=st.基线.身份||(rep.公众形象&&rep.公众形象!=='籍籍无名'?rep.公众形象:'普通人');st.基线=Object.assign({},st.基线,{状态:'已确认',身份:autoId,依据:st.基线.依据||'剧情触发公开事件，自动激活默认基线（可随时在状态栏名望页更正）',确认编号:'auto.baseline.'+floor,名望初值:num(rep.全网名望,0)});}
    var remaining=[],queue=incoming.slice(0,8);remaining.push.apply(remaining,incoming.slice(8));if(incoming.length>8)st.提示='每轮最多处理8项，其余保留待处理';
    queue.forEach(function(raw){var savedState=clone(st),savedRep=clone(rep),e=obj(raw),id='',rejected='';try{
      var anchor=text(e.事实锚点,240),origin=e.来源楼层==='本轮'?floor:Number(e.来源楼层),scope=SCOPES.indexOf(e.传播范围),kind=normalizeKind(e.类型),facts=text(e.事实),source=text(e.来源,240),original=text(e.原事件,140),showoff=kind==='装逼打脸'?parseShowoffGrade(e.装逼评分!==undefined?e.装逼评分:e.装逼档位):null;if(!Number.isInteger(origin)||origin<0||origin>floor||!anchor||anchor.length<4||!facts||!source||!Object.prototype.hasOwnProperty.call(WEIGHTS,kind)||scope<0)throw Error('事件字段或来源楼层无效');
      var body=typeof ctx.readMessage==='function'?text(ctx.readMessage(origin),100000):'';if(!anchorMatchesBody(body,anchor))throw Error('事实锚点不在所指正文中');if(now===null){remaining.push(e);st.提示='剧情时间待核对，事件保留待处理';return;}var et=obj(e.剧情时间),minute=clock(et.日期,et.时间);if(minute===null||minute>now)throw Error('事件时间未知或晚于当前剧情');
      var key='event.'+origin+'.'+hash(anchor);if(original){if(!Object.prototype.hasOwnProperty.call(st.去重摘要,original))throw Error('原事件引用不存在');key=original;}
      var a=null,assetSkip='',ref=obj(e.资产引用),action=text(ref.动作,30);if(Object.keys(ref).length){try{if(!['公开持有','公开出售','公开赠与'].includes(action))throw Error('资产公开动作无效');a=assetRef(S,ref);if(action==='公开持有')key=a.key;else key=a.key+'.'+action+'.'+origin+'.'+hash(anchor);}catch(error){assetSkip=error.message;a=null;}}
      var clarified=text(e.澄清对象,140);
      if(!original&&!Object.prototype.hasOwnProperty.call(st.去重摘要,key)){
        try{original=findOriginal(st,kind,facts,anchor,clarified)||'';}catch(error){if(!a)throw error;original='';}
        if(original)key=original;
      }
      id=key;var prior=obj(st.去重摘要[key]);
      if(prior.锚点&&prior.锚点!==anchor&&!original&&key.indexOf('asset.')!==0&&key.indexOf('legacyasset.')!==0)throw Error('事件标识冲突，需核对');
      if(kind==='澄清'&&(!clarified||obj(st.去重摘要[clarified]).类型!=='争议'||e.倾向!=='正'))throw Error('澄清须引用已有争议并说明可信证据');
      if(scope===0){record(st,{编号:key,状态:'未结算',类型:kind,事实:facts,来源:source,原因:'私下事件没有公众奖励',时间:stamp(S),名望变化:0});return;}
      var affected=normalizeCircleList(e.圈层);if(!affected.length)throw Error('请指定实际知情圈层');var tendency=e.倾向;if(!['正','中','负'].includes(tendency))throw Error('舆论倾向无效');
      var hostileCircles=normalizeCircleList(e.抵触圈层,affected);
      var baseWeight=kind==='装逼打脸'&&showoff?showoff.weight:WEIGHTS[kind];
      var milestone=e.里程碑===true,marker=kind+'.'+scope,target=Math.round(baseWeight*[0,.25,.5,1,2,3][scope]);if(milestone){if(!['事业成果','作品成功','公益行动'].includes(kind)||scope<3||!text(e.里程碑依据)||st.里程碑[marker]&&st.里程碑[marker]!==key)throw Error('不符合首次重大成果条件');if(st.预算.里程碑&&!prior.里程碑)throw Error('本轮已有重大里程碑');target=[0,0,0,200,500,1000][scope];}
      if(prior.类型&&prior.类型!==kind)throw Error('同一事件不能改类别重新奖励');var maxScope=Math.max(num(prior.传播等级),scope),wanted=Math.max(0,target-num(prior.累计名望));if(scope<=num(prior.传播等级)&&Object.keys(prior).length)wanted=0;
      var gain=Math.min(wanted,milestone?1000:Math.max(0,60-num(st.预算.日常名望)));var nextCircles=Object.assign(zeroCircles(),obj(rep.圈层声望)),changes={},targets=obj(prior.圈层目标),sign=tendency==='负'?-1:tendency==='正'?1:0;
      var primary=prior.主圈层||Object.keys(targets)[0]||affected[0],circleWeight=Math.min(10,Math.round(4*[0,.25,.5,1,2,3][scope]));
      function applyCircle(k,s,isPrimary){
        var oldTarget=num(targets[k]),desired=s*(isPrimary?circleWeight:clamp(Math.round(circleWeight/2),1,3));
        if(s&&Math.sign(oldTarget)===s&&Math.abs(oldTarget)>Math.abs(desired))desired=oldTarget;
        var delta=scope>num(prior.传播等级)||!Object.keys(prior).length?desired-oldTarget:0;
        var used=num(st.预算.圈层[k]),applied=clamp(delta,-Math.max(0,10-used),Math.max(0,10-used)),old=num(nextCircles[k]);
        nextCircles[k]=clamp(old+applied,-100,100);changes[k]=nextCircles[k]-old;st.预算.圈层[k]=used+Math.abs(changes[k]);targets[k]=oldTarget+changes[k];
      }
      affected.forEach(function(k){applyCircle(k,sign,k===primary);});
      if(hostileCircles.length&&tendency==='正'){hostileCircles.forEach(function(k,idx){applyCircle(k,-1,idx===0);});}
      if(a){var assetBefore=clone(st.公开资产),worthBefore=num(rep.对外身价);try{var publicOld=obj(st.公开资产[a.key]);if(action==='公开持有'){if(st.未核身价>0&&!Object.keys(publicOld).length)throw Error('旧版身价仍有未核部分，请先在名望页核对该资产是否已计入，避免重复累计');if(publicOld.状态==='已处置')throw Error('已公开处置的资产不能通过旧回执再次曝光');if(Object.keys(publicOld).length&&scope<=num(prior.传播等级)){gain=0;}var next=Object.assign({},a,{状态:'公开持有',公开依据:source,时间:stamp(S)});st.公开资产[a.key]=next;rep.对外身价=Math.max(0,num(rep.对外身价)+a.估值-num(publicOld.估值));}else{if(!Object.keys(publicOld).length)throw Error('该资产尚无公开持有记录');if(publicOld.状态==='公开持有'){rep.对外身价=Math.max(0,num(rep.对外身价)-num(publicOld.估值));st.公开资产[a.key]=Object.assign({},publicOld,{估值:0,状态:'已处置',公开依据:source,时间:stamp(S)});}else gain=0;}}catch(error){assetSkip=error.message;st.公开资产=assetBefore;rep.对外身价=worthBefore;}}
      var actual=Math.min(gain,9999-num(rep.名望值));rep.名望值=clamp(num(rep.名望值)+actual,0,9999);rep.圈层声望=nextCircles;if(!milestone)st.预算.日常名望=num(st.预算.日常名望)+actual;else{st.预算.里程碑=true;st.里程碑[marker]=key;}
      st.去重摘要[key]={锚点:prior.锚点||anchor,来源楼层:prior.来源楼层===undefined?origin:prior.来源楼层,类型:kind,事实:prior.事实||facts,标题:prior.标题||text(e.标题,160),澄清对象:clarified||undefined,主圈层:primary,传播等级:maxScope,累计名望:num(prior.累计名望)+actual,圈层目标:targets,里程碑:milestone||!!prior.里程碑,装逼档位:(showoff&&showoff.grade)||prior.装逼档位||undefined,装逼评分:(showoff&&showoff.score!==null)?showoff.score:prior.装逼评分};
      if(scope>num(prior.传播等级)||!Object.keys(prior).length){var heatBoost=(kind==='装逼打脸'&&showoff&&scope>=2)?showoff.heatBoost:0,heat=clamp([0,20,40,60,80,100][scope]+heatBoost,0,100),isHotShowoff=kind==='装逼打脸'&&showoff&&(showoff.grade==='S'||showoff.grade==='SS')&&scope>=3&&heat>=70,newsLevel=(scope>=4||isHotShowoff)?'热搜':scope>=3?'都市媒体':scope===2?'短视频':'坊间传闻',news=(rep.近期舆论||[]).filter(function(x){return x.事件编号!==key;});news.push({事件编号:key,标题:text(e.标题,160)||facts.slice(0,80),层级:newsLevel,倾向:tendency,热度:heat,精确热度:heat,状态:'发酵中',时间:stamp(S),事件类型:kind,里程碑:milestone,装逼档位:(showoff&&showoff.grade)||undefined});rep.近期舆论=news.slice(-5);rep.公众形象=text(e.公众形象,180)||rep.公众形象;}
      var assetNote=assetSkip?'；身价未更新：'+text(assetSkip,120):'';
      var showoffNote=(kind==='装逼打脸'&&showoff&&showoff.grade)?'（装逼'+showoff.grade+'级'+(hostileCircles.length?'·双刃剑':'')+'）':'';
      record(st,{编号:key,状态:'已结算',类型:kind,事实:facts,来源:source,传播范围:e.传播范围,时间:stamp(S),名望变化:actual,圈层变化:changes,装逼档位:(showoff&&showoff.grade)||undefined,装逼评分:(showoff&&showoff.score!==null)?showoff.score:undefined,原因:(actual?'公开传播结算'+showoffNote:'重复传播或本轮额度已用完，未重复奖励')+assetNote,规则版本:VERSION});
    }catch(error){st=savedState;rep=savedRep;rejected=error.message;record(st,{编号:id||'rejected.'+hash(JSON.stringify(e)),状态:'需核对',类型:text(e.类型,40),事实:text(e.事实),来源:text(e.来源,240),名望变化:0,原因:rejected,时间:stamp(S)});}});
    st.待处理事件=remaining;derive(rep);S.名望系统=rep;S.名望状态=st;
  }
  function summary(S){var st=state(S),r=obj(S.名望系统);return {基线:st.基线,公开身份:st.公开身份,名望值:r.名望值,名望等级:r.名望等级,圈层声望:r.圈层声望,公众形象:r.公众形象,舆论热度:r.舆论热度,舆论倾向:r.舆论倾向,对外身价:r.对外身价,身价待核对:st.未核身价>0,时钟:st.时钟,提示:st.提示,近期结算:st.结算记录.slice(-5),已公开资产:st.公开资产};}
  function narrative(value){
    // Reasoning can mention literal protocol tags before the real story and patch.
    return String(value??'')
      .replace(/<(think(?:ing)?(?:[_-][\w-]+)?|analysis)(?:\s[^>]*)?>[\s\S]*?<\/\1\s*>/gi,'')
      .replace(/<UpdateVariable(?:\s[^>]*)?>[\s\S]*?<\/UpdateVariable\s*>/gi,'');
  }
  function contextClue(read,id,narrative){
    var clues=[];
    for(var floor=id;floor>=Math.max(0,id-3);floor--){
      try{
        var row=read(floor,{include_swipes:true})[0];
        if(row)clues.push(narrative(row.swipes?.[row.swipe_id]??row.message).slice(-2400));
      }catch(error){}
    }
    return clues.join('\n');
  }
  // 提示词投影瘦身：只改发给模型的副本，不动存档。
  function decodeKey(v){
    var s=String(v==null?'':v),i=0;
    while(i++<3&&/%[0-9A-Fa-f]{2}/.test(s)){try{var d=decodeURIComponent(s);if(d===s)break;s=d;}catch(e){break;}}
    return s;
  }
  function compactForPrompt(out){
    // 1) 在场角色的私密档案与长期档案逐字相同时，只展开在场那一份，避免同一份内容发两遍。
    var faces=obj(out.女性角色档案),present=obj(out.当前在场互动女性);
    Object.keys(present).forEach(function(name){
      var p=present[name],f=faces[name];
      if(!p||!f)return;
      if(!Object.prototype.hasOwnProperty.call(f,'私密档案')||!Object.prototype.hasOwnProperty.call(p,'私密档案'))return;
      if(JSON.stringify(f.私密档案)!==JSON.stringify(p.私密档案))return;
      f._私密档案='与当前在场互动女性同值，提示词只展开一份';
      delete f.私密档案;
    });
    // 2) 人物关系网只做展示：键解码成明文，端点换成姓名，去掉已消费的建档请求副本。
    var g=obj(out.人物关系网);
    if(Object.keys(g).length){
      var names={},nodes={},edges={};
      Object.keys(obj(g.节点)).forEach(function(k){var n=obj(g.节点[k]);names[k]=text(n.姓名,60)||decodeKey(k);nodes[decodeKey(k)]=n;});
      Object.keys(obj(g.关系)).forEach(function(k){
        var e=obj(g.关系[k]);
        edges[decodeKey(k)]={源:names[e.源]||decodeKey(e.源),目标:names[e.目标]||decodeKey(e.目标),类型:e.类型,方向:e.方向,类别:e.类别,说明:e.说明,来源:e.来源,状态:e.状态};
      });
      out.人物关系网={节点:nodes,关系:edges,初始化:obj(g.初始化),更新请求:obj(g.更新请求)};
    }
    return out;
  }
  function projection(S,clue){
    var out=clone(S),st=state(S),dedupe={},hint=factKey(clue),receipts=new Map();
    st.结算记录.forEach(function(r){if(r.状态==='已结算')receipts.set(r.编号,r);});
    var entries=Object.entries(st.去重摘要).reverse().map(function(pair){
      var item=obj(pair[1]),fact=item.事实||receipts.get(pair[0])?.事实||item.锚点;
      var match=0;
      if(hint){
        for(var phrase of [item.标题,fact,item.锚点]){
          var word=factKey(phrase);
          if(word.length>=4&&hint.includes(word))match=Math.max(match,100+word.length);
          else for(var i=0;i+6<=word.length;i+=3)if(hint.includes(word.slice(i,i+6)))match++;
        }
      }
      return {key:pair[0],item:item,fact:fact,match:match,recent:receipts.has(pair[0])};
    }).sort(function(a,b){return b.match-a.match||Number(b.recent)-Number(a.recent);});
    var size=2;
    for(var row of entries){
      var v=row.item,brief={类型:v.类型,标题:text(v.标题,45)||undefined,事实:text(row.fact,70),来源楼层:v.来源楼层,传播等级:v.传播等级,累计名望:v.累计名望};
      var length=Array.from(JSON.stringify({[row.key]:brief})).length;
      if(size+length>3800)break;
      Object.defineProperty(dedupe,row.key,{value:brief,enumerable:true});size+=length;
    }
    out.名望状态={版本:VERSION,基线:st.基线,公开身份:st.公开身份,缺失字段:st.缺失字段,待处理事件:st.待处理事件.slice(0,16),去重摘要:dedupe,结算记录:st.结算记录.slice(-5),时钟:st.时钟,提示:st.提示,未核身价:st.未核身价};return compactForPrompt(out);
  }
  function tierIndex(v){var n=num(v);var th=[0,50,200,500,1000,2000,4000,7000];for(var i=th.length-1;i>=0;i--)if(n>=th[i])return i;return 0;}
  function reactionProfile(repRaw,worldId){
    var r=obj(repRaw),val=clamp(num(r.名望值),0,9999),idx=tierIndex(val),wp=worldProfile(worldId||'modern');
    var tierName=wp.tiers[idx]||tier(val),tend=text(r.舆论倾向,16)||'中性',heat=clamp(num(r.舆论热度),0,100);
    var cs=Object.assign(zeroCircles(),obj(r.圈层声望)),pos=[],neg=[];
    CIRCLES.forEach(function(k){
      var v=clamp(num(cs[k]),-100,100),lbl=wp.circles[k]||k;
      if(v>=20)pos.push({key:k,label:lbl,val:v});
      else if(v<=-20)neg.push({key:k,label:lbl,val:v});
    });
    pos.sort(function(a,b){return b.val-a.val;});neg.sort(function(a,b){return a.val-b.val;});
    var isNegTend=tend==='负面'||tend==='争议',isHot=heat>=40;
    var bystander=idx===0?'视作生面孔，仅看眼前衣着与排场，不凭名气主动认人'
      :idx<=2?'偶有眼熟窃语，多数普通人仍按常规礼数接待'
      :idx<=4?(isNegTend?'容易被认出并暗中议论吃瓜，服务更谨慎客套但略带距离':'多数场合主动客气照拂、优先安排，常有羡慕打量')
      :(isNegTend?'出场即引围观偷拍与争议议论，服务方极力稳妥应付不敢怠慢':'极易一眼认出，引来围观惊叹、高规格接待与主动搭话');
    var snob=idx<=1?'易按生面孔轻视试探，保留公开打脸与反转空间'
      :idx<=3?'嘴硬前会先暗中打探底细，察觉来头后态度立刻收敛'
      :idx<=5?(isNegTend?'明面不敢轻易招惹，多改以阴阳怪气、借舆论暗讽或背后算计':'掂量分量后极少明面找茬，多转陪笑巴结或识趣退让')
      :'自带震慑气场，极少敢正面挑衅，冲突只来自真正高位对手或死敌';
    var peerPos=pos.length?pos.slice(0,2).map(function(x){return x.label+'(+'+x.val+')';}).join('、'):'';
    var peerNeg=neg.length?neg.slice(0,2).map(function(x){return x.label+'('+x.val+')';}).join('、'):'';
    var peer=peerPos&&peerNeg?(peerPos+'圈主动礼遇递帖；'+peerNeg+'圈明显戒备避嫌、严审条件')
      :peerNeg?(peerNeg+'圈普遍冷眼戒备、避嫌或设门槛，不因名气高就轻信合作')
      :peerPos?(peerPos+'圈认可度高，易获优先引荐与客套结交（仍按利益谈条件）')
      :(idx>=4?'听过名号会礼貌试探虚实，尚待实际利益与交情定深浅':'按常规陌生同行客套交往，不卑不亢');
    var authority=idx<=2?'尚未进入高层视野，仅按常规规矩办事'
      :idx<=4?(isNegTend&&isHot?'已入关注名单且风评敏感，高调举动易引来核查问询':'纳入常规备案关注，遇事按程序礼貌核实')
      :(isNegTend?'重点盯防对象，虽不轻率刁难但对违规越界高度警觉':'视为重要人物，先查明来意再表态，绝不按小角色敷衍');
    var strata=[
      {role:'普通路人/服务员',desc:bystander},
      {role:'势利眼/挑衅反派',desc:snob},
      {role:'同圈名流/权贵',desc:peer},
      {role:'高位大佬/官方',desc:authority}
    ];
    var summary='['+wp.metric+':'+tierName+'('+val+')|舆论:'+tend+'(热度'+heat+')'+(peerPos?'|受认可:'+peerPos:'')+(peerNeg?'|戒备:'+peerNeg:'')+'] '+
      '路人:'+bystander+'；势利眼:'+snob+'；同圈:'+peer+'；高层:'+authority+'。（仅影响初见印象、称呼姿态、接待规格与试探避让，严禁直接硬改个人好感或堕落值）';
    return {worldId:worldId||'modern',metric:wp.metric,tierIdx:idx,tierName:tierName,value:val,tendency:tend,heat:heat,posCircles:pos,negCircles:neg,strata:strata,promptSummary:summary};
  }
  return {version:VERSION,circles:CIRCLES,selectedCircles:selectedCircles,scopes:SCOPES,weights:WEIGHTS,showoffTiers:SHOWOFF_TIERS,parseShowoffGrade:parseShowoffGrade,worldProfile:worldProfile,reactionProfile:reactionProfile,clone:clone,obj:obj,blank:blank,legacy:legacy,state:state,prepare:prepare,clock:clock,derive:derive,tier:tier,preview:preview,confirm:confirm,assetPreview:assetPreview,assetConfirm:assetConfirm,snapshot:snapshot,settle:settle,summary:summary,narrative:narrative,contextClue:contextClue,projection:projection};
})();

var ThomasWorld = (function () {
  'use strict';
  var VERSION='2.0.0',LIMITS={active:3,observed:6,queue:16,process:8,receipts:30,factions:6,moves:6,context:6000};
  var own=function(o,k){return Object.prototype.hasOwnProperty.call(o,k);};
  function object(v){return v&&typeof v==='object'&&!Array.isArray(v)?v:{};}
  function clone(v){return JSON.parse(JSON.stringify(v));}
  function key(s){if(typeof s!=='string'||!s||s.length>180||['__proto__','constructor','prototype'].includes(s))throw Error('记录编号无效');return s;}
  function text(v,max,required){if(typeof v!=='string'||v.length>max||(required&&!v.trim()))throw Error('文字缺失或超过长度限制');return v;}
  function enumValue(v,values){if(!values.includes(v))throw Error('枚举值无效：'+String(v));return v;}
  function stable(v){if(Array.isArray(v))return '['+v.map(stable).join(',')+']';if(v&&typeof v==='object')return '{'+Object.keys(v).sort().map(function(k){return JSON.stringify(k)+':'+stable(v[k]);}).join(',')+'}';return JSON.stringify(v);}
  function hash(s){var n=2166136261;for(var i=0;i<s.length;i++)n=Math.imul(n^s.charCodeAt(i),16777619);return (n>>>0).toString(36);}
  function clock(date,time){return ThomasReputation.clock(date,time);}
  function blank(){return {版本:VERSION,时钟:{有效分钟:null,日期:'',时间:'',状态:'未初始化',说明:''},调度:{正文序号:0,事务:'',额度:{主呈现:0,播种:0,场外进展:0},上次主呈现:null},事件:{},事实索引:{},认知记录:{},势力态度:{},人物动向:{},榜单变动:{},待处理候选:[],处理回执:[],去重索引:{},迁移:{状态:'无需迁移',源版本:'',目标版本:VERSION,旧键映射:{},待核对项目:[],旧版留存:{}}};}
  function resolve(S,ref){if(!ref||!ref.引用值)return null;var types={世界事件:'事件',世界事实:'事实索引'};if(types[ref.引用类型])return object(S.世界运行)[types[ref.引用类型]]?.[ref.引用值]||null;var parts=String(ref.引用值).replace(/^\//,'').split('/').map(function(p){return p.replace(/~1/g,'/').replace(/~0/g,'~');}),cur=S;for(var p of parts){key(p);if(!cur||!own(cur,p))return null;cur=cur[p];}return cur;}
  function reference(r){r=object(r);enumValue(r.引用类型,['世界事件','世界事实','任务','约定','资产回执','名望事件','人物档案','迁移旧消息']);text(r.引用值,240,true);return clone(r);}
  function socialAnchor(body,anchor,name,S){
    if(anchor.includes(name))return anchor;
    var reason='引文未含目标全名，且同段无法唯一确认；请引用含目标全名的正文原句或紧邻语境（≤240字）';
    var paragraphs=String(body||'').split(/\r?\n\s*\r?\n|\r?\n|<[^>]*>/).map(function(p){return String(p||'').trim();}).filter(function(p){return p.includes(anchor);});
    if(!paragraphs.length)throw Error(reason);
    var others=new Set([...Object.keys(object(S.女性角色档案)),...Object.keys(object(S.男性角色档案)),...Object.keys(object(object(S.世界运行).势力态度))]);
    if(object(S.user).姓名)others.add(S.user.姓名);
    for(var e of Object.values(object(object(S.世界运行).事件)))for(var p of e.涉及方||[])if(p.名称)others.add(p.名称);
    for(var paragraph of paragraphs){
      var parts=paragraph.split(/([。！？!?]+)/),sents=[];
      for(var i=0;i<parts.length;i+=2){var seg=(parts[i]+(parts[i+1]||'')).trim();if(seg)sents.push(seg);}
      if(!sents.length)sents=[paragraph];
      var si=sents.findIndex(function(s){return s.includes(anchor);});
      if(si>=0){
        var cur=sents[si];
        if(cur.includes(name)){
          if(cur.length<=240)return cur;
          var ni=cur.indexOf(name),ai=cur.indexOf(anchor);
          var st=Math.min(ni,ai),ed=Math.max(ni+name.length,ai+anchor.length);
          if(ed-st<=240)return cur.slice(st,ed).trim();
        }
        if(si>0&&sents[si-1].includes(name)){
          var prev=sents[si-1],combo=prev+(prev.endsWith('”')||prev.endsWith('」')?'':'')+cur;
          var pNi=prev.lastIndexOf(name),cAi=combo.indexOf(anchor,prev.length-1);
          if(pNi>=0&&cAi>=0){
            var win=combo.slice(pNi,cAi+anchor.length).trim();
            var mid=win.slice(name.length,Math.max(name.length,win.length-anchor.length));
            if(win.length<=240&&![...others].some(function(other){return other!==name&&mid.includes(other);}))return win;
          }
        }
      }
      if(paragraph.includes(name)&&paragraph.length<=240){
        if(![...others].some(function(other){return other!==name&&paragraph.includes(other);}))return paragraph;
      }
    }
    throw Error(reason);
  }
  var ANCHOR_PUNCT=/[，,。.！!？?：:；;、（）()〔〕【】《》〈〉“”‘’"'\-—－…·~～]/,ANCHOR_SPACE=/^[\s\u3000]+$/;
  function anchorNorm(ch){var n=String(ch||'').normalize('NFKC');if(!n||ANCHOR_SPACE.test(n)||ANCHOR_PUNCT.test(n))return '';return n;}
  function findAnchor(body,anchor){
    if(typeof body!=='string'||typeof anchor!=='string'||!anchor)return null;
    var at=body.indexOf(anchor);if(at>=0)return {index:at,text:anchor};
    var chars=Array.from(body),norm=[],map=[],i,k;
    for(i=0;i<chars.length;i++){var n=anchorNorm(chars[i]);if(n){norm.push(n);map.push(i);}}
    var target=[];for(var ch of Array.from(anchor)){var t=anchorNorm(ch);if(t)target.push(t);}
    if(target.length<4)return null;
    for(var s=0;s+target.length<=norm.length;s++){
      var ok=true;for(k=0;k<target.length;k++)if(norm[s+k]!==target[k]){ok=false;break;}
      if(!ok)continue;
      var start=map[s],end=map[s+target.length-1];
      return {index:start,text:chars.slice(start,end+1).join('')};
    }
    return null;
  }
  function source(S,raw,ctx,socialTarget){
    var r=object(raw);if(r.来源类型!=='正文')throw Error('本阶段只接受有正文锚点的候选');var floor=r.来源楼层==='本轮'?ctx.floor:r.来源楼层;
    if(!Number.isInteger(floor)||floor<0||floor>ctx.floor)throw Error('来源楼层无效');var swipe=ctx.swipe;
    if(floor===ctx.floor&&r.候选回复标识!==undefined&&r.候选回复标识!==ctx.swipe)throw Error('来源候选已切换');
    if(floor!==ctx.floor){if(typeof ctx.readSource!=='function'||!Number.isInteger(r.候选回复标识))throw Error('历史来源必须核对候选回复标识');var old=ctx.readSource(floor);if(old?.swipe!==r.候选回复标识)throw Error('历史来源候选不匹配');swipe=old.swipe;}
    var anchor=text(r.原文锚点,240,true),body=ctx.readMessage(floor),found=findAnchor(body,anchor);if(!found)throw Error('来源锚点不在实际正文中；请引用第 '+floor+' 楼正文里的连续原句');anchor=found.text;
    if(socialTarget!==undefined)anchor=socialAnchor(body,anchor,key(socialTarget),S);
    return {来源类型:'正文',来源楼层:floor,候选回复标识:swipe,原文锚点:anchor,引用路径:'',剧情时间:{日期:String(S.日期||''),时间:String(S.时间||'')}};
  }
  function nextStep(raw,S){var n=clone(object(raw));text(n.说明,160,false);enumValue(n.触发方式,['时间','条件','时间且条件','待核对','无后续']);for(var field of ['最早有效分钟','截止有效分钟']){if(n[field]===undefined)n[field]=null;if(n[field]!==null&&!Number.isFinite(n[field]))throw Error('时间必须是有效分钟或null');}if(!Array.isArray(n.条件)||n.条件.length>6)throw Error('条件列表无效');for(var c of n.条件){enumValue(c.类型,['已确认剧情事实','任务状态','约定状态','资产回执','实际接触']);reference(c.目标引用);if(!['string','boolean','number'].includes(typeof c.预期值))throw Error('条件预期值无效');if(!resolve(S,c.目标引用))throw Error('条件引用不存在');}if(['时间','时间且条件'].includes(n.触发方式)&&n.最早有效分钟===null)throw Error('事件等待时间尚未确定');if(['条件','时间且条件'].includes(n.触发方式)&&!n.条件.length)throw Error('事件条件尚未确定');return n;}
  function event(raw,id,src,S){var e=clone(object(raw));e.编号=key(id);text(e.标题,40,true);enumValue(e.类型,['商业','媒体','官方','情感','人际','意外']);enumValue(e.来源类,['玩家后果','世界自主','手动采纳','旧档迁移']);if(e.来源类==='旧档迁移'||e.来源类==='手动采纳')throw Error('正文不能伪造迁移或手动确认');text(e.因果依据,160,true);text(e.当前事实,240,true);if(!Array.isArray(e.涉及方)||!e.涉及方.length||e.涉及方.length>6)throw Error('涉及方必须明确');for(var p of e.涉及方){enumValue(p.类型,['玩家','人物','组织','环境']);text(p.名称,80,true);}e.下一步=nextStep(e.下一步,S);e.阶段=enumValue(e.阶段,['酝酿','进行中']);e.优先级=enumValue(e.优先级,['高','中','低']);e.公开范围=enumValue(e.公开范围,['内部','相关人','圈内','公开']);e.后续归属='世界';e.父事件=e.父事件??null;if(e.父事件&&!own(object(S.世界运行).事件||{},key(e.父事件)))throw Error('父事件不存在');e.关联引用=e.关联引用||[];if(e.关联引用.length>6)throw Error('关联引用过多');for(var r of e.关联引用){reference(r);if(!resolve(S,r))throw Error('关联引用不存在');}e.创建依据=src;e.最新依据=src;e.首次可呈现序号=null;e.上次主呈现序号=null;e.结束摘要='';return e;}
  function ended(e){return ['已收束','已取消'].includes(e.阶段);}
  function expired(e,w){var cutoff=e.下一步.截止有效分钟;return e.后续归属==='世界'&&!['待核对','无后续'].includes(e.下一步.触发方式)&&Number.isFinite(cutoff)&&w.时钟.有效分钟>cutoff;}
  function counts(w){
    var out={active:0,observed:0,ended:0};
    for(var e of Object.values(w.事件)){
      if(ended(e))out.ended++;
      else if(e.后续归属==='世界'&&!expired(e,w)){
        if(e.下一步.触发方式==='待核对')out.observed++;
        else if(e.下一步.触发方式!=='无后续')out.active++;
      }
    }
    return out;
  }
  function capacity(w){var c=counts(w);for(var k of ['active','observed'])if(c[k]>LIMITS[k])throw Error('容量不足：'+k);}
  function eligible(e,w,S){if(ended(e)||expired(e,w)||e.后续归属!=='世界'||e.上次主呈现序号!==null||['待核对','无后续'].includes(e.下一步.触发方式))return false;var n=e.下一步,hasTime=['时间','时间且条件'].includes(n.触发方式);if(hasTime&&(w.时钟.状态!=='正常'||w.时钟.有效分钟<n.最早有效分钟))return false;return n.条件.every(function(c){var r=resolve(S,c.目标引用);return r!==null&&(c.类型==='任务状态'||c.类型==='约定状态'?r.状态===c.预期值:c.预期值===true);});}
  function ineligibleReason(e,w,S){
    if(ended(e))return '事件已收束或取消';
    if(expired(e,w))return '事件已过剧情截止时间，等结果';
    if(e.后续归属!=='世界')return '事件后续不归世界';
    if(e.上次主呈现序号!==null)return '已经主场景呈现过，等后续';
    if(e.下一步.触发方式==='无后续')return '事件设置为无后续';
    if(e.下一步.触发方式==='待核对')return '事件仍在等消息，应先更新下一步';
    var n=e.下一步,hasTime=['时间','时间且条件'].includes(n.触发方式);
    if(hasTime&&w.时钟.状态!=='正常')return '剧情时间待核对，不能按时间推进';
    if(hasTime&&w.时钟.有效分钟<n.最早有效分钟)return '还没到最早生效时间';
    if(!eligible(e,w,S))return '触发条件尚未满足';
    return '未满足推进资格';
  }
  function eventStatus(e,w,S){
    if(ended(e))return e.阶段;
    if(expired(e,w))return '已过期，等结果';
    if(e.后续归属!=='世界'||e.下一步.触发方式==='无后续')return '仅作记录';
    if(e.上次主呈现序号!==null)return '等后续';
    return eligible(e,w,S)?'可推进':e.下一步.触发方式==='待核对'?'等消息':'等时间或条件';
  }
  function queue(w,S){if(w.版本!==VERSION)return [];var seq=w.调度.正文序号,priority={高:2,中:1,低:0};return Object.values(w.事件).filter(function(e){return eligible(e,w,S);}).sort(function(a,b){var ad=a.下一步.截止有效分钟??Infinity,bd=b.下一步.截止有效分钟??Infinity;if(ad!==bd)return ad-bd;var age=function(e){return Math.min(2,priority[e.优先级]+Math.floor((seq-(e.首次可呈现序号??seq))/3));};return age(b)-age(a)||(a.首次可呈现序号??seq)-(b.首次可呈现序号??seq)||a.编号.localeCompare(b.编号);}).map(function(e){return e.编号;});}
  function receipt(w,c,status,reason,id){w.处理回执.push({候选编号:String(c.候选编号||''),目标编号:id||String(c.目标编号||''),结果:status,原因:reason});w.处理回执=w.处理回执.slice(-LIMITS.receipts);}
  function socialBasis(w,data,src,S,name){
    if(!src.原文锚点.includes(name))throw Error('来源锚点须包含目标完整姓名或组织名；请引用「目标全名＋具体行动」的正文原句（≤240字）');
    var ref=data.关联事件??null;if(ref!==null&&!own(w.事件,key(ref)))throw Error('关联事件不存在');
    return {关联事件:ref,最新依据:clone(src),更新时间:{日期:String(S.日期||''),时间:String(S.时间||''),有效分钟:w.时钟.状态==='正常'?w.时钟.有效分钟:null}};
  }
  function movement(w,id,data,src,S){
    id=key(id);var old=object(w.人物动向[id]),exists=own(w.人物动向,id),names=['女性角色档案','男性角色档案'].filter(function(k){return own(object(S[k]),id);});
    if(!names.length){
      var actMap={当前在场互动女性:'女性角色档案',当前在场互动男性:'男性角色档案'};
      names=['当前在场互动女性','当前在场互动男性'].filter(function(k){return own(object(S[k]),id);}).map(function(k){return actMap[k];});
    }
    if(!names.length)throw Error('人物动向必须引用已有长期人物档案');
    var escId=id.replace(/~/g,'~0').replace(/\//g,'~1'),paths=names.map(function(k){return '/'+k+'/'+escId;}),rawPath=data.档案引用,path=typeof rawPath==='string'?rawPath.trim():rawPath;
    if(path===undefined||path===null||path===''){if(paths.length===1)path=paths[0];}
    else if(typeof path==='string'){
      if(path===id){if(paths.length===1)path=paths[0];}
      else{
        path=path.replace(/^当前在场互动女性([/.])/,'女性角色档案$1').replace(/^\/当前在场互动女性\//,'/女性角色档案/').replace(/^当前在场互动男性([/.])/,'男性角色档案$1').replace(/^\/当前在场互动男性\//,'/男性角色档案/');
        if(!path.startsWith('/')){
          if(/^(?:女性角色档案|男性角色档案)\./.test(path))path='/'+path.replace('.','/');
          else if(/^(?:女性角色档案|男性角色档案)\//.test(path))path='/'+path;
        }
        if(!paths.includes(path)&&paths.length===1&&(path==='/女性角色档案/'+escId||path==='/男性角色档案/'+escId||path.endsWith('/'+escId)||path.endsWith('/'+id)))path=paths[0];
      }
    }
    if(!paths.includes(path))throw Error('人物档案引用不匹配或同名档案待核对');
    if(own(object(object(S.user).班底),id)&&!exists)throw Error('该角色仍在 /user/班底：请先在同轮离职/辞任并 remove 班底条目，再登记人物动向；在册期间用班底面板追踪');
    var state=enumValue(data.状态,['有效','待核对','已失效']);
    if(!exists&&state==='已失效')throw Error('不能为不存在的动向登记失效');
    var startsTracking=state!=='已失效'&&(!exists||old.状态==='已失效');
    if(startsTracking&&Object.values(w.人物动向).filter(function(m){return m.状态!=='已失效';}).length>=LIMITS.moves)throw Error('容量不足：人物动向');
    if(startsTracking&&(w.调度.额度.新增动向||0)>=1)throw Error('本轮新增人物动向额度已用完');
    var basis=socialBasis(w,data,src,S,id),out={...clone(old),档案引用:path};
    for(var field of ['去向','正在做','意图','可能登场'])out[field]=text(data[field],160,field==='去向'||field==='正在做');
    out.状态=state==='有效'&&basis.更新时间.有效分钟===null?'待核对':state;
    w.人物动向[id]=Object.assign(out,basis);if(startsTracking)w.调度.额度.新增动向=(w.调度.额度.新增动向||0)+1;
  }
  function faction(w,id,data,src,S){
    id=key(id);var old=object(w.势力态度[id]),exists=own(w.势力态度,id);
    if(!exists&&Object.keys(w.势力态度).length>=LIMITS.factions)throw Error('容量不足：组织态度');
    var requested=data.对user态度;if(typeof requested!=='number'||!Number.isFinite(requested)||requested<-100||requested>100)throw Error('组织态度须为-100到100的有限数值');
    var bases=w.调度.组织态度基准;if(!own(bases,id))bases[id]=0;
    var base=bases[id],value=Math.max(-100,Math.min(100,Math.max(base-15,Math.min(base+15,requested)))),basis=socialBasis(w,data,src,S,id);
    w.势力态度[id]=Object.assign(clone(old),{类型:text(data.类型,40,true),对user态度:value,关注点:text(data.关注点,160,false),最近动作:text(data.最近动作,240,true)},basis);
  }
  function apply(w,c,S,ctx){var src=c.来源依据,op=enumValue(c.操作种类,['新建事件','更新事件事实','更新下一步','收束事件','取消事件','登记重要结果','登记人物动向','更新组织态度']),id=c.目标编号;
    var signature=stable({source:{floor:src.来源楼层,swipe:src.候选回复标识,anchor:src.原文锚点},op:op,target:id||'',data:c.提交内容}),operation='op.'+hash(signature),prior=w.去重索引[operation];if(prior){if(prior.指纹!==signature)throw Error('去重标识冲突');receipt(w,c,'重复跳过','同一操作已经保存',prior.目标编号);return;}
    var data=object(c.提交内容),e;
    if(op==='新建事件'){if(w.调度.额度.播种>=1)throw Error('本轮新增事件额度已用完');id='world.'+src.来源楼层+'.'+src.候选回复标识+'.'+hash(signature);if(own(w.事件,id))throw Error('事件编号冲突');S.世界运行=w;w.事件[id]=event(data,id,src,S);w.调度.额度.播种++;}
    else if(op==='登记人物动向'){movement(w,id,data,src,S);}
    else if(op==='更新组织态度'){faction(w,id,data,src,S);}
    else if(op==='登记重要结果'){id=key(id);if(!own(w.事件,id))throw Error('结果所属事件不存在');text(data.事实摘要,160,true);var factId='fact.'+id+'.'+hash(data.事实摘要);if(own(w.事实索引,factId))throw Error('重要结果已经存在');w.事实索引[factId]={编号:factId,主体:clone(w.事件[id].涉及方),事实摘要:data.事实摘要,来源事件:id,来源依据:src,有效状态:'有效',更正事实:null};}
    else {id=key(id);e=w.事件[id];if(!e)throw Error('目标事件不存在');if(['已收束','已取消'].includes(e.阶段))throw Error('结束事件不能重新开始');
      if(op==='更新事件事实'){text(data.当前事实,240,true);if(data.标题!==undefined)text(data.标题,40,true);if(data.呈现方式==='主场景'){if(w.调度.额度.主呈现>=1)throw Error('本轮主场景额度已用完');if(!eligible(e,w,S))throw Error('事件尚未具备呈现资格：'+ineligibleReason(e,w,S));w.调度.额度.主呈现++;w.调度.上次主呈现=id;e.上次主呈现序号=w.调度.正文序号;}else{if(data.呈现方式!=='场外进展')throw Error('呈现方式无效');if(w.调度.额度.场外进展>=2)throw Error('本轮场外进展额度已用完');if(!eligible(e,w,S))throw Error('场外进展尚未具备推进资格：'+ineligibleReason(e,w,S));w.调度.额度.场外进展++;}e.阶段='进行中';e.当前事实=data.当前事实;if(data.标题!==undefined)e.标题=data.标题;}
      if(op==='更新下一步'){e.下一步=nextStep(data,S);e.首次可呈现序号=null;e.上次主呈现序号=null;}
      if(op==='收束事件'||op==='取消事件'){text(data.结束摘要,160,true);e.阶段=op==='收束事件'?'已收束':'已取消';e.结束摘要=data.结束摘要;e.后续归属='结束';}
      e.最新依据=src;
    }
    capacity(w);w.去重索引[operation]={指纹:signature,目标编号:id,来源事务:ctx.transaction};receipt(w,c,'已应用','来源校验和保存计算通过',id);
  }
  function groups(list){var ids=new Map();list.forEach(function(c,i){var id=key(c.候选编号);if(ids.has(id))throw Error('候选编号重复');ids.set(id,i);});var seen=new Set(),out=[];for(var i=0;i<list.length;i++){if(seen.has(i))continue;var component=new Set([i]),changed=true;while(changed){changed=false;list.forEach(function(c,j){var deps=c.依赖候选编号||[];if(!Array.isArray(deps))throw Error('依赖列表无效');deps.forEach(function(d){if(!ids.has(d))throw Error('依赖候选不存在');var n=ids.get(d);if(component.has(j)||component.has(n)){if(!component.has(j)||!component.has(n))changed=true;component.add(j);component.add(n);}});});}var pending=[...component],ordered=[],done=new Set();while(pending.length){var at=pending.findIndex(function(j){return (list[j].依赖候选编号||[]).every(function(d){return done.has(d);});});if(at<0)throw Error('候选依赖形成循环');var index=pending.splice(at,1)[0];done.add(list[index].候选编号);ordered.push(list[index]);seen.add(index);}out.push(ordered);}return out;}
  function settle(S,before,ctx){var incoming=clone(Array.isArray(object(S.世界运行).待处理候选)?S.世界运行.待处理候选:[]),old=object(before?.世界运行);if(old.版本!==VERSION){S.世界运行=clone(old);return {paused:'旧档尚未预览迁移'};}var w=clone(old);S.世界运行=w;if(!ctx||!Number.isInteger(ctx.floor)||!Number.isInteger(ctx.swipe)||typeof ctx.readMessage!=='function'){receipt(w,{},'待核对','无法确认正文楼层或候选回复');return {paused:'缺少来源上下文'};}
    ctx={...ctx,transaction:ctx.floor+'.'+ctx.swipe};if(w.调度.事务!==ctx.transaction){w.调度.事务=ctx.transaction;w.调度.正文序号++;w.调度.额度={主呈现:0,播种:0,场外进展:0,新增动向:0};w.调度.组织态度基准=Object.fromEntries(Object.entries(w.势力态度).map(function(entry){return [entry[0],entry[1].对user态度];}));}
    if(!w.调度.组织态度基准)w.调度.组织态度基准=Object.fromEntries(Object.entries(w.势力态度).map(function(entry){return [entry[0],entry[1].对user态度];}));
    var now=clock(S.日期,S.时间);if(now===null||w.时钟.有效分钟!==null&&now<w.时钟.有效分钟){w.时钟.状态='待核对';w.时钟.说明=now===null?'剧情日期或时间无法解析':'同一分支剧情时间倒退';}else w.时钟={有效分钟:now,日期:String(S.日期),时间:String(S.时间),状态:'正常',说明:''};
    if(incoming.length>LIMITS.queue){var dropped=incoming.length-LIMITS.queue;incoming=incoming.slice(-LIMITS.queue);receipt(w,{},'待核对','候选队列超过16项：已丢弃最旧的'+dropped+'条并保留最新16条，请核对后补交');}
    var batch;try{batch=groups(incoming);}catch(error){w.待处理候选=clone(old.待处理候选);receipt(w,{},'拒绝',error.message);return {paused:error.message};}var remaining=[],processed=0;
    var previous=new Set(old.待处理候选.map(stable));
    for(var group of batch){
      var bound;
      try{
        bound=group.map(function(c){
          var saved=previous.has(stable(c)),raw=object(c.来源依据);
          if(saved&&(raw.来源楼层==='本轮'||!Number.isInteger(raw.候选回复标识)))throw Error('来源待核对：旧的待处理事件缺少原回复或候选版本');
          var src=source(S,raw,ctx,['登记人物动向','更新组织态度'].includes(c.操作种类)?c.目标编号:undefined);
          if(saved&&raw.剧情时间)src.剧情时间=raw.剧情时间;
          return {...c,来源依据:src};
        });
      }catch(error){
        for(var rejected of group)receipt(w,rejected,error.message.startsWith('来源待核对')?'待核对':'拒绝',error.message);
        continue;
      }
      if(bound.length>LIMITS.process){for(var rejected of bound)receipt(w,rejected,'拒绝','同组操作超过单轮处理上限');continue;}
      if(processed+bound.length>LIMITS.process){remaining.push(...bound);continue;}
      processed+=bound.length;
      var draft=clone(w);S.世界运行=draft;
      try{for(var c of bound)apply(draft,c,S,ctx);w=draft;}
      catch(error){
        var deferred=/容量不足|额度已用完/.test(error.message);
        for(var rejected of bound)receipt(w,rejected,deferred?'待核对':'拒绝',error.message);
        if(deferred){remaining.push(...bound);if(/容量不足/.test(error.message))processed-=bound.length;}
      }
      S.世界运行=w;
    }
    w.待处理候选=remaining;for(var e of Object.values(w.事件))if(eligible(e,w,S)&&e.首次可呈现序号===null)e.首次可呈现序号=w.调度.正文序号;return {processed:processed,remaining:remaining.length};
  }
  function socialView(table){return Object.entries(table).map(function(entry){return Object.assign({名称:entry[0]},clone(entry[1]));});}
  function recent(a,b){return (b.最新依据?.来源楼层??-1)-(a.最新依据?.来源楼层??-1);}
  function view(w,S){
    if(w?.版本!==VERSION)return {legacy:true,events:[],facts:[],queue:[],message:'这是旧版世界记录，请继续使用V1.3.10；迁移预览将在后续阶段开放。'};
    return {legacy:false,events:Object.values(w.事件).sort(recent).map(function(e){return {...clone(e),状态提示:eventStatus(e,w,S)};}),facts:clone(Object.values(w.事实索引)),
      factions:socialView(w.势力态度),moves:socialView(w.人物动向).sort(recent),queue:queue(w,S),clock:clone(w.时钟),pending:w.待处理候选.length,receipts:clone(w.处理回执.slice(-8)),counts:counts(w)};
  }
  function project(S){
    var w=object(S.世界运行);
    if(w.版本!==VERSION)return {版本:'旧版待迁移',提示:'旧版世界仅保留，不推进；请使用V1.3.10或等待迁移入口'};
    var events=Object.values(w.事件).sort(recent), due=queue(w,S), late=events.filter(function(e){return !ended(e)&&expired(e,w);});
    var out={版本:VERSION,时钟:w.时钟,事件:[],可呈现建议:due.slice(0,1),待确认结果:late.slice(0,2).map(function(e){return e.编号;}),相关结果:[],近期结果:[],势力态度:{},人物动向:{},待处理候选:[],近期回执:[]};
    function add(field,item,key){
      if(key===undefined)out[field].push(item);else Object.defineProperty(out[field],key,{value:item,enumerable:true,configurable:true});
      if(Array.from(JSON.stringify(out)).length<=LIMITS.context)return true;
      if(key===undefined)out[field].pop();else delete out[field][key];
      return false;
    }
    function clip(value,n){return Array.from(String(value??'')).slice(0,n).join('');}
    function eventBrief(e){
      var n=e.下一步;
      return {编号:e.编号,标题:e.标题,阶段:e.阶段,状态提示:eventStatus(e,w,S),公开范围:e.公开范围,当前事实:clip(e.当前事实,100),因果依据:clip(e.因果依据,65),
        涉及方:e.涉及方.slice(0,3).map(function(p){return clip(p.名称,32);}),来源:clip(e.最新依据?.原文锚点,55),
        下一步:{说明:clip(n.说明,65),触发方式:n.触发方式,最早有效分钟:n.最早有效分钟,截止有效分钟:n.截止有效分钟}};
    }
    var urgent=out.可呈现建议.concat(out.待确认结果);
    urgent.forEach(function(id){add('事件',eventBrief(w.事件[id]));});
    w.待处理候选.slice(0,8).forEach(function(c){add('待处理候选',{候选编号:clip(c.候选编号,50),操作种类:c.操作种类,目标编号:clip(c.目标编号||c.提交内容?.标题,65)});});
    var others=due.slice(1).map(function(id){return w.事件[id];}).concat(events.filter(function(e){return !ended(e)&&!due.includes(e.编号)&&!expired(e,w)&&e.下一步.触发方式!=='无后续';}));
    others.forEach(function(e){
      add('事件',{编号:e.编号,标题:e.标题,状态提示:eventStatus(e,w,S),当前事实:clip(e.当前事实,55),下一步:{说明:clip(e.下一步.说明,45)}});
    });
    var visible=new Set(out.事件.map(function(e){return e.编号;}));
    Object.values(w.事实索引).filter(function(f){return visible.has(f.来源事件);}).slice(-6).forEach(function(f){add('相关结果',{编号:f.编号,事实摘要:clip(f.事实摘要,85),来源事件:f.来源事件,有效状态:f.有效状态});});
    events.filter(ended).slice(0,3).forEach(function(e){add('近期结果',{编号:e.编号,标题:e.标题,阶段:e.阶段,结束摘要:clip(e.结束摘要,85)});});
    socialView(w.势力态度).sort(recent).forEach(function(f){add('势力态度',{对user态度:f.对user态度,关注点:clip(f.关注点,45),最近动作:clip(f.最近动作,70)},f.名称);});
    socialView(w.人物动向).filter(function(m){return m.状态!=='已失效';}).sort(recent).forEach(function(m){add('人物动向',{状态:m.状态,去向:clip(m.去向,45),正在做:clip(m.正在做,65),可能登场:clip(m.可能登场,45)},m.名称);});
    w.处理回执.slice(-5).forEach(function(r){add('近期回执',{候选编号:clip(r.候选编号,55),目标编号:clip(r.目标编号,70),结果:r.结果,原因:clip(r.原因,55)});});
    return clone(out);
  }
  return {version:VERSION,limits:LIMITS,blank:blank,clone:clone,stable:stable,hash:hash,clock:clock,event:event,nextStep:nextStep,resolve:resolve,counts:counts,eligible:eligible,queue:queue,settle:settle,view:view,project:project};
})();

// Pure, idempotent compatibility preparation shared by Schema and saved-data migration.
var ThomasProfileCompat = (function () {
  const object = v => !!v && typeof v === 'object' && !Array.isArray(v);
  const copy = v => JSON.parse(JSON.stringify(v));
  const text = v => typeof v === 'string' ? v.trim() : '';
  function stage(v) {
    const s = text(v).toLowerCase();
    return ({正常:'normal',赤裸:'nude',裸体:'nude',事后:'aftermath'})[s] || s;
  }
  function amount(v) {
    const n = Number(v);
    return Number.isFinite(n) ? Math.max(0, Math.min(10, n)) : 0;
  }
  function append(holder, key, value) {
    value = text(value); if (!value) return;
    const old = text(holder[key]);
    if (!old.includes(value)) holder[key] = old ? old + '；' + value : value;
  }
  function role(raw, archive) {
    if (!object(raw)) return raw;
    const legacy = ['外貌','服饰','特殊标记', ...(archive ? ['外貌描写','衣着'] : ['立绘状态'])];
    const oldFill = object(raw.私密档案) && raw.私密档案.子宫填充度 !== undefined;
    if (!oldFill && !legacy.some(k => raw[k] !== undefined)) return raw;
    const out = copy(raw);
    if (archive) {
      for (const [source,target] of [['外貌','外貌基础档案'],['外貌描写','外貌基础档案'],['服饰','衣着基准']]) {
        if (!text(out[source])) continue;
        if (!object(out[target])) out[target] = {};
        append(out[target], '整体描述', out[source]); delete out[source];
      }
      if (object(out.衣着)) {
        if (!object(out.衣着基准)) out.衣着基准 = {};
        for (const [key,value] of Object.entries(out.衣着)) {
          if (!text(value)) continue;
          if (['上装','下装','内衣','内裤','袜子','鞋子','配饰'].includes(key) && !text(out.衣着基准[key])) out.衣着基准[key] = value;
          else append(out.衣着基准, '整体描述', key + '：' + value);
          delete out.衣着[key];
        }
        if (!Object.keys(out.衣着).length) delete out.衣着;
      }
      if (text(out.特殊标记)) {
        if (!object(out.外貌基础档案)) out.外貌基础档案 = {};
        append(out.外貌基础档案, '身体特征', '特殊标记：' + out.特殊标记); delete out.特殊标记;
      }
    } else {
      if (text(out.外貌)) { if (!text(out.外貌描写)) out.外貌描写 = out.外貌; delete out.外貌; }
      if (text(out.服饰)) {
        if (!object(out.衣着)) out.衣着 = {};
        if (!['上装','下装','配饰'].some(k => text(out.衣着[k]))) out.衣着.上装 = out.服饰;
        delete out.服饰;
      }
      if (text(out.特殊标记)) { append(out, '外貌描写', '特殊标记：' + out.特殊标记); delete out.特殊标记; }
      if (!text(out.立绘) && ['normal','nude','aftermath'].includes(stage(out.立绘状态))) out.立绘 = stage(out.立绘状态);
    }
    if (oldFill) {
      const p = out.私密档案, present = p.子宫填充毫升 !== undefined && p.子宫填充毫升 !== null && p.子宫填充毫升 !== '' && Number.isFinite(Number(p.子宫填充毫升));
      if (!present && Number.isFinite(Number(p.子宫填充度))) p.子宫填充毫升 = amount(Number(p.子宫填充度) / 10);
      if (present || p.子宫填充毫升 !== undefined) delete p.子宫填充度;
    }
    return out;
  }
  function prepare(stat) {
    if (!object(stat)) return stat;
    let out = stat;
    for (const root of ['当前在场互动女性','当前在场互动男性','女性角色档案','男性角色档案']) {
      if (!object(stat[root])) continue;
      for (const [name,raw] of Object.entries(stat[root])) {
        const next = role(raw, root === '女性角色档案' || root === '男性角色档案');
        if (next === raw) continue;
        if (out === stat) out = {...stat};
        if (out[root] === stat[root]) out[root] = {...stat[root]};
        out[root][name] = next;
      }
    }
    // Inherit the other copy's known amount before Schema supplies its default zero.
    const current = object(out.当前在场互动女性) ? out.当前在场互动女性 : {};
    const archives = object(out.女性角色档案) ? out.女性角色档案 : {};
    const valid = v => v !== undefined && v !== null && v !== '' && Number.isFinite(Number(v));
    for (const name of new Set([...Object.keys(current), ...Object.keys(archives)])) {
      const a = current[name]?.私密档案?.子宫填充毫升, b = archives[name]?.私密档案?.子宫填充毫升;
      if (valid(a) === valid(b)) continue;
      const root = valid(a) ? '女性角色档案' : '当前在场互动女性';
      if (!object(out[root]?.[name])) continue;
      if (out === stat) out = {...stat};
      if (out[root] === stat[root]) out[root] = {...stat[root]};
      const target = copy(out[root][name]);
      if (!object(target.私密档案)) target.私密档案 = {};
      target.私密档案.子宫填充毫升 = amount(valid(a) ? a : b);
      out[root][name] = target;
    }
    return out;
  }
  return {prepare,stage,amount};
})();

(() => {
  const MIGRATION_VERSION = '3.0.8';
  const SCRIPT_FALLBACK_ID = 'shenhao-stat-data-migration-v306';

  const isPlainObject = value => value && typeof value === 'object' && !Array.isArray(value);
  const cloneData = value => {
    try {
      return JSON.parse(JSON.stringify(value ?? {}));
    } catch (error) {
      console.warn('[都市神壕 变量迁移] clone failed:', error);
      return {};
    }
  };

  const scriptId = () => {
    try {
      if (typeof getScriptId === 'function') return getScriptId() || SCRIPT_FALLBACK_ID;
    } catch (_) {}
    return SCRIPT_FALLBACK_ID;
  };

  const readScriptState = () => {
    try {
      if (typeof getVariables === 'function') {
        const raw = getVariables({ type: 'script', script_id: scriptId() });
        return isPlainObject(raw) ? raw : {};
      }
    } catch (error) {
      console.warn('[都市神壕 变量迁移] read state failed:', error);
    }
    return {};
  };

  const writeScriptState = patch => {
    try {
      if (typeof replaceVariables !== 'function') return;
      replaceVariables({
        ...readScriptState(),
        ...(patch || {}),
      }, { type: 'script', script_id: scriptId() });
    } catch (error) {
      console.warn('[都市神壕 变量迁移] write state failed:', error);
    }
  };

  const ensureObject = (holder, key) => {
    if (!isPlainObject(holder[key])) holder[key] = {};
    return holder[key];
  };

  const asNumber = (value, fallback = 0) => {
    const num = Number(value);
    return Number.isFinite(num) ? num : fallback;
  };

  const firstText = (...values) => {
    for (const value of values) {
      if (value === undefined || value === null) continue;
      const text = String(value).trim();
      if (text) return text;
    }
    return '';
  };

  // Additive defaults only. Character preferences are authored by the model on appearance.
  function migrateContraceptionProfiles(stat, reasons) {
    const current=isPlainObject(stat.当前在场互动女性)?stat.当前在场互动女性:{};
    const archives=isPlainObject(stat.女性角色档案)?stat.女性角色档案:{};
    const unknown=v=>v===undefined||v===null||v===''||v==='未知';
    const states=['未知','未使用','有效使用','失败或破损','已事后补救'];
    const scalarKeys=['避孕手段','内射态度','内射接受条件','生育意愿'];
    const useDefaults={方式:'未知',状态:'未知',确认时间:''};
    for(const name of new Set([...Object.keys(current),...Object.keys(archives)])) {
      const roles=[current[name],archives[name]].filter(isPlainObject);
      const originals=roles.map(role=>isPlainObject(role.私密档案)?cloneData(role.私密档案):{});
      roles.forEach((role,index)=>{
        if(role.私密档案==null)role.私密档案={};
        if(!isPlainObject(role.私密档案))return;
        const p=role.私密档案,other=originals[1-index]||{};
        let changed=false;
        for(const key of scalarKeys) {
          if(!unknown(p[key]))continue;
          const inherited=typeof other[key]==='string'&&!unknown(other[key])?other[key]:'未知';
          if(p[key]!==inherited){p[key]=inherited;changed=true;}
        }
        if(!isPlainObject(p.避孕使用情况)) {
          if(p.避孕使用情况!=null){if(changed)reasons.push('女性档案.'+name+' 补齐避孕与态度字段');return;}
          p.避孕使用情况={};changed=true;
        }
        const use=p.避孕使用情况,otherUse=isPlainObject(other.避孕使用情况)?other.避孕使用情况:{};
        // Never combine a state/time from a different known method or confirmation.
        const compatible=(unknown(use.方式)||unknown(otherUse.方式)||use.方式===otherUse.方式)
          &&(unknown(use.确认时间)||unknown(otherUse.确认时间)||use.确认时间===otherUse.确认时间)
          &&(unknown(use.状态)||unknown(otherUse.状态)||use.状态===otherUse.状态);
        for(const [key,fallback] of Object.entries(useDefaults)) {
          if(!unknown(use[key]))continue;
          const candidate=compatible?otherUse[key]:undefined;
          const inherited=typeof candidate==='string'&&!unknown(candidate)&&(key!=='状态'||states.includes(candidate))?candidate:fallback;
          if(use[key]!==inherited){use[key]=inherited;changed=true;}
        }
        if(changed)reasons.push('女性档案.'+name+' 补齐避孕与态度字段');
      });
    }
  }

  function migrateStatData(stat) {
    if (!isPlainObject(stat)) return { changed: false, reasons: [] };
    const reasons = [];
    const prepared = ThomasProfileCompat.prepare(stat);
    if (prepared !== stat) { Object.assign(stat, prepared); reasons.push("旧档外观与旧字段归一，保留原文"); }
    const uterusRoots = ['当前在场互动女性', '女性角色档案'];
    const currentWomen = isPlainObject(stat.当前在场互动女性) ? stat.当前在场互动女性 : {};
    const archivedWomen = isPlainObject(stat.女性角色档案) ? stat.女性角色档案 : {};
    const uterusNames = new Set([...Object.keys(currentWomen), ...Object.keys(archivedWomen)]);
    uterusNames.forEach(name => {
      const current = isPlainObject(currentWomen[name]) ? currentWomen[name] : null;
      const archive = isPlainObject(archivedWomen[name]) ? archivedWomen[name] : null;
      const currentPrivate = current && isPlainObject(current.私密档案) ? current.私密档案 : null;
      const archivePrivate = archive && isPlainObject(archive.私密档案) ? archive.私密档案 : null;
      const raw = [currentPrivate?.子宫填充毫升, archivePrivate?.子宫填充毫升, currentPrivate?.子宫填充度 !== undefined ? asNumber(currentPrivate.子宫填充度, 0) / 10 : undefined, archivePrivate?.子宫填充度 !== undefined ? asNumber(archivePrivate.子宫填充度, 0) / 10 : undefined].find(value => value !== undefined && Number.isFinite(Number(value)));
      const next = ThomasProfileCompat.amount(raw);
      [current, archive].forEach((role, index) => {
        if (!role) return;
        const profile = isPlainObject(role.私密档案) ? role.私密档案 : (role.私密档案 = {});
        if (profile.子宫填充毫升 !== next) { profile.子宫填充毫升 = next; reasons.push(uterusRoots[index] + '.' + name + ' 补齐子宫填充毫升'); }
        if (profile.子宫填充度 !== undefined) { delete profile.子宫填充度; reasons.push(uterusRoots[index] + '.' + name + ' 迁移旧子宫填充度'); }
      });
    });

    // V1.6.3：旧「内射次数 / 上次内射时间」并入 性经历.与user；旧字段保留只读，不删
    uterusNames.forEach(name => {
      [currentWomen[name], archivedWomen[name]].forEach((role, index) => {
        if (!isPlainObject(role)) return;
        const profile = isPlainObject(role.私密档案) ? role.私密档案 : (role.私密档案 = {});
        const legacyCount = Number.isFinite(Number(profile.内射次数)) ? Number(profile.内射次数) : 0;
        const legacyTime = typeof profile.上次内射时间 === 'string' ? profile.上次内射时间.trim() : '';
        if (!(legacyCount > 0) && (!legacyTime || legacyTime === '从未')) return;
        const sex = isPlainObject(profile.性经历) ? profile.性经历 : (profile.性经历 = {});
        const withUser = isPlainObject(sex.与user) ? sex.与user : (sex.与user = {});
        if (legacyCount > 0 && (withUser.内射次数 === undefined || withUser.内射次数 === null)) {
          withUser.内射次数 = legacyCount;
          reasons.push(uterusRoots[index] + '.' + name + ' 旧内射次数并入与user');
        }
        if (legacyTime && legacyTime !== '从未' && (withUser.最近一次内射 === undefined || withUser.最近一次内射 === '' || withUser.最近一次内射 === '未知')) {
          withUser.最近一次内射 = legacyTime;
          reasons.push(uterusRoots[index] + '.' + name + ' 旧上次内射时间并入与user');
        }
      });
    });

    // V0.54：顶层注入 recursiveExtensible 标记，让 base engine 对 record 容器（当前在场/档案/后宫）
    // 派生 extensible:true，首轮 insert 新角色即使被 zod 拒绝也能兜底写入，保证"当前角色"必定成功。
    // generateSchema 消费 $meta 后会自动删除，schema 继承持久化，不污染角色记录。
    if (!isPlainObject(stat.$meta) || stat.$meta.recursiveExtensible !== true) {
      const meta = isPlainObject(stat.$meta) ? { ...stat.$meta } : {};
      meta.recursiveExtensible = true;
      stat.$meta = meta;
      reasons.push('注入 $meta.recursiveExtensible 兜底标记');
    }

    const user = ensureObject(stat, 'user');
    if (!isPlainObject(user.日程约定)) {
      user.日程约定 = {};
      reasons.push('补齐 user.日程约定 容器');
    }

    // Keep old values, including explicit zero. Never derive reputation from private assets.
    if (!isPlainObject(stat.名望状态)) {
      stat.名望状态 = ThomasReputation.legacy(stat);
      reasons.push("补齐名望核对结构，保留旧版数值");
    }
    if (!isPlainObject(stat.名望系统)) stat.名望系统 = ThomasReputation.blank();
    if (stat.名望系统.对外身价 === undefined || stat.名望系统.对外身价 === null) stat.名望系统.对外身价 = 0;

    if (!isPlainObject(stat.世界运行)) {
      stat.世界运行 = ThomasWorld.blank();
      reasons.push('注入 世界运行 台账容器');
    }

    if (isPlainObject(stat.系统)) {
      const legacy = stat.系统;
      if (firstText(legacy.日期) && !firstText(stat.日期)) {
        stat.日期 = firstText(legacy.日期);
        reasons.push('系统.日期 -> 日期');
      }
      if (firstText(legacy.时间) && !firstText(stat.时间)) {
        stat.时间 = firstText(legacy.时间);
        reasons.push('系统.时间 -> 时间');
      }
      if (firstText(legacy.位置)) {
        const user = ensureObject(stat, 'user');
        if (!firstText(user.位置)) {
          user.位置 = firstText(legacy.位置);
          reasons.push('系统.位置 -> user.位置');
        }
      }
      delete stat.系统;
      reasons.push('删除非法顶层 root: 系统');
    }

    if (isPlainObject(stat.后宫状态)) {
      Object.entries(stat.后宫状态).forEach(([name, value]) => {
        if (typeof value !== 'string') return;
        const relationship = firstText(value, '未知');
        const current = isPlainObject(stat.当前在场互动女性) ? stat.当前在场互动女性[name] : null;
        const archive = isPlainObject(stat.女性角色档案) ? stat.女性角色档案[name] : null;
        const source = isPlainObject(current) ? current : isPlainObject(archive) ? archive : {};
        stat.后宫状态[name] = {
          年龄: firstText(source.年龄, '未知'),
          与user的关系: relationship,
          好感度: asNumber(source.好感度, 0),
          堕落值: asNumber(source.堕落值, 0),
          颜值评分: asNumber(source.颜值评分, 0),
          纹身: firstText(source.私密档案?.纹身, source.纹身, '无'),
        };
        reasons.push(`后宫状态.${name} 字符串 -> 对象`);
      });
    }

    migrateContraceptionProfiles(stat, reasons);
    // V1.6.9：商城改成按估值定价后，旧默认汇率 30000 会把保时捷的现金价抬到 4800 万（车价才 160 万）。
    // 只迁移「仍然等于旧默认值」的存档，玩家手动设过的其他值不动。
    if (isPlainObject(stat.神豪规则) && Number(stat.神豪规则.兑换比例) === 30000) {
      stat.神豪规则.兑换比例 = 4000;
      reasons.push('神豪规则.兑换比例 30000 -> 4000');
    }
    return { changed: reasons.length > 0, reasons };
  }

  function pickStatContainer(source) {
    if (!isPlainObject(source)) return null;
    if (isPlainObject(source.stat_data)) return { holder: source, key: 'stat_data' };
    if (isPlainObject(source.variables?.stat_data)) return { holder: source.variables, key: 'stat_data' };
    if (isPlainObject(source.data?.stat_data)) return { holder: source.data, key: 'stat_data' };
    return null;
  }

  async function migrateLatest(reason = 'manual') {
    let migrated = false;
    let reasons = [];

    try {
      if (window.Mvu && typeof Mvu.getMvuData === 'function' && typeof Mvu.replaceMvuData === 'function') {
        const mvuData = cloneData(Mvu.getMvuData({ type: 'message', message_id: 'latest' }) || {});
        const container = pickStatContainer(mvuData);
        if (container) {
          const nextStat = cloneData(container.holder[container.key]);
          const result = migrateStatData(nextStat);
          if (result.changed) {
            container.holder[container.key] = nextStat;
            await Mvu.replaceMvuData(mvuData, { type: 'message', message_id: 'latest' });
            migrated = true;
            reasons = result.reasons;
          }
        }
      }
    } catch (error) {
      console.warn('[都市神壕 变量迁移] MVU write failed:', error);
    }

    if (!migrated) {
      try {
        if (typeof getVariables === 'function' && typeof replaceVariables === 'function') {
          const variables = cloneData(getVariables({ type: 'message', message_id: 'latest' }) || {});
          const container = pickStatContainer(variables);
          if (container) {
            const nextStat = cloneData(container.holder[container.key]);
            const result = migrateStatData(nextStat);
            if (result.changed) {
              container.holder[container.key] = nextStat;
              replaceVariables(variables, { type: 'message', message_id: 'latest' });
              migrated = true;
              reasons = result.reasons;
            }
          }
        }
      } catch (error) {
        console.warn('[都市神壕 变量迁移] variables write failed:', error);
      }
    }

    if (migrated) {
      const state = readScriptState();
      writeScriptState({
        migrationVersion: MIGRATION_VERSION,
        migrationCount: (Number(state.migrationCount) || 0) + 1,
        lastReason: reason,
        lastReasons: reasons,
        lastMigratedAt: new Date().toISOString(),
      });
      console.info('[都市神壕 变量迁移] applied:', reasons.join('；'));
    }

    return migrated;
  }

  /* ---- 就绪探测：宿主窗口上溯 + 全局接口（V1.2.49，对齐 Bridge 已验证范式） ---- */
  function resolveHostWindow() {
    let current = window;
    try {
      for (let i = 0; i < 6; i++) {
        if (!current.parent || current.parent === current) break;
        try {
          if (current.parent.document && current.parent.document.body) current = current.parent;
          else break;
        } catch (secErr) { break; }
      }
    } catch (_) {}
    return current;
  }
  const HOST_WINDOW = resolveHostWindow();
  let mvuSource = 'none';

  function getMvuSafe() {
    let value = null;
    try { if (typeof Mvu !== 'undefined' && Mvu) { value = Mvu; mvuSource = 'bare'; } } catch (_) {}
    try { if (!value && window.Mvu) { value = window.Mvu; mvuSource = 'window'; } } catch (_) {}
    try { if (!value && HOST_WINDOW.Mvu) { value = HOST_WINDOW.Mvu; mvuSource = 'host'; } } catch (_) {}
    if (!value) mvuSource = 'none';
    return value;
  }
  function getEventOnSafe() {
    try { if (typeof eventOn === 'function') return eventOn; } catch (_) {}
    try { if (typeof window.eventOn === 'function') return window.eventOn; } catch (_) {}
    try { if (typeof HOST_WINDOW.eventOn === 'function') return HOST_WINDOW.eventOn; } catch (_) {}
    return null;
  }

  async function waitOptionalGlobal(name, timeout = 1500) {
    if (name === 'Mvu' && getMvuSafe()) return getMvuSafe();
    if (window[name]) return window[name];
    try {
      if (typeof waitGlobalInitialized === 'function') {
        await Promise.race([
          waitGlobalInitialized(name),
          new Promise(resolve => setTimeout(resolve, timeout)),
        ]);
      }
    } catch (error) {
      console.warn('[都市神壕 变量迁移] wait global failed:', name, error && error.message || error);
    }
    return name === 'Mvu' ? (getMvuSafe() || null) : (window[name] || null);
  }

  const RETRY_LIMIT = 120;   // 250ms × 120 ≈ 30 秒
  const RETRY_GAP = 250;
  let bindDone = false;
  const bindStops = [];


  // V0.54：就地注入 extensible 兜底标记。
  // VARIABLE_UPDATE_ENDED 之后、reconcileAndApplySchema 之前，MVU 会用同一 variables 引用做
  // generateSchema；顶层 $meta.recursiveExtensible 会让所有 record 容器派生 extensible:true，
  // base engine 首轮 insert 新角色不再被 assignUnknownKey 拒绝。generateSchema 消费后会删除 $meta。
  function ensureExtensibleInline(variables) {
    try {
      if (!variables || !isPlainObject(variables.stat_data)) return;
      const stat = variables.stat_data;
      if (!isPlainObject(stat.$meta) || stat.$meta.recursiveExtensible !== true) {
        const meta = isPlainObject(stat.$meta) ? { ...stat.$meta } : {};
        meta.recursiveExtensible = true;
        stat.$meta = meta;
        console.info('[都市神壕 变量迁移] inline extensible marker applied');
      }
    } catch (error) {
      console.warn('[都市神壕 变量迁移] inline marker failed:', error && error.message || error);
    }
  }

  function tryBind() {
    const mvu = getMvuSafe();
    const on = getEventOnSafe();
    if (!mvu || !mvu.events || typeof on !== 'function') return false;
    const stops = [];
    const add = (type, handler) => {
      if (!type) return false;
      try {
        const listener = on(type, handler);
        if (listener && typeof listener.stop === 'function') stops.push(() => { try { listener.stop(); } catch (_) {} });
        return true;
      } catch (error) {
        console.warn('[都市神壕 变量迁移] bind failed:', type, error && error.message || error);
        return false;
      }
    };
    const okInit = add(mvu.events.VARIABLE_INITIALIZED, () => migrateLatest('VARIABLE_INITIALIZED'));
    const okEnded = add(mvu.events.VARIABLE_UPDATE_ENDED, (variables) => {
      ensureExtensibleInline(variables);
      return migrateLatest('VARIABLE_UPDATE_ENDED');
    });
    const okZod = add(mvu.events['VARIABLE_UPDATE_ENDED_for_zod'], (variables) => {
      try {
        if (variables && isPlainObject(variables.stat_data)) delete variables.stat_data.$meta;
      } catch (error) {
        console.warn('[都市神壕 变量迁移] meta cleanup failed:', error && error.message || error);
      }
    });
    if (!okEnded && !okZod) {
      stops.splice(0).forEach(fn => fn());
      return false;
    }
    stops.forEach(fn => bindStops.push(fn));
    bindDone = true;
    console.info('[都市神壕 变量迁移] ready V3.0.5 | bind=' + [okInit ? 'init' : '', okEnded ? 'update_ended' : '', okZod ? 'zod' : ''].filter(Boolean).join('+') + ' | mvu=' + mvuSource);
    return true;
  }

  function awaitMvu(attempt) {
    if (bindDone || tryBind()) return;
    if (attempt === 0) {
      try {
        if (typeof waitGlobalInitialized === 'function') Promise.resolve(waitGlobalInitialized('Mvu')).catch(() => {});
      } catch (_) {}
    }
    if (attempt >= RETRY_LIMIT) {
      console.error('[都市神壕 变量迁移] 变量事件挂载失败：本会话变量迁移只在刷新页面时执行一次。mvu=' + mvuSource);
      return;
    }
    HOST_WINDOW.setTimeout(() => awaitMvu(attempt + 1), RETRY_GAP);
  }

  async function boot() {
    await waitOptionalGlobal('Mvu');
    await migrateLatest('boot');
    awaitMvu(0);
  }

  const runner = typeof errorCatched === 'function' ? errorCatched(boot) : boot;
  if (typeof $ === 'function') {
    $(runner);
  } else if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', runner);
  } else {
    runner();
  }
})();
