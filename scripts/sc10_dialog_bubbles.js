// 都市神豪·正文对话气泡（轻量稳定版）
// 固定“镏金档案”视觉；只读现有媒体库头像；不写 MVU，不带独立管理弹窗。
(function () {
  'use strict';

  var helperWindow = window;
  var hostWindow = resolveHostWindow();
  var RUNTIME_KEY = '__shenhaoDialogBubbleRuntime';
  var STYLE_ID = 'shenhao-dialog-bubble-style';
  var previous = helperWindow[RUNTIME_KEY] || hostWindow[RUNTIME_KEY];
  if (previous && typeof previous.destroy === 'function') {
    try { previous.destroy('replace'); } catch (error) {}
  }

  var runtime = {
    build: '1.4.11-dialog-53-roster',
    destroyed: false,
    eventDisposers: [],
    timers: [],
    pendingTimer: 0,
    mediaBridge: null,
    mediaUnsubscribe: null,
    mediaRevision: 0,
    mediaPollTimer: 0,
    mvuEventsBound: false,
    mvuBindTimer: 0,
    destroy: destroy,
    render: function (force) { return renderAll(!!force); },
    reconcileGenders: function () { return reconcileAllGenders(); }
  };
  helperWindow[RUNTIME_KEY] = runtime;
  try { hostWindow[RUNTIME_KEY] = runtime; } catch (error) {}

  function resolveHostWindow() {
    var current = window;
    try {
      for (var index = 0; index < 4; index += 1) {
        if (!current.parent || current.parent === current) break;
        void current.parent.document.body;
        current = current.parent;
      }
    } catch (error) {}
    return current;
  }

  function documentList() {
    var docs = [];
    try { if (document) docs.push(document); } catch (error) {}
    try {
      var hostDocument = hostWindow.document;
      if (hostDocument && docs.indexOf(hostDocument) < 0) docs.push(hostDocument);
    } catch (error) {}
    return docs;
  }

  function currentPersonaName() {
    try {
      var context = hostWindow.SillyTavern && hostWindow.SillyTavern.getContext && hostWindow.SillyTavern.getContext();
      if (context && context.name1) return String(context.name1).trim();
    } catch (error) {}
    try {
      if (typeof hostWindow.name1 === 'string' && hostWindow.name1) return hostWindow.name1.trim();
    } catch (error) {}
    return '';
  }

  function findMediaBridge() {
    var fallback = null;
    try {
      var current = window;
      for (var depth = 0; depth < 4; depth += 1) {
        var bridge = current.__kdnMedia;
        if (bridge && typeof bridge.resolveRole === 'function' && typeof bridge.read === 'function') return bridge;
        if (!fallback && bridge && typeof bridge.read === 'function') fallback = bridge;
        bridge = current.__phMedia;
        if (!fallback && bridge && typeof bridge.read === 'function') fallback = bridge;
        if (!current.parent || current.parent === current) break;
        current = current.parent;
      }
    } catch (error) {}
    return fallback;
  }

  function mediaKey(name) {
    return [encodeURIComponent(String(name || '').trim()), 'avatar', 'normal'].join('|');
  }

  function safeImageSource(value) {
    var source = String(value || '').trim();
    if (/^https?:\/\//i.test(source)) return source;
    if (/^data:image\/(?:png|jpe?g|webp|gif);base64,/i.test(source)) return source;
    return '';
  }

  function readMediaAssets() {
    // A modern binding (including an explicit clear) is authoritative. Never
    // merge unowned name-only script caches back over this card's media index.
    try { var bridge = findMediaBridge(),library = bridge && bridge.read(); return library && library.assets || {}; } catch (error) { return {}; }
  }

  function assetSource(assets, name) {
    var key = mediaKey(name);
    var item = key && assets[key];
    return item && typeof item === 'object' ? safeImageSource(item.dataUrl || item.url || item.src) : '';
  }

  var USER_ALIASES = ['user', 'player', '{{user}}', '玩家', '主角', '宿主'];
  var STATIC_ROLE_GENDER = (function () {
    var m = Object.create(null);
    ["冷清秋","华雪凝","徐雪娇","洛诗音","霍文婷","陈梦云","戚美芍","姜小侯","蒋诗涵","姜远姝","岑仙儿","张神儿","夏颖","黎洋洋","关舒乃","于莎莎","唐依依","李美琴","周淼淼","韩月","周予娇","蜜桃儿","罗莉","雪莉","杨玉环","诸葛小花","樊凝儿","张小雅","白若曦","严曼","芳婉","司柠","司檬","盛淑岚","杨天天","伍媚","刘茵","白蝉","徐思欣","徐朵朵","沈菲","顾潇潇","陈妙羽","丁可莹","南宫沁","方倩寒","蓝姨"].forEach(function (n) { m[n] = 'female'; });
    ["龙傲天","陈林","古天明","方皓","楚中天","方天阙"].forEach(function (n) { m[n] = 'male'; });
    return m;
  })();

  function normalizeGenderValue(raw) {
    var value = String(raw == null ? '' : raw).trim().toLowerCase();
    if (!value) return 'unknown';
    if (/^(女|女性|女人|female|woman|girl|f)$/i.test(value)) return 'female';
    if (/^(男|男性|男人|male|man|boy|m)$/i.test(value)) return 'male';
    return 'unknown';
  }

  function readStatSnapshot() {
    var stat = null;
    try {
      var bridge = hostWindow && hostWindow.__kdnStatBridge;
      if (typeof bridge === 'function') stat = bridge();
    } catch (error) {}
    if (!stat) {
      try {
        var localBridge = helperWindow && helperWindow.__kdnStatBridge;
        if (typeof localBridge === 'function') stat = localBridge();
      } catch (error) {}
    }
    if (stat && typeof stat === 'object') return stat;

    try {
      var mvu = (typeof Mvu !== 'undefined' && Mvu) || (hostWindow && hostWindow.Mvu) || (helperWindow && helperWindow.Mvu);
      if (mvu && typeof mvu.getMvuData === 'function') {
        var mData = null;
        try { mData = mvu.getMvuData({ type: 'message', message_id: 'latest' }); } catch (e1) { mData = null; }
        if (!mData) { try { mData = mvu.getMvuData(); } catch (e2) { mData = null; } }
        if (mData && mData.stat_data && typeof mData.stat_data === 'object') return mData.stat_data;
      }
    } catch (error) {}

    try {
      var reader = (typeof getVariables === 'function' ? getVariables : null) || (hostWindow && hostWindow.getVariables) || (hostWindow && hostWindow.TavernHelper && hostWindow.TavernHelper.getVariables);
      if (typeof reader === 'function') {
        var cv = reader({ type: 'chat' });
        if (cv && cv.stat_data && typeof cv.stat_data === 'object') return cv.stat_data;
      }
    } catch (error) {}
    return null;
  }

  function stripSpeakerDecorations(rawName) {
    var s = String(rawName || '').trim();
    if (!s) return '';
    // 剥离模型常加在名字后方的语气/动作括号、方括号备注（如“冷清秋（冷笑）”“徐雪娇 (低声)”）
    s = s.replace(/[（(\[【][^）)\]】]{0,40}[）)\]】]\s*$/g, '').trim();
    s = s.replace(/^[（(\[【][^）)\]】]{0,20}[）)\]】]\s*/g, '').trim();
    return s;
  }

  function guessGenericRoleGender(name) {
    var s = String(name || '').trim();
    if (!s) return 'unknown';
    // 先判无歧义的女性称谓（含“老板娘”“女保安”等易与中性/男性词混用的复合称谓）
    if (/(?:老板娘|老板母|老板妈|女[性人孩生士神王皇警仆佣秘助友伴]|女(?:保安|保镖|服务员|经理|老板|医生|主持|主播|司机|杀手|秘书|助理|前台|接待|职员|队员)|(?:小|大)姐|女士|少女|姑娘|美女|佳人|美人|少妇|熟女|妇人|贵妇|太太|夫人|婆婆|奶奶|外婆|老太婆|妈妈|母亲|老妈|阿姨|大妈|大婶|婶婶|姑姑|姑妈|姨妈|嫂子|表姐|表妹|堂姐|堂妹|姐姐|妹妹|师姐|师妹|师娘|师母|学姐|学妹|空姐|护士|侍女|丫鬟|婢女|陪酒女|公主|王妃|皇后|闺蜜)/.test(s) && !/男性|男人|男生|男士/.test(s)) {
      return 'female';
    }
    // 再判无歧义的男性称谓（中性职业如医生/经理/老板/店员/保安保留金色不乱猜）
    if (/(?:男性|男人|男生|男士|男[仆佣秘助警友]|男(?:保安|保镖|服务员|经理|老板|医生|护士)|先生|少爷|公子|大少|二少|老太爷|老爷|大爷|大叔|大伯|叔叔|老伯|老丈|老头|小伙|壮汉|大汉|汉子|兄弟|哥们|小哥|大哥|二哥|师兄|师弟|学长|学弟|父亲|爸爸|老爸|爷爷|外公)/.test(s)) {
      return 'male';
    }
    return 'unknown';
  }

  function readGenderMap() {
    var map = Object.create(null);
    Object.keys(STATIC_ROLE_GENDER).forEach(function (k) {
      map[k] = STATIC_ROLE_GENDER[k];
    });
    var stat = readStatSnapshot();
    if (!stat || typeof stat !== 'object') return map;

    function addContainer(container, forcedGender) {
      if (!container || typeof container !== 'object' || Array.isArray(container)) return;
      Object.keys(container).forEach(function (name) {
        var key = String(name || '').trim();
        if (!key) return;
        var item = container[name];
        var detected = 'unknown';
        if (item && typeof item === 'object') {
          detected = normalizeGenderValue(item.性别 || item.gender || item.Gender);
        }
        if (detected === 'unknown' && forcedGender && forcedGender !== 'unknown') {
          detected = forcedGender;
        }
        if (detected !== 'unknown') map[key] = detected;
      });
    }

    // 档案容器以真实角色归属为准，覆盖同名静态兜底
    addContainer(stat.当前在场互动女性, 'female');
    addContainer(stat.女性角色档案, 'female');
    addContainer(stat.后宫状态, 'female');
    addContainer(stat.当前在场互动男性, 'male');
    addContainer(stat.男性角色档案, 'male');
    return map;
  }

  function lookupNpcGender(rawSpeaker, normalizedName, genderMap) {
    if (!genderMap) return guessGenericRoleGender(normalizedName);
    var candidates = [];
    function pushCand(v) {
      var t = String(v || '').trim();
      if (t && candidates.indexOf(t) < 0) candidates.push(t);
    }
    pushCand(normalizedName);
    pushCand(rawSpeaker);
    pushCand(stripSpeakerDecorations(normalizedName));
    pushCand(stripSpeakerDecorations(rawSpeaker));

    for (var i = 0; i < candidates.length; i += 1) {
      if (genderMap[candidates[i]]) return genderMap[candidates[i]];
    }

    // 第 3 层：档案唯一简称/后缀匹配（至少 2 字，且多个命中性别必须一致，避免重名误判）
    var allKeys = Object.keys(genderMap);
    for (var j = 0; j < candidates.length; j += 1) {
      var cand = candidates[j];
      if (cand.length < 2) continue;
      var matchedGenders = [];
      for (var k = 0; k < allKeys.length; k += 1) {
        var fullName = allKeys[k];
        if (fullName.indexOf(cand) >= 0) {
          var g = genderMap[fullName];
          if (g && matchedGenders.indexOf(g) < 0) matchedGenders.push(g);
        }
      }
      if (matchedGenders.length === 1) return matchedGenders[0];
    }

    // 第 4 层：路人明确性别称谓兜底
    for (var m = 0; m < candidates.length; m += 1) {
      var guessed = guessGenericRoleGender(candidates[m]);
      if (guessed !== 'unknown') return guessed;
    }
    return 'unknown';
  }

  function normalizeSpeaker(raw, genderMap) {
    var rawText = String(raw == null ? '' : raw).trim();
    var persona = currentPersonaName();
    if (!rawText) {
      var emptyName = persona || '{{user}}';
      return { raw: rawText, name: emptyName, kind: 'user', gender: genderMap && genderMap[emptyName] || 'unknown' };
    }
    var stripped = stripSpeakerDecorations(rawText);
    var lower = rawText.toLowerCase();
    var strippedLower = stripped.toLowerCase();
    var isUser = USER_ALIASES.indexOf(lower) >= 0 || USER_ALIASES.indexOf(rawText) >= 0 ||
      USER_ALIASES.indexOf(strippedLower) >= 0 || USER_ALIASES.indexOf(stripped) >= 0 ||
      (persona && (rawText === persona || stripped === persona));
    var name = isUser && persona ? persona : (stripped || rawText);
    var gender = isUser ? (genderMap && genderMap[name] || 'unknown') : lookupNpcGender(rawText, name, genderMap);
    return { raw: rawText, name: name, kind: isUser ? 'user' : 'npc', gender: gender };
  }

  function resolveAvatar(raw, speaker, assets) {
    var requested = String(raw == null ? '' : raw).trim();
    var direct = safeImageSource(requested);
    if (direct) return direct;
    // Modern media resolves asynchronously with its owner/chat/revision guard.
    // Keep the normal placeholder until that guarded read completes.
    var bridge = findMediaBridge();
    if (bridge && typeof bridge.resolveRole === 'function') return DIALOG_PLACEHOLDER;
    if (requested) {
      var named = assetSource(assets, requested);
      if (named) return named;
    }
    if (speaker.kind === 'user') {
      var persona = currentPersonaName();
      var personaAsset = persona && assetSource(assets, persona);
      if (personaAsset) return personaAsset;
      var userAsset = assetSource(assets, '{{user}}');
      if (userAsset) return userAsset;
    }
    return assetSource(assets, speaker.name) || DIALOG_PLACEHOLDER;
  }

  var DIALOG_PLACEHOLDER = 'data:image/svg+xml;utf8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">' +
    '<rect width="96" height="96" rx="48" fill="#171922"/>' +
    '<circle cx="48" cy="37" r="15" fill="#6d6255"/>' +
    '<path d="M18 88c5-21 20-31 30-31s25 10 30 31" fill="#6d6255"/>' +
    '<circle cx="48" cy="48" r="45" fill="none" stroke="#c8a867" stroke-width="2"/>' +
    '</svg>'
  );

  var STYLE_TEXT = [
    '.shdlg-list{display:flex;flex-direction:column;gap:10px;margin:12px 0;max-width:100%;min-width:0;box-sizing:border-box}',
    '.shdlg-row{display:flex;align-items:flex-start;gap:9px;max-width:100%;min-width:0;animation:shdlg-in .28s ease-out both}',
    '.shdlg-row.shdlg-user{flex-direction:row-reverse}',
    '.shdlg-avatar{position:relative;width:44px;height:44px;flex:0 0 44px;margin-top:16px;border-radius:50%;padding:2px;background:linear-gradient(145deg,#dbc17e,#725526);box-shadow:0 5px 18px rgba(0,0,0,.35),0 0 0 1px rgba(226,199,126,.32)}',
    '.shdlg-avatar::after{content:"";position:absolute;inset:-4px;border:1px solid rgba(211,173,99,.35);border-radius:50%;pointer-events:none}',
    '.shdlg-gender-female .shdlg-avatar{background:linear-gradient(145deg,#f2c3d1,#b96f8b);box-shadow:0 5px 18px rgba(155,63,99,.28),0 0 0 1px rgba(242,195,209,.42)}',
    '.shdlg-gender-female .shdlg-avatar::after{border-color:rgba(240,169,193,.65)}',
    '.shdlg-gender-male .shdlg-avatar{background:linear-gradient(145deg,#b9d8ea,#557b9f);box-shadow:0 5px 18px rgba(52,91,126,.3),0 0 0 1px rgba(185,216,234,.4)}',
    '.shdlg-gender-male .shdlg-avatar::after{border-color:rgba(143,189,221,.65)}',
    '.shdlg-avatar img{display:block;width:100%;height:100%;border-radius:50%;object-fit:cover;background:#171922}',
    '.shdlg-body{min-width:0;max-width:min(78ch,calc(100% - 53px))}',
    '.shdlg-speaker{display:flex;align-items:center;gap:7px;min-width:0;margin:0 0 5px 2px;color:#d9bf7b;font:600 .73em/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;letter-spacing:.08em;overflow-wrap:anywhere}',
    '.shdlg-gender-female .shdlg-speaker{color:#efb4c7}',
    '.shdlg-gender-male .shdlg-speaker{color:#a9cde5}',
    '.shdlg-gender-badge{display:inline-flex;align-items:center;justify-content:center;min-width:1.55em;height:1.55em;padding:0 .28em;border:1px solid currentColor;border-radius:999px;font-size:.82em;line-height:1;letter-spacing:0;opacity:.9}',
    '.shdlg-gender-female .shdlg-gender-badge{background:rgba(231,154,181,.16)}',
    '.shdlg-gender-male .shdlg-gender-badge{background:rgba(143,184,216,.16)}',
    '.shdlg-gender-unknown .shdlg-gender-badge{color:#d9bf7b;background:rgba(211,173,99,.1)}',
    '.shdlg-user .shdlg-speaker{justify-content:flex-end;margin-left:0;margin-right:2px;color:#f4dfaa}',
    '.shdlg-speaker::before{content:"";width:18px;height:1px;flex:0 0 18px;background:linear-gradient(90deg,#d3ad63,transparent)}',
    '.shdlg-user .shdlg-speaker::before{order:2;background:linear-gradient(270deg,#f1d99d,transparent)}',
    '.shdlg-text{position:relative;box-sizing:border-box;min-width:0;padding:11px 14px;border:1px solid rgba(211,173,99,.27);border-radius:4px 15px 15px 15px;background:linear-gradient(145deg,rgba(28,31,40,.97),rgba(15,17,24,.96));box-shadow:0 8px 24px rgba(0,0,0,.28),inset 0 1px 0 rgba(255,255,255,.04);color:#eee9df;font:400 .9em/1.7 system-ui,-apple-system,"Segoe UI",sans-serif;white-space:pre-wrap;overflow-wrap:anywhere;word-break:break-word}',
    '.shdlg-text::before{content:"";position:absolute;left:0;right:0;top:0;height:1px;background:linear-gradient(90deg,rgba(211,173,99,.75),transparent 72%)}',
    '.shdlg-gender-female .shdlg-text{border-color:rgba(231,154,181,.42);background:linear-gradient(145deg,rgba(40,28,38,.97),rgba(22,17,25,.96))}',
    '.shdlg-gender-female .shdlg-text::before{background:linear-gradient(90deg,rgba(240,169,193,.9),transparent 72%)}',
    '.shdlg-gender-male .shdlg-text{border-color:rgba(143,184,216,.4);background:linear-gradient(145deg,rgba(27,35,45,.97),rgba(14,20,28,.96))}',
    '.shdlg-gender-male .shdlg-text::before{background:linear-gradient(90deg,rgba(143,189,221,.9),transparent 72%)}',
    '.shdlg-user .shdlg-text{border-radius:15px 4px 15px 15px;border-color:rgba(242,213,145,.42);background:linear-gradient(135deg,#b88b45,#765528);color:#fffaf0;text-shadow:0 1px 2px rgba(0,0,0,.28)}',
    '.shdlg-user .shdlg-text::before{background:linear-gradient(270deg,rgba(255,241,201,.9),transparent 72%)}',
    '.shdlg-main{display:block}',
    '.shdlg-tr{display:block;margin-top:5px;padding-top:5px;border-top:1px dashed rgba(211,173,99,.25);color:#bfb6a2;font-size:.86em;line-height:1.55}',
    '.shdlg-user .shdlg-tr{border-top-color:rgba(255,245,214,.32);color:rgba(255,250,240,.86)}',
    '.shdlg-fallback{box-sizing:border-box;max-width:100%;padding:9px 11px;border-left:2px solid rgba(211,173,99,.55);background:rgba(211,173,99,.07);color:#d7d0c5;font:400 .87em/1.65 system-ui,-apple-system,"Segoe UI",sans-serif;white-space:pre-wrap;overflow-wrap:anywhere}',
    '@keyframes shdlg-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}',
    '@media(max-width:420px){.shdlg-list{gap:8px;margin:10px 0}.shdlg-row{gap:7px}.shdlg-avatar{width:38px;height:38px;flex-basis:38px;margin-top:15px}.shdlg-body{max-width:calc(100% - 45px)}.shdlg-text{padding:9px 11px;font-size:.87em;line-height:1.65}.shdlg-speaker{font-size:.67em}}',
    '@media(prefers-reduced-motion:reduce){.shdlg-row{animation:none!important;transition:none!important}}'
  ].join('\n');

  function ensureStyle(doc) {
    if (!doc) return;
    var style = doc.getElementById(STYLE_ID);
    if (!style) {
      style = doc.createElement('style');
      style.id = STYLE_ID;
      (doc.head || doc.documentElement).appendChild(style);
    }
    if (style.textContent !== STYLE_TEXT) style.textContent = STYLE_TEXT;
  }

  // 模型偶尔会把引文包成 <q>…</q> 或写 <em> 之类的行内标签；气泡按纯文本显示，
  // 不归一化就会把标签原样露出来。这里只处理「确定是标签」的已知行内标签，避免吃掉正常文字。
  var INLINE_QUOTE_PAIR = /<\s*q\s*>([\s\S]*?)<\s*\/\s*q\s*>/gi;
  var INLINE_QUOTE_OPEN = /<\s*q\s*>/gi;
  var INLINE_QUOTE_CLOSE = /<\s*\/\s*q\s*>/gi;
  var INLINE_DROP = /<\s*\/?\s*(?:em|strong|b|i|u|s|mark|small|big|span|del|ins|sub|sup)\s*>/gi;
  var LEAD_QUOTE = /^[\u201c\u201d"'\u300c\u300d\u300e\u300f]/;
  var TAIL_QUOTE = /[\u201c\u201d"'\u300c\u300d\u300e\u300f]$/;
  function cleanBubbleText(text) {
    return String(text || '')
      // 已经自带引号的（模型常见写法 <q>“…”</q>）只脱标签，不再补一层
      .replace(INLINE_QUOTE_PAIR, function (all, inner) {
        var body = String(inner || '').trim();
        if (!body) return '';
        return (LEAD_QUOTE.test(body) && TAIL_QUOTE.test(body)) ? body : '\u201c' + body + '\u201d';
      })
      .replace(INLINE_QUOTE_OPEN, '\u201c')
      .replace(INLINE_QUOTE_CLOSE, '\u201d')
      .replace(INLINE_DROP, '')
      .trim();
  }

  function applyRowGender(doc, row, nextGender) {
    if (!row || (nextGender !== 'female' && nextGender !== 'male' && nextGender !== 'unknown')) return false;
    var currentGender = row.classList.contains('shdlg-gender-female') ? 'female' : (row.classList.contains('shdlg-gender-male') ? 'male' : 'unknown');
    // 已确立女/男时不因瞬时读空而退回 unknown 金色
    if (nextGender === 'unknown' && currentGender !== 'unknown') return false;
    var changed = currentGender !== nextGender;
    if (changed) {
      row.classList.remove('shdlg-gender-unknown', 'shdlg-gender-female', 'shdlg-gender-male');
      row.classList.add('shdlg-gender-' + nextGender);
    }
    var speakerEl = row.querySelector('.shdlg-speaker');
    if (speakerEl) {
      var badge = speakerEl.querySelector('.shdlg-gender-badge');
      if (nextGender === 'female' || nextGender === 'male') {
        var label = nextGender === 'female' ? '女' : '男';
        if (!badge) {
          badge = doc.createElement('span');
          badge.className = 'shdlg-gender-badge';
          speakerEl.appendChild(badge);
        }
        if (badge.textContent !== label) badge.textContent = label;
        badge.setAttribute('aria-label', '性别标识：' + label);
      } else if (badge && badge.parentNode) {
        badge.parentNode.removeChild(badge);
      }
    }
    return changed;
  }

  function reconcileGenders(doc, genderMap) {
    var updated = 0;
    try {
      var rows = doc.querySelectorAll('.shdlg-row[data-shdlg-row-speaker]');
      for (var i = 0; i < rows.length; i += 1) {
        var row = rows[i];
        if (row.getAttribute('data-shdlg-row-kind') === 'user' || row.classList.contains('shdlg-user')) continue;
        var spkName = row.getAttribute('data-shdlg-row-speaker') || '';
        var rawSpk = row.getAttribute('data-shdlg-row-raw-speaker') || spkName;
        var nextGender = lookupNpcGender(rawSpk, spkName, genderMap);
        if (applyRowGender(doc, row, nextGender)) updated += 1;
      }
    } catch (error) {}
    return updated;
  }

  function reconcileAllGenders() {
    if (runtime.destroyed) return 0;
    var genderMap = readGenderMap();
    var total = 0;
    documentList().forEach(function (doc) {
      total += reconcileGenders(doc, genderMap);
    });
    return total;
  }

  function parseBilingualBubble(text) {
    var s = String(text || '').trim();
    if (!s) return null;
    var foreignRe = /[A-Za-z\u00C0-\u024F\u0400-\u04FF\u3040-\u30FF\uAC00-\uD7AF]/;
    var cjkRe = /[\u4e00-\u9fff]/;
    if (!foreignRe.test(s) || !cjkRe.test(s)) return null;

    // 形态 A：带引号的外语段紧跟括号中文译文，如 “Hello”(你好) / （鞠躬）“こんにちは。”（你好。）（支持单气泡多句）
    var quotedRe = /([“"「『])([^”"」』]+)[”"」』]\s*[（(]([^（）()]+)[）)]/g;
    var trs = [];
    var matchedQuoted = false;
    var mainFromQuoted = s.replace(quotedRe, function (full, openQ, inner, tr) {
      var trTrim = String(tr || '').trim();
      var innerTrim = String(inner || '').trim();
      if (!foreignRe.test(innerTrim) || !cjkRe.test(trTrim)) return full;
      var cjkCount = (innerTrim.match(/[\u4e00-\u9fff]/g) || []).length;
      var forCount = (innerTrim.match(/[A-Za-z\u00C0-\u024F\u0400-\u04FF\u3040-\u30FF\uAC00-\uD7AF]/g) || []).length;
      if (forCount < cjkCount) return full;
      matchedQuoted = true;
      trs.push(trTrim);
      var closeQ = openQ === '“' ? '”' : (openQ === '「' ? '」' : (openQ === '『' ? '』' : '"'));
      return openQ + innerTrim + closeQ;
    });
    if (matchedQuoted && trs.length) {
      return { main: mainFromQuoted.replace(/\s{2,}/g, ' ').trim(), tr: trs.join(' ') };
    }

    // 形态 B：无引号纯外语主体紧跟末尾括号中文译文，如 （微笑）Hello, nice to meet you.(你好，很高兴认识你。)
    var mTail = s.match(/^((?:[（(][^（）()]{1,16}[）)]\s*)?)([^（）()]+?)\s*[（(]([^（）()]+)[）)]$/);
    if (mTail) {
      var leadTone = mTail[1] || '';
      var body = String(mTail[2] || '').trim();
      var tailTr = String(mTail[3] || '').trim();
      if (foreignRe.test(body) && !cjkRe.test(body) && cjkRe.test(tailTr)) {
        return { main: (leadTone + body).trim(), tr: tailTr };
      }
    }
    return null;
  }

  function renderBubbleContent(doc, bubble, rawText) {
    var cleaned = cleanBubbleText(rawText);
    var parsed = parseBilingualBubble(cleaned);
    if (!parsed) {
      bubble.textContent = cleaned;
      return;
    }
    var mainEl = doc.createElement('span');
    mainEl.className = 'shdlg-main';
    mainEl.textContent = parsed.main;
    var trEl = doc.createElement('span');
    trEl.className = 'shdlg-tr';
    trEl.textContent = parsed.tr;
    bubble.appendChild(mainEl);
    bubble.appendChild(trEl);
  }

  function createBubble(doc, speaker, avatar, text, requestedAvatar) {
    var row = doc.createElement('div');
    row.className = 'shdlg-row shdlg-' + speaker.kind + ' shdlg-gender-' + (speaker.gender || 'unknown');
    row.setAttribute('data-shdlg-row-speaker', speaker.name);
    row.setAttribute('data-shdlg-row-raw-speaker', speaker.raw || speaker.name);
    row.setAttribute('data-shdlg-row-kind', speaker.kind);

    var avatarBox = doc.createElement('div');
    avatarBox.className = 'shdlg-avatar';
    var image = doc.createElement('img');
    image.alt = speaker.name + '头像';
    image.loading = 'lazy';
    image.decoding = 'async';
    image.setAttribute('data-shdlg-avatar-name', speaker.name);
    image.setAttribute('data-shdlg-avatar-kind', speaker.kind);
    image.setAttribute('data-shdlg-avatar-request', String(requestedAvatar || '').trim());
    image.src = avatar;
    image.addEventListener('error', function () {
      if (image.src !== DIALOG_PLACEHOLDER) image.src = DIALOG_PLACEHOLDER;
    });
    avatarBox.appendChild(image);

    var body = doc.createElement('div');
    body.className = 'shdlg-body';
    var name = doc.createElement('div');
    name.className = 'shdlg-speaker';
    var nameText = doc.createElement('span');
    nameText.textContent = speaker.name;
    name.appendChild(nameText);
    if (speaker.gender === 'female' || speaker.gender === 'male') {
      var genderBadge = doc.createElement('span');
      genderBadge.className = 'shdlg-gender-badge';
      genderBadge.textContent = speaker.gender === 'female' ? '女' : '男';
      genderBadge.setAttribute('aria-label', '性别标识：' + genderBadge.textContent);
      name.appendChild(genderBadge);
    }
    var bubble = doc.createElement('div');
    bubble.className = 'shdlg-text';
    renderBubbleContent(doc, bubble, text);
    body.appendChild(name);
    body.appendChild(bubble);
    row.appendChild(avatarBox);
    row.appendChild(body);
    return row;
  }

  function createFallback(doc, text) {
    var fallback = doc.createElement('div');
    fallback.className = 'shdlg-fallback';
    fallback.textContent = cleanBubbleText(text);
    return fallback;
  }

  var COT_LINE = /^\s*(?:\*\*\s*)?([^\uff1a:\r\n*]{1,80}?)(?:\s*\*\*)?\s*[\uff1a:]\s*(.+?)\s*$/;
  function parseCot(raw) {
    var parsed = [];
    String(raw || '').split(/\r\n|\r|\n/).forEach(function (line) {
      var text = String(line || '').trim();
      if (!text) return;
      var match = COT_LINE.exec(text);
      if (match && match[1].trim() && match[2].trim()) {
        parsed.push({ type: 'dialog', speaker: match[1].replace(/\*\*/g, '').trim(), text: match[2].trim() });
      } else {
        parsed.push({ type: 'fallback', text: text });
      }
    });
    return parsed;
  }

  function sourceText(node, selector, cacheName) {
    var source = node.querySelector(selector);
    var value = source ? String(source.value || source.textContent || '') : String(node.getAttribute(cacheName) || '');
    return value.trim();
  }

  function replaceContents(node, child) {
    while (node.firstChild) node.removeChild(node.firstChild);
    node.appendChild(child);
  }

  // 清理被浏览器 HTML5 纠错（<p> 内嵌套 <div>）挤出挂载壳外的脱壳孤儿 .shdlg-list
  function cleanupOrphanLists(doc) {
    try {
      var lists = Array.prototype.slice.call(doc.querySelectorAll('.shdlg-list'));
      lists.forEach(function (list) {
        var host = list.closest && list.closest('[data-shdlg-render],[data-shdlg-cot-render]');
        if (!host && list.parentNode) list.parentNode.removeChild(list);
      });
    } catch (error) {}
  }

  function hasMeaningfulContent(el) {
    if (!el) return false;
    if (String(el.textContent || '').trim()) return true;
    return !!(el.querySelector && el.querySelector('img,video,audio,canvas,svg,iframe,textarea,input'));
  }

  // 若旧缓存或外置正则将挂载壳裹入 <p>，安全提升到 <p> 外并升级为块级 <div>，防止再次重解析拆裂
  function liftOutOfParagraph(doc, node) {
    try {
      if (!node || !node.parentNode) return node;
      var p = node.closest && node.closest('p');
      if (p && p.parentNode) {
        var parent = p.parentNode;
        var beforeP = doc.createElement('p');
        var afterP = doc.createElement('p');
        var passed = false;
        Array.prototype.slice.call(p.childNodes).forEach(function (child) {
          if (child === node || (child.contains && child.contains(node))) {
            passed = true;
            return;
          }
          if (!passed) beforeP.appendChild(child);
          else afterP.appendChild(child);
        });
        if (hasMeaningfulContent(beforeP)) parent.insertBefore(beforeP, p);
        parent.insertBefore(node, p);
        if (hasMeaningfulContent(afterP)) parent.insertBefore(afterP, p);
        parent.removeChild(p);
      }
      if (node.tagName && node.tagName.toUpperCase() === 'SPAN' && node.parentNode) {
        var div = doc.createElement('div');
        for (var i = 0; i < node.attributes.length; i += 1) {
          var attr = node.attributes[i];
          div.setAttribute(attr.name, attr.value);
        }
        while (node.firstChild) div.appendChild(node.firstChild);
        node.parentNode.replaceChild(div, node);
        return div;
      }
    } catch (error) {}
    return node;
  }

  function renderSingle(node, doc, force, assets, genderMap) {
    if (!node || (!force && node.getAttribute('data-shdlg-ready') === '1' && node.querySelector('.shdlg-list'))) return false;
    node = liftOutOfParagraph(doc, node);
    var content = sourceText(node, '[data-shdlg-source]', 'data-shdlg-source-cache');
    if (!content) return false;
    node.setAttribute('data-shdlg-source-cache', content);
    var speaker = normalizeSpeaker(node.getAttribute('data-shdlg-speaker'), genderMap);
    var avatar = resolveAvatar(node.getAttribute('data-shdlg-avatar'), speaker, assets);
    var list = doc.createElement('div');
    list.className = 'shdlg-list';
    list.appendChild(createBubble(doc, speaker, avatar, content, node.getAttribute('data-shdlg-avatar')));
    replaceContents(node, list);
    node.setAttribute('data-shdlg-ready', '1');
    return true;
  }

  function renderCot(node, doc, force, assets, genderMap) {
    if (!node || (!force && node.getAttribute('data-shdlg-ready') === '1' && node.querySelector('.shdlg-list'))) return false;
    node = liftOutOfParagraph(doc, node);
    var raw = sourceText(node, '[data-shdlg-cot-source]', 'data-shdlg-source-cache');
    if (!raw) return false;
    var items = parseCot(raw);
    if (!items.length) return false;
    node.setAttribute('data-shdlg-source-cache', raw);
    var list = doc.createElement('div');
    list.className = 'shdlg-list';
    items.forEach(function (item) {
      if (item.type === 'fallback') {
        list.appendChild(createFallback(doc, item.text));
        return;
      }
      var speaker = normalizeSpeaker(item.speaker, genderMap);
      list.appendChild(createBubble(doc, speaker, resolveAvatar('', speaker, assets), item.text));
    });
    replaceContents(node, list);
    node.setAttribute('data-shdlg-ready', '1');
    return true;
  }

  // 重复挂载精准去重：清理脱壳孤儿并仅删除紧密相邻的重复挂载（保留中间隔有旁白/其他台词的正常重复台词）
  function mountSignature(node) {
    var source = node.querySelector('[data-shdlg-source],[data-shdlg-cot-source]');
    var raw = source ? String(source.value || source.textContent || '') : String(node.getAttribute('data-shdlg-source-cache') || '');
    raw = String(raw || '').replace(/\r\n/g, '\n').trim();
    if (!raw) return '';
    var kind = node.hasAttribute('data-shdlg-cot-render') ? 'cot' : 'single';
    var speaker = String(node.getAttribute('data-shdlg-speaker') || '').trim();
    return kind + '\u0001' + speaker + '\u0001' + raw;
  }

  function isEmptyFillerNode(el) {
    if (!el) return true;
    if (el.nodeType === 3) return !String(el.nodeValue || '').trim();
    if (el.nodeType !== 1) return true;
    if (el.hasAttribute('data-shdlg-render') || el.hasAttribute('data-shdlg-cot-render')) return false;
    if (el.querySelector && el.querySelector('img,video,audio,canvas,svg,iframe,textarea,input,[data-shdlg-render],[data-shdlg-cot-render],.shdlg-list')) return false;
    return !String(el.textContent || '').trim();
  }

  function prevAdjacentMount(node) {
    var cur = node && node.previousSibling;
    while (cur) {
      if (!isEmptyFillerNode(cur)) {
        if (cur.nodeType === 1 && (cur.hasAttribute('data-shdlg-render') || cur.hasAttribute('data-shdlg-cot-render'))) return cur;
        return null;
      }
      cur = cur.previousSibling;
    }
    return null;
  }

  function dedupeMounts(doc) {
    try {
      cleanupOrphanLists(doc);
      var nodes = Array.prototype.slice.call(doc.querySelectorAll('[data-shdlg-render],[data-shdlg-cot-render]'));
      nodes.forEach(function (node) {
        if (!node.parentNode) return;
        node = liftOutOfParagraph(doc, node);
        if (!node.parentNode) return;
        var signature = mountSignature(node);
        if (!signature) return;
        var prev = prevAdjacentMount(node);
        if (prev && mountSignature(prev) === signature) {
          node.parentNode.removeChild(node);
        }
      });
    } catch (error) {}
  }

  function renderAll(force) {
    if (runtime.destroyed) return 0;
    var rendered = 0;
    var assets = readMediaAssets();
    var genderMap = readGenderMap();
    documentList().forEach(function (doc) {
      try {
        ensureStyle(doc);
        dedupeMounts(doc);
        Array.prototype.forEach.call(doc.querySelectorAll('[data-shdlg-render]'), function (node) {
          if (renderSingle(node, doc, force, assets, genderMap)) rendered += 1;
        });
        Array.prototype.forEach.call(doc.querySelectorAll('[data-shdlg-cot-render]'), function (node) {
          if (renderCot(node, doc, force, assets, genderMap)) rendered += 1;
        });
        reconcileGenders(doc, genderMap);
      } catch (error) {}
    });
    shnBubHydrate();
    return rendered;
  }

  function clearPending() {
    if (!runtime.pendingTimer) return;
    try { hostWindow.clearTimeout(runtime.pendingTimer); } catch (error) {}
    runtime.pendingTimer = 0;
  }

  function schedule(force, delay) {
    clearPending();
    runtime.pendingTimer = hostWindow.setTimeout(function () {
      runtime.pendingTimer = 0;
      renderAll(force);
    }, delay == null ? 80 : delay);
  }

  function bindMvuGenderEvents() {
    if (runtime.destroyed || runtime.mvuEventsBound) return true;
    try {
      var eventOnHost = (typeof eventOn === 'function' ? eventOn : null) || (hostWindow && hostWindow.eventOn) || (hostWindow && hostWindow.TavernHelper && hostWindow.TavernHelper.eventOn);
      var mvu = (typeof Mvu !== 'undefined' && Mvu) || (hostWindow && hostWindow.Mvu) || (helperWindow && helperWindow.Mvu);
      if (typeof eventOnHost !== 'function' || !mvu || !mvu.events) return false;
      [mvu.events.VARIABLE_INITIALIZED, mvu.events.VARIABLE_UPDATE_ENDED].filter(Boolean).forEach(function (evtName) {
        var result = eventOnHost(evtName, function () {
          if (runtime.destroyed) return;
          reconcileAllGenders();
          [120, 450].forEach(function (ms) {
            runtime.timers.push(hostWindow.setTimeout(reconcileAllGenders, ms));
          });
        });
        if (typeof result === 'function') runtime.eventDisposers.push(result);
        else if (result && typeof result.stop === 'function') runtime.eventDisposers.push(function () { result.stop(); });
      });
      runtime.mvuEventsBound = true;
      reconcileAllGenders();
      return true;
    } catch (error) {}
    return false;
  }

  function bindEvents() {
    try {
      var eventOnHost = (typeof eventOn === 'function' ? eventOn : null) || hostWindow.eventOn;
      var events = (typeof tavern_events !== 'undefined' ? tavern_events : null) || hostWindow.tavern_events || {};
      if (typeof eventOnHost === 'function') {
        [
          events.CHAT_CHANGED,
          events.MESSAGE_RENDERED,
          events.USER_MESSAGE_RENDERED,
          events.CHARACTER_MESSAGE_RENDERED,
          events.MESSAGE_UPDATED,
          events.MESSAGE_EDITED,
          events.MESSAGE_SWIPED
        ].filter(Boolean).forEach(function (eventName) {
          try {
            var handler = function () {
              if (eventName === events.CHAT_CHANGED) invalidateAvatars();
              schedule(true, 80);
              if (eventName === events.CHAT_CHANGED) {
                [300, 800, 1500, 2500].forEach(function (delay) {
                  runtime.timers.push(hostWindow.setTimeout(function () { renderAll(true); }, delay));
                });
              }
            };
            var result = eventOnHost(eventName, handler);
            if (typeof result === 'function') runtime.eventDisposers.push(result);
            else if (result && typeof result.stop === 'function') runtime.eventDisposers.push(function () { result.stop(); });
          } catch (error) {}
        });
      }
      if (!bindMvuGenderEvents()) {
        var mvuAttempts = 0;
        runtime.mvuBindTimer = hostWindow.setInterval(function () {
          if (bindMvuGenderEvents() || ++mvuAttempts >= 40) {
            hostWindow.clearInterval(runtime.mvuBindTimer);
            runtime.mvuBindTimer = 0;
          }
        }, 250);
      }
    } catch (error) {}
  }

  function destroy(reason) {
    if (runtime.destroyed) return;
    runtime.destroyed = true;
    runtime.mediaRevision += 1;
    if (runtime.mediaPollTimer) hostWindow.clearInterval(runtime.mediaPollTimer);
    if (runtime.mvuBindTimer) hostWindow.clearInterval(runtime.mvuBindTimer);
    if (runtime.mediaUnsubscribe) { try { runtime.mediaUnsubscribe(); } catch (error) {} }
    clearPending();
    runtime.timers.splice(0).forEach(function (timer) {
      try { hostWindow.clearTimeout(timer); } catch (error) {}
    });
    runtime.eventDisposers.splice(0).forEach(function (dispose) {
      try { dispose(); } catch (error) {}
    });
    documentList().forEach(function (doc) {
      try { var style = doc.getElementById(STYLE_ID); if (style) style.remove(); } catch (error) {}
    });
    try { if (helperWindow[RUNTIME_KEY] === runtime) delete helperWindow[RUNTIME_KEY]; } catch (error) {}
    try { if (hostWindow[RUNTIME_KEY] === runtime) delete hostWindow[RUNTIME_KEY]; } catch (error) {}
  }

  bindEvents();
  renderAll(true);
  [120, 350, 700, 1200, 2000, 3200, 5000, 8000].forEach(function (delay) {
    runtime.timers.push(hostWindow.setTimeout(function () { renderAll(false); }, delay));
  });

  function avatarImages() {
    var images = [];
    documentList().forEach(function (doc) {
      Array.prototype.forEach.call(doc.querySelectorAll('img[data-shdlg-avatar-name]'), function (image) { images.push(image); });
    });
    return images;
  }
  function invalidateAvatars() {
    runtime.mediaRevision += 1;
    avatarImages().forEach(function (image) {
      if (!safeImageSource(image.getAttribute('data-shdlg-avatar-request'))) image.src = DIALOG_PLACEHOLDER;
    });
  }
  function observeMediaBridge() {
    var bridge = findMediaBridge();
    if (bridge === runtime.mediaBridge) return bridge;
    if (runtime.mediaUnsubscribe) { try { runtime.mediaUnsubscribe(); } catch (error) {} }
    runtime.mediaBridge = bridge;
    runtime.mediaUnsubscribe = null;
    invalidateAvatars();
    if (bridge && typeof bridge.subscribe === 'function') {
      runtime.mediaUnsubscribe = bridge.subscribe(function () {
        if (runtime.destroyed) return;
        invalidateAvatars();
        schedule(false, 40);
      });
    }
    return bridge;
  }
  function resolvedImageSource(value) {
    var source = safeImageSource(value);
    if (source) return source;
    // Only the trusted media bridge may supply a temporary Blob URL. A model's
    // avatar attribute cannot inject one, and it is never saved in chat fields.
    try {
      var url = new URL(String(value || ''));
      if (url.protocol === 'blob:' && url.origin === new URL(hostWindow.location.href).origin) return url.href;
    } catch (error) {}
    return '';
  }
  function shnBubHydrate() {
    if (runtime.destroyed) return;
    var bridge = observeMediaBridge(), revision = runtime.mediaRevision;
    if (!bridge) return;
    var modern = typeof bridge.resolveRole === 'function';
    var context;
    if (modern) { try { context = bridge.context(); bridge.check(context); } catch (error) { return; } }
    var pending = new Map(), assets = modern ? null : readMediaAssets();
    function readName(name) {
      if (!pending.has(name)) pending.set(name, Promise.resolve().then(async function () {
        bridge.check(context);
        var av = await bridge.resolveRole({name: name, slot: 'avatar', variant: 'normal'}, true);
        if (av) return av;
        bridge.check(context);
        return bridge.resolveRole({name: name, slot: 'portrait', variant: 'normal'}, false);
      }));
      return pending.get(name);
    }
    avatarImages().forEach(function (image) {
      var requested = image.getAttribute('data-shdlg-avatar-request') || '';
      if (safeImageSource(requested)) return;
      var name = image.getAttribute('data-shdlg-avatar-name'), kind = image.getAttribute('data-shdlg-avatar-kind');
      if (!modern) {
        var legacy = resolveAvatar(requested, {name:name,kind:kind}, assets);
        if (image.getAttribute('src') !== legacy) image.src = legacy;
        return;
      }
      if (image.__shdlgLoadingRevision === revision) return;
      image.__shdlgLoadingRevision = revision;
      var names = [];
      function add(value) { if (value && names.indexOf(value) < 0) names.push(value); }
      add(requested);
      add(stripSpeakerDecorations(requested));
      if (kind === 'user') { add(currentPersonaName()); add('{{user}}'); }
      add(name);
      add(stripSpeakerDecorations(name));
      (async function () {
        var url = '';
        for (var index = 0; index < names.length && !url; index += 1) url = resolvedImageSource(await readName(names[index]));
        bridge.check(context);
        if (runtime.destroyed || runtime.mediaBridge !== bridge || runtime.mediaRevision !== revision || !image.isConnected) return;
        var source = url || DIALOG_PLACEHOLDER;
        if (image.getAttribute('src') !== source) image.src = source;
      })().catch(function () {
        if (!runtime.destroyed && runtime.mediaBridge === bridge && runtime.mediaRevision === revision && image.isConnected) image.src = DIALOG_PLACEHOLDER;
      }).finally(function () { if (image.__shdlgLoadingRevision === revision) delete image.__shdlgLoadingRevision; });
    });
  }
  runtime.mediaPollTimer = hostWindow.setInterval(function () { if ((hostDocument && hostDocument.hidden) || (typeof document !== 'undefined' && document.hidden)) return; renderAll(false); }, 3500);
})();
