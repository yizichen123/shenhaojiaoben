import { registerMvuSchema } from 'https://testingcf.jsdelivr.net/gh/StageDog/tavern_resource/dist/util/mvu_zod.js';

// 都市神豪 Schema (小手机版)
// v3.2.2: 名望数据加固——近期舆论单条坏数据不再连坐清空整组；条目倾向支持 正面/中性/负面 别名归一（每别名一次日志）。
// v3.2.4: 长期女性/男性档案新增可选输入「后台关系」，缺失或无效时为空；不新增位格数值。
// v3.2.3: 世界运行四表（暗线/势力态度/传闻认知/人物动向）加 keepObjectItems 预过滤——单条非对象值不再连坐清空整张表（与 v3.2.2 近期舆论同款）。
// v3.2.1: 新增「世界运行」台账——暗线/势力态度/传闻认知/人物动向；世界脉动由 Schema 与「世界运行调度」脚本同口径派生，模型不手填。
// v3.2.0: 新增「名望系统」——总名望+五维圈层声望+公众形象+舆论发酵；名望等级/舆论热度/舆论倾向由 Schema 与「名望舆论调度」脚本确定性派生，模型不手填。
// v3.1.9: 移植修神豪1.2.52——女/男档案新增 界线与反感项；堕落值 clamp 放宽 -100~100；周期参数放宽+妊娠总天数(配V1.5调度器)。共居种族系统未移植。
// v3.1.6: 移除 user 下的一处开环死变量（零读取方，违反铁律 15）；系统人格去位阶化重写，新增应答／点亮／攻略参谋三组职责。
// v3.1.5: 移除顶层 事件调度状态（全卡零读取方）；生理周期系统新增 待结算事件 与 待通知；角色追踪事件新增 预产期来源；私密档案新增 怀孕已告知。
// v3.1.4: 生理周期与妊娠期肉体感官反应深度自然自洽联动，消除机械套话
// v3.1.3: 宿主开局真实心理蜕变曲线 + 系统全情境即兴吐槽/高频乐子人嘴替/傲娇小脾气重塑
// v3.1.2: 生理周期跨日全格式深度鲁棒解析 + 0天平滑过渡
// v3.1.1: 预产期两段式升级（预估期 vs 确诊期）
// v3.1.0: 预产期全面接入私密档案与生理周期系统
// v3.0.9: 新增顶层 生理周期系统——跨日推进/阶段倒计时/长期历史由「生理周期调度」脚本确定性维护，模型只读计数区。
// v3.0.8: 任务分层调度——当前任务新增 时限/期限/来源 三字段；顶层新增 任务调度状态{距上次任务变更轮次,待物化事件,本轮任务变更标记}。计数器由「叙事调度计数」脚本确定性维护。
// v3.0.6: 宽容化——全部枚举/数值/字符串加 .catch()，单字段违规不再连坐整条 insert，
//         首轮建档"当前角色"保证必定写入（配合 base engine extensible 兜底）。
// v3.0.5: add task status support for status-bar direct settlement.
// v3.0.2: add observable registration logs for variable leak/data-loss diagnostics.
// v3.0.1: fixed variable output protocol and packaged missing regex.
// v3.2.2 名望数据加固：近期舆论解析前先丢弃非对象条目；条目倾向支持别名词归一。
const isNewsItemObject = value => !!value && typeof value === 'object' && !Array.isArray(value);
const keepNewsItems = value => (Array.isArray(value) ? value.filter(isNewsItemObject) : value);
const NEWS_TENDENCY_ALIASES = Object.freeze({ '正面': '正', '中性': '中', '负面': '负' });
const newsTendencyAliasSeen = new Set();
const normalizeNewsTendency = value => {
  const raw = value === undefined || value === null ? value : String(value).trim();
  if (typeof raw !== 'string' || !Object.prototype.hasOwnProperty.call(NEWS_TENDENCY_ALIASES, raw)) return value;
  const mapped = NEWS_TENDENCY_ALIASES[raw];
  if (!newsTendencyAliasSeen.has(raw)) {
    newsTendencyAliasSeen.add(raw);
    console.info('[都市神壕 Schema] 近期舆论.倾向 别名归一：' + raw + '→' + mapped);
  }
  return mapped;
};
// v3.2.3：record 型世界表的坏条目防护。z.record 里只要有一条不是对象（字符串/null/数字/数组），
// 整条 record 就会判定失败，被外层 .catch({}) 兜成空对象——合法条目会被连坐清掉且没有任何提示。
// 这里在解析前先丢弃非对象条目，只把合法对象交给原有校验；非对象整体输入原样下发，仍走 .catch 兜底。
const isObjectRecordValue = value => !!value && typeof value === 'object' && !Array.isArray(value);
const objectRecordDropSeen = new Set();
function makeKeepObjectItems(label) {
  return value => {
    if (!isObjectRecordValue(value)) return value;
    const out = {};
    Object.keys(value).forEach(key => {
      if (isObjectRecordValue(value[key])) { out[key] = value[key]; return; }
      const seenKey = label + '/' + key;
      if (objectRecordDropSeen.has(seenKey)) return;
      objectRecordDropSeen.add(seenKey);
      console.info('[都市神壕 Schema] ' + label + ' 丢弃非对象条目：' + key);
    });
    return out;
  };
}
// V1.5.0: pure rules, holdings, NPC wallets and bilateral asset trades.
var ThomasEconomy=(function(){
  'use strict';
  var VERSION='1.5.0',LIMIT=100000000000000,forbidden=['__proto__','prototype','constructor'];
  function obj(v){return v && typeof v==='object' && !Array.isArray(v)?v:{}}
  function clone(v){return JSON.parse(JSON.stringify(v))}
  function key(v){if(typeof v!=='string'||!v||v.length>180||forbidden.includes(v))throw Error('记录名称无效');return v}
  function text(v,n){v=String(v==null?'':v).trim();if(v.length>(n||1000)||/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(v))throw Error('文字过长或包含控制字符');return v}
  function num(v,min,max,integer){if(typeof v!=='number'||!Number.isFinite(v)||v<min||v>max||(integer && !Number.isSafeInteger(v)))throw Error('金额、比例或数量无效');return v}
  function money(v){return num(v,0,LIMIT,false)}
  function round(v){return Math.round(v*100)/100}
  function hash(v){var h=2166136261;for(var c of String(v)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return(h>>>0).toString(36)}
  function stamp(S){return [S.日期,S.时间].filter(Boolean).join(' ')}
  var MODERN_CURRENCY_LIST=[
    {code:'CNY',name:'人民币',unit:'元',symbol:'¥',rate:1},
    {code:'USD',name:'美元',unit:'美元',symbol:'$',rate:7},
    {code:'EUR',name:'欧元',unit:'欧元',symbol:'€',rate:7.5},
    {code:'GBP',name:'英镑',unit:'英镑',symbol:'£',rate:9},
    {code:'JPY',name:'日元',unit:'日元',symbol:'¥',rate:0.05},
    {code:'HKD',name:'港币',unit:'港元',symbol:'HK$',rate:0.9},
    {code:'KRW',name:'韩元',unit:'韩元',symbol:'₩',rate:0.005},
    {code:'RUB',name:'卢布',unit:'卢布',symbol:'₽',rate:0.08}
  ];
  var STAGE_CURRENCY_LISTS={
    xiuxian:[
      {code:'LS_LOW',name:'下品灵石',unit:'下品灵石',symbol:'灵石',rate:1000},
      {code:'LS_MID',name:'中品灵石',unit:'中品灵石',symbol:'中品灵石',rate:100000},
      {code:'LS_HIGH',name:'上品灵石',unit:'上品灵石',symbol:'上品灵石',rate:10000000},
      {code:'LS_TOP',name:'极品灵石',unit:'极品灵石',symbol:'极品灵石',rate:1000000000},
      {code:'XX_TAEL',name:'纹银',unit:'两纹银',symbol:'两银',rate:1000},
      {code:'XX_COPPER',name:'铜钱',unit:'文铜钱',symbol:'文',rate:1}
    ],
    desert_stalker:[
      {code:'DS_GOLD',name:'金币',unit:'枚金币',symbol:'金币',rate:1000},
      {code:'DS_SILVER',name:'银币',unit:'枚银币',symbol:'银币',rate:100},
      {code:'DS_COPPER',name:'铜币',unit:'枚铜币',symbol:'铜币',rate:10}
    ],
    neolithic:[
      {code:'NE_SHELL',name:'海贝',unit:'枚海贝',symbol:'海贝',rate:100},
      {code:'NE_SALT',name:'精盐块',unit:'块精盐',symbol:'盐块',rate:1000},
      {code:'NE_GRAIN',name:'粟谷斗',unit:'斗粟谷',symbol:'谷斗',rate:1000},
      {code:'NE_JADE',name:'礼玉',unit:'枚礼玉',symbol:'礼玉',rate:10000}
    ],
    douluo:[
      {code:'DL_GOLD',name:'金魂币',unit:'金魂币',symbol:'金魂币',rate:10000},
      {code:'DL_SILVER',name:'银魂币',unit:'银魂币',symbol:'银魂币',rate:1000},
      {code:'DL_COPPER',name:'铜魂币',unit:'铜魂币',symbol:'铜魂币',rate:100}
    ],
    fantasy:[
      {code:'FN_GOLD',name:'帝国金币',unit:'帝国金币',symbol:'G',rate:10000},
      {code:'FN_SILVER',name:'银币',unit:'银币',symbol:'S',rate:100},
      {code:'FN_COPPER',name:'铜币',unit:'铜币',symbol:'C',rate:1},
      {code:'FN_CRYSTAL',name:'高纯魔晶',unit:'高纯魔晶',symbol:'魔晶',rate:1000000}
    ],
    ancient:[
      {code:'AN_TAEL',name:'两官银',unit:'两纹银',symbol:'两银',rate:1000},
      {code:'AN_GOLD',name:'两黄金',unit:'两黄金',symbol:'两金',rate:10000},
      {code:'AN_GUAN',name:'贯铜钱',unit:'贯铜钱',symbol:'贯',rate:1000},
      {code:'AN_WEN',name:'文铜钱',unit:'文铜钱',symbol:'文',rate:1}
    ],
    steampunk:[
      {code:'SP_GBP',name:'维多利亚金镑',unit:'金镑',symbol:'£',rate:1000},
      {code:'SP_SHIL',name:'先令',unit:'先令',symbol:'先令',rate:50},
      {code:'SP_PENCE',name:'便士',unit:'便士',symbol:'便士',rate:4},
      {code:'SP_MITHRIL',name:'克高纯秘银',unit:'克秘银',symbol:'秘银',rate:500000}
    ],
    wasteland:[
      {code:'WL_EP',name:'能源点',unit:'能源点',symbol:'EP',rate:100},
      {code:'WL_CORE1',name:'一阶晶核',unit:'一阶晶核',symbol:'一阶核',rate:10000},
      {code:'WL_CORE2',name:'二阶晶核',unit:'二阶晶核',symbol:'二阶核',rate:1000000},
      {code:'WL_CAP',name:'净水信用券',unit:'水券',symbol:'水券',rate:1}
    ],
    cyberpunk:[
      {code:'CP_CRED',name:'信用点',unit:'信用点',symbol:'₵',rate:1},
      {code:'CP_KCRED',name:'千点黑芯片',unit:'千点黑芯片',symbol:'K₵',rate:1000},
      {code:'CP_CORP',name:'巨企黑账凭证',unit:'黑账凭证',symbol:'黑账',rate:100000}
    ],
    interstellar:[
      {code:'IS_CRED',name:'帝国星币',unit:'星币',symbol:'S₵',rate:1},
      {code:'IS_KCRED',name:'星联晶卡',unit:'星联晶卡',symbol:'晶卡',rate:10000},
      {code:'IS_GEM',name:'能源星钻',unit:'能源星钻',symbol:'星钻',rate:1000000}
    ],
    infinite:[
      {code:'IN_RP',name:'主神奖励点',unit:'奖励点',symbol:'RP',rate:100},
      {code:'IN_D',name:'D级支线点',unit:'D级支线点',symbol:'D支线',rate:1000000},
      {code:'IN_C',name:'C级支线点',unit:'C级支线点',symbol:'C支线',rate:10000000},
      {code:'IN_B',name:'B级支线点',unit:'B级支线点',symbol:'B支线',rate:100000000}
    ]
  };
  var ALL_CURRENCY_LIST=(function(){
    var out=MODERN_CURRENCY_LIST.slice();
    Object.keys(STAGE_CURRENCY_LISTS).forEach(function(st){
      STAGE_CURRENCY_LISTS[st].forEach(function(c){out.push(c)});
    });
    return out;
  })();
  var MODERN_CODES={CNY:1,USD:1,EUR:1,GBP:1,JPY:1,HKD:1,KRW:1,RUB:1};
  function detectActiveStage(explicitStage){
    if(explicitStage&&typeof explicitStage==='string')return explicitStage;
    try{
      if(typeof window!=='undefined'){
        var w=window;
        for(var i=0;i<6&&w;i++){
          var b=w.__kdnCharAgent||w.kaidanNoteCharAgent;
          if(b&&typeof b.getWorldviewMeta==='function'){
            var m=b.getWorldviewMeta();
            if(m&&m.stage)return String(m.stage);
          }
          if(!w.parent||w.parent===w)break;
          w=w.parent;
        }
        if(typeof document!=='undefined'){
          var el=document.getElementById('shenhao-status-root')||document.getElementById('opShell');
          var stAttr=el&&el.getAttribute&&el.getAttribute('data-wv-stage');
          if(stAttr)return String(stAttr);
        }
      }
    }catch(e){}
    try{
      var reader=typeof getVariables==='function'?getVariables:(typeof window!=='undefined'&&window.TavernHelper&&window.TavernHelper.getVariables);
      if(typeof reader==='function'){
        var cv=reader({type:'chat'});
        var st=cv&&cv.kdn_char_agent&&cv.kdn_char_agent.worldview&&cv.kdn_char_agent.worldview.stage;
        if(st)return String(st);
      }
    }catch(e2){}
    return 'modern';
  }
  function allCurrencies(){return ALL_CURRENCY_LIST.map(function(c){return {code:c.code,name:c.name,unit:c.unit,symbol:c.symbol}})}
  function currencies(stageId){
    var st=detectActiveStage(stageId);
    var list=STAGE_CURRENCY_LISTS[st]||MODERN_CURRENCY_LIST;
    return list.map(function(c){return {code:c.code,name:c.name,unit:c.unit,symbol:c.symbol}});
  }
  function stageDefaultCurrency(stageId){
    var st=detectActiveStage(stageId);
    var list=STAGE_CURRENCY_LISTS[st];
    return list&&list[0]?list[0].code:'CNY';
  }
  function defaultFx(){
    var out={};
    ALL_CURRENCY_LIST.forEach(function(c){out[c.code]=c.rate});
    return out;
  }
  function currencyConfig(raw){raw=obj(raw);var code=raw.显示币种===undefined?'CNY':raw.显示币种,fx=Object.assign(defaultFx(),obj(raw.游戏汇率));
    if(!ALL_CURRENCY_LIST.some(function(c){return c.code===code}))throw Error('币种无效，请在受支持的通货中选择');
    if(raw.游戏汇率!==undefined&&(!raw.游戏汇率||typeof raw.游戏汇率!=='object'||Array.isArray(raw.游戏汇率)))throw Error('游戏汇率须为币种对应的数值');
    Object.keys(fx).forEach(function(k){if(!Object.hasOwn(defaultFx(),k))throw Error('不支持的汇率币种');if(typeof fx[k]!=='number'||!Number.isFinite(fx[k])||fx[k]<0.000001||fx[k]>10000000000)throw Error('游戏汇率须为0.000001至10000000000的正数')});
    if(fx.CNY!==1)throw Error('基准记账汇率必须为1');return {显示币种:code,游戏汇率:fx};
  }
  function currency(S,stageId){
    var st=detectActiveStage(stageId);
    var config=currencyConfig(obj(S).神豪规则);
    var stageList=STAGE_CURRENCY_LISTS[st]||MODERN_CURRENCY_LIST;
    var found=stageList.find(function(c){return c.code===config.显示币种});
    if(!found)found=stageList[0];
    return Object.assign({},found,{rate:config.游戏汇率[found.code]||found.rate,stage:st,isNative:!MODERN_CODES[found.code]});
  }
  function currencyNumber(S,value,stageId){if(typeof value!=='number'||!Number.isFinite(value))return '未知';var c=currency(S,stageId);return (value/c.rate).toLocaleString('zh-CN',{minimumFractionDigits:2,maximumFractionDigits:2})}
  function currencyMoney(S,value,stageId){var c=currency(S,stageId);if(!MODERN_CODES[c.code])return currencyNumber(S,value,stageId)+' '+c.name;return c.code+' '+currencyNumber(S,value,stageId)}
  function baseAmount(S,value,code){num(value,-LIMIT,LIMIT,false);code=code===undefined?'CNY':code;var fx=currencyConfig(obj(S).神豪规则).游戏汇率;if(!Object.hasOwn(fx,code))throw Error('金额币种无效');var result=round(value*fx[code]);return num(result,-LIMIT,LIMIT,false)}
  function configureCurrency(S,input){var r=rules(S),config=currencyConfig(Object.assign({},r,obj(input)));S.神豪规则=Object.assign(r,config,{修订:r.修订+1});return clone(config)}
  function currencyProjection(S,stageId){
    var st=detectActiveStage(stageId);
    var config=currencyConfig(obj(S).神豪规则);
    var c=currency(S,st);
    var stageList=STAGE_CURRENCY_LISTS[st];
    if(stageList){
      var rateMap={};
      stageList.forEach(function(item){rateMap[item.name+'('+item.code+')']=config.游戏汇率[item.code]||item.rate});
      return {当前世界观:st,显示通货:c.code,通货名称:c.name,记账基准:'神豪币（底层统一记账基数）',每单位通货折合神豪币:rateMap,汇率性质:'固定游戏汇率，非实时行情',当前显示余额:currencyMoney(S,obj(obj(S).user).现金余额,st),写回规则:'正文与系统播报一律使用当前世界观通货（严禁使用现代纸币称呼）；所有现金余额、存款、债务、估值、任务报酬和JSON数值继续以系统基准神豪币记账；金额已折回基准神豪币时不再乘汇率。经济候选或资产报价如填写币种字段，则数字用该通货，由程序换回基准基数一次。切换通货不发生收入支出、不改财富档位、不改写旧正文，不重复执行已有回执。'};
    }
    return {显示币种:c.code,币种名称:c.name,记账币种:'CNY',每单位币种折合人民币:config.游戏汇率,汇率性质:'固定游戏汇率，非实时行情',当前显示余额:currencyMoney(S,obj(obj(S).user).现金余额,st),写回规则:'正文与系统播报优先使用当前显示币种；同一金额按此汇率换算。所有现金余额、存款、债务、估值、任务报酬和JSON数值继续以人民币CNY记账；金额已换回CNY时不再乘汇率。经济候选或资产报价如填写币种字段，则数字用该币种，由程序换回CNY一次。切换币种不发生收入支出、不改财富档位、不改写旧正文，不重复执行已有回执。'};
  }
  function defaults(){return {版本:VERSION,修订:0,显示币种:'CNY',游戏汇率:defaultFx(),返现模式:'等级',固定倍数:10,返现档位:[{门槛:0,倍数:10},{门槛:1e8,倍数:8},{门槛:1e9,倍数:5},{门槛:1e10,倍数:3},{门槛:1e11,倍数:2}],现金奖励倍率:1,积分奖励倍率:1,兑换比例:4000,经营现金倍率:1,经营估值倍率:1}}
  function validateRules(raw){
    var d=Object.assign(defaults(),clone(obj(raw)));
    if(d.版本!==VERSION||!['等级','固定','自定义档位'].includes(d.返现模式))throw Error('神豪规则版本或返现模式无效');
    num(d.修订,0,1e9,true);num(d.固定倍数,1,1000,false);
    ['现金奖励倍率','积分奖励倍率','经营现金倍率','经营估值倍率'].forEach(function(k){num(d[k],0,100,false)});
    num(d.兑换比例,1,1e9,true);
    if(!Array.isArray(d.返现档位)||!d.返现档位.length||d.返现档位.length>12)throw Error('返现档位须为1至12档');
    var previous=-1;d.返现档位=d.返现档位.map(function(t){t=obj(t);money(t.门槛);num(t.倍数,1,1000,false);if(t.门槛<=previous)throw Error('档位门槛须从0开始严格递增');previous=t.门槛;return {门槛:t.门槛,倍数:t.倍数}});
    if(d.返现档位[0].门槛!==0)throw Error('首档门槛必须是0');return Object.assign(d,currencyConfig(d));
  }
  function rules(S){return validateRules(S && S.神豪规则)}
  function rate(S){var r=rules(S),cash=Number(obj(S.user).现金余额)||0;if(r.返现模式==='固定')return r.固定倍数;var list=r.返现模式==='等级'?defaults().返现档位:r.返现档位;return list.filter(function(x){return cash>=x.门槛}).slice(-1)[0].倍数}
  function derive(S){if(S.user){var cash=Number(S.user.现金余额)||0;S.user.神豪等级=cash>=1e11?'顶级神豪':cash>=1e10?'高级神豪':cash>=1e9?'中级神豪':cash>=1e8?'初级神豪':'萌新神豪';S.user.返现倍数=rate(S)}return S}
  function blank(){return {版本:VERSION,序号:0,人物财务:{},债务记录:{},交易:{},候选:{},处理记录:{},收支记录:{}}}
  function state(S){var raw=S && S.经济系统;if(raw===undefined)return blank();if(!raw||raw.版本!==VERSION)throw Error('经济存档版本需核对，原钱物未改动');var out=Object.assign(blank(),clone(raw));['人物财务','债务记录','交易','候选','处理记录','收支记录'].forEach(function(k){out[k]=obj(out[k])});return out}
  function atomic(S,fn){var next=clone(S),result=fn(next);derive(next);Object.keys(S).forEach(function(k){if(!Object.hasOwn(next,k))delete S[k]});Object.assign(S,next);return result}
  function configure(S,input){return atomic(S,function(N){var old=rules(N),r=validateRules(input);r.修订=old.修订+1;N.神豪规则=r;return clone(r)})}
  function people(S){var out=[];['女性角色档案','男性角色档案'].forEach(function(root){Object.keys(obj(S[root])).forEach(function(name){if(forbidden.includes(name))return;out.push({key:root+'/'+name,name:name,archive:obj(S[root][name])})})});return out}
  function person(S,id){var p=people(S).find(function(x){return x.key===id});if(!p)throw Error('人物档案不存在，请重新选择');return p}
  function wallet(S,id){if(id==='user')return {存款:money(Number(obj(S.user).现金余额)),资产:obj(obj(S.user).名下资产),资料性质:'主角',已知入账:0};person(S,id);return Object.assign({负债:null,负债说明:''},state(S).人物财务[id]||{存款:null,资产:{},资料性质:'未知',来源说明:'尚未建立财务档案',已知入账:0})}
  function debtAmount(value){return value===undefined||value===null?null:money(value)}
  function financeSummary(S,id){var w=wallet(S,id),debt=debtAmount(w.负债),total=0,complete=!!w.初始化完成;
    Object.values(obj(w.资产)).forEach(function(a){try{if(typeof obj(a).估值!=='number')throw Error('估值未知');total+=money(a.估值)}catch(e){complete=false}});
    return {负债:debt,负债说明:text(w.负债说明,600),资产估值:complete?total:null,净资产:complete&&w.存款!==null&&debt!==null?round(money(w.存款)+total-debt):null};
  }
  function registerDebt(S,id,input){return atomic(S,function(N){person(N,id);input=obj(input);var st=state(N),w=st.人物财务[id],event='debt.'+key(input.事件编号),old=st.债务记录[event];
    if(old){if(old.对象!==id)throw Error('债务事件编号已属于其他人物');return clone(old)}
    if(!w||!w.初始化完成)throw Error('请先建立该人物财务档案');
    if(!Object.hasOwn(input,'负债'))throw Error('债务登记须明确余额或未知状态');
    var value=debtAmount(input.负债===null?null:baseAmount(N,input.负债,input.币种)),note=text(input.说明,600);if(!note)throw Error('债务登记需要当前余额依据与说明');
    if(w.资料性质!=='原创'&&value!==null)throw Error('现实或性质未知的人物不生成私人负债');
    var record={对象:id,原负债:debtAmount(w.负债),负债:value,说明:note,时间:stamp(N)};
    w.负债=value;w.负债说明=note;st.债务记录[event]=record;N.经济系统=st;return clone(record);
  })}
  function holdings(S,id){return obj(wallet(S,id).资产)}
  function holding(raw,name){
    var a=clone(obj(raw));a.名称=key(name);a.资产编号=typeof a.资产编号==='string'?key(a.资产编号):'asset.'+hash(name+'|'+a.类型+'|'+a.获得时间);
    a.估值=money(Number(a.估值));
    if(a.类型==='公司股权'){
      var match=String(a.描述||'').match(/(?:持有比例|所占份[额子]|持股比例)\s*[:：]\s*(\d+(?:\.\d+)?)\s*%/);
      var ratio=typeof a.持有比例==='number'?a.持有比例:match?Number(match[1]):null;
      if(ratio===null)throw Error('旧股权缺少明确比例，请先核对并补齐');num(ratio,.01,100,false);if(round(ratio)!==ratio)throw Error('股份比例最多保留两位小数');a.持有比例=ratio;
    }else a.持有比例=100;
    if(/权益资质/.test(a.类型)||/在途|未交付|待交付|不可转让|已赠与|已赠送/.test(String(a.交付状态||'')+' '+String(a.描述||'')))throw Error('资产尚未交付或不支持转让');
    return a;
  }
  function assetsView(S,id){return Object.entries(holdings(S,id)).map(function(row){try{return {key:row[0],asset:holding(row[1],row[0]),error:''}}catch(e){return {key:row[0],asset:clone(row[1]),error:e.message}}})}
  function initNpc(S,id,input){return atomic(S,function(N){var p=person(N,id),st=state(N),existing=st.人物财务[id];if(existing && existing.初始化完成)return clone(existing);input=obj(input);
    if(input.币种!==undefined){input=clone(input);if(input.存款!==null)input.存款=baseAmount(N,input.存款,input.币种);if(input.负债!==undefined&&input.负债!==null)input.负债=baseAmount(N,input.负债,input.币种);Object.values(obj(input.资产)).forEach(function(a){a.估值=baseAmount(N,a.估值,input.币种)})}
    if(!['原创','现实','未知'].includes(input.资料性质))throw Error('请明确人物资料性质');
    var deposit=input.存款===null?null:money(input.存款);if(input.资料性质!=='原创' && deposit!==null)throw Error('现实或性质未知的人物不生成私人存款');
    var debt=debtAmount(Object.hasOwn(input,'负债')?input.负债:existing&&existing.负债),debtNote=text(Object.hasOwn(input,'负债说明')?input.负债说明:existing&&existing.负债说明,600);
    if(debt===0&&!debtNote){debtNote=text(existing&&existing.负债说明,600);debt=debtNote?debtAmount(existing&&existing.负债):null;}
    if(input.资料性质!=='原创'&&debt!==null)throw Error('现实或性质未知的人物不生成私人负债');
    if(debt!==null&&!debtNote)throw Error('已知负债需要说明，未知债务不能默认无欠款');
    var source=text(input.来源说明,600);if(!source)throw Error('财务初值需要已有事实或背景说明');
    if(input.资产!==undefined && (!input.资产||typeof input.资产!=='object'||Array.isArray(input.资产)))throw Error('财务资产须为资产名称对应的完整对象');
    var assets=clone(obj(input.资产));if(Object.keys(assets).length>40)throw Error('一次最多登记40项资产');
    Object.entries(assets).forEach(function(row){
      var a=obj(row[1]);if(['类型','描述','获得时间'].some(function(k){return typeof a[k]!=='string'}))throw Error('资产缺少完整的类型、描述或获得时间');
      money(a.估值);if(a.资产编号!==undefined)key(a.资产编号);
      if(a.持有比例!==undefined)num(a.持有比例,.01,100,false);
      if(a.经营!==undefined && (!a.经营||typeof a.经营!=='object'||Array.isArray(a.经营)))throw Error('资产经营资料须为对象');
      var saved=holding(a,row[0]);delete saved.名称;assets[row[0]]=saved;
    });
    if(existing){Object.assign(assets,clone(existing.资产||{}));if(deposit!==null && !input.存款包含已登记入账)deposit=money(deposit+(existing.已知入账||0));}
    st.人物财务[id]=Object.assign({},existing||{},{存款:deposit,资产:assets,负债:debt,负债说明:debtNote,资料性质:input.资料性质,来源说明:source,初始化时间:stamp(N),初始化完成:true,已知入账:deposit===null?(existing && existing.已知入账||0):0});N.经济系统=st;return clone(st.人物财务[id]);})}
  function cashChange(N,id,delta,receipt){var st=state(N);if(id==='user'){var cash=money(Number(obj(N.user).现金余额));var next=money(cash+delta);N.user.现金余额=next;if(N.user.现金!==undefined)N.user.现金=next;return}
    person(N,id);var w=st.人物财务[id];if(!w){w={存款:null,资产:{},资料性质:'未知',来源说明:'仅登记实际发生的钱物变化',初始化时间:stamp(N),初始化完成:false,已知入账:0};st.人物财务[id]=w}
    if(w.存款===null){if(delta<0)throw Error('对方可用存款未知，不能确认付款能力');w.已知入账=money((w.已知入账||0)+delta)}else w.存款=money(w.存款+delta);
    if(receipt)st.收支记录[receipt]={对象:id,金额:delta,时间:stamp(N)};N.经济系统=st;
  }
  function assetMap(N,id){if(id==='user'){N.user.名下资产=obj(N.user.名下资产);return N.user.名下资产}var st=N.经济系统,w=st.人物财务[id];if(!w)throw Error('请先建立接收方财务档案');return w.资产=obj(w.资产)}
  function reserved(S,owner,assetKey,except){return Object.values(state(S).交易).filter(function(t){return t.状态==='待回应' && t.卖方===owner && t.资产键===assetKey && t.编号!==except}).reduce(function(n,t){return n+t.比例},0)}
  function availableCash(S,owner,except){var w=wallet(S,owner);if(w.存款===null)return null;return w.存款-Object.values(state(S).交易).filter(function(t){return t.状态==='待回应' && t.买方===owner && t.编号!==except}).reduce(function(n,t){return n+t.价格},0)}
  function draft(S,input){input=obj(input);var peer=person(S,key(input.对象)),kind=input.方式;
    if(!['赠送','卖出','买入'].includes(kind))throw Error('请选择赠送、卖出或买入');var seller=kind==='买入'?peer.key:'user',buyer=kind==='买入'?'user':peer.key;
    if(input.背包编号)throw Error('道具赠送已停用，请从个人资产选择实际资产');
    if(!state(S).人物财务[peer.key] && kind!=='赠送')throw Error('请先建立对方财务档案');
    var assetKey=key(input.资产键),raw=holdings(S,seller)[assetKey];if(!raw)throw Error('卖方已不再持有这项资产');var a=holding(raw,assetKey),ratio=a.类型==='公司股权'?num(input.比例,.01,100,false):100;
    if(round(ratio)!==ratio||ratio>round(a.持有比例-reserved(S,seller,assetKey)))throw Error('可转让份额不足，或该份额已有待回应交易');
    var price=kind==='赠送'?0:money(input.币种===undefined?input.价格:baseAmount(S,input.价格,input.币种));if(kind!=='赠送' && price<1)throw Error('有偿交易价格折合基准记账单位须至少1');
    if(buyer==='user'){var received=Math.round(a.估值*ratio/a.持有比例),held=Object.entries(holdings(S,buyer)).find(function(row){try{return holding(row[1],row[0]).资产编号===a.资产编号}catch(e){return false}});if(received+(held?Number(held[1].估值):0)>1e13)throw Error('接收后单项资产估值超过原存档上限，请减少本次份额');}
    var balance=availableCash(S,buyer);if(price && (balance===null||balance<price))throw Error(balance===null?'买方可用存款未知':'买方可用存款不足');
    return {对象:peer.key,姓名:peer.name,方式:kind,卖方:seller,买方:buyer,资产键:assetKey,资产编号:a.资产编号,名称:assetKey,比例:ratio,价格:price,份额估值:Math.round(a.估值*ratio/a.持有比例),资产快照:a,规则:rules(S),返现倍数:rate(S),创建时间:stamp(S),说明:text(input.说明,400)};
  }
  function publish(S,input,requestId){return atomic(S,function(N){key(requestId);var st=state(N),old=Object.values(st.交易).find(function(t){return t.请求编号===requestId});if(old)return old.编号;var d=draft(N,input),id='trade.'+(++st.序号);if(!st.人物财务[d.对象])st.人物财务[d.对象]={存款:null,资产:{},资料性质:'未知',来源说明:'尚未补齐背景财务；已收到财产单独登记',初始化时间:stamp(N),初始化完成:false,已知入账:0};st.交易[id]=Object.assign(d,{编号:id,请求编号:requestId,状态:'待回应',结果说明:''});N.经济系统=st;return id})}
  function moveAsset(N,t){if(t.资产快照.背包编号)throw Error('旧道具赠送已停用，请取消该请求');
    var source=assetMap(N,t.卖方),target=assetMap(N,t.买方),a=holding(source[t.资产键],t.资产键);if(a.资产编号!==t.资产编号)throw Error('资产身份已变化，请取消后重新发起');if(t.比例>a.持有比例)throw Error('交割时卖方股份不足');
    var existing=Object.entries(target).find(function(row){try{return holding(row[1],row[0]).资产编号===a.资产编号}catch(e){return false}});
    if(a.类型!=='公司股权' && (existing||Object.hasOwn(target,t.名称)))throw Error('接收方已有同名资产，需先核对');
    var value=Math.round(a.估值*t.比例/a.持有比例),newAsset=clone(a);delete newAsset.名称;newAsset.持有比例=t.比例;newAsset.估值=value;newAsset.获得时间=stamp(N);
    if(t.买方==='user' && value+(existing?Number(existing[1].估值):0)>1e13)throw Error('接收后单项资产估值超过原存档上限，未交割');
    if(newAsset.经营)newAsset.经营=Object.assign({},newAsset.经营,{负责人:'',上期现金:0,上期估值变化:0,上次结算:''});
    if(existing){var b=holding(existing[1],existing[0]);if(a.类型!=='公司股权'||round(b.持有比例+t.比例)>100)throw Error('接收后股份总量异常');newAsset=Object.assign({},existing[1],{资产编号:a.资产编号,持有比例:round(b.持有比例+t.比例),估值:b.估值+value});target[existing[0]]=newAsset}
    else{if(Object.hasOwn(target,t.名称))throw Error('接收方存在同名不同资产');target[t.名称]=newAsset}
    if(a.类型==='公司股权' && round(a.持有比例-t.比例)>0)source[t.资产键]=Object.assign({},source[t.资产键],{资产编号:a.资产编号,持有比例:round(a.持有比例-t.比例),估值:a.估值-value});else delete source[t.资产键];
    [source[t.资产键],existing?target[existing[0]]:target[t.名称]].forEach(function(x){if(x && x.类型==='公司股权')x.描述=String(x.描述||'').replace(/(?:持有比例|所占份[额子]|持股比例)\s*[:：]\s*\d+(?:\.\d+)?\s*%/g,'持有比例：'+x.持有比例+'%')});return value;
  }
  function finish(S,id,response,note){return atomic(S,function(N){var st=state(N),t=st.交易[key(id)];if(!t)throw Error('交易不存在');if(t.状态!=='待回应')return clone(t);if(!['接受','拒绝','取消'].includes(response))throw Error('交易回应无效');
    if(response==='接受'){
      if(t.资产快照.背包编号)throw Error('旧道具赠送已停用，请取消该请求');
      var current=holdings(N,t.卖方)[t.资产键];if(!current)throw Error('卖方资产已不在，未交割');
      var c=wallet(N,t.买方).存款;if(t.价格 && (c===null||c<t.价格))throw Error('交割时买方存款不足或未知');
      // Persist the isolated transaction state before mutating NPC accounts.
      N.经济系统=st;var value=moveAsset(N,t);if(t.价格){cashChange(N,t.买方,-t.价格,id+'.pay');cashChange(N,t.卖方,t.价格,id+'.receive');if(t.买方==='user')cashChange(N,'user',Math.round(t.价格*t.返现倍数),id+'.cashback')}
      st=state(N);t=st.交易[id];t.实际份额估值=value;t.状态='已完成';t.完成时间=stamp(N);t.返现=t.买方==='user'?Math.round(t.价格*t.返现倍数):0;
    }else t.状态=response==='拒绝'?'已拒绝':'已取消';
    t.结果说明=text(note,600);st.交易[id]=t;N.经济系统=st;return clone(t)})}
  function score(S,value){var r=rules(S),v=num(value,1,100,true),base=v<=30?20000:v<=50?50000:v<=70?200000:v<=85?500000:v<=95?1000000:5000000;return {积分:Math.floor(Math.floor(v*base*.5/10000)*r.积分奖励倍率),现金:v<71?0:Math.floor(v*base*(v<=85?.2:v<=95?.3:.5)*r.现金奖励倍率)}}
  function verifyAsset(S,name,ratio){return atomic(S,function(N){key(name);num(ratio,.01,100,false);if(round(ratio)!==ratio)throw Error('股份比例最多保留两位小数');var raw=obj(obj(N.user).名下资产)[name];if(!raw||raw.类型!=='公司股权')throw Error('这项公司股权已不存在');var updated=Object.assign({},raw,{持有比例:ratio}),a=holding(updated,name);updated.资产编号=a.资产编号;updated.描述=String(raw.描述||'').replace(/(?:持有比例|所占份[额子]|持股比例)\s*[:：]\s*\d+(?:\.\d+)?\s*%/g,'')+'；持有比例：'+ratio+'%';N.user.名下资产[name]=updated;return {名称:name,比例:ratio,份额估值:a.估值}})}
  function syncCompanies(S){var st=state(S),prices={};Object.entries(obj(obj(S.user).名下资产)).forEach(function(row){try{var a=holding(row[1],row[0]);if(a.类型==='公司股权')prices[a.资产编号]=a.估值/a.持有比例}catch(e){}});Object.values(st.人物财务).forEach(function(w){Object.entries(obj(w.资产)).forEach(function(row){try{var a=holding(row[1],row[0]);if(a.类型==='公司股权'&&Object.hasOwn(prices,a.资产编号))row[1].估值=Math.round(prices[a.资产编号]*a.持有比例)}catch(e){}})});S.经济系统=st;return S}
  function ingest(S,before){
    var receipts=obj(obj(S.微信社交).事件回执),old=obj(obj(before.微信社交).事件回执);
    for(var pair of Object.entries(receipts)){var rid=pair[0],r=pair[1],tag='wechat.'+rid;
      if(!r)continue;
      if(r.类型==='转账'&&r.状态==='已结算'&&obj(old[rid]).状态!=='已结算'&&!state(S).收支记录[tag]){
        var persons=people(S).filter(function(p){return p.name===r.对象});
        if(persons.length===1){try{cashChange(S,persons[0].key,money(Number(r.金额)),tag)}catch(error){var failed=state(S);failed.处理记录[tag]={结果:'未应用',说明:error.message};S.经济系统=failed}}
        else{var missed=state(S);missed.处理记录[tag]={结果:'未应用',说明:persons.length?'转账对象在人物档案中重名，请用完整档案键核对姓名':'转账对象没有长期人物档案，请先建档再转账'};S.经济系统=missed}
      }else if(r.类型==='赠礼'&&r.状态==='已结算'&&!state(S).处理记录[tag]){
        var giftNote=state(S);giftNote.处理记录[tag]={结果:'未应用',说明:'微信赠礼不进入资产；请从「名下资产」发起赠送，对方在正文接受后交割'};S.经济系统=giftNote;
      }
    }
    var paid=obj(obj(S.委派任务系统).收款记录),previous=obj(obj(before.委派任务系统).收款记录);
    for(var row of Object.entries(paid)){var id=row[0],receipt=row[1],token='delegate.'+id;if(!receipt||receipt.结果!=='已结算'||previous[id]||state(S).收支记录[token])continue;
      try{atomic(S,function(N){var peer=person(N,receipt.对象);cashChange(N,peer.key,money(Number(receipt.现金)),token);var target=assetMap(N,peer.key);Object.entries(obj(receipt.物品)).forEach(function(item){var name=Object.hasOwn(target,item[0])?item[0]+' · '+id:item[0];if(Object.hasOwn(target,name))throw Error('委派物品登记冲突');target[name]=clone(item[1])});return true})}
      catch(error){var st=state(S);st.处理记录[token]={结果:'未应用',说明:error.message};S.经济系统=st}
    }return S;
  }
  function reconcile(S,before,body,context){
    var incoming=clone(obj(obj(S.经济系统).候选)),st=state(before);S.经济系统=st;S.神豪规则=clone(before.神豪规则||defaults());
    for(var entry of Object.entries(incoming).slice(0,16)){
      var id=entry[0],e=obj(entry[1]),token=context.floor+'.'+context.swipe+'.'+id;if(st.处理记录[token])continue;
      try{var proof=text(e.依据,600);if(proof.length<4||!body.includes(proof))throw Error('缺少本轮正文中的明确依据');
        if(e.类型==='初始化财务'){var p=person(S,e.对象);if(!proof.includes(p.name))throw Error('财务依据需包含目标姓名');initNpc(S,e.对象,e)}
        else if(e.类型==='交易回应'){var t=state(S).交易[e.交易编号];if(!t||!proof.includes(t.姓名))throw Error('交易依据需包含对应NPC姓名');if(!['接受','拒绝'].includes(e.回应))throw Error('NPC回应无效');if(context.moneyPatched){S.user.现金余额=before.user.现金余额;if(before.user.现金!==undefined)S.user.现金=before.user.现金;S.user.名下资产=clone(before.user.名下资产||{});context.moneyPatched=false;st.处理记录[token+'.guard']={结果:'已应用',说明:'忽略交易回应中的重复钱物写入，按保存的交易条件交割'};S.经济系统=st}finish(S,e.交易编号,e.回应,e.说明||proof)}
        else if(e.类型==='人物债务'){var debtor=person(S,e.对象);if(!proof.includes(debtor.name))throw Error('债务依据需包含本人姓名');registerDebt(S,debtor.key,e)}
        else if(e.类型==='人物收支'){var who=person(S,e.对象);if(!proof.includes(who.name))throw Error('收支依据需包含本人姓名');var amount=e.币种===undefined?num(e.金额,-LIMIT,LIMIT,false):baseAmount(S,e.金额,e.币种);var event=key(e.事件编号),receipt='npc2.'+JSON.stringify([who.key,event]),legacy=st.收支记录['npc.'+event];if(!st.收支记录[receipt] && (!legacy||legacy.对象!==who.key))cashChange(S,who.key,amount,receipt)}
        else throw Error('不支持的经济候选类型');
        st=state(S);st.处理记录[token]={结果:'已应用',说明:proof};
      }catch(error){st=state(S);st.处理记录[token]={结果:'未应用',说明:error.message}}
      S.经济系统=st;
    }
    ingest(S,before);syncCompanies(S);S.经济系统.候选={};derive(S);return S;
  }
  // 提示词投影：只保留模型决策需要的事实，去掉与顶层重复的规则副本、纯记账字段和长叙述。
  function clip(v,n){var s=String(v==null?'':v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').trim();return s.length>n?s.slice(0,n):s;}
  function briefAsset(raw){
    var a=obj(raw),out={};
    if(a.类型)out.类型=a.类型;
    if(a.名称)out.名称=a.名称;
    if(a.估值!==undefined)out.估值=a.估值;
    if(a.持有比例!==undefined&&a.持有比例!==100)out.持有比例=a.持有比例;
    if(a.描述)out.描述=clip(a.描述,50);
    var b=obj(a.经营);
    if(Object.keys(b).length&&(b.负责人||Number(b.员工)>0||b.行业地位||(b.运营状况&&b.运营状况!=='平稳')||Number(b.上期现金)||Number(b.上期估值变化)))
      out.经营={运营状况:b.运营状况,员工:b.员工,行业地位:b.行业地位,上期现金:b.上期现金,上期估值变化:b.上期估值变化,上次结算:b.上次结算,负责人:b.负责人};
    return out;
  }
  function tradeView(raw){
    var t=obj(raw),out={};
    ['编号','名称','方式','状态','对象','价格','份额估值','返现','返现倍数','资产编号','完成时间'].forEach(function(k){if(t[k]!==undefined)out[k]=t[k];});
    if(t.结果说明)out.结果说明=clip(t.结果说明,60);
    if(t.资产快照)out.资产快照=briefAsset(t.资产快照);
    return out;
  }
  function financeView(table){
    var out={};
    Object.entries(obj(table)).forEach(function(entry){
      var v=obj(entry[1]),row={};
      ['存款','负债','负债说明','资料性质'].forEach(function(k){if(v[k]!==undefined)row[k]=v[k];});
      if(v.来源说明)row.来源说明=clip(v.来源说明,80);
      var assets={};
      Object.entries(obj(v.资产)).forEach(function(a){assets[a[0]]=briefAsset(a[1]);});
      if(Object.keys(assets).length)row.资产=assets;
      out[entry[0]]=row;
    });
    return out;
  }
  function currencyView(S,stageId){
    var c=currencyProjection(S,stageId);
    // 规则字段与 神豪规则 逐字重复；写回规则与世界书重复，均不进提示词。
    delete c.写回规则;
    return c;
  }
  function project(S,stageId){
    var st=state(S);
    return {币种上下文:currencyView(S,stageId),人物财务:financeView(st.人物财务),近期债务登记:Object.entries(st.债务记录).slice(-10),待回应交易:Object.values(st.交易).filter(function(t){return t.状态==='待回应'&&!obj(t.资产快照).背包编号}).map(tradeView),近期交易:Object.values(st.交易).filter(function(t){return t.状态!=='待回应'}).slice(-5).map(tradeView),近期收支:Object.entries(st.收支记录).slice(-10),近期处理:Object.entries(st.处理记录).slice(-5).map(function(e){return [e[0],{结果:obj(e[1]).结果,说明:clip(obj(e[1]).说明,60)}];})}
  }
  return {version:VERSION,allCurrencies:allCurrencies,currencies:currencies,stageDefaultCurrency:stageDefaultCurrency,defaultFx:defaultFx,currencyConfig:currencyConfig,currency:currency,currencyNumber:currencyNumber,currencyMoney:currencyMoney,baseAmount:baseAmount,configureCurrency:configureCurrency,currencyProjection:currencyProjection,obj:obj,clone:clone,key:key,money:money,defaults:defaults,validateRules:validateRules,rules:rules,rate:rate,derive:derive,blank:blank,state:state,configure:configure,people:people,person:person,wallet:wallet,financeSummary:financeSummary,registerDebt:registerDebt,holdings:holdings,holding:holding,assetsView:assetsView,initNpc:initNpc,cashChange:cashChange,reserved:reserved,availableCash:availableCash,draft:draft,publish:publish,finish:finish,verifyAsset:verifyAsset,score:score,ingest:ingest,syncCompanies:syncCompanies,reconcile:reconcile,project:project};
})();

var EconomyRecord=z.object({}).passthrough();
var EconomyAsset=z.object({资产编号:z.string().optional(),类型:z.string(),估值:z.number().nonnegative(),持有比例:z.number().positive().max(100).optional(),描述:z.string(),获得时间:z.string(),经营:EconomyRecord.optional()}).passthrough();
var EconomyTrade=z.object({编号:z.string(),请求编号:z.string(),对象:z.string(),姓名:z.string(),方式:z.enum(['赠送','卖出','买入']),卖方:z.string(),买方:z.string(),资产键:z.string(),资产编号:z.string(),名称:z.string(),比例:z.number().positive(),价格:z.number().nonnegative(),份额估值:z.number().nonnegative(),资产快照:EconomyRecord,规则:EconomyRecord,返现倍数:z.number().positive(),创建时间:z.string(),说明:z.string(),状态:z.enum(['待回应','已完成','已拒绝','已取消']),结果说明:z.string(),完成时间:z.string().optional(),实际份额估值:z.number().optional(),返现:z.number().optional()}).passthrough();
var EconomyDebtRecord=z.object({对象:z.string(),原负债:z.number().nonnegative().max(100000000000000).nullable(),负债:z.number().nonnegative().max(100000000000000).nullable(),说明:z.string(),时间:z.string()}).passthrough();
var EconomyRules=z.object({版本:z.literal('1.5.0').prefault('1.5.0'),修订:z.number().int().nonnegative().prefault(0),返现模式:z.enum(['等级','固定','自定义档位']).prefault('等级'),固定倍数:z.number().min(1).max(1000).prefault(10),返现档位:z.array(z.object({门槛:z.number().nonnegative(),倍数:z.number().min(1).max(1000)})).prefault(ThomasEconomy.defaults().返现档位),现金奖励倍率:z.number().min(0).max(100).prefault(1),积分奖励倍率:z.number().min(0).max(100).prefault(1),兑换比例:z.number().int().min(1).max(1e9).prefault(4000),经营现金倍率:z.number().min(0).max(100).prefault(1),经营估值倍率:z.number().min(0).max(100).prefault(1)}).passthrough();
var EconomyAllCurrencies=typeof ThomasEconomy.allCurrencies==='function'?ThomasEconomy.allCurrencies():ThomasEconomy.currencies();
var EconomyFxShape={};EconomyAllCurrencies.forEach(function(c){EconomyFxShape[c.code]=c.code==='CNY'?z.literal(1).prefault(1):z.number().min(0.000001).max(10000000000).prefault(ThomasEconomy.defaultFx()[c.code])});
var EconomyCurrencyCodes=EconomyAllCurrencies.map(function(c){return c.code;});
EconomyRules=EconomyRules.extend({显示币种:z.enum(EconomyCurrencyCodes).prefault('CNY'),游戏汇率:z.object(EconomyFxShape).strict().prefault(ThomasEconomy.defaultFx())});
var EconomyData=z.object({版本:z.literal('1.5.0').prefault('1.5.0'),序号:z.number().int().nonnegative().prefault(0),人物财务:z.record(z.string(),z.object({存款:z.number().nonnegative().nullable(),负债:z.number().nonnegative().max(100000000000000).nullable().prefault(null),负债说明:z.string().prefault(''),资产:z.record(z.string(),EconomyAsset).prefault({}),资料性质:z.enum(['原创','现实','未知']),来源说明:z.string(),初始化时间:z.string(),初始化完成:z.boolean().optional(),已知入账:z.number().nonnegative().prefault(0)}).passthrough()).prefault({}),债务记录:z.record(z.string(),EconomyDebtRecord).prefault({}),交易:z.record(z.string(),EconomyTrade).prefault({}),候选:z.record(z.string(),EconomyRecord).prefault({}),处理记录:z.record(z.string(),z.object({结果:z.enum(['已应用','未应用']),说明:z.string()}).passthrough()).prefault({}),收支记录:z.record(z.string(),z.object({对象:z.string(),金额:z.number(),时间:z.string()}).passthrough()).prefault({})}).passthrough();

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

// Full collection shapes for the checkpoint model. Legacy objects remain lossless until explicit migration.
var WorldSourceSchema=z.object({来源类型:z.enum(['正文','既有记录','手动确认','旧档迁移']),来源楼层:z.number().int().nullable(),候选回复标识:z.number().int().nullable(),原文锚点:z.string(),引用路径:z.string(),剧情时间:z.object({日期:z.string(),时间:z.string()}).passthrough()}).passthrough();
var WorldRefSchema=z.object({引用类型:z.enum(['世界事件','世界事实','任务','约定','资产回执','名望事件','人物档案','迁移旧消息']),引用值:z.string().min(1),校验状态:z.enum(['已核对','待核对']).optional()}).passthrough();
var WorldPartySchema=z.object({类型:z.enum(['玩家','人物','组织','环境']),名称:z.string().min(1).max(80),档案引用:z.string().optional()}).passthrough();
var WorldStepSchema=z.object({说明:z.string().max(160),触发方式:z.enum(['时间','条件','时间且条件','待核对','无后续']),最早有效分钟:z.number().nullable(),截止有效分钟:z.number().nullable(),条件:z.array(z.object({类型:z.enum(['已确认剧情事实','任务状态','约定状态','资产回执','实际接触']),目标引用:WorldRefSchema,预期值:z.union([z.string(),z.boolean(),z.number()])}).passthrough()).max(6)}).passthrough();
var WorldEventSchema=z.object({编号:z.string().min(1),标题:z.string().min(1).max(40),类型:z.enum(['商业','媒体','官方','情感','人际','意外']),来源类:z.enum(['玩家后果','世界自主','手动采纳','旧档迁移']),因果依据:z.string().min(1).max(160),涉及方:z.array(WorldPartySchema).min(1).max(6),阶段:z.enum(['酝酿','进行中','已收束','已取消']),当前事实:z.string().max(240),下一步:WorldStepSchema,优先级:z.enum(['高','中','低']),公开范围:z.enum(['内部','相关人','圈内','公开']),父事件:z.string().nullable(),关联引用:z.array(WorldRefSchema).max(6),后续归属:z.enum(['世界','任务','约定','结束']),创建依据:WorldSourceSchema,最新依据:WorldSourceSchema,首次可呈现序号:z.number().int().nullable(),上次主呈现序号:z.number().int().nullable(),结束摘要:z.string().max(160)}).passthrough();
var WorldFactSchema=z.object({编号:z.string(),主体:z.array(WorldPartySchema),事实摘要:z.string().max(160),来源事件:z.string().nullable(),来源依据:WorldSourceSchema,有效状态:z.enum(['有效','已更正']),更正事实:z.string().nullable()}).passthrough();
var WorldKnowledgeSchema=z.object({记录编号:z.string(),人物姓名:z.string(),档案引用:z.string(),对象引用:WorldRefSchema,听说内容:z.string().max(160),渠道:z.enum(['现场目击','圈内传闻','媒体报道','本人告知','公开资料']),渠道依据:WorldSourceSchema,相信程度:z.enum(['存疑','半信','确信']),获知有效分钟:z.number().nullable(),最后提及序号:z.number().int(),状态:z.enum(['有效','过时','已澄清']),更正来源:WorldRefSchema.nullable()}).passthrough();
var WorldCandidateSchema=z.object({候选编号:z.string().min(1),操作种类:z.enum(['新建事件','更新事件事实','更新下一步','收束事件','取消事件','登记重要结果','登记人物动向','更新组织态度']),目标编号:z.string().optional(),提交内容:z.record(z.string(),z.unknown()),来源依据:z.object({来源类型:z.literal('正文'),来源楼层:z.union([z.number().int(),z.literal('本轮')]),原文锚点:z.string().min(1),候选回复标识:z.number().int().optional()}).passthrough(),依赖候选编号:z.array(z.string()).optional()}).passthrough();
var WorldSocialTimeSchema=z.object({日期:z.string(),时间:z.string(),有效分钟:z.number().nullable()}).passthrough();
var WorldV2Schema=z.object({
  版本:z.literal('2.0.0'),
  时钟:z.object({有效分钟:z.number().nullable(),日期:z.string(),时间:z.string(),状态:z.enum(['未初始化','正常','待核对']),说明:z.string()}).passthrough(),
  调度:z.object({正文序号:z.number().int().nonnegative(),事务:z.string(),额度:z.object({主呈现:z.number().int().nonnegative(),播种:z.number().int().nonnegative(),场外进展:z.number().int().nonnegative(),新增动向:z.number().int().nonnegative().optional()}),上次主呈现:z.string().nullable(),组织态度基准:z.record(z.string(),z.number().finite()).optional()}).passthrough(),
  事件:z.record(z.string(),WorldEventSchema),事实索引:z.record(z.string(),WorldFactSchema),认知记录:z.record(z.string(),WorldKnowledgeSchema),
  势力态度:z.record(z.string(),z.object({类型:z.string(),对user态度:z.number(),关注点:z.string(),最近动作:z.string(),关联事件:z.string().nullable().optional(),最新依据:WorldSourceSchema.optional(),更新时间:WorldSocialTimeSchema.optional()}).passthrough()),
  人物动向:z.record(z.string(),z.object({去向:z.string(),正在做:z.string(),意图:z.string(),可能登场:z.string(),距今轮数:z.number().optional(),档案引用:z.string().optional(),状态:z.enum(['有效','待核对','已失效']).optional(),关联事件:z.string().nullable().optional(),最新依据:WorldSourceSchema.optional(),更新时间:WorldSocialTimeSchema.optional()}).passthrough()),
  榜单变动:z.record(z.string(),z.object({涨跌:z.enum(['涨','跌']),幅度:z.number(),原因:z.string(),距今轮数:z.number().optional()}).passthrough()),
  待处理候选:z.array(WorldCandidateSchema),
  处理回执:z.array(z.object({候选编号:z.string(),目标编号:z.string(),结果:z.enum(['已应用','重复跳过','拒绝','待核对']),原因:z.string()}).passthrough()),
  去重索引:z.record(z.string(),z.object({指纹:z.string(),目标编号:z.string(),来源事务:z.string()}).passthrough()),
  迁移:z.object({状态:z.enum(['无需迁移','待预览','待核对','已完成','失败']),源版本:z.string(),目标版本:z.string(),旧键映射:z.record(z.string(),z.string()),待核对项目:z.array(z.object({旧路径:z.string(),缺失信息:z.string(),原始值:z.unknown(),建议处理:z.string(),已确认:z.boolean()}).passthrough()),旧版留存:z.record(z.string(),z.unknown())}).passthrough()
}).passthrough();
var WorldSchema=z.preprocess(function(v){return v===undefined?ThomasWorld.blank():v;},z.union([WorldV2Schema,z.object({}).passthrough().refine(function(v){return v.版本!=='2.0.0';},'新世界结构损坏，禁止退回旧结构继续运行')]));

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
  function _isFakeUnk(v) {
    if (v === undefined || v === null) return true;
    const s = String(v).trim();
    return !s || /^(?:未知|待定|待补充|未提及|不详|暂无|未设定|未观测|待AI判定|null|n\/a|--|—)$/i.test(s);
  }
  function _parseMeasureNum(v) {
    if (typeof v === 'number' && Number.isFinite(v) && v > 0) return v;
    if (typeof v === 'string') {
      const m = v.trim().match(/^(\d+(?:\.\d+)?)/);
      if (m) { const n = Number(m[1]); if (Number.isFinite(n) && n > 0) return n; }
    }
    return undefined;
  }
  function role(raw, archive) {
    if (!object(raw)) return raw;
    const legacy = ['外貌','服饰','特殊标记', ...(archive ? ['外貌描写','衣着'] : ['立绘状态'])];
    const aliasKeys = ['与主角的关系','关系','内心','心理','内心独白','当前动作','动作','服装','穿搭','处女','怀孕','婚恋状态','配偶','是否为处女','避孕手段','内射态度','内射接受条件','生育意愿','套子态度','生理期','是否怀孕','现有子嗣','预产期','预产期类型'];
    const oldFill = object(raw.私密档案) && raw.私密档案.子宫填充度 !== undefined;
    const hasNumAge = typeof raw.年龄 === 'number' && Number.isFinite(raw.年龄);
    const hasStrMeasure = typeof raw.身高 === 'string' || typeof raw.体重 === 'string';
    const hasAlias = aliasKeys.some(k => raw[k] !== undefined) || (object(raw.私密档案) && object(raw.私密档案.性经历) && raw.私密档案.性经历.与主角 !== undefined);
    if (!oldFill && !hasNumAge && !hasStrMeasure && !hasAlias && !legacy.some(k => raw[k] !== undefined)) return raw;
    const out = copy(raw);
    // 通用别名与类型清洗（针对 Helium / Gemini 等高服从模型常见变体）
    if (typeof out.年龄 === 'number' && Number.isFinite(out.年龄)) out.年龄 = Math.round(out.年龄) + '岁';
    if (typeof out.身高 === 'string') { const hn = _parseMeasureNum(out.身高); if (hn !== undefined) out.身高 = hn; }
    if (typeof out.体重 === 'string') { const wn = _parseMeasureNum(out.体重); if (wn !== undefined) out.体重 = wn; }
    if (_isFakeUnk(out.与user的关系)) {
      if (!_isFakeUnk(out.与主角的关系)) out.与user的关系 = String(out.与主角的关系).trim();
      else if (!_isFakeUnk(out.关系)) out.与user的关系 = String(out.关系).trim();
    }
    delete out.与主角的关系; delete out.关系;
    if (_isFakeUnk(out.心声)) {
      const mMind = out.内心 ?? out.心理 ?? out.内心独白;
      if (!_isFakeUnk(mMind)) out.心声 = String(mMind).trim();
    }
    delete out.内心; delete out.心理; delete out.内心独白;
    if (_isFakeUnk(out.当前行为)) {
      const mAct = out.当前动作 ?? out.动作;
      if (!_isFakeUnk(mAct)) out.当前行为 = String(mAct).trim();
    }
    delete out.当前动作; delete out.动作;
    if (!archive && (out.服装 || out.穿搭) && !object(out.衣着)) {
      const clSrc = out.服装 || out.穿搭;
      if (object(clSrc)) out.衣着 = clSrc;
      else if (typeof clSrc === 'string' && clSrc.trim()) out.衣着 = { 上装: clSrc.trim() };
    }
    delete out.服装; delete out.穿搭;
    // 扁平错写的私密字段自动折叠进 私密档案（不覆盖已有非空值）
    const flatPrivMap = [['处女','是否为处女'],['怀孕','是否怀孕'],['婚恋状态','婚恋状态'],['配偶','配偶'],['是否为处女','是否为处女'],['避孕手段','避孕手段'],['内射态度','内射态度'],['内射接受条件','内射接受条件'],['生育意愿','生育意愿'],['套子态度','套子态度'],['生理期','生理期'],['是否怀孕','是否怀孕'],['现有子嗣','现有子嗣'],['预产期','预产期'],['预产期类型','预产期类型']];
    for (const [srcK, dstK] of flatPrivMap) {
      if (out[srcK] === undefined) continue;
      if (!object(out.私密档案)) out.私密档案 = {};
      if (_isFakeUnk(out.私密档案[dstK]) && !_isFakeUnk(out[srcK])) {
        out.私密档案[dstK] = out[srcK];
      }
      delete out[srcK];
    }
    if (object(out.私密档案) && object(out.私密档案.性经历) && object(out.私密档案.性经历.与主角)) {
      if (!object(out.私密档案.性经历.与user)) out.私密档案.性经历.与user = out.私密档案.性经历.与主角;
      delete out.私密档案.性经历.与主角;
    }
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
    if (out && typeof out === 'object' && !object(out.调教室)) {
      if (out === stat) out = {...stat};
      out.调教室 = bdsmNormalizeRoot(stat.调教室);
    }
    return out;
  }
  return {prepare,stage,amount};
})();


// V6.15: 调教室容错与类型归一化（防数字尺寸/空数组/纯字符串被外层 .catch({}) 整棵抹空）
function bdsmNormalizeText(v, dft, unitSuffix) {
  if (v === undefined || v === null) return dft;
  if (typeof v === 'number') return Number.isFinite(v) ? (String(v) + (unitSuffix || '')) : dft;
  if (typeof v === 'string') {
    const s = v.trim();
    return s ? s : dft;
  }
  if (typeof v === 'boolean') return v ? '已启用' : dft;
  try {
    const s = JSON.stringify(v);
    return s && s !== '{}' && s !== '[]' ? s : dft;
  } catch (_) {
    return dft;
  }
}
function bdsmNormalizeRecord(v, fallbackKey, arrayItemVal) {
  if (v === undefined || v === null) return {};
  if (Array.isArray(v)) {
    const out = {};
    v.forEach((item, idx) => {
      if (typeof item === 'string' && item.trim()) {
        out[arrayItemVal ? item.trim() : (fallbackKey + (idx + 1))] = arrayItemVal || item.trim();
      } else if (item && typeof item === 'object') {
        const key = String(item.名称 || item.姓名 || item.name || (fallbackKey + (idx + 1))).trim();
        if (key) out[key] = item;
      }
    });
    return out;
  }
  if (typeof v === 'object') return v;
  if (typeof v === 'string') {
    const s = v.trim();
    if (!s || /^(?:无|暂无|空|none|null)$/i.test(s)) return {};
    return { [fallbackKey || '说明']: s };
  }
  if (typeof v === 'boolean') return v ? { 状态: '已启用' } : {};
  return {};
}
function bdsmNormalizeRoot(v) {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return {};
  if (typeof v.名称 === 'string' && v.名称.trim() && (v.布局地图 || v.设施与用具 || v.所在位置)) {
    const roomName = v.名称.trim();
    const copy = Object.assign({}, v);
    delete copy.名称;
    return { [roomName]: copy };
  }
  const out = {};
  Object.entries(v).forEach(([k, room]) => {
    const key = String(k || '').trim();
    if (!key || !room || typeof room !== 'object' || Array.isArray(room)) return;
    out[key] = room;
  });
  return out;
}

// v1.8.1: 全量防“未知”同义词归一化与纯逻辑推导（z.preprocess 前置拦截，避免 .catch("未知") 吞值）
function _shnIsFakeUnk(v) {
  if (v === undefined || v === null) return true;
  const s = String(v).trim();
  return !s || /^(?:未知|待定|待补充|未提及|不详|暂无|未设定|未观测|待AI判定|null|n\/a|--|—)$/i.test(s);
}
function shnNormalizePrivateSemantics(p) {
  if (!p || typeof p !== 'object' || Array.isArray(p)) return p;
  const isUnk = _shnIsFakeUnk;
  const out = { ...p };
  // 别名键兜底
  if (isUnk(out.是否为处女) && out.处女 !== undefined) out.是否为处女 = out.处女;
  if (isUnk(out.是否怀孕) && out.怀孕 !== undefined) out.是否怀孕 = out.怀孕;
  if (out.性经历 && typeof out.性经历 === 'object' && out.性经历.与主角 && typeof out.性经历.与主角 === 'object') {
    const h0 = { ...out.性经历 };
    if (!h0.与user || typeof h0.与user !== 'object') h0.与user = h0.与主角;
    delete h0.与主角;
    out.性经历 = h0;
  }
  // 1) 是否为处女 布尔/同义词归一化
  if (typeof out.是否为处女 === 'boolean') out.是否为处女 = out.是否为处女 ? '是' : '否';
  else if (typeof out.是否为处女 === 'string') {
    const sv = out.是否为处女.trim();
    if (/^(?:是|处女|未破处|雏|初女|纯洁|是[（(]处女[）)])$/.test(sv)) out.是否为处女 = '是';
    else if (/^(?:否|不是|非处|非处女|已破处|非雏|有过)$/.test(sv)) out.是否为处女 = '否';
  }
  // 2) 是否怀孕 布尔/同义词归一化
  if (typeof out.是否怀孕 === 'boolean') out.是否怀孕 = out.是否怀孕 ? '是' : '否';
  else if (typeof out.是否怀孕 === 'string') {
    const sp = out.是否怀孕.trim();
    if (/^(?:是|已孕|怀孕|怀孕中|妊娠|妊娠中|有孕|受孕)$/.test(sp)) out.是否怀孕 = '是';
    else if (/^(?:否|不是|未怀孕|未孕|没怀|无|没有|未受孕)$/.test(sp)) out.是否怀孕 = '否';
  }
  if (typeof out.怀孕几率 === 'number' && Number.isFinite(out.怀孕几率)) {
    out.怀孕几率 = Math.max(0, Math.min(100, Math.round(out.怀孕几率))) + '%';
  }
  // 3) 婚恋状态 同义词归一化（保留 7 枚举）
  if (typeof out.婚恋状态 === 'string') {
    const sm = out.婚恋状态.trim();
    if (/^(?:单身|未婚|未婚单身|无伴侣|独身)$/.test(sm)) out.婚恋状态 = '单身';
    else if (/^(?:交往中|恋爱中|热恋|有男友|有女友|有对象|订婚|已订婚|未婚妻|未婚夫|恋爱)$/.test(sm)) out.婚恋状态 = '有伴侣';
    else if (/^(?:同居中|未婚同居)$/.test(sm)) out.婚恋状态 = '同居';
    else if (/^(?:分居中|分居)$/.test(sm)) {
      out.婚恋状态 = '已婚';
      if (isUnk(out.配偶)) out.配偶 = '分居中';
      else if (String(out.配偶).indexOf('分居') < 0) out.配偶 = String(out.配偶) + '（分居中）';
    } else if (/^(?:人妻|已婚未育|已婚已育|新婚|成婚)$/.test(sm)) out.婚恋状态 = '已婚';
    else if (/^(?:离婚|离异单身)$/.test(sm)) out.婚恋状态 = '离异';
    else if (/^(?:寡居|丧夫|丧妻|守寡)$/.test(sm)) out.婚恋状态 = '丧偶';
    else if (/^(?:开放|开放关系|多伴侣|不婚开放)$/.test(sm)) out.婚恋状态 = '开放式关系';
  }
  // 4) 内射态度 同义词归一化
  if (typeof out.内射态度 === 'string') {
    const si = out.内射态度.trim();
    if (/^(?:坚决拒绝|绝不|不接受|严禁|排斥|抗拒|不允许|拒绝内射|绝对拒绝)$/.test(si)) out.内射态度 = '拒绝';
    else if (/^(?:视情况|看关系|安全期可|安全期可以|有条件|有条件同意|看感情|勉强接受|视心情)$/.test(si)) out.内射态度 = '有条件接受';
    else if (/^(?:愿意|同意|可以|接受内射|不排斥|配合)$/.test(si)) out.内射态度 = '接受';
    else if (/^(?:渴望|期待|主动要求|喜欢|欢迎|主动期待|非常喜欢|渴求)$/.test(si)) out.内射态度 = '主动期待';
  }
  // 5) 生育意愿 同义词归一化
  if (typeof out.生育意愿 === 'string') {
    const sb = out.生育意愿.trim();
    if (/^(?:不想生|丁克|不打算|拒绝生育|不愿意|无生育意愿|不要孩子)$/.test(sb)) out.生育意愿 = '不希望';
    else if (/^(?:暂无打算|目前不考虑|暂不|以后再说|顺其自然|暂时不想|未考虑|观望)$/.test(sb)) out.生育意愿 = '暂不考虑';
    else if (/^(?:想要|未来想要|期待|愿意生|以后想要|想要孩子|计划以后)$/.test(sb)) out.生育意愿 = '以后希望';
    else if (/^(?:备孕中|积极备孕|正在要孩子|备孕)$/.test(sb)) out.生育意愿 = '正在备孕';
  }
  // 6) 生理期 同义词归一化
  if (typeof out.生理期 === 'string') {
    const sc = out.生理期.trim();
    if (/^(?:安全|相对安全期)$/.test(sc)) out.生理期 = '安全期';
    else if (/^(?:排卵|危险期|易孕期)$/.test(sc)) out.生理期 = '排卵期';
    else if (/^(?:经期|例假|大姨妈|来潮|月经|生理期)$/.test(sc)) out.生理期 = '月经期';
    else if (/^(?:黄体|经前期)$/.test(sc)) out.生理期 = '黄体期';
    else if (/^(?:怀孕|孕期|妊娠|已孕)$/.test(sc)) out.生理期 = '妊娠期';
  }
  // 7) 预产期类型 同义词归一化
  if (typeof out.预产期类型 === 'string') {
    const sd = out.预产期类型.trim();
    if (/^(?:未怀孕|不适用|没有|暂无|未知)$/.test(sd) && out.是否怀孕 !== '是') out.预产期类型 = '无';
    else if (/^(?:医院确诊|已确认|确认)$/.test(sd)) out.预产期类型 = '确诊';
    else if (/^(?:估算|推算|预计)$/.test(sd)) out.预产期类型 = '预估';
  }
  // 8) 逻辑推导消除伪「未知」
  const isVirgin = out.是否为处女 === '是';
  if (isVirgin) {
    if (isUnk(out.初夜对象)) out.初夜对象 = '无（处女）';
    if (isUnk(out.是否怀孕)) out.是否怀孕 = '否';
    if (isUnk(out.现有子嗣)) out.现有子嗣 = '无';
  } else if (out.是否为处女 === '否' && isUnk(out.是否怀孕)) {
    out.是否怀孕 = '否';
  }
  if ((out.婚恋状态 === '单身' || out.婚恋状态 === '离异' || out.婚恋状态 === '丧偶') && isUnk(out.配偶)) {
    out.配偶 = '无';
  }
  if (out.内射态度 === '拒绝' && isUnk(out.内射接受条件)) {
    out.内射接受条件 = '无（明确拒绝）';
  } else if ((out.内射态度 === '接受' || out.内射态度 === '主动期待') && isUnk(out.内射接受条件)) {
    out.内射接受条件 = '无额外条件';
  }
  if (out.是否怀孕 === '否') {
    if (isUnk(out.怀孕几率)) out.怀孕几率 = '0%';
    if (isUnk(out.预产期)) out.预产期 = '无';
    if (isUnk(out.预产期类型)) out.预产期类型 = '无';
  }
  if (out.防护方法与现状 && typeof out.防护方法与现状 === 'object') {
    const pf = out.防护方法与现状;
    ['避孕手段','套子态度','最近防护事件','阴道健康隐患','肛门健康隐患','无套阴道交风险','无套肛交风险'].forEach(k => {
      const pv = pf[k];
      if (!isUnk(pv)) {
        if (isUnk(out[k]) || out[k] === '无' || out[k] === '健康无异常' || out[k] === '无风险' || out[k] === '视对象而定') {
          out[k] = String(pv).trim();
        }
      }
    });
  }
  const hist = out.性经历 && typeof out.性经历 === 'object' ? { ...out.性经历 } : null;
  const withUser = hist && hist.与user && typeof hist.与user === 'object' ? { ...hist.与user } : null;
  const noUserSex =
    (!withUser || ((withUser.内射次数 == null || Number(withUser.内射次数) === 0) && (withUser.高潮次数 == null || Number(withUser.高潮次数) === 0))) &&
    (!out.内射次数 || Number(out.内射次数) === 0);
  if (withUser) {
    if ((withUser.内射次数 == null || Number(withUser.内射次数) === 0) && isUnk(withUser.最近一次内射)) {
      withUser.最近一次内射 = '从未';
    }
    if (isVirgin) {
      if (withUser.高潮次数 == null) withUser.高潮次数 = 0;
      if (withUser.内射次数 == null) withUser.内射次数 = 0;
    }
    hist.与user = withUser;
    out.性经历 = hist;
  }
  if (out.避孕使用情况 && typeof out.避孕使用情况 === 'object') {
    const use = { ...out.避孕使用情况 };
    if (typeof use.状态 === 'string') {
      const us = use.状态.trim();
      if (/^(?:尚未发生亲密|未发生|无|不适用|未用|待定|未知)$/.test(us)) use.状态 = '未使用';
      else if (/^(?:已使用|正常|有效|成功)$/.test(us)) use.状态 = '有效使用';
      else if (/^(?:破损|滑落|失败|失效)$/.test(us)) use.状态 = '失败或破损';
      else if (/^(?:事后药|紧急避孕|补救|已补救)$/.test(us)) use.状态 = '已事后补救';
    }
    const noConfirm = isUnk(use.确认时间);
    if (noUserSex && (isUnk(use.状态) || use.状态 === '未使用') && noConfirm) {
      if (isUnk(use.方式)) use.方式 = '尚未发生亲密';
      use.状态 = '未使用';
      use.确认时间 = '尚未发生';
    } else if (use.状态 === '未使用' && noConfirm) {
      use.确认时间 = '尚未发生';
    }
    out.避孕使用情况 = use;
  }
  return out;
}

// V1.7.11: 古朝皇城后宫容错归一化（容错AI把主位/侧位/纪事写成简写字符串或键值表，空白态保留{}）
function palaceNormalizePerson(v, defRank) {
  if (!v) return null;
  if (typeof v === 'object' && !Array.isArray(v)) {
    const nm = String(v.姓名 || v.名称 || v.name || '').trim();
    if (!nm || /^(?:无|空|暂无|none|null)$/i.test(nm)) return null;
    const rk = String(v.位份 || v.品级 || v.rank || defRank || '未册封').trim() || '未册封';
    return { 姓名: nm, 位份: rk };
  }
  if (typeof v === 'string') {
    const s = v.trim();
    if (!s || /^(?:无|空|暂无|none|null)$/i.test(s)) return null;
    const m = s.match(/^([^\s（(]+)\s*[（(]([^）)]+)[）)]$/);
    if (m) return { 姓名: m[1].trim(), 位份: m[2].trim() || defRank || '未册封' };
    return { 姓名: s, 位份: defRank || '未册封' };
  }
  return null;
}
function palaceNormalizeSides(v) {
  const out = [];
  if (!v) return out;
  if (Array.isArray(v)) {
    v.forEach(item => {
      const p = palaceNormalizePerson(item, '未册封');
      if (p) out.push(p);
    });
    return out;
  }
  if (typeof v === 'object') {
    Object.keys(v).forEach(k => {
      const nm = String(k || '').trim();
      if (!nm) return;
      const val = v[k];
      if (typeof val === 'string') out.push({ 姓名: nm, 位份: val.trim() || '未册封' });
      else {
        const p = palaceNormalizePerson(val, '未册封');
        if (p) out.push(p);
        else out.push({ 姓名: nm, 位份: '未册封' });
      }
    });
    return out;
  }
  if (typeof v === 'string') {
    v.split(/[、,，;；]+/).forEach(tok => {
      const p = palaceNormalizePerson(tok, '未册封');
      if (p) out.push(p);
    });
  }
  return out;
}
function palaceNormalizeLogs(v) {
  if (!Array.isArray(v)) {
    if (typeof v === 'string' && v.trim()) return [{ 题: '宫廷纪事', 文: v.trim() }];
    return [];
  }
  return v.map(lg => {
    if (typeof lg === 'string') return lg.trim() ? { 题: '宫廷纪事', 文: lg.trim() } : null;
    if (lg && typeof lg === 'object') {
      const text = String(lg.文 || lg.text || lg.内容 || '').trim();
      if (!text) return null;
      return { 题: String(lg.题 || lg.t || '宫廷纪事').trim() || '宫廷纪事', 文: text };
    }
    return null;
  }).filter(Boolean).slice(-8);
}
function palaceNormalizeTerritory(raw, fallbackOwner) {
  const out = {};
  const ownerDef = String(fallbackOwner || '大晟天朝').trim() || '大晟天朝';
  if (!raw) return out;
  if (typeof raw === 'string') {
    raw.split(/[、,，;；/\n]+/).forEach(k => {
      const clean = String(k || '').trim();
      if (clean) out[clean] = ownerDef;
    });
    return out;
  }
  if (Array.isArray(raw)) {
    raw.forEach(item => {
      if (typeof item === 'string' && item.trim()) out[item.trim()] = ownerDef;
      else if (item && typeof item === 'object') {
        const k = String(item.地名 || item.国名 || item.名称 || item.name || '').trim();
        const o = String(item.归属 || item.势力 || item.owner || ownerDef).trim() || ownerDef;
        if (k) out[k] = o;
      }
    });
    return out;
  }
  if (typeof raw === 'object') {
    Object.keys(raw).forEach(k => {
      const clean = String(k || '').trim();
      const val = raw[k];
      if (!clean || val === false || val == null || val === '') return;
      out[clean] = val === true ? ownerDef : String(val).trim() || ownerDef;
    });
  }
  return out;
}

function palaceNormalizeRoot(v) {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return {};
  const rawPalaces = (v.宫殿 && typeof v.宫殿 === 'object' && !Array.isArray(v.宫殿)) ? v.宫殿 : {};
  const palaceKeys = Object.keys(rawPalaces).map(k => String(k || '').trim()).filter(Boolean);
  const rawTunnels = Array.isArray(v.暗道) ? v.暗道 : [];
  const outTerritory = palaceNormalizeTerritory(v.辖地 || v.占领辖地 || v.版图 || v.领土, v.国号帝号 || '大晟天朝');
  const territoryKeys = Object.keys(outTerritory);
  const rawHarem = v.宫闱;
  const hasHarem = rawHarem !== undefined && rawHarem !== null;
  const hasAny = !!v.已称帝 || palaceKeys.length > 0 || !!(v.国号帝号 && String(v.国号帝号).trim()) || !!(v.宫城名 && String(v.宫城名).trim()) || rawTunnels.length > 0 || territoryKeys.length > 0 || hasHarem;
  if (!hasAny) return {};
  const outPalaces = {};
  palaceKeys.forEach(pName => {
    const src = rawPalaces[pName];
    const obj = (src && typeof src === 'object' && !Array.isArray(src)) ? src : {};
    const mainP = palaceNormalizePerson(obj.主位, '未册封');
    const sidesArr = palaceNormalizeSides(obj.侧位).filter(sd => !mainP || sd.姓名 !== mainP.姓名);
    const mgrP = palaceNormalizePerson(obj.管事, '尚宫女史');
    const tagsArr = Array.isArray(obj.标签) ? obj.标签.map(x => String(x || '').trim()).filter(Boolean).slice(0, 8)
      : (typeof obj.标签 === 'string' ? obj.标签.split(/[、,，s]+/).filter(Boolean).slice(0, 8) : []);
    outPalaces[pName] = {
      制式: bdsmNormalizeText(obj.制式, '东西正宫'),
      规格: bdsmNormalizeText(obj.规格, '精工别院'),
      门禁: bdsmNormalizeText(obj.门禁, '凭腰牌出入'),
      用途: bdsmNormalizeText(obj.用途, '后宫居所'),
      匾额: bdsmNormalizeText(obj.匾额, ''),
      标签: tagsArr,
      备注: bdsmNormalizeText(obj.备注, ''),
      主位: mainP,
      侧位: sidesArr,
      管事: mgrP,
      纪事: palaceNormalizeLogs(obj.纪事)
    };
  });
  const outTunnels = rawTunnels.map(tn => {
    if (!tn || typeof tn !== 'object') return null;
    const f = String(tn.起点 || '').trim();
    const t = String(tn.终点 || '').trim();
    if (!f || !t || f === t) return null;
    return {
      起点: f,
      终点: t,
      类型: bdsmNormalizeText(tn.类型, '地下暗道'),
      双向: tn.双向 !== false,
      机关: bdsmNormalizeText(tn.机关, ''),
      秘级: bdsmNormalizeText(tn.秘级, '天子与本宫主位共知')
    };
  }).filter(Boolean);
  const out = {
    已称帝: !!v.已称帝 || palaceKeys.length > 0,
    国号帝号: bdsmNormalizeText(v.国号帝号, ''),
    宫城名: bdsmNormalizeText(v.宫城名, '大晟皇城 · 内廷后宫'),
    宫殿: outPalaces,
    暗道: outTunnels,
    辖地: outTerritory
  };
  if (hasHarem) out.宫闱 = palaceHaremNormalize(rawHarem);
  return out;
}

// V1.8.8: 宫闱生态为可选子对象；老档无此字段不落默认，保持原有皇城后宫字段与空态 {} 不变
function palaceHaremText(v, dft) {
  if (typeof v === 'string') {
    const s = v.trim();
    return s || dft || '';
  }
  if (typeof v === 'number' && Number.isFinite(v)) return String(v);
  return dft || '';
}
function palaceHaremBool(v) {
  if (v === true || v === false) return v;
  if (typeof v === 'number') return v === 1;
  if (typeof v === 'string') {
    const s = v.trim().toLowerCase();
    return s === 'true' || s === '1' || s === '是' || s === '开启' || s === '启用' || s === 'on' || s === 'yes';
  }
  return false;
}
function palaceHaremInt(v, dft, min, max) {
  const n = typeof v === 'number' ? v : (typeof v === 'string' && v.trim() ? Number(v.trim()) : NaN);
  if (!Number.isFinite(n)) return dft;
  return Math.min(max, Math.max(min, Math.round(n)));
}
function palaceHaremList(v) {
  if (Array.isArray(v)) return v.map(x => palaceHaremText(x, '')).filter(Boolean);
  if (typeof v === 'string') return v.split(/[、,，;；\n\r|]+/).map(x => x.trim()).filter(Boolean);
  return [];
}
function palaceHaremArray(v) {
  if (Array.isArray(v)) return v;
  if (v && typeof v === 'object') return [v];
  if (typeof v === 'string' && v.trim()) return [v];
  return [];
}
function palaceHaremFavor(v) {
  const out = {};
  if (!v || typeof v !== 'object' || Array.isArray(v)) return out;
  Object.keys(v).forEach(k => {
    const name = String(k || '').trim();
    if (!name || name === '__proto__' || name === 'prototype' || name === 'constructor') return;
    const src = v[k];
    let score = 0, reason = '';
    if (src && typeof src === 'object' && !Array.isArray(src)) {
      score = palaceHaremInt(src.恩宠值, 0, 0, 100);
      reason = palaceHaremText(src.近期事由, '');
    } else if (typeof src === 'number' || typeof src === 'string') {
      const n = Number(src);
      if (String(src).trim() !== '' && Number.isFinite(n)) score = palaceHaremInt(n, 0, 0, 100);
      else reason = palaceHaremText(src, '');
    } else {
      return;
    }
    out[name] = { 恩宠值: score, 近期事由: reason };
  });
  return out;
}
function palaceHaremRelations(v) {
  const out = [];
  palaceHaremArray(v).forEach(item => {
    let row = null;
    if (typeof item === 'string') {
      const s = item.trim();
      if (s) row = { 甲: s, 乙: '', 表面: '', 实态: '', 缘由: '' };
    } else if (item && typeof item === 'object' && !Array.isArray(item)) {
      row = {
        甲: palaceHaremText(item.甲, ''),
        乙: palaceHaremText(item.乙, ''),
        表面: palaceHaremText(item.表面, ''),
        实态: palaceHaremText(item.实态, ''),
        缘由: palaceHaremText(item.缘由, '')
      };
      if (!row.甲 && !row.乙 && !row.表面 && !row.实态 && !row.缘由) row = null;
    }
    if (row) out.push(row);
  });
  return out.slice(0, 12);
}
function palaceHaremFactions(v) {
  const out = [];
  palaceHaremArray(v).forEach(item => {
    let row = null;
    if (typeof item === 'string') {
      const s = item.trim();
      if (s) row = { 名称: s, 首领: '', 成员: [], 诉求: '' };
    } else if (item && typeof item === 'object' && !Array.isArray(item)) {
      row = {
        名称: palaceHaremText(item.名称, ''),
        首领: palaceHaremText(item.首领, ''),
        成员: palaceHaremList(item.成员),
        诉求: palaceHaremText(item.诉求, '')
      };
      if (!row.名称 && !row.首领 && !row.成员.length && !row.诉求) row = null;
    }
    if (row) out.push(row);
  });
  return out.slice(0, 6);
}
function palaceHaremEvents(v) {
  const out = [];
  palaceHaremArray(v).forEach(item => {
    let row = null;
    if (typeof item === 'string') {
      const s = item.trim();
      if (s) row = { 编号: '', 标题: s, 阶段: '', 相关人: [], 幕后真相: '', 主角已知: false, 更新时间: '' };
    } else if (item && typeof item === 'object' && !Array.isArray(item)) {
      row = {
        编号: palaceHaremText(item.编号, ''),
        标题: palaceHaremText(item.标题, ''),
        阶段: palaceHaremText(item.阶段, ''),
        相关人: palaceHaremList(item.相关人),
        幕后真相: palaceHaremText(item.幕后真相, ''),
        主角已知: palaceHaremBool(item.主角已知),
        更新时间: palaceHaremText(item.更新时间, '')
      };
      if (!row.编号 && !row.标题 && !row.阶段 && !row.相关人.length && !row.幕后真相 && !row.更新时间) row = null;
    }
    if (row) out.push(row);
  });
  return out.slice(-8);
}
function palaceHaremRecords(v) {
  const out = [];
  palaceHaremArray(v).forEach(item => {
    let row = null;
    if (typeof item === 'string') {
      const s = item.trim();
      if (s) row = { 时间: '', 纪要: s };
    } else if (item && typeof item === 'object' && !Array.isArray(item)) {
      row = { 时间: palaceHaremText(item.时间, ''), 纪要: palaceHaremText(item.纪要, '') };
      if (!row.时间 && !row.纪要) row = null;
    }
    if (row) out.push(row);
  });
  return out.slice(-10);
}
function palaceHaremNormalize(v) {
  let src = v;
  if (typeof src === 'string') {
    try {
      const parsed = JSON.parse(src);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) src = parsed;
    } catch (_) {}
  }
  const obj = (src && typeof src === 'object' && !Array.isArray(src)) ? src : {};
  const settings = (obj.设置 && typeof obj.设置 === 'object' && !Array.isArray(obj.设置)) ? obj.设置 : {};
  return {
    设置: {
      开启: palaceHaremBool(settings.开启),
      烈度: palaceHaremInt(settings.烈度, 1, 0, 4)
    },
    恩宠: palaceHaremFavor(obj.恩宠),
    关系: palaceHaremRelations(obj.关系),
    派系: palaceHaremFactions(obj.派系),
    事件: palaceHaremEvents(obj.事件),
    实录: palaceHaremRecords(obj.实录)
  };
}

const _dlCnOrd = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
const _dlBoneParts = ['头骨', '躯干骨', '左臂骨', '右臂骨', '左腿骨', '右腿骨', '外附魂骨'];
const _dlParseRingStr = raw => {
  const s = String(raw || '').trim();
  let color = '';
  if (/白金|暗金|赤金|灿金|金/.test(s)) color = '金';
  else if (/血红|暗红|红/.test(s)) color = '红';
  else if (/黑/.test(s)) color = '黑';
  else if (/紫/.test(s)) color = '紫';
  else if (/黄/.test(s)) color = '黄';
  else if (/白/.test(s)) color = '白';
  const mY = s.match(/([0-9一二三四五六七八九十百千万亿.+~-]+\s*年)/);
  let year = mY ? mY[1].replace(/\s+/g, '') : '';
  if (!year && color) year = color === '红' ? '十万年' : color === '黑' ? '万年' : color === '紫' ? '千年' : color === '黄' ? '百年' : color === '白' ? '十年' : '神赐';
  return { 颜色: color, 年限: year, 来源: s && s !== color ? s : '', 魂技列表: {} };
};
const _dlPickStr = (obj, keys) => {
  if (!obj || typeof obj !== 'object') return '';
  for (const k of keys) {
    const v = obj[k];
    if (v !== undefined && v !== null && String(v).trim()) return String(v).trim();
  }
  return '';
};
const _dlPreprocessSkill = raw => {
  if (typeof raw === 'string') return { 技能效果: raw.trim(), 视觉表现: '', 消耗与限制: '' };
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return raw;
  return {
    技能效果: _dlPickStr(raw, ['技能效果', '效果', '描述', '详细介绍', '简介', '机制', '说明', 'effect', 'desc']),
    视觉表现: _dlPickStr(raw, ['视觉表现', '异象', '视觉', '光效', '表现', '特效', 'visual']),
    消耗与限制: _dlPickStr(raw, ['消耗与限制', '消耗', '限制', '冷却', '魂力消耗', '代价', 'cost']),
  };
};
const _dlPreprocessSkillMap = raw => {
  if (!raw) return {};
  if (typeof raw === 'string') return raw.trim() ? { 魂技: { 技能效果: raw.trim() } } : {};
  if (Array.isArray(raw)) {
    const out = {};
    raw.forEach((it, i) => {
      if (typeof it === 'string' && it.trim()) out['魂技' + (i + 1)] = { 技能效果: it.trim() };
      else if (it && typeof it === 'object') out[_dlPickStr(it, ['名称', '技能名', '魂技名', 'name']) || ('魂技' + (i + 1))] = it;
    });
    return out;
  }
  return raw;
};
const _dlIsBlankOrUnknown = v => {
  const s = String(v === undefined || v === null ? '' : v).trim();
  return !s || /^(未知|未定|暂无|待定|未知来源|未知魂兽|未记录|无记录|未填|待补充|—|--|none|unknown)$/i.test(s);
};
const _dlNormSingleRing = it => {
  const o = { ...it };
  if (!o.魂技列表 && (o.魂技 || o.skills)) o.魂技列表 = o.魂技 || o.skills;
  if (!o.魂技列表 && (o.魂技名 || o.技能名 || o.魂技名称 || o.skill || o.效果 || o.技能效果 || o.effect)) {
    const nm = _dlPickStr(o, ['魂技名', '技能名', '魂技名称', 'skill']) || '魂技';
    o.魂技列表 = { [nm]: _dlPreprocessSkill(o) };
  }
  if (_dlIsBlankOrUnknown(o.颜色)) o.颜色 = _dlPickStr(o, ['颜色', '环色', '色', 'color']);
  if (_dlIsBlankOrUnknown(o.年限)) {
    let y = _dlPickStr(o, ['年数', '年份', '修为', '年限修为', 'age', 'year']);
    if (_dlIsBlankOrUnknown(y)) {
      const m = String((o.颜色 || '') + ' ' + (o.来源 || '')).match(/([0-9一二三四五六七八九十百千万亿两.]+\s*年)/);
      if (m) y = m[1].replace(/\s+/g, '');
    }
    if (!_dlIsBlankOrUnknown(y)) o.年限 = y;
    else if (o.年限 && _dlIsBlankOrUnknown(o.年限)) o.年限 = '';
  }
  if (_dlIsBlankOrUnknown(o.来源)) {
    const src = _dlPickStr(o, ['魂兽', '魂兽来源', '神赐来源', '出处', '获取方式', 'source']);
    o.来源 = _dlIsBlankOrUnknown(src) ? '' : src;
  }
  return o;
};
const _dlSplitTopLevel = (str, sepRe) => {
  const s = String(str || '').trim();
  if (!s) return [];
  const parts = [];
  let cur = '', depth = 0;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === '（' || ch === '(' || ch === '【' || ch === '[') depth++;
    else if ((ch === '）' || ch === ')' || ch === '】' || ch === ']') && depth > 0) depth--;
    if (depth === 0 && sepRe.test(ch)) {
      if (cur.trim()) parts.push(cur.trim());
      cur = '';
    } else cur += ch;
  }
  if (cur.trim()) parts.push(cur.trim());
  return parts;
};
const _dlPreprocessRings = raw => {
  if (!raw) return {};
  if (typeof raw === 'string') {
    const s = raw.trim();
    if (!s || /^(无|暂无|未附加|尚未附加魂环|none)$/i.test(s)) return {};
    const out = {};
    const parts = _dlSplitTopLevel(s, /[、/|；;+]/);
    (parts.length ? parts : [s]).forEach((part, idx) => {
      out[_dlCnOrd[idx] || String(idx + 1)] = _dlParseRingStr(part);
    });
    return out;
  }
  if (Array.isArray(raw)) {
    const out = {};
    raw.forEach((it, idx) => {
      const rk = _dlCnOrd[idx] || String(idx + 1);
      if (typeof it === 'string') out[rk] = _dlParseRingStr(it);
      else if (it && typeof it === 'object') out[rk] = _dlNormSingleRing(it);
    });
    return out;
  }
  if (typeof raw === 'object') {
    const out = {};
    for (const [rk, v] of Object.entries(raw)) {
      if (typeof v === 'string') out[rk] = _dlParseRingStr(v);
      else if (v && typeof v === 'object') out[rk] = _dlNormSingleRing(v);
    }
    return out;
  }
  return {};
};
const _dlSpiritMetaKeys = new Set([
  '名称','武魂名','武魂名称','name','品质','品阶','等级','quality',
  '类型','系别','分类','type','属性','元素','特性','attribute',
  '阶段','进化阶段','形态','外观','描述','简介','说明','变异状态','变异','本源','来源',
  '魂环','魂环列表','魂环配置','当前魂环','魂环数','魂环配比','rings',
  '魂技','魂技列表','技能','技能列表','skills'
]);
const _dlUnwrapDegen = v => {
  if (v && typeof v === 'object' && !Array.isArray(v) && typeof v.品质 === 'string' && v.品质.trim()) {
    const othersEmpty = Object.keys(v).every(k => {
      if (k === '品质') return true;
      const val = v[k];
      if (val === '' || val === null || val === undefined) return true;
      if (typeof val === 'string') return !val.trim();
      if (Array.isArray(val)) return val.length === 0;
      if (typeof val === 'object') return Object.keys(val).length === 0;
      return false;
    });
    if (othersEmpty) return v.品质.trim();
  }
  return v;
};
const _dlAttachLooseSkills = (rings, loose) => {
  if (!loose) return rings;
  const out = { ...rings };
  const items = [];
  if (typeof loose === 'string') _dlSplitTopLevel(loose, /[；;\n]/).forEach(p => { if (p) items.push(p); });
  else if (Array.isArray(loose)) loose.forEach(p => { if (p) items.push(p); });
  else if (typeof loose === 'object') Object.keys(loose).forEach(sk => items.push({ _k: sk, _v: loose[sk] }));
  items.forEach((it, idx) => {
    let rk = _dlCnOrd[idx] || String(idx + 1);
    let skName = '魂技' + (idx + 1);
    let skVal = null;
    let rawStr = '';
    if (typeof it === 'string') {
      rawStr = it.trim();
      const mOrd = rawStr.match(/第([一二三四五六七八九十\d]+)魂技/);
      if (mOrd) {
        const n = parseInt(mOrd[1], 10);
        rk = Number.isFinite(n) && n >= 1 ? (_dlCnOrd[n - 1] || String(n)) : mOrd[1];
      }
      const mPair = rawStr.match(/^([^（(：:]{1,28})[（(：:]([\s\S]+?)[）)]?$/);
      if (mPair) {
        skName = mPair[1].trim();
        skVal = { 技能效果: mPair[2].trim().replace(/[）)]$/, '') };
      } else {
        skName = rawStr.length <= 16 ? rawStr : ('第' + rk + '魂技');
        skVal = { 技能效果: rawStr };
      }
    } else if (it && typeof it === 'object') {
      skName = it._k || _dlPickStr(it, ['名称', '技能名', '魂技名', 'name']) || skName;
      const mOrd = String(skName).match(/第([一二三四五六七八九十\d]+)魂技/);
      if (mOrd) {
        const n = parseInt(mOrd[1], 10);
        rk = Number.isFinite(n) && n >= 1 ? (_dlCnOrd[n - 1] || String(n)) : mOrd[1];
      }
      skVal = _dlPreprocessSkill(it._v !== undefined ? it._v : it);
    }
    if (!skVal) return;
    if (!out[rk]) out[rk] = rawStr ? _dlParseRingStr(rawStr) : { 颜色: '', 年限: '', 来源: '', 魂技列表: {} };
    if (!out[rk].魂技列表 || typeof out[rk].魂技列表 !== 'object') out[rk].魂技列表 = {};
    if (!out[rk].魂技列表[skName]) out[rk].魂技列表[skName] = skVal;
  });
  return out;
};
const _dlNormSingleSpirit = it => {
  const o = { ...it };
  const rawRings = o.魂环列表 || o.魂环 || o.魂环配置 || o.当前魂环 || o.魂环配比 || o.rings;
  let rings = _dlPreprocessRings(rawRings);
  const loose = o.魂技列表 || o.魂技 || o.技能列表 || o.技能 || o.skills;
  if (loose) rings = _dlAttachLooseSkills(rings, loose);
  o.魂环列表 = rings;
  return o;
};
const _dlPreprocessSpirits = raw => {
  if (!raw) return {};
  if (typeof raw === 'string') {
    const s = raw.trim();
    return s && !/^(无|暂无|none)$/i.test(s) ? { [s]: { 魂环列表: {} } } : {};
  }
  if (Array.isArray(raw)) {
    const out = {};
    raw.forEach((it, idx) => {
      if (typeof it === 'string' && it.trim()) out[it.trim()] = { 魂环列表: {} };
      else if (it && typeof it === 'object') {
        const nm = String(it.名称 || it.武魂名 || it.武魂名称 || it.name || ('武魂' + (idx + 1))).trim();
        out[nm] = _dlNormSingleSpirit(it);
      }
    });
    return out;
  }
  if (typeof raw === 'object') {
    const keys = Object.keys(raw);
    if (keys.length) {
      const nameCand = raw.名称 || raw.武魂名 || raw.武魂名称 || raw.name;
      const unwrappedName = nameCand ? _dlUnwrapDegen(nameCand) : '';
      const allMeta = keys.length >= 2 && keys.every(k => _dlSpiritMetaKeys.has(k));
      if ((typeof unwrappedName === 'string' && unwrappedName.trim()) || allMeta) {
        const flat = {};
        for (const k of keys) flat[k] = _dlUnwrapDegen(raw[k]);
        const _rawNm = flat.名称 || flat.武魂名 || flat.武魂名称 || flat.name; const nm = (typeof _rawNm === 'string' && _rawNm.trim()) ? _rawNm.trim() : '武魂';
        return { [nm]: _dlNormSingleSpirit(flat) };
      }
    }
    const out = {};
    for (const [k, v] of Object.entries(raw)) {
      if (typeof v === 'string') out[k] = { 品质: v.trim(), 魂环列表: {} };
      else if (v && typeof v === 'object') out[k] = _dlNormSingleSpirit(v);
    }
    return out;
  }
  return {};
};
const _dlInferBonePart = (txt, idx) => {
  const s = String(txt || '');
  if (/外附|八蛛矛|蛛矛|翼|翅|羽|尾|面具/.test(s)) return '外附魂骨';
  if (/头骨|头部|精神|眉心|颅/.test(s)) return '头骨';
  if (/躯干|胸|背/.test(s)) return '躯干骨';
  if (/左臂|左手/.test(s)) return '左臂骨';
  if (/右臂|右手/.test(s)) return '右臂骨';
  if (/左腿|左足|左脚/.test(s)) return '左腿骨';
  if (/右腿|右足|右脚/.test(s)) return '右腿骨';
  return _dlBoneParts[idx] || '外附魂骨';
};
const _dlPreprocessBoneSlot = raw => {
  if (typeof raw === 'string') {
    const s = raw.trim();
    if (!s || s === '未装备' || s === '无' || s === '未融合') return { 名称: '未装备' };
    const mY = s.match(/([0-9一二三四五六七八九十百千万亿.+~-]+\s*年)/);
    return { 名称: s, 年限: mY ? mY[1].replace(/\s+/g, '') : '', 来源: '', 魂骨技: {} };
  }
  return raw;
};
const _dlPreprocessBones = raw => {
  if (!raw) return {};
  if (Array.isArray(raw)) {
    const out = {};
    raw.forEach((it, idx) => {
      if (typeof it === 'string') {
        const pt = _dlInferBonePart(it, idx);
        if (!out[pt]) out[pt] = _dlPreprocessBoneSlot(it);
      } else if (it && typeof it === 'object') {
        const pt = _dlBoneParts.includes(it.部位) ? it.部位 : _dlInferBonePart((it.部位 || '') + ' ' + (it.名称 || ''), idx);
        if (!out[pt]) out[pt] = it;
      }
    });
    return out;
  }
  return raw;
};
const _dlSoulSkillSchema = z.preprocess(_dlPreprocessSkill, z.object({
  技能效果: z.string().prefault('').catch(''),
  视觉表现: z.string().prefault('').catch(''),
  消耗与限制: z.string().prefault('').catch(''),
}).partial().prefault({}).catch({}));

const _dlSoulRingSchema = z.object({
  颜色: z.string().prefault('').catch(''),
  年限: z.string().prefault('').catch(''),
  来源: z.string().prefault('').catch(''),
  魂技列表: z.preprocess(_dlPreprocessSkillMap, z.record(z.string(), _dlSoulSkillSchema)).prefault({}).catch({}),
}).partial().prefault({}).catch({});

const _dlMartialSoulSchema = z.object({
  品质: z.string().prefault('').catch(''),
  类型: z.string().prefault('').catch(''),
  属性: z.string().prefault('').catch(''),
  当前阶段: z.string().prefault('').catch(''),
  进化路线: z.string().prefault('无').catch('无'),
  当前状态: z.string().prefault('').catch(''),
  魂环列表: z.preprocess(_dlPreprocessRings, z.record(z.string(), _dlSoulRingSchema)).prefault({}).catch({}),
}).partial().prefault({}).catch({});

const _dlBoneSlotSchema = z.preprocess(_dlPreprocessBoneSlot, z.object({
  名称: z.string().prefault('未装备').catch('未装备'),
  年限: z.string().prefault('').catch(''),
  来源: z.string().prefault('').catch(''),
  魂骨技: z.union([
    z.record(z.string(), z.string().catch('')),
    z.string(),
  ]).prefault({}).catch({}),
}).partial().prefault({}).catch({}));

const _dlBonesObjSchema = z.preprocess(_dlPreprocessBones, z.object({
  头骨: _dlBoneSlotSchema,
  躯干骨: _dlBoneSlotSchema,
  左臂骨: _dlBoneSlotSchema,
  右臂骨: _dlBoneSlotSchema,
  左腿骨: _dlBoneSlotSchema,
  右腿骨: _dlBoneSlotSchema,
  外附魂骨: _dlBoneSlotSchema,
}).partial().prefault({}).catch({}));

const _dlNpcPreprocess = raw => {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return raw;
  const o = { ...raw };
  if (o.魂力信息 && typeof o.魂力信息 === 'object' && !Array.isArray(o.魂力信息)) {
    const hi = o.魂力信息;
    if (o.魂力等级 == null && hi.魂力等级 != null) o.魂力等级 = hi.魂力等级;
    if (o.当前进度 == null && hi.当前进度 != null) o.当前进度 = hi.当前进度;
    if (!o.锚定时间 && hi.锚定时间) o.锚定时间 = hi.锚定时间;
    if (!o.武魂配置 && (hi.武魂列表 || hi.武魂配置 || hi.武魂)) o.武魂配置 = hi.武魂列表 || hi.武魂配置 || hi.武魂;
  }
  if (!o.武魂配置 && (o.武魂列表 || o.武魂)) o.武魂配置 = o.武魂列表 || o.武魂;
  if (!o.魂骨装备 && (o.魂骨列表 || o.魂骨)) o.魂骨装备 = o.魂骨列表 || o.魂骨;
  return o;
};

const _dlPlayerPreprocess = raw => {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return raw;
  const o = { ...raw };
  const hi = (o.魂力信息 && typeof o.魂力信息 === 'object' && !Array.isArray(o.魂力信息)) ? { ...o.魂力信息 } : {};
  if (hi.魂力等级 == null && o.魂力等级 != null) hi.魂力等级 = o.魂力等级;
  if (hi.当前进度 == null && o.当前进度 != null) hi.当前进度 = o.当前进度;
  if (!hi.锚定时间 && o.锚定时间) hi.锚定时间 = o.锚定时间;
  if (!hi.武魂列表) hi.武魂列表 = hi.武魂配置 || hi.武魂 || o.武魂列表 || o.武魂配置 || o.武魂;
  o.魂力信息 = hi;
  if (!o.魂骨装备 && (o.魂骨列表 || o.魂骨)) o.魂骨装备 = o.魂骨列表 || o.魂骨;
  return o;
};

const _dlNpcCfgSchema = z.preprocess(_dlNpcPreprocess, z.object({
  形态: z.string().prefault('人类').catch('人类'),
  魂力等级: z.coerce.number().transform(v => Number.isFinite(v) ? Math.max(0, Math.min(100, v)) : 0).prefault(0).catch(0),
  当前进度: z.coerce.number().transform(v => Number.isFinite(v) ? Math.max(0, Math.min(100, v)) : 0).prefault(0).catch(0),
  锚定时间: z.string().prefault('').catch(''),
  武魂配置: z.preprocess(_dlPreprocessSpirits, z.record(z.string(), _dlMartialSoulSchema)).prefault({}).catch({}),
  魂骨装备: _dlBonesObjSchema,
  特殊技能: z.record(z.string(), z.object({
    类型: z.string().prefault('').catch(''),
    熟练度: z.string().prefault('').catch(''),
    技能效果: z.string().prefault('').catch(''),
    来源: z.string().prefault('').catch(''),
  }).partial().prefault({}).catch({})).prefault({}).catch({}),
  领域列表: z.record(z.string(), z.object({
    来源: z.string().prefault('').catch(''),
    效果: z.string().prefault('').catch(''),
    范围: z.string().prefault('').catch(''),
    当前状态: z.string().prefault('').catch(''),
  }).partial().prefault({}).catch({})).prefault({}).catch({}),
  兽身: z.object({
    性别: z.string().prefault('').catch(''),
    种族名: z.string().prefault('').catch(''),
    修为年限: z.string().prefault('').catch(''),
    称号: z.string().prefault('').catch(''),
    本体数据: z.object({
      体长: z.string().prefault('').catch(''),
      属性: z.string().prefault('').catch(''),
    }).partial().prefault({}).catch({}),
    天赋技能: z.record(z.string(), z.object({
      效果: z.string().prefault('').catch(''),
      威慑力: z.string().prefault('').catch(''),
    }).partial().prefault({}).catch({})).prefault({}).catch({}),
    掉落预期: z.object({
      必爆魂骨: z.string().prefault('').catch(''),
      魂环属性: z.string().prefault('').catch(''),
      特殊物品: z.string().prefault('').catch(''),
    }).partial().prefault({}).catch({}),
  }).partial().prefault({}).catch({}),
}).partial().prefault({}).catch({}));

export const Schema = z.preprocess(ThomasProfileCompat.prepare, z.object({
  神豪规则: EconomyRules.prefault(ThomasEconomy.defaults()),
  经济系统: EconomyData.prefault(ThomasEconomy.blank()),
  委派任务系统: z.object({
    版本: z.literal('1.0').prefault('1.0'),
    序号: z.coerce.number().int().min(0).prefault(0),
    任务: z.record(z.string(),z.object({}).passthrough()).prefault({}),
    事件候选: z.record(z.string(),z.object({}).passthrough()).prefault({}),
    处理记录: z.record(z.string(),z.boolean()).prefault({}),
    收款记录: z.record(z.string(),z.object({}).passthrough()).prefault({})
  }).prefault({}),
  人物关系网: z.object({
    节点:z.preprocess(makeKeepObjectItems('关系节点'),z.record(z.string(),z.object({姓名:z.string().prefault('').catch(''),身份:z.string().prefault('').catch(''),节点类型:z.enum(['人物','组织']).prefault('人物').catch('人物'),档案键:z.string().prefault('').catch(''),状态:z.enum(['未登场','已建档']).prefault('未登场').catch('未登场'),来源:z.string().prefault('').catch('')}).passthrough())).prefault({}).catch({}),
    关系:z.preprocess(makeKeepObjectItems('关系连线'),z.record(z.string(),z.object({源:z.string().prefault('').catch(''),目标:z.string().prefault('').catch(''),类型:z.string().prefault('关联').catch('关联'),方向:z.enum(['双向','源到目标','目标到源']).prefault('双向').catch('双向'),类别:z.enum(['家庭','工作','合作','竞争','其他']).prefault('其他').catch('其他'),说明:z.string().prefault('').catch(''),来源:z.string().prefault('').catch(''),状态:z.enum(['有效','已结束']).prefault('有效').catch('有效')}).passthrough())).prefault({}).catch({}),
    初始化:z.preprocess(makeKeepObjectItems('关系初始化'),z.record(z.string(),z.object({状态:z.enum(['待补全','已完成']).prefault('待补全').catch('待补全'),来源:z.string().prefault('').catch('')}).passthrough())).prefault({}).catch({}),
    建档请求:z.preprocess(makeKeepObjectItems('关系建档请求'),z.record(z.string(),z.object({关系:z.array(z.object({姓名:z.string().prefault('').catch(''),身份:z.string().prefault('').catch(''),节点类型:z.enum(['人物','组织']).prefault('人物').catch('人物'),档案键:z.string().prefault('').catch(''),类型:z.string().prefault('关联').catch('关联'),方向:z.enum(['双向','源到目标','目标到源']).prefault('双向').catch('双向'),类别:z.enum(['家庭','工作','合作','竞争','其他']).prefault('其他').catch('其他'),说明:z.string().prefault('').catch(''),来源:z.string().prefault('').catch(''),状态:z.enum(['有效','已结束']).prefault('有效').catch('有效')}).passthrough()).prefault([]).catch([]),来源:z.string().prefault('首次建档').catch('首次建档')}).passthrough())).prefault({}).catch({}),
    更新请求:z.preprocess(makeKeepObjectItems('关系更新请求'),z.record(z.string(),z.object({关系:z.array(z.object({姓名:z.string().prefault('').catch(''),身份:z.string().prefault('').catch(''),节点类型:z.enum(['人物','组织']).prefault('人物').catch('人物'),节点键:z.string().prefault('').catch(''),档案键:z.string().prefault('').catch(''),类型:z.string().prefault('关联').catch('关联'),方向:z.enum(['双向','源到目标','目标到源']).prefault('双向').catch('双向'),类别:z.enum(['家庭','工作','合作','竞争','其他']).prefault('其他').catch('其他'),说明:z.string().prefault('').catch(''),来源:z.string().prefault('剧情确认').catch('剧情确认'),状态:z.enum(['有效','已结束']).prefault('有效').catch('有效')}).passthrough()).prefault([]).catch([]),来源:z.string().prefault('剧情确认').catch('剧情确认')}).passthrough())).prefault({}).catch({})
  }).passthrough().prefault({}),

  微信社交: z.object({
    版本:z.string().prefault('1.1').catch('1.1'),
    初始化来源:z.enum(['未迁移','新版开局','旧档迁移']).prefault('未迁移').catch('未迁移'),
    联系人:z.preprocess(makeKeepObjectItems('微信联系人'),z.record(z.string(),z.object({状态:z.enum(['好友','已删除']).prefault('已删除').catch('已删除'),来源:z.string().prefault('').catch(''),微信号:z.string().prefault('').catch(''),备注:z.string().prefault('').catch('')}).passthrough())).prefault({}).catch({}),
    好友申请:z.preprocess(makeKeepObjectItems('好友申请'),z.record(z.string(),z.object({状态:z.enum(['待处理','已接受','已拒绝']).prefault('待处理').catch('待处理'),理由:z.string().prefault('').catch(''),联系方式来源:z.string().prefault('').catch(''),微信号:z.string().prefault('').catch('')}).passthrough())).prefault({}).catch({}),
    事件回执:z.preprocess(makeKeepObjectItems('微信事件回执'),z.record(z.string(),z.object({状态:z.enum(['待确认','已结算','已拒绝','已取消']).prefault('待确认').catch('待确认'),类型:z.enum(['转账','赠礼','位置']).prefault('位置').catch('位置'),对象:z.string().prefault('').catch(''),金额:z.coerce.number().min(0).prefault(0).catch(0),说明:z.string().prefault('').catch(''),剧情时间:z.string().prefault('').catch('')}).passthrough())).prefault({}).catch({})
  }).passthrough().prefault({}),

  日期: (z.preprocess(value => value === null || value === undefined || String(value).trim() === "" ? "" : value, z.coerce.string()).prefault("").catch("")),
  时间: (z.preprocess(value => value === null || value === undefined || String(value).trim() === "" ? "" : value, z.coerce.string()).prefault("").catch("")),


  名望系统: z.preprocess(function(value){var raw=ThomasReputation.obj(value);return Object.assign({},raw,{_缺失字段:Array.isArray(raw._缺失字段)?raw._缺失字段:["名望值","对外身价","圈层声望"].filter(function(k){return !Object.prototype.hasOwnProperty.call(raw,k);})});},z.object({
    _缺失字段:z.array(z.string()).optional(),
    名望值: z.coerce.number().transform(v => _.clamp(v, 0, 9999)).prefault(0).catch(0),
    对外身价: z.coerce.number().transform(v => _.clamp(v, 0, 1e15)).prefault(0).catch(0),
    名望等级: z.string().prefault("无名之辈").catch("无名之辈"),
    圈层声望: z.object({
      商界资本: z.coerce.number().transform(v => _.clamp(v, -100, 100)).prefault(0).catch(0),
      上流名门: z.coerce.number().transform(v => _.clamp(v, -100, 100)).prefault(0).catch(0),
      娱乐圈媒体: z.coerce.number().transform(v => _.clamp(v, -100, 100)).prefault(0).catch(0),
      市井网络: z.coerce.number().transform(v => _.clamp(v, -100, 100)).prefault(0).catch(0),
      体制官方: z.coerce.number().transform(v => _.clamp(v, -100, 100)).prefault(0).catch(0)
    }).prefault({}),
    公众形象: z.string().prefault("籍籍无名").catch("籍籍无名"),
    舆论热度: z.coerce.number().transform(v => _.clamp(v, 0, 100)).prefault(0).catch(0),
    舆论倾向: z.enum(["正面", "中性", "争议", "负面"]).prefault("中性").catch("中性"),
    近期舆论: z.preprocess(keepNewsItems, z.array(z.object({
      标题: z.string().prefault("").catch(""),
      层级: z.enum(["官方通稿", "都市媒体", "热搜", "短视频", "坊间传闻"]).prefault("坊间传闻").catch("坊间传闻"),
      倾向: z.preprocess(normalizeNewsTendency, z.enum(["正", "中", "负"])).prefault("中").catch("中"),
      热度: z.coerce.number().transform(v => _.clamp(v, 0, 100)).prefault(0).catch(0),
      状态: z.enum(["发酵中", "已平息"]).prefault("发酵中").catch("发酵中"),
      时间: z.string().prefault("").catch("")
    }).passthrough().prefault({}))).prefault([]).catch([])
  }).prefault({}).transform(ThomasReputation.derive)),

  名望状态: z.object({
    版本: z.string().prefault("未迁移"),
    基线: z.object({状态:z.enum(["待确认","需核对","已确认"]).prefault("需核对"),来源:z.enum(["新开局","旧版基线"]).prefault("旧版基线"),身份:z.string().prefault(""),依据:z.string().prefault(""),确认编号:z.string().prefault(""),名望初值:z.coerce.number().prefault(0)}).passthrough().prefault({}),
    缺失字段:z.array(z.string()).prefault([]),公开身份:z.array(z.any()).prefault([]),
    待处理事件:z.preprocess(makeKeepObjectItems("名望事件"),z.array(z.object({}).passthrough())).prefault([]).catch([]),
    去重摘要:z.record(z.string(),z.any()).prefault({}),结算记录:z.array(z.any()).prefault([]),公开资产:z.record(z.string(),z.any()).prefault({}),里程碑:z.record(z.string(),z.any()).prefault({}),
    未核身价:z.coerce.number().prefault(0),时钟:z.object({}).passthrough().prefault({}),预算:z.object({}).passthrough().prefault({}),提示:z.string().prefault("")
  }).passthrough().prefault({}),


  世界运行: WorldSchema,

  系统商城: z.record(
    z.string().describe("商品名"),
    z.object({
      价格: z.coerce.number().transform(v => _.clamp(v, 0, 10000000000)).prefault(0).catch(0),
      类型: z.string().prefault("未知").catch("未知"),
      品质: z.enum(["普通", "优良", "精英", "史诗", "传说", "特殊"]).prefault("普通").catch("普通"),
      描述: z.string().prefault("").catch(""),
      效果: z.string().prefault("").catch(""),
      商品编号: z.string().optional(),
      名称: z.string().optional(),
      购买性质: z.enum(["一次", "永久", "限时", "资产"]).optional(),
      持续分钟: z.coerce.number().optional(),
      使用要求: z.string().optional(),
      资产信息: z.object({
        名称: z.string(),
        类型: z.enum(["房产地产", "载具交通", "金融资产", "公司股权", "电子潮品", "奢侈收藏", "特殊资产", "其他资产"]),
        估值: z.number().int().positive().max(10000000000000),
        持有比例: z.number().positive().max(100),
        权属说明: z.string(),
        位置: z.string(),
        交付状态: z.enum(["已交付", "在途"]),
        交付说明: z.string()
      }).optional()
    }).prefault({})
  ).prefault({}),

  商城状态: z.object({
    版本: z.coerce.number().prefault(1),
    购买序号: z.coerce.number().prefault(0),
    常驻目录: z.record(z.string(), z.any()).prefault({}),
    搜索报价: z.record(z.string(), z.any()).prefault({}),
    生效记录: z.record(z.string(), z.any()).prefault({}),
    购买回执: z.record(z.string(), z.any()).prefault({}),
    防护提示: z.record(z.string(), z.object({
      受孕参考率: z.string().prefault("").catch(""),
      筛查状态: z.string().prefault("").catch(""),
      阴道核验: z.string().prefault("").catch(""),
      肛门核验: z.string().prefault("").catch(""),
      提示: z.string().prefault("").catch(""),
      更新日期: z.string().prefault("").catch("")
    }).passthrough().prefault({})).prefault({}).catch({})
  }).passthrough().prefault({}),
  任务调度状态: z.object({
    距上次任务变更轮次: z.coerce.number().transform(v => _.clamp(v, 0, 100)).prefault(0).catch(0),
    待物化事件: z.string().prefault("无").catch("无"),
    本轮任务变更标记: z.string().prefault("无").catch("无"),
    待续接任务: z.record(
      z.string().describe("任务名"),
      z.string().prefault("已结算，待补这条线的下一环").catch("已结算，待补这条线的下一环")
    ).prefault({}).catch({})
  }).prefault({}),

  生理周期系统: z.object({
    上次处理日期: z.string().prefault("").catch(""),
    角色: z.record(
      z.string().describe("角色真实姓名"),
      z.object({
        周期长度: z.coerce.number().transform(v => _.clamp(v, 0, 400)).prefault(28).catch(28),
        经期长度: z.coerce.number().transform(v => _.clamp(v, 0, 20)).prefault(5).catch(5),
        排卵日: z.coerce.number().transform(v => _.clamp(v, 0, 400)).prefault(14).catch(14),
        周期第几天: z.coerce.number().transform(v => _.clamp(v, 0, 400)).prefault(1).catch(1),
        当前阶段: z.enum(["安全期", "排卵期", "月经期", "黄体期", "妊娠期"]).prefault("安全期").catch("安全期"),
        下一阶段: z.enum(["安全期", "排卵期", "月经期", "黄体期"]).prefault("排卵期").catch("排卵期"),
        距下一阶段天数: z.coerce.number().transform(v => _.clamp(v, 0, 200)).prefault(0).catch(0),
        本次周期开始日期: z.string().prefault("").catch(""),
        妊娠中: z.boolean().prefault(false).catch(false),
        妊娠总天数: z.coerce.number().transform(v => _.clamp(v, 0, 900)).prefault(0).catch(0),
        预产期: z.string().prefault("").catch(""),
        预产期状态: z.enum(["未怀孕", "预估", "确诊"]).prefault("未怀孕").catch("未怀孕"),
        历史周期: z.record(
          z.string().describe("周期开始日期"),
          z.object({ 长度: z.coerce.number().transform(v => _.clamp(v, 0, 400)).prefault(28).catch(28) }).prefault({})
        ).prefault({})
      }).prefault({})
    ).prefault({}),
    待结算事件: z.array(z.object({
      事件: z.string().prefault("").catch(""),
      角色: z.string().prefault("").catch(""),
      怀孕几率: z.string().prefault("").catch("")
    })).prefault([]).catch([]),
    待通知: z.array(z.string().describe("角色真实姓名")).prefault([]).catch([])
  }).prefault({}),

  user: z.object({
    姓名: z.string().prefault("").catch(""),
    年龄: z.string().prefault("").catch(""),
    生日: z.string().prefault("").catch(""),
    性别: z.string().prefault("").catch(""),
    外貌: z.string().prefault("").catch(""),
    性格: z.string().prefault("").catch(""),
    出身: z.string().prefault("").catch(""),
    家庭关系: z.string().prefault("").catch(""),
    人际关系: z.string().prefault("").catch(""),
    境界: z.string().prefault("常人").catch("常人"), 境界层级: z.coerce.number().transform(v => { const n = Number(v); if (!Number.isFinite(n)) return 0; return Math.max(0, Math.min(26, Math.round(n))); }).prefault(0).catch(0), 位置: z.string().prefault("").catch(""),
    环境: z.string().prefault("").catch(""),
    场景tag: z.string().prefault("").catch(""),
    天气: z.string().prefault("").catch(""),
    当前姿势: z.string().prefault("").catch(""),
    现金余额: z.coerce.number().transform(v => _.clamp(v, 0, 100000000000000)).prefault(0).catch(0),
    历史最高身价: z.coerce.number().transform(v => _.clamp(v, 0, 100000000000000)).prefault(0).catch(0),
    系统负债: z.coerce.number().transform(v => _.clamp(v, 0, 100000000000000)).prefault(0).catch(0),
    系统积分: z.coerce.number().transform(v => _.clamp(v, 0, 100000000000)).prefault(0).catch(0),
    衣着: (z.object({
  上装: z.string().prefault("").catch(""),
  下装: z.string().prefault("").catch(""),
  内衣: z.string().prefault("").catch(""),
  内裤: z.string().prefault("").catch(""),
  袜子: z.string().prefault("").catch(""),
  鞋子: z.string().prefault("").catch(""),
  配饰: z.string().prefault("").catch("")
}).prefault({})),
    神豪等级: z.string().prefault("萌新神豪").catch("萌新神豪"),
    返现倍数: z.coerce.number().transform(v => _.clamp(v, 1, 1000)).prefault(10).catch(10),
    最高装逼评分: z.coerce.number().transform(v => _.clamp(v, 0, 100)).prefault(0).catch(0),
    装逼累计次数: z.coerce.number().transform(v => _.clamp(v, 0, 100000000)).prefault(0).catch(0),
    日程约定: z.record(
      z.string().describe("约定名"),
      z.object({
        对象: z.string().prefault("未知").catch("未知"),
        事项: z.string().prefault("").catch(""),
        约定时间: z.string().prefault("待定").catch("待定"),
        提出方: z.string().prefault("对方提出").catch("对方提出"),
        状态: z.string().prefault("待履行").catch("待履行"),
        备注: z.string().prefault("").catch("")
      }).passthrough().prefault({})
    ).prefault({}),
    当前任务: z.record(
      z.string().describe("任务名"),
      z.object({
        等级: z.enum(["新手", "普通", "困难", "精英", "史诗", "传说"]).prefault("新手").catch("新手"),
        介绍: z.string().prefault("").catch(""),
        进度: z.string().prefault("未开始").catch("未开始"),
        状态: z.enum(["进行中", "可提交", "已完成", "待结算", "已结算", "失败"]).prefault("进行中").catch("进行中"),
        目标: z.string().prefault("").catch(""),
        报酬: z.string().prefault("").catch(""),
        时限: z.enum(["当天", "数日", "长期"]).prefault("数日").catch("数日"),
        期限: z.string().prefault("无").catch("无"),
        来源: z.enum(["剧情", "世界事件", "系统", "里程碑"]).prefault("剧情").catch("剧情")
      }).prefault({})
    ).prefault({}),
    名下资产: z.record(
      z.string().describe("资产名"),
      z.object({
        资产编号: z.string().optional(),
        持有比例: z.number().positive().max(100).optional(),
        类型: z.string().prefault("其他资产").catch("其他资产"),
        估值: z.coerce.number().transform(v => _.clamp(v, 0, 10000000000000)).prefault(0).catch(0),
        描述: z.string().prefault("").catch(""),
        获得时间: z.string().prefault("2005年10月01日").catch("2005年10月01日"),
        经营: (z.object({
  运营状况: z.enum(["良好", "平稳", "承压"]).prefault("平稳").catch("平稳"),
  员工: z.coerce.number().transform(v => _.clamp(v, 0, 10000000)).prefault(0).catch(0),
  行业地位: z.string().prefault("").catch(""),
  上期现金: z.coerce.number().transform(v => _.clamp(v, -1000000000000, 1000000000000)).prefault(0).catch(0),
  上期估值变化: z.coerce.number().transform(v => _.clamp(v, -1000000000000, 1000000000000)).prefault(0).catch(0),
  上次结算: z.string().prefault("").catch(""),
  负责人: z.string().prefault("").catch("")
}).prefault({}))
      }).prefault({})
    ).prefault({}),
    私人收藏: z.record(
      z.string().describe("物品名"),
      z.object({
        分类: z.preprocess(
          v => {
            const s = String(v ?? '').trim();
            if (/私密|情趣|nsfw|调教|贴身|内衣|内裤|丝袜|纪念|成人/i.test(s)) return '私密收藏';
            return '随身物品';
          },
          z.enum(["私密收藏", "随身物品"]).prefault("随身物品").catch("随身物品")
        ),
        子分类: z.string().prefault("").catch(""),
        数量: z.coerce.number().int().transform(v => _.clamp(v, 1, 9999)).prefault(1).catch(1),
        外观材质: z.string().prefault("").catch(""),
        气味: z.string().prefault("").catch(""),
        来源: z.string().prefault("随身所得").catch("随身所得"),
        描述: z.string().prefault("").catch(""),
        获得时间: z.string().prefault("").catch("")
      }).prefault({})
    ).prefault({}),
    班底: z.preprocess(makeKeepObjectItems('班底'), z.record(
      z.string().describe("角色真实姓名"),
      z.object({
        能力: z.enum(["普通", "得力", "顶尖"]).prefault("普通").catch("普通"),
        忠诚: z.enum(["离心", "稳定", "死忠"]).prefault("稳定").catch("稳定"),
        入职: z.string().prefault("").catch(""),
        来源: z.enum(["剧情收编", "主动招聘"]).prefault("剧情收编").catch("剧情收编"),
        备注: z.string().prefault("").catch("")
      }).prefault({})
    ).prefault({})).catch({}),
    技能: z.record(
      z.string().describe("技能名"),
      z.object({
        等级: z.string().prefault("Lv.1").catch("Lv.1"),
        效果: z.string().prefault("").catch(""),
        获得途径: z.enum(["系统奖励", "商城兑换", "自我觉醒"]).prefault("系统奖励").catch("系统奖励")
      }).prefault({})
    ).prefault({}),
    经营快报: (z.object({
  待播报: z.enum(["有", "无"]).prefault("无").catch("无"),
  期间: z.string().prefault("").catch(""),
  补算期数: z.coerce.number().transform(v => _.clamp(v, 0, 6)).prefault(0).catch(0),
  现金合计: z.coerce.number().transform(v => _.clamp(v, -1000000000000, 1000000000000)).prefault(0).catch(0),
  估值净变化: z.coerce.number().transform(v => _.clamp(v, -1000000000000, 1000000000000)).prefault(0).catch(0),
  明细: z.array(z.object({
    资产名: z.string().prefault("").catch(""),
    现金: z.coerce.number().prefault(0).catch(0),
    估值变化: z.coerce.number().prefault(0).catch(0)
  }).prefault({})).prefault([]).catch([])
}).prefault({}))
  }).prefault({}).transform(data => {
    if (data.现金余额 >= 100000000000)     { data.神豪等级 = "顶级神豪"; data.返现倍数 = 2; }
    else if (data.现金余额 >= 10000000000) { data.神豪等级 = "高级神豪"; data.返现倍数 = 3; }
    else if (data.现金余额 >= 1000000000)  { data.神豪等级 = "中级神豪"; data.返现倍数 = 5; }
    else if (data.现金余额 >= 100000000)   { data.神豪等级 = "初级神豪"; data.返现倍数 = 8; }
    else                          { data.神豪等级 = "萌新神豪"; data.返现倍数 = 10; }
    return data;
  }),

  女性角色档案: z.record(
    z.string().describe("角色真实姓名"),
    z.object({
      羁绊标签: z.boolean().prefault(false).catch(false),
      年龄: z.string().prefault("未知").catch("未知"),
      生日: z.string().prefault("").catch(""),
      身高: z.number().positive().nullable().prefault(null).catch(null),
      体重: z.number().positive().nullable().prefault(null).catch(null),
      职业: z.string().prefault("未知").catch("未知"),
      与user的关系: z.string().prefault("陌生人").catch("陌生人"),
      界线与反感项: z.string().prefault("").catch(""),
      斗罗配置: _dlNpcCfgSchema.optional().catch(undefined),
      后台关系: z.string().prefault("").catch(""),
      关系节点键: z.string().prefault("").catch(""),
      三围: z.string().prefault("未知").catch("未知"),
      好感度: z.coerce.number().transform(v => _.clamp(v, -100, 100)).prefault(0).catch(0),
      堕落值: z.coerce.number().transform(v => _.clamp(v, -100, 100)).prefault(0).catch(0),
      外貌基础档案: (z.object({
  整体描述: z.string().optional(),
  发型: z.string().prefault("未知").catch("未知"),
  发色: z.string().prefault("未知").catch("未知"),
  发丝型色: z.string().prefault("未知").catch("未知"),
  瞳色: z.string().prefault("未知").catch("未知"),
  体型: z.string().prefault("未知").catch("未知"),
  肤色: z.string().prefault("未知").catch("未知"),
  面部特征: z.string().prefault("无").catch("无"),
  身体特征: z.string().prefault("无").catch("无"),
  气质风格: z.string().prefault("普通").catch("普通")
}).passthrough().prefault({})),
      颜值评分: z.coerce.number().transform(v => _.clamp(v, 0, 100)).prefault(0).catch(0),境界: z.string().prefault("常人").catch("常人"), 境界层级: z.coerce.number().transform(v => { const n = Number(v); if (!Number.isFinite(n)) return 0; return Math.max(0, Math.min(26, Math.round(n))); }).prefault(0).catch(0),身材tag: z.string().prefault("").catch(""),姿态tag: z.string().prefault("").catch(""), 表情tag: z.string().prefault("").catch(""),
      衣着基准: (z.object({
  整体描述: z.string().optional(),
  上装: z.string().prefault("").catch(""),
  下装: z.string().prefault("").catch(""),
  内衣: z.string().prefault("").catch(""),
  内裤: z.string().prefault("").catch(""),
  袜子: z.string().prefault("").catch(""),
  鞋子: z.string().prefault("").catch(""),
  配饰: z.string().prefault("").catch("")
}).passthrough().prefault({})),
      私密部位白描: z.record(z.string(), z.string()).prefault({}).catch({}), 私密档案: (z.preprocess(shnNormalizePrivateSemantics, z.object({
  避孕手段: z.string().prefault("未知").catch("未知"),
  避孕使用情况: z.object({
    方式: z.string().prefault("未知").catch("未知"),
    状态: z.enum(["未知", "未使用", "有效使用", "失败或破损", "已事后补救"]).prefault("未知").catch("未知"),
    确认时间: z.string().prefault("").catch("")
  }).passthrough().prefault({}).catch({方式:"未知", 状态:"未知", 确认时间:""}),
  内射态度: z.enum(["未知", "拒绝", "有条件接受", "接受", "主动期待"]).prefault("未知").catch("未知"),
  内射接受条件: z.string().prefault("未知").catch("未知"),
  生育意愿: z.enum(["未知", "不希望", "暂不考虑", "以后希望", "正在备孕"]).prefault("未知").catch("未知"),
  是否为处女: z.enum(["是", "否", "未知"]).prefault("未知").catch("未知"),
  初夜对象: z.string().prefault("未知").catch("未知"),
  是否怀孕: z.enum(["是", "否", "未知"]).prefault("未知").catch("未知"),
  怀孕几率: z.string().prefault("0%").catch("0%"),
  内射次数: z.coerce.number().transform(v => _.clamp(v, 0, 100000)).prefault(0).catch(0),
  性经历: z.preprocess(v => (v === null || v === undefined || typeof v !== "object") ? undefined : v, z.object({
    与user: z.object({
      性交次数: z.coerce.number().transform(v => _.clamp(v, 0, 100000)).nullable().catch(null).prefault(null),
      高潮次数: z.coerce.number().transform(v => _.clamp(v, 0, 100000)).nullable().catch(null).prefault(null),
      内射次数: z.coerce.number().transform(v => _.clamp(v, 0, 100000)).nullable().catch(null).prefault(null),
      最近一次内射: z.string().prefault("未知").catch("未知")
    }).passthrough().prefault({}).catch({高潮次数:null, 内射次数:null, 最近一次内射:"未知"}),
    他人: z.record(z.string(), z.object({
      关系: z.string().prefault("未知").catch("未知"),
      性交次数: z.coerce.number().transform(v => _.clamp(v, 0, 100000)).nullable().catch(null).prefault(null),
      高潮次数: z.coerce.number().transform(v => _.clamp(v, 0, 100000)).nullable().catch(null).prefault(null),
      内射次数: z.coerce.number().transform(v => _.clamp(v, 0, 100000)).nullable().catch(null).prefault(null),
      最近一次: z.string().prefault("未知").catch("未知")
    }).passthrough()).prefault({}).catch({}),
    未具名: z.object({
      人数: z.coerce.number().transform(v => _.clamp(v, 0, 100000)).nullable().catch(null).prefault(null),
      性交次数: z.coerce.number().transform(v => _.clamp(v, 0, 100000)).nullable().catch(null).prefault(null),
      高潮次数: z.coerce.number().transform(v => _.clamp(v, 0, 100000)).nullable().catch(null).prefault(null),
      内射次数: z.coerce.number().transform(v => _.clamp(v, 0, 100000)).nullable().catch(null).prefault(null),
      最近一次: z.string().prefault("未知").catch("未知")
    }).passthrough().prefault({}).catch({人数:null, 高潮次数:null, 内射次数:null, 最近一次:"未知"}),
    玩法统计: z.object({
      阴道交: z.object({ 经历人数: z.coerce.number().transform(v => _.clamp(v, 0, 100000)).nullable().catch(null).prefault(null), 总计次数: z.coerce.number().transform(v => _.clamp(v, 0, 100000)).nullable().catch(null).prefault(null), 对象类型明细: z.string().prefault("未知").catch("未知") }).passthrough().prefault({}).catch({经历人数:null, 总计次数:null, 对象类型明细:"未知"}),
      口交: z.object({ 经历人数: z.coerce.number().transform(v => _.clamp(v, 0, 100000)).nullable().catch(null).prefault(null), 总计次数: z.coerce.number().transform(v => _.clamp(v, 0, 100000)).nullable().catch(null).prefault(null), 对象类型明细: z.string().prefault("未知").catch("未知") }).passthrough().prefault({}).catch({经历人数:null, 总计次数:null, 对象类型明细:"未知"}),
      乳交: z.object({ 经历人数: z.coerce.number().transform(v => _.clamp(v, 0, 100000)).nullable().catch(null).prefault(null), 总计次数: z.coerce.number().transform(v => _.clamp(v, 0, 100000)).nullable().catch(null).prefault(null), 对象类型明细: z.string().prefault("未知").catch("未知") }).passthrough().prefault({}).catch({经历人数:null, 总计次数:null, 对象类型明细:"未知"}),
      足交: z.object({ 经历人数: z.coerce.number().transform(v => _.clamp(v, 0, 100000)).nullable().catch(null).prefault(null), 总计次数: z.coerce.number().transform(v => _.clamp(v, 0, 100000)).nullable().catch(null).prefault(null), 对象类型明细: z.string().prefault("未知").catch("未知") }).passthrough().prefault({}).catch({经历人数:null, 总计次数:null, 对象类型明细:"未知"}),
      肛交: z.object({ 经历人数: z.coerce.number().transform(v => _.clamp(v, 0, 100000)).nullable().catch(null).prefault(null), 总计次数: z.coerce.number().transform(v => _.clamp(v, 0, 100000)).nullable().catch(null).prefault(null), 对象类型明细: z.string().prefault("未知").catch("未知") }).passthrough().prefault({}).catch({经历人数:null, 总计次数:null, 对象类型明细:"未知"})
    }).passthrough().prefault({})
  }).passthrough().prefault({})),
   现有子嗣: z.string().prefault("未知").catch("未知"),
  婚恋状态: z.enum(["未知", "单身", "有伴侣", "同居", "已婚", "离异", "丧偶", "开放式关系"]).prefault("未知").catch("未知"),
  配偶: z.string().prefault("未知").catch("未知"),
  生理期: z.enum(["安全期", "排卵期", "月经期", "黄体期", "妊娠期"]).prefault("安全期").catch("安全期"),
  排卵特征日: z.coerce.number().transform(v => _.clamp(v, 1, 28)).prefault(14).catch(14),
  上次内射时间: z.string().prefault("从未").catch("从未"),
  预产期: z.string().prefault("未知").catch("未知"),
  预产期类型: z.enum(["确诊", "预估", "无", "未知"]).prefault("未知").catch("未知"),
  子宫填充毫升: z.coerce.number().transform(ThomasProfileCompat.amount).prefault(0).catch(0),
  怀孕已告知: z.enum(["是", "否"]).prefault("否").catch("否"),
  套子态度: z.string().prefault("视对象而定").catch("视对象而定"),
  最近防护事件: z.string().prefault("无").catch("无"),
  阴道健康隐患: z.string().prefault("健康无异常").catch("健康无异常"),
  肛门健康隐患: z.string().prefault("健康无异常").catch("健康无异常"),
  无套阴道交风险: z.string().prefault("无风险").catch("无风险"),
  无套肛交风险: z.string().prefault("无风险").catch("无风险"),
  纹身: z.string().prefault("无").catch("无"),
  名器: z.any().optional()
}).transform(shnNormalizePrivateSemantics).prefault({}))),
      是否已录入后宫: z.boolean().prefault(false).catch(false),
      首次登场时间: z.string().prefault("").catch(""),
      最后出现位置: z.string().prefault("").catch(""),
      最后行为: z.string().prefault("").catch("")
    }).passthrough().prefault({})
  ).prefault({}),

  男性角色档案: z.record(
    z.string().describe("角色真实姓名"),
    z.object({
      羁绊标签: z.boolean().prefault(false).catch(false),
      年龄: z.string().prefault("未知").catch("未知"),
      生日: z.string().prefault("").catch(""),
      身高: z.number().positive().nullable().prefault(null).catch(null),
      体重: z.number().positive().nullable().prefault(null).catch(null),
      职业: z.string().prefault("未知").catch("未知"),
      与user的关系: z.string().prefault("陌生人").catch("陌生人"),
      界线与反感项: z.string().prefault("").catch(""),
      斗罗配置: _dlNpcCfgSchema.optional().catch(undefined),
      后台关系: z.string().prefault("").catch(""),
      关系节点键: z.string().prefault("").catch(""),
      眷属: z.record(z.string().describe("关系名"), z.string().describe("人员姓名")).prefault({}),
      好感度: z.coerce.number().transform(v => _.clamp(v, -100, 100)).prefault(0).catch(0),
      外貌基础档案: (z.object({
  整体描述: z.string().optional(),
  发型: z.string().prefault("未知").catch("未知"),
  发色: z.string().prefault("未知").catch("未知"),
  瞳色: z.string().prefault("未知").catch("未知"),
  体型: z.string().prefault("未知").catch("未知"),
  肤色: z.string().prefault("未知").catch("未知"),
  面部特征: z.string().prefault("无").catch("无"),
  身体特征: z.string().prefault("无").catch("无"),
  气质风格: z.string().prefault("普通").catch("普通")
}).passthrough().prefault({})),
      颜值评分: z.coerce.number().transform(v => _.clamp(v, 0, 100)).prefault(0).catch(0),境界: z.string().prefault("常人").catch("常人"), 境界层级: z.coerce.number().transform(v => { const n = Number(v); if (!Number.isFinite(n)) return 0; return Math.max(0, Math.min(26, Math.round(n))); }).prefault(0).catch(0),身材tag: z.string().prefault("").catch(""),姿态tag: z.string().prefault("").catch(""), 表情tag: z.string().prefault("").catch(""),
      衣着基准: (z.object({
  整体描述: z.string().optional(),
  上装: z.string().prefault("").catch(""),
  下装: z.string().prefault("").catch(""),
  内衣: z.string().prefault("").catch(""),
  内裤: z.string().prefault("").catch(""),
  袜子: z.string().prefault("").catch(""),
  鞋子: z.string().prefault("").catch(""),
  配饰: z.string().prefault("").catch("")
}).passthrough().prefault({})),
      首次登场时间: z.string().prefault("").catch(""),
      最后出现位置: z.string().prefault("").catch(""),
      最后行为: z.string().prefault("").catch("")
    }).passthrough().prefault({})
  ).prefault({}),

  当前在场互动女性: z.record(
    z.string().describe("角色真实姓名"),
    z.object({
      立绘: z.preprocess(ThomasProfileCompat.stage, z.enum(["normal", "nude", "aftermath"])).optional().catch(undefined),
      年龄: z.string().prefault("未知").catch("未知"),
      生日: z.string().prefault("").catch(""),
      身高: z.number().positive().nullable().prefault(null).catch(null),
      体重: z.number().positive().nullable().prefault(null).catch(null),
      职业: z.string().prefault("未知").catch("未知"),
      与user的关系: z.string().prefault("陌生人").catch("陌生人"),
      界线与反感项: z.string().prefault("").catch(""),
      斗罗配置: _dlNpcCfgSchema.optional().catch(undefined),
      自我认知: z.string().prefault("").catch(""),
      心声: z.string().prefault("").catch(""),
      当前行为: z.string().prefault("").catch(""),
      三围: z.string().prefault("未知").catch("未知"),
      好感度: z.coerce.number().transform(v => _.clamp(v, -100, 100)).prefault(0).catch(0),
      堕落值: z.coerce.number().transform(v => _.clamp(v, -100, 100)).prefault(0).catch(0),
      外貌描写: z.string().prefault("").catch(""),
      发丝型色: z.string().prefault("").catch(""),
      生图tag: z.string().prefault("").catch(""),
      颜值评分: z.coerce.number().transform(v => _.clamp(v, 0, 100)).prefault(0).catch(0),境界: z.string().prefault("常人").catch("常人"), 境界层级: z.coerce.number().transform(v => { const n = Number(v); if (!Number.isFinite(n)) return 0; return Math.max(0, Math.min(26, Math.round(n))); }).prefault(0).catch(0),身材tag: z.string().prefault("").catch(""),姿态tag: z.string().prefault("").catch(""), 表情tag: z.string().prefault("").catch(""),
      衣着: (z.object({
  上装: z.string().prefault("").catch(""),
  下装: z.string().prefault("").catch(""),
  内衣: z.string().prefault("").catch(""),
  内裤: z.string().prefault("").catch(""),
  袜子: z.string().prefault("").catch(""),
  鞋子: z.string().prefault("").catch(""),
  配饰: z.string().prefault("").catch(""), 美甲: z.string().prefault("").catch(""), 美甲_tag: z.string().prefault("").catch(""),
  上装_tag: z.string().prefault("").catch(""),
  下装_tag: z.string().prefault("").catch(""),
  袜子_tag: z.string().prefault("").catch(""),
  鞋子_tag: z.string().prefault("").catch(""),
  配饰_tag: z.string().prefault("").catch(""), 内衣_tag: z.string().prefault("").catch(""), 内裤_tag: z.string().prefault("").catch(""),
}).prefault({})),
      身体状态: z.object({
        朱唇: z.string().prefault("自然微润").catch("自然微润"),
        乳房: z.string().prefault("自然完好").catch("自然完好"),
        玉手: z.string().prefault("白皙纤柔").catch("白皙纤柔"),
        美臀: z.string().prefault("匀称自然").catch("匀称自然"),
        小穴: z.string().prefault("洁净完好").catch("洁净完好"),
        子宫: z.string().prefault("常态无异常").catch("常态无异常"),
        菊穴: z.string().prefault("洁净完好").catch("洁净完好"),
        美腿: z.string().prefault("匀称修长").catch("匀称修长"),
        玉足: z.string().prefault("白皙纤巧").catch("白皙纤巧")
      }).prefault({}),
      私密部位白描: z.record(z.string(), z.string()).prefault({}).catch({}), 私密档案: (z.preprocess(shnNormalizePrivateSemantics, z.object({
  避孕手段: z.string().prefault("未知").catch("未知"),
  避孕使用情况: z.object({
    方式: z.string().prefault("未知").catch("未知"),
    状态: z.enum(["未知", "未使用", "有效使用", "失败或破损", "已事后补救"]).prefault("未知").catch("未知"),
    确认时间: z.string().prefault("").catch("")
  }).passthrough().prefault({}).catch({方式:"未知", 状态:"未知", 确认时间:""}),
  内射态度: z.enum(["未知", "拒绝", "有条件接受", "接受", "主动期待"]).prefault("未知").catch("未知"),
  内射接受条件: z.string().prefault("未知").catch("未知"),
  生育意愿: z.enum(["未知", "不希望", "暂不考虑", "以后希望", "正在备孕"]).prefault("未知").catch("未知"),
  是否为处女: z.enum(["是", "否", "未知"]).prefault("未知").catch("未知"),
  初夜对象: z.string().prefault("未知").catch("未知"),
  是否怀孕: z.enum(["是", "否", "未知"]).prefault("未知").catch("未知"),
  怀孕几率: z.string().prefault("0%").catch("0%"),
  内射次数: z.coerce.number().transform(v => _.clamp(v, 0, 100000)).prefault(0).catch(0),
  性经历: z.preprocess(v => (v === null || v === undefined || typeof v !== "object") ? undefined : v, z.object({
    与user: z.object({
      性交次数: z.coerce.number().transform(v => _.clamp(v, 0, 100000)).nullable().catch(null).prefault(null),
      高潮次数: z.coerce.number().transform(v => _.clamp(v, 0, 100000)).nullable().catch(null).prefault(null),
      内射次数: z.coerce.number().transform(v => _.clamp(v, 0, 100000)).nullable().catch(null).prefault(null),
      最近一次内射: z.string().prefault("未知").catch("未知")
    }).passthrough().prefault({}).catch({高潮次数:null, 内射次数:null, 最近一次内射:"未知"}),
    他人: z.record(z.string(), z.object({
      关系: z.string().prefault("未知").catch("未知"),
      性交次数: z.coerce.number().transform(v => _.clamp(v, 0, 100000)).nullable().catch(null).prefault(null),
      高潮次数: z.coerce.number().transform(v => _.clamp(v, 0, 100000)).nullable().catch(null).prefault(null),
      内射次数: z.coerce.number().transform(v => _.clamp(v, 0, 100000)).nullable().catch(null).prefault(null),
      最近一次: z.string().prefault("未知").catch("未知")
    }).passthrough()).prefault({}).catch({}),
    未具名: z.object({
      人数: z.coerce.number().transform(v => _.clamp(v, 0, 100000)).nullable().catch(null).prefault(null),
      性交次数: z.coerce.number().transform(v => _.clamp(v, 0, 100000)).nullable().catch(null).prefault(null),
      高潮次数: z.coerce.number().transform(v => _.clamp(v, 0, 100000)).nullable().catch(null).prefault(null),
      内射次数: z.coerce.number().transform(v => _.clamp(v, 0, 100000)).nullable().catch(null).prefault(null),
      最近一次: z.string().prefault("未知").catch("未知")
    }).passthrough().prefault({}).catch({人数:null, 高潮次数:null, 内射次数:null, 最近一次:"未知"}),
    玩法统计: z.object({
      阴道交: z.object({ 经历人数: z.coerce.number().transform(v => _.clamp(v, 0, 100000)).nullable().catch(null).prefault(null), 总计次数: z.coerce.number().transform(v => _.clamp(v, 0, 100000)).nullable().catch(null).prefault(null), 对象类型明细: z.string().prefault("未知").catch("未知") }).passthrough().prefault({}).catch({经历人数:null, 总计次数:null, 对象类型明细:"未知"}),
      口交: z.object({ 经历人数: z.coerce.number().transform(v => _.clamp(v, 0, 100000)).nullable().catch(null).prefault(null), 总计次数: z.coerce.number().transform(v => _.clamp(v, 0, 100000)).nullable().catch(null).prefault(null), 对象类型明细: z.string().prefault("未知").catch("未知") }).passthrough().prefault({}).catch({经历人数:null, 总计次数:null, 对象类型明细:"未知"}),
      乳交: z.object({ 经历人数: z.coerce.number().transform(v => _.clamp(v, 0, 100000)).nullable().catch(null).prefault(null), 总计次数: z.coerce.number().transform(v => _.clamp(v, 0, 100000)).nullable().catch(null).prefault(null), 对象类型明细: z.string().prefault("未知").catch("未知") }).passthrough().prefault({}).catch({经历人数:null, 总计次数:null, 对象类型明细:"未知"}),
      足交: z.object({ 经历人数: z.coerce.number().transform(v => _.clamp(v, 0, 100000)).nullable().catch(null).prefault(null), 总计次数: z.coerce.number().transform(v => _.clamp(v, 0, 100000)).nullable().catch(null).prefault(null), 对象类型明细: z.string().prefault("未知").catch("未知") }).passthrough().prefault({}).catch({经历人数:null, 总计次数:null, 对象类型明细:"未知"}),
      肛交: z.object({ 经历人数: z.coerce.number().transform(v => _.clamp(v, 0, 100000)).nullable().catch(null).prefault(null), 总计次数: z.coerce.number().transform(v => _.clamp(v, 0, 100000)).nullable().catch(null).prefault(null), 对象类型明细: z.string().prefault("未知").catch("未知") }).passthrough().prefault({}).catch({经历人数:null, 总计次数:null, 对象类型明细:"未知"})
    }).passthrough().prefault({})
  }).passthrough().prefault({})),
   现有子嗣: z.string().prefault("未知").catch("未知"),
  婚恋状态: z.enum(["未知", "单身", "有伴侣", "同居", "已婚", "离异", "丧偶", "开放式关系"]).prefault("未知").catch("未知"),
  配偶: z.string().prefault("未知").catch("未知"),
  生理期: z.enum(["安全期", "排卵期", "月经期", "黄体期", "妊娠期"]).prefault("安全期").catch("安全期"),
  排卵特征日: z.coerce.number().transform(v => _.clamp(v, 1, 28)).prefault(14).catch(14),
  上次内射时间: z.string().prefault("从未").catch("从未"),
  预产期: z.string().prefault("未知").catch("未知"),
  预产期类型: z.enum(["确诊", "预估", "无", "未知"]).prefault("未知").catch("未知"),
  子宫填充毫升: z.coerce.number().transform(ThomasProfileCompat.amount).prefault(0).catch(0),
  怀孕已告知: z.enum(["是", "否"]).prefault("否").catch("否"),
  套子态度: z.string().prefault("视对象而定").catch("视对象而定"),
  最近防护事件: z.string().prefault("无").catch("无"),
  阴道健康隐患: z.string().prefault("健康无异常").catch("健康无异常"),
  肛门健康隐患: z.string().prefault("健康无异常").catch("健康无异常"),
  无套阴道交风险: z.string().prefault("无风险").catch("无风险"),
  无套肛交风险: z.string().prefault("无风险").catch("无风险"),
  纹身: z.string().prefault("无").catch("无"),
  名器: z.any().optional()
}).transform(shnNormalizePrivateSemantics).prefault({})))
    }).prefault({})
  ).prefault({}),

  当前在场互动男性: z.record(
    z.string().describe("角色真实姓名"),
    z.object({
      立绘: z.preprocess(ThomasProfileCompat.stage, z.enum(["normal", "nude", "aftermath"])).optional().catch(undefined),
      年龄: z.string().prefault("未知").catch("未知"),
      生日: z.string().prefault("").catch(""),
      身高: z.number().positive().nullable().prefault(null).catch(null),
      体重: z.number().positive().nullable().prefault(null).catch(null),
      职业: z.string().prefault("未知").catch("未知"),
      与user的关系: z.string().prefault("陌生人").catch("陌生人"),
      界线与反感项: z.string().prefault("").catch(""),
      斗罗配置: _dlNpcCfgSchema.optional().catch(undefined),
      眷属: z.record(z.string().describe("关系名"), z.string().describe("人员姓名")).prefault({}),
      心声: z.string().prefault("").catch(""),
      当前行为: z.string().prefault("").catch(""),
      好感度: z.coerce.number().transform(v => _.clamp(v, -100, 100)).prefault(0).catch(0),
      外貌描写: z.string().prefault("").catch(""),
      生图tag: z.string().prefault("").catch(""),
      颜值评分: z.coerce.number().transform(v => _.clamp(v, 0, 100)).prefault(0).catch(0),境界: z.string().prefault("常人").catch("常人"), 境界层级: z.coerce.number().transform(v => { const n = Number(v); if (!Number.isFinite(n)) return 0; return Math.max(0, Math.min(26, Math.round(n))); }).prefault(0).catch(0),身材tag: z.string().prefault("").catch(""),姿态tag: z.string().prefault("").catch(""), 表情tag: z.string().prefault("").catch(""),
      衣着: (z.object({
  上装: z.string().prefault("").catch(""),
  下装: z.string().prefault("").catch(""),
  内衣: z.string().prefault("").catch(""),
  内裤: z.string().prefault("").catch(""),
  袜子: z.string().prefault("").catch(""),
  鞋子: z.string().prefault("").catch(""),
  配饰: z.string().prefault("").catch(""), 美甲: z.string().prefault("").catch(""), 美甲_tag: z.string().prefault("").catch(""),
  上装_tag: z.string().prefault("").catch(""),
  下装_tag: z.string().prefault("").catch(""),
  袜子_tag: z.string().prefault("").catch(""),
  鞋子_tag: z.string().prefault("").catch(""),
  配饰_tag: z.string().prefault("").catch(""), 内衣_tag: z.string().prefault("").catch(""), 内裤_tag: z.string().prefault("").catch(""),
}).prefault({}))
    }).prefault({})
  ).prefault({}),

  皇城后宫: z.preprocess(
    palaceNormalizeRoot,
    z.union([
      z.object({}).strict(),
      z.object({
        已称帝: z.boolean().prefault(true).catch(true),
        国号帝号: z.string().prefault('').catch(''),
        宫城名: z.string().prefault('大晟皇城 · 内廷后宫').catch('大晟皇城 · 内廷后宫'),
        宫殿: z.record(
          z.string().describe('宫殿名'),
          z.object({
            制式: z.string().prefault('东西正宫').catch('东西正宫'),
            规格: z.string().prefault('精工别院').catch('精工别院'),
            门禁: z.string().prefault('凭腰牌出入').catch('凭腰牌出入'),
            用途: z.string().prefault('后宫居所').catch('后宫居所'),
            匾额: z.string().prefault('').catch(''),
            标签: z.array(z.string()).prefault([]).catch([]),
            备注: z.string().prefault('').catch(''),
            主位: z.object({ 姓名: z.string(), 位份: z.string() }).nullable().prefault(null).catch(null),
            侧位: z.array(z.object({ 姓名: z.string(), 位份: z.string() })).prefault([]).catch([]),
            管事: z.object({ 姓名: z.string(), 位份: z.string() }).nullable().prefault(null).catch(null),
            纪事: z.array(z.object({ 题: z.string(), 文: z.string() })).prefault([]).catch([])
          }).prefault({})
        ).prefault({}).catch({}),
        暗道: z.array(z.object({
          起点: z.string(),
          终点: z.string(),
          类型: z.string().prefault('地下暗道').catch('地下暗道'),
          双向: z.boolean().prefault(true).catch(true),
          机关: z.string().prefault('').catch(''),
          秘级: z.string().prefault('天子与本宫主位共知').catch('天子与本宫主位共知')
        })).prefault([]).catch([]),
        辖地: z.record(z.string(), z.string().catch('')).prefault({}).catch({}),
        宫闱: z.object({
          设置: z.object({
            开启: z.boolean().prefault(false).catch(false),
            烈度: z.coerce.number().int().min(0).max(4).prefault(1).catch(1)
          }).prefault({}).catch({ 开启: false, 烈度: 1 }),
          恩宠: z.record(
            z.string(),
            z.object({
              恩宠值: z.coerce.number().int().min(0).max(100).prefault(0).catch(0),
              近期事由: z.string().prefault('').catch('')
            }).prefault({}).catch({ 恩宠值: 0, 近期事由: '' })
          ).prefault({}).catch({}),
          关系: z.array(z.object({
            甲: z.string().prefault('').catch(''),
            乙: z.string().prefault('').catch(''),
            表面: z.string().prefault('').catch(''),
            实态: z.string().prefault('').catch(''),
            缘由: z.string().prefault('').catch('')
          })).max(12).prefault([]).catch([]),
          派系: z.array(z.object({
            名称: z.string().prefault('').catch(''),
            首领: z.string().prefault('').catch(''),
            成员: z.array(z.string()).prefault([]).catch([]),
            诉求: z.string().prefault('').catch('')
          })).max(6).prefault([]).catch([]),
          事件: z.array(z.object({
            编号: z.string().prefault('').catch(''),
            标题: z.string().prefault('').catch(''),
            阶段: z.string().prefault('').catch(''),
            相关人: z.array(z.string()).prefault([]).catch([]),
            幕后真相: z.string().prefault('').catch(''),
            主角已知: z.boolean().prefault(false).catch(false),
            更新时间: z.string().prefault('').catch('')
          })).max(8).prefault([]).catch([]),
          实录: z.array(z.object({
            时间: z.string().prefault('').catch(''),
            纪要: z.string().prefault('').catch('')
          })).max(10).prefault([]).catch([])
        }).optional()
      })
    ])
  ).prefault({}).catch({}),

  调教室: z.preprocess(
    bdsmNormalizeRoot,
    z.record(
      z.string().describe('调教室名称'),
      z.object({
        所在位置: z.preprocess(v => bdsmNormalizeText(v, '无'), z.string()).prefault('无').catch('无'),
        布局地图: z.preprocess(
          v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {}),
          z.object({
            房间尺寸: z.preprocess(v => bdsmNormalizeText(v, '0平', '平'), z.string()).prefault('0平').catch('0平'),
            格子数: z.preprocess(v => bdsmNormalizeText(v, '3x3'), z.string()).prefault('3x3').catch('3x3'),
            区域划分: z.preprocess(v => bdsmNormalizeRecord(v, '主区'), z.record(z.string(), z.any())).prefault({}).catch({}),
            用具坐标: z.preprocess(v => bdsmNormalizeRecord(v, '用具'), z.record(z.string(), z.any())).prefault({}).catch({}),
            角色坐标: z.preprocess(v => bdsmNormalizeRecord(v, '角色'), z.record(z.string(), z.any())).prefault({}).catch({}),
          })
        ).prefault({}).catch({ 房间尺寸: '0平', 格子数: '3x3', 区域划分: {}, 用具坐标: {}, 角色坐标: {} }),
        设施与用具: z.preprocess(v => bdsmNormalizeRecord(v, '基础用具'), z.record(z.string(), z.any())).prefault({}).catch({}),
        环境配置: z.preprocess(v => bdsmNormalizeRecord(v, '环境说明'), z.record(z.string(), z.any())).prefault({}).catch({}),
        监控系统: z.preprocess(v => bdsmNormalizeRecord(v, '监控配置'), z.record(z.string(), z.any())).prefault({}).catch({}),
        被调人员: z.preprocess(v => bdsmNormalizeRecord(v, '人员', '在场'), z.record(z.string(), z.any())).prefault({}).catch({}),
        调教日志: z.preprocess(v => bdsmNormalizeRecord(v, '记录'), z.record(z.string().describe('日志条目'), z.any()))
          .transform(data => _(data).entries().takeRight(8).fromPairs().value())
          .prefault({}).catch({}),
      }).prefault({}).catch({
        所在位置: '无',
        布局地图: { 房间尺寸: '0平', 格子数: '3x3', 区域划分: {}, 用具坐标: {}, 角色坐标: {} },
        设施与用具: {}, 环境配置: {}, 监控系统: {}, 被调人员: {}, 调教日志: {}
      })
    )
  ).prefault({}).catch({}), 后宫状态: z.record(
    z.string().describe("角色真实姓名"),
    z.object({
      年龄: z.string().prefault("未知").catch("未知"),
      与user的关系: z.string().prefault("未知").catch("未知"),
      好感度: z.coerce.number().transform(v => _.clamp(v, -100, 100)).prefault(0).catch(0),
      堕落值: z.coerce.number().transform(v => _.clamp(v, -100, 100)).prefault(0).catch(0),
      颜值评分: z.coerce.number().transform(v => _.clamp(v, 0, 100)).prefault(0).catch(0),境界: z.string().prefault("常人").catch("常人"), 境界层级: z.coerce.number().transform(v => { const n = Number(v); if (!Number.isFinite(n)) return 0; return Math.max(0, Math.min(26, Math.round(n))); }).prefault(0).catch(0),身材tag: z.string().prefault("").catch(""),姿态tag: z.string().prefault("").catch(""), 表情tag: z.string().prefault("").catch(""),
      纹身: z.string().prefault("无").catch("无")
    }).prefault({})
  ).prefault({}).transform(data => {
    return _(data)
      .entries()
      .orderBy([([, info]) => parseInt(info.年龄) || 0], ['desc'])
      .fromPairs()
      .value();
  }),

  斗罗修炼: z.preprocess(_dlPlayerPreprocess, z.object({
    魂力信息: z.object({
      魂力等级: z.coerce.number().transform(v => Number.isFinite(v) ? Math.max(0, Math.min(100, v)) : 0).prefault(0).catch(0),
      当前进度: z.coerce.number().transform(v => Number.isFinite(v) ? Math.max(0, Math.min(100, v)) : 0).prefault(0).catch(0),
      锚定时间: z.string().prefault('').catch(''),
      武魂列表: z.preprocess(_dlPreprocessSpirits, z.record(z.string(), _dlMartialSoulSchema)).prefault({}).catch({}),
    }).partial().prefault({}).catch({}),
    魂骨装备: _dlBonesObjSchema,
    特殊技能: z.record(z.string(), z.object({
      类型: z.string().prefault('').catch(''),
      熟练度: z.string().prefault('').catch(''),
      技能效果: z.string().prefault('').catch(''),
      来源: z.string().prefault('').catch(''),
    }).partial().prefault({}).catch({})).prefault({}).catch({}),
    领域列表: z.record(z.string(), z.object({
      来源: z.string().prefault('').catch(''),
      效果: z.string().prefault('').catch(''),
      范围: z.string().prefault('').catch(''),
      当前状态: z.string().prefault('').catch(''),
    }).partial().prefault({}).catch({})).prefault({}).catch({}),
  }).partial().prefault({}).catch({})),

  角色追踪事件: z.record(
    z.string().describe("追踪事件唯一键"),
    (z.object({
  角色: z.string().prefault("未知").catch("未知"),
  类型: z.enum(["受孕追踪"]).prefault("受孕追踪").catch("受孕追踪"),
  发生日期: z.string().prefault("未知").catch("未知"),
  发生时间: z.string().prefault("未知").catch("未知"),
  关联对象: z.string().prefault("未知").catch("未知"),
  周期阶段: z.enum(["安全期", "排卵期", "月经期", "黄体期", "妊娠期", "未知"]).prefault("未知").catch("未知"),
  怀孕几率: z.string().prefault("0%").catch("0%"),
  内射次数: z.coerce.number().transform(v => _.clamp(v, 0, 100000)).prefault(0).catch(0),
  当前状态: z.enum(["待处理", "疑似观察", "已确认怀孕", "孕期推进", "临产待处理"]).prefault("待处理").catch("待处理"),
  下次检查日期: z.string().prefault("未知").catch("未知"),
  确认截止日期: z.string().prefault("未知").catch("未知"),
  预产期: z.string().prefault("未知").catch("未知"),
  父亲来源: z.string().prefault("未知").catch("未知"),
  处理备注: z.string().prefault("").catch(""),
  预产期来源: z.string().prefault("未知").catch("未知")
}).prefault({}))
  ).prefault({})
}).transform(data => ThomasEconomy.derive(data)));

$(function () {
  try {
    registerMvuSchema(Schema);
    console.info('[都市神壕 Schema] registered 托马斯版V1.1');
  } catch (error) {
    console.error('[都市神壕 Schema] register failed:', error);
  }
})
