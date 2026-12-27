(() => {
  const SCHEDULER_VERSION = 'v1.8.0';
  const SCRIPT_ID = 'shenhao-narrative-scheduler-v1';
  const HOOK_LIMIT = 16;
  const HOOK_TTL_DAYS = 30;
  const CONTINUATION_LIMIT = 4;
  const TASK_TURN_MAX = 30;
  const LEDGER_WINDOW = 18;
  const SETTLED_DEBT_WINDOW = 10;
  const FLOOR_KEEP_LS_KEY = 'shn_floor_var_keep_v13';
  const DAY_MS = 86400000;
  const isPlainObject = v => v && typeof v === 'object' && !Array.isArray(v);
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const asNum = (v, fb = 0) => { const n = Number(v); return Number.isFinite(n) ? n : fb; };
  const asStr = v => (v === undefined || v === null) ? '' : String(v).trim();
  const ensureObject = (root, key) => { if (!isPlainObject(root[key])) root[key] = {}; return root[key]; };

  function utcDay(y, m0, day) {
    const dt = new Date(0);
    dt.setUTCFullYear(y, m0, day);
    dt.setUTCHours(0, 0, 0, 0);
    return dt;
  }

  function parseFullDate(raw) {
    let s = asStr(raw);
    if (!s) return null;
    let eraSign = 0, hasPrefix = false;
    const bcPre = s.match(/^(?:(?:大荒|史前|新石器|上古|远古|古朝|大晟|盛唐|斗罗历?)\s*)?(?:公元前|前|B\.?\s*C\.?\s*E?\.?)\s*/i);
    if (bcPre) {
      eraSign = -1; hasPrefix = true; s = s.slice(bcPre[0].length).trim();
    } else {
      const adPre = s.match(/^(?:(?:公元|大荒历?|新石器|贞观|开元|天宝|大晟|盛唐|斗罗历?)\s*)(?:第\s*)?/);
      if (adPre) { eraSign = 1; hasPrefix = true; s = s.slice(adPre[0].length).trim(); }
    }
    let m = s.match(/(-?\d{1,6}|元)\s*年\s*(\d{1,2})\s*月\s*(\d{1,2})\s*[日号]?(\s*B\.?\s*C\.?\s*E?\.?)?/i);
    if (!m) m = s.match(/(-?\d{1,6})\s*[-/.]\s*(\d{1,2})\s*[-/.]\s*(\d{1,2})(\s*B\.?\s*C\.?\s*E?\.?)?/i);
    if (!m) return null;
    const yr = m[1] === '元' ? 1 : parseInt(m[1], 10);
    if (!Number.isFinite(yr)) return null;
    const y = (eraSign === -1 || m[4]) ? (yr <= 0 ? null : 1 - yr) : yr;
    if (y === null || (!hasPrefix && !m[4] && y === 0) || y < -200000 || y > 200000) return null;
    const mo = +m[2], dn = +m[3];
    if (mo < 1 || mo > 12 || dn < 1 || dn > 31) return null;
    const dt = utcDay(y, mo - 1, dn);
    if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== dn) return null;
    return { y, m: mo, d: dn, day: Math.floor(dt.getTime() / DAY_MS) };
  }

  function trimRecord(root, key, limit, label) {
    const map = root[key];
    if (!isPlainObject(map)) return null;
    const keys = Object.keys(map);
    if (keys.length <= limit) return null;
    const drop = keys.slice(0, keys.length - limit);
    drop.forEach(k => { delete map[k]; });
    const sample = drop.slice(0, 3).join('、');
    return label + '超限，淘汰最老 ' + drop.length + ' 条（' + sample + (drop.length > 3 ? '…' : '') + '）';
  }

  function updateDualAgeText(rawAge, newAge) {
    const s = asStr(rawAge);
    const m = s.match(/^(\d{1,3})([^\r\n]*)$/);
    if (m) return String(newAge) + (m[2] || '');
    return s || (newAge + '岁');
  }

  function guardBirthdays(stat) {
    if (!isPlainObject(stat)) return '';
    const today = parseFullDate(stat.日期);
    if (!today) return '';
    const logs = [];
    const groups = ['当前在场互动女性', '当前在场互动男性', '女性角色档案', '男性角色档案'];
    const targets = [];
    for (const g of groups) {
      const box = stat[g];
      if (!isPlainObject(box)) continue;
      Object.keys(box).forEach(nm => {
        const rec = box[nm];
        if (isPlainObject(rec) && rec.生日) targets.push({ name: nm + '@' + g, holder: rec, birth: rec.生日 });
      });
    }
    if (isPlainObject(stat.user) && stat.user.生日) {
      targets.push({ name: 'user', holder: stat.user, birth: stat.user.生日 });
    }
    for (const t of targets) {
      const bd = parseFullDate(t.birth);
      if (!bd) continue;
      const bdThisYearDay = Math.floor(utcDay(today.y, bd.m - 1, bd.d).getTime() / DAY_MS);
      const exactAge = today.y - bd.y - (bdThisYearDay > today.day ? 1 : 0);
      if (exactAge < 0 || exactAge > 200) continue;
      const oldAge = asStr(t.holder.年龄);
      const oldM = oldAge.match(/^(\d{1,3})/);
      if (oldM && Number(oldM[1]) === exactAge) continue;
      if (oldAge) {
        if (!oldM) continue;
        t.holder.年龄 = updateDualAgeText(oldAge, exactAge);
      } else {
        t.holder.年龄 = exactAge + '岁';
      }
      logs.push(t.name + ' 年龄按生日校正为 ' + t.holder.年龄 + (oldAge ? '（原 ' + oldAge + '）' : ''));
    }
    return logs.join('；');
  }

  function trimExpiredHooks(stat) {
    const hooks = stat.钩子信息;
    if (!isPlainObject(hooks)) return null;
    const today = parseFullDate(stat.日期);
    if (!today) return null;
    const drop = [];
    Object.keys(hooks).forEach(k => {
      const h = hooks[k];
      const bd = parseFullDate(isPlainObject(h) ? h.埋设时间 : '');
      if (bd && today.day - bd.day > HOOK_TTL_DAYS) drop.push(k);
    });
    if (!drop.length) return null;
    drop.forEach(k => { delete hooks[k]; });
    return '钩子超期回收 ' + drop.length + ' 条（' + drop.slice(0, 3).join('、') + (drop.length > 3 ? '…' : '') + '）';
  }

  function readFloorKeepPref() {
    try {
      let w = window;
      for (let i = 0; i < 6 && w; i++) {
        try {
          const raw = w.localStorage && w.localStorage.getItem(FLOOR_KEEP_LS_KEY);
          if (raw !== null && raw !== '') {
            const n = parseInt(raw, 10);
            if (!isNaN(n) && n >= 0) return n;
          }
        } catch (e) {}
        if (!w.parent || w.parent === w) break;
        w = w.parent;
      }
    } catch (e) {}
    return 10;
  }

  function trimObjectWindow(obj, limit) {
    if (!isPlainObject(obj)) return 0;
    const keys = Object.keys(obj);
    if (keys.length <= limit) return 0;
    const dropCount = keys.length - limit;
    for (let i = 0; i < dropCount; i++) delete obj[keys[i]];
    return dropCount;
  }

  function trimArrayWindow(arr, limit) {
    if (!Array.isArray(arr) || arr.length <= limit) return 0;
    const dropCount = arr.length - limit;
    arr.splice(0, dropCount);
    return dropCount;
  }

  // 自动裁剪膨胀账本，绝不碰角色档案、后宫状态与名下资产
  function pruneStatLedgers(stat) {
    if (!isPlainObject(stat)) return 0;
    let pruned = 0;
    const ledgerKeys = ['购买回执', '收支记录', '收款记录', '结算记录', '处理回执', '处理记录', '生效记录', '认知记录'];
    const protectedKeys = new Set(['女性角色档案', '男性角色档案', '后宫状态', '名下资产']);
    const seen = new Set();
    function walk(node, depth) {
      if (!isPlainObject(node) || depth > 5 || seen.has(node)) return;
      seen.add(node);
      for (const k of Object.keys(node)) {
        const val = node[k];
        if (ledgerKeys.includes(k)) {
          if (Array.isArray(val)) pruned += trimArrayWindow(val, LEDGER_WINDOW);
          else if (isPlainObject(val)) pruned += trimObjectWindow(val, LEDGER_WINDOW);
        } else if (k === '债务记录' && isPlainObject(val)) {
          const settled = Object.keys(val).filter(id => {
            const row = val[id];
            const stTxt = String((row && (row.状态 || row.结清状态)) || '');
            return !/未结清|未还|待还|逾期|违约/.test(stTxt) && /已结清|结清|已还|完成|撤销/.test(stTxt);
          });
          if (settled.length > SETTLED_DEBT_WINDOW) {
            const drop = settled.length - SETTLED_DEBT_WINDOW;
            for (let i = 0; i < drop; i++) { delete val[settled[i]]; pruned++; }
          }
        } else if (isPlainObject(val) && !protectedKeys.has(k)) {
          walk(val, depth + 1);
        }
      }
    }
    walk(stat, 0);
    return pruned;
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

  // 清理早于保留窗口的旧楼层 message.variables 快照（保留第 0 楼和最近 N 楼）
  function pruneOldFloorVariables(overrideKeep) {
    try {
      const keep = (typeof overrideKeep === 'number' && overrideKeep >= 0) ? overrideKeep : readFloorKeepPref();
      if (keep === 0) return { prunedFloors: 0, freedBytes: 0, skipped: true };
      const hw = resolveHostWindow();
      const ctx = hw && hw.SillyTavern && typeof hw.SillyTavern.getContext === 'function' ? hw.SillyTavern.getContext() : null;
      const chat = ctx && Array.isArray(ctx.chat) ? ctx.chat : null;
      if (!chat || chat.length <= keep + 1) return { prunedFloors: 0, freedBytes: 0 };
      const cutoff = chat.length - keep;
      let prunedFloors = 0, freedBytes = 0;
      for (let i = 1; i < cutoff; i++) {
        const msg = chat[i];
        if (!msg || !Array.isArray(msg.variables) || msg.variables.length === 0) continue;
        const nonEmpty = msg.variables.some(v => v && typeof v === 'object' && Object.keys(v).length > 0);
        if (nonEmpty) {
          try { freedBytes += JSON.stringify(msg.variables).length; } catch (e) {}
          msg.variables = [{}];
          prunedFloors++;
        }
      }
      if (prunedFloors > 0 && typeof ctx.saveChat === 'function') {
        try { ctx.saveChat(); } catch (e) {}
      }
      return { prunedFloors, freedBytes };
    } catch (err) {
      return { prunedFloors: 0, freedBytes: 0, error: String((err && err.message) || err) };
    }
  }

  const hostWin = resolveHostWindow();
  try { if (hostWin) hostWin.__shnPruneFloorVars = pruneOldFloorVariables; } catch (e) {}

  function maintainScheduler(stat) {
    if (!isPlainObject(stat)) return '';
    const logs = [];
    const ts = ensureObject(stat, '任务调度状态');
    if (asStr(ts.本轮任务变更标记) === '变更') {
      ts.距上次任务变更轮次 = 0;
      ts.本轮任务变更标记 = '无';
      logs.push('任务变更轮(计数=0)');
    } else {
      ts.距上次任务变更轮次 = clamp(asNum(ts.距上次任务变更轮次) + 1, 0, TASK_TURN_MAX);
      if (ts.本轮任务变更标记 === undefined) ts.本轮任务变更标记 = '无';
      if (ts.待物化事件 === undefined) ts.待物化事件 = '无';
      logs.push('任务计数=' + ts.距上次任务变更轮次);
    }
    const hTrim = trimRecord(stat, '钩子信息', HOOK_LIMIT, '钩子');
    if (hTrim) logs.push(hTrim);
    const hExp = trimExpiredHooks(stat);
    if (hExp) logs.push(hExp);
    const cTrim = trimRecord(stat, '待续接任务', CONTINUATION_LIMIT, '续接');
    if (cTrim) logs.push(cTrim);
    const bdLog = guardBirthdays(stat);
    if (bdLog) logs.push(bdLog);
    return logs.join('；');
  }

  function pickStat(payload) {
    if (!payload) return null;
    if (isPlainObject(payload.stat_data)) return payload.stat_data;
    if (isPlainObject(payload.variables && payload.variables.stat_data)) return payload.variables.stat_data;
    if (isPlainObject(payload.data && payload.data.stat_data)) return payload.data.stat_data;
    return null;
  }

  function applyToStat(stat) {
    try {
      if (!isPlainObject(stat)) return;
      const summary = maintainScheduler(stat);
      try { pruneStatLedgers(stat); } catch (e) {}
      try { setTimeout(() => { pruneOldFloorVariables(); }, 600); } catch (e) {}
      if (summary) console.info('[万界神豪 叙事调度计数]', summary);
    } catch (e) {
      console.warn('[万界神豪 叙事调度计数] apply failed:', (e && e.message) || e);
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
  const maxTries = 120;
  function tryBind() {
    const m = getMvuSafe();
    const on = getEventOnSafe();
    if (!m || !m.events || typeof on !== 'function') return false;
    try {
      on(m.events.VARIABLE_UPDATE_ENDED, payload => {
        try { applyToStat(pickStat(payload)); } catch (e) {}
      });
      bound = true;
      console.info('[万界神豪 叙事调度计数] ready ' + SCHEDULER_VERSION + ' | id=' + SCRIPT_ID + ' | mvu=' + mvuSrc);
      return true;
    } catch (e) {
      return false;
    }
  }
  function awaitMvu(step) {
    if (bound || tryBind()) return;
    if (step === 0) try { if (typeof waitGlobalInitialized === 'function') Promise.resolve(waitGlobalInitialized('Mvu')).catch(() => {}); } catch (e) {}
    if (step >= maxTries) {
      console.error('[万界神豪 叙事调度计数] 变量事件挂载失败，mvu=' + mvuSrc);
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
