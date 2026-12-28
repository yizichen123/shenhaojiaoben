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

  function ecoNormText(v){return text(v,1200).normalize('NFKC').toLowerCase().replace(/[\s，。、；：！？“”"'‘’（）()\[\]【】《》·,.!?;:\-—_]/g,'');}
  function ecoProofMatches(body,proof){
    if(!body||!proof||proof.length<4)return false;
    if(body.includes(proof))return true;
    var nb=ecoNormText(body),np=ecoNormText(proof);
    return np.length>=3&&nb.includes(np);
  }
  function resolvePerson(S,rawId){
    var s=text(rawId,180);if(!s)throw Error('对象姓名不能为空');
    var all=people(S);
    var exact=all.find(function(x){return x.key===s;});
    if(exact)return exact;
    var byName=all.filter(function(x){return x.name===s;});
    if(byName.length===1)return byName[0];
    if(byName.length>1)throw Error('人物档案中存在重名「'+s+'」，请填写完整档案键');
    throw Error('人物档案不存在：'+s);
  }
  function ensureNpcWallet(S,peerKey,reason){
    var st=state(S);
    if(!st.人物财务[peerKey]){
      st.人物财务[peerKey]={存款:null,资产:{},资料性质:'未知',来源说明:text(reason||'仅登记实际发生的钱物变化',240),初始化时间:stamp(S),初始化完成:false,已知入账:0};
      S.经济系统=st;
    }else if(!st.人物财务[peerKey].资产||typeof st.人物财务[peerKey].资产!=='object'){
      st.人物财务[peerKey].资产={};
      S.经济系统=st;
    }
    return st.人物财务[peerKey];
  }
  function applyPlotGift(S,e,token,proof,context){
    var peer=resolvePerson(S,e.对象);
    if(!proof.includes(peer.name)&&!ecoNormText(proof).includes(ecoNormText(peer.name)))throw Error('赠与依据需包含接收方姓名');
    var st=state(S);
    var evId=e.事件编号!==undefined&&e.事件编号!==null&&String(e.事件编号).trim()?key(String(e.事件编号).trim()):token;
    var receipt='plotgift.'+evId;
    if(st.收支记录[receipt])return false;
    var mode=text(e.赠与方式||e.方式,30);
    var deductUser=e.扣减主角现金===true&&!(context&&context.cashPatched);
    var assetKey=text(e.资产键,180);
    var info=obj(e.资产信息||e.物品||e.资产);
    var hasUserAsset=assetKey&&Object.hasOwn(obj(obj(S.user).名下资产),assetKey);
    if(mode==='转赠已有资产'||(!mode&&hasUserAsset)){
      if(!hasUserAsset)throw Error('主角名下未找到待转赠资产：'+assetKey);
      var raw=S.user.名下资产[assetKey],a=holding(raw,assetKey);
      var ratio=a.类型==='公司股权'?num(e.持有比例===undefined?a.持有比例:e.持有比例,0.01,a.持有比例,false):100;
      if(round(ratio)!==ratio)throw Error('转让股份比例最多保留两位小数');
      ensureNpcWallet(S,peer.key,'剧情赠与入账');
      var movedVal=Math.round(a.估值*ratio/a.持有比例);
      if(a.类型==='公司股权'&&ratio<a.持有比例){
        var remRatio=round(a.持有比例-ratio);
        var remVal=Math.max(0,a.估值-movedVal);
        var nextDesc=String(raw.描述||'').replace(/(?:持有比例|所占份[额子]|持股比例)\s*[:：]\s*\d+(?:\.\d+)?\s*%/g,'')+'；持有比例：'+remRatio+'%';
        S.user.名下资产[assetKey]=Object.assign({},raw,{持有比例:remRatio,估值:remVal,描述:nextDesc,资产编号:a.资产编号});
      }else{
        delete S.user.名下资产[assetKey];
      }
      var targetMap=assetMap(S,peer.key);
      var merged=false;
      if(a.类型==='公司股权'){
        var existingRow=Object.entries(targetMap).find(function(row){try{return holding(row[1],row[0]).资产编号===a.资产编号;}catch(_e){return false;}});
        if(existingRow){
          var oldHeld=holding(existingRow[1],existingRow[0]);
          var newRatio=round(oldHeld.持有比例+ratio);
          var newVal=Math.round(oldHeld.估值+movedVal);
          existingRow[1].持有比例=newRatio;existingRow[1].估值=newVal;existingRow[1].资产编号=a.资产编号;
          existingRow[1].描述=String(existingRow[1].描述||'').replace(/(?:持有比例|所占份[额子]|持股比例)\s*[:：]\s*\d+(?:\.\d+)?\s*%/g,'')+'；持有比例：'+newRatio+'%';
          merged=true;
        }
      }
      if(!merged){
        var dstKey=Object.hasOwn(targetMap,assetKey)?assetKey+' · '+evId:assetKey;
        var dstObj=clone(raw);dstObj.估值=movedVal;dstObj.获得时间=stamp(S);dstObj.资产编号=a.资产编号;
        if(a.类型==='公司股权'){dstObj.持有比例=ratio;dstObj.描述=String(dstObj.描述||'').replace(/(?:持有比例|所占份[额子]|持股比例)\s*[:：]\s*\d+(?:\.\d+)?\s*%/g,'')+'；持有比例：'+ratio+'%';}
        targetMap[dstKey]=dstObj;
      }
      st=state(S);st.收支记录[receipt]={类型:'剧情赠与-转赠资产',对象:peer.key,金额:movedVal,资产:assetKey,比例:ratio,估值:movedVal,时间:stamp(S)};S.经济系统=st;
      return true;
    }
    if(mode==='现金'||(!mode&&!Object.keys(info).length&&!text(e.资产名称,180)&&e.金额!==undefined)){
      var amount=e.币种===undefined?num(e.金额,1,LIMIT,false):baseAmount(S,e.金额,e.币种);
      ensureNpcWallet(S,peer.key,'剧情赠与现金');
      if(deductUser){
        var curCash=money(Number(obj(S.user).现金余额||0));
        if(curCash<amount)throw Error('主角现金余额不足，无法扣减赠与款');
        cashChange(S,'user',-amount,receipt+'.pay');
      }
      cashChange(S,peer.key,amount,receipt);
      return true;
    }
    var gName=key(info.名称||info.物品名||e.资产名称||e.物品名||e.名称);
    var gType=text(info.类型||e.资产类型,40)||'奢侈收藏';
    var rawVal=info.估值!==undefined?info.估值:(info.价格!==undefined?info.价格:(e.估值!==undefined?e.估值:(e.价格!==undefined?e.价格:e.金额)));
    var gVal=rawVal===undefined||rawVal===null||rawVal===''?0:(e.币种===undefined?money(Number(rawVal)):baseAmount(S,rawVal,e.币种));
    var gRatio=gType==='公司股权'?num(info.持有比例===undefined?(e.持有比例===undefined?100:e.持有比例):info.持有比例,0.01,100,false):100;
    var gDesc=text(info.描述||e.描述,400)||('剧情直赠'+gType);
    if(gType==='公司股权'&&!/持有比例\s*[:：]/.test(gDesc))gDesc+='；持有比例：'+gRatio+'%';
    ensureNpcWallet(S,peer.key,'剧情赠与资产');
    if(deductUser&&gVal>0){
      var curCash2=money(Number(obj(S.user).现金余额||0));
      if(curCash2<gVal)throw Error('主角现金余额不足，无法扣减新购直赠款');
      cashChange(S,'user',-gVal,receipt+'.pay');
    }
    var gMap=assetMap(S,peer.key);
    var gEntry={类型:gType,估值:gVal,描述:gDesc,获得时间:stamp(S),来源:'剧情赠与'};
    if(gType==='公司股权')gEntry.持有比例=gRatio;
    var gId=text(info.资产编号||e.资产编号,120);
    if(gId)gEntry.资产编号=gId;
    var finalKey=Object.hasOwn(gMap,gName)?gName+' · '+evId:gName;
    if(gType==='公司股权'&&gId){
      var matchEq=Object.entries(gMap).find(function(row){try{return holding(row[1],row[0]).资产编号===gId;}catch(_e){return false;}});
      if(matchEq){
        var oh=holding(matchEq[1],matchEq[0]);
        var nr=round(oh.持有比例+gRatio);
        matchEq[1].持有比例=nr;matchEq[1].估值=Math.round(oh.估值+gVal);matchEq[1].资产编号=gId;
        matchEq[1].描述=String(matchEq[1].描述||'').replace(/(?:持有比例|所占份[额子]|持股比例)\s*[:：]\s*\d+(?:\.\d+)?\s*%/g,'')+'；持有比例：'+nr+'%';
        st=state(S);st.收支记录[receipt]={类型:'剧情赠与-新购股权叠加',对象:peer.key,金额:gVal,资产:matchEq[0],比例:gRatio,估值:gVal,时间:stamp(S)};S.经济系统=st;
        return true;
      }
    }
    gMap[finalKey]=gEntry;
    st=state(S);st.收支记录[receipt]={类型:'剧情赠与-新购直赠',对象:peer.key,金额:gVal,资产:finalKey,比例:gRatio,估值:gVal,时间:stamp(S)};S.经济系统=st;
    return true;
  }
  function reconcile(S,before,body,context){
    var incoming=clone(obj(obj(S.经济系统).候选)),st=state(before);S.经济系统=st;S.神豪规则=clone(before.神豪规则||defaults());
    for(var entry of Object.entries(incoming).slice(0,16)){
      var id=entry[0],e=obj(entry[1]),token=context.floor+'.'+context.swipe+'.'+id;if(st.处理记录[token])continue;
      try{var proof=text(e.依据,600);if(!ecoProofMatches(body,proof))throw Error('缺少本轮正文中的明确依据');
        if(e.类型==='初始化财务'){var p=resolvePerson(S,e.对象);if(!proof.includes(p.name))throw Error('财务依据需包含目标姓名');initNpc(S,p.key,e)}
        else if(e.类型==='交易回应'){var t=state(S).交易[e.交易编号];if(!t||!proof.includes(t.姓名))throw Error('交易依据需包含对应NPC姓名');if(!['接受','拒绝'].includes(e.回应))throw Error('NPC回应无效');if(context.moneyPatched){S.user.现金余额=before.user.现金余额;if(before.user.现金!==undefined)S.user.现金=before.user.现金;S.user.名下资产=clone(before.user.名下资产||{});context.moneyPatched=false;st.处理记录[token+'.guard']={结果:'已应用',说明:'忽略交易回应中的重复钱物写入，按保存的交易条件交割'};S.经济系统=st}finish(S,e.交易编号,e.回应,e.说明||proof)}
        else if(e.类型==='人物债务'){var debtor=resolvePerson(S,e.对象);if(!proof.includes(debtor.name))throw Error('债务依据需包含本人姓名');registerDebt(S,debtor.key,e)}
        else if(e.类型==='人物收支'){var who=resolvePerson(S,e.对象);if(!proof.includes(who.name))throw Error('收支依据需包含本人姓名');var amount=e.币种===undefined?num(e.金额,-LIMIT,LIMIT,false):baseAmount(S,e.金额,e.币种);var event=key(e.事件编号),receipt='npc2.'+JSON.stringify([who.key,event]),legacy=st.收支记录['npc.'+event];if(!st.收支记录[receipt] && (!legacy||legacy.对象!==who.key))cashChange(S,who.key,amount,receipt)}
        else if(e.类型==='剧情赠与'){applyPlotGift(S,e,token,proof,context)}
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

(function(){
  'use strict';
  var top=window,stops=[],contexts=new WeakMap(),disposed=false,timer=null,tries=0;
  try{for(var i=0;i<6  &&  top.parent!==top;i++){if(!top.parent.document)break;top=top.parent}}catch(e){}
  function api(name){try{if(typeof globalThis[name]==='function')return globalThis[name];if(typeof window.TavernHelper?.[name]==='function')return window.TavernHelper[name].bind(window.TavernHelper);if(typeof top.TavernHelper?.[name]==='function')return top.TavernHelper[name].bind(top.TavernHelper);if(typeof top[name]==='function')return top[name].bind(top)}catch(e){}return null}
  function scope(){try{return String(top.SillyTavern.getContext().getCurrentChatId()||'')}catch(e){return ''}}
  function narrative(body){return String(body||'').replace(/<(?:think_nya|think|thinking|Analysis)\b[^>]*>[\s\S]*?<\/(?:think_nya|think|thinking|Analysis)>/gi,'').replace(/<UpdateVariable\b[^>]*>[\s\S]*?<\/UpdateVariable>/gi,'')}
  function shnParseOpeningCash(raw, stageId, fxMap) {
  var s = String(raw || '').trim();
  if (!s) return null;
  if (/^(随机|留空|自动|默认随机|未定|未知|视剧情|按剧情)/.test(s)) return null;
  var LIMIT = 100000000000000;
  var INFINITE_VAL = 10000000000000;
  var st = String(stageId || 'modern').trim() || 'modern';
  var defaultFx = {
    CNY: 1, USD: 7, EUR: 7.5, GBP: 9, JPY: 0.05, HKD: 0.9, KRW: 0.005, RUB: 0.08,
    LS_LOW: 1000, LS_MID: 100000, LS_HIGH: 10000000, LS_TOP: 1000000000, XX_TAEL: 1000, XX_COPPER: 1,
    DS_GOLD: 1000, DS_SILVER: 100, DS_COPPER: 10,
    NE_SHELL: 100, NE_SALT: 1000, NE_GRAIN: 1000, NE_JADE: 10000,
    DL_GOLD: 10000, DL_SILVER: 1000, DL_COPPER: 100,
    FN_GOLD: 10000, FN_SILVER: 100, FN_COPPER: 1, FN_CRYSTAL: 1000000,
    AN_TAEL: 1000, AN_GOLD: 10000, AN_GUAN: 1000, AN_WEN: 1,
    SP_GBP: 1000, SP_SHIL: 50, SP_PENCE: 4, SP_MITHRIL: 500000,
    WL_EP: 100, WL_CORE1: 10000, WL_CORE2: 1000000, WL_CAP: 1,
    CP_CRED: 1, CP_KCRED: 1000, CP_CORP: 100000,
    IS_CRED: 1, IS_KCRED: 10000, IS_GEM: 1000000,
    IN_RP: 100, IN_D: 1000000, IN_C: 10000000, IN_B: 100000000
  };
  if (fxMap && typeof fxMap === 'object') {
    Object.keys(fxMap).forEach(function (k) {
      var v = Number(fxMap[k]);
      if (Object.prototype.hasOwnProperty.call(defaultFx, k) && isFinite(v) && v > 0) defaultFx[k] = v;
    });
  }
  function preset(val, label) {
    return { amount: val, exact: true, label: label, source: 'preset', currencyCode: 'CNY', currencyName: '元', rawAmount: val, rate: 1 };
  }
  // 1) Preset tiers (all 14 standard stages + neolithic custom tiers)
  if (/^(?:穷光蛋|囊空如洗|一文不名)(?:$|\s|[（(·:：,，])/.test(s)) return preset(0, '零起步');
  if (/^万界神豪(?:$|\s|[（(·:：,，])/.test(s)) return preset(INFINITE_VAL, '万界神豪');
  if (/^顶级神豪(?:$|\s|[（(·:：,，])/.test(s)) return preset(200000000000, '顶级神豪');
  if (/^中级神豪(?:$|\s|[（(·:：,，])/.test(s)) return preset(3000000000, '中级神豪');
  if (/^初级神豪(?:$|\s|[（(·:：,，])/.test(s)) return preset(300000000, '初级神豪');
  if (/^萌新神豪(?:$|\s|[（(·:：,，])/.test(s)) return preset(30000000, '萌新神豪');
  if (/^星陨神富(?:$|\s|[（(·:：,，])/.test(s)) return preset(INFINITE_VAL, '星陨神富');
  if (/^大荒巨富(?:$|\s|[（(·:：,，])/.test(s)) return preset(100000000, '大荒巨富');
  if (/^大集豪客(?:$|\s|[（(·:：,，])/.test(s)) return preset(3000000, '大集豪客');
  if (/^谷仓富户(?:$|\s|[（(·:：,，])/.test(s)) return preset(300000, '谷仓富户');
  if (/^宽裕人家(?:$|\s|[（(·:：,，])/.test(s)) return preset(50000, '宽裕人家');
  // 2) Reject debt-only or range-only custom strings so AI handles nuances
  if (/(负债|欠款|欠债|倒欠|负资产|负数)/.test(s) && !/(存款|现金|手头|余额|拥有|自带|卡里)/.test(s)) return null;
  if (/\d\s*[~～\-—至到]\s*\d/.test(s)) return null;
  // 3) Extract single clear numeric quantity (Arabic digits + optional Chinese magnitude)
  var nums = s.match(/\d[\d,]*(?:\.\d+)?/g);
  if (!nums || nums.length !== 1) return null;
  var m = s.match(/(\d[\d,]*(?:\.\d+)?)\s*(万亿|亿|千万|百万|十万|万|千|百)?/);
  if (!m) return null;
  var baseNum = Number(m[1].replace(/,/g, ''));
  if (!isFinite(baseNum) || baseNum < 0) return null;
  var multMap = { '万亿': 1e12, '亿': 1e8, '千万': 1e7, '百万': 1e6, '十万': 1e5, '万': 1e4, '千': 1e3, '百': 1e2 };
  var rawAmount = baseNum * (m[2] ? (multMap[m[2]] || 1) : 1);
  // 4) Detect currency (longest/most-specific alias first; stage currency beats generic symbol)
  var modern = /^(modern|huaguo|kaidan|retro|academy)$/.test(st);
  var aliases = [
    ['极品灵石', 'LS_TOP', '极品灵石'], ['上品灵石', 'LS_HIGH', '上品灵石'], ['中品灵石', 'LS_MID', '中品灵石'], ['下品灵石', 'LS_LOW', '下品灵石'],
    ['维多利亚金镑', 'SP_GBP', '维多利亚金镑'], ['巨企黑账凭证', 'CP_CORP', '巨企黑账凭证'], ['净水信用券', 'WL_CAP', '净水信用券'],
    ['千点黑芯片', 'CP_KCRED', '千点黑芯片'], ['主神奖励点', 'IN_RP', '主神奖励点'], ['D级支线点', 'IN_D', 'D级支线点'],
    ['C级支线点', 'IN_C', 'C级支线点'], ['B级支线点', 'IN_B', 'B级支线点'], ['星联晶卡', 'IS_KCRED', '星联晶卡'],
    ['能源星钻', 'IS_GEM', '能源星钻'], ['帝国星币', 'IS_CRED', '帝国星币'], ['高纯魔晶', 'FN_CRYSTAL', '高纯魔晶'],
    ['二阶晶核', 'WL_CORE2', '二阶晶核'], ['一阶晶核', 'WL_CORE1', '一阶晶核'], ['帝国金币', 'FN_GOLD', '帝国金币'],
    ['金魂币', 'DL_GOLD', '金魂币'], ['银魂币', 'DL_SILVER', '银魂币'], ['铜魂币', 'DL_COPPER', '铜魂币'],
    ['两黄金', 'AN_GOLD', '两黄金'], ['两官银', 'AN_TAEL', '两官银'], ['两白银', 'AN_TAEL', '两白银'], ['两纹银', st === 'xiuxian' ? 'XX_TAEL' : 'AN_TAEL', '两纹银'],
    ['贯铜钱', 'AN_GUAN', '贯铜钱'], ['文铜钱', st === 'xiuxian' ? 'XX_COPPER' : 'AN_WEN', '文铜钱'],
    ['精盐块', 'NE_SALT', '精盐块'], ['块精盐', 'NE_SALT', '精盐块'], ['粟谷斗', 'NE_GRAIN', '粟谷斗'], ['斗粟谷', 'NE_GRAIN', '粟谷斗'],
    ['人民币', 'CNY', '人民币'], ['USD', 'USD', '美元'], ['美元', 'USD', '美元'], ['美金', 'USD', '美元'], ['美刀', 'USD', '美元'],
    ['EUR', 'EUR', '欧元'], ['欧元', 'EUR', '欧元'],
    ['GBP', 'GBP', '英镑'], ['英镑', 'GBP', '英镑'], ['金镑', 'SP_GBP', '维多利亚金镑'],
    ['JPY', 'JPY', '日元'], ['日元', 'JPY', '日元'], ['日币', 'JPY', '日元'],
    ['HKD', 'HKD', '港币'], ['港币', 'HKD', '港币'], ['港元', 'HKD', '港元'], ['HK$', 'HKD', '港元'],
    ['KRW', 'KRW', '韩元'], ['韩元', 'KRW', '韩元'], ['韩币', 'KRW', '韩元'],
    ['RUB', 'RUB', '卢布'], ['卢布', 'RUB', '卢布'],
    ['CNY', 'CNY', '人民币'], ['RMB', 'CNY', '人民币'],
    ['灵石', 'LS_LOW', '下品灵石'], ['官银', 'AN_TAEL', '两官银'], ['白银', 'AN_TAEL', '两白银'], ['纹银', st === 'xiuxian' ? 'XX_TAEL' : 'AN_TAEL', '两纹银'],
    ['黄金', 'AN_GOLD', '两黄金'], ['金币', 'FN_GOLD', '帝国金币'], ['银币', 'FN_SILVER', '银币'], ['铜币', 'FN_COPPER', '铜币'],
    ['魔晶', 'FN_CRYSTAL', '高纯魔晶'], ['两银', st === 'xiuxian' ? 'XX_TAEL' : 'AN_TAEL', '两银'], ['铜钱', st === 'xiuxian' ? 'XX_COPPER' : 'AN_WEN', '文铜钱'],
    ['先令', 'SP_SHIL', '先令'], ['便士', 'SP_PENCE', '便士'], ['秘银', 'SP_MITHRIL', '克秘银'],
    ['能源点', 'WL_EP', '能源点'], ['水券', 'WL_CAP', '净水信用券'], ['黑账', 'CP_CORP', '黑账凭证'],
    ['信用点', 'CP_CRED', '信用点'], ['信用元', 'CNY', '信用元'], ['星币', 'IS_CRED', '帝国星币'],
    ['奖励点', 'IN_RP', '主神奖励点'], ['海贝', 'NE_SHELL', '海贝'], ['精盐', 'NE_SALT', '精盐块'], ['礼玉', 'NE_JADE', '礼玉'],
    ['S₵', 'IS_CRED', '帝国星币'], ['K₵', 'CP_KCRED', '千点黑芯片'], ['₵', 'CP_CRED', '信用点'],
    ['£', st === 'steampunk' ? 'SP_GBP' : 'GBP', st === 'steampunk' ? '维多利亚金镑' : '英镑'],
    ['€', 'EUR', '欧元'], ['₩', 'KRW', '韩元'], ['₽', 'RUB', '卢布'], ['$', 'USD', '美元'], ['¥', 'CNY', '人民币']
  ];
  var code = modern ? 'CNY' : (st === 'xiuxian' ? 'LS_LOW' : st === 'neolithic' ? 'NE_SHELL' : st === 'desert_stalker' ? 'DS_GOLD' : st === 'douluo' ? 'DL_GOLD' : st === 'fantasy' ? 'FN_GOLD' : st === 'ancient' ? 'AN_TAEL' : st === 'steampunk' ? 'SP_GBP' : st === 'wasteland' ? 'WL_EP' : st === 'cyberpunk' ? 'CP_CRED' : st === 'interstellar' ? 'IS_CRED' : st === 'infinite' ? 'IN_RP' : 'CNY');
  var cname = modern ? '元' : code;
  var matchedAlias = false;
  var lower = s.toLowerCase();
  if (st === 'desert_stalker') {
    if (/金币/.test(s)) { code = 'DS_GOLD'; cname = '金币'; matchedAlias = true; }
    else if (/银币/.test(s)) { code = 'DS_SILVER'; cname = '银币'; matchedAlias = true; }
    else if (/铜币/.test(s)) { code = 'DS_COPPER'; cname = '铜币'; matchedAlias = true; }
  }
  if (!matchedAlias) for (var i = 0; i < aliases.length; i++) {
    var tok = aliases[i][0];
    var isLatin = /^[A-Za-z]+$/.test(tok);
    var hit = isLatin ? new RegExp('(?:^|[^A-Za-z])' + tok.toLowerCase() + '(?:$|[^A-Za-z])').test(lower) : s.indexOf(tok) !== -1;
    if (hit) {
      code = aliases[i][1];
      cname = aliases[i][2];
      matchedAlias = true;
      break;
    }
  }
  if (!matchedAlias && st === 'wasteland' && /(?:^|[^A-Za-z])ep(?:$|[^A-Za-z])/i.test(s)) {
    code = 'WL_EP'; cname = '能源点'; matchedAlias = true;
  }
  if (!matchedAlias && st === 'infinite' && s.indexOf('积分') !== -1) {
    code = 'IN_RP'; cname = '主神奖励点'; matchedAlias = true;
  }
  if (!matchedAlias && /(元|块)/.test(s)) {
    code = 'CNY'; cname = '元'; matchedAlias = true;
  }
  if (!matchedAlias && st !== 'infinite' && /积分/.test(s)) return null;
  if (!matchedAlias && /\d\s*(?:万亿|亿|千万|百万|十万|万|千|百)?\s*(?:套|辆|栋|座|家公司|股|%|％|倍|岁|年|月|天|级|阶|品|环|枚|颗|件|支|把)/.test(s) && !/(元|块|现金|存款|活钱|余额|资金|零钱|工资|年薪|月薪)/.test(s)) return null;
  if (!matchedAlias && !modern && !/^[\d,.\s]+(万亿|亿|千万|百万|十万|万|千|百)?$/.test(s)) return null;
  var rate = defaultFx[code] || 1;
  var val = rawAmount * rate;
  if (!isFinite(val) || val < 0) return null;
  if (val > LIMIT) val = LIMIT;
  val = val >= 1 ? Math.round(val) : Math.round(val * 100) / 100;
  return { amount: val, exact: true, label: s, source: 'custom', currencyCode: code, currencyName: cname, rawAmount: rawAmount, rate: rate };
}
  function cashPatched(body){var clean=String(body||'').replace(/<(?:think_nya|think|thinking|Analysis)\b[^>]*>[\s\S]*?<\/(?:think_nya|think|thinking|Analysis)>/gi,'');for(var block of clean.matchAll(/<UpdateVariable\b[^>]*>([\s\S]*?)<\/UpdateVariable>/gi)){for(var part of block[1].matchAll(/<JSONPatch\b[^>]*>([\s\S]*?)<\/JSONPatch>/gi)){try{var list=JSON.parse(part[1].trim().replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,''));if(Array.isArray(list) && list.some(function(op){return op && typeof op.path==='string' && /^\/user\/(?:现金余额|现金)$/.test(op.path)}))return true}catch(e){}}}return false}
  function applyOpeningCashFallback(S,before,ctx){try{if(!ctx||!Number.isInteger(ctx.floor)||ctx.floor>2||ctx.cashPatched)return;var u=S&&S.user,bu=before&&before.user;if(!u||typeof u!=='object')return;var st=ThomasEconomy.state(S),bst=ThomasEconomy.state(before);if((st.处理记录&&st.处理记录['opening.cash'])||(bst.处理记录&&bst.处理记录['opening.cash']))return;if(Number(bu&&bu.现金余额)>0||Number(u.现金余额)>0)return;var reader=api('getVariables');if(!reader)return;var cv=reader({type:'chat'})||{};var agent=cv.kdn_char_agent||{};var openText=String(agent.opening&&agent.opening.content||'');if(!openText)return;var stageId=String(agent.worldview&&agent.worldview.stage||'modern')||'modern';var fxMap=ThomasEconomy.obj(ThomasEconomy.obj(S.神豪规则).游戏汇率);var parsed=null;var mBase=openText.match(/^初始资金基准:\s*([0-9]+(?:\.[0-9]+)?)/m);if(mBase){var amt=Number(mBase[1]);if(isFinite(amt)&&amt>=0){if(amt>100000000000000)amt=100000000000000;parsed={amount:amt>=1?Math.round(amt):Math.round(amt*100)/100,source:'opening_line'}}}else{var mCash=openText.match(/^现金档位:\s*(.+)$/m);if(mCash)parsed=shnParseOpeningCash(mCash[1].trim(),stageId,fxMap)}if(!parsed)return;if(parsed.amount>0)u.现金余额=parsed.amount;st.处理记录['opening.cash']={结果:'已应用',说明:'开局初始资金基准 '+parsed.amount+'（'+parsed.source+'）'};S.经济系统=st;ThomasEconomy.derive(S);console.info('[神豪V1.8.10] 开局资金兜底入账:',parsed.amount,parsed.source)}catch(e){console.warn('[神豪V1.8.10] 开局资金兜底跳过:',e&&e.message||e)}}
  function financialPatch(body){var clean=String(body||'').replace(/<(?:think_nya|think|thinking|Analysis)\b[^>]*>[\s\S]*?<\/(?:think_nya|think|thinking|Analysis)>/gi,'');for(var block of clean.matchAll(/<UpdateVariable\b[^>]*>([\s\S]*?)<\/UpdateVariable>/gi)){for(var part of block[1].matchAll(/<JSONPatch\b[^>]*>([\s\S]*?)<\/JSONPatch>/gi)){try{var list=JSON.parse(part[1].trim().replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,''));if(Array.isArray(list) && list.some(function(op){return op && typeof op.path==='string' && /^\/user\/(?:现金余额|现金|名下资产)(?:\/|$)/.test(op.path)}))return true}catch(e){}}}return false}
  function bind(){if(disposed)return;var M=window.Mvu||top.Mvu,on=api('eventOn'),read=api('getChatMessages'),last=api('getLastMessageId');
    if(!M?.events?.COMMAND_PARSED||!M.events.VARIABLE_UPDATE_ENDED||!on||!read||!last){if(tries++<120)timer=top.setTimeout(bind,250);else console.error('[神豪V1.5.0] MVU接口未就绪，钱物候选暂停');return}
    function listen(type,fn){var h=on(type,fn);stops.push(typeof h==='function'?h:function(){h?.stop?.()})}
    listen(M.events.COMMAND_PARSED,function(variables,commands,body){try{var floor=last(),row=read(floor,{include_swipes:true})[0];if(row?.role==='assistant' && Number.isInteger(row.swipe_id) && scope())contexts.set(variables,{floor:floor,swipe:row.swipe_id,scope:scope(),body:narrative(body),moneyPatched:financialPatch(body),cashPatched:cashPatched(body)})}catch(e){}});
    listen(M.events.VARIABLE_UPDATE_ENDED,function(variables,before){if(!variables?.stat_data||!before?.stat_data)return;var ctx=contexts.get(variables);contexts.delete(variables);
      try{var row=ctx && read(ctx.floor,{include_swipes:true})[0];if(!ctx||scope()!==ctx.scope||last()!==ctx.floor||row?.swipe_id!==ctx.swipe){variables.stat_data.经济系统=ThomasEconomy.clone(before.stat_data.经济系统||ThomasEconomy.blank());variables.stat_data.神豪规则=ThomasEconomy.clone(before.stat_data.神豪规则||ThomasEconomy.defaults());return}
        ThomasEconomy.reconcile(variables.stat_data,before.stat_data,ctx.body,ctx);
        applyOpeningCashFallback(variables.stat_data,before.stat_data,ctx);
      }catch(error){variables.stat_data.经济系统=ThomasEconomy.clone(before.stat_data.经济系统||ThomasEconomy.blank());variables.stat_data.神豪规则=ThomasEconomy.clone(before.stat_data.神豪规则||ThomasEconomy.defaults());console.error('[神豪V1.5.0] 钱物候选暂停：'+error.message)}
    });top.__thomasEconomyReady={version:'1.5.0',owner:window};
  }
  window.addEventListener('pagehide',function(){disposed=true;if(timer!==null)top.clearTimeout(timer);stops.forEach(function(stop){try{stop()}catch(e){}});if(top.__thomasEconomyReady?.owner===window)delete top.__thomasEconomyReady});bind();
})();
