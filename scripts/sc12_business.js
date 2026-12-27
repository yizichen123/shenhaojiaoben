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

(() => {
  const BIZ_VERSION = 'V1.0';
  const MAX_PERIODS = 6;        // 单次最多补算期数（旋钮）
  const MAX_DETAILS = 6;        // 经营快报明细条数上限

  const isPlainObject = value => value && typeof value === 'object' && !Array.isArray(value);
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const asNumber = (value, fallback) => { const n = Number(value); return Number.isFinite(n) ? n : (fallback || 0); };
  const asStr = value => (value === undefined || value === null) ? '' : String(value).trim();

  // 速率旋钮（真机手感校准只改这一区）
  const RATES = {
    公司股权: { 良好: [0.02, 0.03], 平稳: [0.015, 0.01], 承压: [0.005, -0.01] },
    房产地产: { 平稳: [0.004, 0.002] },
    金融资产: { 平稳: [0.0035, 0] },
    载具交通: { 平稳: [-0.006, -0.005] },
    电子潮品: { 平稳: [0, -0.015] },
    奢侈收藏: { 平稳: [0, 0.002] }
  };

  const COND_KEYS = ['良好', '平稳', '承压'];

  // V1.8.11 班底旋钮（真机手感校准只改这一区）：能力 → 月现金乘数；忠诚 → 月估值变化率乘数
  const CASH_MUL = { '普通': 1, '得力': 1.2, '顶尖': 1.4 };
  const VALUE_MUL = { '离心': 0.9, '稳定': 1, '死忠': 1.1 };

  // 班底查表：没有负责人、名字查不到、值不是对象，一律按"没任命"处理（乘数 1），不报错
  function managerMuls(user, biz) {
    const none = { cash: 1, value: 1 };
    const roster = isPlainObject(user && user.班底) ? user.班底 : null;
    if (!roster) return none;
    const name = asStr(biz && biz.负责人);
    if (!name) return none;
    const member = roster[name];
    if (!isPlainObject(member)) return none;
    const pick = (table, key) => Object.prototype.hasOwnProperty.call(table, key) ? table[key] : 1;
    return { cash: pick(CASH_MUL, asStr(member.能力)), value: pick(VALUE_MUL, asStr(member.忠诚)) };
  }

  /* ---- 日期解析：只认 YYYY年MM月 形态（与 /日期 的 YYYY年MM月DD日 对齐），不依赖正则 ---- */
  function parseYearMonth(text) {
    const raw = asStr(text);
    if (!raw) return null;
    let s = raw.replace(/^[（(]|[）)]$/g, '').trim();
    let es = 0, hp = false;
    const bp = s.match(/^(?:(?:大荒|史前|新石器|上古|远古|古朝|大晟|盛唐|斗罗历?)\s*)?(?:公元前|前|B\.?\s*C\.?\s*E?\.?)\s*/i);
    if (bp) { es = -1; hp = true; s = s.slice(bp[0].length).trim(); }
    else {
      const ap = s.match(/^(?:(?:公元|大荒历?|新石器|贞观|开元|天宝|大晟|盛唐|斗罗历?)\s*)(?:第\s*)?/);
      if (ap) { es = 1; hp = true; s = s.slice(ap[0].length).trim(); }
    }
    let m = s.match(/^(-?\d{1,6}|元)\s*年\s*(\d{1,2})\s*月(?:\s*(B\.?\s*C\.?\s*E?\.?))?/i);
    if (!m) m = s.match(/^(-?\d{1,6})\s*[-/.]\s*(\d{1,2})(?:\s*[-/.]\s*\d{1,2})?(?:\s*(B\.?\s*C\.?\s*E?\.?))?/i);
    if (!m) return null;
    const yRaw = m[1] === '元' ? 1 : parseInt(m[1], 10);
    if (!Number.isFinite(yRaw)) return null;
    const y = (es === -1 || m[3]) ? (yRaw <= 0 ? NaN : 1 - yRaw) : yRaw;
    const mo = Number(m[2]);
    if (!Number.isFinite(y) || !Number.isFinite(mo)) return null;
    if ((!hp && !m[3] && y === 0) || y < -200000 || y > 200000 || mo < 1 || mo > 12) return null;
    const label = y <= 0 ? ('公元前' + (1 - y) + '年' + mo + '月') : (y + '年' + mo + '月');
    return { y: y, m: mo, idx: y * 12 + (mo - 1), label: label };
  }

  function syncLevel(user) {
    const cash = Math.max(0, asNumber(user.现金余额, 0));
    let level = '萌新神豪';
    let multi = 10;
    if (cash >= 100000000000) { level = '顶级神豪'; multi = 2; }
    else if (cash >= 10000000000) { level = '高级神豪'; multi = 3; }
    else if (cash >= 1000000000) { level = '中级神豪'; multi = 5; }
    else if (cash >= 100000000) { level = '初级神豪'; multi = 8; }
    user.神豪等级 = level;
    user.返现倍数 = multi;
  }

  function ensureBiz(asset, type) {
    if (!isPlainObject(asset.经营)) asset.经营 = {};
    const biz = asset.经营;
    const cond = COND_KEYS.indexOf(asStr(biz.运营状况)) >= 0 ? asStr(biz.运营状况) : '平稳';
    biz.运营状况 = cond;
    biz.员工 = Math.max(0, Math.round(asNumber(biz.员工, 0)));
    if (biz.行业地位 === undefined || biz.行业地位 === null) biz.行业地位 = '';
    biz.上期现金 = Math.round(asNumber(biz.上期现金, 0));
    biz.上期估值变化 = Math.round(asNumber(biz.上期估值变化, 0));
    if (biz.上次结算 === undefined || biz.上次结算 === null) biz.上次结算 = '';
    return biz;
  }

  function maintainBusiness(stat) {
    if (!isPlainObject(stat)) return null;
    const original=stat;stat=ThomasEconomy.clone(stat);
    const now = parseYearMonth(stat.日期);
    if (!now) return null;
    const user = isPlainObject(stat.user) ? stat.user : null;
    if (!user) return null;
    const assets = isPlainObject(user.名下资产) ? user.名下资产 : null;
    if (!assets) return null;

    const details = [];
    let totalCash = 0;
    let totalDelta = 0;
    let periods = 0;
    let seeded = 0;

    Object.keys(assets).forEach(key => {
      const asset = assets[key];
      if (!isPlainObject(asset)) return;
      const rawType = asStr(asset.类型);
      const ALIAS_RATES = {
        '奢品网购':'奢侈收藏', '公司 & 股权':'公司股权', '房产 & 地产':'房产地产', '座驾 & 交通':'载具交通', '金融 & 现金流':'金融资产', '电子 & 潮品':'电子潮品', '奢侈品 & 收藏':'奢侈收藏',
        '商号作坊份子':'公司股权', '商号 & 作坊份子':'公司股权', '门阀商号':'公司股权', '门阀商号 & 股权':'公司股权', '商号丹坊股':'公司股权', '商号 & 丹坊份子':'公司股权', '巨企控股':'公司股权', '巨企 & 控股股权':'公司股权', '表里商企':'公司股权', '表里商企 & 股权':'公司股权', '聚落战团股':'公司股权', '聚落 & 战团产业':'公司股权', '商行工坊股':'公司股权', '商行 & 工坊股份':'公司股权', '实业控股':'公司股权', '实业控股 & 股份':'公司股权', '商会工厂股':'公司股权', '商会 & 工厂股份':'公司股权', '星企航道股':'公司股权', '星企 & 航道股权':'公司股权', '团队驻地股':'公司股权', '团队 & 驻地股':'公司股权', '社团产投':'公司股权', '社团产投 & 股权':'公司股权', '宗门商号股':'公司股权', '宗门商号 & 矿行股':'公司股权',
        '宅院田庄':'房产地产', '宅院 & 田庄':'房产地产', '府邸地产':'房产地产', '府邸 & 地产':'房产地产', '洞府灵脉':'房产地产', '洞府 & 灵脉':'房产地产', '穹顶地产':'房产地产', '穹顶 & 街区地产':'房产地产', '收容避难所':'房产地产', '避难所 & 收容屋':'房产地产', '庇护所领地':'房产地产', '庇护所 & 领地':'房产地产', '领地庄园':'房产地产', '领地 & 贵族庄园':'房产地产', '港岛物业':'房产地产', '港岛物业 & 楼宇':'房产地产', '庄园街区':'房产地产', '伦敦庄园 & 街区':'房产地产', '生态星空间站':'房产地产', '生态星 & 空间站':'房产地产', '个人安全屋':'房产地产', '个人空间 & 驻地':'房产地产', '校舍物业':'房产地产', '校舍 & 学园物业':'房产地产',
        '车马画舫楼船':'载具交通', '车马 & 画舫楼船':'载具交通', '座驾专机':'载具交通', '座驾 & 专机':'载具交通', '灵舟灵兽':'载具交通', '灵舟 & 灵兽坐骑':'载具交通', '浮空车载具':'载具交通', '浮空车 & 改装载具':'载具交通', '异常载具':'载具交通', '异常载具 & 专车':'载具交通', '改装战车':'载具交通', '改装战车 & 运输艇':'载具交通', '飞艇魔兽车驾':'载具交通', '飞艇 & 魔兽车驾':'载具交通', '港风豪车':'载具交通', '港风豪车 & 游艇':'载具交通', '蒸汽飞艇机车':'载具交通', '蒸汽飞艇 & 专列':'载具交通', '私人星舰机甲':'载具交通', '私人星舰 & 机甲':'载具交通', '位面载具机甲':'载具交通', '位面载具 & 机甲':'载具交通', '校园代步':'载具交通', '校园代步 & 专车':'载具交通',
        '票号银契':'金融资产', '票号银契 & 典当单':'金融资产', '私行金融':'金融资产', '私行 & 门阀基金':'金融资产', '灵契存单':'金融资产', '灵契 & 仙阁存单':'金融资产', '黑账加密债':'金融资产', '黑账基金 & 加密债':'金融资产', '表里契券':'金融资产', '表里契券 & 信托':'金融资产', '能源期货':'金融资产', '能源券 & 物资期货':'金融资产', '金行存券':'金融资产', '金行存券 & 商贷契':'金融资产', '老股认权':'金融资产', '老股认权 & 资金池':'金融资产', '交易所债券':'金融资产', '交易所债券 & 船险':'金融资产', '星联债券':'金融资产', '星联债券 & 矿权期货':'金融资产', '空间债契':'金融资产', '空间债契 & 信用池':'金融资产', '学园基金':'金融资产', '学园基金 & 信托':'金融资产',
        '精工丝瓷':'电子潮品', '精工器玩 & 丝瓷':'电子潮品', '精工科技':'电子潮品', '精密终端 & 雅器':'电子潮品', '消耗法器':'电子潮品', '消耗法器 & 灵器':'电子潮品', '神经义体':'电子潮品', '神经义体 & 潮装':'电子潮品', '驱邪器物':'电子潮品', '驱邪器物 & 精密件':'电子潮品', '战术装备':'电子潮品', '战术装备 & 遗物件':'电子潮品', '炼金魔导具':'电子潮品', '炼金造物 & 魔导具':'电子潮品', '复古影音':'电子潮品', '复古影音 & 通讯':'电子潮品', '精密炼金机械':'电子潮品', '精密机械 & 炼金件':'电子潮品', '光脑轻装':'电子潮品', '光脑终端 & 轻装':'电子潮品', '战术科技件':'电子潮品', '战术道具 & 科技件':'电子潮品', '数码装备':'电子潮品', '数码装备 & 实验件':'电子潮品',
        '古玩书画':'奢侈收藏', '古玩书画 & 珠翠':'奢侈收藏', '门阀典藏':'奢侈收藏', '传世珍玩 & 收藏':'奢侈收藏', '仙珍奇物':'奢侈收藏', '仙珍 & 奇物收藏':'奢侈收藏', '典藏芯片':'奢侈收藏', '绝版芯片 & 典藏':'奢侈收藏', '诡异典藏':'奢侈收藏', '禁忌典藏 & 骨董':'奢侈收藏', '旧纪元遗珍':'奢侈收藏', '魔导古董':'奢侈收藏', '魔导古董 & 宝石':'奢侈收藏', '复古典藏':'奢侈收藏', '名表古董 & 典藏':'奢侈收藏', '古典秘藏':'奢侈收藏', '古典珍玩 & 秘藏':'奢侈收藏', '银河典藏':'奢侈收藏', '银河典藏 & 奇晶':'奢侈收藏', '稀有遗物':'奢侈收藏', '稀有收藏 & 遗物':'奢侈收藏', '精致典藏':'奢侈收藏', '限定典藏 & 精品':'奢侈收藏'
      };
      const type = Object.prototype.hasOwnProperty.call(RATES, rawType) ? rawType : (ALIAS_RATES[rawType] || '');
      if (!type || !Object.prototype.hasOwnProperty.call(RATES, type)) return;
      const value = Math.max(0, Math.round(asNumber(asset.估值, 0)));
      const biz = ensureBiz(asset, type);
      const last = parseYearMonth(biz.上次结算);
      if (!last) {
        // 首次见到：只登记当前月份，不结算（开局与老存档不会白拿一期）
        biz.上次结算 = now.label;
        seeded += 1;
        return;
      }
      if (value <= 0) { biz.上次结算 = now.label; return; }
      let n = now.idx - last.idx;
      if (n <= 0) return;
      if (n > MAX_PERIODS) n = MAX_PERIODS;
      periods = Math.max(periods, n);
      const cond = type === '公司股权' ? biz.运营状况 : '平稳';
      const table = RATES[type];
      const rate = Array.isArray(table[cond]) ? table[cond] : table['平稳'];
      const cashRate = asNumber(rate[0], 0) * ThomasEconomy.rules(stat).经营现金倍率;
      const valueRate = asNumber(rate[1], 0) * ThomasEconomy.rules(stat).经营估值倍率;
      const muls = type === '公司股权' ? managerMuls(user, biz) : { cash: 1, value: 1 };
      const valueMul = valueRate < 0 ? 2 - muls.value : muls.value;
      let current = value;
      let cash = 0;
      for (let i = 0; i < n; i++) {
        cash += Math.round(current * cashRate * muls.cash);
        current = Math.max(0, Math.round(current * (1 + valueRate * valueMul)));
      }
      const delta = current - value;
      if(!Number.isFinite(current)||current>1e13){const error=Error('经营结算超出单项资产估值上限，本次未结算');error.code='BUSINESS_LIMIT';throw error;}
      asset.估值 = current;
      biz.上期现金 = cash;
      biz.上期估值变化 = delta;
      biz.上次结算 = now.label;
      totalCash += cash;
      totalDelta += delta;
      details.push({ 资产名: key, 现金: cash, 估值变化: delta });
    });

    if (!details.length) {
      if (seeded > 0) user.经营快报 = { 待播报: '无', 期间: now.label, 补算期数: 0, 现金合计: 0, 估值净变化: 0, 明细: [] };
      if(seeded>0)Object.assign(original,stat);
      return seeded > 0 ? { seeded: seeded } : null;
    }

    user.现金余额 = Math.max(0, Math.round(asNumber(user.现金余额, 0) + totalCash));
    if(!Number.isFinite(user.现金余额)||user.现金余额>1e14){const error=Error('经营结算超出现金存档上限，本次未结算');error.code='BUSINESS_LIMIT';throw error;}
    syncLevel(user);
    ThomasEconomy.derive(stat);
    ThomasEconomy.syncCompanies(stat);
    details.sort((a, b) => Math.abs(b.现金) + Math.abs(b.估值变化) - Math.abs(a.现金) - Math.abs(a.估值变化));
    user.经营快报 = {
      待播报: '有',
      期间: now.label,
      补算期数: periods,
      现金合计: totalCash,
      估值净变化: totalDelta,
      明细: details.slice(0, MAX_DETAILS)
    };
    Object.assign(original,stat);
    return { periods: periods, cash: totalCash, delta: totalDelta, count: details.length, seeded: seeded };
  }

  /* ---- 就绪探测：宿主窗口上溯 + 全局接口（对齐 shenhao-cycle-scheduler-v1 已验证范式） ---- */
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

  function getMvu() {
    let value = null;
    try { if (typeof Mvu !== 'undefined' && Mvu) { value = Mvu; mvuSource = 'bare'; } } catch (_) {}
    try { if (!value && window.Mvu) { value = window.Mvu; mvuSource = 'window'; } } catch (_) {}
    try { if (!value && HOST_WINDOW.Mvu) { value = HOST_WINDOW.Mvu; mvuSource = 'host'; } } catch (_) {}
    if (!value) mvuSource = 'none';
    return value;
  }
  function getEventOn() {
    try { if (typeof eventOn === 'function') return eventOn; } catch (_) {}
    try { if (typeof window.eventOn === 'function') return window.eventOn; } catch (_) {}
    try { if (typeof HOST_WINDOW.eventOn === 'function') return HOST_WINDOW.eventOn; } catch (_) {}
    return null;
  }
  function getTavernEvents() {
    try { if (typeof tavern_events !== 'undefined' && tavern_events) return tavern_events; } catch (_) {}
    try { return HOST_WINDOW.tavern_events || {}; } catch (_) { return {}; }
  }
  function getVariablesReader() {
    try { if (typeof getVariables === 'function') return getVariables; } catch (_) {}
    try { if (typeof HOST_WINDOW.getVariables === 'function') return HOST_WINDOW.getVariables.bind(HOST_WINDOW); } catch (_) {}
    return null;
  }
  function getVariablesReplacer() {
    try { if (typeof replaceVariables === 'function') return replaceVariables; } catch (_) {}
    try { if (typeof HOST_WINDOW.replaceVariables === 'function') return HOST_WINDOW.replaceVariables.bind(HOST_WINDOW); } catch (_) {}
    return null;
  }

  function pickStat(variables) {
    if (!variables) return null;
    if (isPlainObject(variables.stat_data)) return variables.stat_data;
    if (isPlainObject(variables.variables && variables.variables.stat_data)) return variables.variables.stat_data;
    if (isPlainObject(variables.data && variables.data.stat_data)) return variables.data.stat_data;
    if (isPlainObject(variables) && (isPlainObject(variables.user) || '日期' in variables)) return variables;
    return null;
  }

  function pickStatContainer(source) {
    if (!isPlainObject(source)) return null;
    if (isPlainObject(source.stat_data)) return { holder: source, key: 'stat_data' };
    if (isPlainObject(source.variables && source.variables.stat_data)) return { holder: source.variables, key: 'stat_data' };
    if (isPlainObject(source.data && source.data.stat_data)) return { holder: source.data, key: 'stat_data' };
    return null;
  }

  async function persistStat(stat, reason) {
    if (!isPlainObject(stat)) return false;
    const mvu = getMvu();
    let ok = false;
    try {
      if (mvu && typeof mvu.getMvuData === 'function' && typeof mvu.replaceMvuData === 'function') {
        const mvuData = JSON.parse(JSON.stringify(mvu.getMvuData({ type: 'message', message_id: 'latest' }) || {}));
        const container = pickStatContainer(mvuData);
        if (container) {
          container.holder[container.key] = JSON.parse(JSON.stringify(stat));
          await mvu.replaceMvuData(mvuData, { type: 'message', message_id: 'latest' });
          ok = true;
        }
      }
    } catch (e) {
      console.warn('[都市神壕 经营调度] Mvu persist failed:', e);
    }
    if (!ok) {
      const reader = getVariablesReader();
      const replacer = getVariablesReplacer();
      try {
        if (reader && replacer) {
          const payload = reader({ type: 'message', message_id: 'latest' }) || {};
          const container = pickStatContainer(payload);
          if (container) {
            container.holder[container.key] = JSON.parse(JSON.stringify(stat));
            await replacer(payload, { type: 'message', message_id: 'latest' });
            ok = true;
          }
        }
      } catch (e) {
        console.warn('[都市神壕 经营调度] replaceVariables persist failed:', e);
      }
    }
    if (!ok) console.warn('[都市神壕 经营调度] persist failed (' + reason + ')');
    return ok;
  }

  let warnedBusinessLimit='';
  function maintainSafe(stat) {
    try {
      const log = maintainBusiness(stat);
      if (!log) return '';
      const parts = [];
      if (log.periods) parts.push('补算=' + log.periods + '期');
      if (log.cash !== undefined) parts.push('现金=' + log.cash);
      if (log.delta !== undefined) parts.push('估值净变化=' + log.delta);
      if (log.count) parts.push('明细=' + log.count + '条');
      if (log.seeded) parts.push('补骨架=' + log.seeded + '项');
      return parts.join(' ');
    } catch (error) {
      console.warn('[都市神壕 经营调度] maintain failed:', error && error.message || error);
      if(error.code==='BUSINESS_LIMIT'){
        const notice=String(stat.日期)+'|'+error.message;
        if(warnedBusinessLimit!==notice){warnedBusinessLimit=notice;HOST_WINDOW.toastr?.warning?.(error.message+'；原钱物与未结算月份已保留。','经营结算暂停');}
      }
      return '';
    }
  }

  async function reconcileLatest(reason) {
    let stat = null;
    const mvu = getMvu();
    try {
      if (mvu && typeof mvu.getMvuData === 'function') stat = pickStat(mvu.getMvuData({ type: 'message', message_id: 'latest' }));
    } catch (_) {}
    if (!stat) {
      const reader = getVariablesReader();
      if (reader) {
        try { stat = pickStat(reader({ type: 'message', message_id: 'latest' })); } catch (_) {}
      }
    }
    if (isPlainObject(stat)) {
      const log = maintainSafe(stat);
      if (log) {
        console.info('[都市神壕 经营调度] ' + reason + ' applied:', log);
        await persistStat(stat, reason);
      }
    }
  }

  async function onVariables(variables) {
    try {
      const stat = pickStat(variables);
      const log = maintainSafe(stat);
      if (log) {
        console.info('[都市神壕 经营调度]', log);
        await persistStat(stat, 'VARIABLE_UPDATE_ENDED');
      }
    } catch (error) {
      console.warn('[都市神壕 经营调度] handler failed:', error && error.message || error);
    }
  }

  async function onGenerationEnded() {
    await reconcileLatest('GENERATION_ENDED');
  }

  const RETRY_LIMIT = 120;
  const RETRY_GAP = 250;
  let bindDone = false;
  const bindStops = [];

  function tryBind() {
    const mvu = getMvu();
    const on = getEventOn();
    if (!mvu || !mvu.events || typeof on !== 'function') return false;
    const stops = [];
    const add = (type, handler) => {
      if (!type) return false;
      try {
        const listener = on(type, handler);
        if (listener && typeof listener.stop === 'function') stops.push(() => { try { listener.stop(); } catch (_) {} });
        return true;
      } catch (error) {
        console.warn('[都市神壕 经营调度] bind failed:', type, error && error.message || error);
        return false;
      }
    };
    const okInit = add(mvu.events.VARIABLE_INITIALIZED, () => reconcileLatest('VARIABLE_INITIALIZED'));
    const okEnded = add(mvu.events.VARIABLE_UPDATE_ENDED, onVariables);
    const tav = getTavernEvents();
    const okGen = add(tav && tav.GENERATION_ENDED, onGenerationEnded);
    if (!okEnded && !okGen) {
      stops.splice(0).forEach(fn => fn());
      return false;
    }
    stops.forEach(fn => bindStops.push(fn));
    bindDone = true;
    const parts = [];
    if (okInit) parts.push('init');
    if (okEnded) parts.push('update_ended');
    if (okGen) parts.push('generation_ended');
    console.info('[都市神壕 经营调度] ready ' + BIZ_VERSION + ' | bind=' + parts.join('+') + ' | mvu=' + mvuSource);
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
      console.error('[都市神壕 经营调度] 变量事件挂载失败：本会话只在刷新页面时对账，游玩期间不结算。mvu=' + mvuSource);
      return;
    }
    HOST_WINDOW.setTimeout(() => awaitMvu(attempt + 1), RETRY_GAP);
  }

  async function waitOptionalGlobal(name, timeout) {
    if (name === 'Mvu' && getMvu()) return getMvu();
    if (window[name]) return window[name];
    try {
      if (typeof waitGlobalInitialized === 'function') {
        await Promise.race([
          waitGlobalInitialized(name),
          new Promise(resolve => setTimeout(resolve, timeout || 1500)),
        ]);
      }
    } catch (error) {
      console.warn('[都市神壕 经营调度] wait global failed:', name, error && error.message || error);
    }
    return name === 'Mvu' ? (getMvu() || null) : (window[name] || null);
  }

  async function boot() {
    await waitOptionalGlobal('Mvu');
    await reconcileLatest('boot');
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
