var ThomasDelegation=(function(){
  'use strict';
  var GRADES=[{name:'普通完成',factor:1},{name:'优质完成',factor:1.2},{name:'完美完成',factor:1.5},{name:'史诗完成',factor:2}],ACTIVE=['待回应','待商议','进行中','待验收'];
  var own=function(o,k){return Object.prototype.hasOwnProperty.call(o||{},k)},obj=function(v){return v&&typeof v==='object'&&!Array.isArray(v)?v:{}},clone=function(v){return JSON.parse(JSON.stringify(v))};
  function safeKey(v){return typeof v==='string'&&v.length>0&&v.length<=150&&!['__proto__','constructor','prototype'].includes(v)}
  function text(v,max,required){v=String(v==null?'':v).trim();if(v.length>(max||1000)||/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(v))throw Error('文字过长或包含无效字符');if(required&&!v)throw Error('请填写完整任务要求');return v;}
  function amount(v){var n=Number(v);if(!Number.isSafeInteger(n)||n<0||n>1000000000000)throw Error('报酬请填写0至一万亿元以内的整数元');return n;}
  function signature(v){return JSON.stringify(v);}
  function blank(){return {版本:'1.0',序号:0,任务:{},事件候选:{},处理记录:{},收款记录:{}};}
  function state(S){var raw=S&&S.委派任务系统;if(raw===undefined)return blank();if(!raw||typeof raw!=='object'||Array.isArray(raw)||raw.版本!=='1.0')throw Error('委派任务存档格式需核对，未改动钱物');var s=clone(raw);s.任务=obj(s.任务);s.事件候选=obj(s.事件候选);s.处理记录=obj(s.处理记录);s.收款记录=obj(s.收款记录);return s;}
  function characters(S){var out=[];['女性角色档案','男性角色档案'].forEach(function(root){Object.keys(obj(S[root])).forEach(function(name){if(safeKey(name)&&Object.keys(obj(S[root][name])).length)out.push({key:root+'/'+name,name:name,root:root});});});return out;}
  function character(S,key){var c=characters(S).find(function(c){return c.key===key});if(!c)throw Error('请选择已有长期档案的人物');return c;}
  function transferable(a){a=obj(a);var t=String(a.类型||'');var okTypes=['电子潮品','奢侈收藏','特殊资产','其他资产','精工丝瓷','精工器玩 & 丝瓷','古玩书画','古玩书画 & 珠翠','前朝秘宝','其他田产货栈','精工科技','精密终端 & 雅器','门阀典藏','传世珍玩 & 收藏','消耗法器','消耗法器 & 灵器','仙珍奇物','仙珍 & 奇物收藏','本命奇宝','神经义体','神经义体 & 潮装','典藏芯片','绝版芯片 & 典藏','驱邪器物','驱邪器物 & 精密件','诡异典藏','禁忌典藏 & 骨董','战术装备','战术装备 & 遗物件','旧纪元遗珍','炼金魔导具','炼金造物 & 魔导具','魔导古董','魔导古董 & 宝石','复古影音','复古影音 & 通讯','复古典藏','名表古董 & 典藏','精密炼金机械','精密机械 & 炼金件','古典秘藏','古典珍玩 & 秘藏','光脑轻装','光脑终端 & 轻装','银河典藏','银河典藏 & 奇晶','战术科技件','战术道具 & 科技件','稀有遗物','稀有收藏 & 遗物','数码装备','数码装备 & 实验件','精致典藏','限定典藏 & 精品'];return okTypes.includes(t)&&!/(?:在途|未交付|待交付|资格|租赁|部分权属|不可转让|已赠与|已赠送)/.test(String(a.描述||''));}
  function assets(S,task){var out=clone(obj(S.user&&S.user.名下资产));if(task)Object.keys(obj(task.托管物品)).forEach(function(k){if(!own(out,k))out[k]=clone(task.托管物品[k]);});return Object.keys(out).filter(function(k){return safeKey(k)&&transferable(out[k])}).map(function(k){return {key:k,value:out[k]}});}
  function clock(date,time){ var raw=String(date||'').trim().replace(/^[（(]|[）)]$/g,'').trim();if(!raw)return null;var eraSign=0,hasEraPrefix=false;var s=raw;var bcPre=s.match(/^(?:(?:大荒|史前|新石器|上古|远古|神话|古朝|大晟|盛唐|斗罗历?)\s*)?(?:公元前|前|B\.?\s*C\.?\s*E?\.?)\s*/i);if(bcPre){eraSign=-1;hasEraPrefix=true;s=s.slice(bcPre[0].length).trim();} else{ var adPre=s.match(/^(?:(?:公元|大荒历?|新石器|贞观|开元|天宝|大晟|盛唐|斗罗历?)\s*)(?:第\s*)?/);if(adPre){eraSign=1;hasEraPrefix=true;s=s.slice(adPre[0].length).trim();} } var bcSuf=false;var dm=s.match(/^(-?\d{1,6}|元)\s*年\s*(\d{1,2})\s*月\s*(\d{1,2})\s*[日号]?(?:\s*(?:B\.?\s*C\.?\s*E?\.?))?(?:\s.*)?$/i);if(!dm)dm=s.match(/^(-?\d{1,6})\s*[-/.]\s*(\d{1,2})\s*[-/.]\s*(\d{1,2})(?:\s*(B\.?\s*C\.?\s*E?\.?))?(?:\s.*)?$/i);if(!dm)return null;if(dm[4])bcSuf=true;var yRaw=dm[1]==='元'?1:parseInt(dm[1],10);if(!Number.isFinite(yRaw))return null;var y;if(eraSign===-1||bcSuf){if(yRaw<=0)return null;y=1-yRaw;} else{y=yRaw;} if(!hasEraPrefix&&!bcSuf&&y===0)return null;var m=+dm[2],day=+dm[3];if(y<-200000||y>200000||m<1||m>12||day<1||day>31)return null;var tm=String(time||'').trim().match(/^(\d{1,2})(?:[:：时])(\d{1,2})分?(?::\d{2})?$/);if(!tm)return null;var h=+tm[1],min=+tm[2];if(h>23||min>59)return null;var check=new Date(0);check.setUTCFullYear(y,m-1,day);check.setUTCHours(h,min,0,0);var utc=check.getTime();return Number.isFinite(utc)&&check.getUTCFullYear()===y&&check.getUTCMonth()===m-1&&check.getUTCDate()===day?utc/60000:null;}
  function label(S){return [S.日期,S.时间].filter(Boolean).join(' ');}
  function draft(S,input,old){var c=character(S,input.对象),cash=amount(input.基础现金),tiers={},union=[];
    GRADES.forEach(function(g){var list=(obj(input.物品档位)[g.name]||[]);if(!Array.isArray(list)||list.length>20)throw Error('物品奖励格式无效');tiers[g.name]=Array.from(new Set(list));tiers[g.name].forEach(function(k){if(!safeKey(k))throw Error('物品名称无效');if(!union.includes(k))union.push(k)});});
    var pool=assets(S,old),snap={};union.forEach(function(k){var found=pool.find(function(a){return a.key===k});if(!found)throw Error('物品已转移、尚未到手或不支持转交：'+k);snap[k]=clone(found.value)});
    if(!cash&&!tiers['普通完成'].length)throw Error('普通完成档至少需要现金或一件物品作为基础报酬');
    var dueDate=text(input.截止日期,20,true),dueTime=text(input.截止时间||'23:59',5,true),now=clock(S.日期,S.时间),due=clock(dueDate,dueTime);if(now===null||due===null||due<=now)throw Error('请确认剧情年月日和时间，期限须晚于当前剧情时间');
    return {对象:c.key,姓名:c.name,标题:text(input.标题,80,true),要求:text(input.要求,1200,true),验收条件:text(input.验收条件,800,true),截止日期:dueDate,截止时间:dueTime,基础现金:cash,物品档位:tiers,托管现金:cash*2,托管物品:snap};
  }
  function returnAssets(S,items){var held=S.user.名下资产||(S.user.名下资产={});Object.keys(items).forEach(function(k){if(own(held,k))throw Error('退回物品遇到同名资产，请先核对：'+k)});Object.keys(items).forEach(function(k){held[k]=clone(items[k])});}
  function publish(S,input,requestId,editId,expectedRevision){if(!safeKey(requestId))throw Error('发布标识无效');var st=state(S),prior=Object.values(st.任务).find(function(t){return t.发布请求===requestId});if(prior)return prior.编号;
    var old=editId&&st.任务[editId];if(editId&&(!old||!['待回应','待商议'].includes(old.状态)||old.修订!==expectedRevision))throw Error('任务状态已变化，请重新打开');var d=draft(S,input,old);
    if(Object.values(st.任务).some(function(t){return t.编号!==editId&&t.对象===d.对象&&ACTIVE.includes(t.状态)}))throw Error('这个人已有一项未结束的委派任务');
    var cash=Number(S.user&&S.user.现金余额);if(!Number.isFinite(cash)||cash+(old?old.托管现金:0)<d.托管现金)throw Error('可用现金不足以预留最高两倍报酬');
    if(old)returnAssets(S,old.托管物品);
    S.user.现金余额=cash+(old?old.托管现金:0)-d.托管现金;if(S.user.现金!==undefined)S.user.现金=S.user.现金余额;
    Object.keys(d.托管物品).forEach(function(k){delete S.user.名下资产[k]});
    var id=editId||'delegate.'+(++st.序号),t=Object.assign(d,{编号:id,发布请求:requestId,修订:old?old.修订+1:1,状态:'待回应',发布时间:label(S),进度:old?'条件已修订，等待重新回应':'任务已发出，等待对方回应',条件建议:'',证据:[],评价:'',评语:'',结算:null});st.任务[id]=t;S.委派任务系统=st;return id;
  }
  function active(S,id,revision){var st=state(S),t=st.任务[id];if(!t||!ACTIVE.includes(t.状态)||t.修订!==revision)throw Error('任务已变化或结束，请重新打开');return {st:st,t:t};}
  function finish(S,id,revision,kind,grade,note){var found=active(S,id,revision),st=found.st,t=found.t,paid=0,back=0,selected=[],rate=0,cb=0;
    if(kind==='评价'){if(t.状态!=='待验收')throw Error('请先推进剧情取得完成记录，再评价');var g=GRADES.find(function(x){return x.name===grade});if(!g)throw Error('请选择四档评价之一');paid=Math.round(t.基础现金*g.factor);selected=t.物品档位[g.name]||[];rate=Number(S.user.返现倍数);if(!Number.isFinite(rate)||rate<1||rate>1000)throw Error('原卡返现倍数需核对');cb=paid*rate;}
    else if(!['取消','失败','拒绝','过期'].includes(kind))throw Error('结束方式无效');
    if(paid>t.托管现金)throw Error('托管金额不足，未结算');
    var restore={},delivered={};Object.keys(t.托管物品).forEach(function(k){(selected.includes(k)?delivered:restore)[k]=clone(t.托管物品[k])});
    back=t.托管现金-paid;var balance=Number(S.user.现金余额);if(!Number.isFinite(balance)||balance+back+cb>100000000000000)throw Error('余额超出原卡上限，未结算；请先核对资金');returnAssets(S,restore);
    S.user.现金余额=balance+back+cb;if(S.user.现金!==undefined)S.user.现金=S.user.现金余额;
    var receipt={编号:id+'.r'+t.修订,任务编号:id,姓名:t.姓名,对象:t.对象,时间:label(S),结果:kind==='评价'?'已结算':kind==='拒绝'?'已拒绝':kind==='过期'?'已过期':kind==='失败'?'已失败':'已取消',评价:kind==='评价'?grade:'',评语:text(note,500,false),现金:paid,返现倍数:rate,返现:cb,退回现金:back,物品:delivered,退回物品:Object.keys(restore),交付方式:'现金匿名到账银行卡；实物由系统匿名转移'};
    st.收款记录[receipt.编号]=receipt;t.状态=receipt.结果;t.评价=receipt.评价;t.评语=receipt.评语;t.结算=clone(receipt);t.托管现金=0;t.托管物品={};S.委派任务系统=st;return clone(receipt);
  }
  function resume(S,id,revision){var x=active(S,id,revision);if(x.t.状态!=='待验收')throw Error('当前任务不在待验收状态');x.t.状态='进行中';x.t.进度='宿主要求继续完成原目标';S.委派任务系统=x.st;return true;}
  function reconcile(S,before,body,floor,swipe,completionRecovery){var incoming=obj(S.委派任务系统&&S.委派任务系统.事件候选),st=state(before);S.委派任务系统=st;
    Object.keys(incoming).slice(0,30).forEach(function(key){var e=obj(incoming[key]),t=st.任务[e.任务编号],token=floor+'.'+swipe+'.'+e.任务编号+'.'+e.类型;if(!t||!ACTIVE.includes(t.状态)||e.对象!==t.对象||e.修订!==t.修订||own(st.处理记录,token))return;
      var proof=text(e.依据,500,false),summary=text(e.说明,800,false);if(proof.length<4||!String(body||'').includes(proof)||!summary)return;
      if(e.类型==='接受'&&t.状态==='待回应'){t.状态='进行中';t.进度=summary;}
      else if(e.类型==='条件'&&t.状态==='待回应'){t.状态='待商议';t.条件建议=summary;t.进度='对方提出新条件，等待宿主修订';}
      else if(e.类型==='拒绝'&&['待回应','待商议'].includes(t.状态)){S.委派任务系统=st;finish(S,t.编号,t.修订,'拒绝','',summary);st=S.委派任务系统;t=st.任务[e.任务编号];}
      else if(e.类型==='进度'&&t.状态==='进行中')t.进度=summary;
      else if(e.类型==='完成'&&t.状态==='进行中'){t.状态='待验收';t.进度=summary;}
      else return;
      t.证据=(t.证据||[]).concat([{楼层:floor,候选:swipe,类型:e.类型,说明:summary,依据:proof}]).slice(-12);st.处理记录[token]=true;
    });
    st.事件候选={};var keys=Object.keys(st.处理记录);keys.slice(0,Math.max(0,keys.length-400)).forEach(function(k){delete st.处理记录[k]});S.委派任务系统=st;var now=clock(S.日期,S.时间);if(!completionRecovery&&now!==null)Object.values(st.任务).forEach(function(t){if(['待回应','待商议','进行中'].includes(t.状态)&&clock(t.截止日期,t.截止时间)<now)finish(S,t.编号,t.修订,'过期','','剧情期限已到');});
    return S.委派任务系统;
  }
  function recoverCompletion(S,id,revision,message,floor,swipe){
    var found=active(S,id,revision);if(found.t.状态!=='进行中')throw Error('只有进行中的任务需要同步验收；请重新打开任务');
    if(typeof message!=='string'||message.length>2000000||!Number.isInteger(floor)||floor<0||!Number.isInteger(swipe)||swipe<0)throw Error('当前正文来源无法核对，未同步');
    var candidates={},blocks=Array.from(message.matchAll(/<UpdateVariable\b[^>]*>([\s\S]*?)<\/UpdateVariable>/gi));
    blocks.forEach(function(block){Array.from(block[1].matchAll(/<JSONPatch\b[^>]*>([\s\S]*?)<\/JSONPatch>/gi)).forEach(function(patch){var list;try{list=JSON.parse(patch[1].trim().replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,''));}catch(e){return;}if(!Array.isArray(list)||list.length>200)return;
      list.forEach(function(op){var path=op&&typeof op.path==='string'&&op.path.match(/^\/委派任务系统\/事件候选\/([^/]+)$/);if(!path||!['insert','add','replace'].includes(op.op))return;var key=path[1].replace(/~1/g,'/').replace(/~0/g,'~'),value=obj(op.value);if(safeKey(key)&&value.任务编号===id&&value.类型==='完成')candidates[key]=clone(value);});
    });});
    if(!Object.keys(candidates).length)throw Error('当前这条AI正文没有此任务的完成候选，未改动任务或钱物');
    var body=message.replace(/<UpdateVariable\b[^>]*>[\s\S]*?<\/UpdateVariable>/gi,'').replace(/<(?:think|thinking|Analysis)\b[^>]*>[\s\S]*?<\/(?:think|thinking|Analysis)>/gi,'');
    var next=clone(S);next.委派任务系统=state(S);next.委派任务系统.事件候选=candidates;reconcile(next,S,body,floor,swipe,true);var task=next.委派任务系统.任务[id];
    if(task.状态!=='待验收')throw Error('完成记录未通过核对：请检查对象、修订、正文依据，或本轮记录是否已经处理');
    S.委派任务系统=next.委派任务系统;return {id:id,task:clone(task),floor:floor,swipe:swipe};
  }
  function project(S,recipient){var st;try{st=state(S)}catch(e){return recipient?[]:{状态:'委派存档需核对；暂停委派并保留原始托管记录',任务:[],事件候选:{}};}var all=Object.values(st.任务).filter(function(t){return !recipient||t.姓名===recipient}),list=all.filter(function(t){return ACTIVE.includes(t.状态)}).concat(all.filter(function(t){return !ACTIVE.includes(t.状态)&&t.结算}).slice(-5));
    if(recipient)return list.map(function(t){return {编号:t.编号,标题:t.标题,要求:t.要求,验收条件:t.验收条件,期限:t.截止日期+' '+t.截止时间,状态:t.状态,基础现金:t.基础现金,最高现金:t.基础现金*2,物品档位:t.物品档位,评价:t.评价,评语:t.评语,实际到账:t.结算?{现金:t.结算.现金,物品:Object.keys(t.结算.物品)}:null,发布者:'匿名系统委托'};});
    return {版本:'1.0',任务:list.map(function(t){return {编号:t.编号,修订:t.修订,对象:t.对象,姓名:t.姓名,标题:t.标题,要求:t.要求,验收条件:t.验收条件,期限:t.截止日期+' '+t.截止时间,状态:t.状态,进度:t.进度,条件建议:t.条件建议,基础现金:t.基础现金,物品档位:t.物品档位,近期证据:t.证据.slice(-3),结算:t.结算}}),事件候选:{}};
  }
  return {grades:GRADES,activeStates:ACTIVE,clone:clone,obj:obj,blank:blank,state:state,characters:characters,assets:assets,signature:signature,draft:draft,publish:publish,finish:finish,resume:resume,reconcile:reconcile,recoverCompletion:recoverCompletion,project:project,clock:clock};
})();

(function(){
  'use strict';
  var top=window,stops=[],pending=new WeakMap(),disposed=false,timer=null,tries=0;
  try{for(var i=0;i<6&&top.parent!==top;i++){if(!top.parent.document)break;top=top.parent}}catch(e){}
  function api(name){try{if(typeof globalThis[name]==='function')return globalThis[name];if(typeof window.TavernHelper?.[name]==='function')return window.TavernHelper[name].bind(window.TavernHelper);if(typeof top.TavernHelper?.[name]==='function')return top.TavernHelper[name].bind(top.TavernHelper);if(typeof top[name]==='function')return top[name].bind(top)}catch(e){}return null;}
  function scope(){try{return String(top.SillyTavern.getContext().getCurrentChatId()||'')}catch(e){return ''}}
  function narrative(body){return String(body||'').replace(/<(?:think_nya|report_nya)~?>[\s\S]*?<\/(?:think_nya|report_nya)~?>(?:\s*<!--\s*<\/think>\s*-->)?/gi,'').replace(/<UpdateVariable>[\s\S]*?<\/UpdateVariable>/gi,'').replace(/<(?:think|thinking|Analysis)>[\s\S]*?<\/(?:think|thinking|Analysis)>/gi,'');}
  function bind(){if(disposed)return;var M=window.Mvu||top.Mvu,on=api('eventOn'),read=api('getChatMessages'),last=api('getLastMessageId');
    if(!M?.events?.COMMAND_PARSED||!M.events.VARIABLE_UPDATE_ENDED||!on||!read||!last){if(tries++<120)timer=top.setTimeout(bind,250);else console.error('[委派任务] MVU接口未就绪，任务回应暂停');return;}
    function listen(type,fn){var h=on(type,fn);stops.push(typeof h==='function'?h:function(){h?.stop?.()})}
    listen(M.events.COMMAND_PARSED,function(variables,commands,body){try{var id=last(),row=read(id,{include_swipes:true})[0];if(row?.role==='assistant'&&Number.isInteger(row.swipe_id)&&scope())pending.set(variables,{id:id,swipe:row.swipe_id,scope:scope(),body:narrative(body)})}catch(e){}});
    listen(M.events.VARIABLE_UPDATE_ENDED,function(variables,before){if(!variables?.stat_data||!before?.stat_data)return;var ctx=pending.get(variables);pending.delete(variables);var original=before.stat_data.委派任务系统;
      try{var row=ctx&&read(ctx.id,{include_swipes:true})[0];if(!ctx||scope()!==ctx.scope||last()!==ctx.id||row?.swipe_id!==ctx.swipe){variables.stat_data.委派任务系统=ThomasDelegation.clone(original||ThomasDelegation.blank());return;}
        var next=ThomasDelegation.clone(variables.stat_data);ThomasDelegation.reconcile(next,before.stat_data,ctx.body,ctx.id,ctx.swipe);variables.stat_data=next;
      }catch(error){variables.stat_data.委派任务系统=ThomasDelegation.clone(original||ThomasDelegation.blank());console.error('[委派任务] 本轮回应未提交：'+error.message)}
    });
    top.__thomasDelegationReady={version:'1.0',owner:window};
  }
  window.addEventListener('pagehide',function(){disposed=true;if(timer!==null)top.clearTimeout(timer);stops.forEach(function(stop){try{stop()}catch(e){}});if(top.__thomasDelegationReady?.owner===window)delete top.__thomasDelegationReady});bind();
})();
