// shenhaojiaoben/chat-migrator v1.5.1 | 《万界神豪》一键版本迁移、高楼层瘦身 & 末楼 MVU 变量重处理（兼容 v2.1.0 七脚本媒体库归口合并 + 减负轻卡云端世界书自动补齐）
// 功能：
//   1. 跨版本迁移：零配置把旧版卡聊天、MVU变量、神豪星探全部内容、龙血玄黄数据库(ACU)、外部导入世界书、已生成立绘/头像/图册媒体与10组本地状态无损迁至新版卡；
//   2. 减负轻卡全兼容（v1.5.0 新增）：五源自动识别 16 大世界观/同人模式/异界族裔与模块开关，迁入减负轻卡（v1.8.11~v2.1.0+）时按需双镜像拉取 douluo/desert_stalker/fanfic/races 云端世界书写入主世界书、精确切换条目开关并回读 100% 核验（双镜像断网时自动从旧卡世界书兜底捞取），支持轻卡云端脚本等待重试与「一键补全当前卡世界书」直修；
//   3. 星探全量搬运：无损迁移 kdn_char_agent（人设档案/成长记录/失败与忽略名单/抽样池/开局设定/世界观与商城档位），自动从旧世界书回捞孤儿 [人物] 与【开局设定】条目并在切卡后触发 syncWorldbook 立即重建；
//   4. v1.8.x 自动自愈升级：迁移时静默升级 婚恋状态(交往中→有伴侣/分居中→已婚)、防护健康6字段扁平化、历史最高身价、斗罗平铺武魂与感官缓存(心智→美臀)；
//   5. 旧楼层变量预瘦身：可选在上传前清理更早楼层冗余 variables 快照（保留0楼+近10楼）与限窗膨胀账本，大存档体积直降 60%~85%；
//   6. 立绘与媒体保真（v1.5.1 增强）：完整克隆 shn_phone_images IndexedDB 实体（含软删历史图）并改写 kdn_media_v2 角色归属，非破坏合并写入媒体库，迁入 v2.1.0+ 七脚本卡时自动把旧卡 ph-media-library 资产无损归口合并至 kaidan-note-bridge；
//   7. 旧世界书移除：自动清理每楼 initialized_lorebooks 旧版残键 + 取消全局勾选旧书（可选彻底删除旧世界书文件），去重兼容 [mvu_plot]/[mvu_update] 前缀；
//   8. 末楼 MVU 重处理：优先读取已补全的实时云端主世界书并按当前世界观 stage 精准过滤规则、裁剪只读长期档案与空槽位、剥离 <logic_check>，支持一键撤销回退。
(function () {
  'use strict';

  var VERSION = '1.5.1';
  var RUNTIME_KEY = '__shnChatMigratorRuntime';
  var STYLE_ID = 'shn-chat-migrator-style';
  var MODAL_ID = 'shn-chat-migrator-modal';
  var MENU_ITEM_ID = 'shn-chat-migrator-menu-item';
  var BUTTON_LABEL = '📦 一键版本迁移';

  var helperWindow = window;
  var hostWindow = resolveHostWindow();

  var prev = (helperWindow && helperWindow[RUNTIME_KEY]) || (hostWindow && hostWindow[RUNTIME_KEY]);
  if (prev && typeof prev.destroy === 'function') {
    try { prev.destroy('replace'); } catch (e) {}
  }

  var runtime = {
    version: VERSION,
    destroyed: false,
    disposers: [],
    observers: [],
    timers: [],
    destroy: destroy,
    open: openMigratorModal
  };
  try { helperWindow[RUNTIME_KEY] = runtime; } catch (e) {}
  try { hostWindow[RUNTIME_KEY] = runtime; } catch (e) {}

  function resolveHostWindow() {
    var cur = window;
    try {
      for (var i = 0; i < 8; i++) {
        if (!cur.parent || cur.parent === cur) break;
        void cur.parent.document.body;
        cur = cur.parent;
      }
    } catch (e) {}
    return cur;
  }

  function getHostDocument() {
    try { if (hostWindow && hostWindow.document) return hostWindow.document; } catch (e) {}
    return document;
  }

  function getStContext() {
    var wins = [hostWindow, helperWindow];
    for (var i = 0; i < wins.length; i++) {
      try {
        var st = wins[i] && wins[i].SillyTavern;
        if (st && typeof st.getContext === 'function') {
          var ctx = st.getContext();
          if (ctx) return ctx;
        }
      } catch (e) {}
    }
    return null;
  }

  function getTavernHelperApi() {
    try { if (typeof TavernHelper !== 'undefined' && TavernHelper) return TavernHelper; } catch (e) {}
    var wins = [helperWindow, hostWindow];
    for (var i = 0; i < wins.length; i++) {
      try { if (wins[i] && wins[i].TavernHelper) return wins[i].TavernHelper; } catch (e) {}
    }
    return null;
  }

  function getRequestHeaders(ctx) {
    try {
      if (ctx && typeof ctx.getRequestHeaders === 'function') return ctx.getRequestHeaders();
    } catch (e) {}
    try {
      if (hostWindow && typeof hostWindow.getRequestHeaders === 'function') return hostWindow.getRequestHeaders();
    } catch (e2) {}
    return { 'Content-Type': 'application/json' };
  }

  function hostFetch(url, options) {
    var fn = (hostWindow && typeof hostWindow.fetch === 'function') ? hostWindow.fetch.bind(hostWindow) : fetch;
    return fn(url, options);
  }

  function cloneDeep(v) {
    return JSON.parse(JSON.stringify(v));
  }

  function generateUuid() {
    try {
      if (hostWindow && hostWindow.crypto && typeof hostWindow.crypto.randomUUID === 'function') {
        return hostWindow.crypto.randomUUID();
      }
      if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return crypto.randomUUID();
      }
    } catch (e) {}
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      var r = Math.random() * 16 | 0;
      var v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  function escHtml(raw) {
    return String(raw == null ? '' : raw)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatBytes(bytes) {
    var n = Number(bytes) || 0;
    if (n < 1024) return n + ' B';
    if (n < 1024 * 1024) return (n / 1024).toFixed(1) + ' KB';
    return (n / (1024 * 1024)).toFixed(2) + ' MB';
  }

  // 解析角色卡所属系列与版本号（确保 万界神豪v1.x > 都市神豪7.7.x > 普通卡）
  function parseCardVersionMeta(charObj) {
    var name = String((charObj && charObj.name) || '').trim();
    var charVer = String((charObj && charObj.data && charObj.data.character_version) || '').trim();
    var combined = name + ' ' + charVer;
    var isWanjie = /万界神豪/.test(combined);
    var isDushi = /都市神豪/.test(combined);
    var seriesTier = isWanjie ? 2 : (isDushi ? 1 : 0);
    var verMatch = name.match(/(?:[vV]|完整版|版本)?\s*(\d+(?:\.\d+)+)/) || charVer.match(/(?:[vV]|完整版|版本)?\s*(\d+(?:\.\d+)+)/);
    var parts = verMatch ? verMatch[1].split('.').map(function (n) { return parseInt(n, 10) || 0; }) : [0];
    var verLabel = verMatch ? ('v' + verMatch[1]) : (charVer || '未标版本');
    return {
      isSeries: seriesTier > 0,
      seriesTier: seriesTier,
      parts: parts,
      verLabel: verLabel
    };
  }

  function compareVersionMetaDesc(a, b) {
    if (a.seriesTier !== b.seriesTier) return b.seriesTier - a.seriesTier;
    var len = Math.max(a.parts.length, b.parts.length);
    for (var i = 0; i < len; i++) {
      var av = a.parts[i] || 0;
      var bv = b.parts[i] || 0;
      if (av !== bv) return bv - av;
    }
    return String(a.name || '').localeCompare(String(b.name || ''));
  }

  function getPrimaryWorldName(charObj) {
    try {
      var extW = charObj && charObj.data && charObj.data.extensions && charObj.data.extensions.world;
      if (extW && typeof extW === 'string') return extW.trim();
      var cbName = charObj && charObj.data && charObj.data.character_book && charObj.data.character_book.name;
      if (cbName && typeof cbName === 'string') return cbName.trim();
    } catch (e) {}
    return '';
  }

  function classifyAndSortCharacters(characters, showAll) {
    var list = Array.isArray(characters) ? characters : [];
    var enriched = [];
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (!c || !c.name || !c.avatar) continue;
      var meta = parseCardVersionMeta(c);
      if (!showAll && !meta.isSeries) continue;
      enriched.push({
        chid: i,
        char: c,
        name: String(c.name),
        avatar: String(c.avatar),
        worldName: getPrimaryWorldName(c),
        seriesTier: meta.seriesTier,
        isSeries: meta.isSeries,
        parts: meta.parts,
        verLabel: meta.verLabel
      });
    }
    if (!enriched.length && !showAll && list.length) {
      return classifyAndSortCharacters(list, true);
    }
    enriched.sort(compareVersionMetaDesc);
    return enriched;
  }

  async function apiPostJson(ctx, url, body) {
    var headers = Object.assign({ 'Content-Type': 'application/json' }, getRequestHeaders(ctx));
    var res = await hostFetch(url, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify(body || {})
    });
    if (!res.ok) {
      var errTxt = '';
      try { errTxt = await res.text(); } catch (e) {}
      throw new Error('接口请求失败 ' + url + ' (' + res.status + '): ' + (errTxt || res.statusText));
    }
    var rawText = await res.text();
    if (!rawText) return { ok: true };
    try { return JSON.parse(rawText); } catch (eParse) { return { ok: true, text: rawText }; }
  }

  async function fetchCharacterChats(ctx, avatarUrl) {
    var data;
    try {
      data = await apiPostJson(ctx, '/api/characters/chats', {
        avatar_url: avatarUrl,
        simple: false,
        metadata: true
      });
    } catch (e) {
      if (e && /\((400|404)\)/.test(String(e.message || ''))) return [];
      throw e;
    }
    if (!Array.isArray(data)) return [];
    return data.map(function (row) {
      var fileName = String(row.file_name || '');
      var fileId = String(row.file_id || fileName.replace(/\.jsonl$/i, ''));
      return {
        fileName: fileName || (fileId + '.jsonl'),
        fileId: fileId,
        lastMes: String(row.last_mes || ''),
        preview: String(row.mes || ''),
        itemsCount: Number(row.chat_items) || 0,
        fileSize: String(row.file_size || '')
      };
    }).filter(function (x) { return !!x.fileId; });
  }

  async function fetchRawChatArray(ctx, charObj, fileId) {
    var cleanFileId = String(fileId || '').replace(/\.jsonl$/i, '').trim();
    if (!cleanFileId) throw new Error('聊天记录 file_name 为空，无法读取');
    var res = await apiPostJson(ctx, '/api/chats/get', {
      ch_name: charObj.name,
      file_name: cleanFileId,
      avatar_url: charObj.avatar
    });
    return Array.isArray(res) ? res : [];
  }

  async function ensureTargetChatDirectory(ctx, targetChar) {
    // 新版 SillyTavern / TauriTavern 严禁向 /api/chats/get 传空 file_name（会报 400 Invalid chat payload request）；
    // /api/chats/save 自身会自动创建目标角色聊天目录，这里仅做温和目录探测，绝不触发空 file_name 报错。
    try {
      await apiPostJson(ctx, '/api/characters/chats', {
        avatar_url: targetChar.avatar,
        simple: true
      });
    } catch (e) {}
  }

  function resolveUniqueFileId(desiredFileId, existingIdsSet, suffixTag) {
    var base = String(desiredFileId || '').replace(/\.jsonl$/i, '').trim() || ('migrated_' + Date.now());
    if (!existingIdsSet[base]) {
      existingIdsSet[base] = true;
      return base;
    }
    var cleanTag = String(suffixTag || '迁入').replace(/[^\w.\-\u4e00-\u9fa5]+/g, '');
    var candidate = base + '_' + cleanTag;
    if (!existingIdsSet[candidate]) {
      existingIdsSet[candidate] = true;
      return candidate;
    }
    var n = 2;
    while (existingIdsSet[candidate + '_' + n]) n++;
    var finalId = candidate + '_' + n;
    existingIdsSet[finalId] = true;
    return finalId;
  }

  function inspectChatPayloadStats(chatArr) {
    var acuMsgCount = 0;
    var acuGuideFound = false;
    var acuVectorEnabled = false;
    var mvuFloorCount = 0;
    var kdnAgentFound = false;

    if (!Array.isArray(chatArr) || !chatArr.length) {
      return { floors: 0, acuMsgCount: 0, acuGuideFound: false, acuVectorEnabled: false, mvuFloorCount: 0, kdnAgentFound: false };
    }

    var header = chatArr[0] && typeof chatArr[0] === 'object' ? chatArr[0] : {};
    var meta = header.chat_metadata && typeof header.chat_metadata === 'object' ? header.chat_metadata : {};
    if (meta.TavernDB_ACU_ScopedConfig || meta.TavernDB_ACU_InternalSheetGuide || meta.TavernDB_ACU_TableHeaderGuide ||
        header.TavernDB_ACU_ScopedConfig || header.TavernDB_ACU_InternalSheetGuide) {
      acuGuideFound = true;
    }
    if (meta.variables && meta.variables.kdn_char_agent) kdnAgentFound = true;

    for (var i = 1; i < chatArr.length; i++) {
      var msg = chatArr[i];
      if (!msg || typeof msg !== 'object') continue;
      if (msg.TavernDB_ACU_IsolatedData || msg.TavernDB_ACU_IndependentData || msg.TavernDB_ACU_Data ||
          msg.TavernDB_ACU_SummaryData || msg.TavernDB_ACU_NativeSwipeState) {
        acuMsgCount++;
      }
      if (msg.TavernDB_ACU_ScopedConfig || msg.TavernDB_ACU_InternalSheetGuide) {
        acuGuideFound = true;
      }
      var isoStr = '';
      try {
        if (msg.TavernDB_ACU_IsolatedData) {
          isoStr = typeof msg.TavernDB_ACU_IsolatedData === 'string'
            ? msg.TavernDB_ACU_IsolatedData
            : JSON.stringify(msg.TavernDB_ACU_IsolatedData);
        }
      } catch (e) {}
      if (isoStr && (isoStr.indexOf('summaryVectorIndexState') >= 0 || isoStr.indexOf('summaryVectorIndexManifest') >= 0)) {
        acuVectorEnabled = true;
      }
      if (msg.variables && typeof msg.variables === 'object') {
        var hasStat = Array.isArray(msg.variables)
          ? msg.variables.some(function (v) { return v && typeof v === 'object' && v.stat_data; })
          : !!msg.variables.stat_data;
        if (hasStat) mvuFloorCount++;
      }
    }

    return {
      floors: Math.max(0, chatArr.length - 1),
      acuMsgCount: acuMsgCount,
      acuGuideFound: acuGuideFound,
      acuVectorEnabled: acuVectorEnabled,
      mvuFloorCount: mvuFloorCount,
      kdnAgentFound: kdnAgentFound
    };
  }

  function replaceAvatarRef(val, srcAvatar, targetAvatar) {
    if (!val || typeof val !== 'string' || !srcAvatar || !targetAvatar) return val;
    var out = val;
    var encSrc = encodeURIComponent(srcAvatar);
    var encDst = encodeURIComponent(targetAvatar);
    if (out.indexOf(srcAvatar) >= 0) out = out.split(srcAvatar).join(targetAvatar);
    if (encSrc !== srcAvatar && out.indexOf(encSrc) >= 0) out = out.split(encSrc).join(encDst);
    return out;
  }

  // ==================== 旧世界书残键清理与可选移除 ====================

  function isSeriesWorldName(name) {
    return /^(?:万界神豪|都市神豪)/.test(String(name || '').trim());
  }

  // 从 chat_metadata.variables 与每楼 variables.initialized_lorebooks 中移除旧版世界书残键（绝不动新版与无关世界书）
  function cleanOldLorebookRefs(chatArr, srcWorldName, dstWorldName) {
    if (!Array.isArray(chatArr) || !chatArr.length) return [];
    var removedSet = Object.create(null);
    var srcW = String(srcWorldName || '').trim();
    var dstW = String(dstWorldName || '').trim();
    var sameWorld = !!(srcW && dstW && srcW === dstW);

    function shouldRemoveBookKey(bookKey) {
      var k = String(bookKey || '').trim();
      if (!k) return false;
      if (dstW && k === dstW) return false;
      if (!sameWorld && srcW && k === srcW) return true;
      if (isSeriesWorldName(k) && (!dstW || k !== dstW)) return true;
      return false;
    }

    function cleanVarsObj(varsObj) {
      if (!varsObj || typeof varsObj !== 'object') return;
      if (varsObj.initialized_lorebooks && typeof varsObj.initialized_lorebooks === 'object' && !Array.isArray(varsObj.initialized_lorebooks)) {
        Object.keys(varsObj.initialized_lorebooks).forEach(function (bk) {
          if (shouldRemoveBookKey(bk)) {
            delete varsObj.initialized_lorebooks[bk];
            removedSet[bk] = true;
          }
        });
      }
    }

    var header = chatArr[0];
    if (header && header.chat_metadata && typeof header.chat_metadata === 'object') {
      if (!sameWorld && srcW && header.chat_metadata.world_info === srcW) {
        delete header.chat_metadata.world_info;
        removedSet[srcW] = true;
      }
      if (header.chat_metadata.variables) cleanVarsObj(header.chat_metadata.variables);
    }

    for (var i = 1; i < chatArr.length; i++) {
      var msg = chatArr[i];
      if (!msg || typeof msg !== 'object') continue;
      if (Array.isArray(msg.variables)) {
        for (var vi = 0; vi < msg.variables.length; vi++) cleanVarsObj(msg.variables[vi]);
      } else if (msg.variables && typeof msg.variables === 'object') {
        cleanVarsObj(msg.variables);
      }
    }

    return Object.keys(removedSet);
  }

  async function unbindOrDeleteOldWorldbook(ctx, srcWorldName, dstWorldName, deleteFile) {
    var srcW = String(srcWorldName || '').trim();
    var dstW = String(dstWorldName || '').trim();
    var res = { globalUnbound: false, fileDeleted: false, reason: '' };
    if (!srcW || !dstW || srcW === dstW) {
      res.reason = '同世界书或未绑定，跳过旧书移除';
      return res;
    }

    var th = getTavernHelperApi();
    try {
      if (th && typeof th.getGlobalWorldbookNames === 'function' && typeof th.rebindGlobalWorldbooks === 'function') {
        var gNames = th.getGlobalWorldbookNames() || [];
        if (Array.isArray(gNames) && gNames.indexOf(srcW) >= 0) {
          await th.rebindGlobalWorldbooks(gNames.filter(function (n) { return n !== srcW; }));
          res.globalUnbound = true;
        }
      }
    } catch (eUnbind) {}

    if (deleteFile === true) {
      try {
        if (th && typeof th.deleteWorldbook === 'function') {
          var okDel = await th.deleteWorldbook(srcW);
          res.fileDeleted = !!okDel;
        } else {
          await apiPostJson(ctx, '/api/worldinfo/delete', { name: srcW });
          res.fileDeleted = true;
        }
      } catch (eDel) {
        res.reason = '删除旧世界书失败：' + (eDel && eDel.message ? eDel.message : String(eDel));
      }
    }
    return res;
  }

  // ==================== ACU 全量数据库提取、楼层裁剪与灌回 ====================

  var ACU_MSG_DELTA_FIELDS = [
    'TavernDB_ACU_IsolatedData',
    'TavernDB_ACU_NativeSwipeState',
    'TavernDB_ACU_IndependentData',
    'TavernDB_ACU_Data',
    'TavernDB_ACU_SummaryData',
    'TavernDB_ACU_Identity',
    'TavernDB_ACU_LocalMessageAnchor',
    'TavernDB_ACU_ModifiedKeys',
    'TavernDB_ACU_UpdateGroupKeys',
    '_acu_local_template_base_state_seeded'
  ];

  function hasAnySheetKey(obj) {
    if (!obj || typeof obj !== 'object') return false;
    return Object.keys(obj).some(function (k) { return k.indexOf('sheet_') === 0; });
  }

  // 离线兜底：遍历旧聊全部楼层合并 ACU 表格（当未打开该聊或未安装 ACU 时仍保住全部历史表）
  function extractMergedAcuFromRawChat(rawChatArr) {
    if (!Array.isArray(rawChatArr) || rawChatArr.length <= 1) return null;
    var merged = null;

    function absorbContainer(container) {
      if (!container || typeof container !== 'object') return;
      var ind = container.independentData && typeof container.independentData === 'object' ? container.independentData : container;
      if (!ind || typeof ind !== 'object') return;
      Object.keys(ind).forEach(function (k) {
        if (k === 'mate' || k.indexOf('sheet_') === 0) {
          if (!merged) merged = { mate: { type: 'chatSheets', version: 1 } };
          merged[k] = cloneDeep(ind[k]);
        }
      });
    }

    for (var i = 1; i < rawChatArr.length; i++) {
      var msg = rawChatArr[i];
      if (!msg || typeof msg !== 'object') continue;
      if (msg.TavernDB_ACU_IsolatedData) {
        var iso = msg.TavernDB_ACU_IsolatedData;
        if (typeof iso === 'string') {
          try { iso = JSON.parse(iso); } catch (e) { iso = null; }
        }
        if (iso && typeof iso === 'object') {
          if (iso['']) absorbContainer(iso['']);
          else {
            Object.keys(iso).forEach(function (tag) { absorbContainer(iso[tag]); });
          }
        }
      }
      if (msg.TavernDB_ACU_IndependentData) absorbContainer(msg.TavernDB_ACU_IndependentData);
      if (msg.TavernDB_ACU_Data) absorbContainer(msg.TavernDB_ACU_Data);
    }

    return hasAnySheetKey(merged) ? merged : null;
  }

  function findAcuApi() {
    var wins = [hostWindow, helperWindow];
    for (var i = 0; i < wins.length; i++) {
      try {
        if (wins[i] && wins[i].AutoCardUpdaterAPI) return wins[i].AutoCardUpdaterAPI;
      } catch (e) {}
    }
    return null;
  }

  async function waitForAcuChatMatch(expectedChatId, timeoutMs) {
    var deadline = Date.now() + (timeoutMs || 2500);
    while (Date.now() < deadline) {
      var api = findAcuApi();
      if (api && typeof api.exportTableAsJson === 'function') {
        if (typeof api.getTableHistoryContext !== 'function') return api;
        try {
          var hc = api.getTableHistoryContext();
          if (!expectedChatId || (hc && hc.chatId === expectedChatId)) return api;
        } catch (e) {}
      }
      await new Promise(function (r) { setTimeout(r, 180); });
    }
    return findAcuApi();
  }

  async function captureFullAcuSnapshot(ctx, srcItem, oldFileId, rawChatArr) {
    var acuApi = findAcuApi();
    if (acuApi && typeof acuApi.exportTableAsJson === 'function') {
      try {
        var curChatId = '';
        try {
          curChatId = String((typeof ctx.getCurrentChatId === 'function' ? ctx.getCurrentChatId() : ctx.chatId) || '');
        } catch (eId) {}
        var curChid = ctx.characterId !== undefined ? ctx.characterId : ctx.this_chid;
        if (curChatId !== oldFileId || (curChid !== undefined && Number(curChid) !== Number(srcItem.chid))) {
          if (typeof ctx.selectCharacterById === 'function') await ctx.selectCharacterById(srcItem.chid, { switchMenu: true });
          if (typeof ctx.openCharacterChat === 'function') await ctx.openCharacterChat(oldFileId);
          acuApi = await waitForAcuChatMatch(oldFileId, 2800);
        }
        if (acuApi && typeof acuApi.exportTableAsJson === 'function') {
          var liveExport = acuApi.exportTableAsJson();
          if (hasAnySheetKey(liveExport)) {
            return { data: cloneDeep(liveExport), source: 'acu_live_api' };
          }
        }
      } catch (eExp) {}
    }
    var fallback = extractMergedAcuFromRawChat(rawChatArr);
    return fallback ? { data: fallback, source: 'jsonl_fallback' } : null;
  }

  // 根据用户选择的楼层范围裁剪，默认保留 0 楼，并清理历史楼层废稿 Swipe
  function sliceChatFloors(rawChatArr, floorSpec, fullAcuSnapshot) {
    if (!Array.isArray(rawChatArr) || !rawChatArr.length) {
      throw new Error('来源聊天为空或格式无效，无法迁移');
    }
    var totalFloors = rawChatArr.length - 1;
    var spec = floorSpec || { mode: 'all' };
    var mode = spec.mode || 'all';
    if (mode === 'all' || totalFloors <= 1) {
      return { chatArr: cloneDeep(rawChatArr), trimmed: false, keptFloors: totalFloors, originalFloors: totalFloors };
    }

    var lo = 0;
    var hi = totalFloors - 1;
    if (mode === 'last10') lo = Math.max(0, totalFloors - 10);
    else if (mode === 'last20') lo = Math.max(0, totalFloors - 20);
    else if (mode === 'last30') lo = Math.max(0, totalFloors - 30);
    else if (mode === 'custom') {
      var s = parseInt(spec.startFloor, 10);
      var e = parseInt(spec.endFloor, 10);
      if (!Number.isFinite(s)) s = 0;
      if (!Number.isFinite(e)) e = totalFloors - 1;
      s = Math.max(0, Math.min(totalFloors - 1, s));
      e = Math.max(0, Math.min(totalFloors - 1, e));
      lo = Math.min(s, e);
      hi = Math.max(s, e);
    }

    var keepSet = Object.create(null);
    if (spec.keepFloorZero !== false && totalFloors > 0) keepSet[0] = true;
    for (var f = lo; f <= hi; f++) keepSet[f] = true;
    var keepIndices = Object.keys(keepSet).map(Number).sort(function (a, b) { return a - b; });

    var sliced = [cloneDeep(rawChatArr[0])];
    var lastAiPosInSliced = -1;

    for (var ki = 0; ki < keepIndices.length; ki++) {
      var floorIdx = keepIndices[ki];
      var msg = cloneDeep(rawChatArr[floorIdx + 1]);
      var isVeryLast = (ki === keepIndices.length - 1);

      // 历史楼层：只保留当前选中那条 Swipe，清理废稿分支与冗余变量数组
      if (!isVeryLast && Array.isArray(msg.swipes) && msg.swipes.length > 1) {
        var sid = Number.isInteger(msg.swipe_id) && msg.swipe_id >= 0 && msg.swipe_id < msg.swipes.length ? msg.swipe_id : 0;
        msg.swipes = [msg.swipes[sid]];
        msg.swipe_id = 0;
        if (Array.isArray(msg.swipe_info) && msg.swipe_info.length > sid) {
          msg.swipe_info = [msg.swipe_info[sid]];
        }
        if (Array.isArray(msg.variables) && msg.variables.length > sid) {
          msg.variables = [msg.variables[sid]];
        }
      }

      // 剥离被截断楼层上残缺的 ACU V2 delta 帧，改由完整基线重灌
      for (var fi = 0; fi < ACU_MSG_DELTA_FIELDS.length; fi++) {
        delete msg[ACU_MSG_DELTA_FIELDS[fi]];
      }

      sliced.push(msg);
      if (!msg.is_user) lastAiPosInSliced = sliced.length - 1;
    }

    // 离线兜底锚定：把完整合并后的 ACU 表预先挂在最后一楼 AI 消息上，即使未装/暂关 ACU 也能完整保存，若已装 ACU 还会用 importTableAsJson 正式入库
    if (fullAcuSnapshot && fullAcuSnapshot.data && lastAiPosInSliced > 0) {
      var sheetKeys = Object.keys(fullAcuSnapshot.data).filter(function (k) { return k.indexOf('sheet_') === 0; });
      if (sheetKeys.length) {
        sliced[lastAiPosInSliced].TavernDB_ACU_IsolatedData = {
          '': {
            independentData: cloneDeep(fullAcuSnapshot.data),
            modifiedKeys: sheetKeys,
            updateGroupKeys: []
          }
        };
        sliced[lastAiPosInSliced].TavernDB_ACU_IndependentData = cloneDeep(fullAcuSnapshot.data);
      }
    }

    return {
      chatArr: sliced,
      trimmed: true,
      keptFloors: sliced.length - 1,
      originalFloors: totalFloors
    };
  }

  // ==================== v1.8.0 旧档自愈升级 & 旧楼层冗余变量预瘦身 ====================

  function upgradeRolePrivForV180(role) {
    if (!role || typeof role !== 'object') return false;
    var changed = false;
    var p = role.私密档案;
    if (p && typeof p === 'object') {
      if (p.婚恋状态 === '交往中') {
        p.婚恋状态 = '有伴侣';
        changed = true;
      } else if (p.婚恋状态 === '分居中') {
        p.婚恋状态 = '已婚';
        var sp = String(p.配偶 || '').trim();
        if (!sp || sp === '无' || sp === '未知') p.配偶 = '分居中';
        else if (sp.indexOf('分居') < 0) p.配偶 = sp + '（分居中）';
        changed = true;
      }
      if (p.防护方法与现状 && typeof p.防护方法与现状 === 'object') {
        var pf = p.防护方法与现状;
        var pfKeys = ['避孕手段', '套子态度', '最近防护事件', '阴道健康隐患', '肛门健康隐患', '无套阴道交风险', '无套肛交风险'];
        for (var i = 0; i < pfKeys.length; i++) {
          var k = pfKeys[i];
          var pv = pf[k];
          if (pv !== undefined && pv !== null) {
            var ps = String(pv).trim();
            if (ps && ps !== '待AI判定' && ps !== '未知') {
              var cur = String(p[k] || '').trim();
              if (!cur || cur === '未知' || cur === '无' || cur === '健康无异常' || cur === '无风险' || cur === '视对象而定') {
                p[k] = ps;
                changed = true;
              }
            }
          }
        }
      }
    }
    return changed;
  }

  function healDouluoSpiritsInCfg(cfg) {
    if (!cfg || typeof cfg !== 'object') return false;
    var raw = cfg.武魂配置 || cfg.武魂列表 || cfg.武魂;
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
    var keys = Object.keys(raw);
    if (!keys.length) return false;
    function unwrapDegen(v) {
      if (v && typeof v === 'object' && !Array.isArray(v) && typeof v.品质 === 'string' && v.品质.trim()) {
        var emptyOthers = Object.keys(v).every(function (k) {
          if (k === '品质') return true;
          var val = v[k];
          if (val === '' || val === null || val === undefined) return true;
          if (typeof val === 'string') return !val.trim();
          if (Array.isArray(val)) return val.length === 0;
          if (typeof val === 'object') return Object.keys(val).length === 0;
          return false;
        });
        if (emptyOthers) return v.品质.trim();
      }
      return v;
    }
    var nameCand = raw.名称 || raw.武魂名 || raw.武魂名称 || raw.name;
    var unwrappedName = nameCand ? unwrapDegen(nameCand) : '';
    if (typeof unwrappedName === 'string' && unwrappedName.trim()) {
      var flat = {};
      for (var i = 0; i < keys.length; i++) flat[keys[i]] = unwrapDegen(raw[keys[i]]);
      var nm = unwrappedName.trim();
      var fixed = {};
      fixed[nm] = flat;
      if (cfg.武魂配置) cfg.武魂配置 = fixed;
      else if (cfg.武魂列表) cfg.武魂列表 = fixed;
      else cfg.武魂 = fixed;
      return true;
    }
    return false;
  }

  function upgradeStatDataForV180(stat) {
    if (!stat || typeof stat !== 'object') return false;
    var changed = false;
    var groups = ['当前在场互动女性', '女性角色档案', '当前在场互动男性', '男性角色档案'];
    for (var gi = 0; gi < groups.length; gi++) {
      var grp = stat[groups[gi]];
      if (!grp || typeof grp !== 'object') continue;
      Object.keys(grp).forEach(function (nm) {
        var role = grp[nm];
        if (!role || typeof role !== 'object') return;
        if (upgradeRolePrivForV180(role)) changed = true;
        if (role.斗罗配置 && healDouluoSpiritsInCfg(role.斗罗配置)) changed = true;
      });
    }
    if (stat.斗罗修炼 && stat.斗罗修炼.魂力信息 && healDouluoSpiritsInCfg(stat.斗罗修炼.魂力信息)) {
      changed = true;
    }
    if (stat.user && typeof stat.user === 'object') {
      var u = stat.user;
      var curPeak = Number(u.历史最高身价);
      if (!Number.isFinite(curPeak) || curPeak <= 0) {
        var cash = Math.max(0, Number(u.现金余额 != null ? u.现金余额 : u.现金) || 0);
        var assetSum = 0;
        if (u.名下资产 && typeof u.名下资产 === 'object') {
          Object.keys(u.名下资产).forEach(function (ak) {
            var a = u.名下资产[ak];
            if (a && typeof a === 'object') assetSum += Math.max(0, Number(a.估值 || a.当前估值 || 0) || 0);
          });
        }
        var est = Math.round(cash + assetSum);
        if (est > 0) {
          u.历史最高身价 = est;
          changed = true;
        }
      }
    }
    return changed;
  }

  function pruneLedgersInStat(stat) {
    if (!stat || typeof stat !== 'object') return 0;
    var pruned = 0;
    var ledgerKeys = ['购买回执', '收支记录', '收款记录', '结算记录', '处理回执', '处理记录', '生效记录', '认知记录'];
    var protectedMap = { 女性角色档案: 1, 男性角色档案: 1, 后宫状态: 1, 名下资产: 1 };
    var seen = [];
    function walk(node, depth) {
      if (!node || typeof node !== 'object' || Array.isArray(node) || depth > 5 || seen.indexOf(node) >= 0) return;
      seen.push(node);
      Object.keys(node).forEach(function (k) {
        var val = node[k];
        if (ledgerKeys.indexOf(k) >= 0) {
          if (Array.isArray(val) && val.length > 18) {
            pruned += val.length - 18;
            val.splice(0, val.length - 18);
          } else if (val && typeof val === 'object' && !Array.isArray(val)) {
            var ks = Object.keys(val);
            if (ks.length > 18) {
              for (var i = 0; i < ks.length - 18; i++) { delete val[ks[i]]; pruned++; }
            }
          }
        } else if (k === '债务记录' && val && typeof val === 'object' && !Array.isArray(val)) {
          var settled = Object.keys(val).filter(function (id) {
            var r = val[id];
            var st = String((r && (r.状态 || r.结清状态)) || '');
            return !/未结清|未还|待还|逾期|违约/.test(st) && /已结清|结清|已还|完成|撤销/.test(st);
          });
          if (settled.length > 10) {
            for (var j = 0; j < settled.length - 10; j++) { delete val[settled[j]]; pruned++; }
          }
        } else if (val && typeof val === 'object' && !Array.isArray(val) && !protectedMap[k]) {
          walk(val, depth + 1);
        }
      });
    }
    walk(stat, 0);
    return pruned;
  }

  function pruneOldFloorVariablesInChat(chatArr, keepLast) {
    var keep = (typeof keepLast === 'number' && keepLast >= 0) ? keepLast : 10;
    if (!Array.isArray(chatArr) || keep === 0 || chatArr.length <= keep + 1) {
      return { prunedFloors: 0, freedBytes: 0 };
    }
    var cutoff = chatArr.length - keep;
    var prunedFloors = 0;
    var freedBytes = 0;
    for (var i = 1; i < cutoff; i++) {
      var msg = chatArr[i];
      if (!msg || !Array.isArray(msg.variables) || !msg.variables.length) continue;
      var hasData = msg.variables.some(function (v) { return v && typeof v === 'object' && Object.keys(v).length > 0; });
      if (hasData) {
        try { freedBytes += JSON.stringify(msg.variables).length; } catch (e) {}
        msg.variables = [{}];
        prunedFloors++;
      }
    }
    return { prunedFloors: prunedFloors, freedBytes: freedBytes };
  }

  function upgradeSensualCacheJson(rawJson) {
    if (typeof rawJson !== 'string' || !rawJson) return rawJson;
    try {
      var obj = JSON.parse(rawJson);
      if (!obj || typeof obj !== 'object') return rawJson;
      var mutated = false;
      function migrateRoleRec(rec) {
        if (!rec || typeof rec !== 'object') return;
        if (rec.dev && typeof rec.dev === 'object' && Object.prototype.hasOwnProperty.call(rec.dev, '心智')) {
          if (rec.dev.美臀 === undefined) rec.dev.美臀 = rec.dev.心智;
          delete rec.dev.心智;
          mutated = true;
        }
        if (rec.devStages && typeof rec.devStages === 'object' && Object.prototype.hasOwnProperty.call(rec.devStages, '心智')) {
          if (rec.devStages.美臀 === undefined) rec.devStages.美臀 = rec.devStages.心智;
          delete rec.devStages.心智;
          mutated = true;
        }
        if ((rec.dev || rec.devStages || rec.seedVer !== undefined) && rec.seedVer !== 2) {
          rec.seedVer = 2;
          mutated = true;
        }
      }
      var rolesMap = (obj.roles && typeof obj.roles === 'object') ? obj.roles : obj;
      Object.keys(rolesMap).forEach(function (k) {
        if (k === 'snapshots' || k === 'version') return;
        migrateRoleRec(rolesMap[k]);
      });
      if (Array.isArray(obj.snapshots)) {
        obj.snapshots.forEach(function (snap) {
          if (snap && snap.roles && typeof snap.roles === 'object') {
            Object.keys(snap.roles).forEach(function (rk) { migrateRoleRec(snap.roles[rk]); });
          }
        });
      }
      return mutated ? JSON.stringify(obj) : rawJson;
    } catch (e) {
      return rawJson;
    }
  }

  function transformChatForTarget(rawChatArr, srcChar, targetChar, options) {
    if (!Array.isArray(rawChatArr) || !rawChatArr.length) {
      throw new Error('来源聊天为空或格式无效，无法迁移');
    }
    var opts = options || {};
    var cloned = cloneDeep(rawChatArr);
    var header = cloned[0] && typeof cloned[0] === 'object' ? cloned[0] : (cloned[0] = {});
    var oldHeaderCharName = String(header.character_name || srcChar.name || '');

    header.character_name = targetChar.name;
    if (!header.chat_metadata || typeof header.chat_metadata !== 'object') {
      header.chat_metadata = {};
    }
    header.chat_metadata.integrity = generateUuid();

    var v180UpgradedFloors = 0;
    for (var i = 1; i < cloned.length; i++) {
      var msg = cloned[i];
      if (!msg || typeof msg !== 'object') continue;
      if (!msg.is_user && (msg.name === srcChar.name || (oldHeaderCharName && msg.name === oldHeaderCharName))) {
        msg.name = targetChar.name;
      }
      if (typeof msg.force_avatar === 'string' && msg.force_avatar) {
        msg.force_avatar = replaceAvatarRef(msg.force_avatar, srcChar.avatar, targetChar.avatar);
      }
      if (Array.isArray(msg.swipe_info)) {
        for (var si = 0; si < msg.swipe_info.length; si++) {
          var sInfo = msg.swipe_info[si];
          if (sInfo && typeof sInfo === 'object' && sInfo.extra && typeof sInfo.extra === 'object') {
            if (typeof sInfo.extra.force_avatar === 'string') {
              sInfo.extra.force_avatar = replaceAvatarRef(sInfo.extra.force_avatar, srcChar.avatar, targetChar.avatar);
            }
          }
        }
      }
      if (Array.isArray(msg.variables)) {
        var floorUp = false;
        for (var vi = 0; vi < msg.variables.length; vi++) {
          var vv = msg.variables[vi];
          if (vv && vv.stat_data && typeof vv.stat_data === 'object') {
            if (upgradeStatDataForV180(vv.stat_data)) floorUp = true;
            if (opts.pruneOldFloorVars) pruneLedgersInStat(vv.stat_data);
          }
        }
        if (floorUp) v180UpgradedFloors++;
      }
    }

    var pruneRes = opts.pruneOldFloorVars ? pruneOldFloorVariablesInChat(cloned, opts.keepVarFloors != null ? opts.keepVarFloors : 10) : { prunedFloors: 0, freedBytes: 0 };
    var removedLorebooks = cleanOldLorebookRefs(cloned, opts.srcWorldName, opts.dstWorldName);
    return {
      chatArr: cloned,
      removedLorebooks: removedLorebooks,
      v180UpgradedFloors: v180UpgradedFloors,
      prunedVarFloors: pruneRes.prunedFloors,
      prunedVarBytes: pruneRes.freedBytes
    };
  }

  function cloneChatLocalStorage(oldChatId, newChatId) {
    if (!oldChatId || !newChatId) return { copied: 0, inherited: 0, sensualMigrated: 0 };
    var prefixes = [
      'shn_ancient_palace_v1::',
      'shenhao-archive-bonds::',
      'shenhao-mingqi-v71::',
      'shenhao-sensual-v1::',
      'shn_wardrobe_state_v1::',
      'shenhao-wardrobe-chat-v1::',
      'shenhao-pose-overrides::',
      'shn_ancient_exempt_roles::',
      'shenhao-cultivate-state::',
      'shenhao-target-details-'
    ];
    var stores = [];
    try { if (hostWindow && hostWindow.localStorage) stores.push(hostWindow.localStorage); } catch (e) {}
    try { if (helperWindow && helperWindow.localStorage && stores.indexOf(helperWindow.localStorage) < 0) stores.push(helperWindow.localStorage); } catch (e) {}

    if (oldChatId === newChatId) {
      var inherited = 0;
      var sensualMigSame = 0;
      var seenSame = Object.create(null);
      for (var si0 = 0; si0 < stores.length; si0++) {
        var ls0 = stores[si0];
        for (var pi0 = 0; pi0 < prefixes.length; pi0++) {
          var k0 = prefixes[pi0] + oldChatId;
          if (seenSame[k0]) continue;
          try {
            var v0 = ls0.getItem(k0);
            if (v0 !== null && v0 !== undefined) {
              if (prefixes[pi0] === 'shenhao-sensual-v1::') {
                var up0 = upgradeSensualCacheJson(v0);
                if (up0 !== v0) { ls0.setItem(k0, up0); sensualMigSame++; }
              }
              seenSame[k0] = true;
              inherited++;
            }
          } catch (e0) {}
        }
      }
      return { copied: 0, inherited: inherited, sensualMigrated: sensualMigSame };
    }

    var copied = 0;
    var sensualMig = 0;
    var seenKeys = Object.create(null);
    for (var si = 0; si < stores.length; si++) {
      var ls = stores[si];
      for (var pi = 0; pi < prefixes.length; pi++) {
        var srcKey = prefixes[pi] + oldChatId;
        var dstKey = prefixes[pi] + newChatId;
        if (seenKeys[dstKey]) continue;
        try {
          var val = ls.getItem(srcKey);
          if (val !== null && val !== undefined) {
            var outVal = val;
            if (prefixes[pi] === 'shenhao-sensual-v1::') {
              outVal = upgradeSensualCacheJson(val);
              if (outVal !== val) sensualMig++;
            }
            ls.setItem(dstKey, outVal);
            seenKeys[dstKey] = true;
            copied++;
          }
        } catch (e2) {}
      }
    }
    return { copied: copied, inherited: 0, sensualMigrated: sensualMig };
  }

  // ==================== 立绘与媒体库无损迁移（IndexedDB + kdn_media_v2 + 双写脚本媒体库） ====================

  function resolveIndexedDbApi() {
    var wins = [hostWindow, helperWindow];
    for (var i = 0; i < wins.length; i++) {
      try {
        if (wins[i] && wins[i].indexedDB && typeof wins[i].indexedDB.open === 'function') {
          return wins[i].indexedDB;
        }
      } catch (e) {}
    }
    try {
      if (typeof indexedDB !== 'undefined' && indexedDB && typeof indexedDB.open === 'function') return indexedDB;
    } catch (e2) {}
    return null;
  }

  function openMediaIdb() {
    var idb = resolveIndexedDbApi();
    if (!idb) return Promise.resolve(null);
    return new Promise(function (resolve) {
      try {
        var req = idb.open('shn_phone_images', 1);
        req.onupgradeneeded = function () {
          try {
            if (!req.result.objectStoreNames.contains('images')) {
              req.result.createObjectStore('images');
            }
          } catch (e) {}
        };
        req.onsuccess = function () { resolve(req.result || null); };
        req.onerror = function () { resolve(null); };
      } catch (e) {
        resolve(null);
      }
    });
  }

  function idbGetRecord(db, key) {
    if (!db || !key) return Promise.resolve(null);
    return new Promise(function (resolve) {
      try {
        if (!db.objectStoreNames.contains('images')) return resolve(null);
        var tx = db.transaction('images', 'readonly');
        var store = tx.objectStore('images');
        var req = store.get(key);
        var val = null;
        req.onsuccess = function () { val = req.result || null; };
        tx.oncomplete = function () { resolve(val); };
        tx.onerror = tx.onabort = function () { resolve(null); };
      } catch (e) {
        resolve(null);
      }
    });
  }

  function idbPutRecord(db, key, record) {
    if (!db || !key || !record) return Promise.resolve(false);
    return new Promise(function (resolve) {
      try {
        if (!db.objectStoreNames.contains('images')) return resolve(false);
        var tx = db.transaction('images', 'readwrite');
        var store = tx.objectStore('images');
        store.put(record, key);
        tx.oncomplete = function () { resolve(true); };
        tx.onerror = tx.onabort = function () { resolve(false); };
      } catch (e) {
        resolve(false);
      }
    });
  }

  function cloneIdbPayloadWithOwner(rec, newOwnerId) {
    if (!rec || typeof rec !== 'object') return null;
    var out = Object.assign({}, rec);
    out.ownerId = newOwnerId;
    if (!out.ts) out.ts = Date.now();
    return out;
  }

  function normalizeTavernHelperObj(rawTh) {
    var base = { scripts: [], variables: {} };
    if (!rawTh) return { norm: base, wasArray: false };
    if (Array.isArray(rawTh)) {
      var obj = {};
      for (var i = 0; i < rawTh.length; i++) {
        var pair = rawTh[i];
        if (Array.isArray(pair) && pair.length >= 2) obj[String(pair[0])] = pair[1];
      }
      base.scripts = Array.isArray(obj.scripts) ? cloneDeep(obj.scripts) : [];
      base.variables = (obj.variables && typeof obj.variables === 'object' && !Array.isArray(obj.variables)) ? cloneDeep(obj.variables) : {};
      return { norm: base, wasArray: true };
    }
    if (typeof rawTh === 'object') {
      base.scripts = Array.isArray(rawTh.scripts) ? cloneDeep(rawTh.scripts) : [];
      base.variables = (rawTh.variables && typeof rawTh.variables === 'object' && !Array.isArray(rawTh.variables)) ? cloneDeep(rawTh.variables) : {};
    }
    return { norm: base, wasArray: false };
  }

  function findScriptNodesByIds(treeNodes, targetIdsMap, out) {
    out = out || [];
    if (!Array.isArray(treeNodes)) return out;
    for (var i = 0; i < treeNodes.length; i++) {
      var node = treeNodes[i];
      if (!node || typeof node !== 'object') continue;
      if (node.type === 'folder' && Array.isArray(node.scripts)) {
        findScriptNodesByIds(node.scripts, targetIdsMap, out);
      } else if (node.id && targetIdsMap[String(node.id)]) {
        out.push(node);
      }
    }
    return out;
  }

  async function loadFullCharacterTavernHelper(ctx, item) {
    if (!item || !item.char) return normalizeTavernHelperObj(null);
    var chid = Number(item.chid);
    try {
      if (ctx && typeof ctx.unshallowCharacter === 'function' && item.char.shallow) {
        await ctx.unshallowCharacter(String(chid));
      }
    } catch (eUn) {}
    var ch = (ctx && Array.isArray(ctx.characters) && ctx.characters[chid]) ? ctx.characters[chid] : item.char;
    var rawTh = ch && ch.data && ch.data.extensions && ch.data.extensions.tavern_helper;
    if (!rawTh && ch && ch.json_data) {
      try {
        var parsedJson = JSON.parse(ch.json_data);
        rawTh = parsedJson && parsedJson.data && parsedJson.data.extensions && parsedJson.data.extensions.tavern_helper;
      } catch (eJ) {}
    }
    if (!rawTh) {
      try {
        var fetched = await apiPostJson(ctx, '/api/characters/get', { avatar_url: item.avatar });
        var fExt = fetched && ((fetched.data && fetched.data.extensions) || fetched.extensions);
        if (fExt && fExt.tavern_helper) rawTh = fExt.tavern_helper;
      } catch (eGet) {}
    }
    var res = normalizeTavernHelperObj(rawTh);

    // 若该角色正好是当前打开的活跃卡，融合内存中可能尚未落盘的 character / script 变量
    var activeChid = ctx && (ctx.characterId !== undefined ? Number(ctx.characterId) : Number(ctx.this_chid));
    var th = getTavernHelperApi();
    if (th && typeof th.getVariables === 'function' && Number.isFinite(activeChid) && activeChid === chid) {
      try {
        var liveCharVars = th.getVariables({ type: 'character' });
        if (liveCharVars && liveCharVars.kdn_media_v2 && typeof liveCharVars.kdn_media_v2 === 'object') {
          var liveKdn = liveCharVars.kdn_media_v2;
          var diskKdn = res.norm.variables.kdn_media_v2;
          if (!diskKdn || !diskKdn.assets || Object.keys(liveKdn.assets || {}).length >= Object.keys(diskKdn.assets || {}).length) {
            res.norm.variables.kdn_media_v2 = cloneDeep(liveKdn);
          }
        }
      } catch (eCv) {}
      var ids = ['ph-media-library', 'kaidan-note-bridge'];
      var idMap = { 'ph-media-library': true, 'kaidan-note-bridge': true };
      var nodes = findScriptNodesByIds(res.norm.scripts, idMap, []);
      for (var ii = 0; ii < ids.length; ii++) {
        var sid = ids[ii];
        try {
          var liveSv = th.getVariables({ type: 'script', script_id: sid });
          if (liveSv && liveSv.assets && typeof liveSv.assets === 'object' && Object.keys(liveSv.assets).length) {
            var node = nodes.find(function (n) { return String(n.id) === sid; });
            if (node) {
              node.data = (node.data && typeof node.data === 'object' && !Array.isArray(node.data)) ? node.data : {};
              node.data.assets = Object.assign({}, cloneDeep(liveSv.assets), node.data.assets || {});
            }
          }
        } catch (eSv) {}
      }
    }
    return res;
  }

  async function saveCharacterTavernHelper(ctx, item, thObj) {
    if (!item || !item.char) return false;
    var chid = Number(item.chid);
    var ch = (ctx && Array.isArray(ctx.characters) && ctx.characters[chid]) ? ctx.characters[chid] : item.char;
    if (ctx && typeof ctx.writeExtensionField === 'function') {
      try {
        await ctx.writeExtensionField(chid, 'tavern_helper', thObj);
        return true;
      } catch (eWef) {}
    }
    if (!ch.data) ch.data = {};
    if (!ch.data.extensions) ch.data.extensions = {};
    ch.data.extensions.tavern_helper = thObj;
    if (ch.json_data) {
      try {
        var jd = JSON.parse(ch.json_data);
        if (!jd.data) jd.data = {};
        if (!jd.data.extensions) jd.data.extensions = {};
        jd.data.extensions.tavern_helper = thObj;
        ch.json_data = JSON.stringify(jd);
      } catch (eJd) {}
    }
    await apiPostJson(ctx, '/api/characters/merge-attributes', {
      avatar: item.avatar,
      data: { extensions: { tavern_helper: thObj } }
    });
    return true;
  }

  async function migratePortraitAndMediaLibrary(ctx, srcItem, dstItem, chatIdPairs) {
    var stats = {
      roleAssetsMigrated: 0,
      bindingsMerged: 0,
      idbCloned: 0,
      idbMissing: 0,
      chatAssetsMigrated: 0,
      legacyScriptMerged: 0,
      savedToCard: false,
      warnings: []
    };
    if (!srcItem || !dstItem) return { stats: stats, dstKdn: null, scriptAssets: {} };

    var isSameCard = srcItem.avatar === dstItem.avatar;
    var srcLoaded = await loadFullCharacterTavernHelper(ctx, srcItem);
    var dstLoaded = isSameCard ? srcLoaded : await loadFullCharacterTavernHelper(ctx, dstItem);
    var srcTh = srcLoaded.norm;
    var dstTh = dstLoaded.norm;

    var srcKdn = (srcTh.variables && srcTh.variables.kdn_media_v2 && typeof srcTh.variables.kdn_media_v2 === 'object')
      ? srcTh.variables.kdn_media_v2
      : null;
    var dstKdnPrev = (dstTh.variables && dstTh.variables.kdn_media_v2 && typeof dstTh.variables.kdn_media_v2 === 'object')
      ? dstTh.variables.kdn_media_v2
      : {};

    var dstKdn = {
      version: 2,
      ownerId: dstItem.avatar,
      assets: (dstKdnPrev.assets && typeof dstKdnPrev.assets === 'object') ? cloneDeep(dstKdnPrev.assets) : {},
      bindings: (dstKdnPrev.bindings && typeof dstKdnPrev.bindings === 'object') ? cloneDeep(dstKdnPrev.bindings) : {},
      migrated: (dstKdnPrev.migrated && typeof dstKdnPrev.migrated === 'object') ? cloneDeep(dstKdnPrev.migrated) : {}
    };

    var chatPairMap = Object.create(null);
    (Array.isArray(chatIdPairs) ? chatIdPairs : []).forEach(function (pair) {
      if (pair && pair.oldFileId && pair.newFileId) {
        chatPairMap[String(pair.oldFileId)] = String(pair.newFileId);
      }
    });

    var db = await openMediaIdb();
    var touchedKdn = false;

    if (srcKdn && srcKdn.assets && typeof srcKdn.assets === 'object') {
      var assetIds = Object.keys(srcKdn.assets);
      for (var i = 0; i < assetIds.length; i++) {
        var aid = assetIds[i];
        var asset = srcKdn.assets[aid];
        if (!asset || typeof asset !== 'object' || asset.status === 'deleted') continue;

        var isChatScoped = !!asset.chatId;
        if (!isChatScoped) {
          if (isSameCard) continue;
          var srcKey = asset.key || ('thomas-media:v2:' + encodeURIComponent(srcItem.avatar) + ':roles:' + aid);
          var dstKey = 'thomas-media:v2:' + encodeURIComponent(dstItem.avatar) + ':roles:' + aid;
          var existedOnDst = !!dstKdn.assets[aid];
          if (!existedOnDst) {
            if (db) {
              var oldRec = await idbGetRecord(db, srcKey);
              if (oldRec) {
                var putOk = await idbPutRecord(db, dstKey, cloneIdbPayloadWithOwner(oldRec, dstItem.avatar));
                if (putOk) stats.idbCloned++;
              } else {
                stats.idbMissing++;
              }
            }
            var newRoleAsset = cloneDeep(asset);
            newRoleAsset.ownerId = dstItem.avatar;
            newRoleAsset.key = dstKey;
            dstKdn.assets[aid] = newRoleAsset;
            stats.roleAssetsMigrated++;
            touchedKdn = true;
          }
        } else {
          var mappedChatId = chatPairMap[String(asset.chatId)];
          if (!mappedChatId) continue;
          if (isSameCard && mappedChatId === String(asset.chatId)) continue;
          var newChatAssetId = aid + '-m' + Math.random().toString(36).slice(2, 6);
          while (dstKdn.assets[newChatAssetId]) {
            newChatAssetId = aid + '-m' + Math.random().toString(36).slice(2, 7);
          }
          var srcChatKey = asset.key || ('thomas-media:v2:' + encodeURIComponent(srcItem.avatar) + ':' + encodeURIComponent(asset.chatId) + ':' + aid);
          var dstChatKey = 'thomas-media:v2:' + encodeURIComponent(dstItem.avatar) + ':' + encodeURIComponent(mappedChatId) + ':' + newChatAssetId;
          if (db) {
            var oldChatRec = await idbGetRecord(db, srcChatKey);
            if (oldChatRec) {
              var chatPutOk = await idbPutRecord(db, dstChatKey, cloneIdbPayloadWithOwner(oldChatRec, dstItem.avatar));
              if (chatPutOk) stats.idbCloned++;
            } else {
              stats.idbMissing++;
            }
          }
          var newChatAsset = cloneDeep(asset);
          newChatAsset.id = newChatAssetId;
          newChatAsset.ownerId = dstItem.avatar;
          newChatAsset.chatId = mappedChatId;
          newChatAsset.key = dstChatKey;
          dstKdn.assets[newChatAssetId] = newChatAsset;
          stats.chatAssetsMigrated++;
          touchedKdn = true;
        }
      }
    }

    if (!isSameCard && srcKdn && srcKdn.bindings && typeof srcKdn.bindings === 'object') {
      Object.keys(srcKdn.bindings).forEach(function (bk) {
        var boundAssetId = srcKdn.bindings[bk];
        if (!boundAssetId) return;
        if (!dstKdn.bindings[bk]) {
          dstKdn.bindings[bk] = boundAssetId;
          stats.bindingsMerged++;
          touchedKdn = true;
        }
        if (!Object.prototype.hasOwnProperty.call(dstKdn.migrated, bk)) {
          dstKdn.migrated[bk] = true;
        }
      });
    }

    var mergedScriptAssets = {};
    if (!isSameCard) {
      var scriptIdMap = { 'ph-media-library': true, 'kaidan-note-bridge': true };
      var srcNodes = findScriptNodesByIds(srcTh.scripts, scriptIdMap, []);
      var dstNodes = findScriptNodesByIds(dstTh.scripts, scriptIdMap, []);
      ['ph-media-library', 'kaidan-note-bridge'].forEach(function (sid) {
        var sNode = srcNodes.find(function (n) { return String(n.id) === sid; });
        var targetSid = sid;
        var dNode = dstNodes.find(function (n) { return String(n.id) === sid; });
        // v1.5.1（七脚本架构兼容）：目标新卡已将独立媒体库合并至 kaidan-note-bridge，自动归口无损合并防丢图
        if (!dNode && sid === 'ph-media-library') {
          var fallbackKdn = dstNodes.find(function (n) { return String(n.id) === 'kaidan-note-bridge'; });
          if (fallbackKdn) {
            dNode = fallbackKdn;
            targetSid = 'kaidan-note-bridge';
          }
        }
        var sAssets = sNode && sNode.data && sNode.data.assets && typeof sNode.data.assets === 'object' ? sNode.data.assets : null;
        if (!sAssets || !Object.keys(sAssets).length) return;
        var baseDstAssets = mergedScriptAssets[targetSid]
          ? cloneDeep(mergedScriptAssets[targetSid])
          : ((dNode && dNode.data && dNode.data.assets && typeof dNode.data.assets === 'object')
            ? cloneDeep(dNode.data.assets)
            : {});
        var mergedHere = 0;
        Object.keys(sAssets).forEach(function (ak) {
          if (!baseDstAssets[ak] && sAssets[ak]) {
            baseDstAssets[ak] = cloneDeep(sAssets[ak]);
            mergedHere++;
          }
        });
        if (mergedHere > 0) {
          stats.legacyScriptMerged += mergedHere;
          mergedScriptAssets[targetSid] = baseDstAssets;
          if (dNode) {
            dNode.data = (dNode.data && typeof dNode.data === 'object' && !Array.isArray(dNode.data)) ? dNode.data : {};
            dNode.data.assets = baseDstAssets;
          }
        }
      });
    }

    try { if (db && typeof db.close === 'function') db.close(); } catch (eClose) {}

    if (touchedKdn) {
      if (!dstTh.variables || typeof dstTh.variables !== 'object') dstTh.variables = {};
      dstTh.variables.kdn_media_v2 = dstKdn;
    }

    if (touchedKdn || stats.legacyScriptMerged > 0) {
      try {
        stats.savedToCard = await saveCharacterTavernHelper(ctx, dstItem, dstTh);
      } catch (eSaveCard) {
        stats.warnings.push('写入目标角色卡媒体索引失败：' + (eSaveCard && eSaveCard.message ? eSaveCard.message : String(eSaveCard)));
      }
    }

    return {
      stats: stats,
      dstKdn: touchedKdn ? dstKdn : null,
      scriptAssets: mergedScriptAssets
    };
  }

  async function applyMigratedMediaLive(dstAvatar, mediaResult) {
    if (!mediaResult || (!mediaResult.dstKdn && !Object.keys(mediaResult.scriptAssets || {}).length)) return false;
    var th = getTavernHelperApi();
    if (!th || typeof th.replaceVariables !== 'function') return false;
    await new Promise(function (r) { setTimeout(r, 420); });
    var updated = false;
    try {
      if (mediaResult.dstKdn && typeof th.getVariables === 'function') {
        var curVars = Object.assign({}, th.getVariables({ type: 'character' }) || {});
        curVars.kdn_media_v2 = cloneDeep(mediaResult.dstKdn);
        th.replaceVariables(curVars, { type: 'character' });
        updated = true;
      }
    } catch (e1) {}
    var scriptAssets = mediaResult.scriptAssets || {};
    Object.keys(scriptAssets).forEach(function (sid) {
      try {
        var opt = { type: 'script', script_id: sid };
        var curSv = (typeof th.getVariables === 'function' ? th.getVariables(opt) : null) || {};
        curSv = (curSv && typeof curSv === 'object' && !Array.isArray(curSv)) ? Object.assign({}, curSv) : {};
        curSv.assets = Object.assign({}, cloneDeep(scriptAssets[sid]), curSv.assets || {});
        th.replaceVariables(curSv, opt);
        updated = true;
      } catch (e2) {}
    });
    if (updated) {
      try {
        var emit = (typeof eventEmit === 'function' ? eventEmit : null) || (hostWindow && hostWindow.eventEmit);
        if (typeof emit === 'function') emit('VARIABLE_CHANGED');
        if (hostWindow && typeof hostWindow.__shnForceRender === 'function') hostWindow.__shnForceRender();
      } catch (eEv) {}
    }
    return updated;
  }

  // ==================== 神豪星探内容全量捕获、旧世界书孤儿回捞与切卡热同步 ====================

  function isStarScoutWorldbookEntry(entry) {
    if (!entry || typeof entry !== 'object') return false;
    var name = String(entry.comment || entry.name || '').trim();
    if (entry.extra && (entry.extra.source === 'kdn_char_agent' || entry.extra.source === 'kdn_custom_opening')) return true;
    return name.indexOf('[人物] ') === 0 || name.indexOf('【开局设定】') >= 0;
  }

  function isAcuExternalImportedEntry(entry) {
    if (!entry || typeof entry !== 'object') return false;
    var name = String(entry.comment || entry.name || '').trim();
    if (!name) return false;
    return name.indexOf('外部导入-') === 0
      || name.indexOf('TavernDB-ACU-Imported') >= 0
      || name.indexOf('TavernDB-ACU-CustomExport-') >= 0;
  }

  function mergeStarScoutAgentObjects(baseObj, extraObj) {
    var out = (baseObj && typeof baseObj === 'object' && !Array.isArray(baseObj)) ? cloneDeep(baseObj) : { version: 1, characters: {}, failures: {}, ignored: {} };
    if (!out.characters || typeof out.characters !== 'object' || Array.isArray(out.characters)) out.characters = {};
    if (!out.failures || typeof out.failures !== 'object' || Array.isArray(out.failures)) out.failures = {};
    if (!out.ignored || typeof out.ignored !== 'object' || Array.isArray(out.ignored)) out.ignored = {};
    if (!extraObj || typeof extraObj !== 'object' || Array.isArray(extraObj)) return out;

    // 合并角色字典（按 updatedAt 或内容完整度择优保留，绝不丢成长记录）
    if (extraObj.characters && typeof extraObj.characters === 'object') {
      Object.keys(extraObj.characters).forEach(function (nm) {
        var inc = extraObj.characters[nm];
        if (!inc || typeof inc !== 'object') return;
        var cur = out.characters[nm];
        if (!cur || typeof cur !== 'object') {
          out.characters[nm] = cloneDeep(inc);
          return;
        }
        var curLen = String(cur.content || '').trim().length;
        var incLen = String(inc.content || '').trim().length;
        var curTs = Number(cur.updatedAt) || 0;
        var incTs = Number(inc.updatedAt) || 0;
        if ((incLen > 10 && curLen <= 10) || (incTs > curTs && incLen >= curLen)) {
          var merged = cloneDeep(inc);
          if (Array.isArray(cur.growth) && (!Array.isArray(merged.growth) || cur.growth.length > merged.growth.length)) {
            merged.growth = cloneDeep(cur.growth);
          }
          out.characters[nm] = merged;
        } else if (Array.isArray(inc.growth) && (!Array.isArray(cur.growth) || inc.growth.length > cur.growth.length)) {
          cur.growth = cloneDeep(inc.growth);
        }
      });
    }
    ['ignored', 'failures', 'assignedTraits', 'assignedCups'].forEach(function (dictKey) {
      if (extraObj[dictKey] && typeof extraObj[dictKey] === 'object' && !Array.isArray(extraObj[dictKey])) {
        if (!out[dictKey] || typeof out[dictKey] !== 'object') out[dictKey] = {};
        Object.keys(extraObj[dictKey]).forEach(function (k) {
          if (out[dictKey][k] === undefined) out[dictKey][k] = cloneDeep(extraObj[dictKey][k]);
        });
      }
    });
    ['traitPool', 'opening', 'worldview', 'races', 'raceEnabled', 'hostRace', 'worldRules', 'persona', 'difficulty', 'cashback', 'cashbackMode', 'cashbackRefresh', 'guwuMode', 'neoStoreTier', 'dsStoreTier', 'growthSkip', 'dismissedTasks', 'opportunityCue'].forEach(function (k) {
      if (out[k] === undefined && extraObj[k] !== undefined) out[k] = cloneDeep(extraObj[k]);
    });
    return out;
  }

  function countStarScoutStats(agentObj) {
    var chars = (agentObj && agentObj.characters && typeof agentObj.characters === 'object') ? Object.keys(agentObj.characters) : [];
    var growth = 0;
    chars.forEach(function (nm) {
      var c = agentObj.characters[nm];
      if (c && Array.isArray(c.growth)) growth += c.growth.length;
    });
    var ignored = (agentObj && agentObj.ignored && typeof agentObj.ignored === 'object') ? Object.keys(agentObj.ignored).length : 0;
    return { characters: chars.length, growth: growth, ignored: ignored };
  }

  function captureLiveStarScoutForChat(ctx, oldFileId, chatArr) {
    var header = (Array.isArray(chatArr) && chatArr[0] && typeof chatArr[0] === 'object') ? chatArr[0] : null;
    if (!header) return null;
    if (!header.chat_metadata || typeof header.chat_metadata !== 'object') header.chat_metadata = {};
    if (!header.chat_metadata.variables || typeof header.chat_metadata.variables !== 'object') header.chat_metadata.variables = {};
    var existing = header.chat_metadata.variables.kdn_char_agent;

    var curChatId = '';
    try { curChatId = String((typeof ctx.getCurrentChatId === 'function' ? ctx.getCurrentChatId() : ctx.chatId) || '').replace(/\.jsonl$/i, ''); } catch (e) {}
    var liveAgent = null;
    if (curChatId && curChatId === String(oldFileId || '').replace(/\.jsonl$/i, '')) {
      try {
        var th = getTavernHelperApi();
        if (th && typeof th.getVariables === 'function') {
          var cv = th.getVariables({ type: 'chat' });
          if (cv && cv.kdn_char_agent && typeof cv.kdn_char_agent === 'object') liveAgent = cv.kdn_char_agent;
        }
      } catch (eLive) {}
    }
    var merged = liveAgent ? mergeStarScoutAgentObjects(existing, liveAgent) : (existing && typeof existing === 'object' ? cloneDeep(existing) : null);
    if (merged) {
      header.chat_metadata.variables.kdn_char_agent = merged;
    }
    return merged;
  }

  async function harvestStarScoutFromWorldbook(ctx, srcWorldName, chatArr, preloadedEntries) {
    var header = (Array.isArray(chatArr) && chatArr[0] && typeof chatArr[0] === 'object') ? chatArr[0] : null;
    var recovered = 0;
    var recoveredOpening = false;
    if (!header || (!srcWorldName && !Array.isArray(preloadedEntries))) return { recovered: 0, recoveredOpening: false };
    var list = Array.isArray(preloadedEntries) ? preloadedEntries : null;
    if (!list) {
      var srcWorld = null;
      try { srcWorld = await apiPostJson(ctx, '/api/worldinfo/get', { name: srcWorldName }); } catch (e) { return { recovered: 0, recoveredOpening: false }; }
      if (!srcWorld || !srcWorld.entries) return { recovered: 0, recoveredOpening: false };
      list = Array.isArray(srcWorld.entries)
        ? srcWorld.entries
        : Object.keys(srcWorld.entries).map(function (k) { return srcWorld.entries[k]; });
    }

    if (!header.chat_metadata || typeof header.chat_metadata !== 'object') header.chat_metadata = {};
    if (!header.chat_metadata.variables || typeof header.chat_metadata.variables !== 'object') header.chat_metadata.variables = {};
    var agent = (header.chat_metadata.variables.kdn_char_agent && typeof header.chat_metadata.variables.kdn_char_agent === 'object')
      ? header.chat_metadata.variables.kdn_char_agent
      : { version: 1, characters: {}, failures: {}, ignored: {} };
    if (!agent.characters || typeof agent.characters !== 'object') agent.characters = {};

    list.forEach(function (ent) {
      if (!ent || typeof ent !== 'object') return;
      var rawName = String(ent.comment || ent.name || '').trim();
      var content = String(ent.content || '').trim();
      if (!content) return;
      if ((rawName.indexOf('【开局设定】') >= 0 || (ent.extra && ent.extra.source === 'kdn_custom_opening')) && (!agent.opening || !String(agent.opening.content || '').trim())) {
        agent.opening = { content: content, updatedAt: Date.now() };
        recoveredOpening = true;
        return;
      }
      var isScoutChar = (rawName.indexOf('[人物] ') === 0) || (ent.extra && ent.extra.source === 'kdn_char_agent');
      if (!isScoutChar) return;
      var cleanName = rawName.replace(/^\[人物\]\s*/, '').trim();
      if (!cleanName || cleanName.indexOf('【开局设定】') >= 0 || /^\[(?:族裔|世界观|难度\/法则|返现池)\]/.test(cleanName)) return;
      var existed = agent.characters[cleanName];
      if (!existed || (!String(existed.content || '').trim() && content.length > 10)) {
        var gender = /性别[:：]\s*男/.test(content) ? '男' : (/性别[:：]\s*女/.test(content) ? '女' : '女');
        var kws = Array.isArray(ent.key) ? ent.key.slice() : (Array.isArray(ent.keys) ? ent.keys.slice() : [cleanName]);
        if (kws.indexOf(cleanName) < 0) kws.unshift(cleanName);
        agent.characters[cleanName] = {
          name: cleanName,
          originalName: cleanName,
          gender: gender,
          keywords: kws,
          content: content,
          status: 'ready',
          source: 'migrated_wb',
          updatedAt: Date.now()
        };
        recovered++;
      }
    });

    if (recovered > 0 || recoveredOpening) {
      header.chat_metadata.variables.kdn_char_agent = agent;
    }
    return { recovered: recovered, recoveredOpening: recoveredOpening };
  }

  function hasMeaningfulScoutData(agentObj) {
    if (!agentObj || typeof agentObj !== 'object') return false;
    if (agentObj.characters && Object.keys(agentObj.characters).length > 0) return true;
    if (agentObj.ignored && Object.keys(agentObj.ignored).length > 0) return true;
    if (agentObj.failures && Object.keys(agentObj.failures).length > 0) return true;
    if (agentObj.assignedTraits && Object.keys(agentObj.assignedTraits).length > 0) return true;
    if (agentObj.assignedCups && Object.keys(agentObj.assignedCups).length > 0) return true;
    if (agentObj.opening && typeof agentObj.opening === 'object' && agentObj.opening.content) return true;
    if (agentObj.worldview && typeof agentObj.worldview === 'object' && agentObj.worldview.stage) return true;
    if (Array.isArray(agentObj.races) && agentObj.races.length > 0) return true;
    return false;
  }

  async function hydrateStarScoutInNewChat(agentSnapshot, opts) {
    var forceSync = !!(opts && opts.forceSync);
    var maxWaitRounds = (opts && typeof opts.maxWaitRounds === 'number' && opts.maxWaitRounds >= 0) ? opts.maxWaitRounds : 10;
    var waitIntervalMs = (opts && Number(opts.waitIntervalMs) > 0) ? Number(opts.waitIntervalMs) : 120;
    var hasData = hasMeaningfulScoutData(agentSnapshot);
    if (!hasData && !forceSync) {
      return { synced: false, reason: '无星探数据' };
    }
    var th = getTavernHelperApi();
    if (hasData && th && typeof th.getVariables === 'function' && typeof th.replaceVariables === 'function') {
      try {
        var curVars = th.getVariables({ type: 'chat' }) || {};
        if (typeof curVars !== 'object' || Array.isArray(curVars)) curVars = {};
        curVars.kdn_char_agent = mergeStarScoutAgentObjects(curVars.kdn_char_agent, agentSnapshot);
        await th.replaceVariables(curVars, { type: 'chat' });
      } catch (eVar) {}
    }
    // 兼容减负轻卡异步拉取 phone/index.js，按卡片类型等待 __kdnCharAgent 挂载并触发 syncWorldbook()
    var bridge = (hostWindow && hostWindow.__kdnCharAgent) || (helperWindow && helperWindow.__kdnCharAgent) || null;
    for (var i = 0; i < maxWaitRounds && !(bridge && typeof bridge.syncWorldbook === 'function'); i++) {
      await new Promise(function (r) { setTimeout(r, waitIntervalMs); });
      bridge = (hostWindow && hostWindow.__kdnCharAgent) || (helperWindow && helperWindow.__kdnCharAgent) || null;
    }
    if (bridge) {
      try { if (typeof bridge.invalidateProfileCache === 'function') bridge.invalidateProfileCache(); } catch (e0) {}
      if (typeof bridge.syncWorldbook === 'function') {
        try {
          await bridge.syncWorldbook();
          return { synced: true, method: hasData ? 'replaceVariables + __kdnCharAgent.syncWorldbook' : '__kdnCharAgent.syncWorldbook' };
        } catch (eSync) {
          return { synced: false, reason: 'syncWorldbook 异常：' + (eSync && eSync.message ? eSync.message : String(eSync)) };
        }
      }
    }
    return { synced: false, reason: '已写入会话变量与目标主世界书（待小手机脚本就绪后将自动二次同步）' };
  }

  async function syncAcuExternalWorldbook(ctx, srcWorldName, dstWorldName, includeStarScout) {
    if (!srcWorldName || !dstWorldName || srcWorldName === dstWorldName) {
      return { copied: 0, skipped: 0, reason: !srcWorldName || !dstWorldName ? '未绑定主世界书' : '同世界书无需合并' };
    }
    var srcWorld = await apiPostJson(ctx, '/api/worldinfo/get', { name: srcWorldName });
    var dstWorld = await apiPostJson(ctx, '/api/worldinfo/get', { name: dstWorldName });
    if (!srcWorld || !srcWorld.entries || !dstWorld || !dstWorld.entries) {
      return { copied: 0, skipped: 0, reason: '世界书数据读取为空' };
    }

    var srcEntriesObj = srcWorld.entries;
    var srcList = Array.isArray(srcEntriesObj)
      ? srcEntriesObj
      : Object.keys(srcEntriesObj).map(function (k) { return srcEntriesObj[k]; });

    var importables = srcList.filter(function (ent) {
      return isAcuExternalImportedEntry(ent) || (includeStarScout !== false && isStarScoutWorldbookEntry(ent));
    });
    if (!importables.length) {
      return { copied: 0, skipped: 0, reason: '旧卡无外部导入或星探条目' };
    }

    var dstIsArray = Array.isArray(dstWorld.entries);
    var dstList = dstIsArray
      ? dstWorld.entries
      : Object.keys(dstWorld.entries).map(function (k) { return dstWorld.entries[k]; });

    var normComment = function (s) {
      return String(s || '').replace(/^\[mvu_(?:plot|update)\]\s*/i, '').trim();
    };
    var existingComments = Object.create(null);
    var maxUid = 0;
    dstList.forEach(function (e) {
      if (!e || typeof e !== 'object') return;
      var c = normComment(e.comment || e.name);
      if (c) existingComments[c] = true;
      var u = Number(e.uid);
      if (Number.isFinite(u) && u > maxUid) maxUid = u;
    });

    var copied = 0;
    var skipped = 0;
    importables.forEach(function (entry) {
      var c = normComment(entry.comment || entry.name);
      if (!c || existingComments[c]) {
        skipped++;
        return;
      }
      maxUid++;
      var copyEntry = cloneDeep(entry);
      copyEntry.uid = maxUid;
      if (dstIsArray) dstWorld.entries.push(copyEntry);
      else dstWorld.entries[String(maxUid)] = copyEntry;
      existingComments[c] = true;
      copied++;
    });

    if (copied > 0) {
      await apiPostJson(ctx, '/api/worldinfo/edit', {
        name: dstWorldName,
        data: dstWorld
      });
    }
    return { copied: copied, skipped: skipped, reason: 'ok' };
  }

  // ==================== v1.5.0 减负轻卡全兼容：按世界观自动拉齐云端世界书 + 精确切换 + 回读硬核验 ====================

  var SHN_WB_PACK_VERSION = 'v2.0.1';
  var SHN_WB_PACK_MIRRORS = [
    'https://gcore.jsdelivr.net/gh/yizichen123/shenhaojiaoben@' + SHN_WB_PACK_VERSION + '/worldbooks/',
    'https://testingcf.jsdelivr.net/gh/yizichen123/shenhaojiaoben@' + SHN_WB_PACK_VERSION + '/worldbooks/'
  ];
  var SHN_WB_PACK_META = {
    douluo: {
      label: '斗罗大陆扩展世界书',
      expectedCount: 130,
      anchors: ['斗罗 · NPC修炼与魂兽MVU更新规则（在场斗罗配置）', '斗罗 · 修炼体系（原装1~100级公式与独立时间戳）']
    },
    fanfic: {
      label: '同人角色扩展世界书',
      expectedCount: 54,
      anchors: ['【同人世界观与角色总纲】', '[同人] 冷清秋', '[同人] 华雪凝']
    },
    races: {
      label: '异界族裔扩展世界书',
      expectedCount: 31,
      anchors: ['族裔共居总则', '族裔 · 呈现引擎']
    },
    desert_stalker: {
      label: '沙漠潜行者扩展世界书',
      expectedCount: 40,
      anchors: ['世界观 · 沙漠潜行者 · 废土埃及', 'NPC生成 · 沙漠潜行者 · 废土埃及']
    }
  };
  var SHN_STAGES = [
    { id: 'modern', name: '现实平行都市', shortName: '现实都市', isUrban: true },
    { id: 'huaguo', name: '架空华国 · 门阀暗流', shortName: '架空华国', isUrban: true },
    { id: 'xiuxian', name: '诸天灵汐 · 修仙百态', shortName: '诸天修仙', isUrban: false },
    { id: 'cyberpunk', name: '霓虹义体 · 赛博巨企', shortName: '赛博巨企', isUrban: false },
    { id: 'kaidan', name: '里界回响 · 都市怪谈', shortName: '都市怪谈', isUrban: true },
    { id: 'wasteland', name: '红月余烬 · 末世废土', shortName: '末世废土', isUrban: false },
    { id: 'fantasy', name: '魔导王国 · 剑与魔法', shortName: '剑与魔法', isUrban: false },
    { id: 'retro', name: '黄金千禧 · 复古风华', shortName: '黄金千禧', isUrban: false },
    { id: 'steampunk', name: '维多利亚 · 蒸汽克系', shortName: '蒸汽克系', isUrban: false },
    { id: 'interstellar', name: '星际帝国 · 机甲星海', shortName: '星际机甲', isUrban: false },
    { id: 'infinite', name: '无限轮回 · 主神试炼', shortName: '无限试炼', isUrban: false },
    { id: 'ancient', name: '架空古朝 · 皇权江湖', shortName: '架空古朝', isUrban: false },
    { id: 'neolithic', name: '文明初曙 · 史前部落', shortName: '史前部落', isUrban: false },
    { id: 'desert_stalker', name: '沙漠潜行者 · 废土埃及', shortName: '沙漠潜行者', isUrban: false },
    { id: 'academy', name: '青春学园 · 异能学院', shortName: '青春学园', isUrban: true },
    { id: 'douluo', name: '斗罗大陆 · 武魂纪元', shortName: '斗罗大陆', isUrban: false }
  ];
  var SHN_STAGE_BY_ID = Object.create(null);
  var SHN_STAGE_BY_NAME = Object.create(null);
  SHN_STAGES.forEach(function (st) {
    SHN_STAGE_BY_ID[st.id] = st;
    SHN_STAGE_BY_NAME[st.name] = st;
  });
  var SHN_RACES_MAP = {
    mao: '猫裔', quan: '犬裔', hu: '狐裔', tu: '兔裔', she: '蛇裔',
    yu: '羽裔', jiao: '角裔', cao: '草木裔', qi: '器物裔', shui: '水裔',
    you: '幽灵', shen: '神裔', mo: '魔裔', xue: '血族'
  };
  var SHN_RACE_LOOKUP = Object.create(null);
  Object.keys(SHN_RACES_MAP).forEach(function (k) {
    SHN_RACE_LOOKUP[SHN_RACES_MAP[k]] = k;
    SHN_RACE_LOOKUP[k] = k;
  });
  var SHN_DIFF_BY_ENTRY = {
    '难度 · 休闲模式': 'casual',
    '难度 · 普通模式': 'normal',
    '难度 · 困难模式': 'hard',
    '难度 · 极限模式': 'extreme'
  };
  var SHN_RULE_BY_ENTRY = {
    '法则 · 天命狩猎（反派视角）': 'villain',
    '法则 · 幕后操盘（多重马甲）': 'mastermind',
    '法则 · 欢愉至上（色色社会）': 'pleasure',
    '法则 · 修罗场（宿命纠葛）': 'shura',
    '法则 · 体质共鸣（信息素躁动）': 'pheromone',
    '法则 · 灾变倒计时（前夜囤货）': 'countdown',
    '法则 · 规则怪谈（暗影禁忌）': 'anomaly_rule',
    '法则 · 女主尊权（逆位秩序）': 'matriarchy'
  };
  var SHN_RULE_RES = [
    { id: 'villain', re: /天命狩猎|反派/ },
    { id: 'mastermind', re: /幕后操盘|马甲/ },
    { id: 'pleasure', re: /欢愉至上|色色社会/ },
    { id: 'shura', re: /修罗场|宿命纠葛/ },
    { id: 'pheromone', re: /体质共鸣|信息素/ },
    { id: 'countdown', re: /灾变倒计时|灾变倒数|前夜囤货/ },
    { id: 'anomaly_rule', re: /规则怪谈|暗影禁忌|规则禁忌/ },
    { id: 'matriarchy', re: /女主尊权|逆位秩序/ }
  ];
  var SHN_GUWU_REMOVED_STAGES = { modern: 1, retro: 1, ancient: 1, neolithic: 1, desert_stalker: 1, steampunk: 1 };
  var SHN_TONGREN_ALLOWED_STAGES = { modern: 1, huaguo: 1 };
  var SHN_NO_GUWU_OVERRIDE_STAGES = { modern: 1, retro: 1, huaguo: 1 };
  var SHN_STAGE_REALM_WB = {
    xiuxian: '境界体系 · 诸天修仙',
    fantasy: '境界体系 · 剑与魔法',
    cyberpunk: '境界体系 · 赛博巨企',
    kaidan: '境界体系 · 都市怪谈',
    wasteland: '境界体系 · 末世废土',
    interstellar: '境界体系 · 星际机甲',
    infinite: '境界体系 · 无限轮回',
    academy: '境界体系 · 青春学园',
    douluo: '境界体系 · 斗罗武魂',
    desert_stalker: '境界体系 · 沙漠潜行者'
  };
  var SHN_REALM_WB_SET = Object.create(null);
  Object.keys(SHN_STAGE_REALM_WB).forEach(function (k) { SHN_REALM_WB_SET[SHN_STAGE_REALM_WB[k]] = 1; });
  var SHN_CURRENCY_TO_STAGE = {
    DL_GOLD: 'douluo', DL_SILVER: 'douluo', DL_COPPER: 'douluo',
    DS_GOLD: 'desert_stalker', DS_SILVER: 'desert_stalker', DS_COPPER: 'desert_stalker',
    NE_SHELL: 'neolithic', NE_SALT: 'neolithic', NE_GRAIN: 'neolithic', NE_JADE: 'neolithic',
    LS_LOW: 'xiuxian', LS_MID: 'xiuxian', LS_HIGH: 'xiuxian', LS_TOP: 'xiuxian', XX_TAEL: 'xiuxian', XX_COPPER: 'xiuxian',
    FN_GOLD: 'fantasy', FN_SILVER: 'fantasy', FN_COPPER: 'fantasy', FN_CRYSTAL: 'fantasy',
    AN_TAEL: 'ancient', AN_GOLD: 'ancient', AN_GUAN: 'ancient', AN_WEN: 'ancient',
    SP_GBP: 'steampunk', SP_SHIL: 'steampunk', SP_PENCE: 'steampunk', SP_MITHRIL: 'steampunk',
    WL_EP: 'wasteland', WL_CORE1: 'wasteland', WL_CORE2: 'wasteland', WL_CAP: 'wasteland',
    CP_CRED: 'cyberpunk', CP_KCRED: 'cyberpunk', CP_CORP: 'cyberpunk',
    IS_CRED: 'interstellar', IS_KCRED: 'interstellar', IS_GEM: 'interstellar',
    IN_RP: 'infinite', IN_D: 'infinite', IN_C: 'infinite', IN_B: 'infinite'
  };
  var SHN_CLOUD_CORE_MODULES = [
    { id: 'sc01_schema', name: '结构新 (MVU Schema)' },
    { id: 'sc03_migration', name: '变量树迁移' },
    { id: 'sc04_narrative', name: '叙事调度计数' },
    { id: 'sc05_cycle', name: '生理周期调度' },
    { id: 'sc06_affinity_clamp', name: '数值夹取' },
    { id: 'sc07_reputation', name: '名望舆论调度' },
    { id: 'sc08_phone', name: '小手机/平板' },
    { id: 'sc09_media_library', name: '媒体库' },
    { id: 'sc10_dialog_bubbles', name: '正文对话气泡' },
    { id: 'sc11_world_runtime', name: '世界运行调度' },
    { id: 'sc12_business', name: '经营调度' },
    { id: 'sc13_delegation', name: '委派任务调度' },
    { id: 'sc14_economy', name: '神豪经济' },
    { id: 'sc15_card_widgets', name: '正文卡片美化' },
    { id: 'sc16_scout_jailbreak', name: '星探破限增强' },
    { id: 'sc19_char_lock', name: '角色外貌锁定' }
  ];
  var _shnCloudPackMemCache = Object.create(null);

  function normWbEntryName(entryOrStr) {
    var raw = typeof entryOrStr === 'string'
      ? entryOrStr
      : String((entryOrStr && (entryOrStr.comment || entryOrStr.name)) || '');
    return raw.replace(/\[mvu_(?:plot|update)\]\s*/gi, '').trim();
  }

  function isEntryEnabled(ent) {
    if (!ent || typeof ent !== 'object') return false;
    if (typeof ent.disable === 'boolean') return !ent.disable;
    if (typeof ent.enabled === 'boolean') return ent.enabled;
    return true;
  }

  function getRequiredCoreEntries(stage) {
    var st = SHN_STAGE_BY_ID[stage] || SHN_STAGES[0];
    var req = ['基础世界观', '变量更新规则', '变量输出格式', '世界观 · ' + st.name, 'NPC生成 · ' + st.name];
    if (st.id !== 'modern') req.push('金融 · ' + st.name);
    if (SHN_STAGE_REALM_WB[st.id]) req.push(SHN_STAGE_REALM_WB[st.id]);
    if (st.id === 'ancient') {
      req.push('古朝 · 盛唐舆图与十五道风物', '古朝 · 盛唐官制品级、权力与俸禄', '古朝 · 官声清议与坊间流言', '古朝 · 宫闱恩宠与后宫生态');
    } else if (st.id === 'neolithic') {
      req.push('史前 · 大荒四域舆图与四季物候', '史前 · 盐贝粮玉价锚与大集物价', '史前 · 母系氏族礼俗与对偶婚制');
    }
    return req;
  }

  function getRequiredCloudModules(stage) {
    var list = SHN_CLOUD_CORE_MODULES.slice();
    if (stage === 'ancient') list.push({ id: 'sc17_ancient_atlas', name: '盛唐舆图与皇城后宫' });
    if (stage === 'modern') list.push({ id: 'sc18_earth_map', name: '都市地图' });
    return list;
  }

  function parseOpeningSwitches(openingText) {
    var out = {
      同人模式: '关闭',
      古武体系: '开启',
      世界舞台: 'modern',
      启用族裔: [],
      返现模式: 'classic',
      返现刷新: 'daily',
      世界难度: 'normal',
      叠加法则: [],
      合理性审查: '关闭',
      史前商城科技: 'mild',
      潜行者商城科技: 'tech',
      _hasExplicitStage: false,
      _hasExplicitFanfic: false,
      _hasExplicitRaces: false,
      _hasExplicitGuwu: false
    };
    var lines = String(openingText || '').split(/\r?\n/);
    function lastVal(keys) {
      for (var r = lines.length - 1; r >= 0; r--) {
        var line = lines[r].trim();
        for (var i = 0; i < keys.length; i++) {
          var k = keys[i];
          if (line.indexOf(k + ':') === 0 || line.indexOf(k + '：') === 0) {
            return line.slice(k.length + 1).trim();
          }
        }
      }
      return '';
    }
    var tr = lastVal(['同人模式']);
    if (tr === '开启' || tr === '关闭') { out.同人模式 = tr; out._hasExplicitFanfic = true; }
    var gw = lastVal(['古武体系']);
    if (gw === '开启' || gw === '关闭') { out.古武体系 = gw; out._hasExplicitGuwu = true; }
    var stRaw = lastVal(['世界观', '世界舞台']);
    if (stRaw) {
      for (var si = 0; si < SHN_STAGES.length; si++) {
        var st = SHN_STAGES[si];
        if (stRaw === st.id || stRaw === st.name || stRaw === st.shortName || stRaw.indexOf(st.name) >= 0) {
          out.世界舞台 = st.id;
          out._hasExplicitStage = true;
          break;
        }
      }
    }
    if (out._hasExplicitStage && SHN_GUWU_REMOVED_STAGES[out.世界舞台]) out.古武体系 = '关闭';
    if (out._hasExplicitStage && !SHN_TONGREN_ALLOWED_STAGES[out.世界舞台]) out.同人模式 = '关闭';
    var rc = lastVal(['族裔共居', '共居族裔', '启用族裔']);
    if (rc) {
      out._hasExplicitRaces = true;
      if (rc !== '无' && rc !== '关闭') {
        rc.split(/[、,，\s]+/).forEach(function (tok) {
          var rid = SHN_RACE_LOOKUP[tok.trim()];
          if (rid && out.启用族裔.indexOf(rid) < 0) out.启用族裔.push(rid);
        });
      }
    }
    var cb = lastVal(['返现模式', '返现机制']);
    if (cb) {
      if (/豪赌|高风险|prob_high/.test(cb)) out.返现模式 = 'prob_high';
      else if (/稳健|prob_low/.test(cb)) out.返现模式 = 'prob_low';
      else if (/标准|概率|prob_normal/.test(cb)) out.返现模式 = 'prob_normal';
      else if (/经典|classic/.test(cb)) out.返现模式 = 'classic';
      if (/按次|每次|per_order/.test(cb)) out.返现刷新 = 'per_order';
    }
    var cbr = lastVal(['返现刷新']);
    if (cbr && /按次|每次|per_order/.test(cbr)) out.返现刷新 = 'per_order';
    var df = lastVal(['世界难度', '难度等级']);
    if (df) {
      if (/休闲|casual/.test(df)) out.世界难度 = 'casual';
      else if (/困难|hard/.test(df)) out.世界难度 = 'hard';
      else if (/极限|extreme/.test(df)) out.世界难度 = 'extreme';
      else out.世界难度 = 'normal';
    }
    var rl = lastVal(['叠加法则', '玩法法则', '特殊法则']);
    if (rl && rl !== '无' && rl !== '关闭') {
      var seenRule = Object.create(null);
      SHN_RULE_RES.forEach(function (item) {
        if (item.re.test(rl) && !seenRule[item.id]) {
          seenRule[item.id] = 1;
          out.叠加法则.push(item.id);
        }
      });
    }
    var la = lastVal(['合理性审查']);
    if (la === '开启' || /启用/.test(la)) out.合理性审查 = '开启';
    var ns = lastVal(['史前商城科技', '天赐秘藏科技']);
    if (ns) {
      if (/pure|写实|纯考据/.test(ns)) out.史前商城科技 = 'pure';
      else if (/modern|现代|全开/.test(ns)) out.史前商城科技 = 'modern';
      else if (/mild|微跨|平衡/.test(ns)) out.史前商城科技 = 'mild';
    }
    var ds = lastVal(['潜行者商城科技', '沙漠商城科技']);
    if (ds) {
      if (/miracle|神迹|文明重塑|全开/.test(ds)) out.潜行者商城科技 = 'miracle';
      else if (/relic|奇物|共鸣|禁区/.test(ds)) out.潜行者商城科技 = 'relic';
      else if (/pure|写实|纯原味|硬核/.test(ds)) out.潜行者商城科技 = 'pure';
      else if (/tech|军工|遗迹|平衡/.test(ds)) out.潜行者商城科技 = 'tech';
    }
    return out;
  }

  function extractLatestStatDataFromChat(chatArr) {
    if (!Array.isArray(chatArr)) return null;
    for (var i = chatArr.length - 1; i >= 0; i--) {
      var m = chatArr[i];
      if (!m || typeof m !== 'object') continue;
      var sw = Number(m.swipe_id) || 0;
      var v = Array.isArray(m.variables)
        ? (m.variables[sw] || m.variables[0])
        : (m.variables && typeof m.variables === 'object' ? m.variables : null);
      if (v && v.stat_data && typeof v.stat_data === 'object') return v.stat_data;
    }
    return null;
  }

  function detectChatWorldviewProfile(chatArr, srcWorldEntries) {
    var sources = [];
    var header = (Array.isArray(chatArr) && chatArr[0] && typeof chatArr[0] === 'object') ? chatArr[0] : null;
    var agent = (header && header.chat_metadata && header.chat_metadata.variables && header.chat_metadata.variables.kdn_char_agent && typeof header.chat_metadata.variables.kdn_char_agent === 'object')
      ? header.chat_metadata.variables.kdn_char_agent
      : null;

    var openingContent = (agent && agent.opening && typeof agent.opening.content === 'string') ? agent.opening.content : '';
    if (!openingContent && Array.isArray(chatArr)) {
      for (var ui = 1; ui < Math.min(chatArr.length, 6); ui++) {
        var um = chatArr[ui];
        if (um && um.is_user && typeof um.mes === 'string' && /(?:世界观|世界舞台|同人模式|族裔共居)[:：]/.test(um.mes)) {
          openingContent = um.mes;
          sources.push('floor1_user_opening');
          break;
        }
      }
    } else if (openingContent) {
      sources.push('kdn_char_agent.opening');
    }

    var sw = parseOpeningSwitches(openingContent);
    var stage = sw._hasExplicitStage ? sw.世界舞台 : '';
    var fanficEnabled = sw._hasExplicitFanfic ? (sw.同人模式 === '开启') : false;
    var races = sw.启用族裔.slice();
    var raceEnabled = true;
    var guwuMode = sw._hasExplicitGuwu ? sw.古武体系 : '';
    var difficulty = sw.世界难度;
    var cashbackMode = sw.返现模式;
    var cashbackRefresh = sw.返现刷新;
    var rules = sw.叠加法则.slice();
    var logicAudit = sw.合理性审查;
    var neoStoreTier = sw.史前商城科技;
    var dsStoreTier = sw.潜行者商城科技;
    var persona = (agent && typeof agent.persona === 'string') ? agent.persona : '';
    var takenDsChars = Object.create(null);

    if (agent) {
      if (agent.worldview && typeof agent.worldview.stage === 'string' && SHN_STAGE_BY_ID[agent.worldview.stage]) {
        stage = agent.worldview.stage;
        sources.push('kdn_char_agent.worldview');
      }
      if (agent.worldview && Array.isArray(agent.worldview.rules)) rules = agent.worldview.rules.slice();
      if (Array.isArray(agent.worldRules)) rules = agent.worldRules.slice();
      if (agent.raceEnabled === false) {
        raceEnabled = false;
        races = [];
      } else if (Array.isArray(agent.races) && agent.races.length > 0) {
        races = agent.races.map(function (r) { return SHN_RACE_LOOKUP[String(r || '').trim()] || ''; }).filter(Boolean);
        sources.push('kdn_char_agent.races');
      }
      if (agent.cashback && agent.cashback.mode) cashbackMode = agent.cashback.mode;
      else if (agent.cashbackMode) cashbackMode = agent.cashbackMode;
      if (agent.cashback && agent.cashback.refresh) cashbackRefresh = agent.cashback.refresh;
      else if (agent.cashbackRefresh) cashbackRefresh = agent.cashbackRefresh;
      if (agent.difficulty) difficulty = agent.difficulty;
      if (agent.neoStoreTier === 'pure' || agent.neoStoreTier === 'mild' || agent.neoStoreTier === 'modern') neoStoreTier = agent.neoStoreTier;
      if (agent.dsStoreTier === 'pure' || agent.dsStoreTier === 'tech' || agent.dsStoreTier === 'relic' || agent.dsStoreTier === 'miracle') dsStoreTier = agent.dsStoreTier;
      if (agent.guwuMode === '开启' || agent.guwuMode === '关闭') guwuMode = agent.guwuMode;
      if (agent.characters && typeof agent.characters === 'object') {
        Object.keys(agent.characters).forEach(function (k) {
          var rec = agent.characters[k];
          if (!rec) return;
          takenDsChars[String(k || '').trim()] = 1;
          if (rec.name) takenDsChars[String(rec.name).trim()] = 1;
          if (rec.originalName) takenDsChars[String(rec.originalName).trim()] = 1;
        });
      }
    }

    // 3. 最新楼层 stat_data 兜底识别（覆盖老版 v1.7.x 未写 kdn_char_agent.worldview 的存档）
    var latestStat = extractLatestStatDataFromChat(chatArr);
    if (!stage && latestStat) {
      var hasDouluo = (latestStat.斗罗修炼 && typeof latestStat.斗罗修炼 === 'object' && Object.keys(latestStat.斗罗修炼).length > 0);
      if (!hasDouluo) {
        ['当前在场互动女性', '女性角色档案', '男性角色档案'].forEach(function (rk) {
          var dict = latestStat[rk];
          if (!dict || typeof dict !== 'object') return;
          Object.keys(dict).forEach(function (nm) {
            var rObj = dict[nm];
            if (rObj && rObj.斗罗配置 && typeof rObj.斗罗配置 === 'object' && Object.keys(rObj.斗罗配置).length > 0) hasDouluo = true;
          });
        });
      }
      if (hasDouluo) {
        stage = 'douluo';
        sources.push('stat_data.douluo');
      } else if (latestStat.皇城后宫 && typeof latestStat.皇城后宫 === 'object' && Object.keys(latestStat.皇城后宫).length > 0) {
        stage = 'ancient';
        sources.push('stat_data.ancient');
      } else if (latestStat.神豪规则 && typeof latestStat.神豪规则.显示币种 === 'string' && SHN_CURRENCY_TO_STAGE[latestStat.神豪规则.显示币种]) {
        stage = SHN_CURRENCY_TO_STAGE[latestStat.神豪规则.显示币种];
        sources.push('stat_data.currency:' + latestStat.神豪规则.显示币种);
      } else if (typeof latestStat.时间 === 'string' && /泽塔/.test(latestStat.时间)) {
        stage = 'desert_stalker';
        sources.push('stat_data.time:zeta');
      }
    }

    // 4. 旧卡世界书启用条目兜底识别（仅在上方未明确指定时补充，避免跨聊污染）
    if (Array.isArray(srcWorldEntries) && srcWorldEntries.length) {
      var wbStages = [];
      var wbHasFanfic = false;
      var wbRaces = [];
      srcWorldEntries.forEach(function (ent) {
        if (!isEntryEnabled(ent)) return;
        var nm = normWbEntryName(ent);
        if (!nm) return;
        if (nm.indexOf('世界观 · ') === 0) {
          var stObj = SHN_STAGE_BY_NAME[nm.slice(6).trim()];
          if (stObj && wbStages.indexOf(stObj.id) < 0) wbStages.push(stObj.id);
        } else if (nm === '【同人世界观与角色总纲】' || nm.indexOf('[同人] ') === 0) {
          wbHasFanfic = true;
        } else if (nm.indexOf('族裔 · ') === 0 && nm !== '族裔 · 呈现引擎') {
          var rid = SHN_RACE_LOOKUP[nm.slice(5).trim()];
          if (rid && wbRaces.indexOf(rid) < 0) wbRaces.push(rid);
        }
      });
      if (!stage && wbStages.length === 1) {
        stage = wbStages[0];
        sources.push('src_worldbook.stage');
      } else if (!stage && wbStages.length > 1) {
        var nonModern = wbStages.filter(function (id) { return id !== 'modern'; });
        if (nonModern.length === 1) {
          stage = nonModern[0];
          sources.push('src_worldbook.stage');
        }
      }
      if (!sw._hasExplicitFanfic && wbHasFanfic) {
        fanficEnabled = true;
        sources.push('src_worldbook.fanfic');
      }
      if (!sw._hasExplicitRaces && raceEnabled && !races.length && wbRaces.length) {
        races = wbRaces;
        sources.push('src_worldbook.races');
      }
    }

    if (!stage || !SHN_STAGE_BY_ID[stage]) stage = 'modern';
    var stageMeta = SHN_STAGE_BY_ID[stage];
    if (SHN_GUWU_REMOVED_STAGES[stage]) guwuMode = '关闭';
    else if (guwuMode !== '开启' && guwuMode !== '关闭') guwuMode = '开启';
    if (!SHN_TONGREN_ALLOWED_STAGES[stage]) fanficEnabled = false;

    var uniqRaces = [];
    if (raceEnabled) {
      races.forEach(function (r) {
        if (SHN_RACES_MAP[r] && uniqRaces.indexOf(r) < 0) uniqRaces.push(r);
      });
    }

    var neededPacks = [];
    if (stage === 'douluo') neededPacks.push('douluo');
    if (stage === 'desert_stalker') neededPacks.push('desert_stalker');
    if (fanficEnabled) neededPacks.push('fanfic');
    if (uniqRaces.length > 0) neededPacks.push('races');

    return {
      stage: stage,
      stageName: stageMeta.name,
      stageShortName: stageMeta.shortName,
      isUrban: !!stageMeta.isUrban,
      fanficEnabled: !!fanficEnabled,
      races: uniqRaces,
      raceEnabled: raceEnabled,
      guwuMode: guwuMode,
      difficulty: difficulty,
      cashbackMode: cashbackMode,
      cashbackRefresh: cashbackRefresh,
      rules: rules,
      logicAudit: logicAudit,
      neoStoreTier: neoStoreTier,
      dsStoreTier: dsStoreTier,
      persona: persona,
      openingContent: openingContent,
      takenDsChars: takenDsChars,
      neededPacks: neededPacks,
      detectionSources: sources
    };
  }

  function backfillAgentWorldviewInChat(chatArr, profile) {
    if (!Array.isArray(chatArr) || !chatArr[0] || !profile) return false;
    var header = chatArr[0];
    if (!header.chat_metadata || typeof header.chat_metadata !== 'object') header.chat_metadata = {};
    if (!header.chat_metadata.variables || typeof header.chat_metadata.variables !== 'object') header.chat_metadata.variables = {};
    var agent = header.chat_metadata.variables.kdn_char_agent;
    var needWrite = false;
    if (!agent || typeof agent !== 'object' || Array.isArray(agent)) {
      if (profile.stage === 'modern' && !profile.fanficEnabled && !profile.races.length && !profile.openingContent) {
        return false;
      }
      agent = { version: 1, characters: {}, failures: {}, ignored: {} };
      needWrite = true;
    }
    if (!agent.worldview || typeof agent.worldview !== 'object' || !agent.worldview.stage) {
      if (profile.stage && (profile.stage !== 'modern' || needWrite || (agent.worldview && typeof agent.worldview === 'object'))) {
        agent.worldview = Object.assign({}, agent.worldview || {}, { stage: profile.stage, rules: Array.isArray(profile.rules) ? profile.rules.slice() : [] });
        needWrite = true;
      }
    }
    if (profile.races.length > 0 && (!Array.isArray(agent.races) || !agent.races.length) && agent.raceEnabled !== false) {
      agent.races = profile.races.slice();
      agent.raceEnabled = true;
      needWrite = true;
    }
    if (profile.openingContent && (!agent.opening || !String(agent.opening.content || '').trim())) {
      agent.opening = { content: profile.openingContent, updatedAt: Date.now() };
      needWrite = true;
    }
    if (needWrite) header.chat_metadata.variables.kdn_char_agent = agent;
    return needWrite;
  }

  function desiredWorldbookEntryState(cleanName, profile) {
    var st = SHN_STAGE_BY_ID[profile.stage] || SHN_STAGES[0];
    var g = st.id;
    var p = !!SHN_TONGREN_ALLOWED_STAGES[g] && !!profile.fanficEnabled;
    var h = !!SHN_GUWU_REMOVED_STAGES[g];
    var v = !h && profile.guwuMode === '开启';
    var y = g === 'huaguo';
    var k = SHN_STAGE_REALM_WB[g] || '';
    var w = Array.isArray(profile.races) && profile.races.length > 0;
    var raceNames = Object.create(null);
    (profile.races || []).forEach(function (rid) { if (SHN_RACES_MAP[rid]) raceNames[SHN_RACES_MAP[rid]] = 1; });
    var x = profile.cashbackMode !== 'classic';
    var M = profile.difficulty || 'normal';
    var rules = Array.isArray(profile.rules) ? profile.rules : [];
    var C = profile.logicAudit === '开启';
    var NT = { pure: '史前商城 · 写实史前顶配', mild: '史前商城 · 微跨时代降维', modern: '史前商城 · 现代降维好物' };
    var N = NT[profile.neoStoreTier] ? profile.neoStoreTier : 'mild';
    var DT = { pure: '潜行者商城 · 废土写实顶配', tech: '潜行者商城 · 旧日遗迹军工', relic: '潜行者商城 · 禁区奇物共鸣', miracle: '潜行者商城 · 文明重塑神迹' };
    var DS = DT[profile.dsStoreTier] ? profile.dsStoreTier : 'tech';

    if (cleanName === '【同人世界观与角色总纲】' || cleanName.indexOf('[同人] ') === 0) return p;
    if (cleanName === '古武境界体系' || cleanName === '角色境界初始表' || cleanName === '【古武境界字段规则】' || cleanName === '古武境界字段规则') return !(!y || !v);
    if (cleanName === '【无古武·纯现实都市降维覆写律】') return !(!SHN_NO_GUWU_OVERRIDE_STAGES[g] || v);
    if (cleanName === '境界体系 · 沙漠潜行者') return g === 'desert_stalker';
    if (SHN_REALM_WB_SET[cleanName]) return !(!k || cleanName !== k || !v);
    if (cleanName.indexOf('世界观 · ') === 0) return cleanName.slice(6) === st.name;
    if (cleanName.indexOf('NPC生成 · ') === 0) return cleanName.slice(8) === st.name;
    if (cleanName.indexOf('斗罗 · ') === 0) return g === 'douluo';
    if (cleanName.indexOf('古朝 · ') === 0) return g === 'ancient';
    if (cleanName.indexOf('史前 · ') === 0) return g === 'neolithic';
    if (cleanName.indexOf('史前商城 · ') === 0) return g === 'neolithic' && cleanName === NT[N];
    if (cleanName.indexOf('潜行者 · 人物·') === 0) {
      if (g !== 'desert_stalker') return false;
      var bn = cleanName.slice('潜行者 · 人物·'.length).trim();
      if (bn && profile.takenDsChars && profile.takenDsChars[bn]) return false;
      return true;
    }
    if (cleanName.indexOf('潜行者 · ') === 0) return g === 'desert_stalker';
    if (cleanName.indexOf('潜行者商城 · ') === 0) return g === 'desert_stalker' && cleanName === DT[DS];
    if (cleanName.indexOf('金融 · ') === 0) return cleanName.slice(5) === st.name;
    if (cleanName === '族裔共居总则' || cleanName === '族裔社会志') return !(!w || !st.isUrban);
    if (cleanName === '族裔 · 呈现引擎') return w;
    if (cleanName.indexOf('族裔 · ') === 0) return !!raceNames[cleanName.slice(5)];
    if (cleanName.indexOf('族裔志 · ') === 0) return !(!st.isUrban || !raceNames[cleanName.slice(6)]);
    if (cleanName === '玩法 · 概率返现与负债机制' || cleanName === '玩法 · 红颜气运与赐福窗口' || cleanName === '玩法 · 商业帝国与实业现金流') return x;
    if (SHN_DIFF_BY_ENTRY[cleanName]) return M === SHN_DIFF_BY_ENTRY[cleanName];
    if (SHN_RULE_BY_ENTRY[cleanName]) return rules.indexOf(SHN_RULE_BY_ENTRY[cleanName]) >= 0;
    if (cleanName === '合理性审查（精炼版）') return C;
    return null;
  }

  function applyWorldviewTogglesToEntries(entriesList, profile) {
    var toggled = 0;
    (Array.isArray(entriesList) ? entriesList : []).forEach(function (ent) {
      if (!ent || typeof ent !== 'object') return;
      var nm = normWbEntryName(ent);
      if (!nm) return;
      var desired = desiredWorldbookEntryState(nm, profile);
      if (desired === null) return;
      var wasEnabled = isEntryEnabled(ent);
      if (wasEnabled !== desired) toggled++;
      ent.disable = !desired;
      if ('enabled' in ent) ent.enabled = desired;
    });
    return toggled;
  }

  function rawPackEntryToNativeStEntry(raw, uid, displayIndex) {
    var ext = (raw && raw.extensions && typeof raw.extensions === 'object') ? raw.extensions : {};
    var keys = Array.isArray(raw && raw.keys) ? raw.keys.slice() : (Array.isArray(raw && raw.key) ? raw.key.slice() : []);
    var secKeys = Array.isArray(raw && raw.secondary_keys) ? raw.secondary_keys.slice() : (Array.isArray(raw && raw.keysecondary) ? raw.keysecondary.slice() : []);
    var posNum = typeof ext.position === 'number' ? ext.position : (raw && raw.position === 'before_char' ? 0 : 1);
    var isEnabled = Boolean(raw && raw.enabled);
    return {
      uid: uid,
      displayIndex: displayIndex,
      comment: String((raw && (raw.comment || raw.name)) || ''),
      disable: !isEnabled,
      constant: Boolean(raw && raw.constant),
      selective: raw && raw.selective !== undefined ? Boolean(raw.selective) : true,
      key: keys,
      selectiveLogic: typeof ext.selectiveLogic === 'number' ? ext.selectiveLogic : 0,
      keysecondary: secKeys,
      scanDepth: ext.scan_depth != null ? ext.scan_depth : 2,
      vectorized: Boolean(ext.vectorized),
      position: posNum,
      role: typeof ext.role === 'number' ? ext.role : 0,
      depth: ext.depth != null ? ext.depth : 4,
      order: raw && raw.insertion_order != null ? raw.insertion_order : 100,
      content: String((raw && raw.content) || ''),
      useProbability: ext.useProbability !== false,
      probability: ext.probability != null ? ext.probability : 100,
      excludeRecursion: ext.exclude_recursion !== false,
      preventRecursion: ext.prevent_recursion !== false,
      delayUntilRecursion: Boolean(ext.delay_until_recursion),
      sticky: ext.sticky != null ? ext.sticky : null,
      cooldown: ext.cooldown != null ? ext.cooldown : null,
      delay: ext.delay != null ? ext.delay : null,
      addMemo: true,
      matchPersonaDescription: Boolean(ext.match_persona_description),
      matchCharacterDescription: Boolean(ext.match_character_description),
      matchCharacterPersonality: Boolean(ext.match_character_personality),
      matchCharacterDepthPrompt: Boolean(ext.match_character_depth_prompt),
      matchScenario: Boolean(ext.match_scenario),
      matchCreatorNotes: Boolean(ext.match_creator_notes),
      group: String(ext.group || ''),
      groupOverride: Boolean(ext.group_override),
      groupWeight: ext.group_weight != null ? ext.group_weight : 100,
      caseSensitive: ext.case_sensitive != null ? ext.case_sensitive : null,
      matchWholeWords: ext.match_whole_words != null ? ext.match_whole_words : null,
      useGroupScoring: Boolean(ext.use_group_scoring),
      automationId: String(ext.automation_id || ''),
      ignoreBudget: Boolean(ext.ignore_budget),
      outletName: String(ext.outlet_name || ''),
      triggers: Array.isArray(ext.triggers) ? ext.triggers.slice() : [],
      characterFilter: { isExclude: false, names: [], tags: [] }
    };
  }

  function matchPackEntryByComment(packName, cleanName) {
    if (!cleanName) return false;
    if (packName === 'douluo') return cleanName.indexOf('斗罗 · ') === 0;
    if (packName === 'fanfic') return cleanName.indexOf('[同人] ') === 0 || cleanName === '【同人世界观与角色总纲】';
    if (packName === 'races') return /^(?:族裔共居总则|族裔社会志|族裔 · |族裔志 · )/.test(cleanName);
    if (packName === 'desert_stalker') {
      return cleanName.indexOf('潜行者 · ') === 0
        || cleanName.indexOf('潜行者商城 · ') === 0
        || cleanName === '世界观 · 沙漠潜行者 · 废土埃及'
        || cleanName === 'NPC生成 · 沙漠潜行者 · 废土埃及'
        || cleanName === '金融 · 沙漠潜行者 · 废土埃及'
        || cleanName === '境界体系 · 沙漠潜行者';
    }
    return false;
  }

  async function fetchCloudWorldbookPack(packName, forceNetwork) {
    var meta = SHN_WB_PACK_META[packName];
    if (!meta) throw new Error('未知扩展世界书包：' + packName);
    var minLen = meta.expectedCount || 1;
    if (!forceNetwork && Array.isArray(_shnCloudPackMemCache[packName]) && _shnCloudPackMemCache[packName].length >= minLen) {
      return _shnCloudPackMemCache[packName];
    }
    var cacheKey = 'shn-wb-pack-' + SHN_WB_PACK_VERSION + '-' + packName;
    if (!forceNetwork) {
      try {
        var cachesApi = (hostWindow && hostWindow.caches) || (typeof caches !== 'undefined' ? caches : null);
        if (cachesApi) {
          var c = await cachesApi.open('shn-worldbooks-' + SHN_WB_PACK_VERSION);
          var hit = await c.match(cacheKey);
          if (hit && hit.ok) {
            var parsedHit = await hit.json();
            if (Array.isArray(parsedHit) && parsedHit.length >= minLen) {
              _shnCloudPackMemCache[packName] = parsedHit;
              return parsedHit;
            }
          }
        }
      } catch (eC) {}
    }
    var lastErr = null;
    for (var i = 0; i < SHN_WB_PACK_MIRRORS.length; i++) {
      try {
        var url = SHN_WB_PACK_MIRRORS[i] + packName + '.json' + (forceNetwork ? ('?r=' + Date.now()) : '');
        var res = await hostFetch(url, { mode: 'cors', cache: forceNetwork ? 'reload' : 'default' });
        if (!res || !res.ok) throw new Error('HTTP ' + (res ? res.status : 'ERR'));
        var data = await res.json();
        if (!Array.isArray(data) || data.length < minLen) {
          throw new Error('条数不足（实得 ' + (Array.isArray(data) ? data.length : 0) + '，需至少 ' + minLen + ' 条）');
        }
        _shnCloudPackMemCache[packName] = data;
        try {
          var cachesApi2 = (hostWindow && hostWindow.caches) || (typeof caches !== 'undefined' ? caches : null);
          if (cachesApi2 && typeof Response !== 'undefined') {
            var c2 = await cachesApi2.open('shn-worldbooks-' + SHN_WB_PACK_VERSION);
            await c2.put(cacheKey, new Response(JSON.stringify(data), { headers: { 'Content-Type': 'application/json' } }));
          }
        } catch (eC2) {}
        return data;
      } catch (eNet) {
        lastErr = eNet;
      }
    }
    throw lastErr || new Error('双镜像拉取失败：' + meta.label);
  }

  function countPackCoverageInList(packName, entriesList, loadedRawPack) {
    var meta = SHN_WB_PACK_META[packName] || { label: packName, expectedCount: 1, anchors: [] };
    var normSet = Object.create(null);
    (Array.isArray(entriesList) ? entriesList : []).forEach(function (e) {
      var nm = normWbEntryName(e);
      if (nm) normSet[nm] = true;
    });
    var refArr = Array.isArray(loadedRawPack) && loadedRawPack.length >= meta.expectedCount
      ? loadedRawPack
      : (Array.isArray(_shnCloudPackMemCache[packName]) && _shnCloudPackMemCache[packName].length >= meta.expectedCount ? _shnCloudPackMemCache[packName] : null);
    if (refArr) {
      var missing = [];
      refArr.forEach(function (raw) {
        var nm = normWbEntryName(raw);
        if (nm && !normSet[nm]) missing.push(nm);
      });
      return {
        name: packName,
        label: meta.label,
        expectedCount: refArr.length,
        presentCount: refArr.length - missing.length,
        missingNames: missing,
        ok: missing.length === 0
      };
    }
    var matched = 0;
    Object.keys(normSet).forEach(function (nm) {
      if (matchPackEntryByComment(packName, nm)) matched++;
    });
    var anchorsOk = (meta.anchors || []).every(function (a) { return !!normSet[a]; });
    var ok = anchorsOk && matched >= meta.expectedCount;
    return {
      name: packName,
      label: meta.label,
      expectedCount: meta.expectedCount,
      presentCount: Math.min(matched, meta.expectedCount),
      missingNames: ok ? [] : [meta.label + '（当前 ' + matched + '/' + meta.expectedCount + ' 条）'],
      ok: ok
    };
  }

  async function hydrateTargetWorldbookForProfiles(ctx, dstWorldName, profiles, srcWorldEntries, onProgress, forceNetwork) {
    var reportStep = typeof onProgress === 'function' ? onProgress : function () {};
    var profList = Array.isArray(profiles) && profiles.length ? profiles : [detectChatWorldviewProfile([], srcWorldEntries)];
    var activeProfile = profList[profList.length - 1];
    var neededPacks = [];
    profList.forEach(function (pr) {
      (pr && Array.isArray(pr.neededPacks) ? pr.neededPacks : []).forEach(function (pk) {
        if (pk && SHN_WB_PACK_META[pk] && neededPacks.indexOf(pk) < 0) neededPacks.push(pk);
      });
    });

    if (!dstWorldName) {
      return {
        ok: neededPacks.length === 0,
        activeStage: activeProfile.stage,
        activeStageName: activeProfile.stageName,
        neededPacks: neededPacks,
        hydratedPacks: [],
        alreadyPresentPacks: [],
        fallbackPacks: [],
        addedEntries: 0,
        toggledCount: 0,
        missingCoreEntries: [],
        missingPackEntries: neededPacks.map(function (p) { return (SHN_WB_PACK_META[p] && SHN_WB_PACK_META[p].label) || p; }),
        warnings: ['目标卡未绑定主世界书，无法写入云端扩展世界书'],
        packDetails: []
      };
    }

    var dstWorld = await apiPostJson(ctx, '/api/worldinfo/get', { name: dstWorldName });
    if (!dstWorld || !dstWorld.entries) {
      return {
        ok: false,
        activeStage: activeProfile.stage,
        activeStageName: activeProfile.stageName,
        neededPacks: neededPacks,
        hydratedPacks: [],
        alreadyPresentPacks: [],
        fallbackPacks: [],
        addedEntries: 0,
        toggledCount: 0,
        missingCoreEntries: [],
        missingPackEntries: neededPacks.slice(),
        warnings: ['读取目标主世界书「' + dstWorldName + '」失败或为空'],
        packDetails: []
      };
    }

    var dstIsArray = Array.isArray(dstWorld.entries);
    var dstList = dstIsArray
      ? dstWorld.entries
      : Object.keys(dstWorld.entries).map(function (k) { return dstWorld.entries[k]; });

    var existingSet = Object.create(null);
    var maxUid = 1500;
    var maxDisplayIdx = dstList.length;
    dstList.forEach(function (e) {
      if (!e || typeof e !== 'object') return;
      var nm = normWbEntryName(e);
      if (nm) existingSet[nm] = true;
      var u = Number(e.uid);
      if (Number.isFinite(u) && u > maxUid) maxUid = u;
      var di = Number(e.displayIndex);
      if (Number.isFinite(di) && di >= maxDisplayIdx) maxDisplayIdx = di + 1;
    });

    var loadedPacksMap = Object.create(null);
    var hydratedPacks = [];
    var alreadyPresentPacks = [];
    var fallbackPacks = [];
    var warnings = [];
    var addedEntries = 0;

    for (var pi = 0; pi < neededPacks.length; pi++) {
      var pName = neededPacks[pi];
      var pMeta = SHN_WB_PACK_META[pName];
      var beforeCov = countPackCoverageInList(pName, dstList, null);
      if (!forceNetwork && beforeCov.ok) {
        alreadyPresentPacks.push(pName);
        continue;
      }
      reportStep('按世界观补全云端世界书（' + (pi + 1) + '/' + neededPacks.length + '）：拉取「' + pMeta.label + '」...');
      var rawArr = null;
      try {
        rawArr = await fetchCloudWorldbookPack(pName, !!forceNetwork);
        loadedPacksMap[pName] = rawArr;
      } catch (eFetch) {
        // 双镜像失败时尝试从旧卡世界书兜底捞取对应条目，尽量保证不丢设定
        var salvaged = Array.isArray(srcWorldEntries)
          ? srcWorldEntries.filter(function (ent) { return matchPackEntryByComment(pName, normWbEntryName(ent)); })
          : [];
        if (salvaged.length > 0) {
          var addedHereFb = 0;
          salvaged.forEach(function (oldEnt) {
            var nm = normWbEntryName(oldEnt);
            if (!nm || existingSet[nm]) return;
            maxUid++;
            var cp = cloneDeep(oldEnt);
            cp.uid = maxUid;
            cp.displayIndex = maxDisplayIdx++;
            if (dstIsArray) dstWorld.entries.push(cp);
            else dstWorld.entries[String(maxUid)] = cp;
            dstList.push(cp);
            existingSet[nm] = true;
            addedEntries++;
            addedHereFb++;
          });
          fallbackPacks.push(pName);
          warnings.push('云端拉取「' + pMeta.label + '」失败（' + (eFetch && eFetch.message ? eFetch.message : String(eFetch)) + '），已从旧卡世界书离线兜底抢救 ' + addedHereFb + ' 条（建议联网后点「补全当前卡世界书」更新至最新版）');
        } else {
          warnings.push('云端拉取「' + pMeta.label + '」失败：' + (eFetch && eFetch.message ? eFetch.message : String(eFetch)) + '（请检查网络/代理后点击「补全当前卡世界书」重试）');
        }
        continue;
      }

      var addedHere = 0;
      rawArr.forEach(function (raw) {
        var nm = normWbEntryName(raw);
        if (!nm || existingSet[nm]) return;
        maxUid++;
        var stEntry = rawPackEntryToNativeStEntry(raw, maxUid, maxDisplayIdx++);
        if (dstIsArray) dstWorld.entries.push(stEntry);
        else dstWorld.entries[String(maxUid)] = stEntry;
        dstList.push(stEntry);
        existingSet[nm] = true;
        addedEntries++;
        addedHere++;
      });
      if (addedHere > 0) hydratedPacks.push(pName);
      else alreadyPresentPacks.push(pName);
    }

    // 精确按主迁移聊天的世界观与模块开关刷新全部条目启用状态
    var toggledCount = applyWorldviewTogglesToEntries(dstList, activeProfile);

    if (addedEntries > 0 || toggledCount > 0) {
      reportStep('正在写入目标主世界书「' + dstWorldName + '」并执行回读核验...');
      await apiPostJson(ctx, '/api/worldinfo/edit', {
        name: dstWorldName,
        data: dstWorld
      });
    }

    // 强制回读目标主世界书进行完整性核验
    var afterWorld = await apiPostJson(ctx, '/api/worldinfo/get', { name: dstWorldName });
    var afterList = (afterWorld && afterWorld.entries)
      ? (Array.isArray(afterWorld.entries) ? afterWorld.entries : Object.keys(afterWorld.entries).map(function (k) { return afterWorld.entries[k]; }))
      : dstList;
    var afterSet = Object.create(null);
    afterList.forEach(function (e) {
      var nm = normWbEntryName(e);
      if (nm) afterSet[nm] = true;
    });

    // 仅当目标世界书看起来是本系列正式世界书（含基础世界观）时检查核心条目，避免误报精简测试 mock
    var hasSeriesCoreBase = !!afterSet['基础世界观'];
    var missingCoreEntries = hasSeriesCoreBase
      ? getRequiredCoreEntries(activeProfile.stage).filter(function (nm) { return !afterSet[nm]; })
      : [];
    var packDetails = [];
    var missingPackEntries = [];
    neededPacks.forEach(function (pName) {
      var cov = countPackCoverageInList(pName, afterList, loadedPacksMap[pName] || null);
      packDetails.push(cov);
      if (!cov.ok) {
        missingPackEntries.push(cov.label + '（实有 ' + cov.presentCount + '/' + cov.expectedCount + '）');
      }
    });

    var ok = missingCoreEntries.length === 0 && missingPackEntries.length === 0;
    return {
      ok: ok,
      activeStage: activeProfile.stage,
      activeStageName: activeProfile.stageName,
      neededPacks: neededPacks,
      hydratedPacks: hydratedPacks,
      alreadyPresentPacks: alreadyPresentPacks,
      fallbackPacks: fallbackPacks,
      addedEntries: addedEntries,
      toggledCount: toggledCount,
      missingCoreEntries: missingCoreEntries,
      missingPackEntries: missingPackEntries,
      warnings: warnings,
      packDetails: packDetails
    };
  }

  function isLightweightCloudCard(charObj) {
    if (hostWindow && hostWindow.__SHN_CLOUD_REGISTRY__ && typeof hostWindow.__SHN_CLOUD_REGISTRY__ === 'object' && Object.keys(hostWindow.__SHN_CLOUD_REGISTRY__).length > 0) {
      return true;
    }
    if (!charObj || typeof charObj !== 'object') return false;
    var thExt = charObj.data && charObj.data.extensions && charObj.data.extensions.tavern_helper;
    if (thExt && typeof thExt === 'object') {
      try {
        var raw = JSON.stringify(thExt);
        if (raw.indexOf('__SHN_CLOUD_REGISTRY__') >= 0 || raw.indexOf('yizichen123/shenhaojiaoben') >= 0) return true;
      } catch (e) {}
    }
    var cbEntries = charObj.data && charObj.data.character_book && charObj.data.character_book.entries;
    var cnt = Array.isArray(cbEntries) ? cbEntries.length : (cbEntries && typeof cbEntries === 'object' ? Object.keys(cbEntries).length : 0);
    var meta = parseCardVersionMeta(charObj);
    if (meta && meta.isSeries && cnt >= 80 && cnt <= 180) {
      var p0 = meta.parts[0] || 0;
      var p1 = meta.parts[1] || 0;
      var p2 = meta.parts[2] || 0;
      if (p0 > 1 || (p0 === 1 && (p1 > 8 || (p1 === 8 && p2 >= 11)))) return true;
    }
    return false;
  }

  async function waitForCloudModulesAndSync(activeProfile, scoutSnapshot, onProgress, targetCharObj, hadPreExistingScout) {
    var reportStep = typeof onProgress === 'function' ? onProgress : function () {};
    var stage = (activeProfile && activeProfile.stage) || 'modern';
    var reqMods = getRequiredCloudModules(stage);
    var isCloudCard = isLightweightCloudCard(targetCharObj);
    var reg = (hostWindow && hostWindow.__SHN_CLOUD_REGISTRY__ && typeof hostWindow.__SHN_CLOUD_REGISTRY__ === 'object')
      ? hostWindow.__SHN_CLOUD_REGISTRY__
      : null;

    // 若目标卡明确为减负轻卡但注册表刚在挂载路上，短暂等待其创建
    if (isCloudCard && (!reg || Object.keys(reg).length === 0)) {
      for (var wReg = 0; wReg < 15; wReg++) {
        await new Promise(function (r) { setTimeout(r, 150); });
        reg = (hostWindow && hostWindow.__SHN_CLOUD_REGISTRY__ && typeof hostWindow.__SHN_CLOUD_REGISTRY__ === 'object')
          ? hostWindow.__SHN_CLOUD_REGISTRY__
          : null;
        if (reg && Object.keys(reg).length > 0) break;
      }
    }

    var retried = Object.create(null);
    var retriedCount = 0;
    var readyCount = 0;
    var failedModules = [];
    var pendingModules = [];

    if (reg && Object.keys(reg).length > 0) {
      isCloudCard = true;
      reportStep('正在核验减负轻卡云端脚本加载状态...');
      for (var round = 0; round < 35; round++) {
        readyCount = 0;
        failedModules = [];
        pendingModules = [];
        reqMods.forEach(function (m) {
          var rec = reg[m.id];
          if (rec && rec.status === 'ready') {
            readyCount++;
          } else if (rec && rec.status === 'failed') {
            if (!retried[m.id] && typeof rec.retry === 'function') {
              retried[m.id] = true;
              retriedCount++;
              try { rec.retry(); } catch (eRt) {}
              pendingModules.push(m.name);
            } else {
              failedModules.push(m.name);
            }
          } else {
            pendingModules.push(m.name);
          }
        });
        if (readyCount === reqMods.length) break;
        if (pendingModules.length === 0 && failedModules.length > 0) break;
        await new Promise(function (r) { setTimeout(r, 200); });
      }
    }

    var scoutSync = { synced: false, reason: '未触发' };
    var hasBridgeNow = !!((hostWindow && hostWindow.__kdnCharAgent && typeof hostWindow.__kdnCharAgent.syncWorldbook === 'function') || (helperWindow && helperWindow.__kdnCharAgent && typeof helperWindow.__kdnCharAgent.syncWorldbook === 'function'));
    var shouldSync = hasMeaningfulScoutData(scoutSnapshot) || isCloudCard || hasBridgeNow;
    if (shouldSync) {
      reportStep('正在将星探档案与世界观开关同步至新卡运行态...');
      try {
        var waitRounds = isCloudCard ? 25 : (hadPreExistingScout === false ? 0 : 10);
        var waitMs = isCloudCard ? 200 : 120;
        scoutSync = await hydrateStarScoutInNewChat(scoutSnapshot, {
          forceSync: isCloudCard || hasBridgeNow,
          maxWaitRounds: waitRounds,
          waitIntervalMs: waitMs
        });
      } catch (eSc) {
        scoutSync = { synced: false, reason: String((eSc && eSc.message) || eSc) };
      }
    }

    return {
      isCloudCard: isCloudCard,
      totalRequired: reqMods.length,
      readyCount: readyCount,
      failedModules: failedModules,
      pendingModules: pendingModules,
      retriedCount: retriedCount,
      scoutSync: scoutSync
    };
  }

  async function repairCurrentCardCloudWorldbook(ctx, onProgress) {
    var reportStep = typeof onProgress === 'function' ? onProgress : function () {};
    if (!ctx) throw new Error('未检测到 SillyTavern 上下文');
    var chid = ctx.characterId !== undefined ? Number(ctx.characterId) : Number(ctx.this_chid);
    var ch = Array.isArray(ctx.characters) ? ctx.characters[chid] : null;
    if (!ch) throw new Error('请先打开一张《万界神豪》角色卡及其聊天记录');
    var worldName = getPrimaryWorldName(ch);
    if (!worldName) throw new Error('当前角色卡未绑定主世界书');

    var chatArr = Array.isArray(ctx.chat) ? cloneDeep(ctx.chat) : [];
    var curChatId = '';
    try { curChatId = String((typeof ctx.getCurrentChatId === 'function' ? ctx.getCurrentChatId() : ctx.chatId) || '').replace(/\.jsonl$/i, ''); } catch (e) {}
    if (chatArr.length > 0) captureLiveStarScoutForChat(ctx, curChatId, chatArr);

    reportStep('正在识别当前聊天世界观与所需云端世界书...');
    var profile = detectChatWorldviewProfile(chatArr, null);
    var cloudWb = await hydrateTargetWorldbookForProfiles(ctx, worldName, [profile], null, reportStep, false);
    var scoutObj = chatArr[0] && chatArr[0].chat_metadata && chatArr[0].chat_metadata.variables && chatArr[0].chat_metadata.variables.kdn_char_agent;
    var cloudScripts = await waitForCloudModulesAndSync(profile, scoutObj || null, reportStep, ch, hasMeaningfulScoutData(scoutObj));

    return {
      charName: ch.name || '',
      worldName: worldName,
      profile: profile,
      cloudWorldbook: cloudWb,
      cloudScripts: cloudScripts
    };
  }

  async function hydrateAcuInNewChat(newFileId, acuSnapshot, isTrimmed) {
    var api = await waitForAcuChatMatch(newFileId, 2800);
    if (!api) {
      return { triggered: false, imported: false, reason: '未检测到 AutoCardUpdaterAPI（若未安装龙血玄黄数据库可忽略）' };
    }
    var imported = false;
    if (isTrimmed && acuSnapshot && acuSnapshot.data && typeof api.importTableAsJson === 'function') {
      try {
        imported = !!(await api.importTableAsJson(JSON.stringify(acuSnapshot.data)));
      } catch (eImp) {}
    }
    if (typeof api.refreshDataAndWorldbook === 'function') {
      try {
        await api.refreshDataAndWorldbook();
        return { triggered: true, imported: imported, method: imported ? 'importTableAsJson + refreshDataAndWorldbook' : 'refreshDataAndWorldbook' };
      } catch (eRef) {
        return { triggered: false, imported: imported, error: eRef && eRef.message ? eRef.message : String(eRef) };
      }
    }
    return { triggered: imported, imported: imported, method: imported ? 'importTableAsJson' : 'none' };
  }

  async function runMigrationPipeline(params, onProgress) {
    var ctx = getStContext();
    if (!ctx) throw new Error('未检测到 SillyTavern 上下文（SillyTavern.getContext）');
    var srcItem = params.srcItem;
    var dstItem = params.dstItem;
    var selectedFileIds = Array.isArray(params.fileIds) ? params.fileIds : [];
    var isSameCardSlim = !!(srcItem && dstItem && srcItem.avatar === dstItem.avatar);
    var floorSpec = params.floorSpec || { mode: 'all', keepFloorZero: true };

    if (!srcItem || !dstItem) throw new Error('请选择来源卡与目标卡');
    if (isSameCardSlim && floorSpec.mode === 'all') {
      throw new Error('同卡新开瘦身会话请先选择精简楼层范围（如最近 20 楼），以减轻高楼层卡顿');
    }
    if (!selectedFileIds.length) throw new Error('请至少勾选一条要迁移的聊天记录');

    onProgress('保存当前聊天内存缓存...');
    try {
      if (typeof ctx.saveChat === 'function') await ctx.saveChat();
    } catch (eSave) {}

    onProgress('检查目标卡目录与已有存档（防重名保护）...');
    await ensureTargetChatDirectory(ctx, dstItem.char);
    var dstChats = await fetchCharacterChats(ctx, dstItem.avatar);
    var existingIdsSet = Object.create(null);
    dstChats.forEach(function (c) { existingIdsSet[c.fileId] = true; });

    var results = [];
    var detectedProfiles = [];
    var lastAcuSnapshot = null;
    var lastScoutSnapshot = null;
    var lastHadPreExistingScout = false;
    var lastTrimmed = false;

    // 预读一次旧卡主世界书条目（供星探孤儿回捞、世界观识别兜底及断网抢救共用）
    var srcWorldEntries = null;
    if (!isSameCardSlim && srcItem.worldName) {
      try {
        var preSrcWorld = await apiPostJson(ctx, '/api/worldinfo/get', { name: srcItem.worldName });
        if (preSrcWorld && preSrcWorld.entries) {
          srcWorldEntries = Array.isArray(preSrcWorld.entries)
            ? preSrcWorld.entries
            : Object.keys(preSrcWorld.entries).map(function (k) { return preSrcWorld.entries[k]; });
        }
      } catch (ePreWb) {}
    }

    for (var idx = 0; idx < selectedFileIds.length; idx++) {
      var oldFileId = selectedFileIds[idx];
      onProgress('迁移 (' + (idx + 1) + '/' + selectedFileIds.length + ')：读取「' + oldFileId + '」...');
      var rawArr = await fetchRawChatArray(ctx, srcItem.char, oldFileId);
      var rawBytes = JSON.stringify(rawArr).length;
      var origStats = inspectChatPayloadStats(rawArr);

      var acuSnapshot = null;
      if (floorSpec.mode !== 'all') {
        onProgress('迁移 (' + (idx + 1) + '/' + selectedFileIds.length + ')：提取全部楼层完整 ACU 数据库（不伤长期记忆）...');
        acuSnapshot = await captureFullAcuSnapshot(ctx, srcItem, oldFileId, rawArr);
      }

      var sliceRes = sliceChatFloors(rawArr, floorSpec, acuSnapshot);
      var xform = transformChatForTarget(sliceRes.chatArr, srcItem.char, dstItem.char, {
        srcWorldName: srcItem.worldName,
        dstWorldName: dstItem.worldName,
        pruneOldFloorVars: params.pruneOldFloorVars === true,
        keepVarFloors: params.keepVarFloors != null ? params.keepVarFloors : 10
      });

      var scoutRecovered = 0;
      var scoutStats = { characters: 0, growth: 0, ignored: 0 };
      if (params.preserveScout !== false) {
        onProgress('迁移 (' + (idx + 1) + '/' + selectedFileIds.length + ')：捕获神豪星探生成内容与旧世界书 [人物] 条目...');
        captureLiveStarScoutForChat(ctx, oldFileId, xform.chatArr);
        if (!isSameCardSlim && srcItem.worldName) {
          var hvRes = await harvestStarScoutFromWorldbook(ctx, srcItem.worldName, xform.chatArr, srcWorldEntries);
          scoutRecovered = hvRes.recovered || 0;
        }
      }

      // 识别该聊天对应的世界观、同人模式与异界族裔，并向老存档回填元数据确保轻卡首帧精准识别
      var preBackfillAgent = xform.chatArr[0] && xform.chatArr[0].chat_metadata && xform.chatArr[0].chat_metadata.variables && xform.chatArr[0].chat_metadata.variables.kdn_char_agent;
      var hadPreExistingScout = hasMeaningfulScoutData(preBackfillAgent);
      var wvProfile = detectChatWorldviewProfile(xform.chatArr, srcWorldEntries);
      backfillAgentWorldviewInChat(xform.chatArr, wvProfile);
      detectedProfiles.push(wvProfile);

      if (params.preserveScout !== false) {
        var scoutObj = xform.chatArr[0] && xform.chatArr[0].chat_metadata && xform.chatArr[0].chat_metadata.variables && xform.chatArr[0].chat_metadata.variables.kdn_char_agent;
        if (hasMeaningfulScoutData(scoutObj)) {
          scoutStats = countStarScoutStats(scoutObj);
          lastScoutSnapshot = cloneDeep(scoutObj);
          lastHadPreExistingScout = hadPreExistingScout;
        }
      }

      var dNow = new Date();
      var pad2 = function (n) { return (n < 10 ? '0' : '') + n; };
      var slimTag = '精简_' + pad2(dNow.getMonth() + 1) + pad2(dNow.getDate());
      var suffixTag = isSameCardSlim ? slimTag : ('迁自' + srcItem.verLabel);
      var desiredId = isSameCardSlim ? (oldFileId + '_' + slimTag) : oldFileId;
      var newFileId = resolveUniqueFileId(desiredId, existingIdsSet, suffixTag);

      var dstBytes = JSON.stringify(xform.chatArr).length;
      onProgress('迁移 (' + (idx + 1) + '/' + selectedFileIds.length + ')：写入「' + newFileId + '」...');
      await apiPostJson(ctx, '/api/chats/save', {
        ch_name: dstItem.name,
        file_name: newFileId,
        avatar_url: dstItem.avatar,
        chat: xform.chatArr,
        force: true
      });

      var verifyArr = await fetchRawChatArray(ctx, dstItem.char, newFileId);
      if (!Array.isArray(verifyArr) || verifyArr.length !== xform.chatArr.length) {
        throw new Error('写入后校验楼层数不一致：期望 ' + xform.chatArr.length + '，实际 ' + (Array.isArray(verifyArr) ? verifyArr.length : 0));
      }

      var lsRes = cloneChatLocalStorage(oldFileId, newFileId);
      lastAcuSnapshot = acuSnapshot;
      lastTrimmed = sliceRes.trimmed;

      results.push({
        oldFileId: oldFileId,
        newFileId: newFileId,
        originalFloors: origStats.floors,
        floors: sliceRes.keptFloors,
        trimmed: sliceRes.trimmed,
        rawBytes: rawBytes,
        dstBytes: dstBytes,
        stage: wvProfile.stage,
        stageName: wvProfile.stageName,
        neededPacks: wvProfile.neededPacks.slice(),
        acuMsgCount: origStats.acuMsgCount,
        acuGuideFound: origStats.acuGuideFound,
        acuVectorEnabled: origStats.acuVectorEnabled,
        acuSnapshotSheets: acuSnapshot && acuSnapshot.data ? Object.keys(acuSnapshot.data).filter(function (k) { return k.indexOf('sheet_') === 0; }).length : 0,
        mvuFloorCount: inspectChatPayloadStats(xform.chatArr).mvuFloorCount,
        removedLorebooks: xform.removedLorebooks,
        v180UpgradedFloors: xform.v180UpgradedFloors || 0,
        prunedVarFloors: xform.prunedVarFloors || 0,
        prunedVarBytes: xform.prunedVarBytes || 0,
        scoutCharacters: scoutStats.characters,
        scoutGrowth: scoutStats.growth,
        scoutIgnored: scoutStats.ignored,
        scoutRecovered: scoutRecovered,
        lsCopied: lsRes.copied,
        lsInherited: lsRes.inherited,
        sensualMigrated: lsRes.sensualMigrated || 0
      });
    }

    // 跨卡迁移/同卡瘦身：保留已生成的角色立绘、头像、聊天配图（IndexedDB + kdn_media_v2 + 双写媒体库）
    var mediaSyncRes = { stats: { roleAssetsMigrated: 0, bindingsMerged: 0, idbCloned: 0, idbMissing: 0, chatAssetsMigrated: 0, legacyScriptMerged: 0, savedToCard: false, warnings: [] }, dstKdn: null, scriptAssets: {} };
    if (params.preserveMedia !== false) {
      onProgress(isSameCardSlim ? '正在克隆当前会话配图到瘦身新会话...' : '正在克隆已生成立绘、头像与图册媒体（原卡完好保留）...');
      var chatPairs = results.map(function (r) { return { oldFileId: r.oldFileId, newFileId: r.newFileId }; });
      try {
        mediaSyncRes = await migratePortraitAndMediaLibrary(ctx, srcItem, dstItem, chatPairs);
      } catch (eMed) {
        mediaSyncRes.stats.warnings.push('立绘媒体迁移异常：' + (eMed && eMed.message ? eMed.message : String(eMed)));
      }
    }

    // 跨卡迁移时搬运 ACU 外部导入条目 + 清理全局/旧世界书
    var wbResult = { copied: 0, skipped: 0, reason: '同卡无需合并' };
    var oldWbCleanup = { globalUnbound: false, fileDeleted: false, reason: '同卡保留原世界书' };
    if (!isSameCardSlim) {
      onProgress('同步旧卡主世界书的 ACU 外部导入与星探条目...');
      try {
        wbResult = await syncAcuExternalWorldbook(ctx, srcItem.worldName, dstItem.worldName, params.preserveScout !== false);
      } catch (eWb) {
        wbResult = { copied: 0, skipped: 0, reason: '世界书同步异常：' + (eWb && eWb.message ? eWb.message : String(eWb)) };
      }
    }

    // 减负轻卡全兼容：按检测到的世界观/同人/族裔自动从云端补齐目标主世界书、精确切换条目开关并回读核验
    var cloudWbResult = {
      ok: true,
      activeStage: detectedProfiles.length ? detectedProfiles[detectedProfiles.length - 1].stage : 'modern',
      activeStageName: detectedProfiles.length ? detectedProfiles[detectedProfiles.length - 1].stageName : '现实平行都市',
      neededPacks: [],
      hydratedPacks: [],
      alreadyPresentPacks: [],
      fallbackPacks: [],
      addedEntries: 0,
      toggledCount: 0,
      missingCoreEntries: [],
      missingPackEntries: [],
      warnings: [],
      packDetails: []
    };
    if (dstItem.worldName) {
      onProgress('按世界观核验并补全目标卡云端世界书（防减负轻卡内容缺失）...');
      try {
        cloudWbResult = await hydrateTargetWorldbookForProfiles(ctx, dstItem.worldName, detectedProfiles, srcWorldEntries, onProgress, false);
      } catch (eCloudWb) {
        cloudWbResult.ok = false;
        cloudWbResult.warnings.push('云端世界书补全异常：' + (eCloudWb && eCloudWb.message ? eCloudWb.message : String(eCloudWb)));
      }
    }

    if (!isSameCardSlim) {
      onProgress('取消全局旧世界书勾选' + (params.deleteOldWorldbook ? '并删除旧版世界书...' : '...'));
      oldWbCleanup = await unbindOrDeleteOldWorldbook(ctx, srcItem.worldName, dstItem.worldName, !!params.deleteOldWorldbook);
    }

    var openTargetFileId = results[results.length - 1].newFileId;
    var activeProfile = detectedProfiles[detectedProfiles.length - 1] || null;
    var switched = false;
    var acuSync = { triggered: false, imported: false, reason: '未触发' };
    var scoutSync = { synced: false, reason: '未触发' };
    var cloudScripts = { isCloudCard: false, totalRequired: 0, readyCount: 0, failedModules: [], pendingModules: [], retriedCount: 0 };
    var mediaLiveApplied = false;
    if (params.autoOpen !== false) {
      onProgress('切换到目标新会话「' + openTargetFileId + '」...');
      try {
        if (typeof ctx.selectCharacterById === 'function') {
          await ctx.selectCharacterById(dstItem.chid, { switchMenu: true });
        }
        if (typeof ctx.openCharacterChat === 'function') {
          await ctx.openCharacterChat(openTargetFileId);
          switched = true;
        }
      } catch (eNav) {
        switched = false;
      }
      if (switched) {
        var syncWaitRes = await waitForCloudModulesAndSync(
          activeProfile,
          params.preserveScout !== false ? lastScoutSnapshot : null,
          onProgress,
          dstItem.char,
          lastHadPreExistingScout
        );
        cloudScripts = {
          isCloudCard: syncWaitRes.isCloudCard,
          totalRequired: syncWaitRes.totalRequired,
          readyCount: syncWaitRes.readyCount,
          failedModules: syncWaitRes.failedModules,
          pendingModules: syncWaitRes.pendingModules,
          retriedCount: syncWaitRes.retriedCount
        };
        scoutSync = syncWaitRes.scoutSync || scoutSync;
        if (params.preserveMedia !== false && (mediaSyncRes.dstKdn || Object.keys(mediaSyncRes.scriptAssets || {}).length)) {
          onProgress('正在同步已迁入的角色立绘与媒体索引...');
          try {
            mediaLiveApplied = await applyMigratedMediaLive(dstItem.avatar, mediaSyncRes);
          } catch (eLiveM) {}
        }
        onProgress(lastTrimmed ? '正在把全量 ACU 数据库灌回新会话并重建 SQLite...' : '正在触发 ACU 世界书与 SQLite 同步...');
        acuSync = await hydrateAcuInNewChat(openTargetFileId, lastAcuSnapshot, lastTrimmed);
      }
    }

    return {
      srcName: srcItem.name,
      dstName: dstItem.name,
      isSameCardSlim: isSameCardSlim,
      migrated: results,
      media: mediaSyncRes.stats,
      mediaLiveApplied: mediaLiveApplied,
      worldbook: wbResult,
      cloudWorldbook: cloudWbResult,
      cloudScripts: cloudScripts,
      oldWbCleanup: oldWbCleanup,
      switched: switched,
      openedFileId: openTargetFileId,
      acuSync: acuSync,
      scoutSync: scoutSync
    };
  }

  // ==================== UI 样式与双页签居中弹窗 ====================

  var STYLE_CSS = [
    '#' + MODAL_ID + '{position:fixed!important;top:0;left:0;right:0;bottom:0;width:100vw;height:100dvh;height:100svh;z-index:2147483000;display:flex!important;flex-direction:column;align-items:center;justify-content:safe center;padding:max(env(safe-area-inset-top,0px),18px) 12px max(env(safe-area-inset-bottom,0px),18px);background:rgba(10,12,18,.68);backdrop-filter:blur(4px);box-sizing:border-box;overflow-y:auto;-webkit-overflow-scrolling:touch;font-family:system-ui,-apple-system,"Segoe UI","PingFang SC",sans-serif;}',
    '#' + MODAL_ID + ' .shn-mig-card{position:relative;margin:auto;width:100%;max-width:610px;max-height:100%;display:flex;flex-direction:column;background:var(--SmartThemeBlurTintColor,#232632);color:var(--SmartThemeBodyColor,#ece7dc);border:1px solid var(--SmartThemeBorderColor,rgba(184,134,42,.5));border-radius:14px;box-shadow:0 16px 46px rgba(0,0,0,.42);overflow:hidden;box-sizing:border-box;}',
    '#' + MODAL_ID + ' .shn-mig-head{flex:0 0 auto;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 14px;border-bottom:1px solid rgba(184,134,42,.28);background:rgba(184,134,42,.12);}',
    '#' + MODAL_ID + ' .shn-mig-title{font-size:15px;font-weight:700;color:var(--SmartThemeQuoteColor,#b47a16);letter-spacing:.02em;line-height:1.25;}',
    '#' + MODAL_ID + ' .shn-mig-close{flex:0 0 auto;border:1px solid rgba(128,128,128,.28);background:rgba(128,128,128,.12);color:inherit;width:28px;height:28px;border-radius:8px;cursor:pointer;font-size:15px;line-height:1;display:inline-flex;align-items:center;justify-content:center;}',
    '#' + MODAL_ID + ' .shn-mig-tabs{flex:0 0 auto;display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:8px 12px 0;background:rgba(184,134,42,.04);}',
    '#' + MODAL_ID + ' .shn-mig-tab{padding:7px 8px;border-radius:8px;border:1px solid rgba(184,134,42,.28);background:rgba(128,128,128,.08);color:inherit;cursor:pointer;font-size:12.5px;font-weight:600;text-align:center;}',
    '#' + MODAL_ID + ' .shn-mig-tab.is-active{background:linear-gradient(135deg,rgba(212,175,55,.28),rgba(184,134,42,.18));border-color:#d4af37;color:var(--SmartThemeQuoteColor,#f3d778);}',
    '#' + MODAL_ID + ' .shn-mig-body{flex:1 1 auto;min-height:0;padding:10px 14px;overflow-y:auto;-webkit-overflow-scrolling:touch;display:flex;flex-direction:column;gap:9px;box-sizing:border-box;}',
    '#' + MODAL_ID + ' .shn-mig-verbox{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:end;gap:8px;padding:9px;border-radius:10px;background:rgba(184,134,42,.08);border:1px solid rgba(184,134,42,.3);}',
    '@media(max-width:460px){#' + MODAL_ID + ' .shn-mig-verbox{grid-template-columns:1fr;gap:6px;} #' + MODAL_ID + ' .shn-mig-swap{justify-self:center;transform:rotate(90deg);} #' + MODAL_ID + ' .shn-mig-body{padding:9px 11px;gap:8px;}}',
    '#' + MODAL_ID + ' .shn-mig-field{display:flex;flex-direction:column;gap:4px;min-width:0;}',
    '#' + MODAL_ID + ' .shn-mig-lbl{font-size:12px;font-weight:700;opacity:.92;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
    '#' + MODAL_ID + ' select.shn-mig-sel, #' + MODAL_ID + ' input.shn-mig-num{width:100%;min-width:0;padding:7px 8px;border-radius:8px;border:1px solid rgba(184,134,42,.48);background:var(--SmartThemeBlurTintColor,rgba(128,128,128,.16));color:var(--SmartThemeBodyColor,inherit);font-size:13px;line-height:1.35;box-sizing:border-box;margin:0;height:auto;}',
    '#' + MODAL_ID + ' input.shn-mig-num{width:68px;text-align:center;padding:4px 6px;font-size:12px;}',
    '#' + MODAL_ID + ' select.shn-mig-sel option{background:var(--SmartThemeBlurTintColor,#232632);color:var(--SmartThemeBodyColor,#ece7dc);}',
    '#' + MODAL_ID + ' .shn-mig-swap{flex:0 0 auto;width:30px;height:30px;border-radius:8px;border:1px solid rgba(184,134,42,.45);background:rgba(184,134,42,.15);color:inherit;cursor:pointer;font-size:14px;line-height:1;display:inline-flex;align-items:center;justify-content:center;padding:0;margin-bottom:2px;}',
    '#' + MODAL_ID + ' .shn-mig-toolbar{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:12px;}',
    '#' + MODAL_ID + ' .shn-mig-chats{border:1px solid rgba(128,128,128,.26);border-radius:10px;padding:6px;max-height:135px;min-height:44px;overflow-y:auto;-webkit-overflow-scrolling:touch;display:flex;flex-direction:column;gap:5px;background:rgba(128,128,128,.08);}',
    '#' + MODAL_ID + ' .shn-mig-chatrow{display:flex;align-items:flex-start;gap:8px;padding:6px 8px;border-radius:8px;background:rgba(128,128,128,.08);cursor:pointer;font-size:12.5px;margin:0;}',
    '#' + MODAL_ID + ' .shn-mig-chatrow:hover{background:rgba(184,134,42,.16);}',
    '#' + MODAL_ID + ' .shn-mig-chatrow input{margin:2px 0 0;flex:0 0 auto;width:16px;height:16px;}',
    '#' + MODAL_ID + ' .shn-mig-chatmeta{min-width:0;flex:1;display:flex;flex-direction:column;gap:2px;}',
    '#' + MODAL_ID + ' .shn-mig-chatname{font-weight:600;overflow-wrap:anywhere;line-height:1.3;}',
    '#' + MODAL_ID + ' .shn-mig-chatprev{font-size:11.5px;opacity:.75;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
    '#' + MODAL_ID + ' .shn-mig-box{padding:8px 10px;border-radius:9px;border:1px solid rgba(128,128,128,.24);background:rgba(128,128,128,.07);display:flex;flex-direction:column;gap:6px;font-size:12px;}',
    '#' + MODAL_ID + ' .shn-mig-chips{display:flex;flex-wrap:wrap;gap:5px;align-items:center;}',
    '#' + MODAL_ID + ' .shn-mig-chip{padding:4px 9px;border-radius:999px;border:1px solid rgba(184,134,42,.36);background:rgba(128,128,128,.1);color:inherit;cursor:pointer;font-size:11.5px;line-height:1.25;}',
    '#' + MODAL_ID + ' .shn-mig-chip.is-on{background:#d4af37;border-color:#f3d778;color:#14120c;font-weight:700;}',
    '#' + MODAL_ID + ' .shn-mig-foot{flex:0 0 auto;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 14px;border-top:1px solid rgba(128,128,128,.2);flex-wrap:wrap;}',
    '#' + MODAL_ID + ' .shn-mig-btn{padding:7px 12px;border-radius:8px;border:1px solid rgba(128,128,128,.32);background:rgba(128,128,128,.12);color:inherit;cursor:pointer;font-size:12.5px;line-height:1.25;}',
    '#' + MODAL_ID + ' .shn-mig-btn.is-primary{background:linear-gradient(135deg,#d4af37,#a17a1f);border-color:#c99c2e;color:#14120c;font-weight:700;padding:8px 16px;font-size:13px;}',
    '#' + MODAL_ID + ' .shn-mig-btn:disabled{opacity:.45;cursor:not-allowed;}',
    '#' + MODAL_ID + ' .shn-mig-status{font-size:12px;line-height:1.55;padding:9px 11px;border-radius:8px;background:rgba(128,128,128,.12);border:1px solid rgba(128,128,128,.25);white-space:pre-wrap;overflow-wrap:anywhere;}',
    '#' + MODAL_ID + ' .shn-mig-status.is-err{border-color:#d64556;color:#c92a3c;background:rgba(214,69,86,.12);}',
    '#' + MODAL_ID + ' .shn-mig-status.is-ok{border-color:#2d8a68;color:#1f7a58;background:rgba(45,138,104,.12);}'
  ].join('\n');

  function ensureStyle() {
    var doc = getHostDocument();
    if (!doc) return;
    var st = doc.getElementById(STYLE_ID);
    if (!st) {
      st = doc.createElement('style');
      st.id = STYLE_ID;
      (doc.head || doc.documentElement).appendChild(st);
    }
    if (st.textContent !== STYLE_CSS) st.textContent = STYLE_CSS;
  }

  function closeMigratorModal() {
    var doc = getHostDocument();
    var el = doc && doc.getElementById(MODAL_ID);
    if (el && el.parentNode) el.parentNode.removeChild(el);
    if (typeof runtime._cleanupModalViewport === 'function') {
      try { runtime._cleanupModalViewport(); } catch (e) {}
      runtime._cleanupModalViewport = null;
    }
  }

  function attachModalViewportSync(overlay) {
    var win = hostWindow || window;
    var sync = function () {
      if (!overlay || !overlay.isConnected) return;
      try {
        var vv = win.visualViewport;
        var h = (vv && vv.height) ? Math.round(vv.height) : (win.innerHeight || 0);
        var w = (vv && vv.width) ? Math.round(vv.width) : (win.innerWidth || 0);
        var topOff = (vv && typeof vv.offsetTop === 'number') ? Math.round(vv.offsetTop) : 0;
        var leftOff = (vv && typeof vv.offsetLeft === 'number') ? Math.round(vv.offsetLeft) : 0;
        if (h > 0) {
          overlay.style.top = topOff + 'px';
          overlay.style.left = leftOff + 'px';
          overlay.style.height = h + 'px';
          overlay.style.width = (w > 0 ? (w + 'px') : '100%');
        }
      } catch (e) {}
    };
    sync();
    var vvObj = win && win.visualViewport;
    try { win.addEventListener('resize', sync); } catch (e) {}
    try { if (vvObj && vvObj.addEventListener) { vvObj.addEventListener('resize', sync); vvObj.addEventListener('scroll', sync); } } catch (e2) {}
    var cleanup = function () {
      try { win.removeEventListener('resize', sync); } catch (e) {}
      try { if (vvObj && vvObj.removeEventListener) { vvObj.removeEventListener('resize', sync); vvObj.removeEventListener('scroll', sync); } } catch (e2) {}
    };
    runtime._cleanupModalViewport = cleanup;
    runtime.disposers.push(cleanup);
  }

  // ==================== 末楼 MVU 重处理 + 模型配置插头 ====================

  var MVU_CFG_KEY = 'shn_mvu_reprocess_cfg_v1';

  function loadMvuReprocessCfg() {
    var def = { mode: 'custom', apiUrl: '', apiKey: '', model: '', models: [], baseMode: 'prev', showKey: false };
    var wins = [hostWindow, helperWindow];
    for (var i = 0; i < wins.length; i++) {
      try {
        var raw = wins[i] && wins[i].localStorage && wins[i].localStorage.getItem(MVU_CFG_KEY);
        if (raw) {
          var parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') {
            return {
              mode: parsed.mode === 'tavern' ? 'tavern' : 'custom',
              apiUrl: String(parsed.apiUrl || ''),
              apiKey: String(parsed.apiKey || ''),
              model: String(parsed.model || ''),
              models: Array.isArray(parsed.models) ? parsed.models : [],
              baseMode: parsed.baseMode === 'current' ? 'current' : 'prev',
              showKey: false
            };
          }
        }
      } catch (e) {}
    }
    return def;
  }

  function saveMvuReprocessCfg(cfg) {
    var payload = {
      mode: cfg.mode === 'tavern' ? 'tavern' : 'custom',
      apiUrl: String(cfg.apiUrl || '').trim(),
      apiKey: String(cfg.apiKey || '').trim(),
      model: String(cfg.model || '').trim(),
      models: Array.isArray(cfg.models) ? cfg.models.slice(0, 300) : [],
      baseMode: cfg.baseMode === 'current' ? 'current' : 'prev'
    };
    var wins = [hostWindow, helperWindow];
    for (var i = 0; i < wins.length; i++) {
      try {
        if (wins[i] && wins[i].localStorage) {
          wins[i].localStorage.setItem(MVU_CFG_KEY, JSON.stringify(payload));
        }
      } catch (e) {}
    }
  }

  function normalizeModelBaseUrl(rawUrl) {
    var u = String(rawUrl || '').trim().replace(/\/+$/, '');
    if (!u) return '';
    u = u.replace(/\/chat\/completions$/i, '').replace(/\/models$/i, '').replace(/\/+$/, '');
    return u;
  }

  function buildApiCandidateUrls(rawBase, suffix) {
    var b = normalizeModelBaseUrl(rawBase);
    if (!b) return [];
    if (/\/v\d+(?:alpha|beta)?$/i.test(b) || /\/v1$/i.test(b)) return [b + suffix];
    return [b + '/v1' + suffix, b + suffix];
  }

  async function fetchOpenAiModels(cfg) {
    var urls = buildApiCandidateUrls(cfg.apiUrl, '/models');
    if (!urls.length) throw new Error('请先填写 API 地址（例如 https://api.openai.com/v1）');
    var headers = { 'Accept': 'application/json' };
    var key = String(cfg.apiKey || '').trim();
    if (key) headers['Authorization'] = 'Bearer ' + key;
    var lastErr = null;
    for (var i = 0; i < urls.length; i++) {
      try {
        var res = await hostFetch(urls[i], { method: 'GET', headers: headers });
        if (!res.ok) {
          var errBody = await res.text().catch(function () { return ''; });
          lastErr = new Error('HTTP ' + res.status + (errBody ? (' ' + errBody.slice(0, 140)) : ''));
          continue;
        }
        var data = await res.json();
        var rawList = Array.isArray(data && data.data) ? data.data : (Array.isArray(data && data.models) ? data.models : (Array.isArray(data) ? data : []));
        var ids = [];
        var seen = Object.create(null);
        for (var j = 0; j < rawList.length; j++) {
          var item = rawList[j];
          var id = typeof item === 'string' ? item : String((item && (item.id || item.name || item.model)) || '').trim();
          if (id && !seen[id]) { seen[id] = true; ids.push(id); }
        }
        ids.sort();
        if (!ids.length) throw new Error('接口返回空模型列表');
        return ids;
      } catch (e) {
        lastErr = e;
      }
    }
    throw lastErr || new Error('拉取模型失败');
  }

  async function callOpenAiChat(cfg, systemPrompt, userPrompt) {
    var urls = buildApiCandidateUrls(cfg.apiUrl, '/chat/completions');
    if (!urls.length) throw new Error('请先填写 API 地址');
    if (!String(cfg.model || '').trim()) throw new Error('请先选择或填写模型名称');
    var headers = { 'Content-Type': 'application/json' };
    var key = String(cfg.apiKey || '').trim();
    if (key) headers['Authorization'] = 'Bearer ' + key;
    var body = JSON.stringify({
      model: String(cfg.model).trim(),
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.2
    });
    var lastErr = null;
    for (var i = 0; i < urls.length; i++) {
      var res = await hostFetch(urls[i], { method: 'POST', headers: headers, body: body });
      if (!res.ok) {
        var txt = await res.text().catch(function () { return ''; });
        lastErr = new Error('模型请求失败 HTTP ' + res.status + (txt ? ('：' + txt.slice(0, 180)) : ''));
        continue;
      }
      var data = await res.json();
      var out = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
      if (typeof out === 'string' && out.trim()) return out;
      throw new Error('模型返回内容为空');
    }
    throw lastErr || new Error('调用自定义模型失败');
  }

  function decodeJsonPointer(ptr) {
    return String(ptr || '').replace(/^\//, '').split('/').map(function (s) {
      return s.replace(/~1/g, '/').replace(/~0/g, '~');
    });
  }

  function setAtPointer(root, pathStr, val, isAdd) {
    var segs = decodeJsonPointer(pathStr);
    if (!segs.length || (segs.length === 1 && segs[0] === '')) {
      return (val && typeof val === 'object') ? cloneDeep(val) : root;
    }
    var cur = root;
    for (var i = 0; i < segs.length - 1; i++) {
      var k = segs[i];
      if (!cur || typeof cur !== 'object') return root;
      if (!Object.prototype.hasOwnProperty.call(cur, k) || cur[k] === null || typeof cur[k] !== 'object') {
        cur[k] = /^\d+$/.test(segs[i + 1]) ? [] : {};
      }
      cur = cur[k];
    }
    var last = segs[segs.length - 1];
    if (Array.isArray(cur)) {
      if (last === '-') cur.push(cloneDeep(val));
      else {
        var idx = parseInt(last, 10);
        if (Number.isFinite(idx) && idx >= 0) {
          if (isAdd && idx < cur.length) cur.splice(idx, 0, cloneDeep(val));
          else cur[idx] = cloneDeep(val);
        }
      }
    } else if (cur && typeof cur === 'object') {
      cur[last] = cloneDeep(val);
    }
    return root;
  }

  function removeAtPointer(root, pathStr) {
    var segs = decodeJsonPointer(pathStr);
    if (!segs.length) return root;
    var cur = root;
    for (var i = 0; i < segs.length - 1; i++) {
      var k = segs[i];
      if (!cur || typeof cur !== 'object' || !Object.prototype.hasOwnProperty.call(cur, k)) return root;
      cur = cur[k];
    }
    var last = segs[segs.length - 1];
    if (Array.isArray(cur)) {
      var idx = parseInt(last, 10);
      if (Number.isFinite(idx) && idx >= 0 && idx < cur.length) cur.splice(idx, 1);
    } else if (cur && typeof cur === 'object') {
      delete cur[last];
    }
    return root;
  }

  function applyMvuTextToStatData(rawText, baseStatData) {
    var nextStat = cloneDeep(baseStatData && typeof baseStatData === 'object' ? baseStatData : {});
    var text = String(rawText || '').trim();
    var mUv = text.match(/<UpdateVariable\b[^>]*>([\s\S]*?)<\/UpdateVariable>/i);
    var body = mUv ? mUv[1] : text;
    var mJp = body.match(/<JSONPatch\b[^>]*>([\s\S]*?)<\/JSONPatch>/i);
    var jpRaw = mJp ? mJp[1].trim() : '';
    if (!jpRaw) {
      var mArr = body.match(/(\[\s*\{[\s\S]*\}\s*\])/);
      if (mArr) jpRaw = mArr[1].trim();
    }
    var opsApplied = 0;
    var summary = [];
    if (jpRaw) {
      jpRaw = jpRaw.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '').trim();
      var ops = JSON.parse(jpRaw);
      if (!Array.isArray(ops)) throw new Error('JSONPatch 必须是数组');
      for (var i = 0; i < ops.length; i++) {
        var op = ops[i];
        if (!op || typeof op !== 'object' || !op.op || !op.path) continue;
        var kind = String(op.op).toLowerCase();
        if (kind === 'add' || kind === 'replace') {
          nextStat = setAtPointer(nextStat, op.path, op.value, kind === 'add');
          opsApplied++;
          summary.push(kind + ' ' + op.path);
        } else if (kind === 'remove') {
          nextStat = removeAtPointer(nextStat, op.path);
          opsApplied++;
          summary.push('remove ' + op.path);
        }
      }
      return { nextStatData: nextStat, opsCount: opsApplied, summary: summary, rawPatch: jpRaw };
    }
    var setCalls = [];
    var reSet = /_\.(set|assign)\(\s*(['"`])((?:\\.|(?!\2)[\s\S])*)\2\s*,\s*([\s\S]*?)\)\s*;/g;
    var sm;
    while ((sm = reSet.exec(body)) !== null) {
      var fnName = sm[1];
      var pathDot = sm[3];
      var valRaw = sm[4].trim();
      try {
        var parsedVal = new Function('return (' + valRaw + ');')();
        var ptr = '/' + pathDot.split('.').map(function (s) { return s.replace(/~/g, '~0').replace(/\//g, '~1'); }).join('/');
        if (fnName === 'assign' && parsedVal && typeof parsedVal === 'object' && !Array.isArray(parsedVal)) {
          Object.keys(parsedVal).forEach(function (subK) {
            setAtPointer(nextStat, ptr + '/' + subK.replace(/~/g, '~0').replace(/\//g, '~1'), parsedVal[subK], false);
          });
        } else {
          setAtPointer(nextStat, ptr, parsedVal, false);
        }
        opsApplied++;
        setCalls.push(fnName + ' ' + pathDot);
      } catch (eEval) {}
    }
    if (!opsApplied) throw new Error('未能从模型输出中解析出有效的 <JSONPatch> 或 MVU 更新指令');
    return { nextStatData: nextStat, opsCount: opsApplied, summary: setCalls, rawPatch: body };
  }

  function cleanFloorStoryText(rawMes) {
    return String(rawMes || '')
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<(UpdateVariable(?:variable)?|JSONPatch|Analysis|Thought|think|thinking|cot|logic_check|douluo_state|douluo_choices|parallel_world|style|script)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '')
      .replace(/<StatusPlaceHolderImpl\s*\/?>/gi, '')
      .trim();
  }

  function detectActiveStageForMvu(ctx) {
    try {
      var th = getTavernHelperApi();
      if (th && typeof th.getVariables === 'function') {
        var cv = th.getVariables({ type: 'chat' });
        var st = cv && cv.kdn_char_agent && cv.kdn_char_agent.worldview && cv.kdn_char_agent.worldview.stage;
        if (st && typeof st === 'string') return st.trim();
      }
      var header = ctx && Array.isArray(ctx.chat) && ctx.chat[0];
      var hv = header && header.chat_metadata && header.chat_metadata.variables;
      var hst = hv && hv.kdn_char_agent && hv.kdn_char_agent.worldview && hv.kdn_char_agent.worldview.stage;
      if (hst && typeof hst === 'string') return hst.trim();
    } catch (e) {}
    return 'modern';
  }

  function pruneStatForMvuPrompt(baseStat, stage) {
    var out = cloneDeep(baseStat || {});
    delete out.女性角色档案;
    delete out.男性角色档案;
    var isEmptyObj = function (v) { return !v || (typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length === 0); };
    if (stage !== 'ancient' && isEmptyObj(out.皇城后宫)) delete out.皇城后宫;
    if (stage !== 'douluo' && isEmptyObj(out.斗罗修炼)) delete out.斗罗修炼;
    if (isEmptyObj(out.调教室)) delete out.调教室;
    return out;
  }

  function filterMvuRuleEntries(entries, activeStage) {
    var picks = [];
    var totalLen = 0;
    for (var i = 0; i < entries.length; i++) {
      var e = entries[i];
      if (!e || typeof e !== 'object') continue;
      var cm = String(e.comment || e.name || '');
      if (!/\[mvu_update\]|MVU更新规则|修炼体系/i.test(cm)) continue;
      var isDouluoEntry = /^斗罗 · /.test(cm);
      var isAncientEntry = /^古朝 · /.test(cm);
      var isDesertEntry = /^潜行者 · |沙漠潜行者/.test(cm);
      if (isDouluoEntry && activeStage !== 'douluo') continue;
      if (isAncientEntry && activeStage !== 'ancient') continue;
      if (isDesertEntry && activeStage !== 'desert_stalker') continue;
      var en = isEntryEnabled(e);
      if (!en && !(isDouluoEntry && activeStage === 'douluo') && !(isAncientEntry && activeStage === 'ancient') && !(isDesertEntry && activeStage === 'desert_stalker')) continue;
      var chunk = '### ' + cm + '\n' + String(e.content || '').trim();
      if (totalLen + chunk.length > 26000) continue;
      picks.push(chunk);
      totalLen += chunk.length;
    }
    return picks.join('\n\n');
  }

  function collectActiveMvuRulesText(ctx, stage) {
    try {
      var activeStage = stage || detectActiveStageForMvu(ctx);
      var chid = ctx.characterId !== undefined ? Number(ctx.characterId) : Number(ctx.this_chid);
      var ch = Array.isArray(ctx.characters) ? ctx.characters[chid] : null;
      var entries = (ch && ch.data && ch.data.character_book && Array.isArray(ch.data.character_book.entries)) ? ch.data.character_book.entries : [];
      return filterMvuRuleEntries(entries, activeStage);
    } catch (e) {
      return '';
    }
  }

  async function collectActiveMvuRulesTextAsync(ctx, stage) {
    try {
      var activeStage = stage || detectActiveStageForMvu(ctx);
      var chid = ctx.characterId !== undefined ? Number(ctx.characterId) : Number(ctx.this_chid);
      var ch = Array.isArray(ctx.characters) ? ctx.characters[chid] : null;
      var primaryWorld = ch ? getPrimaryWorldName(ch) : '';
      var liveEntries = null;
      if (primaryWorld) {
        try {
          var th = getTavernHelperApi();
          if (th && typeof th.getWorldbook === 'function') {
            var thWb = await th.getWorldbook(primaryWorld);
            if (Array.isArray(thWb) && thWb.length) liveEntries = thWb;
          }
        } catch (eTh) {}
        if (!liveEntries) {
          try {
            var stWb = await apiPostJson(ctx, '/api/worldinfo/get', { name: primaryWorld });
            if (stWb && stWb.entries) {
              liveEntries = Array.isArray(stWb.entries)
                ? stWb.entries
                : Object.keys(stWb.entries).map(function (k) { return stWb.entries[k]; });
            }
          } catch (eSt) {}
        }
      }
      if (Array.isArray(liveEntries) && liveEntries.length) {
        var liveRes = filterMvuRuleEntries(liveEntries, activeStage);
        if (liveRes) return liveRes;
      }
      return collectActiveMvuRulesText(ctx, activeStage);
    } catch (e) {
      return collectActiveMvuRulesText(ctx, stage);
    }
  }

  async function reprocessLastFloorMvu(ctx, cfg, onProgress) {
    var reportStep = typeof onProgress === 'function' ? onProgress : function () {};
    if (!ctx || !Array.isArray(ctx.chat) || !ctx.chat.length) throw new Error('当前没有打开任何对话楼层');
    var targetIdx = -1;
    for (var i = ctx.chat.length - 1; i >= 0; i--) {
      if (ctx.chat[i] && !ctx.chat[i].is_user) { targetIdx = i; break; }
    }
    if (targetIdx < 0) throw new Error('当前对话中没有可处理的 AI 楼层');
    var targetMsg = ctx.chat[targetIdx];
    var swipeId = Number(targetMsg.swipe_id) || 0;
    var storyText = cleanFloorStoryText(targetMsg.mes);
    if (!storyText) throw new Error('末楼 #' + targetIdx + ' 去除标签后正文为空，无法进行 MVU 推演');

    var curMvu = null;
    try {
      if (hostWindow && hostWindow.Mvu && typeof hostWindow.Mvu.getMvuData === 'function') {
        curMvu = cloneDeep(hostWindow.Mvu.getMvuData({ type: 'message', message_id: targetIdx }) || {});
      }
    } catch (eM) {}
    if (!curMvu || !curMvu.stat_data) {
      var curV = targetMsg.variables && targetMsg.variables[swipeId];
      curMvu = curV ? cloneDeep(curV) : { stat_data: {} };
    }

    var baseMvu = null;
    if (cfg.baseMode !== 'current' && targetIdx > 0) {
      for (var pIdx = targetIdx - 1; pIdx >= 0; pIdx--) {
        var pm = ctx.chat[pIdx];
        var pSw = Number(pm && pm.swipe_id) || 0;
        var pv = pm && pm.variables && pm.variables[pSw];
        if (pv && pv.stat_data && typeof pv.stat_data === 'object') {
          baseMvu = cloneDeep(pv);
          break;
        }
      }
    }
    if (!baseMvu) baseMvu = cloneDeep(curMvu);
    var baseStat = cloneDeep(baseMvu.stat_data || {});
    var backup = { idx: targetIdx, swipeId: swipeId, prevVars: cloneDeep(curMvu) };

    reportStep('正在收集本卡（含云端扩展）MVU 规则与第 #' + targetIdx + ' 楼正文...');
    var activeStage = detectActiveStageForMvu(ctx);
    var rulesText = await collectActiveMvuRulesTextAsync(ctx, activeStage);
    var promptStat = pruneStatForMvuPrompt(baseStat, activeStage);
    var sysPrompt = '你是 SillyTavern MVU（MagVarUpdate）变量结算引擎。请严格根据【上一状态 stat_data】、【本楼剧情正文】以及【变量更新规则】，生成精确的 RFC-6902 JSONPatch 变量更新指令。\n'
      + '硬要求：\n'
      + '1. 仅输出 <UpdateVariable><JSONPatch>[...]</JSONPatch></UpdateVariable>，禁止输出任何剧情续写或多余闲聊。\n'
      + '2. 每条补丁格式：{ "op": "replace" | "add" | "remove", "path": "/JsonPointer路径", "value": ... }。\n'
      + '3. 只更新正文实际发生或明确应该初始化/变更的变量字段，严禁无端清空已有档案。';
    var userPrompt = (rulesText ? ('【变量更新规则】\n' + rulesText + '\n\n') : '')
      + '【当前基准 stat_data】\n' + JSON.stringify(promptStat) + '\n\n'
      + '【第 #' + targetIdx + ' 楼剧情正文】\n' + storyText;

    var rawOut = '';
    if (cfg.mode === 'tavern') {
      var th = getTavernHelperApi();
      if (!th || typeof th.generateRaw !== 'function') throw new Error('当前未检测到 TavernHelper.generateRaw，请切回自定义模型插头');
      reportStep('正在调用酒馆当前模型重新结算第 #' + targetIdx + ' 楼 MVU...');
      rawOut = await th.generateRaw({
        ordered_prompts: [
          { role: 'system', content: sysPrompt },
          { role: 'user', content: userPrompt }
        ],
        should_stream: false
      });
    } else {
      reportStep('正在调用自定义模型「' + cfg.model + '」重新结算第 #' + targetIdx + ' 楼 MVU...');
      rawOut = await callOpenAiChat(cfg, sysPrompt, userPrompt);
    }

    reportStep('正在解析并写入第 #' + targetIdx + ' 楼 MVU 变量...');
    var parsed = applyMvuTextToStatData(rawOut, baseStat);
    var nextMvu = cloneDeep(baseMvu);
    nextMvu.stat_data = parsed.nextStatData;

    if (hostWindow && hostWindow.Mvu && typeof hostWindow.Mvu.replaceMvuData === 'function') {
      await hostWindow.Mvu.replaceMvuData(nextMvu, { type: 'message', message_id: targetIdx });
    } else {
      if (!Array.isArray(targetMsg.variables)) targetMsg.variables = [];
      targetMsg.variables[swipeId] = nextMvu;
      if (typeof ctx.saveChat === 'function') await ctx.saveChat();
    }
    try {
      var emit = (typeof eventEmit === 'function' ? eventEmit : null) || (hostWindow && hostWindow.eventEmit);
      if (typeof emit === 'function') emit('VARIABLE_CHANGED');
      if (hostWindow && typeof hostWindow.__shnForceRender === 'function') hostWindow.__shnForceRender();
    } catch (eEv) {}

    return {
      idx: targetIdx,
      opsCount: parsed.opsCount,
      summary: parsed.summary,
      backup: backup
    };
  }

  async function openMigratorModal(initialMode) {
    if (runtime.destroyed) return;
    var ctx = getStContext();
    var doc = getHostDocument();
    if (!ctx || !doc) return;
    ensureStyle();
    closeMigratorModal();

    var curChid = ctx.characterId !== undefined ? Number(ctx.characterId) : Number(ctx.this_chid);
    var curChatId = '';
    try {
      curChatId = String((typeof ctx.getCurrentChatId === 'function' ? ctx.getCurrentChatId() : ctx.chatId) || '').replace(/\.jsonl$/i, '');
    } catch (eC) {}

    var state = {
      tab: initialMode === 'slim' ? 'slim' : (initialMode === 'mvu' ? 'mvu' : 'cross'),
      showAllChars: false,
      chars: classifyAndSortCharacters(ctx.characters, false),
      srcAvatar: '',
      dstAvatar: '',
      slimAvatar: '',
      chats: [],
      selectedIds: Object.create(null),
      slimChatId: curChatId,
      floorModeCross: 'all',
      floorModeSlim: 'last20',
      customStart: 0,
      customEnd: 20,
      preserveMedia: true,
      preserveScout: true,
      pruneOldFloorVars: true,
      deleteOldWorldbook: false,
      loadingChats: false,
      fetchingModels: false,
      mvuCfg: loadMvuReprocessCfg(),
      lastMvuBackup: null,
      busy: false,
      statusText: '',
      statusType: ''
    };

    var curCharItem = state.chars.find(function (c) { return c.chid === curChid; }) || null;
    if (!curCharItem && Number.isFinite(curChid) && Array.isArray(ctx.characters) && ctx.characters[curChid]) {
      state.showAllChars = true;
      state.chars = classifyAndSortCharacters(ctx.characters, true);
      curCharItem = state.chars.find(function (c) { return c.chid === curChid; }) || null;
    }
    state.slimAvatar = (curCharItem && curCharItem.avatar) || (state.chars[0] && state.chars[0].avatar) || '';

    if (state.chars.length >= 2) {
      state.dstAvatar = state.chars[0].avatar;
      state.srcAvatar = state.chars[1].avatar;
    } else if (state.chars.length === 1) {
      state.dstAvatar = state.chars[0].avatar;
      state.srcAvatar = state.chars[0].avatar;
    }

    var overlay = doc.createElement('div');
    overlay.id = MODAL_ID;
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', '万界神豪一键版本迁移与瘦身');
    doc.body.appendChild(overlay);
    attachModalViewportSync(overlay);
    overlay.addEventListener('click', function (ev) {
      if (ev.target === overlay && !state.busy) closeMigratorModal();
    });

    var onEsc = function (ev) {
      if (ev.key === 'Escape' && !state.busy) {
        doc.removeEventListener('keydown', onEsc);
        closeMigratorModal();
      }
    };
    doc.addEventListener('keydown', onEsc);
    runtime.disposers.push(function () { try { doc.removeEventListener('keydown', onEsc); } catch (e) {} });

    function findChar(avatar) {
      return state.chars.find(function (x) { return x.avatar === avatar; }) || null;
    }

    function activeFloorMode() {
      return state.tab === 'slim' ? state.floorModeSlim : state.floorModeCross;
    }

    function renderFloorChipsHtml(isSlim) {
      var curM = isSlim ? state.floorModeSlim : state.floorModeCross;
      var opts = isSlim
        ? [['last10', '最近 10 楼'], ['last20', '最近 20 楼(推荐)'], ['last30', '最近 30 楼'], ['custom', '自定义区间']]
        : [['all', '全部楼层(原样)'], ['last10', '最近 10 楼'], ['last20', '最近 20 楼'], ['last30', '最近 30 楼'], ['custom', '自定义区间']];
      var chips = opts.map(function (p) {
        return '<button type="button" class="shn-mig-chip' + (curM === p[0] ? ' is-on' : '') + '" data-mig-fmode="' + p[0] + '"' + (state.busy ? ' disabled' : '') + '>' + p[1] + '</button>';
      }).join('');
      var customRow = curM === 'custom'
        ? '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:2px;"><span>保留第</span><input type="number" min="0" class="shn-mig-num" id="shn-mig-fstart" value="' + escHtml(state.customStart) + '"' + (state.busy ? ' disabled' : '') + '><span>楼 ~ 第</span><input type="number" min="0" class="shn-mig-num" id="shn-mig-fend" value="' + escHtml(state.customEnd) + '"' + (state.busy ? ' disabled' : '') + '><span>楼（另保留 0 楼基底）</span></div>'
        : '';
      var tip = curM === 'all'
        ? '保留全部楼层与原始分支，同时清理每楼 initialized_lorebooks 旧版本世界书残键。'
        : '只保留 0 楼 + 所选近期楼层并清理历史废稿 Swipe，但 <b>100% 全量保留 ACU 全部数据库表格、MVU 最新状态、星探与 9 组本地状态</b>（原旧存档不动）。';
      return '<div class="shn-mig-box">'
        + '<div class="shn-mig-lbl">楼层范围（数据库记忆均全量迁移）</div>'
        + '<div class="shn-mig-chips">' + chips + '</div>'
        + customRow
        + '<div style="font-size:11.5px;opacity:.8;line-height:1.45;">' + tip + '</div>'
        + '</div>';
    }

    function render() {
      var isSlim = state.tab === 'slim';
      var isMvu = state.tab === 'mvu';
      var srcItem = isSlim ? findChar(state.slimAvatar) : findChar(state.srcAvatar);
      var dstItem = isSlim ? srcItem : findChar(state.dstAvatar);
      var selCount = isSlim
        ? (state.slimChatId ? 1 : 0)
        : (isMvu ? 1 : Object.keys(state.selectedIds).filter(function (k) { return state.selectedIds[k]; }).length);
      var sameCardErr = !isSlim && !isMvu && srcItem && dstItem && srcItem.avatar === dstItem.avatar;

      var charOpts = function (chosenAvatar) {
        return state.chars.map(function (c) {
          var lbl = c.verLabel !== '未标版本' ? (c.verLabel + ' · ' + c.name) : c.name;
          return '<option value="' + escHtml(c.avatar) + '"' + (c.avatar === chosenAvatar ? ' selected' : '') + '>' + escHtml(lbl) + '</option>';
        }).join('');
      };

      var mainBodyHtml = '';
      if (isMvu) {
        var mc = state.mvuCfg;
        var lastAiIdx = -1;
        if (Array.isArray(ctx.chat)) {
          for (var ci = ctx.chat.length - 1; ci >= 0; ci--) {
            if (ctx.chat[ci] && !ctx.chat[ci].is_user) { lastAiIdx = ci; break; }
          }
        }
        var lastPreview = lastAiIdx >= 0 ? cleanFloorStoryText(ctx.chat[lastAiIdx].mes).slice(0, 120) : '';
        var modelOpts = (mc.models || []).map(function (mId) {
          return '<option value="' + escHtml(mId) + '"' + (mId === mc.model ? ' selected' : '') + '>' + escHtml(mId) + '</option>';
        }).join('');
        var isCustom = mc.mode !== 'tavern';
        mainBodyHtml =
          '<div class="shn-mig-box">'
          + '<div class="shn-mig-lbl">当前末楼定位</div>'
          + (lastAiIdx >= 0
              ? ('<div style="font-size:12px;">将重新结算第 <b>#' + lastAiIdx + ' 楼</b>（共 ' + ctx.chat.length + ' 楼）：<span style="opacity:.8;">' + escHtml(lastPreview || '（仅标签内容）') + (lastPreview.length >= 120 ? '…' : '') + '</span></div>')
              : '<div style="font-size:12px;color:#fda4af;">当前对话暂无可重处理的 AI 楼层</div>')
          + '<div class="shn-mig-chips" style="margin-top:4px;">'
          + '<button type="button" class="shn-mig-chip' + (mc.baseMode !== 'current' ? ' is-on' : '') + '" data-mvu-base="prev"' + (state.busy ? ' disabled' : '') + '>基于上一楼变量基线重算(推荐)</button>'
          + '<button type="button" class="shn-mig-chip' + (mc.baseMode === 'current' ? ' is-on' : '') + '" data-mvu-base="current"' + (state.busy ? ' disabled' : '') + '>基于当前末楼增量修补</button>'
          + '</div></div>'
          + '<div class="shn-mig-box">'
          + '<div class="shn-mig-lbl">🔌 模型配置插头（独立用于变量结算，不改主对话配置）</div>'
          + '<div class="shn-mig-chips">'
          + '<button type="button" class="shn-mig-chip' + (isCustom ? ' is-on' : '') + '" data-mvu-mode="custom"' + (state.busy ? ' disabled' : '') + '>🔌 自定义 OpenAI 接口（可拉取模型）</button>'
          + '<button type="button" class="shn-mig-chip' + (!isCustom ? ' is-on' : '') + '" data-mvu-mode="tavern"' + (state.busy ? ' disabled' : '') + '>🍷 走酒馆当前连接模型</button>'
          + '</div>'
          + (isCustom ? (
              '<div class="shn-mig-field" style="margin-top:4px;"><label class="shn-mig-lbl" for="shn-mvu-url">API Base URL（兼容 OpenAI /v1/models 与 /v1/chat/completions）</label>'
              + '<input type="text" class="shn-mig-sel" id="shn-mvu-url" placeholder="例如：https://api.openai.com/v1 或 http://127.0.0.1:8080/v1" value="' + escHtml(mc.apiUrl) + '"' + (state.busy ? ' disabled' : '') + '></div>'
              + '<div class="shn-mig-field"><label class="shn-mig-lbl" for="shn-mvu-key">API Key（本地接口无鉴权可留空）</label>'
              + '<div style="display:flex;gap:6px;"><input type="' + (mc.showKey ? 'text' : 'password') + '" class="shn-mig-sel" id="shn-mvu-key" style="flex:1;" placeholder="sk-..." value="' + escHtml(mc.apiKey) + '"' + (state.busy ? ' disabled' : '') + '>'
              + '<button type="button" class="shn-mig-btn" id="shn-mvu-eye" style="padding:4px 9px;font-size:11.5px;">' + (mc.showKey ? '隐藏' : '显示') + '</button></div></div>'
              + '<div class="shn-mig-field"><label class="shn-mig-lbl">选择或输入变量处理模型（支持一键拉取列表）</label>'
              + '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">'
              + ((mc.models && mc.models.length)
                  ? ('<select class="shn-mig-sel" id="shn-mvu-model-sel" style="flex:1;min-width:170px;"' + (state.busy ? ' disabled' : '') + '><option value="">-- 请选择已拉取模型 (' + mc.models.length + ') --</option>' + modelOpts + '</select>')
                  : '')
              + '<input type="text" class="shn-mig-sel" id="shn-mvu-model-in" style="flex:1;min-width:160px;" placeholder="手填或由左侧下拉选中模型名" value="' + escHtml(mc.model) + '"' + (state.busy ? ' disabled' : '') + '>'
              + '<button type="button" class="shn-mig-btn" id="shn-mvu-fetch"' + (state.busy || state.fetchingModels ? ' disabled' : '') + '>' + (state.fetchingModels ? '拉取中...' : '🔄 拉取模型') + '</button>'
              + '</div></div>'
            ) : '<div style="font-size:11.5px;opacity:.82;margin-top:4px;">将直接通过 <code>TavernHelper.generateRaw</code> 调用酒馆当前已连接的模型完成末楼变量重算。</div>')
          + '</div>'
          + (state.lastMvuBackup ? '<div style="display:flex;justify-content:flex-end;"><button type="button" class="shn-mig-btn" id="shn-mvu-rollback"' + (state.busy ? ' disabled' : '') + '>↩ 撤销第 #' + state.lastMvuBackup.idx + ' 楼本次重处理</button></div>' : '');
      } else if (!isSlim) {
        var chatsHtml = '';
        if (state.loadingChats) {
          chatsHtml = '<div style="padding:10px;text-align:center;font-size:12px;opacity:.8;">正在读取来源卡聊天列表...</div>';
        } else if (!state.chats.length) {
          chatsHtml = '<div style="padding:10px;text-align:center;font-size:12px;opacity:.75;">当前来源版本暂无已保存的聊天记录</div>';
        } else {
          chatsHtml = state.chats.map(function (ch) {
            var checked = !!state.selectedIds[ch.fileId];
            var prevTxt = (!ch.preview || ch.preview === '[The message is empty]') ? '（含变量 / 状态栏楼层）' : ch.preview;
            return '<label class="shn-mig-chatrow">'
              + '<input type="checkbox" data-mig-chat="' + escHtml(ch.fileId) + '"' + (checked ? ' checked' : '') + (state.busy ? ' disabled' : '') + '>'
              + '<span class="shn-mig-chatmeta">'
              + '<span class="shn-mig-chatname">' + escHtml(ch.fileId) + ' <span style="opacity:.7;font-weight:400;">(' + ch.itemsCount + ' 楼' + (ch.fileSize ? (' · ' + escHtml(ch.fileSize)) : '') + ')</span></span>'
              + '<span class="shn-mig-chatprev">' + escHtml(prevTxt) + '</span>'
              + '</span></label>';
          }).join('');
        }

        var canDelWb = !!(srcItem && dstItem && srcItem.worldName && dstItem.worldName && srcItem.worldName !== dstItem.worldName);
        mainBodyHtml =
          '<div class="shn-mig-verbox">'
          + '<div class="shn-mig-field"><label class="shn-mig-lbl" for="shn-mig-src">① 从哪个版本迁出（旧卡不删）</label><select class="shn-mig-sel" id="shn-mig-src"' + (state.busy ? ' disabled' : '') + '>' + charOpts(state.srcAvatar) + '</select></div>'
          + '<button type="button" class="shn-mig-swap" id="shn-mig-swap" title="互换来源与目标版本"' + (state.busy ? ' disabled' : '') + '>⇄</button>'
          + '<div class="shn-mig-field"><label class="shn-mig-lbl" for="shn-mig-dst">② 移动到哪个版本（防覆盖）</label><select class="shn-mig-sel" id="shn-mig-dst"' + (state.busy ? ' disabled' : '') + '>' + charOpts(state.dstAvatar) + '</select></div>'
          + '</div>'
          + '<div class="shn-mig-toolbar">'
          + '<label style="display:inline-flex;align-items:center;gap:5px;cursor:pointer;"><input type="checkbox" id="shn-mig-allchars"' + (state.showAllChars ? ' checked' : '') + (state.busy ? ' disabled' : '') + '><span>显示酒馆全部角色卡（当前 ' + state.chars.length + ' 张）</span></label>'
          + '<span style="display:inline-flex;align-items:center;gap:6px;"><span style="font-weight:600;">已选 ' + selCount + ' 条</span><button type="button" class="shn-mig-btn" id="shn-mig-selall"' + (state.busy || !state.chats.length ? ' disabled' : '') + '>全选</button><button type="button" class="shn-mig-btn" id="shn-mig-selnone"' + (state.busy || !state.chats.length ? ' disabled' : '') + '>清空</button></span>'
          + '</div>'
          + '<div class="shn-mig-chats">' + chatsHtml + '</div>'
          + renderFloorChipsHtml(false)
          + '<div class="shn-mig-box" style="gap:5px;">'
          + '<label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;font-size:11.5px;color:var(--SmartThemeQuoteColor,#f3d778);"><input type="checkbox" id="shn-mig-scout"' + (state.preserveScout ? ' checked' : '') + (state.busy ? ' disabled' : '') + '><span>保留并同步神豪星探生成内容（人设档案 / 成长记录 / 忽略名单 / 世界书 [人物] 条目）</span></label>'
          + '<label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;font-size:11.5px;color:var(--SmartThemeQuoteColor,#f3d778);"><input type="checkbox" id="shn-mig-media"' + (state.preserveMedia ? ' checked' : '') + (state.busy ? ' disabled' : '') + '><span>保留并迁移已生成的立绘 / 头像与图册媒体（含软删历史，原卡完好保留）</span></label>'
          + '<label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;font-size:11.5px;"><input type="checkbox" id="shn-mig-prunevars"' + (state.pruneOldFloorVars ? ' checked' : '') + (state.busy ? ' disabled' : '') + '><span>顺带瘦身更早楼层的冗余变量快照（保留 0 楼与近 10 楼并限窗旧账本，防大存档卡顿）</span></label>'
          + '<div style="font-size:11.5px;opacity:.88;">✓ 自动识别 16 大世界观 / 同人 / 族裔：迁入减负轻卡时自动双镜像拉齐并回读核验云端世界书，绝不缺内容；同时完成 v1.8.x 字段自愈与旧世界书清理。</div>'
          + (canDelWb
            ? '<label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;font-size:11.5px;color:#e58a8a;"><input type="checkbox" id="shn-mig-delwb"' + (state.deleteOldWorldbook ? ' checked' : '') + (state.busy ? ' disabled' : '') + '><span>同时从世界书库彻底删除旧版主世界书「' + escHtml(srcItem.worldName) + '」（慎选）</span></label>'
            : '')
          + '</div>';
      } else {
        var slimChatOpts = state.chats.map(function (ch) {
          return '<option value="' + escHtml(ch.fileId) + '"' + (ch.fileId === state.slimChatId ? ' selected' : '') + '>' + escHtml(ch.fileId + ' (' + ch.itemsCount + ' 楼' + (ch.fileSize ? (' · ' + ch.fileSize) : '') + ')') + '</option>';
        }).join('');
        mainBodyHtml =
          '<div class="shn-mig-box">'
          + '<div class="shn-mig-field"><label class="shn-mig-lbl" for="shn-mig-slimchar">当前角色卡</label><select class="shn-mig-sel" id="shn-mig-slimchar"' + (state.busy ? ' disabled' : '') + '>' + charOpts(state.slimAvatar) + '</select></div>'
          + '<div class="shn-mig-field"><label class="shn-mig-lbl" for="shn-mig-slimchat">选择要瘦身开新的高楼层会话（原旧会话 100% 保留）</label>'
          + (state.loadingChats
            ? '<div style="font-size:12px;opacity:.75;padding:6px 0;">正在读取会话列表...</div>'
            : (state.chats.length
              ? '<select class="shn-mig-sel" id="shn-mig-slimchat"' + (state.busy ? ' disabled' : '') + '>' + slimChatOpts + '</select>'
              : '<div style="font-size:12px;opacity:.75;padding:4px 0;">当前角色卡暂无已保存会话</div>'))
          + '</div>'
          + '</div>'
          + renderFloorChipsHtml(true)
          + '<div class="shn-mig-box" style="font-size:11.5px;opacity:.88;">原理：提取全部楼层合并后的完整 <b>ACU 数据库</b> ＋ 最新完整 <b>MVU 变量与星探档案</b> ＋ <b>10 组本地状态</b> 写入新轻量化会话，并自动校验补全减负轻卡对应世界观的云端世界书，原旧会话毫发无损。</div>';
      }

      var footLeft = isMvu
        ? '末楼 MVU 重处理 · 自动刷新状态栏与小手机'
        : (isSlim
          ? (srcItem ? escHtml('同卡瘦身开新 · ' + srcItem.verLabel) : '')
          : (sameCardErr ? '⚠ 跨版本请选择不同卡片（同卡请切到右侧「同卡瘦身新会话」）' : (srcItem && dstItem ? escHtml(srcItem.verLabel + ' ➔ ' + dstItem.verLabel) : '')));

      overlay.innerHTML =
        '<div class="shn-mig-card">'
        + '<div class="shn-mig-head"><span class="shn-mig-title">📦 一键版本迁移 & 高楼层瘦身 v' + escHtml(VERSION) + '</span>'
        + '<button type="button" class="shn-mig-close" id="shn-mig-close"' + (state.busy ? ' disabled' : '') + '>✕</button></div>'
        + '<div class="shn-mig-tabs">'
        + '<button type="button" class="shn-mig-tab' + (state.tab === 'cross' ? ' is-active' : '') + '" id="shn-mig-tab-cross"' + (state.busy ? ' disabled' : '') + '>📦 跨版本迁移</button>'
        + '<button type="button" class="shn-mig-tab' + (state.tab === 'slim' ? ' is-active' : '') + '" id="shn-mig-tab-slim"' + (state.busy ? ' disabled' : '') + '>⚡ 同卡瘦身新会话</button>'
        + '<button type="button" class="shn-mig-tab' + (state.tab === 'mvu' ? ' is-active' : '') + '" id="shn-mig-tab-mvu"' + (state.busy ? ' disabled' : '') + '>🔧 末楼 MVU 重处理</button>'
        + '</div>'
        + '<div class="shn-mig-body">'
        + mainBodyHtml
        + (state.statusText ? ('<div class="shn-mig-status ' + (state.statusType ? ('is-' + state.statusType) : '') + '">' + escHtml(state.statusText) + '</div>') : '')
        + '</div>'
        + '<div class="shn-mig-foot">'
        + '<span style="font-size:12px;opacity:.85;font-weight:600;">' + footLeft + '</span>'
        + '<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;">'
        + (!isMvu ? '<button type="button" class="shn-mig-btn" id="shn-mig-repair-wb" title="已迁移到减负轻卡？点此按当前聊天世界观一键核验并补全缺失的云端世界书"' + (state.busy ? ' disabled' : '') + '>🩹 补全当前卡世界书</button>' : '')
        + '<button type="button" class="shn-mig-btn" id="shn-mig-cancel"' + (state.busy ? ' disabled' : '') + '>关闭</button>'
        + '<button type="button" class="shn-mig-btn is-primary" id="shn-mig-go"' + (state.busy || sameCardErr || !selCount ? ' disabled' : '') + '>' + (state.busy ? '处理中...' : (isMvu ? '⚡ 重新处理末楼 MVU' : (isSlim ? '⚡ 一键瘦身并开新会话' : '一键迁移并打开'))) + '</button>'
        + '</div></div></div>';

      bindModalEvents();
    }

    async function loadChatsForAvatar(avatar, isSlimMode) {
      var item = findChar(avatar);
      state.chats = [];
      if (!isSlimMode) state.selectedIds = Object.create(null);
      if (!item) { render(); return; }
      state.loadingChats = true;
      render();
      try {
        state.chats = await fetchCharacterChats(ctx, item.avatar);
        if (isSlimMode) {
          var hitCur = state.chats.find(function (c) { return c.fileId === curChatId; });
          state.slimChatId = hitCur ? hitCur.fileId : (state.chats[0] ? state.chats[0].fileId : '');
        } else if (state.chats.length) {
          state.selectedIds[state.chats[0].fileId] = true;
        }
      } catch (e) {
        state.statusType = 'err';
        state.statusText = '读取聊天列表失败：' + (e && e.message ? e.message : String(e));
      } finally {
        state.loadingChats = false;
        render();
      }
    }

    async function autoPickDefaultSourceWithChats() {
      if (state.tab === 'slim') {
        await loadChatsForAvatar(state.slimAvatar, true);
        return;
      }
      if (state.chars.length < 2) {
        await loadChatsForAvatar(state.srcAvatar, false);
        return;
      }
      for (var i = 1; i < state.chars.length; i++) {
        try {
          var chs = await fetchCharacterChats(ctx, state.chars[i].avatar);
          if (chs.length > 0) {
            state.srcAvatar = state.chars[i].avatar;
            state.chats = chs;
            state.selectedIds = Object.create(null);
            state.selectedIds[chs[0].fileId] = true;
            render();
            return;
          }
        } catch (e) {}
      }
      await loadChatsForAvatar(state.srcAvatar, false);
    }

    function bindModalEvents() {
      var closeBtn = doc.getElementById('shn-mig-close');
      var cancelBtn = doc.getElementById('shn-mig-cancel');
      if (closeBtn) closeBtn.onclick = function () { if (!state.busy) closeMigratorModal(); };
      if (cancelBtn) cancelBtn.onclick = function () { if (!state.busy) closeMigratorModal(); };

      var tabCross = doc.getElementById('shn-mig-tab-cross');
      var tabSlim = doc.getElementById('shn-mig-tab-slim');
      var tabMvu = doc.getElementById('shn-mig-tab-mvu');
      if (tabCross) tabCross.onclick = function () {
        if (state.busy || state.tab === 'cross') return;
        state.tab = 'cross';
        state.statusText = '';
        state.statusType = '';
        autoPickDefaultSourceWithChats();
      };
      if (tabSlim) tabSlim.onclick = function () {
        if (state.busy || state.tab === 'slim') return;
        state.tab = 'slim';
        state.statusText = '';
        state.statusType = '';
        loadChatsForAvatar(state.slimAvatar, true);
      };
      if (tabMvu) tabMvu.onclick = function () {
        if (state.busy || state.tab === 'mvu') return;
        state.tab = 'mvu';
        state.statusText = '';
        state.statusType = '';
        render();
      };

      overlay.querySelectorAll('[data-mvu-mode]').forEach(function (b) {
        b.onclick = function () {
          if (state.busy) return;
          state.mvuCfg.mode = b.getAttribute('data-mvu-mode') === 'tavern' ? 'tavern' : 'custom';
          saveMvuReprocessCfg(state.mvuCfg);
          render();
        };
      });
      overlay.querySelectorAll('[data-mvu-base]').forEach(function (b) {
        b.onclick = function () {
          if (state.busy) return;
          state.mvuCfg.baseMode = b.getAttribute('data-mvu-base') === 'current' ? 'current' : 'prev';
          saveMvuReprocessCfg(state.mvuCfg);
          render();
        };
      });
      var mvuUrl = doc.getElementById('shn-mvu-url');
      if (mvuUrl) mvuUrl.oninput = function () { state.mvuCfg.apiUrl = mvuUrl.value; saveMvuReprocessCfg(state.mvuCfg); };
      var mvuKey = doc.getElementById('shn-mvu-key');
      if (mvuKey) mvuKey.oninput = function () { state.mvuCfg.apiKey = mvuKey.value; saveMvuReprocessCfg(state.mvuCfg); };
      var mvuEye = doc.getElementById('shn-mvu-eye');
      if (mvuEye) mvuEye.onclick = function () { state.mvuCfg.showKey = !state.mvuCfg.showKey; render(); };
      var mvuSel = doc.getElementById('shn-mvu-model-sel');
      if (mvuSel) mvuSel.onchange = function () {
        if (mvuSel.value) {
          state.mvuCfg.model = mvuSel.value;
          saveMvuReprocessCfg(state.mvuCfg);
          var mIn = doc.getElementById('shn-mvu-model-in');
          if (mIn) mIn.value = mvuSel.value;
        }
      };
      var mvuIn = doc.getElementById('shn-mvu-model-in');
      if (mvuIn) mvuIn.oninput = function () { state.mvuCfg.model = mvuIn.value; saveMvuReprocessCfg(state.mvuCfg); };
      var mvuFetchBtn = doc.getElementById('shn-mvu-fetch');
      if (mvuFetchBtn) mvuFetchBtn.onclick = async function () {
        if (state.busy || state.fetchingModels) return;
        state.fetchingModels = true;
        state.statusType = '';
        state.statusText = '正在拉取模型列表...';
        render();
        try {
          var ids = await fetchOpenAiModels(state.mvuCfg);
          state.mvuCfg.models = ids;
          if (!state.mvuCfg.model || ids.indexOf(state.mvuCfg.model) < 0) {
            state.mvuCfg.model = ids[0] || '';
          }
          saveMvuReprocessCfg(state.mvuCfg);
          state.statusType = 'ok';
          state.statusText = '✔ 成功拉取 ' + ids.length + ' 个可用模型' + (state.mvuCfg.model ? ('（当前选中：' + state.mvuCfg.model + '）') : '');
        } catch (err) {
          state.statusType = 'err';
          state.statusText = '✘ 拉取模型失败：' + (err && err.message ? err.message : String(err));
        } finally {
          state.fetchingModels = false;
          render();
        }
      };
      var mvuRollbackBtn = doc.getElementById('shn-mvu-rollback');
      if (mvuRollbackBtn) mvuRollbackBtn.onclick = async function () {
        var bk = state.lastMvuBackup;
        if (!bk || state.busy) return;
        state.busy = true;
        render();
        try {
          if (hostWindow && hostWindow.Mvu && typeof hostWindow.Mvu.replaceMvuData === 'function') {
            await hostWindow.Mvu.replaceMvuData(bk.prevVars, { type: 'message', message_id: bk.idx });
          } else if (ctx.chat && ctx.chat[bk.idx]) {
            if (!Array.isArray(ctx.chat[bk.idx].variables)) ctx.chat[bk.idx].variables = [];
            ctx.chat[bk.idx].variables[bk.swipeId] = bk.prevVars;
            if (typeof ctx.saveChat === 'function') await ctx.saveChat();
          }
          try { if (hostWindow && typeof hostWindow.__shnForceRender === 'function') hostWindow.__shnForceRender(); } catch (eR) {}
          state.lastMvuBackup = null;
          state.statusType = 'ok';
          state.statusText = '↩ 已恢复第 #' + bk.idx + ' 楼重处理前的 MVU 变量状态。';
        } catch (err) {
          state.statusType = 'err';
          state.statusText = '✘ 撤销失败：' + (err && err.message ? err.message : String(err));
        } finally {
          state.busy = false;
          render();
        }
      };

      var allChk = doc.getElementById('shn-mig-allchars');
      if (allChk) allChk.onchange = function () {
        state.showAllChars = !!allChk.checked;
        state.chars = classifyAndSortCharacters(ctx.characters, state.showAllChars);
        if (!findChar(state.srcAvatar) && state.chars[1]) state.srcAvatar = state.chars[1].avatar;
        if (!findChar(state.dstAvatar) && state.chars[0]) state.dstAvatar = state.chars[0].avatar;
        loadChatsForAvatar(state.srcAvatar, false);
      };

      var srcSel = doc.getElementById('shn-mig-src');
      if (srcSel) srcSel.onchange = function () {
        state.srcAvatar = srcSel.value;
        state.statusText = '';
        state.statusType = '';
        loadChatsForAvatar(state.srcAvatar, false);
      };

      var dstSel = doc.getElementById('shn-mig-dst');
      if (dstSel) dstSel.onchange = function () {
        state.dstAvatar = dstSel.value;
        render();
      };

      var swapBtn = doc.getElementById('shn-mig-swap');
      if (swapBtn) swapBtn.onclick = function () {
        if (state.busy) return;
        var tmp = state.srcAvatar;
        state.srcAvatar = state.dstAvatar;
        state.dstAvatar = tmp;
        state.statusText = '';
        state.statusType = '';
        loadChatsForAvatar(state.srcAvatar, false);
      };

      var slimCharSel = doc.getElementById('shn-mig-slimchar');
      if (slimCharSel) slimCharSel.onchange = function () {
        state.slimAvatar = slimCharSel.value;
        state.statusText = '';
        state.statusType = '';
        loadChatsForAvatar(state.slimAvatar, true);
      };

      var slimChatSel = doc.getElementById('shn-mig-slimchat');
      if (slimChatSel) slimChatSel.onchange = function () {
        state.slimChatId = slimChatSel.value;
        render();
      };

      var selAllBtn = doc.getElementById('shn-mig-selall');
      if (selAllBtn) selAllBtn.onclick = function () {
        state.chats.forEach(function (c) { state.selectedIds[c.fileId] = true; });
        render();
      };
      var selNoneBtn = doc.getElementById('shn-mig-selnone');
      if (selNoneBtn) selNoneBtn.onclick = function () {
        state.selectedIds = Object.create(null);
        render();
      };

      overlay.querySelectorAll('[data-mig-chat]').forEach(function (inp) {
        inp.onchange = function () {
          var id = inp.getAttribute('data-mig-chat');
          if (inp.checked) state.selectedIds[id] = true;
          else delete state.selectedIds[id];
          render();
        };
      });

      overlay.querySelectorAll('[data-mig-fmode]').forEach(function (btn) {
        btn.onclick = function () {
          if (state.busy) return;
          var fm = btn.getAttribute('data-mig-fmode');
          if (state.tab === 'slim') state.floorModeSlim = fm;
          else state.floorModeCross = fm;
          render();
        };
      });

      var fStart = doc.getElementById('shn-mig-fstart');
      if (fStart) fStart.onchange = function () { state.customStart = Math.max(0, parseInt(fStart.value, 10) || 0); };
      var fEnd = doc.getElementById('shn-mig-fend');
      if (fEnd) fEnd.onchange = function () { state.customEnd = Math.max(0, parseInt(fEnd.value, 10) || 0); };

      var scoutChk = doc.getElementById('shn-mig-scout');
      if (scoutChk) scoutChk.onchange = function () { state.preserveScout = !!scoutChk.checked; };

      var mediaChk = doc.getElementById('shn-mig-media');
      if (mediaChk) mediaChk.onchange = function () { state.preserveMedia = !!mediaChk.checked; };

      var pruneChk = doc.getElementById('shn-mig-prunevars');
      if (pruneChk) pruneChk.onchange = function () { state.pruneOldFloorVars = !!pruneChk.checked; };

      var delWbChk = doc.getElementById('shn-mig-delwb');
      if (delWbChk) delWbChk.onchange = function () { state.deleteOldWorldbook = !!delWbChk.checked; };

      var repairWbBtn = doc.getElementById('shn-mig-repair-wb');
      if (repairWbBtn) repairWbBtn.onclick = async function () {
        if (state.busy) return;
        state.busy = true;
        state.statusType = '';
        state.statusText = '正在检测当前聊天世界观并补全云端世界书...';
        render();
        try {
          var rep = await repairCurrentCardCloudWorldbook(ctx, function (msg) {
            state.statusText = msg;
            var stBox = overlay.querySelector('.shn-mig-status');
            if (stBox) stBox.textContent = msg;
          });
          var cw = rep.cloudWorldbook;
          var rl = [];
          rl.push((cw.ok ? '✔ ' : '⚠ ') + '当前卡【' + rep.charName + '】世界书核验完成（世界观：' + cw.activeStageName + '）');
          if (cw.neededPacks.length) {
            var pkTxt = (cw.packDetails || []).map(function (d) { return d.label + '(' + d.presentCount + '/' + d.expectedCount + ')'; }).join('、');
            rl.push('• 扩展世界书：' + pkTxt + (cw.addedEntries > 0 ? ('，本次新补齐 ' + cw.addedEntries + ' 条') : '，均已完整就位'));
          } else {
            rl.push('• 当前世界观仅需卡内核心世界书，已按设定同步 ' + cw.toggledCount + ' 条条目开关');
          }
          if (cw.missingCoreEntries && cw.missingCoreEntries.length) {
            rl.push('• ⚠ 缺少核心条目：' + cw.missingCoreEntries.join('、'));
          }
          if (cw.missingPackEntries && cw.missingPackEntries.length) {
            rl.push('• ⚠ 仍未补齐的扩展包：' + cw.missingPackEntries.join('、'));
          }
          if (cw.warnings && cw.warnings.length) {
            rl.push('• ⚠ 提示：' + cw.warnings.join('；'));
          }
          if (rep.cloudScripts && rep.cloudScripts.isCloudCard) {
            rl.push('• 轻卡云端脚本：' + rep.cloudScripts.readyCount + '/' + rep.cloudScripts.totalRequired + ' 就绪' + (rep.cloudScripts.failedModules.length ? ('（⚠ 失败：' + rep.cloudScripts.failedModules.join('、') + '）') : ''));
          }
          state.statusType = cw.ok ? 'ok' : 'err';
          state.statusText = rl.join('\n');
        } catch (err) {
          state.statusType = 'err';
          state.statusText = '✘ 补全当前卡世界书失败：' + (err && err.message ? err.message : String(err));
        } finally {
          state.busy = false;
          render();
        }
      };

      var goBtn = doc.getElementById('shn-mig-go');
      if (goBtn) goBtn.onclick = async function () {
        if (state.busy) return;
        if (state.tab === 'mvu') {
          state.busy = true;
          state.statusType = '';
          state.statusText = '正在准备末楼 MVU 重处理...';
          render();
          try {
            saveMvuReprocessCfg(state.mvuCfg);
            var mvuRes = await reprocessLastFloorMvu(ctx, state.mvuCfg, function (msg) {
              state.statusText = msg;
              var stBox = overlay.querySelector('.shn-mig-status');
              if (stBox) stBox.textContent = msg;
            });
            state.lastMvuBackup = mvuRes.backup;
            state.statusType = 'ok';
            state.statusText = '✔ 第 #' + mvuRes.idx + ' 楼 MVU 变量已重新处理（共应用 ' + mvuRes.opsCount + ' 条变更，状态栏与小手机已同步刷新）：\n'
              + mvuRes.summary.slice(0, 8).map(function (x) { return '• ' + x; }).join('\n')
              + (mvuRes.summary.length > 8 ? ('\n…等共 ' + mvuRes.summary.length + ' 项') : '');
          } catch (err) {
            state.statusType = 'err';
            state.statusText = '✘ MVU 重处理失败：' + (err && err.message ? err.message : String(err));
          } finally {
            state.busy = false;
            render();
          }
          return;
        }
        var isSlim = state.tab === 'slim';
        var srcItem = isSlim ? findChar(state.slimAvatar) : findChar(state.srcAvatar);
        var dstItem = isSlim ? srcItem : findChar(state.dstAvatar);
        var fileIds = isSlim
          ? (state.slimChatId ? [state.slimChatId] : [])
          : state.chats.map(function (c) { return c.fileId; }).filter(function (id) { return !!state.selectedIds[id]; });
        var floorSpec = {
          mode: activeFloorMode(),
          startFloor: state.customStart,
          endFloor: state.customEnd,
          keepFloorZero: true
        };

        state.busy = true;
        state.statusType = '';
        state.statusText = '开始准备...';
        render();
        try {
          var report = await runMigrationPipeline(
            {
              srcItem: srcItem,
              dstItem: dstItem,
              fileIds: fileIds,
              floorSpec: floorSpec,
              preserveMedia: isSlim ? true : !!state.preserveMedia,
              preserveScout: isSlim ? true : !!state.preserveScout,
              pruneOldFloorVars: isSlim ? true : !!state.pruneOldFloorVars,
              deleteOldWorldbook: !isSlim && !!state.deleteOldWorldbook,
              autoOpen: true
            },
            function (msg) {
              state.statusText = msg;
              var stBox = overlay.querySelector('.shn-mig-status');
              if (stBox) stBox.textContent = msg;
            }
          );
          var lines = [isSlim ? '✔ 同卡瘦身新会话已创建！原高楼层旧会话 100% 完好保留。' : '✔ 迁移完成！旧版原存档未受任何修改。'];
          report.migrated.forEach(function (r) {
            var lsNote = r.lsCopied ? (' | 本地状态复制 ' + r.lsCopied + ' 项') : (r.lsInherited ? (' | 本地状态沿用 ' + r.lsInherited + ' 项') : '');
            var floorPart = r.trimmed
              ? (r.originalFloors + ' 楼(' + formatBytes(r.rawBytes) + ') ➔ ' + r.floors + ' 楼(' + formatBytes(r.dstBytes) + ')')
              : (r.floors + ' 楼(' + formatBytes(r.dstBytes) + ')');
            var acuPart = r.trimmed && r.acuSnapshotSheets
              ? ('全量 ACU ' + r.acuSnapshotSheets + ' 表已保真')
              : ('ACU表 ' + r.acuMsgCount + ' 楼');
            var stagePart = r.stageName ? (' | 世界观：' + r.stageName) : '';
            var v180Part = (r.prunedVarFloors ? (' | 预瘦身旧变量 ' + r.prunedVarFloors + ' 楼') : '')
              + (r.v180UpgradedFloors ? (' | v1.8.x自愈 ' + r.v180UpgradedFloors + ' 楼') : '')
              + (r.scoutCharacters ? (' | 星探档案 ' + r.scoutCharacters + ' 位' + (r.scoutGrowth ? ('(成长' + r.scoutGrowth + ')') : '') + (r.scoutRecovered ? ('(世界书回捞' + r.scoutRecovered + ')') : '')) : '');
            lines.push(
              '• 「' + r.oldFileId + '」➔「' + r.newFileId + '」：' +
              floorPart + stagePart + ' | MVU ' + r.mvuFloorCount + ' 楼 | ' + acuPart + lsNote + v180Part +
              (r.removedLorebooks && r.removedLorebooks.length ? (' | 已清旧世界书残键：' + r.removedLorebooks.join('、')) : '') +
              (r.acuVectorEnabled ? '（⚠ 旧聊启用过向量索引，请在新聊中点一次 ACU 重建向量）' : '')
            );
          });
          if (report.cloudWorldbook) {
            var cw = report.cloudWorldbook;
            if (cw.neededPacks && cw.neededPacks.length) {
              var pkSummary = (cw.packDetails || []).map(function (d) { return d.label + '(' + d.presentCount + '/' + d.expectedCount + ')'; }).join('、');
              lines.push('• 减负轻卡云端世界书：' + (cw.ok ? '✔ 回读核验完整' : '⚠ 存在缺项') + ' — ' + pkSummary + (cw.addedEntries > 0 ? ('（新补齐 ' + cw.addedEntries + ' 条）') : ''));
            } else {
              lines.push('• 世界观世界书：已按「' + cw.activeStageName + '」核验核心条目' + (cw.toggledCount > 0 ? ('并精确切换 ' + cw.toggledCount + ' 条开关') : '完整就位'));
            }
            if (cw.missingCoreEntries && cw.missingCoreEntries.length) {
              lines.push('  （⚠ 缺少核心世界书条目：' + cw.missingCoreEntries.join('、') + '）');
            }
            if (cw.missingPackEntries && cw.missingPackEntries.length) {
              lines.push('  （⚠ 仍缺失扩展包：' + cw.missingPackEntries.join('、') + '，可点左下「补全当前卡世界书」重试）');
            }
            if (cw.warnings && cw.warnings.length) {
              lines.push('  （⚠ ' + cw.warnings.join('；') + '）');
            }
          }
          if (report.cloudScripts && report.cloudScripts.isCloudCard) {
            var cs = report.cloudScripts;
            lines.push('• 轻卡云端脚本：' + cs.readyCount + '/' + cs.totalRequired + ' 就绪' + (cs.retriedCount > 0 ? ('（自动重试 ' + cs.retriedCount + ' 路）') : '') + (cs.failedModules.length ? ('（⚠ 加载失败：' + cs.failedModules.join('、') + '）') : '') + (cs.pendingModules.length ? ('（仍在加载：' + cs.pendingModules.join('、') + '）') : ''));
          }
          if (!report.isSameCardSlim && report.worldbook && (report.worldbook.copied > 0 || report.worldbook.skipped > 0)) {
            lines.push('• 外部导入世界书：复制 ' + report.worldbook.copied + ' 条，跳过同名 ' + report.worldbook.skipped + ' 条');
          }
          if (report.media) {
            var m = report.media;
            var totalMed = m.roleAssetsMigrated + m.chatAssetsMigrated + m.legacyScriptMerged;
            if (totalMed > 0) {
              var mParts = [];
              if (m.roleAssetsMigrated > 0) mParts.push('角色立绘/头像 ' + m.roleAssetsMigrated + ' 张');
              if (m.idbCloned > 0) mParts.push('IndexedDB 实体克隆 ' + m.idbCloned + ' 条');
              if (m.chatAssetsMigrated > 0) mParts.push('聊天配图 ' + m.chatAssetsMigrated + ' 张');
              if (m.legacyScriptMerged > 0) mParts.push('双写媒体库合并 ' + m.legacyScriptMerged + ' 条');
              lines.push('• 立绘与媒体：已保留迁入 ' + mParts.join('、') + '（原卡立绘完好保留）');
            }
            if (m.idbMissing > 0) {
              lines.push('  （提示：有 ' + m.idbMissing + ' 条本地图片实体在当前浏览器 IndexedDB 中未找到，仅保留了链接/索引）');
            }
            if (m.warnings && m.warnings.length) {
              lines.push('  （⚠ ' + m.warnings.join('；') + '）');
            }
          }
          if (!report.isSameCardSlim && report.oldWbCleanup) {
            if (report.oldWbCleanup.globalUnbound) lines.push('• 全局世界书：已自动取消勾选旧版世界书');
            if (report.oldWbCleanup.fileDeleted) lines.push('• 旧世界书文件：已按你的勾选从世界书库删除');
          }
          lines.push('• 跳转打开：' + (report.switched ? ('已切至【' + report.dstName + '】并打开「' + report.openedFileId + '」') : ('请手动切至【' + report.dstName + '】查看「' + report.openedFileId + '」')));
          lines.push('• ACU 同步：' + (report.acuSync && report.acuSync.triggered ? ('已执行 ' + report.acuSync.method) : (report.acuSync && report.acuSync.reason ? report.acuSync.reason : '未触发')));
          state.statusType = (report.cloudWorldbook && !report.cloudWorldbook.ok) ? 'err' : 'ok';
          state.statusText = lines.join('\n');
        } catch (err) {
          state.statusType = 'err';
          state.statusText = '✘ 操作失败：' + (err && err.message ? err.message : String(err));
        } finally {
          state.busy = false;
          render();
        }
      };
    }

    render();
    await autoPickDefaultSourceWithChats();
  }

  // ==================== 宿主双入口挂载与生命周期清理 ====================

  function ensureExtensionsMenuEntry() {
    if (runtime.destroyed) return;
    var doc = getHostDocument();
    if (!doc) return;
    var menu = doc.getElementById('extensionsMenu');
    if (!menu || doc.getElementById(MENU_ITEM_ID)) return;
    var item = doc.createElement('div');
    item.id = MENU_ITEM_ID;
    item.className = 'list-group-item flex-container flexGap5 interactable';
    item.setAttribute('tabindex', '0');
    item.setAttribute('role', 'button');
    item.innerHTML = '<div class="fa-solid fa-box-open extensionsMenuExtensionButton"></div><span>' + BUTTON_LABEL.replace('📦 ', '') + '</span>';
    item.addEventListener('click', function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      openMigratorModal();
    });
    item.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        openMigratorModal();
      }
    });
    menu.appendChild(item);
  }

  function bindHostEntries() {
    ensureExtensionsMenuEntry();
    var doc = getHostDocument();
    if (doc && typeof MutationObserver === 'function') {
      try {
        var obs = new MutationObserver(function () {
          if (!runtime.destroyed) ensureExtensionsMenuEntry();
        });
        obs.observe(doc.body || doc.documentElement, { childList: true, subtree: true });
        runtime.observers.push(obs);
      } catch (e) {}
    }

    try {
      var evOn = (typeof eventOn === 'function' ? eventOn : null) || (hostWindow && hostWindow.eventOn);
      var btnEvFn = (typeof getButtonEvent === 'function' ? getButtonEvent : null) || (hostWindow && hostWindow.getButtonEvent);
      if (typeof evOn === 'function' && typeof btnEvFn === 'function') {
        var evName = btnEvFn(BUTTON_LABEL);
        var unsub = evOn(evName, function () { openMigratorModal(); });
        if (typeof unsub === 'function') runtime.disposers.push(unsub);
        else if (unsub && typeof unsub.stop === 'function') runtime.disposers.push(function () { unsub.stop(); });
      }
    } catch (e2) {}
  }

  function destroy() {
    if (runtime.destroyed) return;
    runtime.destroyed = true;
    runtime.timers.splice(0).forEach(function (t) { try { clearTimeout(t); } catch (e) {} });
    runtime.observers.splice(0).forEach(function (o) { try { o.disconnect(); } catch (e) {} });
    runtime.disposers.splice(0).forEach(function (fn) { try { fn(); } catch (e) {} });
    try {
      var doc = getHostDocument();
      if (doc) {
        var m = doc.getElementById(MENU_ITEM_ID);
        if (m && m.parentNode) m.parentNode.removeChild(m);
        var st = doc.getElementById(STYLE_ID);
        if (st && st.parentNode) st.parentNode.removeChild(st);
        var md = doc.getElementById(MODAL_ID);
        if (md && md.parentNode) md.parentNode.removeChild(md);
      }
    } catch (e) {}
    try { if (helperWindow && helperWindow[RUNTIME_KEY] === runtime) delete helperWindow[RUNTIME_KEY]; } catch (e) {}
    try { if (hostWindow && hostWindow[RUNTIME_KEY] === runtime) delete hostWindow[RUNTIME_KEY]; } catch (e) {}
  }

  runtime._internals = {
    parseCardVersionMeta: parseCardVersionMeta,
    classifyAndSortCharacters: classifyAndSortCharacters,
    resolveUniqueFileId: resolveUniqueFileId,
    inspectChatPayloadStats: inspectChatPayloadStats,
    cleanOldLorebookRefs: cleanOldLorebookRefs,
    unbindOrDeleteOldWorldbook: unbindOrDeleteOldWorldbook,
    extractMergedAcuFromRawChat: extractMergedAcuFromRawChat,
    sliceChatFloors: sliceChatFloors,
    transformChatForTarget: transformChatForTarget,
    cloneChatLocalStorage: cloneChatLocalStorage,
    migratePortraitAndMediaLibrary: migratePortraitAndMediaLibrary,
    syncAcuExternalWorldbook: syncAcuExternalWorldbook,
    runMigrationPipeline: runMigrationPipeline,
    normalizeModelBaseUrl: normalizeModelBaseUrl,
    buildApiCandidateUrls: buildApiCandidateUrls,
    applyMvuTextToStatData: applyMvuTextToStatData,
    upgradeStatDataForV180: upgradeStatDataForV180,
    pruneOldFloorVariablesInChat: pruneOldFloorVariablesInChat,
    upgradeSensualCacheJson: upgradeSensualCacheJson,
    collectActiveMvuRulesText: collectActiveMvuRulesText,
    collectActiveMvuRulesTextAsync: collectActiveMvuRulesTextAsync,
    pruneStatForMvuPrompt: pruneStatForMvuPrompt,
    mergeStarScoutAgentObjects: mergeStarScoutAgentObjects,
    harvestStarScoutFromWorldbook: harvestStarScoutFromWorldbook,
    hydrateStarScoutInNewChat: hydrateStarScoutInNewChat,
    isStarScoutWorldbookEntry: isStarScoutWorldbookEntry,
    parseOpeningSwitches: parseOpeningSwitches,
    detectChatWorldviewProfile: detectChatWorldviewProfile,
    backfillAgentWorldviewInChat: backfillAgentWorldviewInChat,
    desiredWorldbookEntryState: desiredWorldbookEntryState,
    applyWorldviewTogglesToEntries: applyWorldviewTogglesToEntries,
    rawPackEntryToNativeStEntry: rawPackEntryToNativeStEntry,
    fetchCloudWorldbookPack: fetchCloudWorldbookPack,
    hydrateTargetWorldbookForProfiles: hydrateTargetWorldbookForProfiles,
    isLightweightCloudCard: isLightweightCloudCard,
    waitForCloudModulesAndSync: waitForCloudModulesAndSync,
    repairCurrentCardCloudWorldbook: repairCurrentCardCloudWorldbook,
    clearCloudPackMemCache: function () { _shnCloudPackMemCache = Object.create(null); }
  };

  bindHostEntries();
})();
