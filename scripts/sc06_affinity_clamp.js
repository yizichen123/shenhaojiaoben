// One saved source: the two exact lines in this chat's confirmed opening content.
var ThomasGameplayRules = (function () {
  var keys = ['人物关系规则', '人物出场规则'];
  function readGameplayModes(content) {
    var result = { 人物关系规则: '新版', 人物出场规则: '新版' };
    var lines = String(content || '').split(/\r?\n/);
    keys.forEach(function (key) {
      var matches = lines.filter(function (line) { return line.indexOf(key + ':') === 0 || line.indexOf(key + '：') === 0; });
      if (!matches.length) return;
      if (matches.length !== 1) throw Error(key + '重复，请重新确认开局');
      var value = matches[0].slice(key.length + 1).trim();
      if (value !== '新版' && value !== '旧版') throw Error(key + '无效，请选择新版或旧版');
      result[key] = value;
    });
    return result;
  }
  function gameplayModeLines(value) {
    return keys.map(function (key) {
      if (!value || !['新版', '旧版'].includes(value[key])) throw Error(key + '无效，请重新选择');
      return key + ': ' + value[key] + '\n';
    }).join('');
  }
  return { read: readGameplayModes, lines: gameplayModeLines };
})();
(() => {
  const CLAMP_VERSION = 'v1.8.0-ecap';
  const PRESETS = {
    standard: { 好感度: 10, 堕落值: 5 },
    relaxed: { 好感度: 15, 堕落值: 10 },
    turbo: { 好感度: 25, 堕落值: 20 }
  };
  const CLAMP_LS_KEY = 'shn_clamp_preset_v13';
  const OLD_UP_LIMIT = 5;
  const NEW_UP_LIMIT = 12;
  const DOWN_LIMIT = 30;
  const TARGET_FIELDS = ['好感度', '堕落值'];
  const isPlainObject = v => v && typeof v === 'object' && !Array.isArray(v);
  const readNum = v => {
    if (Array.isArray(v) && v.length === 2 && typeof v[1] === 'string') v = v[0];
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  };
  const writeNum = (obj, key, val) => {
    const cur = obj[key];
    if (Array.isArray(cur) && cur.length === 2 && typeof cur[1] === 'string') cur[0] = val;
    else obj[key] = val;
  };

  function readClampSteps() {
    try {
      let w = window;
      for (let i = 0; i < 6 && w; i++) {
        try {
          const k = w.localStorage && w.localStorage.getItem(CLAMP_LS_KEY);
          if (k === 'auto') return null;
          if (k && PRESETS[k]) return PRESETS[k];
        } catch (e) {}
        if (!w.parent || w.parent === w) break;
        w = w.parent;
      }
    } catch (e) {}
    return null;
  }

  function findArchivePrev(stat, group, name) {
    if (!isPlainObject(stat)) return undefined;
    if (group === '当前在场互动女性' && isPlainObject(stat['女性角色档案'])) return stat['女性角色档案'][name];
    if (group === '当前在场互动男性' && isPlainObject(stat['男性角色档案'])) return stat['男性角色档案'][name];
    return undefined;
  }

  const logs = [];
  function walk(cur, prev, path, autoUpLimit, prevStat) {
    if (!isPlainObject(cur)) return;
    const presetSteps = readClampSteps();
    Object.keys(cur).forEach(k => {
      const cVal = cur[k];
      const pVal = prev ? prev[k] : undefined;
      const pth = path + '/' + k;
      if (TARGET_FIELDS.indexOf(k) >= 0) {
        const nowNum = readNum(cVal);
        const oldNum = readNum(pVal);
        if (nowNum === null || oldNum === null) return;
        const lo = oldNum - DOWN_LIMIT;
        const upStep = (presetSteps && presetSteps[k] !== undefined) ? presetSteps[k] : autoUpLimit;
        const hi = oldNum + upStep;
        if (nowNum < lo || nowNum > hi) {
          const fixed = Math.min(hi, Math.max(lo, nowNum));
          writeNum(cur, k, fixed);
          logs.push(pth + ' ' + oldNum + '→' + nowNum + ' 夹为 ' + fixed);
        }
        return;
      }
      if (isPlainObject(cVal)) {
        let nextPrev = isPlainObject(pVal) ? pVal : undefined;
        if (!nextPrev && (path === '/当前在场互动女性' || path === '/当前在场互动男性')) {
          const arc = findArchivePrev(prevStat, path.slice(1), k);
          if (isPlainObject(arc)) nextPrev = arc;
        }
        walk(cVal, nextPrev, pth, autoUpLimit, prevStat);
      }
    });
  }

  // 严格保留原 E 罩杯封顶（除非玩家近 3 条消息明确要求突破 E）
  const CUP_BREAK_REQ_RE = /([F-Z]\+?\s*(?:罩杯|杯|cup)|巨乳|爆乳|超乳|突破\s*E|超过\s*E)/i;
  const CUP_TAG_RE = /(\(|（)([F-Z][+-]?|E\+)(\)|）)|([F-Z][+-]?|E\+)(\s*(?:罩杯|杯|cup))|(\d{2,3}\s*[-/]\s*\d{2,3}\s*[-/]\s*\d{2,3}\s*\/\s*)([F-Z][+-]?|E\+)(?=\s|$|[,，;；])/gi;
  function hasOverECup(text) {
    return /(\(|（)(?:[F-Z][+-]?|E\+)(\)|）)|(?:[F-Z][+-]?|E\+)\s*(?:罩杯|杯|cup)|\d{2,3}\s*[-/]\s*\d{2,3}\s*[-/]\s*\d{2,3}\s*\/\s*(?:[F-Z][+-]?|E\+)(?=\s|$|[,，;；])/i.test(String(text || ''));
  }
  function clampCupStr(text) {
    return String(text || '').replace(CUP_TAG_RE, function (m, lp, c1, rp, c2, unit, pre3) {
      if (lp && c1 && rp) return lp + 'E' + rp;
      if (c2 && unit) return 'E' + unit;
      if (pre3) return pre3 + 'E';
      return m;
    });
  }
  function resolveHostWindow() {
    let w = window;
    try {
      for (let i = 0; i < 6 && w.parent && w.parent !== w; i++) {
        try {
          if (!w.parent.document || !w.parent.document.body) break;
          w = w.parent;
        } catch (e) { break; }
      }
    } catch (e) {}
    return w;
  }
  const hostWin = resolveHostWindow();
  function hasUserCupSpecialRequest() {
    try {
      const th = hostWin.TavernHelper;
      const getMsgs = typeof getChatMessages === 'function' ? getChatMessages : (th && typeof th.getChatMessages === 'function' ? th.getChatMessages.bind(th) : null);
      const getLast = typeof getLastMessageId === 'function' ? getLastMessageId : (th && typeof th.getLastMessageId === 'function' ? th.getLastMessageId.bind(th) : null);
      if (!getMsgs || !getLast) return false;
      const last = Number(getLast()) || 0;
      for (let i = last; i >= Math.max(0, last - 3); i--) {
        const res = getMsgs(i);
        const msg = Array.isArray(res) ? res[0] : res;
        if (msg && msg.role === 'user' && CUP_BREAK_REQ_RE.test(String(msg.message || ''))) return true;
      }
    } catch (e) {}
    return false;
  }
  function clampFemaleCupSizes(stat, beforeStat) {
    if (!isPlainObject(stat) || hasUserCupSpecialRequest()) return;
    ['当前在场互动女性', '女性角色档案'].forEach(group => {
      const map = stat[group];
      if (!isPlainObject(map)) return;
      const prevMap = beforeStat && isPlainObject(beforeStat[group]) ? beforeStat[group] : null;
      Object.keys(map).forEach(name => {
        const role = map[name];
        if (!isPlainObject(role) || typeof role.三围 !== 'string') return;
        const prevRole = prevMap && isPlainObject(prevMap[name]) ? prevMap[name] : null;
        if (prevRole && typeof prevRole.三围 === 'string' && hasOverECup(prevRole.三围)) return;
        if (hasOverECup(role.三围)) {
          const fixed = clampCupStr(role.三围);
          if (fixed !== role.三围) {
            logs.push('/' + group + '/' + name + '/三围 ' + role.三围 + '→' + fixed);
            role.三围 = fixed;
          }
        }
      });
    });
  }

  function applyClamp(after, before) {
    try {
      const stat = after && after.stat_data;
      if (!isPlainObject(stat)) return;
      logs.length = 0;
      let autoUp = NEW_UP_LIMIT;
      try {
        const th = hostWin.TavernHelper;
        const getVar = typeof getVariables === 'function' ? getVariables : (th && typeof th.getVariables === 'function' ? th.getVariables.bind(th) : null);
        const cv = getVar && getVar({ type: 'chat' });
        const opening = cv && cv.kdn_char_agent && cv.kdn_char_agent.opening;
        if (ThomasGameplayRules.read(opening && opening.content).人物关系规则 === '旧版') autoUp = OLD_UP_LIMIT;
      } catch (e) {
        autoUp = NEW_UP_LIMIT;
      }
      const prevStat = before && before.stat_data;
      walk(stat, prevStat, '', autoUp, prevStat);
      clampFemaleCupSizes(stat, prevStat);
      if (logs.length) console.info('[万界神豪 数值夹取] ' + logs.join('；'));
    } catch (e) {
      console.warn('[万界神豪 数值夹取] apply failed:', (e && e.message) || e);
    }
  }

  let mvuSrc = 'none';
  function getMvuSafe() {
    let m = null;
    try { if (typeof Mvu !== 'undefined' && Mvu) { m = Mvu; mvuSrc = 'bare'; } } catch (e) {}
    try { if (!m && window.Mvu) { m = window.Mvu; mvuSrc = 'window'; } } catch (e) {}
    try { if (!m && hostWin.Mvu) { m = hostWin.Mvu; mvuSrc = 'host'; } } catch (e) {}
    if (!m) mvuSrc = 'none';
    return m;
  }
  function getEventOnSafe() {
    try { if (typeof eventOn === 'function') return eventOn; } catch (e) {}
    try { if (typeof window.eventOn === 'function') return window.eventOn; } catch (e) {}
    try { if (typeof hostWin.eventOn === 'function') return hostWin.eventOn; } catch (e) {}
    return null;
  }
  async function waitOptionalGlobal(name, ms = 1500) {
    if (name === 'Mvu' && getMvuSafe()) return getMvuSafe();
    if (window[name]) return window[name];
    try {
      if (typeof waitGlobalInitialized === 'function') {
        await Promise.race([waitGlobalInitialized(name), new Promise(r => setTimeout(r, ms))]);
      }
    } catch (e) {}
    return name === 'Mvu' ? (getMvuSafe() || null) : (window[name] || null);
  }
  let bound = false;
  function tryBind() {
    const m = getMvuSafe();
    const on = getEventOnSafe();
    if (!m || !m.events || typeof on !== 'function') return false;
    try {
      on(m.events.VARIABLE_UPDATE_ENDED, (after, before) => {
        try { applyClamp(after, before); } catch (e) {}
      });
      bound = true;
      const ps = readClampSteps();
      console.info('[万界神豪 数值夹取] ready ' + CLAMP_VERSION + ' | cupCap=E | up=' + (ps ? ('preset ' + ps.好感度 + '/' + ps.堕落值) : 'auto(新版+12/旧版+5)') + ' down=-' + DOWN_LIMIT + ' | mvu=' + mvuSrc);
      return true;
    } catch (e) { return false; }
  }
  function awaitMvu(step) {
    if (bound || tryBind()) return;
    if (step === 0) try { if (typeof waitGlobalInitialized === 'function') Promise.resolve(waitGlobalInitialized('Mvu')).catch(() => {}); } catch (e) {}
    if (step >= 120) {
      console.error('[万界神豪 数值夹取] 变量事件挂载失败，mvu=' + mvuSrc);
      return;
    }
    hostWin.setTimeout(() => awaitMvu(step + 1), 250);
  }
  async function boot() { await waitOptionalGlobal('Mvu'); awaitMvu(0); }
  const entry = typeof errorCatched === 'function' ? errorCatched(boot) : boot;
  if (typeof $ === 'function') $(entry);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', entry);
  else entry();
})();
