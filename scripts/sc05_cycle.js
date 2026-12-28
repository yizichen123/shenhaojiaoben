(() => {
  const CYCLE_VERSION = 'V1.8.9-protection';

  const PHASE_MENSTRUATION = '月经期';
  const PHASE_SAFE = '安全期';
  const PHASE_OVULATION = '排卵期';
  const PHASE_LUTEAL = '黄体期';
  const PHASE_PREGNANT = '妊娠期';

  const isPlainObject = value => value && typeof value === 'object' && !Array.isArray(value);
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const asNumber = (value, fallback) => { const n = Number(value); return Number.isFinite(n) ? n : (fallback || 0); };
  const asStr = value => (value === undefined || value === null) ? '' : String(value).trim();

  /* ---- 就绪探测：宿主窗口上溯 + 全局接口（对齐 Bridge 已验证范式，V1.2.49） ---- */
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


  let _cycleSessionSeed = '';
  function ensureCycleSessionSeed(sys) {
    if (sys && typeof sys === 'object') {
      if (typeof sys['随机种子'] === 'string' && sys['随机种子'].trim()) {
        _cycleSessionSeed = sys['随机种子'].trim();
        return _cycleSessionSeed;
      }
      _cycleSessionSeed = 's' + Date.now().toString(36) + Math.floor(1e6 * Math.random()).toString(36);
      sys['随机种子'] = _cycleSessionSeed;
      return _cycleSessionSeed;
    }
    if (!_cycleSessionSeed) _cycleSessionSeed = 's' + Date.now().toString(36) + Math.floor(1e6 * Math.random()).toString(36);
    return _cycleSessionSeed;
  }

  function hashName(key) {
    const s = String(key || '') + (_cycleSessionSeed ? '|' + _cycleSessionSeed : '');
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
    return h >>> 0;
  }

  const RACE_CYCLE_BASE = {
    人族: [28, 5, 280],
    猫裔: [24, 4, 120],
    犬裔: [26, 5, 150],
    狐裔: [25, 4, 140],
    兔裔: [18, 3, 90],
    蛇裔: [60, 0, 240],
    羽裔: [30, 4, 160],
    角裔: [32, 6, 330],
    草木裔: [90, 0, 240],
    器物裔: [365, 0, 200],
    水裔: [29, 5, 270],
    幽灵: [0, 0, 300],
    神裔: [30, 5, 360],
    魔裔: [45, 2, 90],
    血族: [0, 0, 540]
  };

  function raceNameOf(stat, name) {
    const arch = stat && stat['女性角色档案'] && stat['女性角色档案'][name];
    return asStr(arch && arch.族裔);
  }

  // 日期解析：返回天数序号、年份与精度。无年份时继承参考年份，月日超出范围时判为无效
  function buildDate(year, month, day, precision) {
    if (!Number.isFinite(year) || !Number.isFinite(month) || !Number.isFinite(day)) return null;
    if (year < -200000 || year > 200000 || month < 1 || month > 12 || day < 1 || day > 31) return null;
    const d = new Date(0);
    d.setUTCFullYear(year, month - 1, day);
    d.setUTCHours(0, 0, 0, 0);
    const t = d.getTime();
    if (!Number.isFinite(t)) return null;
    if (d.getUTCFullYear() !== year || d.getUTCMonth() + 1 !== month || d.getUTCDate() !== day) return null;
    return { idx: Math.floor(t / 86400000), year: year, precision: precision };
  }

  function parseDateValue(str, refYear) {
    const raw = asStr(str);
    if (!raw || raw === '未知' || raw === '无' || raw === '从未' || raw === '--') return null;
    let s = raw;
    let es = 0, hp = false;
    const bp = s.match(/(?:(?:泽塔|大荒|史前|新石器|上古|远古|古朝|大晟|盛唐|斗罗历?)\s*)?(?:公元前|前|B\.?\s*C\.?\s*E?\.?)\s*/i);
    const hasBcPos = bp && bp.index < 6;
    if (hasBcPos) { es = -1; hp = true; s = s.slice(bp.index + bp[0].length); }
    else {
      const ap = s.match(/(?:(?:公元|泽塔纪元?|大荒历?|新石器|贞观|开元|天宝|大晟|盛唐|斗罗历?)\s*)(?:第\s*)?/);
      if (ap && ap.index < 6) { es = 1; hp = true; s = s.slice(ap.index + ap[0].length); }
    }
    const normYr = (tok, sufBc) => {
      const yr = tok === '元' ? 1 : parseInt(tok, 10);
      if (!Number.isFinite(yr)) return NaN;
      if (es === -1 || sufBc) return yr <= 0 ? NaN : 1 - yr;
      if (!hp && !sufBc && yr === 0) return NaN;
      return yr;
    };
    let m = s.match(/(-?\d{1,6}|元)\s*年\s*(\d{1,2})\s*月\s*(\d{1,2})\s*[日号]?(\s*B\.?\s*C\.?\s*E?\.?)?/i);
    if (m) { const y = normYr(m[1], m[4]); if (Number.isFinite(y)) return buildDate(y, +m[2], +m[3], 'day'); }
    m = s.match(/(-?\d{1,6}|元)\s*年\s*(\d{1,2})\s*月(\s*B\.?\s*C\.?\s*E?\.?)?/i);
    if (m) { const y = normYr(m[1], m[3]); if (Number.isFinite(y)) return buildDate(y, +m[2], 1, 'month'); }
    m = s.match(/(\d{1,2})\s*月\s*(\d{1,2})\s*[日号]/);
    if (m && Number.isFinite(refYear)) return buildDate(refYear, +m[1], +m[2], 'day');
    m = s.match(/(-?\d{1,6})\s*[-/.]\s*(\d{1,2})\s*[-/.]\s*(\d{1,2})(\s*B\.?\s*C\.?\s*E?\.?)?/i);
    if (m) { const y = normYr(m[1], m[4]); if (Number.isFinite(y)) return buildDate(y, +m[2], +m[3], 'day'); }
    m = s.match(/(-?\d{1,6})\s*[-/.]\s*(\d{1,2})(\s*B\.?\s*C\.?\s*E?\.?)?/i);
    if (m) { const y = normYr(m[1], m[3]); if (Number.isFinite(y)) return buildDate(y, +m[2], 1, 'month'); }
    return null;
  }

  function formatDateIdx(days) {
    const d = new Date(days * 86400000);
    const p2 = n => String(n).padStart(2, '0');
    const _fy = d.getUTCFullYear(); return (_fy <= 0 ? ('公元前' + (1 - _fy)) : _fy) + '年' + p2(d.getUTCMonth() + 1) + '月' + p2(d.getUTCDate()) + '日';
  }

  // 时间基准解析：按四层来源给出今天的天数序号，回传来源标记供日志使用
  function resolveTodayIdx(stat, sys) {
    const anchor = parseDateValue(sys && sys['上次处理日期'], null);
    const refYear = anchor ? anchor.year : new Date().getUTCFullYear();
    const today = parseDateValue(stat && stat['日期'], refYear);
    if (today) return { idx: today.idx, source: today.precision === 'month' ? '日期月精度' : '日期' };
    if (anchor) return { idx: anchor.idx, source: '沿用锚点' };
    return { idx: Math.floor(Date.now() / 86400000), source: '系统当前日期' };
  }

  function derivedParams(name, race) {
    const h = hashName('cycle#' + name);
    const base = RACE_CYCLE_BASE[race];
    if (base) {
      if (base[0] <= 0) return { L: 0, P: 0 };
      return { L: Math.max(1, base[0] + (h % 5) - 2), P: Math.max(0, base[1] + (Math.floor(h / 15) % 3) - 1) };
    }
    const Lv = 21 + (h % 15);
    const Pv = 3 + (Math.floor(h / 15) % 5);
    return { L: Lv, P: Pv };
  }

  function derivedGestationDays(name, race) {
    const h = hashName('gestation#' + name);
    const base = RACE_CYCLE_BASE[race];
    if (base) return base[2] > 0 ? Math.max(30, base[2] + (h % 11) - 5) : 0;
    return 259 + (h % 17);
  }

  function layoutOf(rec) {
    const Lv = clamp(Math.round(asNumber(rec.周期长度, 28)), 0, 400);
    const Pv = clamp(Math.round(asNumber(rec.经期长度, 5)), 0, 20);
    const Ov = Lv > 0 ? clamp(Lv - 14, Pv + 3, Lv - 2) : 0;
    return { L: Lv, P: Pv, O: Ov };
  }

  function computePhase(day, lay) {
    if (day <= lay.P) return PHASE_MENSTRUATION;
    if (day < lay.O - 2) return PHASE_SAFE;
    if (day <= lay.O + 1) return PHASE_OVULATION;
    return PHASE_LUTEAL;
  }

  function nextPhaseInfo(day, lay) {
    if (day <= lay.P) return { remain: Math.max(0, lay.P + 1 - day), next: PHASE_SAFE };
    if (day < lay.O - 2) return { remain: Math.max(0, (lay.O - 2) - day), next: PHASE_OVULATION };
    if (day <= lay.O + 1) return { remain: Math.max(0, (lay.O + 2) - day), next: PHASE_LUTEAL };
    return { remain: Math.max(0, lay.L + 1 - day), next: PHASE_MENSTRUATION };
  }

  function refreshDerived(rec) {
    const lay = layoutOf(rec);
    rec.周期长度 = lay.L;
    rec.经期长度 = lay.P;
    rec.排卵日 = lay.O;
    if (lay.L <= 0) {
      rec.周期第几天 = 0;
      rec.当前阶段 = PHASE_SAFE;
      rec.下一阶段 = PHASE_SAFE;
      rec.距下一阶段天数 = 0;
      return;
    }
    rec.周期第几天 = clamp(Math.round(asNumber(rec.周期第几天, 1)) || 1, 1, lay.L);
    rec.当前阶段 = computePhase(rec.周期第几天, lay);
    const ni = nextPhaseInfo(rec.周期第几天, lay);
    rec.下一阶段 = ni.next;
    rec.距下一阶段天数 = ni.remain;
  }

  function representativeDay(phase, lay) {
    if (phase === PHASE_MENSTRUATION) return clamp(2, 1, lay.P);
    if (phase === PHASE_OVULATION) return lay.O;
    if (phase === PHASE_LUTEAL) return clamp(lay.O + 3, lay.O + 2, lay.L);
    if (phase === PHASE_SAFE) {
      const lo = lay.P + 1;
      const hi = Math.max(lo, lay.O - 3);
      return clamp(lay.P + 2, lo, hi);
    }
    return -1;
  }

  function femaleCopies(stat, name) {
    const out = [];
    ['当前在场互动女性', '女性角色档案'].forEach(k => {
      const copy = isPlainObject(stat[k]) ? stat[k][name] : undefined;
      if (isPlainObject(copy)) out.push(copy);
    });
    return out;
  }

  function syncPrivate(stat, name, patch) {
    femaleCopies(stat, name).forEach(copy => {
      if (!isPlainObject(copy.私密档案)) return;
      Object.keys(patch).forEach(k => { copy.私密档案[k] = patch[k]; });
    });
  }

  function isConfirmedDueSource(value) {
    return /^(?:确诊|(?:医院|医生|产检|长期档案|周期记录|追踪事件)确诊)(?:$|[：:\s])/.test(asStr(value));
  }

  // 预产期只从有证据的来源推算，证据等级写入 source 供状态栏区分展示
  function findDueDate(name, stat, rec) {
    for (const copy of femaleCopies(stat, name)) {
      if (isPlainObject(copy.私密档案) && asStr(copy.私密档案.预产期类型) === '确诊') {
        const d = parseDateValue(copy.私密档案.预产期, null);
        if (d !== null) return { idx: d.idx, type: '确诊', source: '长期档案确诊' };
      }
    }
    const events = isPlainObject(stat?.['角色追踪事件']) ? Object.values(stat['角色追踪事件']) : [];
    for (const ev of events) {
      if (!isPlainObject(ev)) continue;
      if (asStr(ev.角色) !== name && asStr(ev.关联对象) !== name) continue;
      if (isConfirmedDueSource(ev.预产期来源)) {
        const d = parseDateValue(ev.预产期, null);
        if (d !== null) return { idx: d.idx, type: '确诊', source: '追踪事件确诊' };
        const note = parseDateValue(ev.处理备注, null);
        if (note !== null) return { idx: note.idx, type: '确诊', source: '追踪事件备注' };
      }
    }
    if (rec && asStr(rec.预产期状态) === '确诊') {
      const d = parseDateValue(rec.预产期, null);
      if (d !== null) return { idx: d.idx, type: '确诊', source: '周期记录确诊' };
    }
    for (const copy of femaleCopies(stat, name)) {
      if (isPlainObject(copy.私密档案) && asStr(copy.私密档案.预产期类型) === '预估') {
        const d = parseDateValue(copy.私密档案.预产期, null);
        if (d !== null) return { idx: d.idx, type: '预估', source: '长期档案预估' };
      }
    }
    if (rec && asStr(rec.预产期状态) === '预估') {
      const d = parseDateValue(rec.预产期, null);
      if (d !== null) return { idx: d.idx, type: '预估', source: '周期记录预估' };
    }
    const gDays = derivedGestationDays(name, raceNameOf(stat, name));
    for (const copy of femaleCopies(stat, name)) {
      if (isPlainObject(copy.私密档案)) {
        const lastCreamRaw = (isPlainObject(copy.私密档案.性经历) && isPlainObject(copy.私密档案.性经历.与user) && asStr(copy.私密档案.性经历.与user.最近一次内射)) || asStr(copy.私密档案.上次内射时间);
        const sexDate = parseDateValue(lastCreamRaw, null);
        if (sexDate !== null) return { idx: sexDate.idx + gDays, type: '预估', source: '内射时间推算' };
      }
    }
    return null;
  }

  function initRecord(name, sys, todayIdx, stat) {
    const dp = derivedParams(name, raceNameOf(stat, name));
    const rec = {
      周期长度: dp.L,
      经期长度: dp.P,
      排卵日: clamp(dp.L - 14, dp.P + 3, dp.L - 2),
      周期第几天: 1,
      当前阶段: PHASE_SAFE,
      下一阶段: PHASE_OVULATION,
      距下一阶段天数: 0,
      本次周期开始日期: '',
      妊娠中: false,
      预产期: '',
      预产期状态: '未怀孕',
      历史周期: {}
    };
    let startDay = -1;
    femaleCopies(stat, name).forEach(copy => {
      if (startDay > 0 || !isPlainObject(copy.私密档案)) return;
      const guess = representativeDay(asStr(copy.私密档案.生理期), layoutOf(rec));
      if (guess > 0) startDay = guess;
    });
    if (startDay < 0 && layoutOf(rec).L > 0) startDay = 1 + (hashName('phase#' + name) % layoutOf(rec).L);
    if (startDay < 0) startDay = 1;
    rec.周期第几天 = startDay;
    refreshDerived(rec);
    rec.本次周期开始日期 = formatDateIdx(todayIdx - (rec.周期第几天 - 1));
    sys.角色[name] = rec;
    syncPrivate(stat, name, { 生理期: rec.当前阶段, 排卵特征日: rec.排卵日 });
    return rec;
  }

  function pushHistory(rec) {
    if (!isPlainObject(rec.历史周期)) rec.历史周期 = {};
    const key = asStr(rec.本次周期开始日期);
    if (!key) return;
    rec.历史周期[key] = { 长度: clamp(Math.round(asNumber(rec.周期长度, 28)), 0, 400) };
    const keys = Object.keys(rec.历史周期);
    while (keys.length > 8) {
      delete rec.历史周期[keys[0]];
      keys.shift();
    }
  }

  function advanceRecord(rec, days, todayIdx) {
    const lay = layoutOf(rec);
    if (lay.L <= 0) { refreshDerived(rec); return; }
    let day = Math.round(asNumber(rec.周期第几天, 1)) + days;
    const cycleCount = Math.ceil(days / lay.L) + 2;
    let guard = 0;
    while (day > lay.L && guard < cycleCount) {
      day -= lay.L;
      guard++;
      pushHistory(rec);
      const base = parseDateValue(rec.本次周期开始日期, null);
      rec.本次周期开始日期 = formatDateIdx((base === null ? todayIdx : base.idx) + lay.L);
    }
    if (day > lay.L) day = ((day - 1) % lay.L) + 1;
    rec.周期第几天 = clamp(day, 1, lay.L);
    refreshDerived(rec);
  }

  function restartFromMenstruation(rec, todayIdx) {
    rec.妊娠中 = false;
    rec.预产期 = '';
    rec.预产期状态 = '未怀孕';
    rec.周期第几天 = 1;
    rec.本次周期开始日期 = formatDateIdx(todayIdx);
    refreshDerived(rec);
  }

  function copyIsPregnant(copy) {
    const p = copy && copy.私密档案;
    if (!isPlainObject(p)) return false;
    if (asStr(p.是否怀孕) === '是') return true;
    if (asStr(p.生理期) === PHASE_PREGNANT && asStr(p.是否怀孕) !== '否') return true;
    return false;
  }

  const PREGNANT_STATES = ['已确认怀孕', '孕期推进', '临产待处理'];

  // 追踪事件作为妊娠状态的第二个来源，私密档案漏写时依然成立
  function trackedPregnancy(stat, name) {
    const events = isPlainObject(stat && stat['角色追踪事件']) ? stat['角色追踪事件'] : null;
    if (!events) return false;
    return Object.values(events).some(ev => {
      if (!isPlainObject(ev)) return false;
      if (asStr(ev.角色) !== name && asStr(ev.关联对象) !== name) return false;
      return PREGNANT_STATES.indexOf(asStr(ev.当前状态)) >= 0;
    });
  }

  // 汇总已到期的追踪事件，供正文优先处理
  function collectDueChecks(stat, todayIdx) {
    const out = [];
    const events = isPlainObject(stat && stat['角色追踪事件']) ? stat['角色追踪事件'] : null;
    if (!events) return out;
    Object.keys(events).forEach(key => {
      const ev = events[key];
      if (!isPlainObject(ev)) return;
      if (PREGNANT_STATES.indexOf(asStr(ev.当前状态)) >= 0) return;
      const check = parseDateValue(ev.下次检查日期, null);
      const due = parseDateValue(ev.确认截止日期, null);
      const reached = (check !== null && todayIdx >= check.idx) || (due !== null && todayIdx >= due.idx);
      if (reached) out.push({ 事件: key, 角色: asStr(ev.角色), 怀孕几率: asStr(ev.怀孕几率) });
    });
    return out;
  }

  // 汇总已确认怀孕但尚未告知主角的女性，供正文安排通知
  function collectPendingNotice(stat) {
    const out = [];
    const names = [];
    const seen = {};
    ['当前在场互动女性', '女性角色档案'].forEach(k => {
      const bucket = stat && stat[k];
      if (!isPlainObject(bucket)) return;
      Object.keys(bucket).forEach(n => { if (n && !seen[n]) { seen[n] = true; names.push(n); } });
    });
    names.forEach(name => {
      const copies = femaleCopies(stat, name);
      const told = copies.some(copy => isPlainObject(copy.私密档案) && asStr(copy.私密档案.怀孕已告知) === '是');
      if (told) return;
      const pregnant = copies.some(copyIsPregnant) || trackedPregnancy(stat, name);
      if (pregnant) out.push(name);
    });
    return out;
  }

  // 把确诊预产期回写到追踪事件，并记录证据来源
  function syncDueTracking(stat, name, dueStr, source) {
    if (!isPlainObject(stat?.['角色追踪事件'])) return;
    Object.values(stat['角色追踪事件']).forEach(ev => {
      if (!isPlainObject(ev)) return;
      if (asStr(ev.角色) !== name && asStr(ev.关联对象) !== name) return;
      const confirmed = isConfirmedDueSource(source);
      if (confirmed || !parseDateValue(ev.预产期, null)) {
        ev.预产期 = dueStr;
        if (source) ev.预产期来源 = source;
      }
    });
  }

  /* ---- 名册性别闸：女性白名单 + 主角/男方排除 + 自愈清理（V1.2.49） ---- */
  const FEMALE_SOURCES = ['当前在场互动女性', '女性角色档案', '后宫状态'];
  const MALE_SOURCES = ['当前在场互动男性', '男性角色档案'];
  const HERO_ALIASES = ['都市神豪之我爱装逼', '都市神壕之我爱装逼', '都市神豪', '都市神壕', '主角', '宿主', 'user', 'User', 'USER', '{{user}}', '<user>', '你', '玩家', '用户'];

  function collectNames(stat, sources) {
    const out = [];
    const seen = {};
    sources.forEach(k => {
      const bucket = stat[k];
      if (!isPlainObject(bucket)) return;
      Object.keys(bucket).forEach(n => {
        const s = asStr(n);
        if (!s || seen[s] || s === '未知') return;
        seen[s] = true;
        out.push(s);
      });
    });
    return out;
  }

  function isUsableName(value) {
    const s = asStr(value);
    if (!s || s.length > 30) return false;
    if (HERO_ALIASES.indexOf(s) >= 0) return false;
    if (/^(?:都市神[豪壕]|kaidan|system|TH-)/i.test(s)) return false;
    return true;
  }

  // 主角名：先读变量，再上溯宿主窗口，取值链与 Bridge 的 resolveHostUserName 一致
  function resolveHeroName(stat) {
    const u = (stat && stat.user) || {};
    const keys = ['姓名', '用户名', '玩家名', 'name'];
    for (let i = 0; i < keys.length; i++) if (isUsableName(u[keys[i]])) return asStr(u[keys[i]]);
    try {
      const host = HOST_WINDOW || {};
      if (host.SillyTavern && typeof host.SillyTavern.getContext === 'function') {
        const ctx = host.SillyTavern.getContext();
        if (ctx && isUsableName(ctx.name2)) return asStr(ctx.name2);
      }
      if (isUsableName(host.user_name)) return asStr(host.user_name);
      if (isUsableName(host.name2)) return asStr(host.name2);
      if (typeof host.substituteParams === 'function') {
        const sub = host.substituteParams('{{user}}');
        if (isUsableName(sub)) return asStr(sub);
      }
    } catch (_) {}
    return '';
  }

  // 受孕追踪里的男方：关联对象 / 父亲来源 / 父亲 只当「对方」用，绝不据此建档
  function collectPartnerNames(stat) {
    const out = {};
    if (!isPlainObject(stat['角色追踪事件'])) return out;
    Object.values(stat['角色追踪事件']).forEach(ev => {
      if (!isPlainObject(ev)) return;
      [ev.关联对象, ev.父亲来源, ev.父亲].forEach(v => {
        const s = asStr(v);
        if (isUsableName(s)) out[s] = true;
      });
    });
    return out;
  }

  function isFemaleEvidence(name, g) {
    if (!isUsableName(name)) return false;
    if (g.male[name]) return false;
    if (g.hero && name === g.hero) return false;
    if (g.archived[name] || g.trackedFemale[name]) return true;
    return false;
  }

  function buildGenderContext(stat) {
    const hero = resolveHeroName(stat);
    const male = {};
    collectNames(stat, MALE_SOURCES).forEach(n => { male[n] = true; });
    const partner = collectPartnerNames(stat);
    const archived = {};
    collectNames(stat, FEMALE_SOURCES).forEach(n => { archived[n] = true; });
    const trackedFemale = {};
    if (isPlainObject(stat['角色追踪事件'])) {
      Object.values(stat['角色追踪事件']).forEach(ev => {
        if (!isPlainObject(ev)) return;
        const s = asStr(ev.角色);
        if (isUsableName(s)) trackedFemale[s] = true;
      });
    }
    const g = { hero, male, partner, archived, trackedFemale, roster: [] };
    const seen = {};
    Object.keys(archived).forEach(n => { if (!seen[n]) { seen[n] = true; g.roster.push(n); } });
    Object.keys(trackedFemale).forEach(n => { if (!seen[n]) { seen[n] = true; g.roster.push(n); } });
    g.roster = g.roster.filter(n => isFemaleEvidence(n, g));
    return g;
  }

  // 自愈：把已被证伪为男性 / 主角的记录摘掉，只在有反证时动手
  function pruneInvalidRecords(sys, g) {
    const removed = [];
    Object.keys(sys.角色).forEach(name => {
      if (!isPlainObject(sys.角色[name])) return;
      if (isFemaleEvidence(name, g)) return;
      const maleEvidence = !!g.male[name]
        || (!!g.hero && name === g.hero)
        || (!!g.partner[name] && !g.archived[name] && !g.trackedFemale[name]);
      if (!maleEvidence) return;
      delete sys.角色[name];
      removed.push(name);
    });
    return removed;
  }


  /* ---- V1.8.9: 轻量确定性「健康与防护」脚本联动 ---- */
  function readProtectionStats(priv) {
    const sh = isPlainObject(priv && priv.性经历) ? priv.性经历 : {};
    const wu = isPlainObject(sh.与user) ? sh.与user : {};
    const uCream = Math.max(0, Number(wu.内射次数 != null ? wu.内射次数 : (priv && priv.内射次数 || 0)) || 0);
    const uSex = Math.max(uCream, Math.max(0, Number(wu.性交次数 || 0) || 0));
    const ps = isPlainObject(sh.玩法统计) ? sh.玩法统计 : {};
    const uAnal = Math.max(0, Number(isPlainObject(ps.肛交) ? ps.肛交.总计次数 : 0) || 0);
    let otherPartners = 0;
    if (isPlainObject(sh.他人)) {
      Object.keys(sh.他人).forEach(k => { if (isPlainObject(sh.他人[k])) otherPartners++; });
    }
    const anon = isPlainObject(sh.未具名) ? sh.未具名 : {};
    const anonPartners = Math.max(0, Number(anon.人数 || 0) || 0);
    return { uSex, uCream, uAnal, otherPartners, anonPartners, totalPastPartners: otherPartners + anonPartners };
  }

  function calcPregnancyRefPct(baseType, phase, deltaCream, rec) {
    if (phase === PHASE_PREGNANT) return '已妊娠';
    const baseMap = { '无避孕内射': 25, '体外接触': 8, '失败或破损': 15, '有效避孕': 2, '事后补救': 6, '无': 0 };
    const base = baseMap[baseType] != null ? baseMap[baseType] : 0;
    if (base <= 0) return '0%';
    const phaseMult = phase === PHASE_OVULATION ? 2.0 : (phase === PHASE_LUTEAL ? 0.7 : (phase === PHASE_SAFE ? 0.3 : (phase === PHASE_MENSTRUATION ? 0.1 : 1.0)));
    const n = Math.max(1, Math.round(deltaCream || 1));
    const cntMult = baseType === '无避孕内射' ? (1 + Math.min(Math.max(n - 1, 0), 3) * 0.25) : 1;
    let timeMult = 1.0;
    if (rec && Number(rec.排卵日) > 0 && Number(rec.周期第几天) > 0) {
      const dist = Math.abs(Number(rec.周期第几天) - Number(rec.排卵日));
      timeMult = dist <= 2 ? 1.6 : (dist <= 5 ? 1.3 : 0.5);
    }
    const pct = Math.min(95, Math.max(1, Math.round(base * phaseMult * cntMult * timeMult)));
    return pct + '%';
  }

  function riskRankOf(txt) {
    const s = asStr(txt);
    if (!s || s === '未知') return -1;
    if (/极高风险/.test(s)) return 3;
    if (/高风险/.test(s)) return 2;
    if (/低风险/.test(s)) return 1;
    if (/无风险/.test(s)) return 0;
    return -1;
  }

  function detectHealthRiskFloor(healthTxt, isAnal) {
    const s = asStr(healthTxt);
    if (!s || s === '未知' || s === '健康无异常') return { rank: -1, reason: '' };
    if (/脓性|溃疡|水疱|赘生物|确诊未愈|急性出血|活动期病灶|梅毒|淋病|疱疹|尖锐湿疣|HIV|艾滋/.test(s)) {
      return { rank: 3, reason: '明确急性/活动期病灶或确诊未愈隐患' };
    }
    if (/炎症|异味|异常分泌物|破损|出血|肛裂|痔疮充血|高危|未筛查|多伴侣无套|逾期未检/.test(s)) {
      return { rank: 2, reason: isAnal ? '存在肛门破损/炎症或高危未筛查隐患' : '存在阴道炎症/破损或高危未筛查隐患' };
    }
    return { rank: -1, reason: '' };
  }

  function maintainProtectionAndHealth(stat, sys, names, todayIdx, todayStr, changed) {
    if (!isPlainObject(sys.防护基线)) sys.防护基线 = {};
    if (!isPlainObject(sys.防护提示)) sys.防护提示 = {};
    const activeSet = {};
    names.forEach(n => { activeSet[n] = true; });
    Object.keys(sys.防护提示).forEach(k => { if (!activeSet[k]) delete sys.防护提示[k]; });

    names.forEach(name => {
      const copies = femaleCopies(stat, name);
      if (!copies.length) return;
      // Pick richest 私密档案 (prefer active copy)
      let priv = null;
      for (let i = 0; i < copies.length; i++) {
        if (isPlainObject(copies[i].私密档案)) { priv = copies[i].私密档案; break; }
      }
      if (!priv) return;
      const stats = readProtectionStats(priv);
      const prev = isPlainObject(sys.防护基线[name]) ? sys.防护基线[name] : null;
      const rec = isPlainObject(sys.角色[name]) ? sys.角色[name] : null;
      const use = isPlainObject(priv.避孕使用情况) ? priv.避孕使用情况 : {};
      const useState = asStr(use.状态);
      const useMethod = asStr(use.方式);
      const phase = asStr(priv.生理期 || (rec && rec.当前阶段));
      const isPregnant = copies.some(copyIsPregnant) || trackedPregnancy(stat, name);
      const isVirgin = asStr(priv.是否为处女) === '是';
      const hasAnySex = stats.uSex > 0 || stats.uCream > 0 || stats.uAnal > 0 || stats.totalPastPartners > 0;

      const patch = {};
      const notes = [];
      let pregRef = '';
      let lastEvt = asStr(priv.最近防护事件);
      let screenStatus = '';

      // 1) Virgin zero-exposure baseline
      if (isVirgin && !hasAnySex) {
        if (!asStr(priv.阴道健康隐患) || asStr(priv.阴道健康隐患) === '未知') patch.阴道健康隐患 = '健康无异常';
        if (!asStr(priv.肛门健康隐患) || asStr(priv.肛门健康隐患) === '未知') patch.肛门健康隐患 = '健康无异常';
        if (!asStr(priv.无套阴道交风险) || asStr(priv.无套阴道交风险) === '未知') patch.无套阴道交风险 = '无风险：处女无既往暴露 → 无新增感染风险';
        if (!asStr(priv.无套肛交风险) || asStr(priv.无套肛交风险) === '未知') patch.无套肛交风险 = '无风险：处女无既往暴露 → 无新增感染风险';
      }

      // 2) Detect new intimacy increment against stored baseline
      if (prev) {
        const dSex = stats.uSex - (Number(prev.uSex) || 0);
        const dCream = stats.uCream - (Number(prev.uCream) || 0);
        const dAnal = stats.uAnal - (Number(prev.uAnal) || 0);
        if (dSex > 0 || dCream > 0 || dAnal > 0) {
          const alreadyDatedToday = todayStr && lastEvt.indexOf(todayStr) >= 0;
          let evtSummary = '';
          let baseType = '无';
          if (dCream > 0) {
            if (useState === '失败或破损') {
              baseType = '失败或破损';
              evtSummary = todayStr + ' 避孕失败/破损并发生内射（' + (useMethod || '阻隔措施') + '，需评估事后补救与感染风险）';
            } else if (useState === '已事后补救') {
              baseType = '事后补救';
              evtSummary = todayStr + ' 发生内射后已事后补救（' + (useMethod || '紧急措施') + '，仍需留意后续观察）';
            } else if (useState === '有效使用') {
              baseType = '有效避孕';
              evtSummary = todayStr + ' 有效避孕下同房（' + (useMethod || '规范措施') + '）';
            } else {
              baseType = '无避孕内射';
              evtSummary = todayStr + ' 与主角无套内射（未登记有效防护）';
            }
          } else if (dAnal > 0) {
            evtSummary = todayStr + ' 与主角肛交互动（' + (useState === '有效使用' ? '全程戴套' : '无套/未登记阻隔') + '）';
          } else {
            evtSummary = todayStr + ' 与主角同房（' + (useState === '有效使用' ? ('全程规范防护：' + (useMethod || '避孕套')) : (useState === '失败或破损' ? '防护破损' : '未登记明确避孕措施')) + '）';
          }
          if (!alreadyDatedToday && evtSummary) {
            patch.最近防护事件 = evtSummary;
            lastEvt = evtSummary;
            changed.push(name + ':自动登记防护事件');
          }
          if (!isPregnant && baseType !== '无') {
            pregRef = calcPregnancyRefPct(baseType, phase, Math.max(1, dCream), rec);
            notes.push('本次' + baseType + '受孕参考≈' + pregRef);
          }
          if ((dCream > 0 || dSex > 0) && useState !== '有效使用') {
            const vagR = riskRankOf(priv.无套阴道交风险);
            if (vagR >= 2) notes.push('无套暴露触发高风险提醒');
          }
          if (dAnal > 0 && useState !== '有效使用') {
            const anR = riskRankOf(priv.无套肛交风险);
            if (anR >= 2) notes.push('无套肛交高风险提醒');
          }
        }
      }

      // 3) Parse screening date & 180-day expiry check
      let lastScreenDate = prev ? asStr(prev.lastScreenDate) : '';
      if (/筛查|体检|阴性|复查/.test(lastEvt)) {
        const sd = parseDateValue(lastEvt, null);
        if (sd !== null) lastScreenDate = formatDateIdx(sd.idx);
      }
      if (lastScreenDate) {
        const sd2 = parseDateValue(lastScreenDate, null);
        if (sd2 !== null) {
          const ageDays = todayIdx - sd2.idx;
          if (ageDays > 180) {
            screenStatus = '逾期' + ageDays + '天未复查';
            notes.push('筛查已逾期' + ageDays + '天');
          } else if (ageDays >= 0) {
            screenStatus = '距上次' + ageDays + '天';
          }
        }
      } else if (stats.totalPastPartners >= 5 || /从业|散客|加钱/.test(asStr(priv.套子态度) + lastEvt)) {
        screenStatus = '暂无筛查记录';
        notes.push('多伴侣/无筛查记录');
      }

      // 4) Consistency guard: health issue vs risk rank floor
      const vFloor = detectHealthRiskFloor(priv.阴道健康隐患, false);
      const aFloor = detectHealthRiskFloor(priv.肛门健康隐患, true);
      const vCur = riskRankOf(patch.无套阴道交风险 || priv.无套阴道交风险);
      const aCur = riskRankOf(patch.无套肛交风险 || priv.无套肛交风险);
      let vCheck = vCur >= 0 ? ['无风险','低风险','高风险','极高风险'][vCur] : '未判定';
      let aCheck = aCur >= 0 ? ['无风险','低风险','高风险','极高风险'][aCur] : '未判定';
      if (vFloor.rank >= 2 && vCur < vFloor.rank) {
        const lvl = vFloor.rank === 3 ? '极高风险' : '高风险';
        vCheck = '建议升级→' + lvl;
        notes.push('阴道风险核验:' + lvl);
        if (vCur <= 0) {
          patch.无套阴道交风险 = lvl + '：' + vFloor.reason + ' → 建议防护或医疗评估';
          changed.push(name + ':阴道风险升档→' + lvl);
        }
      }
      if (aFloor.rank >= 2 && aCur < aFloor.rank) {
        const lvl = aFloor.rank === 3 ? '极高风险' : '高风险';
        aCheck = '建议升级→' + lvl;
        notes.push('肛交风险核验:' + lvl);
        if (aCur <= 0) {
          patch.无套肛交风险 = lvl + '：' + aFloor.reason + ' → 建议防护或医疗评估';
          changed.push(name + ':肛交风险升档→' + lvl);
        }
      }
      if (Object.keys(patch).length) syncPrivate(stat, name, patch);

      // Persist baseline snapshot
      sys.防护基线[name] = {
        uSex: stats.uSex,
        uCream: stats.uCream,
        uAnal: stats.uAnal,
        lastEventDate: lastEvt ? ((parseDateValue(lastEvt, null) && formatDateIdx(parseDateValue(lastEvt, null).idx)) || (prev ? asStr(prev.lastEventDate) : '')) : (prev ? asStr(prev.lastEventDate) : ''),
        lastScreenDate: lastScreenDate
      };

      const prevTip = isPlainObject(sys.防护提示[name]) ? sys.防护提示[name] : {};
      const finalPregRef = pregRef || asStr(prevTip.受孕参考率);
      const summaryParts = [];
      if (finalPregRef && !isPregnant && finalPregRef !== '0%') summaryParts.push('受孕参考≈' + finalPregRef);
      if (screenStatus) summaryParts.push('筛查：' + screenStatus);
      summaryParts.push('阴道：' + vCheck);
      summaryParts.push('肛交：' + aCheck);
      if (notes.length) summaryParts.push(notes[0]);
      sys.防护提示[name] = {
        受孕参考率: finalPregRef,
        筛查状态: screenStatus,
        阴道核验: vCheck,
        肛门核验: aCheck,
        提示: summaryParts.join(' ｜ '),
        更新日期: todayStr
      };
    });
  }

  function maintainCycles(stat) {
    if (!isPlainObject(stat)) return '';
    if (!isPlainObject(stat['生理周期系统'])) stat['生理周期系统'] = {};
    const sys = stat['生理周期系统'];
    ensureCycleSessionSeed(sys);
    if (!isPlainObject(sys['角色'])) sys['角色'] = {};

    const resolved = resolveTodayIdx(stat, sys);
    const todayIdx = resolved.idx;
    const anchor = parseDateValue(sys['上次处理日期'], null);
    const raw = asStr(stat['日期']);

    let D = anchor === null ? 0 : todayIdx - anchor.idx;
    if (D < 0) {
      console.warn('[都市神壕 生理周期调度] 日期早于锚点，按 0 处理', { 日期原文: raw, 基准来源: resolved.source });
      D = 0;
    }
    if (D > 400) {
      console.warn('[都市神壕 生理周期调度] 单轮跨度超过上限，收束到 400 天', { 日期原文: raw, 原始差值: D });
      D = 400;
    } else if (D > 60) {
      console.warn('[都市神壕 生理周期调度] 单轮跨度较大', { 日期原文: raw, 天数: D });
    }

    if (resolved.source === '沿用锚点' || resolved.source === '系统当前日期') {
      console.warn('[都市神壕 生理周期调度] 日期未能解析，本轮不推进', { 日期原文: raw, 基准来源: resolved.source });
    }
    sys['上次处理日期'] = formatDateIdx(todayIdx);

    const gender = buildGenderContext(stat);
    const names = gender.roster;
    const pruned = pruneInvalidRecords(sys, gender);

    const changed = [];
    if (pruned.length) changed.push('清理误收录(' + pruned.join('/') + ')');
    names.forEach(name => {
      let rec = isPlainObject(sys.角色[name]) ? sys.角色[name] : null;
      let initializedToday = false;
      if (rec && !parseDateValue(rec.本次周期开始日期, null) && rec.妊娠中 !== true) {
        const lay = layoutOf(rec);
        const knownPhase = femaleCopies(stat, name).map(copy => asStr(copy.私密档案?.生理期)).find(phase => representativeDay(phase, lay) > 0);
        const knownDay = Number(rec.周期第几天);
        if (Number.isFinite(knownDay) && knownDay > 1 && knownDay <= lay.L) rec.周期第几天 = knownDay;
        else if (knownPhase) rec.周期第几天 = representativeDay(knownPhase, lay);
        else if (!Number.isFinite(Number(rec.周期第几天))) rec.周期第几天 = lay.L > 0 ? 1 + hashName('phase#' + name) % lay.L : 0;
        refreshDerived(rec);
        rec.本次周期开始日期 = formatDateIdx(todayIdx - Math.max(0, rec.周期第几天 - 1));
        // This is a position initialized today, so do not apply the old global day delta twice.
        initializedToday = true;
      }
      const pregnant = femaleCopies(stat, name).some(copyIsPregnant) || trackedPregnancy(stat, name);

      if (pregnant) {
        if (!rec) rec = initRecord(name, sys, todayIdx, stat);
        rec.妊娠中 = true;
        rec.当前阶段 = PHASE_PREGNANT;
        rec.下一阶段 = PHASE_MENSTRUATION;
        rec.距下一阶段天数 = 0;
        const dueInfo = findDueDate(name, stat, rec);
        if (dueInfo !== null) {
          const dueStr = formatDateIdx(dueInfo.idx);
          rec.预产期 = dueStr;
          rec.预产期状态 = dueInfo.type;
          syncPrivate(stat, name, { 生理期: PHASE_PREGNANT, 是否怀孕: '是', 预产期: dueStr, 预产期类型: dueInfo.type });
          syncDueTracking(stat, name, dueStr, dueInfo.source);
          const diff = dueInfo.idx - todayIdx;
          const tail = diff > 0 ? (diff + '天后临产') : (diff === 0 ? '今日临产' : '已超期' + Math.abs(diff) + '天');
          changed.push(name + '=妊娠中(' + dueInfo.type + '预产期' + dueStr + ',' + tail + ')');
        } else {
          syncPrivate(stat, name, { 生理期: PHASE_PREGNANT, 是否怀孕: '是' });
          changed.push(name + '=妊娠期，预产期等待确认');
        }
        return;
      }

      if (!rec) {
        rec = initRecord(name, sys, todayIdx, stat);
        changed.push(name + '=建档(' + rec.当前阶段 + ',第' + rec.周期第几天 + '/' + rec.周期长度 + '天)');
        return;
      }

      if (rec.妊娠中 === true) {
        restartFromMenstruation(rec, todayIdx);
        changed.push(name + '=产后重启(月经期第1天)');
        syncPrivate(stat, name, { 生理期: rec.当前阶段, 排卵特征日: rec.排卵日, 预产期: '无', 预产期类型: '无', 怀孕已告知: '否' });
        return;
      }

      if (D > 0 && !initializedToday) {
        advanceRecord(rec, D, todayIdx);
        changed.push(name + '=+' + D + '天→' + rec.当前阶段 + '(' + rec.距下一阶段天数 + '天后' + rec.下一阶段 + ')');
        syncPrivate(stat, name, { 生理期: rec.当前阶段, 排卵特征日: rec.排卵日 });
      } else {
        refreshDerived(rec);
        syncPrivate(stat, name, { 生理期: rec.当前阶段, 排卵特征日: rec.排卵日 });
      }
    });


    // V6.11: 跨日自然衰减排空 子宫填充毫升（防止长期卡在满溢）
    if (D >= 1) {
      names.forEach(name => {
        femaleCopies(stat, name).forEach(copy => {
          const priv = isPlainObject(copy && copy.私密档案) ? copy.私密档案 : null;
          if (!priv || priv.子宫填充毫升 === undefined || priv.子宫填充毫升 === null) return;
          const ml = Number(priv.子宫填充毫升);
          if (!Number.isFinite(ml) || ml <= 0) return;
          const nextMl = D >= 2 ? 0 : Math.max(0, Math.round(ml * 0.25 * 10) / 10);
          if (nextMl !== ml) {
            priv.子宫填充毫升 = nextMl;
            changed.push(name + ':子宫填充' + ml + '→' + nextMl + 'ml');
          }
        });
      });
    }

    try { maintainProtectionAndHealth(stat, sys, names, todayIdx, formatDateIdx(todayIdx), changed); } catch (_pe) { console.warn('[都市神壕 生理周期调度] protection linkage failed:', _pe); }

    sys['待结算事件'] = collectDueChecks(stat, todayIdx);
    sys['待通知'] = collectPendingNotice(stat);

    const head = '日期=' + raw + ' 基准=' + resolved.source + ' 推进=' + D + '天';
    return changed.length ? head + ' | ' + changed.join('；') : head;
  }

  function pickStat(variables) {
    if (!variables) return null;
    if (isPlainObject(variables.stat_data)) return variables.stat_data;
    if (isPlainObject(variables.variables?.stat_data)) return variables.variables.stat_data;
    if (isPlainObject(variables.data?.stat_data)) return variables.data.stat_data;
    if (isPlainObject(variables) && (isPlainObject(variables['生理周期系统']) || '日期' in variables)) return variables;
    return null;
  }

  function pickStatContainer(source) {
    if (!isPlainObject(source)) return null;
    if (isPlainObject(source.stat_data)) return { holder: source, key: 'stat_data' };
    if (isPlainObject(source.variables?.stat_data)) return { holder: source.variables, key: 'stat_data' };
    if (isPlainObject(source.data?.stat_data)) return { holder: source.data, key: 'stat_data' };
    return null;
  }

  async function persistStat(stat, reason = 'cycle-update') {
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
      console.warn('[都市神壕 生理周期调度] Mvu persist failed:', e);
    }
    if (!ok) {
      const reader = getVariablesReader();
      const replacer = getVariablesReplacer();
      try {
        if (reader && replacer) {
          const vars = JSON.parse(JSON.stringify(reader({ type: 'message', message_id: 'latest' }) || {}));
          const container = pickStatContainer(vars);
          if (container) {
            container.holder[container.key] = JSON.parse(JSON.stringify(stat));
            replacer(vars, { type: 'message', message_id: 'latest' });
            ok = true;
          }
        }
      } catch (e) {
        console.warn('[都市神壕 生理周期调度] variables persist failed:', e);
      }
    }
    return ok;
  }

  function maintainCyclesSafe(stat) {
    try {
      return maintainCycles(stat);
    } catch (error) {
      console.warn('[都市神壕 生理周期调度] maintain failed:', error && error.message || error);
      return '';
    }
  }

  async function reconcileLatest(reason = 'boot') {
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
      const log = maintainCyclesSafe(stat);
      if (log) {
        console.info('[都市神壕 生理周期调度] ' + reason + ' reconciliation applied:', log);
        await persistStat(stat, reason);
      }
    }
  }

  async function onVariables(variables) {
    try {
      const stat = pickStat(variables);
      const log = maintainCyclesSafe(stat);
      if (log) {
        console.info('[都市神壕 生理周期调度]', log);
        await persistStat(stat, 'VARIABLE_UPDATE_ENDED');
      }
    } catch (error) {
      console.warn('[都市神壕 生理周期调度] handler failed:', error && error.message || error);
    }
  }

  async function onGenerationEnded() {
    await reconcileLatest('GENERATION_ENDED');
  }

  const RETRY_LIMIT = 120;   // 250ms × 120 ≈ 30 秒
  const RETRY_GAP = 250;
  let bindDone = false;
  const bindStops = [];

  // 双挂点：变量更新完成（主） + 生成结束（兜底）。两者都只做幂等对账。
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
        console.warn('[都市神壕 生理周期调度] bind failed:', type, error && error.message || error);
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
    console.info('[都市神壕 生理周期调度] ready ' + CYCLE_VERSION + ' | bind=' + parts.join('+') + ' | mvu=' + mvuSource);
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
      console.error('[都市神壕 生理周期调度] 变量事件挂载失败：本会话只在刷新页面时对账，游玩期间不推进。mvu=' + mvuSource + ' eventOn=' + (getEventOn() ? 'ok' : 'none'));
      return;
    }
    if (attempt > 0 && attempt % 20 === 0) {
      console.warn('[都市神壕 生理周期调度] 变量事件仍在等待挂载 ' + attempt + '/' + RETRY_LIMIT);
    }
    HOST_WINDOW.setTimeout(() => awaitMvu(attempt + 1), RETRY_GAP);
  }

  async function waitOptionalGlobal(name, timeout = 1500) {
    if (name === 'Mvu' && getMvu()) return getMvu();
    if (window[name]) return window[name];
    try {
      if (typeof waitGlobalInitialized === 'function') {
        await Promise.race([
          waitGlobalInitialized(name),
          new Promise(resolve => setTimeout(resolve, timeout)),
        ]);
      }
    } catch (error) {
      console.warn('[都市神壕 生理周期调度] wait global failed:', name, error && error.message || error);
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
