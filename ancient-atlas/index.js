// shenhaojiaoben/ancient-atlas v1.8.8 | 万界神豪v1.8.8 盛唐天下舆图古卷3.8（25城活商机与本地参考行情 + 宫闱生态 + MVU数据保全）
// 独立云端调用：import 'https://gcore.jsdelivr.net/gh/yizichen123/shenhaojiaoben@v1.8.8/ancient-atlas/index.js';
(function () {
  'use strict';

  function resolveHostWindow() {
    var current = window;
    try {
      for (var i = 0; i < 8; i++) {
        if (!current.parent || current.parent === current) break;
        try {
          if (current.parent.document && current.parent.document.body) {
            current = current.parent;
          } else {
            break;
          }
        } catch (secErr) {
          break;
        }
      }
    } catch (e) {}
    return current;
  }

  var helperWindow = window;
  var hostWindow = resolveHostWindow();
  var ANCIENT_PALACE_ACTION_ID = 'shn_ancient_palace_action';
  var ANCIENT_PALACE_PINNED_ID = 'shn_ancient_palace_pinned';
  var palaceRuntime = { actionPending: false, consumedPending: false };

  function shnPalaceInjFn() {
    return (typeof injectPrompts === 'function' && injectPrompts)
      || (helperWindow && typeof helperWindow.injectPrompts === 'function' && helperWindow.injectPrompts)
      || (hostWindow && hostWindow.TavernHelper && typeof hostWindow.TavernHelper.injectPrompts === 'function' && hostWindow.TavernHelper.injectPrompts)
      || null;
  }
  function shnPalaceUninjFn() {
    return (typeof uninjectPrompts === 'function' && uninjectPrompts)
      || (helperWindow && typeof helperWindow.uninjectPrompts === 'function' && helperWindow.uninjectPrompts)
      || (hostWindow && hostWindow.TavernHelper && typeof hostWindow.TavernHelper.uninjectPrompts === 'function' && hostWindow.TavernHelper.uninjectPrompts)
      || null;
  }
  function shnPalaceIsAncient() {
    try {
      var ag = hostWindow.__kdnCharAgent || hostWindow.kaidanNoteCharAgent;
      var meta = ag && typeof ag.getWorldviewMeta === 'function' ? ag.getWorldviewMeta() : null;
      return !!(meta && meta.stage === 'ancient');
    } catch (e) { return false; }
  }
  function shnClearAncientPalaceAction() {
    try {
      palaceRuntime.actionPending = false;
      palaceRuntime.consumedPending = false;
      var fn = shnPalaceUninjFn();
      if (fn) fn([ANCIENT_PALACE_ACTION_ID]);
    } catch (e) {}
  }
  function shnClearAncientPalacePinned() {
    try {
      var fn = shnPalaceUninjFn();
      if (fn) fn([ANCIENT_PALACE_PINNED_ID]);
    } catch (e) {}
  }
  function shnClearAncientPalaceAll() {
    shnClearAncientPalaceAction();
    shnClearAncientPalacePinned();
  }

  var bridgeApi = {
    version: 'v1.8.8',
    isStageAncient: shnPalaceIsAncient,
    setActionInject: function (text) {
      var clean = String(text || '').trim();
      if (!clean || !shnPalaceIsAncient()) { shnClearAncientPalaceAction(); return false; }
      var inj = shnPalaceInjFn();
      if (!inj) return false;
      shnClearAncientPalaceAction();
      inj([{ id: ANCIENT_PALACE_ACTION_ID, position: 'in_chat', depth: 2, role: 'system', should_scan: false, content: clean }]);
      palaceRuntime.actionPending = true;
      palaceRuntime.consumedPending = false;
      return true;
    },
    clearActionInject: function () { shnClearAncientPalaceAction(); return true; },
    setPinnedInject: function (text) {
      var clean = String(text || '').trim();
      if (!clean || !shnPalaceIsAncient()) { shnClearAncientPalacePinned(); return false; }
      var inj = shnPalaceInjFn();
      if (!inj) return false;
      shnClearAncientPalacePinned();
      inj([{ id: ANCIENT_PALACE_PINNED_ID, position: 'in_chat', depth: 2, role: 'system', should_scan: false, content: clean }]);
      return true;
    },
    clearAll: function () { shnClearAncientPalaceAll(); return true; }
  };
  try { hostWindow.__shnAncientPalaceBridge = bridgeApi; } catch (e) {}
  try { window.__shnAncientPalaceBridge = bridgeApi; } catch (e) {}

  try {
    var evOn = typeof eventOn === 'function' ? eventOn : (hostWindow.TavernHelper && hostWindow.TavernHelper.eventOn);
    var evNames = hostWindow.tavern_events || (hostWindow.SillyTavern && hostWindow.SillyTavern.tavern_events) || {};
    if (typeof evOn === 'function') {
      if (evNames.CHAT_CHANGED) evOn(evNames.CHAT_CHANGED, shnClearAncientPalaceAll);
      if (evNames.GENERATION_STARTED) evOn(evNames.GENERATION_STARTED, function (_type, _opt, dryRun) {
        if (dryRun) return;
        if (!shnPalaceIsAncient()) shnClearAncientPalaceAll();
        else if (palaceRuntime.actionPending && _type !== 'quiet' && _type !== 'impersonate') palaceRuntime.consumedPending = true;
      });
      if (evNames.GENERATION_ENDED) evOn(evNames.GENERATION_ENDED, function () {
        if (palaceRuntime.consumedPending) shnClearAncientPalaceAction();
      });
    }
    hostWindow.addEventListener('kdn-worldview-changed', function () {
      if (!shnPalaceIsAncient()) shnClearAncientPalaceAll();
    });
    helperWindow.addEventListener('pagehide', shnClearAncientPalaceAll);
  } catch (eEv) {}

  var ATLAS_CSS = "\n  #shn-ancient-atlas-mount {\n    --font-serif: \"Noto Serif SC\", \"Songti SC\", \"STSong\", \"SimSun\", serif;\n    --font-ui: \"PingFang SC\", \"Hiragino Sans GB\", \"Microsoft YaHei\", -apple-system, BlinkMacSystemFont, \"Segoe UI\", sans-serif;\n    --ease: cubic-bezier(0.22, 1, 0.36, 1);\n    --am-bg: #e7d7b6;\n    --am-panel: #f6ebd3;\n    --am-panel-2: #ebd9b4;\n    --am-raised: #fbf3e2;\n    --am-ink: #2a1c10;\n    --am-ink-sec: #56412b;\n    --am-ink-muted: #765d41;\n    --am-accent: #9c241d;\n    --am-accent-hover: #831d17;\n    --am-gold: #8c6216;\n    --am-canal: #156760;\n    --am-silk: #9a4a0c;\n    --am-sea-route: #1e4b8f;\n    --am-border: rgba(44, 28, 15, 0.14);\n    --am-border-strong: rgba(44, 28, 15, 0.24);\n    --am-chip-bg: rgba(44, 28, 15, 0.05);\n    --am-shadow: 0 8px 24px rgba(44, 28, 15, 0.10);\n    --am-shadow-sm: 0 1px 2px rgba(44, 28, 15, 0.06);\n  }\n  #shenhao-status-root[data-wv-tone=\"dark\"] #shn-ancient-atlas-mount, #shn-ancient-atlas-mount#shn-ancient-atlas-mount[data-tone=\"dark\"] {\n    --am-bg: #13100d;\n    --am-panel: #1c1712;\n    --am-panel-2: #241d16;\n    --am-raised: #2b231b;\n    --am-ink: #f0e5d1;\n    --am-ink-sec: #c3b196;\n    --am-ink-muted: #96836a;\n    --am-accent: #c94c42;\n    --am-accent-hover: #d85c52;\n    --am-gold: #d4a63a;\n    --am-canal: #38b2a6;\n    --am-silk: #d99130;\n    --am-sea-route: #689be8;\n    --am-border: rgba(240, 229, 209, 0.12);\n    --am-border-strong: rgba(240, 229, 209, 0.22);\n    --am-chip-bg: rgba(240, 229, 209, 0.06);\n    --am-shadow: 0 12px 32px rgba(0, 0, 0, 0.45);\n    --am-shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.30);\n  }\n  #shn-ancient-atlas-mount, #shn-ancient-atlas-mount * { box-sizing: border-box; }\n  #shn-ancient-atlas-mount {\n    margin: 0 0 12px 0;\n    padding: 0;\n    color: var(--am-ink);\n    font-family: var(--font-ui);\n    font-size: 13px;\n    line-height: 1.5;\n    -webkit-font-smoothing: antialiased;\n  }\n  .am-ico {\n    width: 15px;\n    height: 15px;\n    flex-shrink: 0;\n    fill: none;\n    stroke: currentColor;\n    stroke-width: 1.5;\n    stroke-linecap: round;\n    stroke-linejoin: round;\n    display: inline-block;\n    vertical-align: -2px;\n  }\n  #shn-ancient-atlas-mount :is(button, input, select, textarea):focus-visible {\n    outline: 2px solid var(--am-accent);\n    outline-offset: 1px;\n  }\n  .atlas-shell {\n    position: relative;\n    max-width: 1440px;\n    margin: 0 auto;\n    background: var(--am-panel);\n    border: 1px solid var(--am-border-strong);\n    border-radius: 12px;\n    box-shadow: var(--am-shadow);\n    overflow: hidden;\n  }\n  .atlas-shell.is-expanded {\n    position: fixed;\n    inset: 0;\n    z-index: 99999;\n    max-width: none;\n    width: 100vw;\n    height: 100dvh;\n    margin: 0;\n    border-radius: 0;\n    border: none;\n    display: flex;\n    flex-direction: column;\n  }\n  .atlas-shell.is-expanded .atlas-header { display: none; }\n\n  .atlas-header {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    justify-content: space-between;\n    gap: 12px;\n    padding: 12px 16px;\n    background: var(--am-panel-2);\n    border-bottom: 1px solid var(--am-border);\n  }\n  .atlas-title {\n    display: flex;\n    align-items: center;\n    gap: 12px;\n    font-family: var(--font-serif);\n    font-weight: 600;\n    font-size: 16px;\n    letter-spacing: 0.5px;\n    color: var(--am-ink);\n  }\n  .seal-tag {\n    display: inline-flex;\n    align-items: center;\n    padding: 2px 8px;\n    background: var(--am-accent);\n    color: #fffaf2;\n    font-family: var(--font-serif);\n    font-size: 12px;\n    font-weight: 500;\n    border-radius: 4px;\n    letter-spacing: 1.5px;\n    border: 1px solid rgba(255, 245, 230, 0.28);\n  }\n  .atlas-bar {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    justify-content: space-between;\n    gap: 8px;\n    padding: 8px 16px;\n    background: var(--am-panel);\n    border-bottom: 1px solid var(--am-border);\n  }\n  .atlas-shell.is-expanded .atlas-bar {\n    position: absolute;\n    top: 12px;\n    left: 12px;\n    right: 12px;\n    z-index: 25;\n    padding: 8px 12px;\n    border: 1px solid var(--am-border-strong);\n    border-radius: 10px;\n    background: var(--am-panel);\n    box-shadow: var(--am-shadow);\n  }\n  .bar-grp {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 8px;\n  }\n  .am-main-menu-row {\n    flex-wrap: nowrap;\n    gap: 6px;\n    overflow-x: auto;\n    scrollbar-width: none;\n    max-width: 100%;\n  }\n  .am-main-menu-row::-webkit-scrollbar { display: none; }\n  .am-main-menu-row > * { white-space: nowrap; flex-shrink: 0; }\n  .am-lbl-short { display: none; }\n\n  /* 控件统一 4px 栅格与克制配色（告别满排大红块） */\n  .am-btn, .am-chip, .am-select {\n    display: inline-flex;\n    align-items: center;\n    justify-content: center;\n    gap: 6px;\n    min-height: 32px;\n    font-family: var(--font-ui);\n    font-size: 12px;\n    font-weight: 500;\n    color: var(--am-ink-sec);\n    background: var(--am-raised);\n    border: 1px solid var(--am-border);\n    border-radius: 6px;\n    padding: 4px 10px;\n    cursor: pointer;\n    box-shadow: var(--am-shadow-sm);\n    transition: background-color 140ms var(--ease), border-color 140ms var(--ease), color 140ms var(--ease), transform 100ms var(--ease);\n  }\n  .am-btn:hover, .am-chip:hover {\n    color: var(--am-ink);\n    border-color: var(--am-border-strong);\n    background: var(--am-panel-2);\n  }\n  .am-btn:active, .am-chip:active { transform: scale(0.98); }\n\n  /* 图层与视图页签选中态：安静抬起底色＋细朱砂圆点，绝不整排红屏抢戏 */\n  .am-chip.is-on {\n    color: var(--am-ink);\n    background: var(--am-panel-2);\n    border-color: var(--am-border-strong);\n  }\n  .am-chip[data-layer]::before, #btnModernToggle::before {\n    content: \"\";\n    width: 6px;\n    height: 6px;\n    border-radius: 50%;\n    background: var(--am-border-strong);\n    transition: background-color 140ms var(--ease);\n  }\n  .am-chip[data-layer].is-on::before, #btnModernToggle.is-on::before {\n    background: var(--am-accent);\n  }\n  #viewSwitchBar .am-chip.is-on, .am-page-tabs .am-chip.is-on {\n    color: var(--am-accent);\n    border-color: color-mix(in srgb, var(--am-accent) 45%, var(--am-border));\n    background: color-mix(in srgb, var(--am-accent) 8%, var(--am-raised));\n    font-weight: 600;\n  }\n  #shn-ancient-atlas-mount[data-tone=\"dark\"] #viewSwitchBar .am-chip.is-on, #shn-ancient-atlas-mount[data-tone=\"dark\"] .am-page-tabs .am-chip.is-on {\n    color: var(--am-gold);\n    border-color: color-mix(in srgb, var(--am-gold) 45%, var(--am-border));\n    background: color-mix(in srgb, var(--am-gold) 10%, var(--am-raised));\n  }\n\n  /* 全屏唯一主操作强调色：朱砂印泥红（暗色为暖白/金底深墨字） */\n  .am-btn.is-primary {\n    background: var(--am-accent);\n    color: #fffaf2;\n    border-color: var(--am-accent);\n    font-weight: 500;\n  }\n  .am-btn.is-primary:hover {\n    background: var(--am-accent-hover);\n    border-color: var(--am-accent-hover);\n    color: #fffaf2;\n  }\n  #shn-ancient-atlas-mount[data-tone=\"dark\"] .am-btn.is-primary {\n    background: #efe5d1;\n    color: #1c150e;\n    border-color: #efe5d1;\n    font-weight: 600;\n  }\n  #shn-ancient-atlas-mount[data-tone=\"dark\"] .am-btn.is-primary:hover {\n    background: #f8f0df;\n  }\n  .am-btn.am-crown-btn {\n    color: var(--am-gold);\n    border-color: color-mix(in srgb, var(--am-gold) 52%, var(--am-border));\n    font-weight: 600;\n  }\n  .am-btn.is-confirm {\n    background: #b91c1c !important;\n    border-color: #b91c1c !important;\n    color: #fffaf2 !important;\n  }\n\n  .am-zoom-box {\n    display: inline-flex;\n    align-items: center;\n    gap: 4px;\n    padding: 0 6px;\n    min-height: 32px;\n    border-radius: 6px;\n    border: 1px solid var(--am-border);\n    background: var(--am-raised);\n  }\n  .am-zoom-box .am-btn {\n    min-height: 24px;\n    padding: 0 6px;\n    border: none;\n    background: transparent;\n    box-shadow: none;\n  }\n  .am-zoom-slider {\n    width: 84px;\n    accent-color: var(--am-accent);\n    cursor: pointer;\n    margin: 0 4px;\n  }\n  #shn-ancient-atlas-mount[data-tone=\"dark\"] .am-zoom-slider { accent-color: var(--am-gold); }\n  .am-zoom-val {\n    min-width: 36px;\n    text-align: right;\n    font-size: 12px;\n    font-weight: 500;\n    color: var(--am-ink-sec);\n    font-variant-numeric: tabular-nums;\n  }\n\n  /* 地图画布主角区 */\n  .am-viewport {\n    position: relative;\n    width: 100%;\n    aspect-ratio: 1200 / 820;\n    min-height: 400px;\n    max-height: 78vh;\n    overflow: hidden;\n    background: #d8caa8;\n    touch-action: none;\n    user-select: none;\n    cursor: grab;\n  }\n  .atlas-shell.is-expanded .am-viewport {\n    flex: 1;\n    aspect-ratio: auto;\n    min-height: 0;\n    max-height: none;\n    height: 100%;\n  }\n  #shn-ancient-atlas-mount[data-tone=\"dark\"] .am-viewport { background: #14110e; }\n  .am-viewport.is-dragging { cursor: grabbing; }\n  .am-stage { position: relative; width: 100%; height: 100%; overflow: hidden; }\n  .am-canvas, .am-svg { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }\n  .am-canvas { transform-origin: 0 0; }\n  .am-svg { pointer-events: auto; font-family: var(--font-serif); }\n\n  /* 地图本体宋体排版（保留考据舆图韵味） */\n  .am-node { cursor: pointer; }\n  .am-realm-title {\n    font-family: var(--font-serif);\n    font-weight: 700;\n    fill: #241509;\n    paint-order: stroke;\n    stroke: rgba(246, 232, 198, 0.85);\n    stroke-width: 3.5px;\n    stroke-linejoin: round;\n    letter-spacing: 3px;\n    pointer-events: none;\n  }\n  #shn-ancient-atlas-mount[data-tone=\"dark\"] .am-realm-title { fill: #f7e6c4; stroke: rgba(24, 17, 11, 0.88); }\n  .am-realm-sub {\n    font-family: var(--font-ui);\n    font-size: 10px;\n    font-weight: 500;\n    fill: #5c4024;\n    paint-order: stroke;\n    stroke: rgba(246, 232, 198, 0.88);\n    stroke-width: 2.6px;\n    pointer-events: none;\n  }\n  #shn-ancient-atlas-mount[data-tone=\"dark\"] .am-realm-sub { fill: #d6bc90; stroke: rgba(24, 17, 11, 0.88); }\n  .am-ocean-lbl {\n    font-family: var(--font-serif);\n    font-size: 12px;\n    font-weight: 600;\n    fill: #4f5d5e;\n    letter-spacing: 3px;\n    opacity: 0.72;\n    pointer-events: none;\n  }\n  #shn-ancient-atlas-mount[data-tone=\"dark\"] .am-ocean-lbl { fill: #7ca3a8; opacity: 0.68; }\n  .am-city-lbl {\n    font-family: var(--font-serif);\n    font-size: 11.5px;\n    font-weight: 600;\n    fill: #241509;\n    paint-order: stroke;\n    stroke: rgba(251, 243, 224, 0.95);\n    stroke-width: 2.8px;\n    stroke-linejoin: round;\n    pointer-events: none;\n  }\n  .am-city-lbl.is-capital { font-size: 12.5px; font-weight: 700; fill: #1b0d04; stroke-width: 3.1px; }\n  #shn-ancient-atlas-mount[data-tone=\"dark\"] .am-city-lbl { fill: #faf0da; stroke: rgba(20, 14, 9, 0.94); }\n  .am-city-mod {\n    font-family: var(--font-ui);\n    font-size: 9.5px;\n    font-weight: 400;\n    fill: #6e5235;\n    paint-order: stroke;\n    stroke: rgba(251, 243, 224, 0.94);\n    stroke-width: 2.2px;\n    stroke-linejoin: round;\n    pointer-events: none;\n  }\n  #shn-ancient-atlas-mount[data-tone=\"dark\"] .am-city-mod { fill: #cdb68c; stroke: rgba(20, 14, 9, 0.92); }\n  .am-geo-mt {\n    font-family: var(--font-serif);\n    font-size: 11.5px;\n    font-weight: 600;\n    fill: #6e4522;\n    letter-spacing: 2px;\n    paint-order: stroke;\n    stroke: rgba(250, 241, 220, 0.92);\n    stroke-width: 2.8px;\n    stroke-linejoin: round;\n    pointer-events: none;\n  }\n  #shn-ancient-atlas-mount[data-tone=\"dark\"] .am-geo-mt { fill: #d8b580; stroke: rgba(18, 13, 8, 0.90); }\n  .am-prov-lbl {\n    font-family: var(--font-serif);\n    font-size: 10.5px;\n    font-weight: 500;\n    fill: rgba(114, 50, 24, 0.64);\n    letter-spacing: 2px;\n    paint-order: stroke;\n    stroke: rgba(250, 241, 220, 0.86);\n    stroke-width: 2.3px;\n    stroke-linejoin: round;\n    pointer-events: none;\n  }\n  .am-prov-lbl.is-z1 { font-size: 9.2px; letter-spacing: 1px; fill: rgba(108, 46, 22, 0.78); stroke-width: 2.1px; }\n  #shn-ancient-atlas-mount[data-tone=\"dark\"] .am-prov-lbl { fill: rgba(232, 196, 124, 0.64); stroke: rgba(22, 16, 10, 0.84); }\n  #shn-ancient-atlas-mount[data-tone=\"dark\"] .am-prov-lbl.is-z1 { fill: rgba(238, 204, 134, 0.78); }\n  .am-geo-rv {\n    font-family: var(--font-serif);\n    font-size: 11px;\n    font-weight: 500;\n    fill: #1a5c6b;\n    letter-spacing: 1.8px;\n    paint-order: stroke;\n    stroke: rgba(250, 242, 222, 0.92);\n    stroke-width: 2.6px;\n    stroke-linejoin: round;\n    pointer-events: none;\n  }\n  #shn-ancient-atlas-mount[data-tone=\"dark\"] .am-geo-rv { fill: #78cadb; stroke: rgba(14, 18, 20, 0.90); }\n  .am-route-lbl {\n    font-family: var(--font-ui);\n    font-size: 10px;\n    font-weight: 500;\n    fill: #5c3a1a;\n    paint-order: stroke;\n    stroke: rgba(251, 244, 226, 0.94);\n    stroke-width: 2.6px;\n    stroke-linejoin: round;\n    pointer-events: none;\n  }\n  .am-route-lbl.is-canal { fill: var(--am-canal); }\n  .am-route-lbl.is-silk { fill: var(--am-silk); }\n  .am-route-lbl.is-sea { fill: var(--am-sea-route); }\n  #shn-ancient-atlas-mount[data-tone=\"dark\"] .am-route-lbl { fill: #edd6a8; stroke: rgba(18, 13, 8, 0.94); }\n  #shn-ancient-atlas-mount[data-tone=\"dark\"] .am-route-lbl.is-canal { fill: var(--am-canal); }\n  #shn-ancient-atlas-mount[data-tone=\"dark\"] .am-route-lbl.is-silk { fill: var(--am-silk); }\n  #shn-ancient-atlas-mount[data-tone=\"dark\"] .am-route-lbl.is-sea { fill: var(--am-sea-route); }\n\n  .am-tooltip {\n    position: absolute;\n    z-index: 30;\n    pointer-events: none;\n    display: none;\n    padding: 4px 10px;\n    border-radius: 6px;\n    background: var(--am-raised);\n    border: 1px solid var(--am-border-strong);\n    color: var(--am-ink);\n    font-size: 12px;\n    font-weight: 500;\n    box-shadow: var(--am-shadow);\n    white-space: nowrap;\n  }\n\n  /* 仅保留真实实时动态（吾身坐标与已选行进轨迹） */\n  .am-here-ring { fill: none; stroke: #b91c1c; stroke-width: 1.8; opacity: 0.78; }\n  .am-active-path { fill: none; stroke: #9c241d; stroke-width: 2.8; stroke-dasharray: 8 6; stroke-linecap: round; }\n  #shn-ancient-atlas-mount[data-tone=\"dark\"] .am-active-path { stroke: #e06c64; }\n  .am-canal-path { fill: none; stroke: var(--am-canal); stroke-width: 1.85; stroke-dasharray: 5 4; opacity: 0.85; }\n  .am-silk-path { fill: none; stroke: var(--am-silk); stroke-width: 1.65; stroke-dasharray: 5 4; opacity: 0.82; }\n  .am-sea-path { fill: none; stroke: var(--am-sea-route); stroke-width: 1.5; stroke-dasharray: 3 5; opacity: 0.78; }\n  .am-road-path { fill: none; stroke: rgba(110, 72, 34, 0.34); stroke-width: 1.0; }\n  #shn-ancient-atlas-mount[data-tone=\"dark\"] .am-road-path { stroke: rgba(212, 175, 55, 0.26); }\n\n  /* 暗道连线：考据赭墨细虚线（去掉荧光紫发光） */\n  .am-tunnel-line {\n    fill: none;\n    stroke: #7c2d12;\n    stroke-width: 2.4;\n    stroke-dasharray: 6 5;\n    stroke-linecap: round;\n    opacity: 0.82;\n    pointer-events: none;\n  }\n  #shn-ancient-atlas-mount[data-tone=\"dark\"] .am-tunnel-line { stroke: #d4a63a; }\n\n  .am-zoom-hint {\n    position: absolute;\n    left: 12px;\n    bottom: 12px;\n    padding: 6px 12px;\n    border-radius: 6px;\n    background: var(--am-panel);\n    border: 1px solid var(--am-border-strong);\n    font-size: 12px;\n    color: var(--am-ink-sec);\n    display: flex;\n    flex-wrap: wrap;\n    gap: 12px;\n    pointer-events: none;\n    font-variant-numeric: tabular-nums;\n  }\n  .am-zoom-hint i { display: inline-block; width: 12px; height: 2px; vertical-align: middle; margin-right: 4px; }\n\n  /* 城池与宫殿详情统一弹窗（默认收起，点节点/宫殿弹出，节省垂直空间） */\n  .am-drawer-modal {\n    position: absolute;\n    inset: 0;\n    z-index: 40;\n    display: none;\n    align-items: center;\n    justify-content: center;\n    padding: 16px;\n  }\n  .am-drawer-modal.is-open { display: flex; }\n  .am-drawer-backdrop {\n    position: absolute;\n    inset: 0;\n    background: rgba(24, 16, 8, 0.42);\n      }\n  #shn-ancient-atlas-mount[data-tone=\"dark\"] .am-drawer-backdrop { background: rgba(0, 0, 0, 0.58); }\n  .am-drawer {\n    position: relative;\n    z-index: 1;\n    width: min(760px, 100%);\n    max-height: min(88%, 620px);\n    overflow-y: auto;\n    padding: 16px;\n    background: var(--am-panel);\n    border: 1px solid var(--am-border-strong);\n    border-radius: 12px;\n    box-shadow: var(--am-shadow);\n  }\n  .am-fs-reopen {\n    display: none;\n    position: absolute;\n    right: 12px;\n    bottom: 12px;\n    z-index: 25;\n  }\n  .am-fs-reopen.is-visible { display: inline-flex; }\n  .am-fs-close-drawer { display: inline-flex; }\n\n  .am-drawer-head {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    justify-content: space-between;\n    gap: 8px;\n    margin-bottom: 12px;\n  }\n  .am-drawer-title {\n    font-family: var(--font-serif);\n    font-size: 17px;\n    font-weight: 600;\n    color: var(--am-ink);\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 8px;\n  }\n  .am-tag {\n    display: inline-flex;\n    align-items: center;\n    font-family: var(--font-ui);\n    font-size: 11px;\n    font-weight: 400;\n    padding: 2px 8px;\n    border-radius: 4px;\n    border: 1px solid var(--am-border);\n    background: var(--am-chip-bg);\n    color: var(--am-ink-sec);\n    font-variant-numeric: tabular-nums;\n  }\n  .am-grid {\n    display: grid;\n    grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));\n    gap: 12px;\n    font-size: 13px;\n    line-height: 1.6;\n  }\n  .am-box {\n    padding: 12px 16px;\n    border-radius: 10px;\n    background: var(--am-raised);\n    border: 1px solid var(--am-border);\n  }\n  .am-box-k {\n    font-size: 12px;\n    color: var(--am-ink-muted);\n    font-weight: 500;\n    margin-bottom: 8px;\n  }\n  .am-route-bar {\n    margin-top: 12px;\n    padding: 12px 16px;\n    border-radius: 10px;\n    border: 1px solid var(--am-border-strong);\n    background: var(--am-panel-2);\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    justify-content: space-between;\n    gap: 12px;\n    font-size: 13px;\n    font-variant-numeric: tabular-nums;\n  }\n\n  /* 后宫顶部页签与按妃寻宫栏 */\n  .am-harem-bar {\n    display: none;\n    flex-wrap: wrap;\n    align-items: center;\n    justify-content: space-between;\n    gap: 8px;\n    padding: 8px 16px;\n    background: var(--am-panel-2);\n    border-bottom: 1px solid var(--am-border);\n    font-size: 12px;\n  }\n  .am-harem-bar.is-show { display: flex; }\n  .atlas-shell.is-expanded .am-harem-bar.is-show {\n    position: absolute;\n    top: 64px;\n    left: 12px;\n    right: 12px;\n    z-index: 24;\n    border: 1px solid var(--am-border-strong);\n    border-radius: 10px;\n    background: var(--am-panel);\n    box-shadow: var(--am-shadow);\n  }\n  .am-harem-roster {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 6px;\n    flex: 1;\n    min-width: 240px;\n  }\n  .am-harem-roster-toggle {\n    display: inline-flex;\n    align-items: center;\n    gap: 6px;\n    padding: 2px 6px;\n    border: 0;\n    border-radius: 6px;\n    background: transparent;\n    color: var(--am-accent);\n    font-family: var(--font-ui);\n    font-size: 11.5px;\n    font-weight: 700;\n    cursor: pointer;\n  }\n  .am-harem-roster-toggle:hover { background: var(--am-raised); }\n  .am-harem-roster-hint { font-weight: 500; font-size: 11px; color: var(--am-ink-muted); }\n  .am-harem-roster-list {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: 6px;\n    width: 100%;\n    max-height: 188px;\n    overflow-y: auto;\n    padding-top: 2px;\n  }\n  .am-harem-pill {\n    display: inline-flex;\n    align-items: center;\n    gap: 6px;\n    padding: 4px 8px;\n    border-radius: 6px;\n    border: 1px solid var(--am-border);\n    background: var(--am-raised);\n    color: var(--am-ink-sec);\n    font-family: var(--font-ui);\n    font-size: 12px;\n    cursor: pointer;\n    transition: border-color 140ms var(--ease), background-color 140ms var(--ease);\n  }\n  .am-harem-pill:hover, .am-harem-pill.is-active {\n    border-color: var(--am-accent);\n    color: var(--am-ink);\n  }\n  .am-rank-dot { width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0; }\n  .am-page-tabs { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 6px; }\n\n  .am-more-wrap { position: relative; display: inline-block; }\n  .am-more-menu {\n    display: none;\n    position: absolute;\n    right: 0;\n    top: calc(100% + 4px);\n    z-index: 40;\n    min-width: 164px;\n    padding: 4px;\n    border-radius: 8px;\n    border: 1px solid var(--am-border-strong);\n    background: var(--am-raised);\n    box-shadow: var(--am-shadow);\n    flex-direction: column;\n    gap: 2px;\n  }\n  .am-more-menu.is-open { display: flex; }\n  .am-more-item {\n    display: flex;\n    align-items: center;\n    gap: 8px;\n    text-align: left;\n    font-family: var(--font-ui);\n    font-size: 12px;\n    padding: 8px 10px;\n    border-radius: 6px;\n    border: none;\n    background: transparent;\n    color: var(--am-ink-sec);\n    cursor: pointer;\n    transition: background-color 140ms var(--ease), color 140ms var(--ease);\n  }\n  .am-more-item:hover { background: var(--am-panel-2); color: var(--am-ink); }\n  .am-more-item.is-danger { color: #a6221c; }\n\n  .am-newpage-panel, .am-draw-panel {\n    display: none;\n    padding: 12px 16px;\n    background: var(--am-panel-2);\n    border-bottom: 1px solid var(--am-border);\n    font-size: 13px;\n  }\n  .am-newpage-panel.is-show, .am-draw-panel.is-show { display: block; }\n\n  /* 3D 立体翻牌（纯朱砂平色＋细金线，去渐变与循环扫光） */\n  .am-flip-scene { margin-top: 12px; perspective: 920px; display: flex; justify-content: center; }\n  .am-flip-card {\n    position: relative;\n    width: min(460px, 100%);\n    min-height: 96px;\n    transform-style: preserve-3d;\n    transition: transform 480ms var(--ease);\n  }\n  @media (max-width: 640px) { .am-flip-card { min-height: 128px; } }\n  .am-flip-card.is-flipped { transform: rotateY(180deg); }\n  .am-flip-face {\n    position: absolute;\n    inset: 0;\n    backface-visibility: hidden;\n    -webkit-backface-visibility: hidden;\n    border-radius: 10px;\n    padding: 12px 16px;\n    display: flex;\n    align-items: center;\n    justify-content: space-between;\n    gap: 12px;\n  }\n  .am-flip-front {\n    background: #8c1d18;\n    border: 1px solid rgba(245, 192, 78, 0.55);\n    color: #fff8eb;\n    box-shadow: var(--am-shadow-sm);\n  }\n  .am-flip-back {\n    transform: rotateY(180deg);\n    background: var(--am-raised);\n    border: 1px solid var(--am-border-strong);\n    color: var(--am-ink);\n    box-shadow: var(--am-shadow-sm);\n    flex-wrap: wrap;\n  }\n  .am-green-cap {\n    display: inline-block;\n    padding: 2px 8px;\n    border-radius: 4px;\n    background: #1f5c3a;\n    color: #f3faf5;\n    font-size: 11px;\n    font-weight: 500;\n    letter-spacing: 1px;\n  }\n\n  /* 翻页过渡与底部页码圆点 */\n  @keyframes amSlideRight { 0% { opacity: 0.35; transform: translateX(28px); } 100% { opacity: 1; transform: translateX(0); } }\n  @keyframes amSlideLeft { 0% { opacity: 0.35; transform: translateX(-28px); } 100% { opacity: 1; transform: translateX(0); } }\n  .am-stage.is-slide-next { animation: amSlideRight 240ms var(--ease); }\n  .am-stage.is-slide-prev { animation: amSlideLeft 240ms var(--ease); }\n\n  .am-page-arrow {\n    display: none;\n    position: absolute;\n    top: 50%;\n    transform: translateY(-50%);\n    z-index: 22;\n    width: 32px;\n    height: 48px;\n    border-radius: 8px;\n    border: 1px solid var(--am-border-strong);\n    background: var(--am-raised);\n    color: var(--am-ink-sec);\n    cursor: pointer;\n    box-shadow: var(--am-shadow-sm);\n    align-items: center;\n    justify-content: center;\n    transition: background-color 140ms var(--ease), color 140ms var(--ease);\n  }\n  .am-page-arrow:hover { background: var(--am-panel-2); color: var(--am-ink); }\n  .am-page-arrow.is-show { display: flex; }\n  .am-page-arrow.is-prev { left: 12px; }\n  .am-page-arrow.is-next { right: 12px; }\n\n  .am-page-dots {\n    display: none;\n    position: absolute;\n    left: 50%;\n    bottom: 12px;\n    transform: translateX(-50%);\n    z-index: 22;\n    padding: 4px 12px;\n    border-radius: 8px;\n    border: 1px solid var(--am-border-strong);\n    background: var(--am-raised);\n    box-shadow: var(--am-shadow-sm);\n    align-items: center;\n    gap: 8px;\n    font-size: 12px;\n    color: var(--am-ink-muted);\n    font-variant-numeric: tabular-nums;\n  }\n  .am-page-dots.is-show { display: inline-flex; }\n  .am-pdot {\n    width: 8px;\n    height: 8px;\n    border-radius: 4px;\n    border: none;\n    padding: 0;\n    background: var(--am-border-strong);\n    cursor: pointer;\n    transition: background-color 160ms var(--ease), transform 160ms var(--ease);\n  }\n  .am-pdot.is-on { background: var(--am-accent); transform: scale(1.2); }\n  #shn-ancient-atlas-mount[data-tone=\"dark\"] .am-pdot.is-on { background: var(--am-gold); }\n\n  /* 4 段现代分段页签 */\n  .am-seg-bar {\n    display: flex;\n    flex-wrap: wrap;\n    gap: 4px;\n    padding: 4px;\n    margin: 0 0 12px;\n    border-radius: 8px;\n    background: var(--am-panel-2);\n    border: 1px solid var(--am-border);\n  }\n  .am-seg-btn {\n    flex: 1;\n    min-width: 96px;\n    display: inline-flex;\n    align-items: center;\n    justify-content: center;\n    gap: 6px;\n    min-height: 32px;\n    font-family: var(--font-ui);\n    font-size: 12px;\n    font-weight: 500;\n    padding: 4px 12px;\n    border-radius: 6px;\n    border: 1px solid transparent;\n    background: transparent;\n    color: var(--am-ink-muted);\n    cursor: pointer;\n    transition: background-color 140ms var(--ease), color 140ms var(--ease), border-color 140ms var(--ease);\n  }\n  .am-seg-btn:hover { color: var(--am-ink); }\n  .am-seg-btn.is-on {\n    background: var(--am-raised);\n    color: var(--am-ink);\n    border-color: var(--am-border);\n    box-shadow: var(--am-shadow-sm);\n  }\n\n  .am-form-row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 8px; }\n  .am-input {\n    min-height: 32px;\n    font-family: var(--font-ui);\n    font-size: 12px;\n    color: var(--am-ink);\n    background: var(--am-panel);\n    border: 1px solid var(--am-border-strong);\n    border-radius: 6px;\n    padding: 4px 10px;\n    min-width: 120px;\n  }\n  .am-res-row, .am-tunnel-row {\n    display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    justify-content: space-between;\n    gap: 8px;\n    padding: 8px 12px;\n    margin-top: 8px;\n    border-radius: 6px;\n    background: var(--am-panel);\n    border: 1px solid var(--am-border);\n    font-size: 12px;\n  }\n  .am-rank-badge {\n    display: inline-block;\n    padding: 2px 6px;\n    border-radius: 4px;\n    color: #fffaf0;\n    font-size: 11px;\n    font-weight: 500;\n  }\n  .am-note-hero {\n    padding: 10px 12px;\n    border-radius: 6px;\n    background: var(--am-panel);\n    border: 1px solid var(--am-border);\n    border-left: 3px solid var(--am-accent);\n    font-size: 13px;\n    line-height: 1.6;\n    color: var(--am-ink);\n  }\n  .am-scene-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(104px, 1fr)); gap: 8px; margin-top: 8px; }\n  .am-scene-card {\n    padding: 8px;\n    border-radius: 6px;\n    border: 1px solid var(--am-border);\n    background: var(--am-panel);\n    color: var(--am-ink-sec);\n    font-family: var(--font-ui);\n    font-size: 12px;\n    font-weight: 500;\n    text-align: center;\n    cursor: pointer;\n    transition: border-color 140ms var(--ease), background-color 140ms var(--ease), color 140ms var(--ease);\n  }\n  .am-scene-card:hover { border-color: var(--am-border-strong); color: var(--am-ink); }\n  .am-scene-card.is-on {\n    border-color: var(--am-accent);\n    color: var(--am-accent);\n    background: color-mix(in srgb, var(--am-accent) 7%, var(--am-raised));\n  }\n  .am-pill-sel {\n    display: inline-flex;\n    align-items: center;\n    gap: 6px;\n    padding: 4px 10px;\n    border-radius: 6px;\n    border: 1px solid var(--am-border);\n    background: var(--am-panel);\n    color: var(--am-ink-sec);\n    font-family: var(--font-ui);\n    font-size: 12px;\n    cursor: pointer;\n    user-select: none;\n    transition: border-color 140ms var(--ease), background-color 140ms var(--ease), color 140ms var(--ease);\n  }\n  .am-pill-sel.is-on {\n    border-color: var(--am-accent);\n    color: var(--am-accent);\n    background: color-mix(in srgb, var(--am-accent) 8%, var(--am-raised));\n  }\n  .am-tag-picker { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 6px; }\n  .am-tag-opt {\n    font-size: 12px;\n    padding: 3px 8px;\n    border-radius: 4px;\n    border: 1px solid var(--am-border);\n    background: var(--am-panel);\n    color: var(--am-ink-sec);\n    cursor: pointer;\n    user-select: none;\n  }\n  .am-tag-opt.is-picked {\n    border-color: var(--am-accent);\n    color: var(--am-accent);\n    background: color-mix(in srgb, var(--am-accent) 8%, var(--am-raised));\n  }\n  .am-textarea {\n    width: 100%;\n    min-height: 64px;\n    font-family: var(--font-ui);\n    font-size: 13px;\n    color: var(--am-ink);\n    background: var(--am-panel);\n    border: 1px solid var(--am-border-strong);\n    border-radius: 6px;\n    padding: 8px 10px;\n    resize: vertical;\n  }\n  .am-timeline {\n    list-style: none;\n    margin: 8px 0 0;\n    padding: 0 0 0 16px;\n    border-left: 1px solid var(--am-border-strong);\n    max-height: 140px;\n    overflow-y: auto;\n    font-size: 12px;\n    line-height: 1.6;\n  }\n  .am-timeline li { position: relative; padding: 2px 0 6px 8px; color: var(--am-ink-sec); }\n  .am-timeline li::before {\n    content: \"\";\n    position: absolute;\n    left: -20px;\n    top: 8px;\n    width: 7px;\n    height: 7px;\n    border-radius: 50%;\n    background: var(--am-accent);\n  }\n  .am-inject-sheet {\n    position: fixed;\n    left: 50%;\n    bottom: 16px;\n    transform: translate(-50%, 12px);\n    z-index: 100008;\n    width: min(700px, calc(100vw - 24px));\n    max-height: 56vh;\n    overflow-y: auto;\n    padding: 16px;\n    border-radius: 12px;\n    border: 1px solid var(--am-border-strong);\n    background: var(--am-raised);\n    box-shadow: var(--am-shadow);\n    display: none;\n    opacity: 0;\n    transition: opacity 180ms var(--ease), transform 180ms var(--ease);\n  }\n  .am-inject-sheet.is-show { display: block; opacity: 1; transform: translate(-50%, 0); }\n  .am-inject-pre {\n    margin: 6px 0 0;\n    padding: 8px 12px;\n    border-radius: 6px;\n    background: var(--am-panel);\n    border: 1px solid var(--am-border);\n    white-space: pre-wrap;\n    font-family: ui-monospace, Consolas, monospace;\n    font-size: 11.5px;\n    line-height: 1.55;\n    color: var(--am-ink);\n  }\n  .am-float-toast {\n    position: fixed;\n    left: 50%;\n    bottom: 16px;\n    transform: translate(-50%, 12px);\n    z-index: 100005;\n    max-width: min(640px, calc(100vw - 24px));\n    padding: 10px 14px;\n    border-radius: 8px;\n    border: 1px solid var(--am-border-strong);\n    background: var(--am-raised);\n    color: var(--am-ink);\n    font-size: 12.5px;\n    line-height: 1.5;\n    box-shadow: var(--am-shadow);\n    display: none;\n    align-items: center;\n    gap: 12px;\n    opacity: 0;\n    transition: opacity 160ms var(--ease), transform 160ms var(--ease);\n  }\n  .am-float-toast.is-show { display: flex; opacity: 1; transform: translate(-50%, 0); }\n\n  .am-layer-chips { display: contents; }\n  .am-mobile-layers-btn { display: none; }\n  @media (max-width: 640px) {\n    body { padding: 8px; }\n    .atlas-header { padding: 8px 12px; gap: 8px; }\n    .atlas-title { font-size: 14px; gap: 8px; }\n    .atlas-bar, .am-harem-bar { padding: 8px 10px; gap: 6px; }\n    .bar-grp { gap: 6px; }\n    .am-main-menu-row { width: 100%; gap: 4px; }\n    .am-main-menu-row .am-btn, .am-main-menu-row .am-chip { padding: 2px 7px; gap: 4px; font-size: 11.5px; }\n    .am-lbl-full { display: none; }\n    .am-lbl-short { display: inline; }\n    .am-btn, .am-chip, .am-select { min-height: 28px; font-size: 12px; padding: 2px 8px; }\n    .am-mobile-layers-btn { display: inline-flex; }\n    .am-layer-chips { display: none; }\n    .am-layer-chips.is-open {\n      display: flex;\n      flex-wrap: wrap;\n      gap: 6px;\n      width: 100%;\n      padding-top: 8px;\n      border-top: 1px solid var(--am-border);\n    }\n    .am-viewport { aspect-ratio: 4 / 4.25; min-height: 360px; max-height: 76vh; }\n    .am-zoom-box { min-height: 28px; gap: 2px; padding: 0 4px; }\n    .am-zoom-slider { width: 44px; }\n    .am-zoom-val { min-width: 32px; font-size: 11px; }\n    .am-zoom-hint { left: 8px; bottom: 8px; padding: 4px 8px; gap: 0; font-size: 11px; }\n    .am-zoom-hint .am-lg-item { display: none; }\n    .atlas-shell.is-expanded .atlas-bar { top: 8px; left: 8px; right: 8px; }\n    .atlas-shell.is-expanded .am-harem-bar.is-show { top: 92px; left: 8px; right: 8px; }\n    .am-drawer-modal { align-items: flex-end; padding: 8px; }\n    .am-drawer { width: 100%; max-height: 86%; padding: 12px; border-radius: 12px; }\n    .am-fs-reopen { right: 8px; bottom: 8px; }\n  }\n\n  #shn-ancient-atlas-mount[hidden] { display: none !important; }\n  #shn-ancient-atlas-mount .atlas-shell.is-expanded { max-width: none; border-radius: 0; margin: 0; }\n  #shenhao-status-root[data-wv-stage] #hud-main #shn-ancient-atlas-mount :is(.am-btn, .am-chip, .am-select, .am-input, .am-textarea) { background: var(--am-raised) !important; color: var(--am-ink-sec) !important; border: 1px solid var(--am-border) !important; }\n  #shenhao-status-root[data-wv-stage] #hud-main #shn-ancient-atlas-mount .am-chip.is-on { background: var(--am-panel-2) !important; color: var(--am-ink) !important; border-color: var(--am-border-strong) !important; }\n  #shenhao-status-root[data-wv-stage] #hud-main #shn-ancient-atlas-mount #viewSwitchBar .am-chip.is-on, #shenhao-status-root[data-wv-stage] #hud-main #shn-ancient-atlas-mount .am-page-tabs .am-chip.is-on { color: var(--am-accent) !important; border-color: color-mix(in srgb, var(--am-accent) 45%, var(--am-border)) !important; background: color-mix(in srgb, var(--am-accent) 8%, var(--am-raised)) !important; }\n  #shenhao-status-root[data-wv-stage=\"ancient\"][data-wv-tone=\"dark\"] #hud-main #shn-ancient-atlas-mount #viewSwitchBar .am-chip.is-on, #shenhao-status-root[data-wv-stage=\"ancient\"][data-wv-tone=\"dark\"] #hud-main #shn-ancient-atlas-mount .am-page-tabs .am-chip.is-on { color: var(--am-gold) !important; border-color: color-mix(in srgb, var(--am-gold) 45%, var(--am-border)) !important; background: color-mix(in srgb, var(--am-gold) 10%, var(--am-raised)) !important; }\n  #shenhao-status-root[data-wv-stage] #hud-main #shn-ancient-atlas-mount .am-btn.is-primary { background: var(--am-accent) !important; color: #fffaf2 !important; border-color: var(--am-accent) !important; }\n  #shenhao-status-root[data-wv-stage=\"ancient\"][data-wv-tone=\"dark\"] #hud-main #shn-ancient-atlas-mount .am-btn.is-primary { background: #efe5d1 !important; color: #1c150e !important; border-color: #efe5d1 !important; }\n  #shenhao-status-root[data-wv-stage] #hud-main #shn-ancient-atlas-mount .am-btn.am-crown-btn { color: var(--am-gold) !important; border-color: color-mix(in srgb, var(--am-gold) 52%, var(--am-border)) !important; }\n  #shenhao-status-root[data-wv-stage] #hud-main #shn-ancient-atlas-mount .am-btn.is-confirm { background: #b91c1c !important; border-color: #b91c1c !important; color: #fffaf2 !important; }\n  #shenhao-status-root[data-wv-stage] #hud-main #shn-ancient-atlas-mount .am-zoom-box .am-btn { background: transparent !important; border: 0 !important; }\n  #shenhao-status-root[data-wv-stage] #hud-main #shn-ancient-atlas-mount .am-seg-btn { background: transparent !important; border: 1px solid transparent !important; color: var(--am-ink-sec) !important; }\n  #shenhao-status-root[data-wv-stage] #hud-main #shn-ancient-atlas-mount .am-seg-btn.is-on { background: var(--am-raised) !important; border-color: var(--am-border) !important; color: var(--am-ink) !important; }\n\n  #shn-ancient-atlas-mount .am-viewport { contain: layout style paint; touch-action: none; }\n  #shn-ancient-atlas-mount .am-stage { transform-origin: 0 0; }\n#shn-ancient-atlas-mount .am-stage.is-interacting { will-change: transform; }\n  #shn-ancient-atlas-mount .am-canvas, #shn-ancient-atlas-mount .am-svg { transform-origin: 0 0; }\n  #shn-ancient-atlas-mount .am-tooltip { left: 0; top: 0; will-change: transform; }\n\n  /* ===== V1.7.34 盛唐古卷 3.3（零无限动画，兼容全部门禁） ===== */\n  #shn-ancient-atlas-mount .am-v3-faction {\n    display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px 12px;\n    padding: 6px 14px; background: linear-gradient(90deg, rgba(143,29,20,0.14) 0%, rgba(154,110,28,0.10) 100%);\n    border-bottom: 1px solid var(--am-border); font-family: var(--font-serif); font-size: 12.5px; color: var(--am-ink);\n  }\n  #shn-ancient-atlas-mount .am-v3-faction[hidden] { display: none; }\n  #shn-ancient-atlas-mount .am-v3-search {\n    display: flex; flex-wrap: wrap; align-items: center; gap: 6px;\n    padding: 7px 14px; background: var(--am-bg-soft); border-bottom: 1px solid var(--am-border);\n  }\n  #shn-ancient-atlas-mount .am-v3-search[hidden] { display: none; }\n  #shn-ancient-atlas-mount .am-v3-input {\n    flex: 1 1 200px; max-width: 360px; height: 30px; padding: 0 10px; border-radius: 3px;\n    border: 1px solid var(--am-border); background: var(--am-card); color: var(--am-ink);\n    font-size: 12.5px; outline: none; font-family: var(--font-serif);\n  }\n  #shn-ancient-atlas-mount .am-v3-input:focus { border-color: var(--am-accent); }\n  #shn-ancient-atlas-mount .am-v3-jumps { display: inline-flex; flex-wrap: wrap; gap: 4px; align-items: center; }\n  #shn-ancient-atlas-mount .am-v3-results { display: flex; flex-wrap: wrap; gap: 5px; flex-basis: 100%; }\n  #shn-ancient-atlas-mount .am-v3-results:empty { display: none; }\n  #shn-ancient-atlas-mount .am-v3-stage {\n    position: relative; width: 100%; height: 100%; padding: 10px; box-sizing: border-box;\n    background: var(--am-bg-soft); display: flex; flex-direction: column;\n  }\n  #shn-ancient-atlas-mount .am-v3-stage[hidden] { display: none; }\n  #shn-ancient-atlas-mount .am-v3-frame {\n    position: relative; flex: 1 1 auto; min-height: 0; overflow: hidden; background: #9db0a6;\n    border: 2px solid #6b4e29; box-shadow: inset 0 0 0 2px #d7be8a, 0 4px 16px rgba(34,20,6,0.22);\n  }\n  #shn-ancient-atlas-mount[data-tone=\"dark\"] .am-v3-frame { background: #142022; border-color: #7c6238; box-shadow: inset 0 0 0 2px #362918; }\n  #shn-ancient-atlas-mount .am-v3-chart { display: block; width: 100%; height: 100%; touch-action: none; user-select: none; cursor: grab; will-change: transform; transform-origin: 0 0; backface-visibility: hidden; shape-rendering: optimizeSpeed; }\n  #shn-ancient-atlas-mount .am-v3-chart:active { cursor: grabbing; }\n  #shn-ancient-atlas-mount .am-v3-chart [data-place] { cursor: pointer; }\n  #shn-ancient-atlas-mount .v3-antique-layer { opacity: 1; }\n  #shn-ancient-atlas-mount[data-tone=\"dark\"] .v3-antique-layer { opacity: 0.62; }\n  #shn-ancient-atlas-mount .v3-parchment-overlay {\n    position: absolute; inset: 0; pointer-events: none; z-index: 3;\n    background: radial-gradient(ellipse at center, rgba(244,230,196,0.03) 48%, rgba(86,58,24,0.34) 100%);\n    box-shadow: inset 0 0 36px rgba(68,42,16,0.35);\n  }\n  #shn-ancient-atlas-mount[data-tone=\"dark\"] .v3-parchment-overlay {\n    background: radial-gradient(ellipse at center, rgba(212,174,96,0.02) 45%, rgba(6,4,2,0.58) 100%);\n    box-shadow: inset 0 0 44px rgba(0,0,0,0.65);\n  }\n  #shn-ancient-atlas-mount .v3-compass {\n    position: absolute; pointer-events: none; z-index: 4; font-family: var(--font-serif);\n    font-weight: 800; font-size: 12px; color: #3a2410; padding: 1px 5px;\n    background: rgba(242,229,198,0.86); border: 1px solid #967746; border-radius: 2px;\n  }\n  #shn-ancient-atlas-mount[data-tone=\"dark\"] .v3-compass { color: #ebd5a4; background: rgba(26,20,14,0.85); border-color: #7d6236; }\n  #shn-ancient-atlas-mount .v3-compass.c-n { top: 6px; left: 50%; transform: translateX(-50%); }\n  #shn-ancient-atlas-mount .v3-compass.c-s { bottom: 6px; left: 50%; transform: translateX(-50%); }\n  #shn-ancient-atlas-mount .v3-compass.c-w { left: 6px; top: 50%; transform: translateY(-50%); }\n  #shn-ancient-atlas-mount .v3-compass.c-e { right: 6px; top: 50%; transform: translateY(-50%); }\n  #shn-ancient-atlas-mount .v3-stamp {\n    position: absolute; pointer-events: none; z-index: 4; writing-mode: vertical-rl;\n    font-family: var(--font-serif); font-weight: 900; font-size: 12px; letter-spacing: 2px;\n    padding: 4px 3px; border-radius: 2px; line-height: 1.05; opacity: 0.86;\n  }\n  #shn-ancient-atlas-mount .v3-stamp.is-tr { top: 8px; right: 10px; background: #961e16; color: #f8ecd0; border: 1.5px solid #e6c684; }\n  #shn-ancient-atlas-mount .v3-stamp.is-bl { bottom: 34px; left: 10px; color: #961e16; background: rgba(247,237,210,0.78); border: 1.5px solid #961e16; }\n  #shn-ancient-atlas-mount .v3-labels { pointer-events: none; text-anchor: middle; paint-order: stroke; stroke: #f5ead0; stroke-linejoin: round; fill: #2c1e12; font-family: var(--font-serif); font-weight: 700; }\n  #shn-ancient-atlas-mount[data-tone=\"dark\"] .v3-labels { stroke: #1a140d; fill: #f2e2be; }\n  #shn-ancient-atlas-mount .v3-labels [data-rank=\"0\"], #shn-ancient-atlas-mount .v3-labels [data-rank=\"1\"] { fill: #8f1d14; font-weight: 900; stroke: #fff4d6; }\n  #shn-ancient-atlas-mount[data-tone=\"dark\"] .v3-labels [data-rank=\"0\"], #shn-ancient-atlas-mount[data-tone=\"dark\"] .v3-labels [data-rank=\"1\"] { fill: #ff9c7a; stroke: #1b110c; }\n  #shn-ancient-atlas-mount .v3-labels [data-rank=\"5\"] { fill: #355052; font-style: italic; }\n  #shn-ancient-atlas-mount .v3-labels .v3-sub-lbl { font-family: var(--font-sans); font-weight: 600; fill: #5c4427; opacity: 0.92; }\n  #shn-ancient-atlas-mount[data-tone=\"dark\"] .v3-labels .v3-sub-lbl { fill: #d5c195; }\n  #shn-ancient-atlas-mount .v3-countries { opacity: .88; stroke: #5a462c; stroke-opacity: .56; stroke-linejoin: round; }\n  #shn-ancient-atlas-mount .v3-hillshade { opacity: .28; pointer-events: none; }\n  #shn-ancient-atlas-mount .v3-lakes { fill: #7a9ea3; pointer-events: none; }\n  #shn-ancient-atlas-mount .v3-divisions, #shn-ancient-atlas-mount .v3-rivers, #shn-ancient-atlas-mount .v3-roads path,\n  #shn-ancient-atlas-mount .v3-silk-land, #shn-ancient-atlas-mount .v3-silk-sea, #shn-ancient-atlas-mount .v3-canal-line,\n  #shn-ancient-atlas-mount .v3-route-hi, #shn-ancient-atlas-mount .v3-current-pin, #shn-ancient-atlas-mount .v3-grid {\n    vector-effect: non-scaling-stroke; fill: none; pointer-events: none; stroke-linecap: round; stroke-linejoin: round;\n  }\n  #shn-ancient-atlas-mount .v3-grid { stroke: rgba(94,68,34,0.16); stroke-width: .5; }\n  #shn-ancient-atlas-mount .v3-divisions { stroke: #6a4d2b; stroke-width: .55; stroke-dasharray: 4 2.5; opacity: .55; }\n  #shn-ancient-atlas-mount .v3-rivers { stroke: #4b7d89; stroke-width: .9; opacity: .82; }\n  #shn-ancient-atlas-mount .v3-roads path { stroke: #7b532f; stroke-width: 1.2; }\n  #shn-ancient-atlas-mount .v3-silk-land { stroke: #b87314; stroke-width: 2.2; stroke-dasharray: 7 4; opacity: .90; }\n  #shn-ancient-atlas-mount .v3-silk-sea { stroke: #1d6478; stroke-width: 2.0; stroke-dasharray: 4 5; opacity: .88; }\n  #shn-ancient-atlas-mount .v3-canal-line { stroke: #257a8a; stroke-width: 2.4; opacity: .88; }\n  #shn-ancient-atlas-mount .v3-route-hi { stroke: #9e1b14; stroke-width: 3.4; stroke-dasharray: 9 5; }\n  #shn-ancient-atlas-mount .v3-current-pin { stroke: #9e1b14; stroke-width: 2.8; fill: #ffe59e; fill-opacity: .26; }\n  #shn-ancient-atlas-mount .v3-badge {\n    position: absolute; left: 8px; bottom: 6px; z-index: 4; padding: 2px 8px; border-radius: 2px;\n    background: rgba(38,26,15,0.82); color: #f5e2b6; border: 1px solid #9e7e49;\n    font-size: 11px; font-family: var(--font-serif); pointer-events: none;\n  }\n  #shn-ancient-atlas-mount .v3-legend {\n    position: absolute; right: 8px; bottom: 6px; z-index: 4; display: flex; flex-wrap: wrap; align-items: center; gap: 6px;\n    padding: 2px 8px; border-radius: 2px; background: rgba(38,26,15,0.82); color: #f5e2b6;\n    border: 1px solid #9e7e49; font-size: 10.5px; font-family: var(--font-serif); pointer-events: none;\n  }\n  #shn-ancient-atlas-mount .v3-legend span { display: inline-flex; align-items: center; gap: 3px; }\n  #shn-ancient-atlas-mount .v3-legend i { display: inline-block; width: 12px; height: 0; border-top: 2px solid #fff; }\n  #shn-ancient-atlas-mount .am-v3-record {\n    display: flex; flex-direction: column; gap: 6px; padding: 9px 14px;\n    background: var(--am-bg-soft); border-top: 1px solid var(--am-border);\n    border-left: 4px solid var(--am-accent); font-size: 12.5px; color: var(--am-ink);\n  }\n  #shn-ancient-atlas-mount .am-v3-record[hidden] { display: none; }\n  #shn-ancient-atlas-mount .am-v3-frontier {\n    padding: 7px 14px 10px; background: var(--am-bg); border-top: 1px solid var(--am-border-soft);\n    font-size: 12px; font-family: var(--font-serif);\n  }\n  #shn-ancient-atlas-mount .am-v3-frontier[hidden] { display: none; }\n  #shn-ancient-atlas-mount .am-v3-frontier summary { cursor: pointer; font-weight: 700; color: var(--am-ink-sec); }\n  #shn-ancient-atlas-mount .am-v3-fgrid {\n    display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 200px), 1fr));\n    gap: 6px; margin-top: 7px;\n  }\n  #shn-ancient-atlas-mount .am-v3-fcard {\n    padding: 6px 9px; border-radius: 3px; border: 1px solid var(--am-border);\n    background: var(--am-card); color: var(--am-ink); text-align: left; cursor: pointer; font-family: var(--font-serif);\n  }\n  #shn-ancient-atlas-mount .am-v3-fcard:hover { border-color: var(--am-accent); }\n  #shn-ancient-atlas-mount .am-v3-fcard b { display: block; color: var(--am-accent); font-size: 12px; margin-bottom: 2px; }\n  #shn-ancient-atlas-mount .am-v3-fcard span { display: block; color: var(--am-ink-sec); font-size: 11px; line-height: 1.4; }\n  @media (max-width: 600px) {\n    #shn-ancient-atlas-mount .am-v3-stage { padding: 5px; }\n    #shn-ancient-atlas-mount .v3-legend { display: none; }\n  }\n\n  /* ===== v1.8.8 · 城市市井小景与参考行情卡 ===== */\n  .am-city-life { display: grid; gap: 12px; margin-top: 12px; min-width: 0; }\n  .am-bazaar-card, .am-market-card {\n    position: relative; min-width: 0; padding: 14px 16px 14px 18px; border-radius: 10px;\n    background: var(--am-raised); border: 1px solid var(--am-border); box-shadow: var(--am-shadow-sm); overflow: hidden;\n  }\n  .am-bazaar-card::before, .am-market-card::before {\n    content: \"\"; position: absolute; left: 0; top: 12px; bottom: 12px; width: 3px; border-radius: 0 2px 2px 0;\n    background: var(--am-accent); opacity: 0.88;\n  }\n  .am-market-card::before { background: var(--am-gold); }\n  .am-city-block-k { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 4px 10px; margin-bottom: 8px; }\n  .am-city-block-title { margin: 0; font-family: var(--font-serif); font-size: 15px; line-height: 1.4; font-weight: 700; color: var(--am-ink); letter-spacing: 0.02em; }\n  .am-city-block-note { font-size: 10.5px; color: var(--am-ink-muted); letter-spacing: 0.03em; }\n  .am-bazaar-scene {\n    margin: 0; padding: 10px 12px; border-radius: 6px; border: 1px solid var(--am-border); border-left: 3px solid var(--am-gold);\n    background: var(--am-panel); background: linear-gradient(135deg, color-mix(in srgb, var(--am-panel) 88%, var(--am-gold) 12%), var(--am-panel));\n    color: var(--am-ink-sec); font-family: var(--font-serif); font-size: 13px; line-height: 1.78; overflow-wrap: anywhere;\n  }\n  .am-trade-row { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-top: 10px; }\n  .am-trade-label { font-size: 11px; color: var(--am-ink-muted); font-weight: 600; letter-spacing: 0.08em; }\n  .am-trade-pill {\n    display: inline-flex; align-items: center; padding: 3px 9px; border-radius: 999px; border: 1px solid var(--am-border);\n    border-color: color-mix(in srgb, var(--am-gold) 38%, var(--am-border)); background: var(--am-chip-bg);\n    background: color-mix(in srgb, var(--am-gold) 10%, var(--am-panel)); color: var(--am-ink-sec); font-size: 11.5px; line-height: 1.45; overflow-wrap: anywhere;\n  }\n  .am-try-list { display: grid; gap: 7px; margin-top: 10px; }\n  .am-try-btn {\n    display: flex; align-items: flex-start; gap: 9px; width: 100%; min-height: 42px; padding: 8px 10px; border-radius: 7px;\n    border: 1px solid var(--am-border); background: var(--am-panel); color: var(--am-ink); text-align: left;\n    font-family: var(--font-ui); font-size: 12.5px; line-height: 1.58; cursor: pointer;\n    transition: border-color 140ms var(--ease), background-color 140ms var(--ease), transform 140ms var(--ease);\n  }\n  .am-try-btn:hover { border-color: var(--am-border-strong); border-color: color-mix(in srgb, var(--am-accent) 42%, var(--am-border)); background: var(--am-raised); transform: translateY(-1px); }\n  .am-try-btn:focus-visible { outline: 2px solid var(--am-accent); outline-offset: 2px; }\n  .am-try-seal {\n    flex: 0 0 auto; display: inline-flex; align-items: center; padding: 2px 6px; border-radius: 4px;\n    background: var(--am-accent); color: #fffaf2; font-size: 11px; font-weight: 600; letter-spacing: 0.04em; white-space: nowrap;\n  }\n  .am-try-text { flex: 1; min-width: 0; overflow-wrap: anywhere; }\n  .am-market-meta { margin: 0 0 8px; font-size: 11.5px; color: var(--am-ink-muted); line-height: 1.6; overflow-wrap: anywhere; }\n  .am-market-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 7px; }\n  .am-market-item { display: flex; flex-direction: column; gap: 4px; min-width: 0; padding: 8px 10px; border: 1px solid var(--am-border); border-radius: 7px; background: var(--am-panel); }\n  .am-market-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }\n  .am-market-name { font-family: var(--font-serif); font-weight: 700; font-size: 13px; color: var(--am-ink); }\n  .am-market-badge {\n    display: inline-flex; align-items: center; justify-content: center; flex: 0 0 auto; padding: 1px 7px; border-radius: 999px;\n    border: 1px solid var(--am-border); font-size: 11px; font-weight: 600; line-height: 1.55; white-space: nowrap;\n  }\n  .am-market-badge[data-market-state=\"tight\"] { color: var(--am-silk); border-color: var(--am-border-strong); border-color: color-mix(in srgb, var(--am-silk) 48%, var(--am-border)); background: color-mix(in srgb, var(--am-silk) 10%, transparent); }\n  .am-market-badge[data-market-state=\"ample\"] { color: var(--am-canal); border-color: var(--am-border-strong); border-color: color-mix(in srgb, var(--am-canal) 48%, var(--am-border)); background: color-mix(in srgb, var(--am-canal) 10%, transparent); }\n  .am-market-badge[data-market-state=\"short\"] { color: var(--am-accent); border-color: var(--am-border-strong); border-color: color-mix(in srgb, var(--am-accent) 48%, var(--am-border)); background: color-mix(in srgb, var(--am-accent) 10%, transparent); }\n  .am-market-badge[data-market-state=\"stable\"] { color: var(--am-ink-muted); background: var(--am-chip-bg); }\n  .am-market-bias { font-size: 12px; font-weight: 600; color: var(--am-ink-sec); overflow-wrap: anywhere; }\n  .am-market-reason { font-size: 11.5px; color: var(--am-ink-muted); line-height: 1.58; overflow-wrap: anywhere; }\n  .am-market-foot { margin-top: 10px; padding-top: 8px; border-top: 1px dashed var(--am-border); font-size: 11px; color: var(--am-ink-muted); line-height: 1.65; }\n  .am-market-readonly { display: inline-flex; align-items: center; margin-right: 6px; color: var(--am-gold); font-weight: 600; letter-spacing: 0.04em; }\n\n  /* ===== v1.8.8 · 皇城宫卷「宫闱」生态分栏 ===== */\n  .am-court-shell { display: grid; gap: 12px; min-width: 0; }\n  .am-court-head {\n    display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 12px 16px; align-items: end; padding: 14px 16px;\n    border-radius: 10px; border: 1px solid var(--am-border); background: var(--am-raised);\n    background: linear-gradient(135deg, color-mix(in srgb, var(--am-raised) 88%, var(--am-gold) 12%), var(--am-raised)); box-shadow: var(--am-shadow-sm);\n  }\n  @media (max-width: 640px) { .am-court-head { grid-template-columns: 1fr; } }\n  .am-court-kicker { font-size: 11px; font-weight: 600; letter-spacing: 0.16em; color: var(--am-gold); margin-bottom: 4px; }\n  .am-court-title { margin: 0; font-family: var(--font-serif); font-size: 18px; line-height: 1.35; font-weight: 700; color: var(--am-ink); }\n  .am-court-desc { margin: 5px 0 0; font-size: 12px; line-height: 1.65; color: var(--am-ink-muted); }\n  .am-court-controls { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 8px 10px; }\n  .am-court-field { display: inline-flex; align-items: center; gap: 6px; font-size: 11.5px; color: var(--am-ink-muted); white-space: nowrap; }\n  .am-court-switch {\n    display: inline-flex; align-items: center; gap: 7px; min-height: 32px; padding: 3px 10px 3px 5px; border-radius: 999px;\n    border: 1px solid var(--am-border); background: var(--am-panel); color: var(--am-ink-sec); font-family: var(--font-ui);\n    font-size: 12px; font-weight: 600; cursor: pointer;\n  }\n  .am-court-switch-track { position: relative; flex: 0 0 auto; width: 30px; height: 17px; border-radius: 999px; background: var(--am-border-strong); transition: background-color 140ms var(--ease); }\n  .am-court-switch-thumb { position: absolute; top: 2px; left: 2px; width: 13px; height: 13px; border-radius: 50%; background: var(--am-raised); box-shadow: 0 1px 2px rgba(0, 0, 0, 0.22); transition: transform 140ms var(--ease); }\n  .am-court-switch[aria-checked=\"true\"] { color: var(--am-ink); border-color: var(--am-border-strong); border-color: color-mix(in srgb, var(--am-gold) 52%, var(--am-border)); background: color-mix(in srgb, var(--am-gold) 9%, var(--am-panel)); }\n  .am-court-switch[aria-checked=\"true\"] .am-court-switch-track { background: var(--am-gold); }\n  .am-court-switch[aria-checked=\"true\"] .am-court-switch-thumb { transform: translateX(13px); }\n  .am-court-switch:focus-visible, .am-court-infer-btn:focus-visible { outline: 2px solid var(--am-accent); outline-offset: 2px; }\n  .am-court-infer-btn { min-height: 34px; }\n  .am-court-infer-btn[disabled] { opacity: 0.55; cursor: not-allowed; }\n  .am-court-hint { flex-basis: 100%; text-align: right; font-size: 10.5px; color: var(--am-ink-muted); }\n  .am-court-off { padding: 18px 16px; border-radius: 10px; border: 1px dashed var(--am-border-strong); background: var(--am-panel); text-align: center; }\n  .am-court-off strong { display: block; margin-bottom: 5px; font-family: var(--font-serif); font-size: 15px; color: var(--am-ink); }\n  .am-court-off span { display: block; max-width: 560px; margin: 0 auto; font-size: 12px; color: var(--am-ink-muted); line-height: 1.72; }\n  .am-court-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 12px; align-items: start; }\n  .am-court-card { min-width: 0; padding: 13px 15px; border-radius: 10px; background: var(--am-raised); border: 1px solid var(--am-border); box-shadow: var(--am-shadow-sm); }\n  .am-court-card-head { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 4px 10px; margin-bottom: 8px; }\n  .am-court-card-title { margin: 0; font-family: var(--font-serif); font-size: 15px; font-weight: 700; color: var(--am-ink); }\n  .am-court-card-sub { font-size: 11px; color: var(--am-ink-muted); }\n  .am-court-subhead { display: flex; align-items: center; gap: 6px; margin: 10px 0 6px; color: var(--am-gold); font-size: 11.5px; font-weight: 600; letter-spacing: 0.06em; }\n  .am-court-subhead:first-child { margin-top: 0; }\n  .am-court-subhead::before { content: \"\"; width: 12px; height: 1px; background: var(--am-gold); opacity: 0.7; }\n  .am-court-list { display: grid; gap: 7px; max-height: 310px; overflow-y: auto; padding-right: 2px; }\n  .am-court-empty { padding: 9px 10px; border: 1px dashed var(--am-border); border-radius: 6px; background: var(--am-panel); color: var(--am-ink-muted); font-size: 11.5px; line-height: 1.65; }\n  .am-favor-row { padding: 8px 9px; border: 1px solid var(--am-border); border-radius: 7px; background: var(--am-panel); }\n  .am-favor-top { display: flex; flex-wrap: wrap; align-items: center; gap: 5px 7px; }\n  .am-favor-no { min-width: 21px; font-family: var(--font-serif); font-size: 11px; font-weight: 700; color: var(--am-gold); font-variant-numeric: tabular-nums; }\n  .am-favor-name { font-weight: 700; color: var(--am-ink); overflow-wrap: anywhere; }\n  .am-favor-place { font-size: 11px; color: var(--am-ink-muted); overflow-wrap: anywhere; }\n  .am-favor-score { margin-left: auto; color: var(--am-accent); font-variant-numeric: tabular-nums; white-space: nowrap; }\n  .am-favor-score b { font-size: 14px; }\n  .am-favor-score small { font-size: 10px; opacity: 0.75; }\n  .am-favor-bar { height: 4px; margin: 6px 0 5px; border-radius: 999px; background: var(--am-chip-bg); overflow: hidden; }\n  .am-favor-bar i { display: block; height: 100%; border-radius: inherit; background: var(--am-accent); background: linear-gradient(90deg, var(--am-gold), var(--am-accent)); }\n  .am-favor-reason { font-size: 11.5px; line-height: 1.6; color: var(--am-ink-sec); overflow-wrap: anywhere; }\n  .am-relation-row, .am-faction-row { padding: 7px 9px; border: 1px solid var(--am-border); border-radius: 7px; background: var(--am-panel); font-size: 11.5px; line-height: 1.65; }\n  .am-relation-pair { font-weight: 700; color: var(--am-ink); overflow-wrap: anywhere; }\n  .am-relation-line { color: var(--am-ink-sec); overflow-wrap: anywhere; }\n  .am-relation-key { color: var(--am-ink-muted); }\n  .am-event-row { padding: 9px 10px; border: 1px solid var(--am-border); border-left: 3px solid var(--am-canal); border-radius: 7px; background: var(--am-panel); }\n  .am-event-row.is-hidden { border-left-color: var(--am-ink-muted); background: var(--am-chip-bg); }\n  .am-event-top { display: flex; flex-wrap: wrap; align-items: center; gap: 5px 6px; margin-bottom: 4px; }\n  .am-event-title { font-weight: 700; color: var(--am-ink); overflow-wrap: anywhere; }\n  .am-event-detail { font-size: 11.5px; color: var(--am-ink-sec); line-height: 1.65; overflow-wrap: anywhere; }\n  .am-court-tag { display: inline-flex; align-items: center; padding: 1px 7px; border-radius: 999px; border: 1px solid var(--am-border); font-size: 10.5px; font-weight: 600; line-height: 1.55; white-space: nowrap; }\n  .am-court-tag.is-known { color: var(--am-canal); border-color: var(--am-border-strong); border-color: color-mix(in srgb, var(--am-canal) 45%, var(--am-border)); background: color-mix(in srgb, var(--am-canal) 9%, transparent); }\n  .am-court-tag.is-hidden { color: var(--am-ink-muted); background: var(--am-chip-bg); border-style: dashed; }\n  .am-archive-row { padding: 2px 0 7px 8px; color: var(--am-ink-sec); }\n  .am-archive-head { display: flex; flex-wrap: wrap; align-items: baseline; gap: 3px 7px; color: var(--am-ink); }\n  .am-archive-time { font-size: 10.5px; color: var(--am-ink-muted); }\n  .am-archive-text { margin-top: 2px; font-size: 11.5px; line-height: 1.62; overflow-wrap: anywhere; }\n  @media (max-width: 640px) {\n    .am-bazaar-card, .am-market-card, .am-court-card { padding: 12px 12px 12px 15px; }\n    .am-court-head { padding: 12px; }\n    .am-court-controls { justify-content: flex-start; }\n    .am-court-hint { text-align: left; }\n    .am-try-btn { min-height: 44px; }\n    .am-court-switch { min-height: 36px; }\n  }\n  @media (prefers-reduced-motion: reduce) {\n    .am-try-btn, .am-court-switch-track, .am-court-switch-thumb { transition: none; }\n  }\n";
  var ATLAS_HTML = "<div class=\"atlas-shell\" id=\"atlasShell\">\n  <div class=\"atlas-header\">\n    <div class=\"atlas-title\">\n      <span class=\"seal-tag\">大晟舆图</span>\n      <span>盛唐欧亚交互舆图与皇城宫卷</span>\n    </div>\n    <div class=\"bar-grp\">\n      <label style=\"display:inline-flex;align-items:center;gap:6px;color:var(--am-ink-sec);white-space:nowrap;flex-shrink:0\">吾身所在\n        <select id=\"simCurrentLoc\" class=\"am-select\"></select>\n      </label>\n    </div>\n  </div>\n\n  <div class=\"atlas-bar\">\n    <div class=\"bar-grp am-main-menu-row\" id=\"viewSwitchBar\">\n      <button type=\"button\" class=\"am-chip is-on\" data-view=\"world\"><svg class=\"am-ico\" viewBox=\"0 0 24 24\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18\"/></svg><span class=\"am-lbl-full\">天下欧亚总图</span><span class=\"am-lbl-short\">欧亚总图</span></button>\n      <button type=\"button\" class=\"am-btn\" id=\"btnFocusTang\"><svg class=\"am-ico\" viewBox=\"0 0 24 24\"><circle cx=\"12\" cy=\"12\" r=\"7\"/><path d=\"M12 2v3M12 19v3M2 12h3M19 12h3\"/></svg><span class=\"am-lbl-full\">聚焦大晟</span><span class=\"am-lbl-short\">聚焦大晟</span></button>\n      <button type=\"button\" class=\"am-btn am-crown-btn\" id=\"btnPalaceEntry\"><svg class=\"am-ico\" viewBox=\"0 0 24 24\"><path d=\"M3 18h18M4 15l2-8 6 4 6-4 2 8z\"/></svg><span class=\"am-lbl-full\">称帝</span><span class=\"am-lbl-short\">称帝</span></button>\n      <button type=\"button\" class=\"am-btn\" id=\"btnToggleTone\"><svg class=\"am-ico\" viewBox=\"0 0 24 24\"><circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4\"/></svg><span class=\"am-lbl-full\">宣纸 / 玄墨</span><span class=\"am-lbl-short\">玄墨</span></button>\n    </div>\n    <div class=\"bar-grp\" id=\"layerBar\">\n      <button type=\"button\" class=\"am-btn am-mobile-layers-btn\" id=\"btnMobileLayers\"><svg class=\"am-ico\" viewBox=\"0 0 24 24\"><path d=\"M12 3l9 4.5-9 4.5-9-4.5L12 3zM3 12l9 4.5 9-4.5M3 16.5L12 21l9-4.5\"/></svg>图层</button>\n      <span class=\"am-layer-chips\" id=\"amLayerChips\">\n        <button type=\"button\" class=\"am-chip is-on\" id=\"btnModernToggle\">今名对照</button>\n        <button type=\"button\" class=\"am-chip is-on\" data-layer=\"provinces\">省界轮廓</button>\n        <button type=\"button\" class=\"am-chip is-on\" data-layer=\"canal\">运河水脉</button>\n        <button type=\"button\" class=\"am-chip is-on\" data-layer=\"silk\">丝路海贸</button>\n        <button type=\"button\" class=\"am-chip is-on\" data-layer=\"frontier\">域外边镇</button>\n        <button type=\"button\" class=\"am-chip is-on\" data-layer=\"assets\">产业风云</button>\n      </span>\n      <button type=\"button\" class=\"am-btn\" id=\"btnLocateMe\"><svg class=\"am-ico\" viewBox=\"0 0 24 24\"><path d=\"M12 21s-6-5.4-6-10a6 6 0 1 1 12 0c0 4.6-6 10-6 10z\"/><circle cx=\"12\" cy=\"11\" r=\"2\"/></svg>吾身</button>\n      <span class=\"am-zoom-box\">\n        <button type=\"button\" class=\"am-btn\" id=\"btnZoomOut\" title=\"缩小\">−</button>\n        <input type=\"range\" id=\"zoomSlider\" class=\"am-zoom-slider\" min=\"0\" max=\"100\" step=\"0.5\" value=\"0\" title=\"缩放倍率\">\n        <button type=\"button\" class=\"am-btn\" id=\"btnZoomIn\" title=\"放大\">+</button>\n        <span id=\"zoomVal\" class=\"am-zoom-val\">1.0×</span>\n      </span>\n      <button type=\"button\" class=\"am-btn\" id=\"btnZoomReset\">复位</button>\n      <button type=\"button\" class=\"am-btn is-primary\" id=\"btnFullscreen\" title=\"全屏展开\"><svg class=\"am-ico\" viewBox=\"0 0 24 24\"><path d=\"M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7\"/></svg>全屏</button>\n    </div>\n  </div>\n\n  <div class=\"am-v3-faction\" id=\"amV3FactionBanner\" hidden></div>\n  <div class=\"am-v3-search\" id=\"amV3SearchRow\">\n    <input type=\"search\" id=\"amV3SearchInput\" class=\"am-v3-input\" placeholder=\"寻访天下 247 城、雄关、十五道或万邦（长安/洛阳/金陵/拂菻/巴黎）\" autocomplete=\"off\">\n    <div class=\"am-v3-jumps\" id=\"amV3Jumps\">\n      <button type=\"button\" class=\"am-btn\" data-v3jump=\"world\">全图</button>\n      <button type=\"button\" class=\"am-btn\" data-v3jump=\"dasheng\">十五道</button>\n      <button type=\"button\" class=\"am-btn\" data-v3jump=\"frontier\">六大都护</button>\n      <button type=\"button\" class=\"am-btn\" data-v3jump=\"west\">西域大食</button>\n      <button type=\"button\" class=\"am-btn\" data-v3jump=\"europe\">泰西拂菻</button>\n    </div>\n    <span id=\"amV3Status\" style=\"font-size:11.5px;color:var(--am-ink-sec);font-family:var(--font-serif)\"></span>\n    <div class=\"am-v3-results\" id=\"amV3Results\"></div>\n  </div>\n\n  <div class=\"am-harem-bar\" id=\"amHaremBar\"></div>\n  <div class=\"am-newpage-panel\" id=\"amNewPagePanel\"></div>\n  <div class=\"am-draw-panel\" id=\"amDrawPanel\"></div>\n  <input type=\"file\" id=\"palaceImportInput\" accept=\"application/json,.json\" style=\"display:none\">\n\n  <div class=\"am-viewport\" id=\"amViewport\">\n    <div class=\"am-v3-stage\" id=\"amWorldV3Wrap\">\n      <div class=\"am-v3-frame\" id=\"amWorldV3Frame\">\n        <svg class=\"am-v3-chart\" id=\"amWorldV3Chart\" viewBox=\"0 600 4096 2381\"></svg>\n        <div class=\"v3-parchment-overlay\"></div>\n        <span class=\"v3-compass c-n\">北</span>\n        <span class=\"v3-compass c-s\">南</span>\n        <span class=\"v3-compass c-w\">西</span>\n        <span class=\"v3-compass c-e\">東</span>\n        <span class=\"v3-stamp is-tr\">大晟舆图</span>\n        <span class=\"v3-stamp is-bl\">盛唐万里</span>\n        <div class=\"v3-badge\" id=\"amV3Badge\">倍率 1.0× · 绢本古卷总览</div>\n        <div class=\"v3-legend\">\n          <span><i style=\"border-top-color:#d99a2b;border-top-style:dashed\"></i>陆丝</span>\n          <span><i style=\"border-top-color:#4fb3cc;border-top-style:dotted\"></i>海丝</span>\n          <span><i style=\"border-top-color:#5ec4d4\"></i>运河</span>\n          <span><i style=\"border-top-color:#d6362a;border-top-style:dashed\"></i>算路</span>\n        </div>\n      </div>\n    </div>\n    <div class=\"am-stage\" id=\"amStage\">\n      <canvas id=\"amCanvas\" class=\"am-canvas\"></canvas>\n      <svg id=\"amSvg\" class=\"am-svg\" xmlns=\"http://www.w3.org/2000/svg\"></svg>\n    </div>\n    <button type=\"button\" class=\"am-page-arrow is-prev\" id=\"btnPalacePrev\" title=\"上一页宫卷\"><svg class=\"am-ico\" viewBox=\"0 0 24 24\"><path d=\"M15 6l-6 6 6 6\"/></svg></button>\n    <button type=\"button\" class=\"am-page-arrow is-next\" id=\"btnPalaceNext\" title=\"下一页宫卷\"><svg class=\"am-ico\" viewBox=\"0 0 24 24\"><path d=\"M9 6l6 6-6 6\"/></svg></button>\n    <div class=\"am-page-dots\" id=\"amPageDots\"></div>\n    <div class=\"am-tooltip\" id=\"amTooltip\"></div>\n    <div class=\"am-zoom-hint\" id=\"amLegend\">\n      <span class=\"am-lg-item\"><i style=\"background:var(--am-canal)\"></i>运河与江船</span>\n      <span class=\"am-lg-item\"><i style=\"background:var(--am-silk)\"></i>陆上丝路</span>\n      <span class=\"am-lg-item\"><i style=\"background:var(--am-sea-route)\"></i>海上丝路</span>\n      <span class=\"am-lg-item\"><i style=\"background:#9c241d\"></i>所选行程</span>\n      <span id=\"zoomBadge\">倍率 1.0× · 省名与都城概览</span>\n    </div>\n    <button type=\"button\" class=\"am-btn is-primary am-fs-reopen\" id=\"btnFsReopenDrawer\" title=\"查看当前所选城池或宫殿详情\">详情</button>\n  </div>\n\n\n  <div class=\"am-v3-record\" id=\"amV3RecordBar\" hidden></div>\n  <details class=\"am-v3-frontier\" id=\"amV3Frontier\">\n    <summary>▸ 盛唐六大都护府与边镇防务志（点击直飞边镇）</summary>\n    <div class=\"am-v3-fgrid\" id=\"amV3FrontierGrid\"></div>\n  </details>\n  <div class=\"am-drawer-modal\" id=\"amDrawerModal\" aria-hidden=\"true\">\n    <div class=\"am-drawer-backdrop\" id=\"amDrawerBackdrop\"></div>\n    <div class=\"am-drawer\" id=\"amDrawer\" role=\"dialog\" aria-modal=\"true\"></div>\n  </div>\n</div>\n<div class=\"am-float-toast\" id=\"amFloatToast\"><span id=\"amFloatToastText\" style=\"flex:1\"></span><button type=\"button\" class=\"am-btn\" id=\"btnCloseToast\" style=\"min-height:24px;padding:0 6px\"><svg class=\"am-ico\" viewBox=\"0 0 24 24\"><path d=\"M6 6l12 12M18 6L6 18\"/></svg></button></div>\n<div class=\"am-inject-sheet\" id=\"amInjectSheet\"></div>";

  function mountInto(mountEl, hostApi) {
    if (!mountEl) return null;
    var doc = mountEl.ownerDocument || document;
    var win = doc.defaultView || window;
    if (!doc.getElementById('shn-ancient-atlas-style')) {
      var st = doc.createElement('style');
      st.id = 'shn-ancient-atlas-style';
      st.textContent = ATLAS_CSS;
      (doc.head || doc.documentElement).appendChild(st);
    }
    mountEl.innerHTML = ATLAS_HTML;
  var ICONS = {
    globe: '<svg class="am-ico" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',
    crosshair: '<svg class="am-ico" viewBox="0 0 24 24"><circle cx="12" cy="12" r="7"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>',
    palace: '<svg class="am-ico" viewBox="0 0 24 24"><path d="M3 10l9-6 9 6M5 10v9h14v-9M9 19v-5h6v5"/></svg>',
    pin: '<svg class="am-ico" viewBox="0 0 24 24"><path d="M12 21s-6-5.4-6-10a6 6 0 1 1 12 0c0 4.6-6 10-6 10z"/><circle cx="12" cy="11" r="2"/></svg>',
    expand: '<svg class="am-ico" viewBox="0 0 24 24"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>',
    compress: '<svg class="am-ico" viewBox="0 0 24 24"><path d="M4 14h6v6M20 10h-6V4M14 10l7-7M10 14l-7 7"/></svg>',
    layers: '<svg class="am-ico" viewBox="0 0 24 24"><path d="M12 3l9 4.5-9 4.5-9-4.5L12 3zM3 12l9 4.5 9-4.5M3 16.5L12 21l9-4.5"/></svg>',
    plus: '<svg class="am-ico" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
    dice: '<svg class="am-ico" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1.2" fill="currentColor"/><circle cx="15" cy="15" r="1.2" fill="currentColor"/><circle cx="15" cy="9" r="1.2" fill="currentColor"/><circle cx="9" cy="15" r="1.2" fill="currentColor"/></svg>',
    swap: '<svg class="am-ico" viewBox="0 0 24 24"><path d="M7 7h11l-3-3M17 17H6l3 3"/></svg>',
    more: '<svg class="am-ico" viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="19" cy="12" r="1.5" fill="currentColor"/></svg>',
    key: '<svg class="am-ico" viewBox="0 0 24 24"><circle cx="8" cy="14" r="4"/><path d="M11 11l8-8M16 6l2 2M18 4l2 2"/></svg>',
    eye: '<svg class="am-ico" viewBox="0 0 24 24"><path d="M2 12s3.8-6 10-6 10 6 10 6-3.8 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="2.5"/></svg>',
    compass: '<svg class="am-ico" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><polygon points="16 8 14 14 8 16 10 10 16 8"/></svg>',
    edit: '<svg class="am-ico" viewBox="0 0 24 24"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>',
    scroll: '<svg class="am-ico" viewBox="0 0 24 24"><path d="M6 4h11a3 3 0 0 1 0 6H7v10h10a3 3 0 0 0 0-6"/><path d="M6 4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2"/></svg>',
    users: '<svg class="am-ico" viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.5"/><path d="M3 19a6 6 0 0 1 12 0M16 5.5a3 3 0 0 1 0 6M19 19a5 5 0 0 0-3-4.6"/></svg>',
    trash: '<svg class="am-ico" viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
    download: '<svg class="am-ico" viewBox="0 0 24 24"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg>',
    upload: '<svg class="am-ico" viewBox="0 0 24 24"><path d="M12 16V5M7 9l5-5 5 5M5 20h14"/></svg>',
    rotate: '<svg class="am-ico" viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 1 2.3 5.6M4 12V7M4 12h5"/></svg>',
    close: '<svg class="am-ico" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    sun: '<svg class="am-ico" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    image: '<svg class="am-ico" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.5"/><path d="M21 16l-5-5-5 5-2-2-6 5"/></svg>',
    chevL: '<svg class="am-ico" viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg>',
    chevR: '<svg class="am-ico" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>',
    back: '<svg class="am-ico" viewBox="0 0 24 24"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
    crown: '<svg class="am-ico" viewBox="0 0 24 24"><path d="M3 18h18M4 15l2-8 6 4 6-4 2 8z"/></svg>',
    copy: '<svg class="am-ico" viewBox="0 0 24 24"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>'
  };
  function ico(k) { return ICONS[k] || ''; }

  var GEO = {"land":[[[1190.6,816.4],[1189.7,820.1],[1191.7,823.6],[1192.3,832.2],[1191.6,835.4],[1192.6,841.8],[1194,843],[1198.4,840.5],[1199.4,843.3],[1203.9,848.1],[1203.1,863.5],[1205,868.5],[1206.2,868.9],[1206.8,876.5],[1205.1,883.2],[1207,886.1],[1206.7,890.6],[1208.8,892.8],[1211.1,893.5],[1211.9,894.9],[1214.1,894.7],[1216,898.8],[1222,902.8],[1223,904.3],[1223.6,906.2],[1222.5,906.1],[1221.9,907.3],[1224.9,912.9],[1226,917.6],[1226.3,926.6],[1227.3,926.1],[1228.2,927.7],[1228.4,925.2],[1229.7,923.7],[1230.5,925.9],[1232.5,927.8],[1233.1,926],[1233.8,926.4],[1233,937.1],[1234.7,940.4],[1239.2,943.9],[1240.4,948.8],[1242.4,950.9],[1243,955],[1244.5,957.3],[1243.9,959.9],[1245.1,962.8],[1241.8,975.2],[1242.6,985.8],[1241.8,990.2],[1232.3,1009.1],[1229.2,1017.7],[1224.6,1023.7],[1222.8,1027.6],[1219.6,1030.7],[1216.6,1032.2],[1210.8,1038.8],[1209.6,1042.2],[1204.9,1047.7],[1202.9,1052.7],[1195.9,1060.6],[1188.7,1076.8],[1184.6,1079.1],[1175.7,1079.7],[1172.6,1080.7],[1163,1087.6],[1158.2,1088.2],[1158.5,1089.8],[1159.6,1089.2],[1158.2,1092.1],[1157.3,1089.5],[1155.6,1089.8],[1155.3,1087.6],[1152.9,1086.4],[1154.4,1085],[1154.4,1083.6],[1153.1,1083.6],[1149.9,1086],[1148.7,1084.5],[1150,1084.6],[1152.3,1082.2],[1151.3,1080.4],[1147,1082.6],[1148.7,1083.3],[1138.8,1089.1],[1132.3,1085],[1127.4,1083.9],[1126.2,1085],[1125,1084.8],[1122.9,1082],[1120.3,1081.6],[1118.9,1080.3],[1116.4,1074.2],[1118.5,1068.6],[1118.4,1065.8],[1117.9,1063.2],[1115,1058.2],[1116.7,1057.7],[1117.3,1058.5],[1117.8,1056.2],[1111.6,1058.8],[1109.2,1058.5],[1113.1,1052.8],[1113.7,1050.3],[1112.2,1044.5],[1106.8,1054],[1100.7,1054.9],[1102.5,1051.8],[1105.2,1051.8],[1107.9,1044.5],[1112.5,1038.8],[1112.8,1035.1],[1114.1,1034],[1113.8,1029],[1113.3,1031.4],[1107.3,1039.3],[1100.4,1043.2],[1094.9,1049.3],[1094.7,1052.4],[1093.7,1051.3],[1092.4,1052],[1090.8,1049.1],[1089.5,1048.6],[1090.4,1047.6],[1091.9,1048.5],[1091.7,1042.5],[1090,1039.2],[1089.6,1035.6],[1086.8,1034.7],[1086.2,1030.7],[1087.2,1030.5],[1087.7,1028.7],[1084.2,1025.3],[1080.9,1025.1],[1078,1022.8],[1073.9,1023.4],[1070.9,1020.3],[1067,1018.3],[1064.1,1019.4],[1059.3,1019.1],[1050.3,1020.3],[1037.1,1025.9],[1026.7,1026.2],[1017,1032],[1012.9,1033.3],[1009.1,1039],[1005.8,1042.1],[1003.4,1042.8],[1002.6,1041.9],[1000.5,1041.8],[995.7,1042.8],[995.2,1041.7],[990.5,1041.2],[978.9,1042.6],[975.2,1046.5],[970.9,1047.6],[964.5,1052.5],[962.4,1053.1],[960.3,1053.5],[952.7,1052.5],[949.1,1050.6],[946.7,1047],[944.7,1045.9],[943.6,1046.2],[942.9,1043.4],[943.9,1038.2],[945.1,1039.4],[946.4,1039.4],[949.5,1035],[952,1020.3],[949,1009],[949.4,994.9],[945.6,984.2],[945.6,976.8],[940.6,965],[941.6,965.6],[942,963.9],[943.2,968.8],[944.7,968.8],[945.5,966.5],[943.8,964.1],[942.8,960.2],[943.3,959],[945,961.4],[944.7,964.4],[945.9,963.3],[946.6,966.4],[947.2,967.1],[948.3,966.1],[948.8,961.6],[944.4,947.1],[945.6,941.3],[948.1,936.7],[949,931.5],[948.4,928.6],[951.8,920.8],[952.6,920.2],[952.1,927],[954.1,925.6],[957.2,920.2],[963.3,916.7],[968.1,912],[973.9,908.1],[977.2,907.9],[979.2,908.8],[985.7,905.1],[990.1,904],[993.2,901.2],[996.8,901.6],[1003.6,899.6],[1008.3,897.1],[1011.2,894.1],[1016,885.3],[1020.4,881.5],[1019.5,874.3],[1021.3,870.4],[1024.6,867.6],[1026.9,863.9],[1030.5,875.3],[1031.2,870.1],[1033,871.1],[1033.5,868.9],[1030.9,864.4],[1032.1,863.7],[1032.1,861.6],[1033.1,861.3],[1033.9,863.3],[1035.5,862.1],[1037.4,863.4],[1041.1,863.5],[1038.3,862.4],[1038.5,860.7],[1039.8,860.5],[1040.6,857.9],[1040.7,857.2],[1039.4,859],[1038.6,856.7],[1039.3,853.9],[1040.3,853.9],[1041.5,851.6],[1044.3,853.4],[1044.5,851.9],[1043.2,852],[1042.8,850.4],[1044.5,848.7],[1046.9,850],[1047.2,848.9],[1046.2,848.1],[1045.9,845.7],[1046.8,844.3],[1049.2,843.2],[1049.8,840.8],[1050.4,841.2],[1049.8,843.7],[1051.1,843.1],[1051.6,844.6],[1052.7,843.3],[1053.4,837.9],[1054.4,838.1],[1054.8,839.8],[1056.1,838.3],[1057.3,839.8],[1059.1,837.6],[1059.3,835.8],[1060.3,835.4],[1064.4,838.4],[1069.5,845.6],[1068,852.2],[1068.8,851.1],[1069.5,851.9],[1069.5,848.6],[1072.6,846.3],[1076.2,847.5],[1077.2,850.4],[1077.9,847.3],[1079.3,848],[1080.5,850.2],[1080.8,847.1],[1082.5,846.9],[1080.8,845],[1081.6,844],[1079.2,842.3],[1082.2,837.9],[1083.6,833.6],[1087.2,830.7],[1086.3,829],[1086.8,827],[1088,826.2],[1088.8,824.2],[1090.6,823.7],[1090.8,821.4],[1091.7,821.4],[1092.6,822.8],[1092.8,820.7],[1094,820.5],[1094.1,819.1],[1095.7,818.7],[1096.4,817.6],[1097.4,819.8],[1102.3,819.8],[1103.9,818.8],[1105,820],[1106,818.3],[1107.6,818.1],[1107,817.2],[1107.7,813.1],[1106.2,811.4],[1103,811.2],[1101.2,809.4],[1102.4,808.1],[1103.8,809.5],[1105.3,808.6],[1107.8,811.6],[1110.1,810.5],[1111.7,813.7],[1117.3,815],[1121.1,817.4],[1123.7,816.7],[1125.8,818.9],[1127.3,819.2],[1133.2,815],[1131.2,819.1],[1133.1,818.4],[1134,821.3],[1135.4,821.5],[1135.7,818.2],[1138,816.4],[1138.4,818.3],[1140.6,819.4],[1140.9,820.6],[1137.2,825.2],[1137.5,827.5],[1136.2,829.9],[1135,828.9],[1131.9,830.7],[1131.5,837.4],[1126.3,846.1],[1126.5,847.9],[1131.9,853],[1132.4,854.7],[1134.5,856.2],[1135.5,855.9],[1135.9,858.1],[1137.6,858],[1142.7,861.7],[1146.4,866.8],[1152.1,868.7],[1153.4,873.3],[1159.1,877.2],[1162.9,876.4],[1165.7,874.2],[1172,860],[1175,849.3],[1174.8,843.1],[1175.8,839.7],[1175.2,835.9],[1177.1,830.2],[1177.2,826.9],[1179.9,824.7],[1179.4,823],[1178.2,822.1],[1178.4,820.6],[1180.2,816.6],[1180.8,817.4],[1183.5,805.6],[1186,803],[1187.2,803.5],[1186.6,804.8],[1188.2,807.4],[1188.3,814.9],[1190.6,816.4]],[[1072.8,678.9],[1074,679],[1074.7,676.8],[1076.2,675.5],[1076.7,672.9],[1080.4,671.1],[1080.6,676.1],[1077.4,678.5],[1077,680.1],[1079.8,682.1],[1080.5,684.1],[1082.2,685.7],[1074.8,682.9],[1074.1,684.8],[1074.8,690.7],[1078.4,697.6],[1075.3,695.6],[1072.5,690.6],[1072.7,684.9],[1071.3,681.4],[1071.8,678.9],[1070.4,675.7],[1071.9,668.1],[1075.1,664.3],[1074,668.3],[1075,669.7],[1075,673.6],[1072.2,677.1],[1072.8,678.9]],[[987.6,597.2],[986.9,598],[987.8,594.3],[991.8,588.6],[993.6,587.5],[1001.8,575.4],[1002.4,573.2],[1001.9,571.5],[1003.5,566.1],[1005.5,575.2],[1003.1,577],[1001.8,579.9],[998.6,581.4],[996.2,588.5],[987.6,597.2]],[[1027.1,563.3],[1029.8,563.5],[1030.4,565.1],[1032.4,564.1],[1032.2,566.8],[1029.9,569.9],[1029.8,571.7],[1025.3,573.9],[1023.5,575.8],[1023.9,563],[1022.3,560.7],[1023.2,560.3],[1027.1,563.3]],[[1033.6,590.5],[1032.5,590.6],[1031.4,587.8],[1028.9,586],[1027.4,582.4],[1027.9,580.9],[1030.9,579.6],[1030.3,575.1],[1031.4,571],[1033.5,569.9],[1035.6,570.6],[1036.1,572.2],[1033.4,582],[1033.5,584.7],[1035,588.3],[1033.6,590.5]],[[1043.7,566.2],[1046.5,565.8],[1047.4,567.6],[1047.6,572.1],[1049.9,577.2],[1049,578.5],[1047.6,576.6],[1048.2,580.2],[1046.1,578.7],[1045.8,572.2],[1044.7,570.2],[1043,570.6],[1041.6,564.1],[1043.7,566.2]],[[1048.1,553.5],[1048.9,555.7],[1050.7,557.1],[1050.8,563.5],[1051.7,567.3],[1053.1,569.3],[1052.2,568.4],[1049.1,568.3],[1047.4,566.2],[1046.3,563.9],[1046.8,561.7],[1042.1,557.5],[1040.6,553.1],[1048.1,553.5]],[[1011.6,543.4],[1013.2,543.2],[1014.9,544.5],[1015.6,543.9],[1018.3,547.1],[1018.8,552.4],[1017.9,556],[1016.7,556.8],[1014.4,554.4],[1011.4,546.7],[1008.8,544.1],[1009.2,543],[1011.6,543.4]],[[1156.6,777],[1154.7,778.4],[1149.5,778.2],[1153.5,769.4],[1155.3,768],[1159,767.5],[1160.6,770.8],[1158.8,774.7],[1156.6,777]],[[1088.7,718.9],[1090.6,720.1],[1093.7,720.2],[1095.2,721.7],[1097.4,726.5],[1096.9,729.6],[1089.4,723.8],[1086.7,723.9],[1086.3,725.2],[1081.5,722.9],[1078.7,725.2],[1075.7,722],[1073.8,725.7],[1073.7,722.7],[1076.3,718.9],[1082.6,718.5],[1084.1,719.6],[1086.6,718],[1088.7,718.9]],[[1065.6,721.3],[1068.4,724.5],[1068.4,727.1],[1064,729.2],[1060,726.6],[1058.9,722.2],[1059.4,721.5],[1065.6,721.3]],[[1031.1,780.6],[1021.9,783.7],[1020.1,782.8],[1019.4,783.9],[1017,784.1],[1013.2,782.7],[1009.8,782.4],[1008.1,783.3],[1007.4,781.6],[1008.1,778.6],[1014,776.6],[1020.5,780.3],[1024.7,779],[1027.4,780.8],[1031.8,777.3],[1032.4,776.4],[1031.1,776.1],[1031.8,775.1],[1032.9,775.7],[1033,777.6],[1031.1,780.6]],[[1008.7,788.8],[1010.7,791.7],[1012.4,792],[1014.8,795.9],[1013.7,797.7],[1011.6,798.6],[1009.3,797.6],[1005.2,793.1],[1001.1,792.4],[1000.3,790.9],[1000.8,789.5],[1002.1,788.9],[1007,788.9],[1008.1,788],[1008.7,788.8]],[[995.1,777.5],[998.1,777.1],[998.8,778.5],[1000.5,777.3],[1001.8,781.7],[998.9,781.9],[999.6,783],[996.3,783.2],[996,781.3],[994.5,783.1],[988.9,784.9],[985.3,785.9],[983.2,784.8],[983.8,779.8],[986.5,778],[989.7,778.6],[991.5,781.7],[992.7,781.9],[994.9,780.4],[991.7,777.7],[991.3,775.7],[994.2,775.4],[995.1,777.5]],[[982.2,780.6],[981.1,782.9],[981.7,783.6],[980,784],[976.1,782.9],[976,782],[977.7,782.1],[977.7,778.8],[980.5,776.3],[983,777.7],[982.2,780.6]],[[972.9,775.7],[974.9,778.4],[971.8,780.7],[970.2,783.2],[969.6,780.2],[965.9,777.8],[965.2,775.3],[968.9,776.1],[970.6,774.8],[972.9,775.7]],[[899.3,706],[901.8,714.6],[905.4,715.7],[903.7,719.2],[904.1,721.1],[898.8,718.4],[897.2,711.5],[892,710],[893.9,707.5],[894.6,705],[895.6,704.5],[896.5,706.7],[896.7,704.5],[898.2,704.2],[899.3,706]],[[327.2,119],[331,120.3],[324.5,122],[321.4,124.1],[323.2,122.5],[321.6,121.7],[322.6,120.8],[322.2,119.9],[327.2,119]],[[510.5,50.1],[510.1,50.9],[509.5,50.4],[506.6,51.9],[502.5,52.6],[500,52.3],[499.4,51.2],[500.6,49.2],[503.8,48.3],[510.5,50.1]],[[566.8,46],[566.6,47.1],[562.2,47.1],[561.6,46.3],[558.7,46.2],[556.4,44.2],[559.6,43.1],[566.8,46]],[[622.8,29.8],[618.8,29.9],[619.3,28.6],[621.1,28],[624.7,27.9],[627.8,29.2],[622.8,29.8]],[[989.3,25.6],[986.4,26],[983.9,24.8],[988,24.4],[989.3,25.6]],[[277.3,318.2],[279.7,317.7],[279.1,318.6],[280.1,318.9],[280.3,319.9],[283.4,319.3],[288.7,320.4],[290.6,320],[290.6,322.2],[294.9,320.4],[293.2,323.2],[283,324],[282.7,322.5],[281,321.9],[274.9,320.9],[275.3,318.2],[275.9,318.4],[276.7,317.1],[277.3,318.2]],[[281.2,285.6],[281.6,287],[285.6,288.6],[285.8,292.6],[287.8,293.5],[287.1,294.9],[285.1,293.6],[284.4,291],[281.8,290.5],[281.8,289.5],[279,286.7],[277.1,286.7],[280.2,285],[281.2,285.6]],[[354.6,317.7],[350.4,320.6],[350.7,323.5],[348.1,323.7],[342.4,327.6],[338.6,326],[338.1,322.6],[342.4,321.7],[343.2,319.6],[348,320],[355.4,317],[354.6,317.7]],[[303.1,124.8],[301.1,125.8],[300.2,127.5],[300.7,128.1],[294.4,131.7],[295.8,130.5],[295.3,129.1],[296.4,126.9],[299.8,124.9],[302.3,124.2],[303.1,124.8]],[[255.8,140.4],[252.4,142.9],[253.1,144.3],[250.7,145],[249.1,148],[247.8,148.3],[247.9,145.1],[245.7,144.9],[245.4,143.9],[246,142.9],[245.6,140.9],[247.8,140.7],[250.5,139.1],[250.1,140.8],[250.8,141.1],[252,139],[254.8,137.8],[256.8,138.2],[255.8,140.4]],[[243.1,141.8],[243.1,144],[242.2,145.5],[239.8,146.1],[237.3,145.2],[237.8,142.5],[243.1,141.8]],[[139.1,277.9],[141.2,278.1],[141,278.7],[137.1,282.4],[135.4,281.6],[135.2,280.2],[133.5,280.8],[133,280.2],[136.7,277.3],[140,276.3],[139.1,277.9]],[[1067.1,778.6],[1060.4,783.8],[1051.6,787.7],[1043.3,797.1],[1038.7,799.2],[1037,798.8],[1037.7,796.3],[1036.8,795.1],[1037.9,791.4],[1040.2,788.8],[1047.7,784.5],[1050.1,781],[1055.2,779.3],[1061.7,779],[1064.6,777.5],[1067.1,778.6]],[[995.7,26.1],[1003,27.6],[1005,29.1],[984.4,28.3],[987.8,28],[990.1,26.2],[995.7,26.1]],[[1056.4,587.8],[1057.9,588.3],[1058.9,591.7],[1057.8,595.5],[1059.7,596.7],[1060.6,599.7],[1060.6,603.7],[1061.7,605.4],[1062,610],[1061,612.5],[1059.1,614.2],[1059.3,620.1],[1055.9,609.1],[1054.9,609.8],[1052.7,616],[1054.4,618.4],[1055.2,623.6],[1052.8,627.7],[1051.7,622.6],[1050.2,624.8],[1049.3,624.7],[1043.5,620.9],[1042.4,619],[1041.4,612.7],[1043,608.4],[1041,605.5],[1038.5,603.9],[1037.1,604],[1036.5,608.3],[1034.7,607],[1034,605.1],[1033.2,606.8],[1032.1,607],[1031.6,604.9],[1030.2,604.5],[1026.8,613.2],[1025.8,613.4],[1024.8,611.9],[1027.1,602.5],[1028.2,601.4],[1032.3,600.3],[1033.6,596.8],[1035.6,595.8],[1036.2,594.4],[1038.2,595.3],[1039.7,597.3],[1039.5,601.4],[1042.6,599.5],[1044,595.5],[1045.8,596.3],[1046.6,595.9],[1047.5,591.5],[1049.7,592.6],[1050.2,590.9],[1052.5,591.1],[1051.8,583.1],[1055.2,585.7],[1056.4,587.8]],[[1010.1,489.2],[1016.3,492.6],[1017.8,492.3],[1018.4,490.6],[1019.4,490.9],[1019.9,492.3],[1019.1,495],[1019.3,499.2],[1022.7,504.9],[1020.6,514.8],[1016.6,517.4],[1016.9,520.2],[1015.5,523.9],[1018.3,529.8],[1018,531.7],[1019.4,536.1],[1020.7,537.7],[1023.1,538.6],[1023.7,537.9],[1022.9,536.3],[1025,534.5],[1026.1,534.5],[1028.6,535.9],[1030.3,540.6],[1031.3,540.6],[1031.8,539.6],[1031.8,537.2],[1035.8,539.6],[1035.9,540.9],[1033.9,541.7],[1036.3,545.7],[1036.2,547.3],[1039.1,548.1],[1038.8,553.1],[1037.3,551.8],[1037.6,549.4],[1035.1,549.5],[1032.5,548],[1031,543.8],[1026.2,538.9],[1025.2,539.1],[1027.2,544.3],[1026.8,546.5],[1024.8,543],[1019.7,538.6],[1017.6,539.6],[1016.5,541.6],[1014.5,541.3],[1012.4,539.1],[1011.5,539],[1010.8,540],[1010.4,535.9],[1012.5,532.7],[1012.5,531.1],[1009.5,528.6],[1009.9,532.8],[1008.7,533.1],[1007,529.5],[1005.6,528.9],[1002,514.1],[1002.4,513.3],[1005.2,516.2],[1006.8,515.6],[1005.3,499.5],[1006.3,490.4],[1010.1,489.2]],[[1118.7,695.8],[1122.7,696],[1123.8,697.1],[1123.5,698.8],[1125,702.7],[1123.7,706.6],[1124.3,712.9],[1126.4,718.5],[1126.6,715.8],[1127.8,715.3],[1128.3,719.6],[1129.4,719.3],[1129.7,722.6],[1131.3,724.1],[1134.5,724],[1140.7,715.8],[1141.9,712.5],[1147.4,710.7],[1148.2,709.8],[1147.8,707.8],[1154.2,704],[1169.1,713.3],[1175.7,714.4],[1176.7,716.1],[1180.2,716.3],[1190.9,722.5],[1198.6,725],[1202.9,729],[1206.2,729.2],[1210.9,734.9],[1212.8,735.2],[1216.1,740],[1215.7,746.2],[1225.7,751.7],[1228.8,752.2],[1231.6,756],[1231.5,760.2],[1226,760.3],[1224.6,761.6],[1226.1,767.4],[1230.1,772.7],[1233.1,775.2],[1233.7,780],[1235.3,781.5],[1236,785.3],[1240.9,785.1],[1241.1,790.1],[1246.9,792.2],[1244.8,793.4],[1245.5,795.6],[1249.2,797.5],[1253,798],[1249.5,799.1],[1250.9,801.4],[1248.4,802.5],[1246.1,801.7],[1244.2,799.3],[1228.7,796.2],[1223.3,788.9],[1223.1,785.4],[1222.3,785.7],[1220.6,784.3],[1216.8,775.3],[1214.1,773.6],[1208.2,772],[1207.4,770.1],[1204.7,769.4],[1204,770.6],[1201.6,771.5],[1199.7,770.6],[1197.9,768.3],[1199.9,773.5],[1199.1,773.4],[1199,774.4],[1196.5,774.1],[1197.1,776.2],[1192.9,777.4],[1188.4,777.5],[1187.1,775.9],[1185.9,776.2],[1186.9,776.2],[1187.9,778],[1190.5,777.8],[1192.9,779.2],[1194.8,782.2],[1194.6,784.4],[1188.6,788.3],[1185.4,786.6],[1180.5,787],[1178.9,786.4],[1176.7,787.2],[1168.4,776.2],[1169.4,773.3],[1167.9,775.2],[1163.5,776.1],[1162.5,773.9],[1159.5,776.6],[1161.5,769.6],[1158.9,766],[1162.4,765.4],[1159.8,764.8],[1157.9,762.7],[1160.1,761.8],[1156.9,756.3],[1156,752.1],[1156.7,750.9],[1155.3,750.5],[1156.5,749.1],[1154.4,749.5],[1154.3,746.9],[1148.3,741.3],[1147.6,741.7],[1143.1,739.9],[1138.1,736.8],[1131.8,735.9],[1127.8,731.9],[1128.1,730.6],[1129.5,730.4],[1124.5,730.5],[1123.6,728.9],[1122.2,729.1],[1120,725.5],[1121.4,720.9],[1120.2,721.3],[1119.8,724.2],[1118.7,724.8],[1117.7,730],[1116.4,731.8],[1114.1,732.1],[1112.5,727.9],[1113.5,726.3],[1112.6,723.5],[1109.5,720.1],[1107.1,719.4],[1106.5,718.1],[1108.6,716.9],[1112.5,718.1],[1116.3,714.3],[1120.3,716.3],[1120.8,714.4],[1122,713.8],[1122,712.8],[1121.1,712.7],[1122.2,710.6],[1114.5,712.5],[1109.3,712.2],[1107,709.5],[1106.3,704.8],[1101.3,703],[1098.9,703.4],[1100.5,700.6],[1101,697.2],[1105.4,695.6],[1110.1,691.8],[1113.8,692.5],[1118.7,695.8]],[[1050.1,677.3],[1046.4,682.9],[1041,684.7],[1037.1,684.5],[1034.9,682.7],[1019.1,683.2],[1015.6,682.3],[1013.8,683.2],[1012.5,685.1],[1011.1,690.1],[1011.5,694],[1012.9,697.4],[1015.1,699.2],[1016.3,702.8],[1019.2,703.2],[1020.1,702.4],[1023.6,696.9],[1024.9,698],[1026.7,698.1],[1029.2,696.2],[1034.1,696.1],[1033.6,695.1],[1036.3,694.1],[1038,695],[1038.4,696.4],[1038,698.8],[1035.4,697.4],[1034.2,697.7],[1028.9,704.8],[1025.8,706.3],[1024.1,708.4],[1021.7,708.2],[1023.4,711.2],[1025,712.1],[1027.4,717.6],[1029.1,719.3],[1029.9,722.5],[1028.6,727],[1032,732],[1033.3,731.8],[1033.4,735.3],[1032.2,734.8],[1032.2,735.5],[1027.3,736.9],[1026.6,740],[1023.1,739.3],[1022.3,737.3],[1023.5,732.1],[1017.8,725.9],[1019.1,722.1],[1019.2,717.6],[1017.8,716.5],[1016,716.7],[1012.8,719.8],[1014.1,727.9],[1013.7,737.7],[1012.5,743.4],[1013.6,748.2],[1009.7,748.1],[1007.8,749.3],[1005.9,747.5],[1005.1,745.2],[1007.4,735.6],[1006.6,726.3],[1005.5,725.3],[1002.6,726.1],[1002,725.5],[1001.1,717.3],[1003.5,714.8],[1005.5,708.8],[1005.4,703.2],[1007,697.8],[1008.7,695.3],[1009.7,697.3],[1008.7,688.9],[1009.7,688.2],[1009.5,685.4],[1013.1,677.5],[1014.3,678.8],[1015.8,678.8],[1017.9,674.5],[1019.6,673.7],[1022.2,674.6],[1023.7,676.5],[1030.4,677],[1033.7,678.9],[1035.5,677.9],[1041.7,679],[1045.1,677],[1050.5,670],[1051.8,669.8],[1052.8,671.8],[1050.1,677.3]],[[909.2,752.7],[911.6,754.9],[916.8,755.7],[919.4,761.1],[924.4,761.9],[926,761.3],[933.3,762.8],[936.8,757.2],[937.9,757.3],[939.4,760],[942.3,759.6],[946.6,762.2],[950.2,762.5],[951,765.7],[952.1,766.6],[952,769.3],[953.7,770.4],[957.6,771.1],[962.1,770.1],[964.8,771.8],[964.4,778.4],[965.8,782.3],[955.4,777.1],[950.8,778.5],[941.5,777.3],[934.4,775.7],[928.5,772.2],[924,770.9],[919.7,770.5],[917.4,771.9],[913.1,771.1],[908.2,768.4],[901.6,767.3],[902.2,763.9],[899.7,762.6],[892.2,761.6],[893.1,759.7],[894,761],[895.4,757.6],[896.5,757.5],[897.2,753.9],[898.9,751.7],[904.9,753.7],[906.7,751.6],[909.2,752.7]],[[822.6,631.7],[825.3,631.2],[831,631.9],[836.7,640.4],[837.2,643.9],[848.7,653.7],[855.1,664.4],[858,667],[857.5,663.8],[859.3,663.7],[862.7,669.8],[865.2,670.5],[867.7,673.4],[870.1,678.9],[874.6,680.8],[875.5,682.7],[875,683.5],[871.4,685.7],[874.1,685],[877.7,682.5],[880.4,684.9],[881.3,687.5],[878.4,690.1],[878.2,691.9],[879.1,693],[878.5,694.2],[880.8,697.6],[886,699.6],[887,707.6],[889.7,710.6],[888.1,716],[890.7,713.5],[894.1,713.6],[895.5,714.9],[899.2,721.5],[897.5,726.9],[898.1,729.3],[897.3,732.8],[897.6,742],[896.3,750.7],[893.2,747.8],[891,749.9],[887.5,747.4],[887.8,751.5],[887.2,751.6],[881.2,742.7],[871,732.7],[867.8,726.8],[863.4,722.1],[858,712.2],[857.8,708.9],[853.5,696.9],[848.3,687.5],[844.2,684.2],[839.7,667.9],[832.5,662.6],[831.6,657.3],[830,655.9],[826.6,649.5],[822.3,646.9],[815.3,637.8],[812.3,631.1],[812.4,628.1],[815.6,627.6],[819.7,631],[822.6,631.7]],[[984.3,616],[984.2,616.9],[986.8,613],[987.6,613.3],[988.2,616.1],[990.8,617.9],[991.5,619.6],[991,624],[990.1,624.6],[994.1,622.8],[995,624.9],[993.6,625.7],[993.9,626.5],[996.9,625.5],[998.9,627.8],[1004.3,630.2],[1004.2,632],[1003.3,633.1],[999.7,634.5],[996.4,634.3],[995.8,636],[998.9,639.5],[998.9,640.8],[994.6,642.2],[992.1,641.2],[990.5,643.5],[992.8,648.3],[991.7,648.8],[990.7,647.8],[990.2,648.9],[987.1,649],[989.4,651.1],[989.5,653.6],[991.6,655],[991.3,656.4],[992.3,656.9],[991.9,657.6],[995.4,663],[993.2,666.2],[1002.8,677.4],[1002.1,678.4],[999.2,679.2],[996.5,678.6],[994.2,676.2],[994.7,678.4],[992.9,680.1],[991.2,685.4],[990.7,691.5],[991.5,696.3],[986.2,701.2],[984.9,699.3],[985,702.3],[981.1,707.2],[982.3,707.2],[982.5,708.7],[981.4,711.1],[983.1,711.8],[983.4,712.8],[983,715.1],[981.3,715.5],[981.4,719.3],[980.6,720.1],[980.1,719.6],[980.8,721.7],[978.3,726.7],[968.1,732.9],[966.9,724.4],[966.3,725.5],[965.4,725.1],[965.5,722.9],[964.6,724.2],[963.4,723.3],[960.3,725.2],[959.6,722.4],[957.5,723],[955.1,719.6],[954.5,722.3],[952.8,723.8],[951.5,724.6],[949,723.8],[945.6,726.3],[945.4,720.9],[944.4,719.1],[943.8,720.1],[941.7,719.6],[938.2,721.1],[937.4,720.3],[938,719.3],[936.4,720.6],[935.4,719.2],[932.8,720],[931.7,709.6],[930.6,708.1],[930.8,701.7],[928.4,698.2],[925.3,697.1],[926,694.9],[924,692.8],[925.1,687.7],[922.6,684.2],[922.6,675.8],[924,674.5],[923,674.6],[923.4,672.5],[925.9,667.3],[927.9,666.1],[929.8,669],[933.7,669.5],[940.7,673],[939.4,672],[939.3,670.4],[941,664.9],[940.5,662.4],[940.8,661.7],[942.4,662.3],[942.9,658.4],[954.7,653.9],[962,642.3],[962.6,638.7],[965.9,637.8],[970.3,633.9],[970.6,635.2],[973.8,634.5],[975,632.1],[973.6,629.7],[975,627.7],[976.1,628.4],[977.2,627.6],[983.9,612.8],[984.3,616]],[[608.3,16],[575.1,19.8],[569.4,21.1],[570.5,21.6],[566,22.8],[560,23.3],[560.3,24.6],[555.7,25.5],[556.1,26.3],[555.4,26.7],[553.2,26.3],[554.2,27.2],[549.2,28.8],[540.8,28.1],[537,28.6],[534.6,26.7],[539.3,25.8],[543.4,23.7],[547.6,23.4],[544.8,22.8],[549.8,21.3],[546.4,20.6],[555.9,19.7],[562.8,17.5],[573.4,16.7],[574.9,15.8],[591.5,15.4],[607.3,13],[614.4,14.1],[608.3,16]],[[542.3,28.8],[548,29.3],[546,31.2],[542,32.5],[542.3,34.1],[540.8,35.5],[546.2,39.7],[552.2,41.7],[549.5,42.5],[544.8,41.8],[546.3,42.4],[545.6,42.6],[535.8,42],[529.5,41],[531.3,39.8],[533.9,39.6],[530.1,38.5],[530.4,37.5],[522.4,37.8],[520.3,36.9],[520.3,35.5],[521.2,34.8],[527,33.7],[529,31.9],[527.2,31.4],[531.6,30.7],[531.3,29.4],[542.3,28.8]],[[1078.4,151.3],[1080.7,153.3],[1081.7,156],[1087.6,162.7],[1090.7,171],[1107.9,192.9],[1112.7,197.1],[1113.4,198.6],[1106,193.2],[1102.1,193.1],[1100.6,193.9],[1101.2,203.5],[1102.3,206.4],[1110.1,214.5],[1112.1,214.9],[1114.1,218.3],[1114.3,221.3],[1111.4,216.6],[1106.1,215.4],[1105.5,222.2],[1101.9,217.6],[1100.9,211.5],[1098.8,207.7],[1098.8,204],[1094,197.7],[1092.8,190.7],[1088.4,181.8],[1087.9,178.8],[1085.6,175.2],[1082,172.7],[1079.5,168.3],[1078.8,164.1],[1076.5,159.7],[1077.9,158.4],[1080.6,158.8],[1080,155.2],[1076.1,152.2],[1078.4,151.3]],[[1123.6,238.2],[1130.4,239.9],[1133.6,236.4],[1133.5,240.5],[1134.3,242.3],[1136.9,245.6],[1140,244.8],[1138.5,246.7],[1135,248.3],[1130.1,248.6],[1128.8,249.4],[1126.6,253.6],[1126.6,257.4],[1115,252.1],[1112.1,252.4],[1109.8,254.3],[1107.2,252.4],[1105.6,252.3],[1105.3,254.8],[1112.6,259.2],[1111.8,259.8],[1109.1,259.1],[1108.1,261.8],[1106.3,262.6],[1105.2,261.3],[1105,258.2],[1101.9,254.9],[1101.2,252.1],[1104,248.7],[1102.6,245.6],[1108.1,246.7],[1109.5,245.8],[1108.4,242.5],[1108.9,239.1],[1108.2,235],[1104.7,229],[1104.4,226.8],[1105.9,225.8],[1115.3,233.3],[1123.6,238.2]],[[1114.5,263.2],[1116,262.9],[1118,269.2],[1123.9,276.3],[1125.8,281.2],[1126.2,284.2],[1124.9,285.5],[1124.7,287.5],[1125.2,290.9],[1122.8,291.5],[1122.3,293.3],[1125.6,303.1],[1124.7,306.7],[1124.9,311.5],[1128.5,316.4],[1126,318.5],[1126.2,321.7],[1123.7,324.4],[1122.7,323.8],[1122,320.5],[1123.2,317.8],[1121.1,317],[1120.4,319.4],[1121.3,322],[1119.4,320.5],[1117.9,320.7],[1117,327],[1115.8,326.3],[1115.4,323.7],[1116,323.2],[1114.4,322.2],[1113.4,322.6],[1111.9,327.3],[1107,326.7],[1103.7,327.4],[1105,326.3],[1104.7,325.6],[1102.3,325],[1102.2,326.2],[1101.3,323.1],[1100.6,322.9],[1099.5,326.5],[1102.7,328.9],[1102.8,329.9],[1099.3,331.4],[1097.7,337.4],[1096.3,338.1],[1094.3,337.5],[1090.9,333],[1090,330.3],[1091.2,329.1],[1091.5,327.1],[1088.8,327],[1086.2,325.7],[1082.7,326.2],[1081.2,328],[1075.6,330.2],[1072.2,330.7],[1069.5,329.9],[1069.4,334.7],[1065.9,332.6],[1062.4,333.6],[1061.1,332.9],[1060.1,333.3],[1059.2,330.6],[1059.8,329.3],[1062.3,329.1],[1071.2,318.5],[1078.9,318.5],[1087,316.2],[1088.6,318.3],[1091.3,318.5],[1092.6,317.6],[1093.6,316],[1092.6,312.6],[1095.5,306.7],[1094.5,302.3],[1094.8,300.5],[1097.9,299.2],[1098.3,300],[1096,303.1],[1097.5,305.7],[1099.4,306.5],[1100.8,304.6],[1105.9,302.1],[1107.5,299.7],[1108.3,296.2],[1111.2,293.3],[1111.9,286.4],[1111.6,279.4],[1110.4,277.2],[1108.4,276.6],[1109.3,275.7],[1109.3,273.5],[1107.7,270.3],[1109.5,268.1],[1108.8,264.8],[1110.8,264.8],[1112.8,268.2],[1113.8,267.2],[1115.3,267.7],[1115.2,264.7],[1112.2,265.3],[1111.8,262.2],[1114.5,263.2]],[[1084.6,330.6],[1086.8,330.9],[1088.5,334.9],[1086.3,336.9],[1085.7,340.5],[1083.6,338.5],[1081,337.9],[1078.8,339.4],[1077.7,344.4],[1076.6,345.3],[1075.4,345.2],[1075.6,343.8],[1074,343.7],[1072.2,338.7],[1069.7,339.5],[1073.4,336.1],[1074.6,332.2],[1076.9,333.8],[1079.5,332.9],[1079.1,330.7],[1081.4,329.7],[1084.6,330.6]],[[1062.8,337],[1066.6,337],[1066.2,340.2],[1068.8,340.4],[1068.8,341.7],[1070.4,344],[1068.8,348.1],[1068.7,358.6],[1066.6,358.3],[1067.2,360.1],[1064.6,362.5],[1063.9,355.6],[1062.9,355.5],[1062.5,357],[1063.6,360.8],[1060.4,359.7],[1059.8,358.6],[1060.8,358.1],[1060.7,356.7],[1059.4,355],[1058.8,351.8],[1060,350.6],[1061,346.6],[1059.8,346.3],[1059.8,344.5],[1056.8,341.1],[1056.1,341.9],[1057,344.3],[1058.1,344.3],[1058.6,345.8],[1056.3,345.1],[1054.6,347.1],[1054.7,345.6],[1052.9,342.3],[1055.7,344.3],[1051.8,340.6],[1051.8,339.5],[1053.6,339.7],[1053.2,338.6],[1056.8,336.7],[1057.2,334.7],[1058.7,333.8],[1060.5,334.4],[1062.8,337]],[[1004.9,447.6],[1004.4,454.8],[998.8,446.6],[997,442.1],[996.8,436.9],[1002,422.8],[1005.2,420.3],[1008.8,423.4],[1007.2,441.9],[1004.9,447.6]],[[929.3,474.8],[930.6,478.4],[929.2,479.4],[928,482.2],[927,487.8],[923.9,491.3],[922.3,491.5],[921.5,493],[920.1,493.4],[913.5,490.1],[912.6,482],[917,477.2],[916.2,477.2],[916.8,476],[924,474.2],[927,475],[927.4,473.3],[929.3,474.8]],[[690.5,582.5],[692.6,582.7],[696.3,587.3],[700.5,596.5],[701.6,597.3],[702.2,600.7],[705.7,609.6],[705.7,613.7],[703.9,618.8],[701.3,621.2],[694.8,623.9],[691.6,621.8],[689.7,614.5],[688.4,600],[688.7,598.8],[689,601.7],[690.1,592.3],[691.4,589],[691.3,585],[694,586.1],[691,584.3],[690.5,582.5]],[[449.4,821.4],[452.8,828.2],[455.8,845.9],[458,852.8],[456,858.8],[454.5,857.2],[453.3,853.5],[451.6,854.2],[452.2,860.1],[453.2,862],[453,867.8],[451.7,869.1],[450.7,872.3],[451.2,879.3],[450.5,883.8],[441.6,926.8],[439.8,941.4],[437.6,950.7],[436.6,952.7],[434.4,954.4],[430.1,955.3],[426.1,958.3],[423.1,958.7],[419.9,956.3],[416.3,955.2],[413.7,952.9],[410.4,945.7],[409.9,936.7],[407.1,931.2],[405.7,926],[405.6,921.3],[406.8,915.3],[409,913.5],[412.8,900.4],[412.8,895.3],[411,891.6],[410.7,888.1],[409,883.3],[407.9,873.9],[411,866.7],[411.2,861.6],[414.5,861.1],[416.9,858.7],[417.9,859.6],[419.9,859.2],[420.6,857.3],[424.1,856.5],[426.1,858.5],[425.5,856.2],[426.5,854.1],[430.1,851],[430.8,853.5],[431.4,853.3],[431.2,850.3],[433.1,846.2],[433.9,845.7],[434.2,848.8],[436.3,844.9],[437.9,845.2],[436.2,842],[437.8,837.7],[436.8,836.1],[437.2,834.5],[438,833.8],[439.8,835.1],[443.9,830.3],[444.7,825.8],[443.5,821.8],[444.6,821.5],[446.7,817.7],[449.4,821.4]],[[492.9,287.1],[492.8,284.3],[492.9,287.1]],[[478.4,231.6],[477.2,230.9],[478.2,229.6],[477.5,230.8],[478.4,231.6]],[[188.2,267.7],[188.3,271.3],[186.5,273.4],[182.9,283.7],[179.5,283],[178.1,285.6],[175.7,285.9],[174.9,283.3],[177.6,277.4],[176.8,276.7],[178.3,273.2],[177.4,269.9],[178.1,267.8],[181.7,267.6],[186.5,264.3],[188.5,266.5],[188.2,267.7]],[[192.8,250.1],[191.4,256],[186.5,263.1],[184.5,261.2],[185.4,260.2],[184.4,259.6],[185,258.1],[184.2,258.1],[185.2,256.6],[185.1,254.2],[187.6,251.9],[191.4,250.9],[193,248.1],[192.8,250.1]],[[223.4,292.6],[218.1,299.8],[218.6,303.7],[216.4,307.2],[212.6,306.3],[210.4,303.2],[208.7,303.2],[204.3,299.6],[200.8,298.5],[199.9,296.8],[203,293],[203.8,294.4],[206,292.9],[207.4,293],[210,294.9],[220,293.2],[223,291.9],[223.9,292.2],[223.4,292.6]],[[169.6,119.8],[168.1,121.2],[161.7,123.9],[160.9,124.7],[161.8,125],[159,126.8],[164.1,125.8],[172.3,125.8],[173.1,127.5],[164,134.4],[158.7,136],[161.5,135.7],[162.6,136.3],[162.2,136.8],[156.9,138.5],[154.5,138],[158.5,139.1],[161.6,138.5],[163.9,139.5],[165.6,142.1],[164.5,148.8],[167.3,150.4],[169.4,153.5],[168.2,154.2],[168.6,157.5],[166.6,156.5],[164.1,156.6],[166.3,156.8],[168.4,159.7],[168.2,161.1],[165.2,163.2],[166.3,163.9],[168.8,162.7],[171.9,162.7],[175,164.4],[174.4,166.7],[172.1,169.5],[169.1,170.8],[168.2,172.1],[165,172.7],[165.8,173.1],[165.3,174],[161.9,174.9],[167.9,175.7],[167.1,177.3],[163.2,179.4],[157.6,180.7],[151.2,180.7],[147.6,179.6],[147.8,180.2],[146.3,180.9],[142.8,181],[142.3,182.1],[136.4,181.1],[133.4,181.8],[130,185.1],[127.2,183.8],[123.3,184.7],[119.7,186.8],[116.4,186.7],[130.6,177.2],[137.6,177.1],[144.4,172.6],[137.3,175.5],[135.7,175.3],[134.3,173.9],[131.9,174.1],[133.3,173.3],[131.7,172.6],[127.8,173.6],[126.6,172.6],[127.4,170.9],[135.1,168.3],[137.7,166.1],[138.6,163.1],[134.3,164],[137.9,161.6],[142.1,160],[145.4,159.6],[146.5,160.3],[147.4,159],[147.8,159.9],[148.9,159.9],[147.8,158.3],[151.9,153.3],[149.8,153.4],[148.7,150.7],[150.7,148.3],[154.2,146.9],[150.9,146.9],[147.6,148.2],[142.5,147.7],[141.2,148.9],[140.7,148.4],[140.8,146.6],[146.3,142.6],[145.8,141.1],[146.7,139.7],[148.8,139.2],[147.7,138.4],[148.5,137.5],[144.5,139.6],[147.6,137],[146.9,137.2],[143.9,138.8],[140.2,143.5],[138.9,143.9],[142.4,140.3],[141.8,140.2],[142.9,138.3],[148.8,133],[144.8,134.7],[142.7,133.3],[145.8,132.2],[145.2,131.8],[148.6,129.4],[148,127.8],[150,127],[149.5,126.1],[151.4,124.5],[154.1,124.5],[153.4,123.1],[154.7,121.8],[156.8,121.7],[158.2,119.4],[170.5,118.9],[169.6,119.8]],[[128.5,146.1],[130.5,145.1],[135.8,144.8],[136.6,147.9],[134.8,149.3],[136.8,149.1],[136.8,150.4],[136.4,150.9],[135.7,150],[134.9,152.2],[128.9,154.5],[126.2,163],[120.8,167.7],[121.3,168.5],[117.2,169.2],[117.2,168.5],[108.2,171.9],[106.2,171.4],[105.4,172.9],[98.6,174.6],[95.1,174.8],[98,173.1],[93.7,173.8],[98.4,171.6],[93.2,172.2],[97.5,169.5],[94.4,169.4],[95,168.8],[99,168.5],[98.8,167.2],[101.3,166.1],[107.3,165],[106.3,164.4],[104.6,165.4],[99.5,165.9],[103.1,164.2],[105.9,161.6],[108.8,160.7],[105.2,160.5],[104.9,159.7],[103.4,159.6],[104.1,159.2],[102.3,159.1],[102.8,158],[105.6,157.5],[104.6,157.1],[105,156.6],[107.4,155.9],[107.8,155.4],[105.6,155.5],[107,153.6],[106.4,153.8],[106.7,152.9],[105.8,153.2],[106.5,152.4],[116.1,152.5],[116,151.7],[120.5,149.3],[116.7,149],[120.1,147.4],[122,145.4],[126.5,144.6],[125.1,146.7],[128.7,143.7],[130.7,144.6],[128.5,146.1]],[[42.4,51.2],[12,79.8],[25.8,66.4],[17.2,74.7],[1218.7,75],[1221.4,77.7],[1218.4,74.7],[1220.3,76.6],[1218.3,77.2],[1220.5,76.8],[1219.5,75.8],[1237.2,94.8],[1235.6,96.2],[1231,97],[1230,99.1],[1228,98.7],[1229.2,99.8],[1227,100.8],[1227.7,101.5],[1220.7,105.9],[1221.9,109.3],[1211.5,104.8],[1206.9,104.8],[1200.6,106.1],[1197.9,110.1],[1196.4,109.2],[1194.9,105.6],[1189.4,108.3],[1190,110.1],[1185.7,108.5],[1184.7,109.8],[1181.9,108.7],[1181,109.8],[1180.9,111.1],[1182.8,114],[1182.6,115.3],[1181.8,115.4],[1182.6,116.3],[1180.5,120.3],[1181.3,123],[1185.9,125.7],[1186.3,124],[1190.6,125.2],[1191.2,126.3],[1190.2,128.4],[1190.7,129.3],[1193.2,132.5],[1196.6,133.5],[1199.5,137],[1198.3,138.5],[1195.1,137],[1196.2,134.8],[1193.4,135.7],[1194.4,136.7],[1192.5,138.1],[1193.3,142.6],[1199.5,148.4],[1197.6,150.3],[1192.1,150.1],[1189.4,152.9],[1189.9,156.1],[1194.3,161.4],[1190.9,160.5],[1187.1,163.1],[1184.8,162.1],[1186.4,163.4],[1188,167.4],[1188.2,172.1],[1183.2,179],[1155.9,145],[1151.4,133.4],[1153.8,128.9],[1153.7,127.6],[1151.4,125.1],[1155,125.1],[1155.2,123.5],[1159,123.5],[1162.2,119.8],[1162.9,115.3],[1169.1,107.9],[1169.3,105.7],[1173,103.5],[1176.7,102.5],[1175.2,101.8],[1176.1,99.5],[1174.2,98.7],[1172.1,93],[1173.4,91.8],[1178.3,92],[1172.1,90.4],[1165.5,91.3],[1167.3,95.8],[1169.7,97.1],[1169.4,98],[1167.3,97],[1164.8,97.3],[1159.9,103.7],[1157,104.5],[1156.2,101.8],[1153.1,102.2],[1151.2,95.7],[1147.7,96.9],[1144.4,95.5],[1138.7,96.7],[1134.9,96.4],[1133.3,97.2],[1131.8,98.6],[1132.6,100],[1130.6,102],[1130.1,104.2],[1127.2,106.3],[1125.7,110.2],[1126.3,112.4],[1131.7,113],[1134.1,114.9],[1129.7,114.7],[1127.7,115.7],[1123.1,114.7],[1123.1,115.6],[1121.1,116.8],[1117.6,116],[1116.8,116.9],[1112.3,117.2],[1110.1,115.7],[1116.4,114.6],[1109.2,112.2],[1104.3,112.7],[1105.1,112.2],[1097.9,110.7],[1095.1,111.7],[1096.6,112.7],[1093.9,112.4],[1094.3,113.5],[1095.7,113.6],[1094.7,114.4],[1091.2,113.2],[1087.3,114.3],[1080.6,112.9],[1080,114.6],[1078.9,115],[1074.8,113.2],[1064.6,113.3],[1057.5,114.5],[1055.1,116.2],[1054,118.8],[1050.4,121.4],[1050.2,125],[1048,125.9],[1042.5,131.4],[1039.6,137.7],[1028.7,147],[1029.5,148.6],[1033.8,149.8],[1039.6,149.5],[1041.4,154.9],[1042.7,156.1],[1044.8,155.8],[1044.7,154.2],[1043.4,152.9],[1046.4,152.1],[1045,153.6],[1048.7,154.8],[1046.4,158],[1050.7,157.6],[1053.1,154.7],[1053.9,155.8],[1052.9,158.2],[1054.1,158.1],[1054.5,155.4],[1052.6,152],[1057.2,152.9],[1059.4,152.2],[1073.8,160],[1074.4,160.9],[1073.6,162.3],[1071.1,161.7],[1074.8,163.7],[1075.5,167],[1078.8,169.1],[1079,171.2],[1077.3,173.6],[1077.6,180.4],[1080.9,186.4],[1080.5,187.9],[1083.3,195.9],[1083.5,200.5],[1080.4,205.1],[1079.6,209.4],[1077.9,212.3],[1077.3,219.3],[1075.9,223.1],[1071.9,228.8],[1069.5,234.9],[1068,236],[1065.4,243.6],[1059.3,248.8],[1054.1,251.1],[1050.5,249.4],[1047.6,249.4],[1046.5,245.5],[1044.6,247.5],[1044.5,245.8],[1043.1,246],[1040.4,251.7],[1037.2,251.4],[1038.4,252.7],[1038.2,254.5],[1035.1,255.8],[1033,260.1],[1034.9,267.9],[1032.6,269.2],[1028.3,274.7],[1024.7,275.9],[1022.4,277.9],[1022.6,283.3],[1025.6,284.5],[1030.5,288.3],[1042.1,303.6],[1044.4,313.3],[1045.6,313.3],[1045.7,314.3],[1044.9,321.6],[1040,322.4],[1040,324.7],[1036.7,323.2],[1034.5,323.8],[1035,326.1],[1032.5,325.1],[1033.5,327],[1032.7,328.6],[1031.4,327.8],[1031.5,325.8],[1029.6,328.8],[1028.4,328.1],[1027.2,330],[1024.5,326.6],[1026.3,326.3],[1025.8,325.8],[1026.6,325.1],[1025.3,325.1],[1023.7,321.9],[1025.1,317.9],[1024.1,317.1],[1025.5,315],[1023.3,312.2],[1021.8,307.1],[1019.6,307.1],[1019.3,306.4],[1021.1,304.1],[1023.4,304.7],[1024.3,305.9],[1024.8,304.8],[1022.5,302.3],[1020.4,296.8],[1018.3,295.8],[1016.8,297.1],[1013.7,294.8],[1011.4,297.3],[1010.8,296.2],[1008.3,295.3],[1009.5,293.9],[1005.7,293.5],[1006.8,292.5],[1007.4,289.4],[1010.6,288.2],[1007.6,287.1],[1008.2,282.6],[1007.3,280.3],[1002.6,278.2],[1002,279.5],[999.1,275.8],[997.7,277.4],[994.4,277],[994.1,277.9],[989.2,279.6],[986.2,281.8],[984.3,284.8],[982.2,285.2],[982.4,286.5],[979.2,287.8],[978.4,286],[982,284.2],[981.5,283.2],[982.5,281.6],[978.6,281.6],[978.2,280.1],[979.8,279.3],[979.3,277.3],[981.1,276.4],[983.2,271.3],[979.1,266.9],[978.7,268.1],[974.6,267.5],[971.2,273.8],[965.5,276.8],[964.4,278.2],[963.9,281.4],[962.6,283.5],[958,284.6],[955.9,283.1],[954.2,284],[953.4,288.2],[954.7,290.7],[957.7,292.9],[963.4,293.5],[964.6,294.3],[966.3,297.5],[966.1,301],[968.9,302.9],[972.3,302.7],[972.8,300.8],[975.3,298.3],[974.8,297.7],[978,296.3],[985.2,299.8],[987.5,300],[988,299.1],[990.3,300.3],[992.7,300.4],[991.8,303.5],[992.6,304.7],[991.5,305.8],[990,304.6],[988.3,304.6],[982.6,307.9],[980.9,307.7],[981.8,309.5],[980.6,309.8],[980.6,312.5],[979,313.2],[978.2,311.6],[977.1,311.8],[976.7,312.6],[978.3,313.9],[973.3,320.5],[972.3,324.9],[972.7,325.8],[981.4,330.4],[988,342.7],[988.6,346.2],[992.6,348.5],[993.4,350.7],[997.5,354.5],[997.7,355.6],[996.3,355.6],[993.7,354.1],[990.8,354],[987.1,351.7],[983.7,353.3],[988.7,352.9],[989.5,354.5],[996.9,359.4],[999.2,363.4],[996,364.7],[993.2,367],[992.3,369],[989.4,368.7],[987.8,370.1],[989.9,369.5],[991.2,371.2],[995.6,369.5],[999.3,372.8],[1002.5,373.9],[998.8,377.7],[1001.4,376.3],[1002.2,377.7],[1002.4,381.2],[1000.8,380],[999.4,380.2],[998.9,381.3],[1001,383],[999.9,383.3],[1001,384.1],[999.9,386.2],[1001.5,389.7],[999,390.4],[997.9,389.3],[997,392.2],[995.4,392.5],[996.2,393.7],[994.9,396.9],[995.2,398.6],[993.2,401.7],[992.4,406.1],[990.9,406.7],[990.1,404.3],[989.4,405.5],[988.4,404.9],[991.3,409.5],[988.5,412.3],[985.9,411.6],[987.7,413.4],[989.8,412.8],[989.7,417.1],[990.6,419.1],[987.2,418.5],[988.3,420.7],[985.9,421],[985.8,423.8],[983.8,424.8],[984.6,425.7],[984.3,427],[979.9,426.9],[979.5,428.4],[978.2,428.5],[979.7,429.5],[980.2,430.8],[977.4,435],[976.1,435],[975.7,437.6],[974.9,436.3],[973.5,437.7],[972.1,437],[972,439],[970.3,440],[970.9,440.8],[969.8,441.8],[969.5,444.2],[967.8,443.8],[964.9,445.7],[963.3,445.2],[962.3,446.5],[959.9,445.5],[957.4,447.6],[955.7,446.2],[955.2,448.5],[953.5,447.8],[953,448.4],[953.3,450.9],[950.4,449.9],[951.1,448.7],[947.7,445.1],[947.4,442.3],[946.6,442.6],[945.4,444.5],[947.5,447.8],[947.8,451.7],[944.9,453.2],[944.3,451.8],[943.5,454.9],[942.4,454.5],[940.8,456.3],[938.9,454.2],[939.3,456],[938.7,456.6],[935.8,455.5],[933.4,458.6],[928.9,459],[928.9,459.9],[927.2,460.3],[925.7,462.1],[924.4,460.8],[922.8,464.9],[923.1,465.8],[924.5,466],[924.3,467.8],[925.9,469.4],[924.9,471.7],[921.7,471.7],[921.2,470.5],[921.8,470.1],[919,465.2],[919,463],[920.6,459.4],[918.7,458.9],[917.2,457.1],[917.5,458.8],[914.1,459.8],[914.1,458.2],[911.5,457.8],[909.9,455],[909,455],[909.4,457.8],[908,457.1],[907.5,458.6],[904.2,459.2],[901.2,461.4],[901,463.8],[899.6,464.9],[895.8,464.3],[896.6,467.1],[895.2,469.3],[895.5,470.7],[892.6,474.8],[891.3,475.4],[889.2,485.6],[891.6,490.4],[896.7,496.3],[896.7,498.6],[895.7,498.2],[908.3,513.3],[909.8,513.2],[916.6,523.3],[921.4,539.4],[921.4,545.6],[923.2,552.8],[922.2,551.2],[921.4,552.3],[922.2,555],[921.4,554.8],[922,560.1],[921.7,559.1],[921.7,562.1],[920.5,563.5],[920.2,566.2],[918.9,566.5],[914.7,570.5],[913.3,570.9],[912.7,572.8],[906.9,576.3],[904.8,573.5],[904.4,576.2],[902.6,574.8],[901.7,575.5],[902.8,575.8],[903,577.4],[900.6,577.3],[903.3,579.3],[901.9,582],[898.1,578.1],[901.8,584.4],[900.2,585.3],[895.7,580.5],[898.5,584.9],[898.6,587],[893.4,590.2],[890.5,595.2],[887.8,595.5],[888.7,593.9],[888.1,593.3],[888,584.7],[888.4,582.5],[889.9,581.6],[889.3,579.8],[887.5,578.3],[886.4,578.7],[883.1,574.7],[879.9,573.5],[878.3,575.1],[877.7,574.6],[877.3,573.4],[878.6,571],[877,568.3],[875.7,570.7],[874.1,570.8],[873.7,564.9],[869.2,557],[868.8,558],[866.5,555],[866.2,555.6],[862.1,551.8],[859.9,552.6],[855.6,552.2],[855.7,543.9],[852.8,542.5],[848.3,544.8],[849,548],[848.2,551.8],[848.6,557.4],[842.7,577.1],[843.7,588.4],[844.8,588.9],[848.3,588.1],[849.7,595.6],[850.9,597.3],[851.1,596.5],[852.2,599],[854.5,610.2],[853.7,609.6],[853.1,606.8],[852.4,606.7],[852.1,604.3],[851.4,606.2],[853.6,610.6],[854.9,610.8],[858.4,614.1],[862.2,614.1],[864.7,618.3],[869.1,621.5],[870.7,624.9],[876.1,631.3],[878.2,637.7],[877.6,647.4],[878.3,656.4],[881.4,660.2],[882.6,663.6],[885.2,672],[884.4,673.3],[882.8,670.5],[882.9,672.3],[880.5,672.4],[878.8,673.7],[877.8,671.3],[872.8,668],[861.2,656.9],[861.2,652.9],[856.5,645.3],[857.1,644.7],[855.6,640.9],[852.5,621.4],[847.8,614],[848,611.5],[846.6,610.3],[846.9,608.8],[845,608.7],[844.2,606],[842.7,604.9],[842.4,603.1],[840.3,601.3],[839,598.7],[838,598.5],[837.4,600],[836.4,599.5],[835.8,593.7],[839.1,578.5],[838,580.1],[837,573.3],[838.6,570],[838.9,563.5],[839.9,562.1],[839.3,561.5],[838,562],[838.3,556.8],[837.6,556.6],[838.1,555.5],[837,546.8],[833.7,538.1],[833.5,541.6],[833.1,540.9],[832.9,536.2],[831.2,531],[832,531],[830.3,528.8],[829.1,518],[828,516.5],[828.9,510.7],[826.1,511.2],[824.5,505.2],[821.6,502],[822.2,505.9],[821.3,509.3],[818.7,511.4],[816.7,508.6],[817.9,512.1],[813.6,514.9],[810.9,519.7],[810.2,519.3],[810.4,515.7],[809.2,518.6],[807.3,518.7],[806.8,514.8],[806.5,516.4],[805.1,517.8],[805.2,511.3],[803.3,515.7],[801.6,516.6],[803.8,500.2],[800.1,488],[800.6,487.9],[799.2,486.3],[798.8,482.2],[798.1,486.2],[796.3,484.9],[794.5,481.3],[795.1,481],[797.1,482.7],[798.4,480.6],[795.2,477.1],[795.9,475.7],[792.3,474],[791.6,474.3],[791.4,476.2],[790.3,474],[790.7,470.8],[789,472.9],[789.4,471.2],[788,468.9],[788.1,471.7],[784.6,466.5],[782.5,462.5],[780.5,450.4],[780,450.9],[777.2,444.8],[775.3,447.3],[773.3,447.8],[770.6,442.7],[770.2,437.6],[769.9,439.3],[767.7,438.9],[770.2,440.9],[770.3,442.3],[769.4,443.1],[770.1,444.6],[769.3,446.2],[770.8,450.2],[768.1,455.7],[766.8,455.2],[767.8,452.3],[765.9,453.7],[765.5,452.8],[765.9,449.2],[765.1,450],[764.8,454.1],[763,456.4],[762.1,451.1],[762.4,454.9],[761.4,456.9],[759.9,456.2],[758.9,453],[758.8,454.6],[758.1,454.6],[759.1,457.6],[757.9,457.6],[757.5,456.6],[756.7,458.3],[756.5,453.9],[755.7,452.7],[755.4,457.5],[754.4,458],[753.1,456.5],[752.9,457.9],[751.9,457.7],[751.3,457.1],[752.3,452.5],[750.2,450.1],[752,452.7],[750.5,455.8],[748.4,457.6],[744,459.1],[742.3,461.9],[743.3,467.5],[741.7,471.5],[738.9,474.7],[737.9,474.2],[738.4,474.9],[737.7,475.9],[732.8,478],[732.2,477.9],[732.2,475.9],[730.2,477.3],[729.7,479],[731.2,478.1],[731.8,478.7],[726.7,483.9],[721.7,492.6],[718.2,494.9],[714.8,499.8],[708.3,505.2],[707.6,510.8],[703.7,513.3],[700,513.2],[697.7,519.3],[695,517.8],[692.3,519.8],[690.5,526.5],[691.5,532.8],[691.1,535.7],[692.7,543.4],[691.5,540.9],[690.7,542.1],[693,544.7],[692.1,551.8],[689.3,559.3],[688,566.5],[688.9,566.2],[689.2,567],[689.3,577.1],[685.1,577.8],[682.2,585.2],[682.8,587.6],[686,589.1],[682.5,588.3],[678.1,590.1],[676.3,592.4],[675.3,597.8],[671,601.1],[667.3,598.5],[663.3,592.3],[661.4,586.4],[660.8,581.3],[661.8,585.4],[662.5,585.5],[661.6,581.3],[660.6,580.3],[656.6,566],[652.4,558.6],[650.4,553.2],[645.9,532.7],[642.5,526.5],[641.3,523.1],[642.3,523.1],[641.1,521.3],[641.5,520.3],[640.3,519.8],[637.7,511.9],[634,488.9],[634.8,483.6],[633.7,485.5],[633.5,484.4],[633.5,482.1],[634.9,482.3],[633.3,481.4],[632.4,476.5],[634.2,467.8],[633.5,463.1],[632.1,460.5],[632.9,459.5],[632,459.6],[635.9,456.6],[631.5,457.1],[632.7,454.3],[631.3,454.2],[631.6,452.3],[633.5,451.6],[628.7,451.2],[629.6,452],[629.4,453],[627.6,455.8],[628.9,456.8],[629.2,458.8],[627.4,462.7],[619.7,467.1],[617.3,467],[612.8,463.4],[603.9,451],[604.6,449.5],[606.3,451],[613.3,448.1],[615.7,442.7],[614.5,444.3],[612.8,444.2],[609.3,446.1],[606,445.2],[602.8,443.1],[599.8,437.7],[602.6,434.9],[598.4,437.5],[597.9,434.8],[597.5,435.9],[595.6,434.4],[594.1,435.3],[593.9,434.2],[593.3,434.6],[591.4,431.6],[590.4,425.6],[586.9,424.5],[586.9,420.8],[584.9,417.2],[583.3,417.1],[582.6,418.1],[585.2,418.5],[572.3,419.9],[571.3,421.2],[566.8,419],[563,419.5],[562.4,420.9],[556.1,420.4],[553.4,421.7],[552.6,420.8],[550.3,421.8],[547.5,421.1],[546.5,422.1],[540.9,420.2],[539.8,418.6],[538.9,419.9],[531.7,418.2],[528.6,418.8],[526.7,417.4],[519.1,416.4],[515.7,415],[513.9,404.7],[511.7,401.4],[509,400.7],[507.1,401.3],[496.5,407.7],[492.7,405.8],[488.6,405.5],[486.8,403.3],[481.3,399.5],[479.8,396.5],[476.6,394.4],[472.8,393.5],[471.1,391.3],[469.9,385.3],[468.4,383.3],[468.8,381.9],[467.3,381.1],[467.3,378.3],[464.1,373.4],[463.6,370.6],[459.6,372.3],[455.9,369.2],[457.6,368.5],[456.8,367.5],[455.1,368.6],[454.2,372.2],[451.3,373.2],[447.8,372.4],[448.7,376.8],[447.4,376.4],[445.4,378.6],[447.8,379],[452.3,393.7],[452.1,395.4],[455.2,397.8],[454.7,398.3],[456.3,400.9],[461.6,406.2],[460.5,406],[461.8,409.8],[461.2,411.9],[460.3,411.8],[460.6,413.3],[465.3,425.3],[465.4,418.5],[467.6,413.1],[469.7,411.3],[471.7,413.9],[471,417.7],[471.6,422.6],[470,426.5],[468.7,427.1],[469.8,427.9],[468.9,429.8],[471.2,429.9],[472.4,430.7],[472.8,433.2],[474.9,433.6],[479.1,431.8],[487.8,432.6],[490.5,431.6],[492.5,430.5],[495.5,425],[505.1,415],[507,410.8],[509,409.3],[507.7,416.5],[508,422.9],[509.8,428.5],[514,434.1],[522.3,437.2],[524.3,437],[525.7,438.3],[530.5,447.1],[533.5,448.7],[533.2,451.7],[529.6,459.2],[525.8,463.2],[522.3,470.5],[520.3,470.3],[520.6,468.5],[520,468.6],[517.5,472.2],[516.1,478.1],[516.7,485],[508.9,487.8],[505.2,495.8],[498.1,497.3],[496.2,500],[496.3,502.8],[494.5,505.8],[492.2,506.6],[490.6,505.9],[486.7,506.1],[483,508.7],[474.9,511.8],[472.1,514.9],[471.7,520.4],[464.5,524.9],[448.8,531.1],[443.1,537.4],[437.8,537.4],[433,541.5],[428.1,543.6],[419.1,544.9],[414,550.5],[411.7,551],[410.7,550.5],[408.5,552],[405.7,552.7],[402.9,551.2],[401.7,551.7],[399.9,545.7],[400.5,541.2],[399.1,537.8],[398.4,528],[397.9,525.9],[396.4,524.9],[396.7,523.9],[397.4,524.5],[397,520.4],[398.2,516.4],[397.5,509],[395.3,504.9],[394.8,501.6],[390.2,495.6],[387.3,488.6],[384.4,477.3],[379.5,472],[376.8,470.7],[373.8,464.6],[372.7,461.1],[373.3,459],[372.3,455.2],[373.5,447.8],[369.9,436.3],[366.2,431.4],[363.4,430.4],[361.2,424.9],[362,423.5],[361.4,420.1],[349.6,392.3],[346.2,391.3],[345.4,392],[349.9,377],[347.7,379.8],[343.7,392.5],[342,395],[338.9,392.1],[335.7,386.9],[335.3,382.8],[333,377.3],[332.4,372.8],[331.7,373.3],[330.4,376.2],[331.8,379.3],[331.7,383.3],[337.1,393.6],[336.7,396.6],[338.5,400.9],[338.6,406.3],[345.6,428.5],[349.6,434],[347.7,434.2],[347.3,435.6],[347.9,444.2],[349.4,446.3],[351.7,447.5],[355.9,453],[356.2,458.3],[358.3,463.2],[358.2,463.9],[357.5,463.3],[357.3,464.5],[357,473.5],[358.1,487.1],[361.4,489.8],[363.3,493.1],[364,492.7],[366.1,494.9],[369,505.3],[370.4,517.6],[373.7,526],[374.5,522.3],[376.9,527.2],[379.6,528],[381.5,530],[384.4,531.3],[387.8,538.1],[392.3,542.3],[393.3,546.3],[394.3,546.2],[396.3,550],[397.6,550.6],[397.9,549.6],[398.5,550.4],[400.5,555.3],[400.6,558.2],[394.5,563.9],[393.6,563.7],[393.7,564.4],[398.6,563.8],[400.7,566.1],[403.8,572.1],[407.1,575.5],[412.3,575.8],[419.4,571.6],[425.3,572.5],[432.1,568],[437,568.3],[441.4,566.4],[445.3,566.9],[453.7,564.2],[459.2,559.3],[462.8,561],[461.3,566.3],[461.6,573.5],[460.7,575.8],[462,574.6],[463.4,576.4],[462.1,575.9],[459.8,576.9],[458.7,586.6],[452.7,599.8],[450.7,602.3],[449.1,607.6],[445.5,615],[443.9,621.5],[435.1,639.6],[419.5,661.3],[410.4,668.5],[400.8,678.8],[386.9,698.5],[382.2,708.1],[378.2,709.8],[377.6,713.8],[376.3,715.4],[374.4,715.5],[372.9,717],[372.2,723],[370.2,726.5],[367.3,736.2],[365.3,738.3],[362.2,753.4],[362.8,756.2],[368.3,763.6],[366.4,768.9],[366.5,771.8],[367.6,772.1],[367.8,774.2],[366.8,778.8],[368.2,784.2],[369.8,786.9],[370.7,795.5],[376.1,799.3],[378,802.6],[377.1,803.7],[378,804.4],[376.7,809.7],[378,816.9],[377.9,822.1],[378.7,823.6],[377.6,826.8],[378.7,827.3],[379.5,839.4],[380.5,840.4],[380.2,843.8],[381.1,842.6],[381.8,846.5],[380.2,849.9],[380,853.7],[375.9,861.6],[374.4,862.4],[375,863.9],[369.3,869.5],[362.2,872.4],[357.4,875.8],[353.3,880.2],[349.7,888.4],[348.6,887.9],[348.5,889.3],[347.6,889.1],[345.6,890.7],[339.2,899.3],[336.8,898.1],[337.8,899.4],[338,906.2],[340.4,909.6],[343.4,918.4],[344.5,926.1],[345,926.7],[345.3,923.2],[346.1,925.1],[347,932],[346.3,940.6],[347.6,940.8],[347.5,943.3],[344.3,949.3],[332.4,955.6],[328.6,959.5],[327.5,963.2],[329.8,965.8],[330.4,964],[330.8,974.1],[329.8,985.4],[328.5,989.6],[325.1,992.8],[322.4,997.2],[315,1016.6],[305.8,1029.4],[297.2,1038.2],[292.8,1040.5],[288.2,1040.3],[287.3,1041.4],[287.5,1043],[282.8,1042.6],[281.8,1044.5],[273.2,1042.8],[270.2,1043.7],[264.8,1043],[262.7,1043.6],[259.9,1046.5],[254.1,1046.5],[250.9,1047.4],[247.8,1050.5],[242.2,1048.9],[242.2,1047.7],[240.2,1046.3],[238.3,1046.4],[237.1,1043.7],[235.3,1044],[235.5,1046.3],[234.4,1044.7],[234,1040.1],[227.9,1031.4],[228.5,1030.3],[229.7,1030.7],[230.7,1028.3],[228.4,1020.7],[219.4,1007.9],[212.2,993.5],[209.5,989.8],[202.6,983],[198,976.1],[192,960.3],[190.7,953.2],[186.8,944.7],[184.1,932],[184.8,930.3],[183.8,926.7],[173.7,910.8],[163.2,890],[156.7,880.3],[153.9,857.5],[155.7,854.1],[157.8,832.1],[160.1,827.8],[160.6,825.1],[163.8,822.4],[165.6,818.1],[166,806.7],[157.9,785.3],[160.5,781.4],[160.5,778],[155.7,765.8],[155.3,762.9],[150.6,753.9],[156.8,751.2],[155.1,751],[151.9,752.6],[150.2,750.5],[149.4,745.4],[146,737.2],[134.1,720.5],[129,714.6],[131.7,715.5],[128.2,713.5],[125.6,708.5],[127,709.2],[127,708.4],[125.3,707.7],[123.4,702.1],[125.7,705.6],[127.1,704.8],[125.5,704.3],[125.9,702.3],[124.7,702.9],[123.6,702],[120.7,694.4],[121.6,695.6],[122.6,695.4],[125.4,691.8],[125.9,684.3],[126.8,686.3],[129.4,687.5],[131,685.9],[127.4,684.8],[125.6,682],[127,680.8],[128,681.8],[127.9,676.6],[126.2,675.7],[129.6,667.2],[131,654.8],[128.9,649.9],[129.6,649],[128.6,649.1],[128,647.1],[129.5,646.5],[128.7,645.3],[129.1,644.3],[127.5,644.2],[127,645.7],[123.7,643.9],[123.2,638.9],[121.1,637.7],[121.3,639],[120.4,639.2],[120.4,636.8],[119.3,636.9],[118,635],[118.1,638.9],[113,639.3],[112.1,637.9],[111.5,638.9],[110.1,639],[108.5,637.2],[109,639.4],[107.2,640.7],[106,637.1],[106.6,640.9],[104.8,641.2],[104.4,639.8],[104.2,641.2],[101.8,641.6],[101.9,640.3],[101.4,641.8],[100.3,641.8],[96.6,637.9],[95.9,635.9],[95.1,630.5],[96.6,629],[95.3,629.8],[93.8,628.4],[95.9,627.6],[94.9,626.5],[93.2,627.3],[91.4,623.1],[88.1,619.6],[80.3,618.8],[82.5,617],[80.2,617.8],[79.4,619.1],[71,619.9],[63.1,621.8],[61.4,622.9],[60,625.4],[54.5,626],[45.8,631.7],[40.1,633.7],[36,636.7],[32.9,634.9],[26.2,632.9],[28,632.7],[26.9,632],[26.7,630.3],[25.4,632.7],[19.3,630.8],[15.4,631.6],[20,631.7],[13,632.7],[10,631.9],[9.3,632.5],[11.7,632.7],[4.9,634],[-8.4,641.1],[-14.1,638.6],[-20.8,633.6],[-29.4,622.6],[-33.3,620.1],[-33.7,618.4],[-37.1,616],[-40.4,611.7],[-46.1,608.5],[-45.8,604.6],[-47.6,605],[-48.7,603.9],[-49.3,600.4],[-50.8,599.6],[-51.6,597.3],[-51.4,596.7],[-50.1,597.4],[-48.4,595.2],[-50.7,595.7],[-50.7,592.9],[-49.5,592.5],[-51.1,591.3],[-50.9,589.4],[-52,586.7],[-52.9,585.4],[-53.9,585.5],[-53.5,581.3],[-54.6,581.7],[-56.1,579],[-59,577.9],[-60.2,574.6],[-59.8,572.3],[-60.5,573.1],[-61.1,570.6],[-61.9,570.2],[-63.1,571.9],[-63,568.3],[-64.5,569.5],[-64.3,568.2],[-65.6,567.5],[-65.6,564.5],[-62.7,563.5],[-63.8,562.5],[-65.3,563.3],[-65.8,561.5],[-62.3,559.5],[-69.3,561.4],[-69,559.8],[-70.7,560.1],[-72.1,558.6],[-71.2,556.6],[-72.7,557],[-75.1,554.1],[-72.3,552.7],[-73.3,551.6],[-74.8,552.5],[-74.3,544.9],[-73.6,544],[-72.9,543.5],[-72.2,545.3],[-71.1,545.7],[-69.3,545.5],[-69,544.5],[-63.1,543.5],[-68.7,543.8],[-71.2,544.8],[-73,538.9],[-71.7,537.5],[-73.1,537.9],[-75.1,531.1],[-76.4,530.2],[-77.3,531],[-77.8,529.9],[-74.5,528.1],[-68.7,519.5],[-66.4,510.4],[-61.7,500.5],[-60,490.2],[-60,485.2],[-61.7,481.4],[-59.7,479.8],[-60.9,480.3],[-57.5,472.4],[-58.3,468],[-59,467.4],[-59.9,468.1],[-61.2,463.1],[-62.8,466.4],[-63.1,465.8],[-59.5,455],[-53.5,447.8],[-51.1,442.6],[-46.3,435.5],[-48,436.7],[-47,434.9],[-37.2,426],[-34.6,419],[-30.2,411.2],[-21.9,405.4],[-16.4,396.1],[-14,393.5],[-2.4,389.5],[10.7,378.7],[16.7,371.5],[17.8,368.1],[16.9,365.4],[19.5,358.4],[24.9,351.9],[27.1,347.1],[34.6,340.4],[48.6,333.4],[55.1,325.6],[61.4,315.8],[66.4,314.7],[65.7,317.5],[69,321.4],[71,321.8],[76,320.7],[78,321.4],[81.7,319.5],[81.8,322.2],[88.5,322.5],[97.4,316.9],[101.5,315.1],[104.2,315.4],[107.8,312.2],[115.7,308.8],[125.6,308],[128.9,306.2],[132.9,306.1],[135,305.2],[142.1,305.2],[145.3,307.6],[155.1,303.4],[157.8,304.9],[160.2,304.5],[160.3,303.3],[161.8,303.6],[164.8,305.6],[171.7,304.2],[178.9,300.9],[179.9,301.2],[179.3,302.9],[180,301.8],[182.2,302.2],[181.8,306.3],[182.5,306.8],[187.3,303.6],[188,303.5],[188,305.4],[181.8,311.3],[181.6,314.8],[184,317.3],[183.9,321.1],[179.4,326.5],[173.7,331],[173.2,332.6],[174.3,335.8],[177.2,336.1],[176.9,337.8],[178.8,336.7],[180.3,339.9],[179.8,340.4],[183.9,342],[186.8,344.3],[190.2,344.8],[194.3,343.7],[200.4,345.7],[202.6,347.7],[207.2,348.9],[208.1,351.1],[208,356.1],[209.1,358.4],[211.9,360],[216.7,360.5],[223.9,363.3],[231,369.7],[233.6,369.7],[236.1,368.4],[240,364.6],[241.5,361.8],[241.3,354.5],[243.5,350.6],[247.9,347],[256.7,343.4],[260.1,343.7],[266.2,346.6],[265.8,349.4],[266.9,350.6],[270.6,351.2],[272.8,352.6],[278.3,352.9],[280.1,357.3],[285.2,356.5],[291.4,357.9],[299.7,361.6],[303.7,362.1],[307.6,364.3],[314.5,360.3],[316.8,360],[318.4,358.1],[322.4,357],[319.5,358.5],[322.9,358],[323.7,356.6],[326.8,358.1],[329.6,357.2],[331.1,359.2],[329.5,357.8],[328.4,359.7],[330,360.4],[330.5,361.7],[332,360.6],[331.7,359.7],[334.2,361.9],[344.1,360.8],[348.1,357.8],[350.8,353.7],[361.3,330.7],[364.1,327.8],[364.8,321.2],[364,317.9],[366.1,313.8],[365.5,310.8],[368.8,307.4],[368.9,306],[368.1,305],[362.9,308.2],[358.3,305.9],[350,312],[343.2,313.4],[340.4,312],[338.4,308.6],[333.2,305.9],[329,305.5],[326.6,311.2],[325.1,310.8],[320.8,312.3],[317.8,310.6],[316.7,306.9],[315.5,307.3],[312,306],[310.3,307.6],[309.6,307.7],[310.3,306.6],[306.3,307.2],[305.8,306.6],[309.9,305.8],[312,303.9],[304.8,304.4],[305.4,303],[307.1,302.6],[307.2,301.8],[305.3,300.5],[304.7,297.9],[306,297.3],[306.5,294.9],[300.3,292.1],[301.4,291.2],[302.1,288.6],[303,289.4],[303.2,291.5],[303.7,290.7],[306.8,290.4],[305.2,290.1],[304.6,288],[306.7,286.3],[305.4,285.6],[306,284.2],[305.2,282.5],[307.2,280.1],[301.5,280.9],[302.6,277.1],[307.8,272.2],[311.8,271.7],[312.9,272.9],[314.7,272.9],[315.6,272.4],[315,271.4],[316.1,271.1],[316.8,271.4],[316.4,272.5],[323.9,272.3],[322.6,270.9],[324,270],[330.5,269.1],[327.2,268.4],[325.7,267.2],[326.5,264.6],[341.1,265.6],[342.9,263.7],[349.7,259.9],[357.7,257.3],[367.2,257.8],[369.2,256.8],[370.2,257.2],[369.7,258.4],[370.6,259.9],[372.3,260.8],[375.8,260.3],[376.3,262.7],[377.6,264.1],[380.4,263.3],[382.1,264.9],[391,267.3],[398.6,265.7],[404.3,267],[413.1,262.7],[416.2,258.5],[415,250.7],[405.4,244],[398.8,236.7],[395.3,235.5],[393.5,233],[391.1,233.1],[389.5,230.6],[385.9,229],[388.3,227.8],[386.9,227.1],[388,226.6],[390.1,227.9],[393.3,227],[393.4,225.3],[396.3,221.5],[397,221.1],[397.2,222.1],[398.2,220.7],[400.3,220.7],[398,218.1],[396.9,217.9],[396.3,215.9],[401.3,215.7],[401.2,214.4],[407.2,212.4],[407.3,211],[405.9,210.4],[405.1,211.2],[402.5,211.5],[404.2,210.5],[399.9,212.1],[395.6,212.1],[389.9,215.2],[388.4,214.8],[383.1,216],[376.7,220.6],[378.8,219.1],[378.8,217.6],[375.7,219.8],[375.9,224.1],[378.2,227.6],[383.3,226.3],[386,226.9],[384.2,229.8],[380.4,230.3],[377.9,229.5],[374.7,232.1],[370.3,232.8],[365.8,235.8],[363,234.3],[364.8,231.2],[364.7,229.5],[360.9,227.3],[358.7,227.4],[358.2,226.8],[367.2,222],[367,220.7],[365.8,221],[364.5,220],[359.4,220.8],[355.4,219],[356.9,217.7],[354.1,216.6],[359.4,217.3],[361.1,216.1],[357.6,215.9],[356.8,210.9],[357.3,213.4],[356.4,215.8],[354.1,215.7],[354.6,214.7],[353.2,216],[348.9,216.7],[343.5,222.7],[338.9,224.3],[339.1,227.3],[336.8,231.8],[333.1,232.5],[333.9,230.6],[332.4,231.1],[331.1,234.2],[331.6,234.2],[329.4,236.6],[327.1,243.8],[326.2,244.8],[323.9,244.7],[322,246.6],[320.8,250.6],[317.4,253.2],[320,257],[320.5,261.5],[325.9,264.5],[324.7,266.5],[319.3,265.9],[314.4,266.9],[312.1,269.5],[308.3,271.3],[303.4,275.2],[304.2,273],[308.7,270.1],[303.8,270.2],[302.5,268.1],[297.6,266.7],[295,267.9],[293,267.1],[289.8,269.2],[287.5,269],[287.6,272],[289.8,272.9],[290.3,274.5],[287.8,272.6],[286.4,272.8],[287.6,274.8],[287.1,276.2],[285.7,273.8],[284.1,273.4],[284,275.2],[285.2,276.3],[283.3,276],[283.2,273.9],[280.7,272.2],[281.3,270.4],[279,271.3],[277.7,275.6],[281,283.6],[279.6,284.3],[280,282.8],[278.4,282.4],[277.9,283.7],[278.1,285],[278.9,284.9],[274.9,286.5],[279.4,288.4],[281.8,291.4],[283.7,292.1],[283.8,293.4],[282.8,297.7],[279.8,294.4],[276.2,295.8],[276.8,298.3],[278.1,298.7],[278.5,300],[275.9,301],[274.7,299.3],[273.2,299],[274.1,309.5],[271.6,306.2],[268.8,309.2],[268.9,307],[267.5,303.9],[266.5,304.3],[265.5,306.7],[264,303.4],[265.3,300.5],[262.5,295.7],[265.1,292.8],[266.9,293],[268.4,291.6],[275.5,295.1],[275.5,294.2],[277.2,294],[277.6,293],[273,290.5],[272,291.3],[269.6,290.8],[265.9,291.6],[265.3,290.1],[264.8,291.2],[263.5,291],[262.1,286.4],[264.6,286.2],[265,285],[262.5,285.2],[259.8,282.2],[258.3,275.5],[255.6,273.3],[255.4,272.1],[256.4,272.1],[256.1,269.7],[260.6,259.4],[258.2,257.9],[255.7,253.4],[254.8,253.5],[250.9,250.2],[246,248.2],[250.3,249.7],[246,244.8],[242.9,243.4],[240,243.6],[240.1,242.4],[236.3,237.8],[236.1,237],[238.5,236.9],[236.1,233.9],[236.6,229.6],[235.1,227.7],[233.6,227.4],[229.1,231.8],[228.3,229.4],[228.6,226.1],[230.8,224.8],[230.2,223.5],[227.3,223.5],[220,226.4],[219,228.2],[220.3,230.6],[217.7,232.8],[217.2,237.3],[223.4,243.2],[224,251.1],[226.5,255.2],[230,258],[236.9,258.4],[234,261.9],[246.3,269.8],[248.8,273.9],[247.1,277.6],[245.4,276.5],[244.8,273.3],[242.1,273],[240.5,271.2],[238.6,271.6],[233.9,278.2],[237.2,281.7],[236.7,285.3],[232.3,287.1],[230.8,290.8],[226.2,295.2],[223.8,295.3],[223.5,294.4],[226.5,288.9],[229.2,287.5],[229.7,285.8],[228.7,276],[224,273.7],[224.6,271.5],[223.9,269.7],[220.7,270.3],[221.9,269.1],[219.2,268.4],[218.1,264.4],[213.3,264.2],[211,262.3],[206.3,254.8],[204.3,253.6],[203.1,253.9],[203.8,252.6],[201.7,248.9],[200.5,248.6],[201.2,246.5],[201.1,239.8],[196.1,236.4],[192.8,235.5],[185.8,240.4],[180.1,242],[173.8,246.5],[170.2,247.7],[165.8,246.2],[165.6,245.2],[163.9,245],[164.1,244.3],[161.4,244.9],[157.6,243],[150.8,246.6],[148.1,249.8],[148.1,254.8],[147,255.1],[146.6,257.9],[136.3,264],[128.2,266.1],[125.2,268.3],[125.7,269.5],[123.6,270.2],[116.5,277.1],[113.2,281.3],[113.2,285.5],[114.9,287.5],[108.4,291.7],[104.5,296.9],[104.8,298.2],[100.2,298.8],[97.4,300.5],[91.5,306.6],[89.8,305.8],[87,306.9],[75.6,306.9],[72.7,308.9],[68.9,309.7],[66.6,312.5],[64.3,313.5],[61.8,312],[61.5,308],[60.8,307.7],[62.9,305],[61.3,305.8],[59,302.3],[59.4,301.5],[51.5,304.1],[46.4,303],[43.2,303.9],[45.9,300.1],[48.9,290.5],[50.4,290.7],[49.7,289.8],[46.5,290.5],[47,288.5],[49,287.6],[51.8,284.5],[48.1,287.7],[46.4,288.1],[45.9,287.1],[48.5,282.1],[55.2,274.8],[59.8,266.4],[61.6,260.2],[61,259.6],[62.4,258],[61.7,257.9],[62.2,256.5],[64.2,254.9],[63.4,254.8],[64.8,251.6],[63.1,252],[64.6,250.2],[63.2,248.5],[64.3,246.7],[71.8,244.3],[72.3,243.1],[76.9,241.4],[80.5,243.3],[89.2,242.5],[97.5,244.6],[104.3,243.6],[107.6,245],[109.1,244.2],[113.3,245.4],[117.7,244.4],[119.1,243.2],[124.4,234.3],[126,233.1],[125.7,232.5],[124.8,233.3],[129,225.6],[130.2,227],[130.8,230.3],[130.8,226.2],[128.9,224],[130.2,223.8],[131.5,218.8],[127.9,217],[127.2,214.4],[128.3,212.4],[127.6,211.3],[129.2,210.4],[130.9,210.9],[129.7,210.1],[126.1,210],[127.2,208.7],[125.1,208.3],[125.4,207.3],[118.8,205.5],[116,205.6],[115.8,204.4],[114.4,203.8],[117.2,202.6],[116.1,201.6],[118.4,201.5],[115.4,201],[116.1,199.5],[127.3,196.9],[128.6,197.3],[129.7,199.5],[131.7,198.5],[134.4,199.1],[135.5,198.1],[138.9,198.5],[138.2,197.2],[139.7,193.8],[139.8,189.8],[143.7,189.8],[143.4,192.3],[149.5,193],[153.9,191.7],[152.2,191.2],[153.4,189.6],[162.9,186.4],[164.8,185],[166.6,180.9],[168.6,179.3],[181.2,175.5],[186.3,175.6],[181.9,174.3],[184,173.8],[187,174.9],[185.7,173.8],[186.9,173.7],[186.1,172.1],[187.1,171.1],[191.5,168],[195.8,162.9],[197.7,162.7],[201.9,160.2],[210.8,158.8],[212.7,160.1],[212.1,159.4],[214.1,157.1],[217,156.8],[219.4,156.9],[219.6,158.9],[221.1,157.5],[221.8,158.3],[221.4,159.2],[224,155.4],[227.6,155.5],[230.2,157.9],[228.3,155.5],[226.4,155],[227.2,152.3],[225.6,152.1],[228.5,150.1],[227.7,148.1],[229.5,143.9],[229.6,143.2],[227.2,141.8],[231.2,134.1],[234,135],[236.2,133.1],[237.6,132.7],[238,133.4],[239.5,131],[237.9,131],[235.5,133.2],[233.3,133.7],[232.4,133],[236,130.3],[241.3,129.8],[246,126.7],[250.6,125.6],[249.2,126.5],[248.3,129.3],[245.9,131.1],[244.5,134],[247.9,135.3],[246,136.9],[243.7,136.8],[241.1,139.8],[239.3,140],[239.7,140.6],[236,142.7],[235.7,144.4],[233.5,146.2],[234.8,146.5],[234.5,148],[235.8,149.1],[234.1,150.6],[235.9,150.5],[239,151.9],[241,151.4],[238.7,154.3],[241.9,154.8],[251.2,150.7],[253.9,151.1],[255.7,153.3],[257.5,153.2],[257.7,156],[261.2,157.3],[261.7,155.8],[257.8,155.4],[258,153.4],[260.9,155],[273.6,152.1],[276.8,150],[281.8,148.6],[287.4,147.8],[291.2,149],[289.3,148.5],[289.8,151],[290.7,151.5],[294.4,151.3],[298,149.4],[299.6,147.1],[304.6,145.7],[308.9,141.7],[307.6,143.8],[303.7,146.7],[307.3,147],[309.2,143],[309.2,140.2],[311.5,133.9],[318.6,126.8],[324.2,125.7],[326.6,128.7],[326.8,130.4],[328.7,131.3],[334.1,129.2],[335.1,125.2],[338.1,121],[335.3,121.6],[333.5,120.9],[332.8,118.7],[334.2,117.8],[333.1,117.8],[333.1,116.8],[334.3,114.8],[340.5,112.8],[347,112.5],[347.8,111.6],[361.6,113.2],[363.6,110.6],[365,111.2],[370.7,109],[376.3,109.9],[376.8,109.3],[374.7,107.6],[370.7,107.7],[368.7,106.3],[368.2,105.2],[368.9,105.5],[369.4,104.7],[368.7,104.2],[356.1,106.1],[356.9,104.6],[355.2,106],[352.8,105.6],[352.9,106.6],[351,107.1],[342.4,108.9],[336.4,109.1],[333.2,110.3],[334.9,108.9],[333.8,107.5],[330.5,108.8],[332.3,106.3],[326.1,104.8],[326.8,102.2],[330.2,97.8],[329.4,95.1],[330.7,93.5],[330.2,92.2],[331.1,90],[335,88],[334.8,86.9],[339.7,86.2],[339.6,85.3],[342,83.9],[349.3,81.4],[357.1,76.4],[361.5,76.1],[363.6,72.1],[360.3,70.9],[360.6,69.8],[351.6,70.5],[348,69.7],[346.3,71.4],[341.8,72.6],[341.6,73.5],[340.7,73.2],[341,74.4],[337.5,76.4],[338.6,78.6],[332.4,82.5],[317.6,87],[315.3,88.3],[316.4,88.3],[315.9,88.9],[313.8,89.6],[312.4,89.1],[311.8,90.5],[312.4,90.9],[309.6,91.9],[308.4,91.5],[307.9,92.7],[308.8,93.4],[306,95.9],[305.9,97.2],[304.5,96.9],[303.6,97.9],[301.4,104.1],[303.3,105.2],[305.2,104.8],[307.7,107.2],[307.3,107.9],[308.5,108.5],[308.6,110.8],[301.2,113.6],[304.9,113.4],[302.4,115.4],[292.9,118.8],[288.1,118.9],[292,120],[290.2,120.4],[290.1,122],[287.5,125],[287,127.3],[282.5,133.3],[277.4,137.8],[270.9,137.5],[270.3,138.5],[267.9,138.9],[266.3,140],[266,142.4],[264.5,143.4],[256.5,143.3],[258.2,140.7],[256.9,136.5],[258.9,136.7],[258.6,135.4],[259.9,135.3],[260.7,134],[258.8,131.8],[258.5,127.7],[257.8,127.9],[258.2,126],[257.5,125.7],[258.2,123.8],[257.2,122.7],[257.9,121.1],[256.8,120.9],[258.5,116.3],[260.2,115.8],[257.3,114.9],[256.9,113.4],[258,110.7],[252.7,116.2],[250.5,116.5],[249.3,115.4],[249.4,116.5],[239.9,121.4],[232.3,123.5],[229.5,123.4],[229.2,122.5],[227.2,122.9],[228.3,121.7],[225.1,120.8],[223.2,119],[224.9,116.2],[227.3,117.2],[229.4,116.2],[227.6,116.6],[226.8,115.8],[228.1,114.1],[231.9,112.2],[222.8,115.1],[225.6,111.6],[231.8,110.3],[229,110.4],[234.7,106.5],[236.1,106.5],[235,107.9],[239.3,105.4],[233.5,106.6],[224.6,111.6],[226.8,108.4],[229.9,108.1],[227.8,107.6],[227.8,105.9],[231.9,104.1],[228.5,104.5],[229.5,101.7],[240.5,100.9],[241.3,102.3],[241.8,101.3],[245.7,100.5],[244.5,99.8],[245.6,98.9],[242.9,100.8],[240,100.5],[240,99.9],[238.1,101],[230.7,100.6],[231.1,98.9],[233.3,98.6],[231.8,97],[232.5,95.8],[238.5,96.5],[243.1,95.9],[234.2,95.3],[234.9,93.9],[239.2,92.4],[245.2,91.8],[241.7,92.2],[243.8,90.9],[250.3,91.3],[251.6,91],[251,90.4],[254.5,90],[246.5,90.1],[248.6,88.7],[252.9,87.6],[256,87.6],[258.1,89.3],[256.6,87.2],[260.1,86],[259.1,84.9],[260.7,84.2],[264,84.3],[263.6,85.2],[267.3,84.1],[268.3,85.6],[272.9,85.2],[273.3,84.1],[277.7,82.9],[277,82.3],[279,81.6],[276.7,81.7],[275.1,83.1],[269,84.8],[268.3,84.8],[268,83.6],[266.9,83.5],[275.4,78.9],[283,76.4],[280.8,76.7],[282.8,75.3],[287.4,74],[289.1,74.5],[292.3,73],[288.9,74],[287.6,73.4],[293,69.5],[295.2,69.2],[294.3,68.3],[302,67.1],[296.6,67.5],[298.6,65],[303.4,64],[302.1,63.4],[305.4,62.1],[313,61.6],[307.7,61.2],[311.7,59.4],[314.4,60.7],[315.6,59.7],[313.4,59.2],[314.3,58.3],[311,58.8],[313.5,57.1],[316.6,57.2],[315.1,56.7],[319.7,55.6],[320.3,57.6],[321.4,56.3],[321.1,55],[329.1,54.3],[323.5,54],[324.1,53.5],[334.3,50.3],[336.2,48.5],[339.3,49.3],[338.2,48.4],[342.1,47],[345.1,46.8],[343.6,48.8],[348.9,45.9],[348,47.7],[345.5,49.3],[349.8,48.2],[349.2,47.3],[350.4,46.1],[355.1,45.5],[357.5,46.5],[357.3,45.3],[355.3,44.4],[362.9,43.6],[365.5,45.7],[366.3,44.3],[373.2,41.9],[372.7,41.2],[375.3,40.3],[380.9,41.1],[376.9,43],[375,45],[385,40.7],[386.1,41.1],[384.1,43.4],[390.3,41.3],[389.1,40.8],[389.7,40.3],[394.2,40.1],[395.3,40.4],[395,41],[391.9,42],[393.9,42],[392.4,44.3],[397.4,41],[403.6,41.9],[404.1,42.7],[407.6,43.5],[407.4,44.1],[403.3,44.9],[395.3,44.8],[399.3,45.7],[399.3,47],[401.3,47.2],[402.5,46.4],[403.2,47.1],[408.7,47.3],[412,46.7],[412.2,45.9],[417.3,47.1],[416.5,47.8],[412.1,47.6],[413.3,48.5],[419,48.8],[416.5,50.8],[420,49.4],[431.6,50.1],[440.9,52.9],[444,54.8],[449.8,56.5],[451.3,56],[453.8,57.9],[456.8,58.6],[456.9,61.2],[458.1,61.5],[456.4,63.8],[449.2,67],[440.6,68.5],[423.5,66.5],[420.2,65.1],[418.1,65.5],[418.1,64.9],[411.3,63.7],[410,62.7],[410.6,62.3],[405,61.8],[411.1,64.7],[410.9,65.6],[413.2,66.2],[411.2,66.9],[415.2,67.5],[417.9,69.2],[418,70.3],[415,72.7],[416.3,75.3],[416.6,76.7],[415.7,78],[416.4,78.8],[419.8,79.2],[423.1,81.6],[428.9,82.9],[433.1,81],[432.9,79.5],[428.7,79],[426,76.5],[426.1,75.6],[428.6,74.1],[443.8,77.9],[446,76.6],[448.2,76.6],[445.6,73],[446.2,71.4],[456.7,68.1],[461.6,65.7],[467.1,66.3],[469.2,67.3],[468.3,68.1],[471.3,68.8],[471.7,67.5],[474.6,64.8],[474.8,63.2],[474.3,62.2],[471.7,61.3],[475.4,56.9],[475.7,55.4],[471.7,53],[485.4,54.1],[489,57.1],[488.9,57.8],[482.3,58.3],[478.2,60.3],[481.5,61.7],[482.8,63.5],[486.1,64],[492.9,62.9],[495.1,59.3],[500.5,58.7],[500.4,57.5],[502.6,57.6],[519.2,53.8],[521.2,54.8],[523.1,54.1],[521.2,53.4],[529.7,51.2],[533.4,51.2],[529.5,51.7],[530.4,52],[529,53.2],[529.7,54.4],[525.9,55.3],[534.6,55.7],[535.2,54.7],[538.1,53.6],[547.5,53.7],[558.5,51.1],[560,52.6],[558.5,53.3],[558.3,54.3],[561.7,54.8],[562.9,54.2],[562.9,52.8],[566.2,52.7],[568.8,51.2],[565,47.9],[569.3,46.5],[586.9,48.2],[590.7,49.8],[602,51.9],[605.9,53.9],[610.2,54.9],[613.8,51.4],[610.5,51.3],[608.3,49.8],[607.7,48.5],[605.7,47.9],[602.7,47.3],[601.7,48.1],[601.5,46.5],[603.8,45],[604.2,41.7],[601.1,41.2],[602,40],[600.9,39.9],[609.8,36.8],[614.1,31.9],[617.2,30.4],[634,31.8],[632.7,35.1],[628.9,37.9],[633.4,40.5],[633.4,43.2],[632.1,44.1],[632.7,51.3],[638.3,54.1],[635.8,55.8],[635.4,58.2],[632.7,59.3],[628.5,62.8],[625.8,63],[626.8,64.7],[622.2,65.7],[620.3,65.2],[622,64.3],[612.6,64.1],[613.6,65.3],[618,66.4],[629.7,67.3],[631.2,66.9],[631.7,65.5],[639.4,62.8],[641,60.3],[644.8,58.3],[644.7,56.5],[642.7,54.5],[643.7,52.6],[654,51.3],[658.4,54.2],[658.2,58.2],[661.6,59.4],[668,59.3],[660.5,58.3],[660.8,55.8],[662.6,55.4],[660.5,51.7],[651.4,49.8],[644.9,50.6],[639.3,50],[639.9,48.8],[638.2,46.7],[642.2,42.5],[635.5,38],[638.6,35.9],[645.6,34.4],[646.1,33.1],[644.4,31.2],[647.5,31.2],[649.5,33.7],[647.1,35.4],[647,36.1],[648.3,36.9],[647.5,38.5],[659.6,39.4],[663.6,40.7],[667.7,40.3],[665,40.3],[662.9,38.9],[653.3,37.4],[651.1,35.6],[655.6,35],[660.4,36],[662.8,35.4],[658.7,34.2],[662.7,33.3],[669,33.3],[681.2,36.6],[688.9,36.6],[689.6,36.8],[688.3,38],[684.9,38.9],[685.2,41.3],[684.4,42.4],[684.8,43.5],[686.6,40.9],[688.8,40.8],[689.1,42.5],[687.4,44.4],[689.7,45.1],[689.5,44.1],[692.9,42.7],[689.5,39.7],[691.2,36.8],[683.2,33.8],[676.4,32.8],[675.4,31.7],[676.3,30.5],[674,29.2],[674.7,27.6],[707.4,26.1],[708.2,26.4],[702,28.2],[706.9,29.8],[702.8,28.1],[711,26.5],[702.5,24.2],[708.9,23.9],[701.2,22.7],[701.6,22.3],[705.6,22.5],[709.6,21.1],[707.1,20.4],[743.1,17.1],[736.7,17.3],[737,16.6],[750.2,16.4],[752.8,16.6],[750.9,17.4],[755.6,17],[755.2,17.4],[765.8,16],[771.7,16.8],[770.8,17.8],[772.3,17.2],[771.9,16.4],[766.2,15],[780.5,15.2],[776.9,14.7],[777.6,14.1],[776.4,13.4],[784.2,11.1],[791,10.3],[801.8,11.5],[792.8,12.6],[809.4,13.3],[804.9,14.9],[811.5,14.8],[813.5,14],[828.4,14.1],[833.8,15],[833.2,15.4],[836.7,15.4],[838.1,16.4],[837.5,16.7],[840.3,15.9],[844.1,17.5],[842.7,18.7],[836.9,17.6],[844.1,19.2],[840.9,21.1],[826.3,24.1],[826.4,24.8],[818.9,27],[809.1,28.8],[804.5,31.3],[810.9,29.6],[828,28],[832.8,26.8],[826.4,26.5],[827.2,25.9],[833.5,25.3],[839.5,26.9],[843.1,26.6],[842.6,25.8],[844.6,26.3],[846.3,27.2],[845.3,28.1],[847.3,28.6],[847.7,29.6],[846.5,31.1],[849.8,32],[847,31.2],[848.2,30],[847.9,29.2],[849.4,28.6],[847.1,27.9],[856.2,27],[872.7,27.5],[875.5,28],[873.1,28.1],[873.4,29.1],[881,30.4],[896,30.9],[897,30.7],[895.5,30.2],[899,30.5],[900.8,29.3],[898.6,28.2],[898.9,27.1],[904.1,26.7],[910.5,28.1],[913.7,27.7],[915.8,28.7],[917.7,27.7],[929.8,29.7],[927.8,30.8],[931.9,31.7],[928,32.5],[932.8,33],[934.4,34.3],[932.1,34.8],[924.7,33.1],[933,36.4],[934.1,35.6],[935.9,36.5],[932.9,36.9],[939.5,39.7],[948.3,41.6],[951.3,39],[951,37],[952.4,35.5],[959.5,38],[965.1,38.3],[971.7,37.1],[983.4,39.6],[982.5,39.1],[984.7,38.6],[982.3,38.3],[983.2,37.2],[993,37.7],[990.1,35.7],[987.9,35.4],[991.5,34.2],[986.2,34.4],[985.4,33.5],[987.2,32.7],[994.7,32.3],[991.5,31],[992.2,30.8],[1022.9,33.4],[1012.3,33.9],[1014.3,34.3],[1026.3,33.7],[1023.9,35.4],[1023.3,35.4],[1023.7,34.5],[1020.9,34],[1022,35.5],[1018.4,35.5],[1020,36.7],[1024.2,36.1],[1028.4,33.5],[1041,34.3],[1044.9,35.7],[1039.8,36.6],[1050.2,37.9],[1048.2,39.1],[1052.2,38.3],[1055.9,38.8],[1059.8,40.2],[1058.2,40.4],[1062.8,41.2],[1079.8,39.8],[1095.7,40.6],[1104.3,42.9],[1107.5,46.8],[1114.2,47.8],[1117.5,50.6],[1120.2,51.7],[1120.3,53.1],[1119.4,53.8],[1120.6,53.6],[1121.4,51.7],[1118.8,49],[1121,47.7],[1126.2,47.2],[1147.4,48.4],[1151.4,47.1],[1156.4,49.6],[1163,50.7],[1166.3,52.4],[1171.1,52.1],[1172.4,50.9],[1167.1,47.9],[1164.5,47.7],[1165.1,46.4],[1163.6,45],[1180.4,46.6],[1180.5,45.9],[1189.3,46.1],[1194.6,51.1],[42.4,51.2]],[[134.7,67.5],[140.8,66.5],[136.4,68.3],[138.3,68.8],[136.3,70.4],[138.9,70.2],[137.3,71.5],[139.4,71.1],[141.8,71.9],[139.9,72.9],[140.4,73.3],[139.4,74],[139.8,74.7],[135.3,76.8],[133.4,76.8],[130.3,78.9],[115.7,82.5],[108,83.5],[103.8,85.2],[93.3,84.5],[92.4,83.7],[93.5,82.9],[91.7,83.3],[90,82],[80.6,82.7],[81.8,81.1],[82.4,81.7],[85.5,81.2],[90.7,79.2],[86.9,79.6],[91.4,77.6],[87.9,78.2],[87.1,77.6],[88.2,76.9],[87.3,76.5],[78.7,76.3],[92.9,74.5],[93.5,74],[89.4,73.9],[94.6,72.3],[89.3,71.5],[82.7,72.6],[80.1,71.9],[83.7,71.8],[83.7,70.3],[88.1,70.5],[85.6,69.8],[87.5,69.6],[86.9,68.8],[88.9,68.7],[88.4,68.2],[89.7,67.8],[91.3,68.4],[91,69],[93.3,68.7],[92.6,69.7],[93.8,69.5],[94.7,68.5],[92.7,67.6],[95.6,67.3],[92.5,66.8],[94.4,66.2],[96.9,66.2],[100.4,68.7],[98.9,70.5],[97.2,70.6],[98.1,71.5],[97.1,72.2],[97.9,72.5],[97.6,73.5],[101.6,71.2],[103.2,71.6],[107.6,68.3],[109.8,70.3],[112.1,68.4],[115.8,67.8],[117.3,70.5],[118.7,67.9],[120.8,68],[121.9,69.1],[125.4,67.6],[129.2,67.7],[130.2,66.2],[132.2,65.7],[133.7,65.7],[134.7,67.5]],[[201,159.3],[200.2,159.3],[202.9,158.9],[201,159.3]],[[243.2,248.4],[246.7,249.1],[244.3,249.3],[243.2,248.4]],[[247.4,247.2],[241.9,246.4],[247.4,247.2]],[[244.9,245.9],[242.5,245.4],[242.9,244.8],[245.7,245.5],[244.9,245.9]],[[359.6,419.2],[357,417],[357.2,416.1],[359.6,419.2]],[[1039.7,706.4],[1038.8,706.1],[1039.2,704.2],[1039.7,706.4]],[[1177.8,192.9],[1176.6,193.1],[1176.2,192.3],[1176.5,190.1],[1177.8,192.9]],[[482.9,552.4],[486.2,552.1],[488.8,553.3],[485.7,555.3],[482.5,555.8],[479.3,553.5],[481.1,551.6],[482.9,552.4]],[[484.3,430.7],[483.3,430.4],[485,429.1],[484.3,430.7]],[[524.2,472.5],[523.5,472.6],[523.6,471.2],[525.6,467.7],[526,469.4],[524.2,472.5]],[[507.5,403.5],[505.6,405.8],[500.7,406.9],[500.6,406.2],[504.2,404.6],[504.3,403.3],[507.8,402.7],[508.3,403.2],[507.5,403.5]],[[488.9,431.5],[486.6,431.6],[488.2,430.7],[488.9,431.5]],[[391.9,509.2],[392.6,508.3],[393.2,510.7],[390.5,508.5],[391.1,506.2],[391.9,509.2]],[[376.8,520],[378.8,521.2],[375.5,520.8],[375.3,520],[376.3,520.2],[375.3,519.4],[375.5,517.9],[376.6,518.4],[376.8,520]],[[464.5,414.1],[464.2,414.9],[463.5,413.2],[463.5,411],[464.4,410.4],[464.5,414.1]],[[449.7,376.3],[449,376.4],[448.4,374.6],[449.3,372.8],[450.3,374.7],[449.7,376.3]],[[1019.2,622.6],[1021.3,624],[1020.4,624.8],[1019.7,624],[1017.5,624.5],[1017.2,623.3],[1019.2,622.6]],[[960.6,764.5],[954.8,765.8],[951.6,764.1],[952.8,762.3],[961.7,762],[962.5,763.2],[960.6,764.5]],[[1125.8,608.6],[1125.1,607],[1126,605],[1125.8,608.6]],[[1201.6,545.8],[1200.7,544],[1201.9,541.9],[1202.8,542.5],[1201.6,545.8]],[[1152.7,585.9],[1152.2,586.7],[1153,584.9],[1152.7,585.9]],[[1107.3,809.4],[1106.6,806.6],[1107.5,805.8],[1107.3,809.4]],[[1184.6,803],[1183.5,803.3],[1184.1,801.8],[1184.6,803]],[[1137.6,836],[1139,835.8],[1137.6,839.3],[1139.1,840],[1138.9,840.7],[1134.4,840.5],[1135.3,836.7],[1137.3,834.7],[1137.6,836]],[[1133.9,836.2],[1133,836.1],[1133.9,834.5],[1133.9,836.2]],[[1139,810.2],[1138.4,810.9],[1140.7,806.3],[1139,810.2]],[[1136.7,812.6],[1135.4,813.4],[1138,811.1],[1136.7,812.6]],[[1090.1,813.4],[1091.2,814.9],[1086.7,814.6],[1087,813.4],[1088,813.2],[1087.8,811.3],[1089.1,809.8],[1090.1,813.4]],[[1091.6,810.2],[1094.8,809.7],[1096.9,808.2],[1098.8,810.8],[1098.1,812.4],[1093.8,816],[1090.5,812.8],[1089.9,808.2],[1091.6,810.2]],[[986,603.2],[985.6,604],[985.1,601.7],[985.9,601.2],[986,603.2]],[[1007.3,575.3],[1006.4,575.7],[1006.7,573.7],[1008,574.4],[1007.3,575.3]],[[1007.7,557.4],[1008.7,556.8],[1009.5,559],[1007.1,559.1],[1005.9,557],[1006,555.8],[1007.7,557.4]],[[1007.5,562.3],[1006.8,562.5],[1006.4,559.4],[1007.7,560.6],[1007.5,562.3]],[[1029,575.5],[1028.2,576],[1028,574],[1029.3,572.6],[1029,575.5]],[[1035.3,586.4],[1035.2,580.9],[1037.4,575.4],[1039.5,566.9],[1039.8,576.2],[1037.5,579.1],[1035.3,586.4]],[[1044.9,582.8],[1043.1,584.5],[1041.2,584.8],[1039.7,584.5],[1038.7,582.5],[1041.3,579.1],[1042.6,578.8],[1044.6,580.2],[1044.9,582.8]],[[1038.1,588.7],[1037.5,590.1],[1036.4,589.1],[1038.1,588.7]],[[1012.2,631.4],[1011.8,632.3],[1011.2,631.8],[1008.9,633.4],[1011.5,630.6],[1012.2,631.4]],[[1026.5,618.8],[1025.5,618.9],[1024.2,616.8],[1026.1,615.4],[1028.3,616.9],[1026.5,618.8]],[[1056.5,583],[1055.9,582.2],[1056.5,579.9],[1057.4,582.6],[1056.5,583]],[[1053.5,581.4],[1051.8,579.3],[1051.9,577.2],[1053,575.8],[1053.5,581.4]],[[1008,540.5],[1008,541.3],[1006.6,539.6],[1008,540.5]],[[1021.1,542.8],[1022.7,543.6],[1022,546.3],[1020.6,545],[1021.1,542.8]],[[1023.4,555.4],[1022.9,558],[1022.1,555.6],[1022.5,552.8],[1023.6,552.2],[1023.4,555.4]],[[1027.9,555.9],[1026.1,554.6],[1026.3,553.9],[1027.9,554.7],[1027.9,555.9]],[[1032.4,550.1],[1033.2,551.7],[1029.7,547.4],[1032.4,550.1]],[[1036.6,554.3],[1036.7,555.3],[1035.2,552],[1036.6,554.3]],[[1036.3,556.1],[1039.1,559.5],[1039.2,561.8],[1034.4,556.9],[1032.1,560],[1032.2,553],[1036.3,556.1]],[[1040.3,541.8],[1038.9,542.9],[1037.7,541.5],[1038.9,537.1],[1040.6,539.3],[1040.3,541.8]],[[1022.8,537.4],[1020.9,535.5],[1022.8,537.4]],[[1020.8,527.3],[1020.3,531],[1019.3,526.9],[1020.8,527.3]],[[1016.2,486.3],[1015.5,486.8],[1016.3,485.1],[1016.2,486.3]],[[1218.2,738.9],[1217.6,739.2],[1217.1,738.3],[1218,736.9],[1218.2,738.9]],[[1196.7,779.2],[1194.7,778],[1196.7,778.3],[1196.7,779.2]],[[1196.6,780.9],[1193.7,778.6],[1196.6,780.9]],[[1134,695],[1138.1,695.8],[1141.9,699.8],[1141.4,700.6],[1138.2,700.7],[1136.9,696.9],[1136.1,697.5],[1134,695]],[[1134.7,705.1],[1146,707.4],[1140.7,708.4],[1134.8,706],[1134.7,705.1]],[[1130.6,700],[1129.4,699.2],[1130,698.1],[1130.6,700]],[[1159.4,778.2],[1157.1,778.1],[1156.8,777.4],[1158.8,775.9],[1159.4,778.2]],[[1118.9,733.7],[1119.3,734.3],[1117,732.3],[1118.9,733.7]],[[1093.7,706.2],[1094.2,709.2],[1092.8,710.1],[1089.9,709.4],[1088.8,708.1],[1093.7,706.2]],[[1098.9,702.2],[1097.7,702.2],[1096.3,698.6],[1098.1,697.6],[1099.5,698.4],[1098.9,702.2]],[[1098.2,696.4],[1097.6,697.3],[1094.2,698],[1094.8,697],[1098.2,696.4]],[[1097.5,688],[1101.2,689.6],[1101.7,691.1],[1101,691.9],[1098.5,691.6],[1096.4,688.9],[1096.1,689.5],[1098.1,692.5],[1097,692.8],[1096.5,691.2],[1095.4,691.9],[1094.9,690.9],[1092.9,690.3],[1093.9,688.8],[1097.5,688]],[[1087.4,690],[1085.4,687.5],[1087.4,690]],[[1078.5,665.9],[1077.2,666.1],[1076.5,663.2],[1077.4,661.4],[1079.6,660],[1080.3,661.3],[1079.8,664],[1078.5,665.9]],[[1070.6,688.1],[1070.4,686.5],[1070.6,688.1]],[[1069,693.3],[1067.9,693.6],[1068.5,690.8],[1069.3,691.1],[1069,693.3]],[[1069.4,696.4],[1068.2,696.2],[1068.6,694.7],[1069.4,696.4]],[[1071.5,691.4],[1072.4,693],[1072.2,695.4],[1073.9,696.2],[1073,697.5],[1071.9,696.3],[1070.6,696.7],[1070.7,694.9],[1069.4,693.4],[1069.6,691.6],[1070.6,692.4],[1071.5,691.4]],[[1076.1,705.9],[1071.4,706.6],[1070.1,705.1],[1072.1,702.4],[1076.1,705.9]],[[1127.8,749.5],[1127.3,755.8],[1126.6,756.5],[1125.1,756.2],[1122.9,753.3],[1124.1,752.7],[1124.5,750.8],[1123.4,749.5],[1124.5,749.5],[1126.5,746.5],[1127.8,749.5]],[[1125.8,757.3],[1124.2,761.4],[1122.9,762.4],[1121.8,760.9],[1122.3,757.7],[1123,757.5],[1122.5,754.6],[1125.8,757.3]],[[1113.2,751.5],[1112.5,752.5],[1114.9,745.2],[1114.9,748],[1113.2,751.5]],[[1112.2,751],[1111.7,752],[1111.2,751.7],[1110.9,748.4],[1112.2,751]],[[1076.7,727.6],[1074,728.3],[1074.7,726.8],[1077.2,725.9],[1076.7,727.6]],[[1035.8,737],[1035.9,739.9],[1034.8,739.2],[1034,743.3],[1035.7,745.4],[1033.9,746.2],[1032.6,749.1],[1031.2,749],[1030.8,747.1],[1032.3,744.1],[1033.2,737.8],[1035,735.2],[1035.8,737]],[[1031.3,744.8],[1030.7,746],[1028.6,745.9],[1029.3,739.3],[1032,737.8],[1032.4,741.1],[1031.1,743.3],[1031.3,744.8]],[[1026.5,746.6],[1026,746.8],[1024.7,744.6],[1025.6,742.6],[1026.5,743.6],[1026.5,746.6]],[[1036.4,732.3],[1035.1,733.5],[1034.3,731.4],[1036.2,731.1],[1036.4,732.3]],[[1059.2,714.4],[1057.7,710.4],[1058.2,709.3],[1059.2,714.4]],[[1059.1,707.3],[1061.5,707.6],[1054.7,708.9],[1054,707.9],[1059.1,707.3]],[[1050.6,706.4],[1052.4,706.5],[1053.4,708.2],[1046.2,709.6],[1045.5,708],[1046.2,705.9],[1050.6,706.4]],[[1036.6,700.6],[1036.8,703],[1038.4,701.3],[1039.3,702.4],[1039,703.6],[1037.9,704.3],[1037.1,703.5],[1036.3,705.4],[1036.1,702.1],[1034,705.1],[1033.4,703.4],[1034.2,700.7],[1036.6,700.6]],[[1025.9,692.4],[1026,693.4],[1024.2,693.7],[1025,692.4],[1025.9,692.4]],[[1065,644.5],[1064.1,644.1],[1064.9,642.1],[1064.2,641.2],[1064.4,639],[1065.8,641.8],[1065,644.5]],[[1064.3,646.3],[1063.6,644.5],[1064.3,646.3]],[[1055.9,651],[1054.7,650.7],[1054.3,647.8],[1055.9,651]],[[1054,659.4],[1053.9,657.8],[1054,659.4]],[[1014.1,755.8],[1013.7,757.6],[1013.9,750.2],[1014.1,755.8]],[[1095.6,777.5],[1094.8,777.8],[1096.9,775],[1098.2,775.5],[1095.6,777.5]],[[1099.4,774.1],[1097.7,774],[1098.1,770.7],[1102.4,764.6],[1103.1,765.5],[1102.3,766.2],[1102.6,768],[1099.4,774.1]],[[1087.6,773.6],[1086.6,774.5],[1085.9,772],[1087.5,772.1],[1087.6,773.6]],[[1071.5,775.1],[1073.8,775.9],[1073,776.8],[1071.4,776.1],[1071.5,775.1]],[[1063.6,770.5],[1063.6,771.3],[1061.7,772],[1060.8,773.5],[1057.4,772.8],[1055.4,773.9],[1057,770.5],[1058.9,770.9],[1062.1,769.5],[1063.6,770.5]],[[1054.1,775.6],[1053.5,777.4],[1052.9,777],[1054.1,775.6]],[[1035.2,798.7],[1034.5,799.1],[1035.6,797],[1035.2,798.7]],[[1031.1,805.2],[1030.2,805.1],[1030.4,803.6],[1034.7,800.6],[1035,802.4],[1031.1,805.2]],[[1022.9,801.8],[1021.5,801.4],[1023.9,800.3],[1022.9,801.8]],[[1045.6,775.6],[1045.8,776.2],[1049.3,776],[1049.9,777.6],[1044.4,778.8],[1043.7,778.2],[1044.1,776.8],[1045.6,775.6]],[[1043.2,777.6],[1042,779.8],[1040.3,778.9],[1042.9,776.3],[1043.2,777.6]],[[1040.4,777],[1039.2,777.3],[1037.2,780.1],[1034.7,779.8],[1036.8,777.5],[1036.1,777.1],[1037.8,777.2],[1039.2,776.1],[1040.4,777]],[[1035.5,777.9],[1033.1,778.3],[1034.7,776.6],[1035.7,777],[1035.5,777.9]],[[1004.6,782],[1004,782],[1004.6,778.7],[1005.5,779.6],[1004.6,782]],[[972.8,763],[971.6,762.8],[971.7,761.9],[974,762.3],[972.8,763]],[[993.9,644.3],[992.5,644.9],[991.5,643.6],[991.8,642.2],[993.6,642.9],[993.9,644.3]],[[992,652.7],[991,651],[992.1,651.3],[992,652.7]],[[982.1,725.3],[981.7,727.2],[981.3,726.1],[982.1,724.6],[982.1,725.3]],[[981,729.7],[979.3,731.7],[978.8,726.9],[979.6,724],[980.9,723],[981,729.7]],[[928.6,700.7],[926.7,701.8],[926.8,698.6],[928.9,699.2],[928.6,700.7]],[[917.2,648.3],[915.5,648.1],[916.6,646.9],[914.7,645.1],[916.6,642.6],[917.8,645.1],[917.2,648.3]],[[896.9,657.1],[896.3,655],[897.5,655.9],[896.9,657.1]],[[864.6,665.6],[864.7,668.7],[862.9,669.3],[862.2,666.2],[864,665.1],[864.6,665.6]],[[870.4,677.3],[869.2,676.4],[869,673],[870.5,674.7],[870.4,677.3]],[[870.9,672.3],[870.9,673.7],[867.6,671.8],[867.1,670.7],[870.9,672.3]],[[875.2,679.9],[870.9,678.8],[871.4,675.8],[875,678.7],[875.2,679.9]],[[876.3,678.6],[872.6,676.6],[872.8,675.5],[875,676.5],[876.3,678.6]],[[878.6,680.8],[878.1,678.6],[878.6,680.8]],[[883.2,675.3],[884.1,675.4],[883.5,677.3],[882.4,676.4],[883.2,675.3]],[[887.7,674.9],[888.3,676.7],[887.6,679],[886.5,676.7],[885,677.1],[884.9,676.4],[887.7,674.9]],[[888.5,687.4],[887,685.5],[888.5,687.4]],[[889.2,689.9],[889.7,689.5],[891,691],[890.3,691.5],[888.6,690.3],[886.8,690.3],[887.3,687.8],[889.2,689.9]],[[886.8,691.6],[887.7,693],[885.9,695.1],[885.1,693],[886.8,691.6]],[[880.9,691.8],[878.7,691.8],[879.4,690.4],[880.9,691.8]],[[916.5,720.3],[915.2,722.8],[913.7,721.3],[911.7,722.6],[911.3,719.5],[912.2,715.7],[913.6,715.3],[916.6,717.1],[917.1,718.5],[916.5,720.3]],[[830.8,672.2],[834.4,677.5],[833.6,681.9],[832.5,681.6],[831.8,679],[830.2,677.8],[827.6,672.6],[828.9,672.7],[829.8,671.4],[830.8,672.2]],[[869.4,747],[867.6,745.7],[867.7,744.9],[869.5,745.8],[869.4,747]],[[854.2,722.3],[854.5,723.9],[852.5,720.2],[852.5,718],[854.5,720.4],[854.2,722.3]],[[852.5,717.5],[851,718.4],[851,715],[852.5,717.5]],[[849.6,713.2],[847.8,712.3],[847.5,709.8],[848.4,710.2],[849.6,713.2]],[[844.3,707.2],[841.9,705.9],[839.8,700.9],[840.4,698.5],[841.9,697.9],[845.1,705.5],[845.1,706.7],[844.3,707.2]],[[838.7,693.7],[837.4,693.7],[838.4,690.4],[838,687.9],[839.4,690.8],[838.7,693.7]],[[829.6,665.6],[827.8,664.1],[829.3,664.3],[829.6,665.6]],[[822.6,662.6],[817.4,659.4],[816.6,657.5],[817.3,656.6],[822.2,660.9],[822.6,662.6]],[[942,662],[941.3,661.7],[941.5,658.2],[942,662]],[[986.8,610.8],[986.3,611.4],[986.1,609.9],[987.7,608.9],[987.8,610.3],[986.8,610.8]],[[356.5,219.7],[357.3,220.2],[353.5,219.2],[353.4,218.2],[356.5,219.7]],[[329.7,117.5],[327,118.5],[326.7,117.2],[324.8,116.7],[328.8,115.6],[330.1,116.3],[329.7,117.5]],[[528.6,39],[527.7,40.5],[523.9,38.6],[526.6,38.2],[528.6,39]],[[643.7,30.9],[640.8,30.2],[645.3,30],[643.7,30.9]],[[648.1,28.1],[647.3,28.2],[651,27.7],[648.1,28.1]],[[654.7,28.2],[651.1,27.8],[654.7,28.2]],[[659.6,33.7],[655.5,33.6],[659.2,32],[663.4,32.8],[659.6,33.7]],[[669.3,31.6],[664.7,31],[667.4,29.8],[669.4,30.7],[669.3,31.6]],[[883.4,29.8],[880.1,29.7],[883.4,29.8]],[[964.5,26],[959.1,24.4],[964.5,26]],[[982.1,37.7],[977.2,37.6],[982.1,37.7]],[[1180.8,184.6],[1178.5,186.8],[1176.2,184.9],[1178.8,183.7],[1178.9,181.4],[1179.9,180.7],[1180.8,184.6]],[[1169.1,213.7],[1168.3,214.6],[1167.4,214.1],[1170.1,211.5],[1169.1,213.7]],[[1158.3,224.7],[1156.9,225.1],[1157.4,222.9],[1160.4,219.7],[1162,219.7],[1158.3,224.7]],[[1152.1,227.5],[1150.2,228.4],[1148.6,230.4],[1146.9,230.6],[1145.4,234.3],[1143.8,235.7],[1144.6,231.6],[1147.6,228.4],[1147.3,227],[1148.6,228],[1150.4,227.8],[1152.5,225.7],[1153.6,227.1],[1152.1,227.5]],[[1045.1,145.8],[1047,146.2],[1045.3,149.1],[1042.9,147.5],[1041.8,148.1],[1042.4,145],[1045.1,145.8]],[[1040.3,145.7],[1040.1,147.1],[1037.9,146.9],[1040.3,145.7]],[[1144.9,241.6],[1144,241],[1145.9,241.1],[1144.9,241.6]],[[1138.7,234.8],[1141.4,235.3],[1141.3,235.9],[1138.1,238.4],[1136.7,240.7],[1137.1,242.3],[1135.8,240.5],[1138.1,234.8],[1138.7,234.8]],[[1027.5,428],[1027.3,429.7],[1026.6,429.8],[1026.1,428.9],[1027.5,427.3],[1027.5,428]],[[1024.8,430.5],[1023.2,430.4],[1023.7,429.1],[1025,429.6],[1024.8,430.5]],[[1054.4,406.2],[1051.8,408.4],[1051.8,411.3],[1050.7,411.9],[1050.8,408.5],[1052.2,406.8],[1051.7,405.8],[1053.2,406.1],[1054,403.9],[1054.7,404.6],[1054.4,406.2]],[[1058.2,395.4],[1057.4,395.4],[1057.2,393.6],[1058.2,395.4]],[[1060.7,390.5],[1060.2,391.3],[1058.5,390.1],[1062,387.4],[1062.3,388.3],[1060.7,390.5]],[[1065.6,369.9],[1064.3,369.9],[1063.6,368.7],[1064.3,367.9],[1065.8,368.9],[1065.6,369.9]],[[1067.9,368.6],[1067.1,368.1],[1067.8,364.3],[1067.9,368.6]],[[1046,345],[1047.4,345.2],[1048,346.3],[1046.6,346.8],[1046,345]],[[1057.6,350.5],[1056.7,350.3],[1056.5,347.6],[1057.9,347.9],[1057.6,350.5]],[[1104.5,296.4],[1103.6,296.3],[1103.9,295],[1103.1,293.9],[1104.2,291.7],[1104.5,294],[1105.4,294.1],[1104.5,296.4]],[[1088.8,330.3],[1088.2,331.1],[1086.8,330.3],[1088.4,327.8],[1088.8,330.3]],[[1048.9,344.4],[1048.1,343.4],[1048.6,341.6],[1049.4,342.9],[1048.9,344.4]],[[1051.2,340.7],[1050.4,341.2],[1051.5,339.3],[1051.2,340.7]],[[1047.7,331.9],[1047,331.7],[1046.8,330],[1047.8,330.3],[1047.7,331.9]],[[1048,329.7],[1047.1,329.5],[1047,327.2],[1047.8,326.4],[1048,329.7]],[[1070,333.6],[1071.4,334],[1069.8,334.3],[1070,333.6]],[[1042.3,325.3],[1041.7,326],[1040.3,324.7],[1041.3,323.3],[1042.3,325.3]],[[1037.4,325.3],[1037.5,326.2],[1036.1,326],[1035.5,324.6],[1036,324.2],[1037.4,325.3]],[[1027.9,340.7],[1026.5,339.8],[1027.5,338.4],[1031.5,337.8],[1031.7,339.5],[1027.9,340.7]],[[1024.9,329.5],[1023.9,329.2],[1024.6,327.6],[1025.7,328.3],[1024.9,329.5]],[[1019.7,297.2],[1020,298.4],[1018.7,296.4],[1019.7,297.2]],[[998.1,357.7],[995.4,357.2],[992.7,354.6],[998.1,357.7]],[[1003.9,372.9],[1001.8,372.4],[1001.2,371.1],[1003.7,371.9],[1003.9,372.9]],[[992.1,418.4],[991.2,418.7],[991,416.6],[992,417.1],[992.1,418.4]],[[924.5,463.4],[925.5,463.5],[925.5,464.7],[923.7,464.3],[924.5,463.4]],[[902.8,462.1],[901.4,463.4],[901.8,461.6],[902.8,462.1]],[[881.6,576.3],[881.3,580.2],[879.8,576.5],[881.6,576.3]],[[867.9,559.3],[866.9,559.4],[866.7,557.5],[867.9,559.3]],[[882.7,673.6],[881.5,674.4],[880.2,673.7],[881.5,672.4],[882.7,673.6]],[[852.8,631],[852.1,631.1],[852.5,629.1],[853.2,629.7],[852.8,631]],[[849.1,618.4],[849.7,619.6],[848.3,620.6],[847.5,618.9],[849.1,618.4]],[[847.6,617.8],[847.5,615.7],[847.6,617.8]],[[838.8,602.6],[838.3,600.8],[838.8,602.6]],[[837.3,603],[836.5,604.3],[836.6,600.1],[837.5,601],[837.3,603]],[[801.6,614.5],[801.1,615.4],[799.7,612.5],[799.9,610.7],[800.9,610.1],[801.6,614.5]],[[798.5,601.3],[798,601.7],[798.1,599.5],[798.5,601.3]],[[789.7,574.6],[788.7,574.7],[788.5,572.5],[789.7,570.9],[789.7,574.6]],[[791.3,564.1],[789.7,560.5],[790.7,557.1],[791.6,556.8],[791,553.4],[791.8,544.7],[793.4,542.7],[793.5,546.2],[792.1,549.1],[793.1,553.4],[792.1,554.5],[792.2,557.2],[791.3,559.2],[791.3,564.1]],[[834.9,570.3],[835.5,572.6],[833.9,571],[834.9,570.3]],[[835,581.2],[834.5,581.8],[835.8,580],[835,581.2]],[[834.8,564.7],[835.4,561.5],[834.8,564.7]],[[837,560.2],[836.6,558.3],[837.7,559.6],[837,560.2]],[[833.6,562.4],[833.7,563],[833,560.6],[833.6,562.4]],[[837.4,561.9],[837.2,564.1],[836,561.4],[837.4,561.9]],[[835.9,552.8],[836.4,554.1],[835.3,555.6],[835.1,551.9],[835.9,552.8]],[[835,547.5],[835,549.2],[834.6,546.4],[835,547.5]],[[827.8,514.1],[827.1,513.5],[827.4,511.4],[827.8,514.1]],[[803.6,517.3],[803.2,518.3],[802.9,516.8],[804.5,514.6],[803.6,517.3]],[[796.3,488.5],[794.7,486.6],[796.7,486.6],[796.3,488.5]],[[794.2,475.9],[794.5,477.3],[793.6,475.3],[794.2,475.9]],[[790.5,475.5],[790.6,476.5],[789.7,473.9],[790.5,475.5]],[[796.1,479.4],[798,480.7],[797,482.1],[795.6,480],[796.1,479.4]],[[780.8,455.7],[780.5,456.6],[780.6,454.7],[780.8,455.7]],[[781.5,459.1],[780.8,458.8],[781.1,456.8],[781.5,459.1]],[[775,452.2],[774.2,452.9],[774.3,448.6],[775,452.2]],[[778.1,450],[776.9,449.1],[777.2,447.6],[778.1,450]],[[772.2,453],[770.2,453.3],[771.3,450.6],[769.7,445.3],[770.5,445],[772.7,449],[772.2,453]],[[194,41.1],[193.3,41],[200.7,39.4],[194,41.1]],[[307.1,314.4],[306.2,314.2],[306.6,312.1],[310.8,309.6],[309.1,313.1],[307.1,314.4]],[[301.4,318.9],[301,319.4],[300.8,317.6],[302.3,315.5],[301.4,318.9]],[[302,306.8],[304.3,305.1],[305.2,305.4],[302,306.8]],[[292.4,304.5],[291.7,304.9],[291.2,303.5],[292.7,302.3],[292.4,304.5]],[[303.2,296.5],[304.7,297.4],[303.1,298.1],[301.3,297.3],[303.2,296.5]],[[297,299.1],[297.6,298.1],[299.6,297.8],[297,299.1]],[[294.3,306.2],[293.5,306.2],[296,305.1],[294.3,306.2]],[[290,297],[289.6,297.6],[288.3,295],[290,295.6],[290,297]],[[298.8,292.6],[298,293.2],[297.3,292.1],[298.3,291.3],[297.7,289.3],[299,289],[299.9,289.6],[298.8,292.6]],[[303.3,282.2],[304,284.8],[303.3,284.6],[303,285.5],[300.6,284.5],[302.1,283.4],[300.4,284.4],[299.1,283.6],[301.7,281.8],[303.3,282.2]],[[289.9,287.1],[288.8,287.2],[288.9,285.4],[289.9,287.1]],[[297.7,276.1],[296.8,277.7],[296.2,276.9],[294.8,277.3],[295.1,275.9],[297.7,276.1]],[[294.4,270.2],[292.6,269.9],[293.7,268.5],[294.6,269.1],[294.4,270.2]],[[301.8,274.6],[299.7,274.6],[301.7,273.7],[301.8,274.6]],[[-17,383.4],[-18.2,383.9],[-17.2,382],[-14.2,380.2],[-14.9,382.5],[-17,383.4]],[[-22.7,390.9],[-24.1,392.1],[-25.1,391.6],[-22.9,390.4],[-19.7,385.5],[-18.6,385.2],[-20.5,390.1],[-22.7,390.9]],[[409.2,817.7],[409.6,820.6],[407.3,818.7],[409.2,817.7]],[[403.9,820.1],[404.5,820.8],[402.9,820.5],[402.6,819.5],[403.9,820.1]],[[415.2,827.2],[414.3,826.4],[414.3,823.8],[415.4,824.8],[415.2,827.2]],[[401.2,815.8],[399.2,814.2],[399.6,810.2],[400.4,810.5],[401.2,815.8]],[[369.9,773.8],[369.1,773.4],[371.4,770.3],[369.9,773.8]],[[367.7,754.5],[368.4,756.8],[367.7,757.5],[365.2,754.5],[366.1,749.6],[367.7,754.5]],[[440.3,831.3],[439.3,831.6],[439.7,829.7],[440.3,831.3]],[[370.4,740.8],[369.6,746.6],[368.7,745.8],[368.9,741.1],[370.4,740.8]],[[495.5,738.6],[495.6,739.5],[494.3,737.6],[494.9,737.1],[495.5,738.6]],[[121.4,647.5],[122.8,647.5],[123.1,648.9],[120.6,653.3],[118.9,652.1],[121.4,647.5]],[[104.3,686.7],[103.2,687.3],[102.8,685.5],[104.5,683.6],[105,685.4],[104.3,686.7]],[[179.1,335.8],[177.4,335.7],[177.9,334.2],[179.8,334.8],[179.1,335.8]],[[142.1,152.9],[139.2,153.8],[143.2,151.2],[142.1,152.9]],[[143.3,143],[142.1,142.8],[143.6,140.9],[143.3,143]],[[143.2,136.1],[139.6,136.5],[141.6,135],[140.9,134.4],[142.4,133.8],[144,135],[143.2,136.1]],[[139.1,139.3],[138.1,141.4],[136.5,141.8],[137.3,140.4],[135.8,141.1],[139.1,139.3]],[[139.6,140.2],[139.3,139.6],[142.5,137.8],[139.6,140.2]],[[189.6,105.2],[190.7,105.9],[186.7,109.9],[188,107.9],[186.3,107],[188.3,106.6],[187.8,105.5],[189.9,104.7],[189.6,105.2]],[[139.7,159.8],[140.6,159.9],[137.3,161],[137.6,159.3],[139.4,159],[139.7,159.8]],[[176.2,114.6],[175.5,114.6],[177.4,114.1],[176.2,114.6]],[[172.2,116],[173.7,116.6],[170.3,116.5],[171.6,115.2],[172.6,115.5],[172.2,116]],[[162.1,94.1],[162.5,94.5],[160.6,94.5],[162.1,94.1]],[[165.8,93.5],[164,94.2],[163.9,95.3],[162.9,94.4],[162.9,93.1],[165.8,93.5]],[[150,120.9],[146.5,122.9],[147.4,123.1],[147,123.5],[142.1,125.4],[143.9,124.2],[143,123.6],[143.7,122.3],[145.9,122.2],[146.1,121.4],[150.4,119.9],[150,120.9]],[[146.3,127.3],[145.5,128.7],[148,129.2],[145.4,130.8],[145.6,129.6],[144,129.7],[142.2,128],[145.7,126.1],[146.3,127.3]],[[140.6,126],[141,126.4],[140,127.1],[138.3,126.6],[140.6,126]],[[137.6,130.2],[136.9,130.1],[137.1,129.4],[138.6,128.2],[137.6,130.2]],[[105.6,155.1],[103.9,154.6],[105.7,154.4],[105.6,155.1]],[[316.6,106.5],[318,107.2],[316.1,108.4],[314.4,108.3],[314.6,107.1],[316.6,106.5]],[[333,86.6],[334.3,86.6],[333,87.2],[332.4,86.4],[333,86.6]],[[303.9,124.2],[303.1,124.3],[305,123.9],[303.9,124.2]],[[282.3,136.5],[281.5,136.9],[282.5,134.4],[289.3,128.7],[282.3,136.5]],[[269,146.3],[266.7,145.7],[267.9,144.2],[269.7,145.4],[269,146.3]],[[258.2,151.4],[257.8,152.2],[256.5,151.7],[255.8,152.4],[254.6,151.8],[256.9,148.9],[258.4,150],[257.6,150.7],[258.2,151.4]],[[252.8,146.8],[249.9,147.2],[251.4,146],[252.8,146.8]],[[245,147.4],[247.1,148],[246.8,149],[244.7,149.4],[242.5,148.3],[243.3,147],[245,147.4]],[[240.5,148.5],[240.2,147.7],[243.4,145.3],[240.5,148.5]],[[251.6,129.2],[250.5,129.1],[252.6,128.7],[251.6,129.2]],[[225.3,148.2],[227.2,146.1],[226.2,147.3],[227.7,147.4],[225.3,148.2]],[[129.8,222.4],[129.2,223.1],[128.9,221.1],[129.8,222.4]],[[149,181.3],[147.4,182.2],[145.7,181.5],[147.7,180.6],[149,181.3]],[[199.3,249.6],[199.1,250.9],[197.1,250.7],[199.3,249.6]],[[147.4,277.4],[144.7,276.3],[144.9,275.3],[147.5,275.6],[147.4,277.4]],[[124.3,286],[122.6,286.2],[124.1,284.5],[125.8,284.1],[125.9,284.9],[124.3,286]],[[236,230.6],[235.1,230.7],[233.8,229.5],[235.1,228.4],[236,230.6]],[[236.8,236.3],[234.7,233.1],[236.8,236.3]],[[235.6,240],[234.1,237.8],[235.6,240]],[[232.9,233.4],[232.4,230.9],[233.4,228.9],[232.9,233.4]],[[249.3,250.4],[250,251],[247.5,250.2],[249.3,250.4]],[[259.9,291.1],[260.2,294],[258.6,293.7],[258.4,292.5],[257.6,293],[259.7,290.2],[259.9,291.1]],[[260.6,296.5],[261.1,297.4],[259.8,297.9],[258.7,296.1],[259.4,295.4],[260.6,296.5]],[[260.9,288.9],[259.9,289.2],[261.5,286.7],[260.9,288.9]],[[258.5,281.2],[257.1,280.9],[256.2,278.1],[258.2,278],[257.3,279],[258.5,281.2]],[[272.8,311.9],[271.8,311.6],[272.5,310.1],[272.8,311.9]],[[185.9,172.7],[186.3,173.4],[184.1,172.9],[185.9,172.7]],[[1050.2,580.7],[1048.9,578.9],[1050.2,580.7]],[[1055.8,613.1],[1055.7,613.7],[1055.1,610.7],[1055.8,613.1]],[[1055.9,584.9],[1055.8,583.1],[1055.9,584.9]],[[1043.9,564.6],[1042.9,564.6],[1041.8,562.7],[1043,562.5],[1043.9,564.6]],[[1045.8,563.5],[1045.7,564],[1044.7,562.2],[1045.8,563.5]],[[1032.7,779.9],[1032,780.4],[1033,778.9],[1034,779],[1032.7,779.9]],[[989.6,778],[989.2,776],[990.6,775.7],[989.6,778]],[[618.2,65.8],[615.1,64.5],[618.6,64.6],[618.2,65.8]],[[942.6,458.1],[941.9,457.1],[942.4,456.3],[943,456.5],[942.6,458.1]],[[329.8,106.4],[331.1,106.9],[330.3,107.8],[329,107],[329.8,106.4]],[[1023.7,326],[1022.2,324.7],[1022.6,324.2],[1023.7,326]],[[631,767.4],[630.4,768],[629.8,766.2],[630.6,767.6],[630.6,765.7],[631,767.4]],[[359.3,75.2],[357.7,75.3],[360.3,74.9],[359.3,75.2]],[[400.8,46.7],[399.7,46.8],[401.5,46.5],[400.8,46.7]],[[256.9,86],[255.5,85.5],[257.3,85.1],[256.9,86]],[[260.4,83.8],[259.4,83.7],[262.7,83.1],[260.4,83.8]],[[292,69.5],[293.8,69],[292,69.5]],[[292,68.6],[293.6,67.8],[292,68.6]],[[346.7,44.4],[348.1,45.1],[346.3,45.2],[345.9,44.2],[346.7,44.4]],[[368.3,41.3],[364.2,42.7],[360,42.1],[368.3,41.3]],[[351.8,45.1],[349.9,45],[352.4,44.5],[351.8,45.1]],[[380.7,39.5],[383.4,40.1],[378.9,40.1],[380.7,39.5]],[[368.5,42.7],[365.9,44],[364.2,43.5],[368.5,42.7]],[[370.7,42.6],[368.9,42.4],[369.9,41.6],[371.2,42.1],[370.7,42.6]],[[308,55.3],[309.3,55.5],[303.5,56.9],[304.5,56],[308,55.3]],[[301.7,57.6],[300.7,57.9],[303.1,56.6],[301.7,57.6]],[[332.4,47.8],[334.9,48.9],[333.6,50],[326.9,50.8],[332.4,47.8]],[[343.4,45.3],[345.2,45.5],[339.4,47.9],[335.5,47.8],[339.4,46.8],[343.8,44.3],[343.4,45.3]],[[319.5,53.6],[322.6,52],[324.2,52.3],[323.9,53.2],[320.1,54.5],[309.9,55.8],[317.8,53.3],[319.6,50.9],[323.9,49.6],[321.3,51],[321,52.7],[319.5,53.6]],[[317.7,51.5],[318.2,52.4],[316.7,53.3],[312.4,53.1],[317.7,51.5]],[[280.9,76],[278.1,76],[280.1,75.3],[280.9,76]],[[227,106.8],[226,107.6],[227,105.8],[227,106.8]]],"lakes":[[[301.2,113.9],[296.9,114.3],[295.1,113],[290,112.8],[293.6,111.8],[298.1,112.6],[300.8,111.7],[300.2,113.2],[301.2,113.9]],[[378.1,100.4],[379.5,100.2],[381.2,98.4],[383.4,98.2],[385.5,96.6],[393.8,101.1],[395.1,104.5],[394,105.6],[392.8,105.2],[392.9,106.2],[391.4,107.8],[386.7,107.3],[384.8,109.6],[382.3,109.5],[382.9,108],[381.6,105],[380.7,104.5],[381,103],[378.1,100.4]],[[302.9,662.3],[302.2,663.6],[302.2,668],[300.4,670.7],[298.8,671.5],[295.4,677],[295,674.7],[294.2,674],[294.9,672.2],[302.9,662.3]],[[174.7,547.7],[174,548.7],[170.9,549.6],[172.3,546.3],[174.2,546.3],[174.7,547.7]],[[337.6,841],[337.6,842.4],[334.4,838.2],[334,840.4],[333.2,840.9],[331.8,838.6],[332,834.6],[329.6,831.5],[329.4,826.9],[326.6,819.1],[328.6,813.1],[327.1,801.8],[327.6,800.3],[324.5,793.4],[325,790.1],[327.7,792.6],[329.5,795.8],[330.9,803.1],[330.6,807],[333.4,811.1],[333.6,815.5],[331.9,819],[332,821.3],[332.9,823.7],[334.1,834.9],[335.6,835.4],[337.6,841]],[[328.8,689],[329.4,691.2],[326.8,691.8],[326.7,693.3],[324.8,692.8],[323.7,694.2],[324.3,697.5],[322.3,701.4],[322.6,702.4],[321.7,702.7],[322.4,704.3],[320.6,704],[319.8,707],[317.5,708.7],[318.7,708.6],[319.3,709.5],[316.9,710.6],[319.8,711.4],[321.1,710.8],[321.3,712.1],[318.5,715.3],[314.7,714.1],[314.3,716.7],[314.9,718.7],[313.3,720.2],[314.1,717.7],[313.7,715.1],[312.3,714.3],[311.5,715],[309.4,712.6],[307.9,713.8],[308.4,715.2],[307.1,715.4],[307.2,717.7],[306.5,716.8],[305.6,718.1],[304.4,708.8],[306,699.8],[304.8,696.5],[307,691.5],[306.6,689.4],[310.3,687],[311.3,687.2],[312.2,685.3],[312.4,686.7],[314,686.2],[314.7,686.8],[316.1,685.3],[316.5,683.4],[317.9,682.9],[317.7,684],[318.9,684.6],[318.9,685.6],[320.5,684.6],[321,685.8],[322.8,685.7],[323,688.3],[325.3,691.8],[326.4,690.1],[328.8,689]],[[866.9,142.3],[866.8,150],[867.8,153.5],[866.3,155.8],[866.5,157.3],[865.5,157.3],[865.3,155.7],[864.5,155.5],[862.6,158.3],[865,157.9],[865.5,159.6],[862.4,161.1],[862.1,162.5],[860.3,164.2],[855.3,166.1],[853.8,167.8],[850.6,167.9],[850.5,170.9],[848.4,173],[841.3,174.8],[834.8,173],[843.9,171.3],[848.6,166.3],[851.3,164.8],[853,162.6],[852.3,162.2],[852.6,161.6],[856.3,158.9],[856.6,157.5],[859.7,154.6],[863.2,145],[862.9,142],[864.6,140.5],[865.7,140.5],[867.1,141.3],[866.9,142.3]],[[276.4,115.6],[273.7,118.3],[263.5,120.8],[266.1,119.1],[265.6,117.7],[266.4,116.7],[266.5,117.6],[269,115.7],[270.9,116.9],[272,113.7],[277.2,113.9],[275.8,115.6],[276.4,115.6]],[[352.2,561.4],[350,560.2],[350.3,557.4],[350.9,556.3],[352.3,556.8],[353.8,555.9],[354.8,557.9],[352.9,563.1],[352.2,561.4]],[[417.6,99.2],[416.8,100.8],[413.1,102.9],[410.7,101.7],[407.4,101.8],[408.1,100.5],[411.5,101.8],[412.4,100.6],[411.5,99.3],[406.5,96.4],[406.2,95.9],[407.4,96.3],[408,95.4],[405.5,91.6],[408.6,94.4],[409.6,92.5],[409.2,91.3],[411.4,94.6],[411.4,93.5],[413.2,93.9],[414.6,92.6],[413.8,91.5],[410.5,90.8],[409.7,88.9],[416.1,91.5],[416.2,92.6],[414.7,94.7],[417.6,99.2]],[[201.4,165.9],[197.9,168.5],[195.2,167.5],[196.5,165.4],[197.8,165.1],[197.6,163],[200.2,161.9],[199.7,163.4],[201.1,163.6],[200.2,165.2],[201.4,165.9]],[[424.3,122.8],[421.7,123.2],[421.7,121.9],[419.9,121.5],[416.2,118.5],[416.5,117.4],[418.4,119.5],[419,118.9],[421.5,119.6],[421.7,117.3],[420.1,116.8],[418.6,117.4],[418.7,116.8],[420,116.1],[420.1,115.1],[424.9,115],[423.6,115.8],[421.3,115.7],[427,119.9],[425.1,122.7],[424.1,122.1],[424.3,122.8]],[[672,252.1],[666.6,255.8],[662.4,255.7],[657.8,254.4],[657.4,253.5],[667.6,251],[671.6,250.7],[670.7,251.6],[672,252.1]],[[712.2,204.7],[710.5,206.6],[702.1,202.3],[705.2,201.5],[704.3,199.4],[704.7,196.8],[708.9,194.2],[706.9,192],[703.6,190.1],[705.2,190.4],[707.5,189.4],[706.1,191],[710.5,194.2],[705,197.1],[705.9,200.4],[708,200.7],[705.8,201.8],[712.2,204.7]],[[344.6,660.7],[343.7,662.1],[338.3,649.2],[339.1,639],[339.8,639.1],[340.5,637.9],[341,650.6],[342.6,655.6],[344.4,657.2],[344.6,660.7]],[[296.8,151],[299.1,148.8],[301.6,149],[296.8,151]],[[296.6,150.6],[294.6,152],[293.2,151.9],[296.6,150.6]],[[971.1,341.2],[970.5,342.9],[968.5,344],[968.3,343.2],[967.3,343.2],[968.7,342.8],[968,341.5],[965.4,342.4],[966,341.1],[967.4,340.8],[969.9,342.8],[970,341.3],[968.1,340.1],[968.8,340.3],[969.5,338.9],[970.7,339.2],[969.6,337.6],[969.8,336.6],[972.6,339.4],[972,342],[971.1,341.2]],[[816.3,175.5],[815.4,182.1],[813.7,183],[813.5,174.9],[814.4,173.7],[816.3,175.5]],[[762.1,184.6],[761.5,183.6],[765.6,181.6],[769.1,184.7],[764.3,187.1],[762.1,184.6]],[[286,781.2],[282.9,789],[280.4,790.2],[280.1,785.9],[283.8,779.6],[286,781.2]],[[1044.9,229.9],[1044.6,232.9],[1043.4,234.6],[1040.7,232.6],[1038.9,228.5],[1040.1,227.4],[1042.6,227.7],[1044.9,229.9]],[[884.7,554.6],[882.2,553.2],[880.9,550.8],[878.4,549.1],[877.7,545.9],[879.7,546.6],[881.9,551],[883.6,551.5],[884.7,554.6]],[[835.6,306],[834.9,308.4],[830,307.3],[827.5,305],[828.6,304.6],[828.2,302.8],[829.3,302.1],[831.7,302.8],[835.6,306]],[[416.5,335.8],[415.5,333.9],[416.1,329.9],[418.3,334.2],[418.1,335.8],[416.5,335.8]],[[419.9,345.9],[419.1,347.4],[416.9,346.4],[417.5,342.3],[419.9,345.9]],[[357.3,355.4],[356.5,359],[355.6,359.4],[355.9,356.5],[357.3,355.4]],[[355.8,122.2],[358.6,122.6],[359.3,124.2],[357.6,124.4],[356.2,123.5],[355.8,122.2]],[[92.8,576.6],[91.7,581.9],[90.5,576.5],[91.5,573.6],[92.9,574.3],[92.8,576.6]],[[438.5,297.1],[439.3,300.9],[436.3,302.8],[435.5,296.9],[434.5,295.8],[435.5,293.7],[434.3,293.3],[435.1,292.2],[436.9,292.2],[437.5,293],[437,296.5],[438.5,297.1]],[[528.9,259.5],[527.5,260.8],[525.1,261.3],[524,259.9],[523.2,260],[525.1,254.7],[527,255],[528.9,259.5]],[[658.7,147.8],[661.1,147.1],[661.9,147.6],[663.9,146.1],[666.9,147.1],[664.4,148.1],[665.1,149.2],[664.2,149.5],[661.9,148.7],[658.7,148.7],[658.7,147.8]],[[697.3,223.6],[692.3,221],[692,218.8],[692.9,217.5],[694.4,217.7],[696,219.1],[697.3,223.6]],[[930.2,199.1],[929.2,199.1],[928,196.9],[931.4,192.6],[932,194],[934.4,194.9],[932.7,195.1],[930.2,199.1]],[[294.1,807.1],[293,810.2],[291,810.4],[290.2,808.2],[292,805.4],[293.4,804.9],[294.1,807.1]],[[368.7,79.1],[369.6,78.2],[371.5,78.4],[371.9,79.5],[375.3,79.1],[374,80],[376.1,80.7],[372.9,79.8],[370.7,80.8],[368.7,79.1]],[[356.4,122],[355.8,122.2],[355,120.3],[354.6,117.1],[359.1,116.4],[358.6,120],[356.4,122]],[[284.7,705.7],[286,709.7],[283.8,713.3],[282,714.4],[283.3,705.8],[284.7,705.7]],[[286.4,694.8],[285.6,693.7],[287,689.9],[289.3,689.3],[290.1,689.9],[290,691.3],[286.4,694.8]],[[989.4,361.7],[988,362.9],[985.9,362.9],[984.2,360.1],[985,357.7],[985.8,357.3],[987.2,358.4],[987.8,361.6],[989.4,361.7]],[[370.1,195.4],[367.6,194.6],[362.7,190.9],[367.3,192.3],[368.2,190.8],[370.5,194.5],[370.1,195.4]],[[764.5,367.3],[763.9,364.1],[769.2,363.7],[767.2,366.2],[764.5,367.3]],[[352.7,286.6],[354,288],[352.6,289.7],[350.4,287.4],[352,284.1],[352.8,284.7],[352.7,286.6]],[[363.6,102.4],[362.6,101.8],[365.5,101.6],[363.6,102.4]],[[625.9,57.6],[628.3,56.9],[625.9,57.6]],[[414.1,84.9],[416.3,85.3],[412.9,85.4],[412.9,87.4],[411.9,88.8],[412.5,86.1],[410.7,83.6],[409.9,83.8],[411.5,82.6],[413.7,83.5],[414.1,84.9]],[[404.8,85.3],[407.6,85.5],[407.9,86.7],[403.6,86.3],[403.7,85.4],[404.8,85.3]],[[386.8,89.1],[388.6,88.1],[386.9,89.8],[385.9,89.7],[386.8,89.1]],[[384.4,86.3],[384,87.3],[385.1,89.4],[383.5,90.1],[384.3,88.7],[382.9,87.3],[380.6,87],[379.3,85.1],[379.9,84.4],[384.4,86.3]],[[398.3,68.2],[398.5,69.5],[395.2,68.6],[397.2,67.3],[398.3,67.4],[398.3,68.2]],[[404.5,71.8],[405.3,72.7],[399.5,70.2],[402.7,69.7],[404.5,71.8]],[[735.7,258.8],[733.8,258.3],[731.4,259],[731.2,258.3],[732.1,256.4],[735.2,257.3],[735.7,258.8]],[[380.7,121.9],[379.7,122.6],[376.6,121.8],[379.9,120.1],[381.7,120.7],[381.6,122.1],[380.7,121.9]],[[963.3,381.2],[961.7,381.3],[962.3,384.5],[958.8,381.5],[957.5,379.4],[958,375.3],[958.6,375],[959,375.9],[958.4,378.3],[959,380],[960.6,380.3],[960.7,381],[961.4,380.1],[962.7,380.2],[963.3,381.2]],[[944.1,370.6],[945,368.9],[946.3,371.6],[945.3,370.6],[945,371.7],[944.1,370.6]],[[756.1,354.7],[754.3,356.7],[753.2,355.4],[751.4,355.4],[750.5,354.3],[754.5,353.6],[756.1,354.7]],[[767.5,202.6],[765.3,203.8],[764,206.1],[762.4,204.7],[762.2,204],[763.9,203],[764,201.1],[765.3,201.2],[764.9,202.8],[766.5,202.4],[766.3,201.3],[767.5,202.6]],[[186.4,217.7],[182.5,218.3],[180.6,219.7],[182.9,217.5],[184.7,216.9],[186.4,217.7]],[[131.3,148.7],[132.4,149.2],[131.2,150.4],[129.9,150.3],[131.3,148.7]],[[280.8,117.8],[280,119.8],[272.7,125.1],[277.5,119.5],[281.3,117.4],[280.8,117.8]],[[420.1,291.4],[419.3,290.1],[415.7,290],[416.7,288.1],[421.3,287],[422,285.7],[424.9,285.5],[422.1,287.9],[421.8,289],[422.6,290.1],[421.2,291.5],[420.1,291.4]],[[754.6,299.5],[750.7,298.6],[753.6,298.2],[754.8,298.7],[754.6,299.5]],[[291.5,86.5],[294,86.5],[294.5,87.3],[293.1,87.4],[292,89.4],[292.5,87.7],[290.9,86.6],[291.5,86.5]],[[312.6,774.5],[312.7,775],[309.9,773.7],[308.2,773.9],[306.8,770.9],[307.1,770],[308.6,770.1],[312.6,774.5]],[[868.1,490.2],[866.3,491],[865,487.9],[868.1,490.2]],[[977.6,344.9],[976.1,346],[975.1,344.3],[976.2,343.9],[976.5,342.3],[975.8,341.4],[975,342.6],[973.3,342.1],[974.9,342.2],[975.8,340.9],[977.6,344.9]],[[362.6,97.3],[360.9,97.1],[361.6,97.6],[360.9,98.1],[358.7,95.9],[359.8,95.2],[359.3,95.9],[361.8,95.9],[361,94.8],[362.1,95.4],[362.6,97.3]],[[291.6,114],[287.5,115.2],[285,114.3],[291.6,114]],[[364.3,87.5],[363.3,88.4],[362.4,86.5],[363.6,87.1],[364.3,86.7],[363.7,85.9],[365.3,86.1],[364.3,87.5]],[[419.8,107.8],[422,106.8],[424.5,107.3],[424.1,108.4],[419.8,107.8]],[[337.3,727.2],[338.1,724.8],[337.5,728.5],[337.3,727.2]],[[356.3,617.2],[357,617.2],[356.7,618.6],[354.5,622.6],[353.4,623.2],[354.9,620.6],[354.8,618.1],[356.3,617.2]],[[329.3,59.9],[324.8,58.8],[324.5,58.1],[330.5,60.3],[329.3,59.9]],[[260,214.8],[257.8,215.2],[264.6,212.7],[260,214.8]],[[195.3,698.3],[193.5,695.2],[196,695.6],[196.1,698.6],[195.3,698.3]],[[390.3,82.7],[390.7,82.1],[392.6,83],[391.9,83.1],[391.8,84.2],[390.3,82.7]],[[934.6,206.8],[934.2,205.5],[935.2,204.4],[936.1,205.6],[934.6,206.8]],[[711,358],[708.1,357],[710,356.2],[711.9,358],[711,358]],[[737.5,361],[735,364.5],[736.5,359],[737.5,361]],[[678.6,162.7],[678.4,163.7],[677.5,163.7],[676.1,162.3],[677.4,161.2],[678.6,162.7]],[[637.5,161.8],[635.6,160.2],[634.6,160.3],[634.9,159.4],[637.6,159.5],[637.5,161.8]],[[681.1,142.3],[679.7,143.3],[678,143.2],[681.1,142.3]],[[385.8,67],[387.1,67.1],[383.2,68.6],[380.6,68.7],[379.9,67.9],[381.3,68.5],[385.8,67]],[[405.8,65.8],[403.9,66],[404.8,65.6],[404.3,64.6],[402.2,64.1],[403.6,63.3],[406,63.8],[405.8,65.8]],[[769.8,383.3],[768.9,383.2],[766.9,384.7],[766.2,383.8],[767.3,383.5],[767.6,381.3],[765.6,381.5],[767.4,380.6],[768.7,382.7],[770.2,382.8],[770.3,383.6],[769.8,383.3]],[[968.9,357.5],[967.6,356.9],[966.6,358.1],[965.5,358],[964,355.7],[965.4,356.7],[967.1,356.1],[968.9,357.5]],[[437,271.1],[437.3,270.2],[439.7,271.4],[441.3,274.1],[438.6,274.4],[438.3,272.3],[437,271.1]],[[768.3,317.7],[768,318.3],[765.6,317.2],[768.3,317.7]],[[445.6,365.7],[439.8,365.3],[439.1,363.9],[440.2,363.4],[443.3,364.9],[444.9,364.5],[445.6,365.7]],[[773.2,194.5],[770.7,195.6],[766.6,193.2],[769.5,193.1],[773.2,194.5]],[[731,363.3],[730.3,365],[729.6,363.9],[727.7,363.9],[727.1,362.7],[729.8,362.3],[731,363.3]],[[319,670.3],[316.1,671.8],[317.1,672.2],[316.6,672.9],[317.6,672.7],[317.1,674.8],[314.3,672.6],[314.2,673.9],[311.5,672.5],[311.4,671.6],[315.1,671.3],[318.4,669.3],[319,670.3]],[[431.3,110.6],[434.1,111.6],[434,112.4],[432.5,112.3],[430.2,110],[431.3,110.6]],[[209.3,208.2],[207.4,208.3],[205.9,206.1],[209.3,208.2]],[[339.4,99],[334.8,100.5],[339.4,99]],[[816.8,325],[814.6,325.1],[815.5,322.6],[816.8,325]],[[813.6,323.6],[812,325.1],[810.7,323.6],[813.6,323.6]],[[637,259.6],[632.4,260.3],[632.8,258.4],[637,259.6]],[[697,366.2],[695.6,366],[696.4,364],[697,366.2]],[[55.1,616.2],[55.5,615.5],[54.1,616.8],[53.6,619.8],[47.6,614.8],[48.6,614.7],[49.2,615.6],[49.9,614.5],[50.3,615.7],[51.4,615.4],[52.4,616.6],[52.5,614.5],[53.9,613.8],[53.4,613.2],[54.1,612.8],[53.3,610.4],[54.7,609.6],[53.8,607.5],[51.5,607.1],[53.5,606.8],[53,605.8],[48.2,606.7],[52.8,604.6],[51.3,601.5],[50.4,602.2],[50.8,601.4],[49.6,601.3],[49.5,600.3],[47.8,600.8],[49.1,600.1],[46.2,595.2],[45.2,595.2],[45,596],[43.1,594],[40.5,595.2],[43.4,593.3],[44.2,594.2],[45.8,594.2],[45.4,590],[45.6,592.3],[47.2,595.7],[48,593.8],[48.6,595],[47.9,596.9],[50,599.7],[52.3,599.6],[51.2,600.2],[52.7,601.8],[53.4,604.2],[54.2,603.8],[54.4,601.1],[55.2,601],[54.8,599.3],[55.7,598],[54.7,597.3],[55.8,594],[54.9,597.3],[56.3,598.3],[55.3,599.7],[55.9,600.9],[54.6,602.6],[55,603.4],[55.7,602.9],[55.4,607.4],[56,606.8],[55.1,616.2]],[[534.3,229.8],[537.6,223],[541.8,221.5],[541.3,222.5],[539,223.3],[538.5,225.1],[537.1,226.3],[536.9,229.2],[535.9,230.3],[536.3,232],[534.2,235.5],[533.4,235.2],[534.3,229.8]],[[551.9,220.8],[551.7,218.2],[550.6,218.9],[549.1,218],[547.7,218.4],[546.7,217.7],[546.9,216.5],[548.9,215.4],[549.6,217.1],[550,216],[550.8,216.6],[552,215.9],[551,214.6],[552.5,215],[552.2,216.4],[552.9,217.4],[554.5,217.6],[555.8,215.8],[557.3,215.6],[554.9,219.4],[551.9,220.8]],[[675.5,215],[676.2,214.4],[677.3,215.6],[675.9,217.6],[675,218.3],[672.1,218.1],[672,218.9],[665,217.1],[652.7,217.1],[651.7,215.6],[651.3,217.4],[650.6,217],[650,217.8],[648,218],[647,220.6],[643.7,221.5],[644,224.4],[642.4,225.8],[642.5,230.5],[641.8,228.7],[638,225],[638.6,223.9],[638,223.2],[640,221.4],[639.6,219.9],[641.9,219.7],[641.4,219],[642.4,217.8],[644.3,217],[646,214.9],[648.1,214.4],[650.8,215.1],[654.1,214.3],[656.7,214.7],[658.4,215.9],[663.3,216.6],[667.9,215.8],[670.9,217.4],[671.6,215.7],[674.4,214.5],[675.5,215]],[[299.3,780.3],[298.2,779.5],[297.1,780.3],[297.3,779.6],[296.5,779.4],[297.2,775.3],[294.8,772.4],[293.5,766.6],[288.5,760.7],[285.5,753],[286.8,748.5],[284.5,742.4],[285.5,732.2],[284.6,734.8],[283.9,734.2],[284.9,724],[286,724.5],[286.3,729.5],[288.7,735.6],[288.4,740.7],[290,742.3],[289.8,746.9],[291.5,751.1],[289.9,752.9],[289.8,755.2],[291.7,758],[293.4,757.8],[296.4,762.5],[297.3,769.2],[301.9,778.9],[302.4,781.9],[301.1,782.5],[299.3,780.3]],[[377.7,228.1],[375.6,227],[375.8,225],[374.2,223.4],[372.5,223.4],[373.6,222],[372,222.5],[372,221.5],[370.9,221.3],[370.6,222],[368,219.6],[370.6,220.2],[371.3,219.2],[373.6,220.1],[372.8,221.7],[374.7,220.1],[375,222.9],[377.7,228.1]],[[378.5,94.2],[378.2,94.7],[379.5,95.4],[379,96.1],[374.6,97.9],[372,97.5],[372.8,97.8],[369.5,99.5],[371.7,99.5],[372.3,100.2],[371.8,100.5],[366.4,101.5],[366.2,100.8],[368.1,100.6],[363,99.7],[364,97.4],[364.1,98.2],[366.2,97.7],[367,97.2],[366.5,96.4],[368.2,98.4],[370.1,96.8],[373.8,96],[371.8,94.5],[369.1,94.1],[369.2,92.1],[365.9,91.2],[368.7,91.5],[369.9,88.8],[368.6,89.2],[367.4,87.7],[368.4,86],[368.3,84.9],[367.1,84.4],[368.6,84.8],[369.1,86.1],[368,87.3],[368.7,88.1],[370.4,88.6],[370.9,87.6],[374.1,88],[372.7,88.7],[372.6,90.5],[375.6,92.4],[373,91],[371,92],[371.4,90.3],[370.3,90.1],[369.4,91],[370.6,92.2],[369.8,93.2],[373.2,93.5],[374.2,92.4],[375,93.4],[374.5,94.1],[377.5,93.9],[378.4,90.9],[379.9,92.2],[380.4,91],[381.2,91.1],[381.7,92.1],[379.4,93.2],[381.3,94.1],[378.5,94.2]],[[712.2,204.7],[710.5,206.6],[702.1,202.3],[705.2,201.5],[704.3,199.4],[704.7,196.8],[708.9,194.2],[706.9,192],[703.6,190.1],[705.2,190.4],[707.5,189.4],[706.1,191],[710.5,194.2],[705,197.1],[705.9,200.4],[708,200.7],[705.8,201.8],[712.2,204.7]],[[365.4,89.2],[366.2,89.3],[364.8,89.6],[365,90.8],[363.8,91.2],[364.1,91.9],[363.2,91],[360.8,92.8],[362.1,91.7],[360.6,91.3],[360.3,92.5],[359,93.1],[358.2,92.6],[356.8,94.9],[355.1,95.4],[354.5,97.8],[352.8,99.6],[355.6,100.6],[357.3,99.3],[356.2,100.2],[356.3,101.2],[354.6,102.2],[355.2,100.8],[353.4,100],[352.2,101.8],[350.9,101.4],[352.2,100.3],[351.1,98.6],[352.9,97.6],[352.1,96.4],[353.2,96.4],[353.1,95.7],[355.6,94.6],[354.7,94],[355.8,94.1],[358,92.4],[357,90.7],[358.8,90.1],[359.6,88.8],[358.2,87.8],[356.6,88.2],[357.4,87.4],[358.7,86.8],[360,87.5],[361.7,89.8],[360.1,89.5],[359.4,90.7],[358.1,90.8],[358.4,91.9],[359.5,91.5],[359.5,92.4],[360,91.3],[361.9,90.7],[361.9,89.2],[363.8,90.9],[364.2,90.3],[363.3,88.9],[364.1,89.3],[364.7,88.4],[366.3,88.1],[365.4,89.2]],[[391.3,74.2],[392.7,74.7],[397,74],[399.7,76],[397,74.4],[391.8,75.6],[392.9,75],[391.3,74.2]],[[381.3,208.5],[378.8,209.2],[376.6,208.2],[373.6,209.1],[369.1,214],[368.1,214.2],[371.9,209.9],[372.2,208.1],[379.4,207.7],[380.6,205.5],[381.3,208.5]],[[478.3,153.1],[479,149.7],[481.2,149.1],[482.4,146.4],[484.5,145.2],[484.3,142.7],[485.7,144],[486.4,142.3],[486.7,143.4],[488.8,143.5],[499.2,142.7],[500,140],[500,141.6],[502.7,141.1],[499.1,143.1],[497.9,142.7],[497.6,143.7],[495.7,143],[489.3,144.2],[482.8,147.3],[483.7,148.1],[481.7,150.7],[479.5,151.3],[479.4,152.5],[482.1,154.3],[486.9,152.6],[483.2,154.9],[483.9,156.8],[482.5,155.8],[481.8,157.5],[482.8,158.4],[486.9,158.5],[486.6,159],[479.7,160.1],[482.4,159.4],[481.1,158.9],[480.7,154.9],[478.3,153.1]],[[844,662],[841.7,662.6],[840.4,660.5],[842,661.3],[842.2,660.4],[841,658.6],[840,659.4],[839.1,657.2],[841.2,657.8],[844,662]],[[359.7,97.6],[357.7,96.9],[356.8,98.2],[355.8,97.4],[356.5,96.4],[358.4,96.1],[358.4,97],[359.4,96.8],[359.7,97.6]],[[321,447],[319.6,447.1],[317.5,450.3],[316.1,450.8],[311.1,458],[314.5,451.8],[317.3,449],[316.6,447.5],[317.7,448.1],[320.3,445.9],[321.8,446.8],[323.1,446.1],[326.5,440.1],[326.5,438.7],[324.7,438.5],[325.6,437.8],[325.3,437.1],[326.6,437.3],[327.4,433.5],[327.5,441.2],[326.9,441.1],[326.2,442.4],[327.1,444.1],[325.3,443.3],[321.3,448.5],[321,447]],[[348.2,97.4],[345.1,98.8],[344.4,99.5],[345.2,99.9],[343.4,100.3],[345.2,100.8],[345.4,101.7],[342,100.4],[346.4,97.5],[348.9,96.9],[348.2,97.4]],[[341,99],[341.7,100.1],[339.9,99.2],[342.4,98.4],[342,97.5],[343.5,95.9],[345.7,95.2],[345.8,94.5],[344.1,94.2],[344.1,93.5],[345.2,94.1],[346.3,93.4],[345.8,93.9],[347.1,93.9],[346.5,94.6],[347.7,94.2],[347.6,94.8],[348.6,94.8],[348.1,94],[349.4,94.4],[350.3,93.2],[349.5,95.6],[346.2,94.9],[343.5,96.5],[342.9,98.3],[341,99]],[[55.1,616.2],[55.5,615.5],[54.1,616.8],[53.6,619.8],[47.6,614.8],[48.6,614.7],[49.2,615.6],[49.9,614.5],[50.3,615.7],[51.4,615.4],[52.4,616.6],[52.5,614.5],[53.9,613.8],[53.4,613.2],[54.1,612.8],[53.3,610.4],[54.7,609.6],[53.8,607.5],[51.5,607.1],[53.5,606.8],[53,605.8],[48.2,606.7],[52.8,604.6],[51.3,601.5],[50.4,602.2],[50.8,601.4],[49.6,601.3],[49.5,600.3],[47.8,600.8],[49.1,600.1],[46.2,595.2],[45.2,595.2],[45,596],[43.1,594],[40.5,595.2],[43.4,593.3],[44.2,594.2],[45.8,594.2],[45.4,590],[45.6,592.3],[47.2,595.7],[48,593.8],[48.6,595],[47.9,596.9],[50,599.7],[52.3,599.6],[51.2,600.2],[52.7,601.8],[53.4,604.2],[54.2,603.8],[54.4,601.1],[55.2,601],[54.8,599.3],[55.7,598],[54.7,597.3],[55.8,594],[54.9,597.3],[56.3,598.3],[55.3,599.7],[55.9,600.9],[54.6,602.6],[55,603.4],[55.7,602.9],[55.4,607.4],[56,606.8],[55.1,616.2]],[[830.4,157.3],[831.6,157.6],[831.9,158.4],[830,158.2],[830.2,161.5],[828.6,157],[825.8,156.1],[828,155.9],[826,153.2],[826.9,150.5],[825.2,147.1],[826.1,145.3],[822.3,138.3],[819.7,137.5],[816.5,138.6],[816.4,140.4],[819.8,142.3],[819.6,143.4],[820.5,144.3],[819,146.1],[819.9,144.4],[819.3,142.4],[816.3,143.3],[817.3,142.4],[815.7,140.5],[812.1,138.9],[814.8,139],[814.4,136.7],[816,137],[816.1,137.8],[819.1,136.8],[819.3,136.1],[822.7,137.1],[826.5,144.8],[825.9,148.1],[829,153.1],[827.4,151.7],[826.7,153.2],[830.4,157.3]],[[322.8,69.8],[321.5,69.8],[321.8,69],[320,68.4],[322.8,67.7],[323.7,68.6],[322.8,69.8]],[[303,83.2],[301.8,83.2],[300.8,81.9],[301.7,82],[301.7,80.9],[300.7,79.8],[296.9,79.1],[294.3,77.5],[297.2,78.9],[301.8,79.5],[301.8,81.5],[303,83.2]],[[292.2,76.8],[294,77.2],[291.5,77.2],[292.2,76.8]],[[430.7,104.9],[430.9,103.5],[432.5,104.2],[431.5,106.2],[430.7,104.9]],[[396.3,78.8],[395.2,78.6],[397.8,78],[399.2,78.6],[396.3,78.8]],[[408.6,60.1],[405.9,59.7],[408.6,60.1]],[[599.8,264.3],[603,265.6],[600.7,266.2],[599.8,264.3]],[[858.7,90.8],[858.3,89.3],[851.1,86.9],[852.9,86.6],[852.8,85.9],[847.9,85.2],[849.7,85.2],[850.7,84.1],[854,85.7],[854,86.9],[856.3,87.1],[855.3,87.8],[856.8,88.3],[857.4,87.6],[857,85.4],[858,87.3],[860,87.1],[859.6,86.3],[861.2,86.5],[862.7,87.6],[862.1,88.5],[863.9,88.8],[862.5,86.1],[861,85.7],[862.7,85.4],[864.1,87.4],[865.7,88.1],[864.6,89.8],[859.7,88.8],[861.5,87.8],[861.3,86.9],[858.3,88.2],[860.4,90.6],[860.2,92.1],[862.6,92.8],[861,92.8],[862.5,93.6],[860.7,93.7],[861.7,94.6],[860.9,95.1],[854.2,94.2],[851.4,96.4],[851.2,94.7],[853.9,93.6],[859.8,94.7],[859.7,92.1],[857,91.4],[858.7,90.8]],[[1094.3,319.7],[1094.7,318.9],[1095.9,320],[1094,323.4],[1094.3,319.7]],[[763,337.7],[762,339.7],[760.2,338.6],[762.2,338.2],[762.3,336],[763,337.7]],[[758,338.3],[759.9,338.2],[759,340.4],[758,338.3]],[[675,333.7],[677.3,335.6],[678.9,335.8],[677.1,336.3],[675,333.7]],[[610.6,181.3],[612.8,182],[610.5,182.2],[609,183.5],[610.3,185],[608.2,185.6],[606.6,184.9],[607.3,182.8],[610.6,181.3]],[[580.6,165.6],[583.4,163.3],[582.7,165.1],[580.2,166.3],[580.6,165.6]],[[274.6,93.6],[276,92.2],[273.8,95.5],[273.5,94.3],[274.6,93.6]]],"rivers":[{"r":6,"p":[[502.7,141.1],[498.9,142.9],[490.6,143.5],[485,145.6]]},{"r":6,"p":[[516.6,122.1],[515.2,120.4],[515.8,119.3],[514.6,117.5],[514.7,115.5],[511.7,111.8],[511.9,111.1],[521.1,106.6],[527.6,107.6],[531.3,105.6],[533.6,106],[533.7,107.9],[536.2,112.2],[536,113.4],[533.2,114.4],[532.7,115.5],[533,117.6],[531.7,119.4],[533.4,120.3],[532.5,123.2],[529.4,124],[528.5,123.1],[525.8,124.6],[527.2,127.1],[526.5,128.6],[524.2,128.5],[523.3,130.2],[518.5,131.3],[516.8,133.1],[515.3,132.6],[515.6,135.7],[517.4,137.3],[516.1,138.5],[511.4,139.9],[507.9,139],[505.4,139.7],[505.2,141],[502.7,141.1]]},{"r":3,"p":[[1056.2,183.3],[1056.9,185.3],[1056.1,187.8],[1056.9,189.1]]},{"r":2,"p":[[851.7,167.4],[849.9,167.6],[846.4,171.3],[842,171.6]]},{"r":2,"p":[[830.2,161.5],[829.5,157.6],[826.3,152.7],[827.1,150.6],[825.7,148.3],[826.4,145.1],[824.2,140.5],[822,137.8],[819.7,137.3],[815.6,138.2],[814.9,136.5]]},{"r":2,"p":[[817.5,124],[816.5,127.8],[817.1,131.1]]},{"r":6,"p":[[301.7,105.4],[295,107.9]]},{"r":4,"p":[[368.1,214.2],[373.5,208.5],[379.9,208.2],[380.6,205.5]]},{"r":4,"p":[[370.4,194.8],[362.7,190.9]]},{"r":4,"p":[[357.4,177],[356,182.1]]},{"r":6,"p":[[427.3,207.5],[432.5,205.5],[438.4,198.8],[438.6,197.1],[441.4,195.8],[442.1,194],[440.7,193.8],[439.9,191.3]]},{"r":3,"p":[[329.2,561.5],[332.1,566.7]]},{"r":2,"p":[[703.6,190.1],[709.4,194.2],[705.1,196.5],[705.4,202.2],[711.3,206.4]]},{"r":3,"p":[[633.4,327.1],[633.9,330.6],[632.9,332.3]]},{"r":5,"p":[[40.6,595.2],[43.3,593.8],[46.4,594.8]]},{"r":3,"p":[[91.9,582],[91.4,578],[92.8,574]]},{"r":1,"p":[[327.4,433.5],[326.9,440.2],[323.8,445.6],[321.7,447.2],[319.5,446.7],[314,453],[311.1,458]]},{"r":4,"p":[[698.5,147.7],[690.6,152.3],[688.2,155.3]]},{"r":6,"p":[[180.6,219.7],[183.3,217.7],[186.2,218]]},{"r":6,"p":[[-3,612.2],[-3.2,620.6]]},{"r":6,"p":[[286.6,694.5],[287.8,689.4]]},{"r":6,"p":[[302.1,664.4],[294.9,674.6]]},{"r":5,"p":[[385,107.3],[390,104.6],[394,105.6]]},{"r":5,"p":[[74.4,277.3],[79.8,277.7]]},{"r":4,"p":[[753.3,156.5],[753.2,153.8],[748.7,148.7],[748.8,147.1],[755.9,144.2],[757.1,142.6]]},{"r":1,"p":[[316.5,683.4],[316.9,684.8],[313,693.9],[305.2,698.1]]},{"r":6,"p":[[847.9,85.2],[852.4,85.4],[856.8,88.7],[860.9,86.6],[862.2,87.5],[861.8,88.5],[863.3,89.2],[865.7,88.1]]},{"r":3,"p":[[454.9,185.2],[456.4,183.3],[455.7,181.3],[458.5,179.4],[457.9,176.1],[461.8,172.6],[464.4,172.6]]},{"r":3,"p":[[484.3,142.7],[485,145.6],[479.5,150.5],[478.8,152.4],[481.5,155.8],[481.9,158.5],[487,158.7]]},{"r":3,"p":[[451,133.6],[449.6,130.2],[450.5,128.6],[447,128]]},{"r":3,"p":[[439.5,127.4],[437,125.1],[431.4,126.8]]},{"r":5,"p":[[46.4,594.8],[52.5,602.5],[55,608.8],[53.6,619.8]]},{"r":6,"p":[[934.9,382.2],[932.4,384.2],[928.1,382.7]]},{"r":3,"p":[[351,569.4],[349.5,566.8],[351.3,561.8],[350.8,560.7]]},{"r":3,"p":[[352.9,563.1],[356.1,566.8],[361.2,569.4],[361.3,575.1],[360.1,579.1],[354.3,581.8],[351.6,580.1],[350.5,577.7],[345.2,575.5],[342.9,578.9],[338.9,580.5],[336.1,578.9]]},{"r":3,"p":[[384.8,315.1],[389.7,314.9],[393.8,316.8],[397.2,321.2],[400.7,328.9]]},{"r":1,"p":[[307.5,649.1],[305.1,650.3],[302.5,656.2],[303,662.1]]},{"r":4,"p":[[950.1,134.7],[946.7,134],[947.7,128.5],[946.7,126.2],[948.1,125.7],[946.6,123.1],[947.6,121.3],[949.2,120.9],[949.8,118.3],[953.2,116],[952.5,114],[964.9,118.1],[968.1,117.3],[970.3,118.5],[972.9,117.5],[976.2,119.6],[981.5,119.9],[986.8,119],[986.3,117.2],[992.1,116.5],[993.2,115.1],[998.5,113.3],[999,111.6],[1004.3,105.9],[1007.8,106.2],[1005.6,104.2],[1007.3,102.3],[1007.2,100.6],[1005.4,98.7],[1005.8,97.7],[1003.5,97],[1004.9,96.1],[1005.1,93.2],[1001.5,90.4],[998.2,90.6],[989.9,87.4],[986.7,87.6],[985.8,85.9],[973,86.2],[962.9,85]]},{"r":5,"p":[[600.4,304],[598.6,304.5],[597.2,302.3],[595.5,301.6],[594,302.2],[592.3,301],[585.4,300.2],[579.9,297.4],[578.5,295.3],[572.5,290.6],[570.1,286.2],[564.4,282],[561,277.3],[556.9,265.8],[552.5,263.9],[544.9,255.3],[539.6,252],[538.5,245.7]]},{"r":5,"p":[[538.5,245.7],[538.4,243.5],[539.9,241.8],[538.9,239.6],[542.2,238]]},{"r":5,"p":[[538.5,245.7],[538.3,241.7],[535.3,239.8],[533.9,235.5]]},{"r":3,"p":[[1056.9,189.1],[1057.5,190.5],[1055.5,192.4],[1055.2,195.7],[1053.2,197.6],[1049.6,198.1],[1049.1,200.5],[1044.2,201],[1040.1,203.3],[1037.9,203.2],[1035.5,204.6],[1034.6,206.6],[1024.8,206.8],[1022,203.9],[1021.5,201.2],[1019,198.9],[1018.3,196.7],[1015.8,196.5],[1009.7,192.3],[1006.8,192.4],[1003.8,190.5],[997.8,190.3],[995,188.2],[994.6,185.3]]},{"r":3,"p":[[1070.4,174],[1065.1,175.9],[1061.4,180],[1056.4,182],[1056.2,183.3]]},{"r":3,"p":[[1071.4,172.5],[1070.7,166.7],[1064.4,162.1],[1065.3,160.7],[1071.2,161.7]]},{"r":2,"p":[[842,171.6],[830.2,161.5]]},{"r":2,"p":[[814.9,136.5],[814,133.5],[811.3,131.7],[812.5,131.1],[816.6,131.9],[817.1,131.1]]},{"r":2,"p":[[817.5,124],[817.7,120.9],[814.6,117.4]]},{"r":2,"p":[[812.2,116.7],[805.5,117],[802.6,119],[802.9,120.4],[801.9,121],[794.4,118.3],[789.9,120.3],[781.8,120.7],[774.3,119.8],[767.6,122.6],[757.8,122.9]]},{"r":3,"p":[[945.6,159.8],[941.5,161],[938.4,164.7],[942.8,165.9],[944.6,169.7],[941.5,173.8],[938.6,183.7],[940.1,184.8],[940.1,186.5],[935.3,188.4],[932.3,191.2]]},{"r":6,"p":[[341.2,516.7],[337,506],[329.7,498.9]]},{"r":6,"p":[[341.3,516.7],[343.2,528]]},{"r":2,"p":[[821.8,415.9],[821.5,418.8],[820.1,420.9],[820.5,422.1],[818.9,424.8],[820.3,431.2],[818.8,431.9],[816.1,429.8],[814.8,430.1],[812.2,436.9],[811.5,446.5],[812.7,454.9],[808.6,455.3],[807.6,459.6],[804.5,461.9],[803.4,465.9],[807.4,477.8],[807.9,486.8],[807.1,489.5],[809.9,493.8],[812.3,502.1],[812,507.2],[806.8,514.8]]},{"r":6,"p":[[296.8,604.4],[299.5,591.4],[302.3,586.7]]},{"r":1,"p":[[307.5,649.1],[303.8,642.8],[303.6,639.6],[305.9,630.9],[306,626.6],[301.3,614.5]]},{"r":1,"p":[[301.3,614.5],[298.4,611],[296.8,607.1],[294.6,591.9],[296.9,586],[300,585.6],[302.2,586.6]]},{"r":6,"p":[[210.6,606.9],[208,604.3],[206.2,594.9],[204.6,593]]},{"r":6,"p":[[969.7,681.9],[969.8,683.5],[968.1,686.3],[965.8,686.1],[964.7,687],[965.2,688.5],[963.5,692.1],[966.4,695.9],[968.9,694.7],[970.3,696.9],[969.2,707.9],[970,713.4],[969.1,719.7],[966.9,724.4]]},{"r":4,"p":[[149.6,586],[144.1,588.7],[140.1,593.9],[135.5,595.6],[133.4,598.4],[126.5,603.1],[123.7,604.2],[120.8,604.1],[112.9,601.7],[107.6,604.1]]},{"r":6,"p":[[728.6,172.5],[727.1,171.8],[726.1,168.1],[721.7,165.4],[721,166.2],[715,165.8],[713,167]]},{"r":2,"p":[[319.5,238.1],[324.9,234.9],[325.1,232.6]]},{"r":2,"p":[[763.2,430],[763.4,434.8],[767.6,438.9]]},{"r":2,"p":[[763.2,430],[767.3,436.1],[769.9,438.1]]},{"r":2,"p":[[804.1,392.6],[804,394.6],[799.9,397.8],[798.1,402],[795.7,403.9],[781.7,407.9],[776.8,411.2],[768.7,410.8],[765,412.2],[762.3,418.1],[761.9,423.6],[763.2,430]]},{"r":2,"p":[[338.7,228],[337,226.6],[335.7,226.8],[332.5,227.6],[332.9,228.8]]},{"r":2,"p":[[332.9,228.8],[338.3,229]]},{"r":6,"p":[[217.1,691],[213.1,690.7],[212.3,689.4],[210.5,689.1],[202.6,690.4]]},{"r":4,"p":[[161.3,604.3],[165.4,598.6],[165.1,593],[162.5,588.6],[161.8,587.8],[159.5,589.1],[156.7,587.2],[154.7,588.3],[151.8,585.8],[149.6,586]]},{"r":1,"p":[[867.2,385.9],[870.9,386.2],[873.8,384.4],[876.5,385.3],[879.9,383.3],[882.2,384.2],[882,382.3],[884,381.3],[886.5,378.3],[886.7,376.7],[888.4,376.7],[890.3,374.7],[892.3,375.4],[893,374],[894.3,373.8],[899.5,363.7],[907.1,362.3],[912.6,362.2],[919.4,364.3],[923,369.7],[924.9,368.3],[928.3,369.8],[930.2,375.2],[934.2,375.2],[934.4,377.3],[936,377.9]]},{"r":6,"p":[[204.6,593],[201.4,590.8],[193.4,577.3],[190.7,574.5],[187.5,575.4],[179.2,570.3],[178,560.3],[176.5,558.3]]},{"r":6,"p":[[176.5,558.3],[174.7,558.4],[172.3,556],[169.8,555.1],[169.7,554.2]]},{"r":6,"p":[[176.5,558.3],[175.6,557.8],[175.1,553.8],[172.9,548.7]]},{"r":6,"p":[[628.6,360.8],[625.8,366.4],[622.4,370.5],[619.9,379.8],[617.1,382.3]]},{"r":6,"p":[[667.8,349.8],[661.2,345.5],[659.6,341.7],[657.2,339.7],[655.3,339.2],[655.6,340.9],[654.7,341.4],[650.6,340.5],[648.8,341.1],[646.7,345],[643.8,347.4],[637.5,351.3],[634.8,355.1],[630.8,357.3],[628.6,360.8]]},{"r":6,"p":[[744.5,182.9],[738.4,181.6],[732.1,177.5],[731.3,175.7]]},{"r":2,"p":[[264.4,777],[266.8,776.1],[268.5,773],[267.3,771.1],[268.7,763.2],[267.3,748.4]]},{"r":2,"p":[[245.4,679.6],[238.8,673.5],[234.9,667.8],[230.3,664.7],[224.9,664.7],[214.5,666.7],[204.2,671],[198.5,677.8],[195.9,689.3],[191.4,696.4],[186.1,701.2],[183.5,707.8],[180.9,711.5],[180.6,725.3],[178.5,730.4],[175.8,732],[170.1,740.2],[164.9,741.3],[162.6,745.1],[160.6,745.2],[160.6,748.9],[159.4,750.9],[156.8,751.1]]},{"r":6,"p":[[185.5,823.8],[187.1,825.6],[188.4,832.1],[188.1,837.9]]},{"r":6,"p":[[834.7,342.8],[840.6,348.5],[844.3,354.3],[849.3,354.5],[850.6,356.2],[850.1,362.8],[853,369.7],[854.8,379.4],[857.3,379.1],[859,380.2],[863.4,379.4],[865.1,380.2],[864.3,378.6],[865.3,377.2]]},{"r":6,"p":[[1094,837.9],[1093.5,836.4],[1090.7,836.9],[1087.2,830.7]]},{"r":6,"p":[[287.8,103.9],[288,105.1],[292.9,106.2],[292.5,107.5],[293.8,108.2]]},{"r":1,"p":[[322.2,371],[321.8,369.3],[323.5,366.4],[323.9,363.3],[329.2,357.4]]},{"r":2,"p":[[261.1,203.6],[264,206.1],[273,206],[269.8,211.4],[267.6,219.1],[265.6,221.4],[266.6,225.8],[265.9,226.8],[267.4,227.9],[271.4,228],[273.8,229],[273.8,231.1],[275.5,231.9],[275.9,233.1],[280.5,231.9],[284.8,234.4],[288,233],[288.9,233.5],[289.3,234.2],[287.3,235.4],[290.1,238.6],[288.8,240.8],[307.7,241.9],[314,238.5],[323.9,236.9],[325.8,235.5],[324.9,232.2],[327.4,227.2],[328.9,226.4],[332.2,228.3]]},{"r":5,"p":[[380.9,131.8],[382,133],[379.1,137.3],[374.4,138.8],[373.7,141.4],[360.2,146],[357.5,143],[352.7,141.7],[351.9,140.2],[343.4,139.5],[342.6,136.1],[340.8,134.2],[336.4,134.1],[332,131.9],[331.5,130.6]]},{"r":4,"p":[[396.2,290.8],[398.8,291.4],[399.8,295.6],[401,296.3],[410.7,297.4],[410.7,299.6],[413.3,301.1],[414,303.6]]},{"r":6,"p":[[1175.5,740.3],[1175.5,743],[1171.5,749.1],[1172.2,759.9],[1169,765],[1167.4,764.5],[1165.1,766],[1164.7,765.1],[1162.4,765.4]]},{"r":2,"p":[[795.3,379.5],[798.8,377.3],[801,373.8],[802.5,374.7],[802.9,378.5],[799.9,381.7],[799,384.1],[801.4,387.5],[801.1,390.6],[804.1,392.6]]},{"r":4,"p":[[388.8,139.7],[389.4,141],[387,142.6],[384.5,147.2]]},{"r":6,"p":[[302.1,193.3],[304.2,191.6],[307.9,190.8],[311.1,191.9],[312.1,193.5],[320.7,198.9],[325,200.1],[326.7,199.1],[330.9,199.1],[339.3,205],[339,211.6],[340.1,211.8],[339.8,213],[344.8,218.7]]},{"r":4,"p":[[361.1,216.1],[368.1,214.2]]},{"r":4,"p":[[380.6,205.5],[381.8,200.7],[370.4,194.8]]},{"r":4,"p":[[384.5,147.2],[382,146.5],[378.4,148.9],[375.4,148.3],[368.5,149.2],[364.1,151],[363.1,155.2],[361.6,157.1],[361.4,160],[358.4,162.8],[359.2,167.2],[361.1,170.6],[358.7,173.3],[357.4,177]]},{"r":6,"p":[[427.3,207.5],[419.6,207.5],[413.2,210.8],[407.5,211.8]]},{"r":6,"p":[[439.9,191.3],[436.6,192.8],[434.6,190.6],[425.2,190.6],[424.9,189.3],[423,188.6],[422.8,187.5],[421.4,187.5],[420.8,186.1],[417.7,186.2],[418.4,183.7],[417,181],[417.5,179.2],[413.5,178.6],[414.5,177.3],[413.7,173.8],[415.2,170.4]]},{"r":6,"p":[[415.2,170.4],[414.6,167],[417.5,161.4],[417.8,158.8],[414.7,156.4],[413.9,153.9]]},{"r":2,"p":[[200.9,203.7],[203.7,204.7],[219.6,198.3],[226.5,197.3],[229.5,195.3],[232.4,196.2]]},{"r":2,"p":[[261.1,203.6],[260.2,202.7],[256.7,202.3],[255.4,200.8],[251.3,200.5],[247.7,202.4],[244,202.2],[232.4,196.1]]},{"r":6,"p":[[235.5,212],[246.4,209.3],[246.7,215.1],[253.3,217.9],[255.9,221.5],[258.8,223.4],[261.9,223.6],[265.9,225.4]]},{"r":6,"p":[[103.9,258.1],[106.2,259.3],[106.2,261.1],[104.9,261.8],[101.8,261.9],[95.4,260.2],[85,262.4],[79.2,261.6],[72.4,266],[70.4,264.9],[61.7,265.8],[60.2,265.2]]},{"r":5,"p":[[98.4,248.2],[99.3,249.9],[101.9,249.2],[105.7,250.5],[107.4,252.7],[111.4,253.9],[119.6,263.8],[123.9,262.9],[124.1,264.3],[125.7,265.1],[123.9,268.5],[126.1,269.2]]},{"r":1,"p":[[302.2,586.6],[305.3,587.2],[309.6,582.3],[311.6,578.9],[310.5,575.1],[315.1,568.7],[317.3,548.5],[313.3,533],[315.9,525.9],[316.7,520.6]]},{"r":3,"p":[[336.1,578.9],[334.7,574.4],[335,568.3],[332.1,566.7]]},{"r":3,"p":[[329.2,561.5],[329.1,555.9],[327.8,553.5],[326.4,545.8],[324.6,544.5],[324,542.4],[324.8,536.7],[324.3,534.3],[321.4,525.6],[316.7,520.6]]},{"r":5,"p":[[258.3,181.3],[259.3,184],[258,186.2],[253.9,186.8],[253.3,185.8],[250.5,185.2],[247.7,182.4],[249.4,180.8],[249.5,179.4],[246.2,177.6],[245.1,174.8]]},{"r":5,"p":[[245.1,174.8],[243.4,171.8],[239.7,171.6],[237.4,169.9],[240.5,167],[241.7,163.1],[235.3,159.4],[231.7,158.9]]},{"r":2,"p":[[717.2,204.2],[711.3,206.4]]},{"r":2,"p":[[703.6,190.1],[695.3,185.3],[683.9,184],[670,179.9],[667.4,176],[664.4,174.1],[663.2,171.5],[660.7,169.6],[658.6,164.5],[651.5,160.1],[648.1,156.7],[647.7,154.5]]},{"r":2,"p":[[751.5,207.1],[751.2,209],[745.8,212.8],[733,209.1],[725.1,205.2],[717.2,204.2]]},{"r":3,"p":[[430.2,359.6],[437.4,363.6],[444.8,362.9]]},{"r":3,"p":[[400.7,328.9],[406.9,328.2],[408.8,330.2],[410.6,329.9],[410.4,332],[411.5,334.4],[412.7,334.4],[413.5,337.2],[418.9,339.1],[422.1,342.4],[423.7,356.2],[425.2,357.9],[430.2,359.6]]},{"r":3,"p":[[390.5,287],[388.1,287.9],[387.3,289.5],[392,291.5],[392.9,293.7],[389.1,298.1],[382.3,300.5],[381.5,303.1],[382.3,305.8]]},{"r":3,"p":[[411.6,274.2],[410.5,275.7],[402.1,276.9],[402.3,278.8],[401.3,279.9],[396.4,278.9],[389.5,281.1],[388.9,282],[390.7,284.5]]},{"r":6,"p":[[951.7,426.1],[953.9,424.3],[955.6,415.5],[954,413.6],[953.9,410.5],[951.7,406.6],[953.5,404.3],[953.7,397.5],[958,389.4],[957.7,379.8]]},{"r":3,"p":[[760.6,447.6],[761.4,456.9]]},{"r":3,"p":[[753.8,443.8],[751.4,451.7]]},{"r":3,"p":[[753.8,443.8],[756.8,445.1],[758.9,453]]},{"r":3,"p":[[766.1,437.7],[766.7,441],[769.3,446.2]]},{"r":3,"p":[[758.5,433.4],[762.5,439.1],[766,446.9],[765.9,449.2]]},{"r":3,"p":[[752.9,429.4],[756.7,434.8],[756.1,438.2],[757.9,440.2],[760.6,447.6]]},{"r":3,"p":[[752.9,429.4],[758.5,433.4]]},{"r":3,"p":[[749,424.9],[751.7,430.9],[751.5,436.4],[752.8,438.2],[753.8,443.8]]},{"r":3,"p":[[686,363.7],[685.3,367.1],[683.3,367.4],[681.6,369.6],[674.5,371.6],[672.7,377.6],[673.3,383.7],[676,391.1],[684.3,397],[693.2,411.5],[696.8,413],[699.4,416.5],[702.9,418.1],[704,419.9],[707.6,421.2],[710.4,421.6],[712.4,419.6],[712.5,417.9],[715,418.6],[715.8,417.1],[717.8,417.8],[720.1,415.7],[725.1,415.5],[736,420],[738.5,418.5],[739.3,420.3],[743.5,420.4],[745.2,419.1],[747.8,421.1],[749,424.9]]},{"r":6,"p":[[138.8,251.7],[138.2,249.6],[139,244.6]]},{"r":6,"p":[[362.1,616.9],[361.9,618.5],[363.7,622],[366.8,623.7],[369.5,628.5],[371.8,630],[375.1,629.8],[379.2,626.6],[380.6,627.1],[384.1,637.1],[387.1,641.4]]},{"r":4,"p":[[433.9,347.8],[435,350.6],[435.5,358.1],[437,361.5],[436.6,363]]},{"r":6,"p":[[274.2,90.3],[267.1,94.2],[268,95.4],[266.9,97.1],[267.7,102.5],[269.5,105.3]]},{"r":5,"p":[[703.5,506.8],[704.4,510.9],[703.3,513.2]]},{"r":5,"p":[[640.1,474.6],[643.4,474.4],[655.2,481.2],[660.8,482.5],[661.1,483.9],[663.9,485.4],[668.6,483.8],[672.3,486.5],[673.7,486.6],[675.8,485.4],[681.4,484.5],[683.3,486.6],[687.5,488.5],[689,487.2],[692.1,488.5],[693.4,492.3],[696.2,495.7],[697.4,499.7],[702.2,501.9],[703.5,506.8]]},{"r":6,"p":[[263.5,120.8],[257.6,125.4]]},{"r":3,"p":[[932.3,191.2],[933.9,192.8],[936.2,191.8],[938.8,193.7],[947.9,193.6],[952.8,192.4],[960.6,188.4]]},{"r":6,"p":[[919.4,347.1],[922.3,351.3],[924.8,352.4],[927.5,356.1],[931.4,366.8],[936.6,368.5],[940.4,366],[943.1,366.9]]},{"r":6,"p":[[881.3,342.2],[883.2,341.5],[885.9,342.5],[892.1,340.6],[898.6,347.7],[906.1,343.5],[910.4,344.8],[914.1,344.4],[915.6,345.4]]},{"r":3,"p":[[994.6,185.3],[992.5,184.2],[991.3,181.2],[987.6,177.9],[980.1,167.6],[973.6,162.1],[969.5,160.8],[968,161.3],[959.1,158],[945.6,159.8]]},{"r":6,"p":[[550.2,360.6],[551.7,367.5],[553,369.5],[557.9,370.6],[565.3,366.9],[567.4,367],[571.1,356.1],[577.2,349.5],[580.6,343.2],[586.8,337.2],[592.5,333.6],[593,331.6],[594.7,330.1],[602,327.6]]},{"r":6,"p":[[895.1,471.7],[893.2,471.1],[889.3,463.8],[884.1,460.6],[869.6,444.6],[864.9,441.2],[858.6,438.3],[855.5,434.8],[852,428.2],[847.5,423.1],[843.8,421.6],[842.3,418.6]]},{"r":4,"p":[[894.1,420.8],[900.1,430.5],[899.6,433],[902.9,436.2],[906.8,433],[909.9,435],[910.7,436.8],[913.8,436.4],[914.8,434.9],[915.3,435.4]]},{"r":3,"p":[[815.7,322.5],[820.5,325.4],[820.4,327.3],[822.2,329.3],[825.4,329],[826.8,333.9],[828.4,335.6],[831.3,335.1],[834.9,337],[838.6,333.8],[840.3,335.3],[841.6,334.8],[845.7,336.2],[849,339.4],[851.9,338.1],[849.4,334.1],[842.6,330.4],[838.8,326.5],[835,325.1],[832.8,319.3],[833.2,316.7],[837.4,312.4],[840.7,313.1],[843.6,312.3],[847,315.3],[852.6,315.6],[855.1,314.9],[854.5,314],[855.4,312.4],[859.9,313],[860.9,310.7],[864.4,307.7],[861.2,304.7],[861.1,302.5],[865.4,299.8],[871,298.8],[874.6,291.1],[876.5,284.5],[874,275.7],[876.8,270.4],[880,268.1],[882.3,267.8],[888.5,270.8],[898.7,271.4],[904.9,273.7],[907.3,275.8],[908.2,279.9],[906.6,281.5],[906,289.4],[904,293.6],[906.8,298.3],[904.9,304.1],[908.5,318.2],[907.2,322.1],[907.6,326.9],[911.4,326.8],[916.8,324.4],[918.4,322.7],[926.2,325.3],[929.9,323.7],[937.9,324.3],[940.3,323.2]]},{"r":3,"p":[[804,322.1],[810.8,324.1]]},{"r":3,"p":[[940.4,323.2],[941.1,320.2],[946.4,314.9],[955,303.4],[960.1,300.9],[961.5,298.4],[965.8,296.5]]},{"r":2,"p":[[802.7,204.1],[798.4,202.4],[798.3,200.4],[799.8,198.3],[805.3,197.9],[809.6,198.6],[818.5,194.7],[818.9,193.3]]},{"r":5,"p":[[1055.2,89.8],[1051.5,87.6],[1038.4,84.3],[1033.4,81.4],[1033.9,79.8],[1037.5,79.7],[1037,78.4],[1038.8,77.5],[1038.6,76.5],[1035.9,74.6],[1035.5,72.8],[1031.3,71.9],[1031,70.8],[1032.3,68.8],[1031.5,67],[1023.5,60.6],[1026.7,59.2],[1033.8,59],[1032.4,58.1],[1035.6,56.9]]},{"r":6,"p":[[855.4,694.1],[857.7,695.3],[859.9,694.3],[862.8,694.8],[865.1,693.2],[867.8,693.8],[870,691.8],[873.7,693.5],[876.8,691.6],[878.2,691.9]]},{"r":3,"p":[[682.5,345.5],[679.5,341.6],[673.6,339],[668.2,332.1],[664.1,330.3],[659,326.2],[655.9,320.5],[648.3,316.7],[647.4,315.3],[645.6,319.1],[638.1,318.2],[637.2,318.9],[636.3,321.4],[634.2,323.4],[634.7,324.9],[633.4,327.1]]},{"r":3,"p":[[632.9,332.3],[627.9,335.5],[625,342.9],[623.4,344.5],[619.1,357],[618.7,372.5],[617.1,382.3],[608.9,390.1],[604.4,392.8],[604.3,395.5],[602.3,394.9],[599.7,396.6],[599.4,399],[596.4,403.6],[596.4,409.8],[599.8,415],[599.5,421.7],[597.3,424.4],[595.1,430.9],[592.5,432.9]]},{"r":2,"p":[[805.2,511.3],[805.3,507.2],[806.8,502.9],[811,496.7],[816.7,508.6]]},{"r":2,"p":[[811.2,508.2],[808.4,518.4]]},{"r":2,"p":[[812,507.2],[814.3,510.5],[814.3,512.1],[815.8,513.2]]},{"r":2,"p":[[810.7,498.4],[809.4,500.4],[808.8,509.6],[805,516.9]]},{"r":2,"p":[[647.7,154.5],[644.9,151.2],[639.6,148.9]]},{"r":2,"p":[[639.6,148.9],[637.2,147.7],[635,144.4],[639.2,141.7],[643,140.8],[645.5,138.7],[645.9,135.7],[644.4,131.9],[641.5,129.9],[634.4,127.7],[623.3,125.8],[618.4,123.8],[609.3,123.5],[605.7,122.4]]},{"r":2,"p":[[610.3,101.1],[616,104.4],[616.2,107.2],[615.3,108.1],[616.2,110],[610.3,113],[609.5,116.7],[608,118.1],[607.8,119.8],[605.7,121.2],[605.7,122.4]]},{"r":6,"p":[[1119.8,242],[1115.7,240.3],[1112.2,242.5],[1111.3,247.1],[1109.5,246.2]]},{"r":6,"p":[[322.7,371.4],[326.2,367.7],[331.3,366.7]]},{"r":1,"p":[[834.2,391.4],[836.3,398.4],[839.7,403.7],[841.9,394.3],[843.6,399.7],[842.9,404.8],[843.8,410.5],[847.6,410.7],[853.1,406.8],[854.9,409.2],[854.6,412.7],[855.9,413],[859.1,409.4],[859.8,409.1],[860.7,410.5],[862.9,408.9],[861.4,399.6],[863.1,398.3],[865.3,394.5],[864.9,391],[867.5,389.6],[867.2,385.9]]},{"r":1,"p":[[824.6,355.8],[827.3,359.4],[825.6,360.6],[828.5,365.5],[831.8,386.2],[834.2,391.3]]},{"r":6,"p":[[358.6,345.6],[357.2,355]]},{"r":6,"p":[[361.9,337],[359.6,340.5],[359,343.9]]},{"r":6,"p":[[387.1,641.4],[391.2,645.5],[391.6,647.1],[391,652.7],[391.7,655.5],[389.9,658.4],[389.6,662.3],[388.1,663.1],[392.9,681.7],[392.1,690.7]]},{"r":6,"p":[[169.1,624.8],[169,628.8],[165.8,636.3],[166.1,640.3],[168.6,643.1],[170.2,642.4],[173.5,644.7],[175.2,644.4],[176.7,647.5],[179.7,649.9],[181.4,656.5],[180,660],[180.7,663.5],[179.8,665.3],[179.9,670.2]]},{"r":6,"p":[[271.9,812.8],[274.5,819.5],[276.3,821.4],[279.1,821.9],[281,824.9],[280.6,830.5],[276.8,833.1],[275.6,837.1]]},{"r":1,"p":[[288,720.2],[290.5,721.3],[291.4,724.3],[294.4,721.3],[294.7,717.8],[297.4,714.5],[298.1,711.1],[297.6,704.8],[294.9,699.7],[297.5,698.7],[300,700.9],[302.3,701.3],[305.2,698.1]]},{"r":6,"p":[[958.7,675.1],[956.8,677.6],[946.6,681.5],[943,686.9],[937.6,687.9],[935.6,687.4],[934.3,688.7],[931,689],[927.7,691.7],[924.2,690]]},{"r":3,"p":[[232.6,808.8],[232.3,798.3],[228.2,789.8],[227.4,767.9],[224.9,763],[218.5,756.5],[216.8,752.5],[220.2,745.5],[219.4,737.7],[215.8,734.4],[213.9,735.3],[201.4,727.1],[196.4,724.8],[193.8,724.5],[187.8,721],[182.2,721.1],[180.9,722.4]]},{"r":6,"p":[[1109.9,830.6],[1110.1,834.5],[1107.6,835.2],[1106.5,837.2]]},{"r":6,"p":[[969,669],[970.5,667.2],[973.8,666.1],[975.8,666.6],[977.6,664.2],[979.4,665.7],[984,657.8],[984.8,658.6],[986.6,657.7],[988.1,658.3],[991.3,656.4]]},{"r":6,"p":[[395,82.5],[396.9,83.2],[399.8,81.7],[400.5,80.5],[399.8,79.2],[401,78.4],[400.5,76.8]]},{"r":6,"p":[[400.5,76.8],[406.7,74.5],[416.3,75.3]]},{"r":6,"p":[[377.7,66],[376.5,66.8],[368.5,65.9],[360.6,69.8]]},{"r":6,"p":[[390.7,57.1],[384.8,61.1],[380.3,62.2],[378.7,64.2]]},{"r":3,"p":[[294.1,662.9],[294.1,657.6],[287.8,654.7],[283.6,649.2],[280,649.3]]},{"r":4,"p":[[1062.1,96],[1066.5,96.1],[1072.5,98.8],[1075.5,98.3],[1075.9,97],[1072.9,94.1],[1073.3,92.8],[1080.6,94.3],[1084,97.4],[1087.7,97.4],[1089.2,94.9],[1093.1,93.7],[1091.6,90.4],[1097.9,91.9],[1098.9,91.2],[1086.8,74.9],[1075.4,69],[1075,68],[1076.3,67.4],[1079.3,67.5],[1079.7,65.8]]},{"r":6,"p":[[750.7,270],[735.5,266.9],[731.7,263.9],[729.1,264.4]]},{"r":6,"p":[[220.1,609],[216.4,612.2],[215,612.3],[212.5,610.5],[210.6,606.9]]},{"r":6,"p":[[684.5,510.6],[687.2,509.5],[689.2,509.8],[690.8,508.6],[696.1,513.5],[696.8,519]]},{"r":6,"p":[[641.2,495.8],[643.7,499.5],[644.3,504.1],[648,508.7],[648,510.4],[649.9,509.9],[651.7,511],[653.2,510.3],[654.2,512],[660.2,515],[666.8,511.2],[671.2,513.1],[675.8,517.2],[677.1,516],[680.6,516.1],[682.1,514.3]]},{"r":6,"p":[[205.4,808.9],[203.8,802],[202.3,799.4],[203.6,795.5],[203.2,793.4],[198.2,786.8],[197,781.7],[194.2,778],[188.6,766.1],[185,753],[183.7,733.7],[189,730.2],[190.2,722.5]]},{"r":4,"p":[[797.9,174.5],[793.5,175.8],[783.7,176.3]]},{"r":2,"p":[[812.5,353.1],[816.8,364.7],[821.6,370.9],[827.5,381.3],[833.3,402],[833.9,412.7],[836,419.9],[841,425.5],[842.3,426.3],[844,425.7],[845.5,427.8],[845.9,431.2],[843.1,440.8],[849.3,453.5],[852.6,456.2],[852.6,458.3],[849.4,461.7],[848.3,464.4],[849,465.8],[846.2,467.2],[845.5,472.1],[847,470.7],[848.9,473],[849.9,476.6],[856.4,476.6],[861.3,473.9],[862.1,474.6],[859.2,478.9],[859.8,488.4],[856.9,494.4],[858.2,497.6]]},{"r":4,"p":[[195.7,170.8],[189.6,171.4],[187.7,170.6]]},{"r":1,"p":[[921,106.1],[913.8,107.7],[908.9,111],[891.1,103.9],[885.6,103.7],[879.4,109.7],[875.9,111.4],[874.1,114.3],[871,114.9],[867.6,118.2],[860.9,119.1],[858.8,121.9],[856.2,121.7],[850.8,125.4],[848.3,128.9],[845.3,128.8],[845,130.5],[841.8,130.7],[838.2,133.1],[841.5,133.6],[842.5,134.9],[839.3,136.7],[840.7,139.8],[837.7,146.4],[839.8,151.4],[846.1,155.5],[852.9,155.5],[856.3,152.1],[858.5,152.8],[858.1,154.4]]},{"r":1,"p":[[913.3,57.3],[914.4,60.1],[925.5,69.7],[929.1,74],[956.3,84.5],[962.9,85],[970.8,92.8],[969.8,97.6],[965.1,100.1],[952.9,101.4],[941.4,104.8],[925,104.5],[921,106.1]]},{"r":6,"p":[[985.3,243.9],[987.1,250.5],[989.8,253.7],[984.3,257.8],[984,263.6],[981.9,269.5]]},{"r":6,"p":[[169.9,615.9],[167.3,623.6],[165.8,624.6],[162.4,630.1],[160.8,630.9],[159.4,630.3],[158.8,633.5],[156.9,634.9]]},{"r":5,"p":[[835.8,123.1],[846.9,125.1],[852.3,121.1],[850.7,116.1],[847.3,113],[846.3,111.5],[846.4,108.7],[844,106.6],[842.2,96.3],[842.7,92.7],[842,91.8],[840.7,92.4],[840.3,91.4],[843.8,90.2],[841.1,89.7],[843.2,88.8],[840.3,88.3],[840.1,87],[838.8,87.9],[832.1,86],[832.3,85.1],[831.1,84.7],[823.7,86.1],[813.9,84.1],[807.4,81],[800.2,80.3],[796.9,80.8],[792.3,79.7],[790.5,80.6],[780.1,80.6],[780.6,81.7],[779.3,82.4],[780,83.2],[771.1,82.8],[749.2,78.8],[744.9,78.9]]},{"r":5,"p":[[719.9,70.3],[724.7,69.1],[731.7,71],[732.1,73.8],[734.4,76.3],[744.9,79]]},{"r":2,"p":[[264.8,814.1],[261.8,812.8],[259.3,808.8],[258.9,806.7],[260.1,803.3],[258.9,800.9],[257.4,800.4],[257.2,797],[257.9,787.6],[259.2,787.7],[261,786.3],[261.4,782.6],[264.4,777]]},{"r":2,"p":[[267.3,748.4],[267.9,744.9],[266.7,739],[260,732.3],[258.2,717.6]]},{"r":2,"p":[[258.2,717.7],[257.6,701.9],[254.4,693.9],[255.4,688.4],[254.9,685.5],[253.1,683.1],[245.4,679.6]]},{"r":6,"p":[[694.1,468.5],[694.4,466.8],[699,462.1],[700.1,458.2],[701.8,458.2],[702.6,456.4],[704.5,455.4],[707.4,456.8],[714.6,457.1]]},{"r":6,"p":[[718.9,458.9],[719.7,459.6],[718.9,464.7],[719.7,465.8],[722.6,465.9],[726.2,469],[730.8,471],[734.5,470.1],[737.9,474.2]]},{"r":4,"p":[[783.7,176.3],[782,174.8],[774.6,172.7]]},{"r":6,"p":[[1160.2,722.4],[1159.4,722],[1157.6,715.9],[1153.5,710.7],[1154.2,704]]},{"r":2,"p":[[705.2,368.5],[708.4,368.9],[716.8,374.9],[717.9,376.7],[720.4,377.3],[722.3,380],[725.2,380.3],[726.8,379.4],[729.6,380.5],[745.1,381]]},{"r":2,"p":[[888.1,563.5],[889.6,571.1],[895.7,580.5]]},{"r":2,"p":[[888.1,563.5],[890.7,566],[890.4,571],[891.9,573.7],[894.5,576.3],[898.1,578.1]]},{"r":2,"p":[[858.2,497.6],[862.2,493.5],[866.8,497.6],[870,494.2]]},{"r":2,"p":[[870,494.2],[871.3,491.4],[876.6,492.3],[883.3,501.3],[884.5,511.8],[891.3,519.9],[890.7,523.8],[894,527.9],[893.8,536.2],[895.6,541.1],[894.9,544.2],[895.8,546.4],[896,556.1],[893.2,556.1],[891.4,559.8],[888.4,561.1],[888.1,563.5]]},{"r":6,"p":[[865.3,377.2],[870.4,383.6],[872.9,384.8]]},{"r":5,"p":[[14.6,568.3],[22.8,564.1],[27.5,556],[29,554.9],[30.1,551.6],[31.9,552.1],[32.3,553.8],[34.9,555.6],[35,557.6],[32.7,574.2],[33.5,578],[32.7,590.7],[37.2,600.2],[39.9,599.1],[39,596.9],[40.6,595.2]]},{"r":6,"p":[[42.9,537.8],[41.4,547.8],[48.5,549.4],[49,557.5],[53.3,569],[53.2,573.7],[50.2,574.7],[49.8,573.7],[47.3,575.2],[47.3,582.9],[43.9,585.6],[45.4,590]]},{"r":4,"p":[[870.4,414.1],[870.2,421.8],[868,423.7],[865.8,423.2],[864.9,426.4],[867,435.4],[869.8,434.2],[869.7,431.8],[876.1,425.7],[878.2,426.4],[881,423.2],[887.4,426.5],[888.9,423.3],[894.1,420.8]]},{"r":6,"p":[[701,446.2],[695.3,443.2],[692.8,444.4],[692.1,447.9],[691.1,446.2],[688.6,445.2],[687.6,442.5],[678.6,443.3],[674.1,445.8],[671.9,445.4],[664.9,449.2],[662.9,451.4],[660.5,450.9],[641.4,455.4],[638.6,454.1],[635.9,456.6]]},{"r":5,"p":[[632.6,260.5],[627,266.7],[620.6,268.5],[616.3,271.9]]},{"r":5,"p":[[668.2,258.5],[670.2,258.9],[667.2,261.7],[652.4,263],[643.3,262.9],[640.6,259.8],[637.1,259.5]]},{"r":5,"p":[[382,109.4],[380.2,110.4],[376.6,109.7]]},{"r":3,"p":[[102.1,634.2],[100.5,637.3],[100.4,641.8]]},{"r":3,"p":[[102.1,634.2],[102,640.3]]},{"r":3,"p":[[103.8,630.2],[100.8,632.8],[95.9,632.5]]},{"r":3,"p":[[104.7,628.3],[104.8,630.9],[103.6,633.5],[105.5,638.4],[105.5,641.2]]},{"r":3,"p":[[-30.8,590.3],[-29.3,586.4],[-30.2,577.4],[-27.1,575.1],[-25.1,575.5],[-20.8,573.3],[-17.9,569.1],[-16.1,568.2],[-15.5,565.4],[-13.5,564.4],[-9.7,560.2],[-5.2,552.5],[-2.7,551.2],[3.7,545.1],[8.4,544.2],[11.5,541],[24.9,534.6],[29.4,527.7],[31.1,520.5],[34.4,516.2]]},{"r":3,"p":[[91.9,582],[91.3,586.2],[92.5,589.3],[94.8,589.6],[100.4,594],[104.3,594.3],[107.3,600.4],[106.1,615.4],[106.4,621.2],[103.8,630.2]]},{"r":3,"p":[[27.4,521.9],[28.8,518.2],[34.9,515]]},{"r":3,"p":[[37.2,512.4],[39,509.9],[52,505.8],[59.6,506.7],[63,516.9],[66.9,523],[65.9,527.4],[70.4,534.9],[72.2,540.6],[76.8,545.4],[77.6,553.3],[79.2,553.6],[85.3,562.4],[92.8,569.4],[92.7,574]]},{"r":1,"p":[[316.7,520.6],[318.2,514],[320.8,511.4],[325.6,509],[327.2,506.8],[329.4,500.4],[330,494.6],[327.8,487.9],[327.7,483.4],[326.7,480.8],[324,479.9],[317.9,486.4],[316,487.2],[315.3,489.3],[310.7,494.9],[308,495.7],[305.5,494.1],[303.8,487.4],[303.5,477],[305.4,475.1],[305.8,472.5],[304.2,470.4],[304,468.3],[311.1,458]]},{"r":1,"p":[[327.4,433.5],[328.5,422.7],[326.3,419.5],[326.2,417.3],[328.7,414.1],[328.7,411.6],[324.8,412.1],[323.4,410.9],[316.3,397.7],[316.3,390.3],[318.3,384.7],[321.4,379.7],[322.7,371.4]]},{"r":2,"p":[[823.2,388.3],[826.2,392.5],[826.2,395.3],[824.2,395.6],[827.3,403],[827.4,405.8],[825.8,414.8],[823.8,416.8],[821.8,415.9]]},{"r":4,"p":[[811.2,368.1],[816.7,372.2],[819.1,377.2],[821.2,378.9],[825.7,385.4],[830.8,399.3],[832.4,421.3],[834.8,430.1],[829.9,434],[832.7,440.6],[830.9,441.9],[832.2,444.5],[832.4,451.4],[833.7,453.3],[832.6,456.2],[832.9,459.3],[834.6,463.5],[832.6,464.9]]},{"r":4,"p":[[772.3,353.3],[774.7,357.9],[777.3,359.6],[779.4,357.8],[782.6,357],[795,358],[795.2,360.1],[796.6,361.7],[800.1,360.7],[803.1,362.8],[807.5,363.4],[811.2,368.1]]},{"r":4,"p":[[713,167],[705.1,167.6],[704.1,166.5],[703.5,162.1],[704.8,161],[704.5,159.6],[700.5,158.4],[696.4,158.8],[694.1,156.9],[688.2,155.3]]},{"r":4,"p":[[619.3,99.8],[644.8,100.4],[656,102.5],[662.6,104.3],[670.1,108],[673,112.2],[678,113.2],[678.9,114.3],[680.3,113.9],[682.4,115.5],[685.2,115.4],[687.2,118.3],[695.6,121.3],[699.1,125.3],[701.4,125.9],[703,128.8],[705.2,129.5],[706,131.8],[701.9,141.6],[697.3,143.4],[697.1,145.5],[698.5,147.7]]},{"r":4,"p":[[610.3,101.1],[619.3,99.8]]},{"r":2,"p":[[610.3,101.1],[607.3,100.7],[607.2,98.8],[602.9,97],[601.3,94.4],[593.8,91.7],[589.2,88.3],[589.6,86.9],[593,84.4],[593.4,81.1],[594.7,80.6],[592,76.7],[592.4,75.3],[590.7,74.5],[594.3,69.9],[594.4,68.1],[598.1,65.4],[603,65]]},{"r":2,"p":[[603,65],[608,65.6],[610.6,64.3]]},{"r":2,"p":[[603,65],[605.2,64.1],[610.6,64.3]]},{"r":4,"p":[[268.8,189.3],[270.7,190.2],[273.8,188.1],[274.4,185.3],[273.4,181.1],[268.3,176.9],[265.8,176.7],[266.5,173.8],[263.3,172.6],[263.1,170.4],[257,169.6],[256.9,167.6],[257.8,166.2],[255.8,163.4],[261.2,157.3]]},{"r":6,"p":[[813,59.4],[818,60],[819.4,59.3],[821.5,60.7],[838.1,62],[843.3,61.1],[846.4,59.4],[845.7,58.1],[847.7,57.3],[874.7,57.5],[875.5,58.4],[878.9,57.1]]},{"r":6,"p":[[349,589.6],[350.3,592.9],[349.9,594.9],[353,599.5],[353,603.2],[351.1,609.6],[352.3,610.7],[349.3,616.3],[346,615.8],[340.2,619.5],[338.9,629.9],[340.2,630.2],[340.9,628.8],[341.3,629.7],[339.9,633.2],[339.8,639.1]]},{"r":6,"p":[[175,618.4],[176.3,619.9],[179.7,618.1],[180.4,619.9],[181.8,620.6],[185.8,616.2],[187.9,618.3],[189.8,618.7],[193.2,617.9],[195,616.4],[199,609.3],[198.6,607.8],[196.7,607.6],[194.9,606.1],[194.9,599.5],[197.6,591.1],[199.7,587.8]]},{"r":5,"p":[[639.4,299.9],[636.5,300.3],[632.5,303.9]]},{"r":5,"p":[[632.5,303.9],[626.3,307.1],[624.9,306.7],[623.7,303],[624.8,295.5],[622.6,295.5],[622.5,291.8],[619.8,290.4],[615,295.4],[615.2,297.9],[614.3,299],[609.8,298.9],[608.3,303.1],[605.5,301],[600.4,304]]},{"r":4,"p":[[554.1,94.6],[547.8,94.6],[545.2,96.3],[541.6,97.1],[539.5,96.4],[538.5,94.3],[539.3,91.7],[536.6,89.9],[535.5,87],[538.4,86.2],[540.5,83.2],[545.1,82.2],[548.2,76.8],[543.9,74.2],[544.1,72.5],[542.7,70.2],[543.4,69.1],[541.7,67.3],[535.6,67.7],[527.3,72.3],[520.7,73.1],[516.2,72.2],[519.3,68.8],[519.6,62.1],[518.4,60.9],[518.7,59.5],[521.7,58.6]]},{"r":4,"p":[[521.7,58.6],[528.8,56.9]]},{"r":6,"p":[[182.3,233],[184.4,233.1],[187.9,229.2],[189.9,228.4],[192.5,228.6],[193.9,229.9],[203.2,229.2],[206.7,231],[209.3,229.7],[211.4,229.8],[213.6,231.2],[217.4,230.2],[220.3,230.6]]},{"r":6,"p":[[1197.5,751.9],[1199.4,758.4],[1201.2,759.2],[1204.1,757.8],[1207.4,762.2],[1211,764.2],[1211.1,766.5],[1209.4,768.4],[1209.9,772.4]]},{"r":4,"p":[[199.9,215.6],[204.9,214.2]]},{"r":4,"p":[[204.9,214.2],[208,208.3]]},{"r":4,"p":[[204,207.1],[197.3,207.9],[195,206.9],[200.3,198.7],[204,195.8]]},{"r":4,"p":[[204,195.8],[207.3,192.2],[208.1,187.8],[207.8,186.9],[204.9,186.7],[204.8,184],[203.2,182.4],[202.1,177.2],[202.7,173.5],[200.2,171.6],[192.9,172]]},{"r":6,"p":[[180.6,219.7],[178.7,220.4],[175.7,224.4],[174,222.9],[170,224],[167.6,231.1],[164.4,236.2],[164.4,239.2],[161.9,241.9],[162,244.7]]},{"r":6,"p":[[195.9,217.3],[186.9,220.2],[186.2,218]]},{"r":1,"p":[[322.7,371.4],[320.2,369],[320.3,362.5],[318.4,358.1]]},{"r":6,"p":[[202.6,690.4],[196.5,687.3]]},{"r":6,"p":[[338.3,804.1],[335.6,802.9],[335.2,803.8],[337.6,812.5],[341.1,811],[344.4,813.7],[349.6,812.2],[352.8,813.7],[355.6,812.4],[357,809.3],[359,809.1],[361.6,810.6],[363.9,808.6],[368,807.5],[373.2,804.3],[376.8,800.4]]},{"r":4,"p":[[832.6,464.9],[834.3,471.9],[827.5,476.3],[825.6,486.8],[824.7,487.5],[825.2,490.5],[827.3,492.6],[828.3,496.4],[827.8,506.8],[828.4,510.9]]},{"r":6,"p":[[156.9,634.9],[155.1,634.2],[152.9,634.8],[148.2,639.1],[145.7,640.4],[142.1,640.5],[138.5,643.7],[135.3,644],[131,648.8],[129.6,649]]},{"r":6,"p":[[179.9,670.2],[180.3,672],[183.5,675.2],[184.9,682.4],[187.3,683.8],[188.5,685.7],[188.9,696],[185.9,701.7]]},{"r":6,"p":[[-3.2,620.6],[-0.9,623.7],[-1,625.1],[3.7,634.7]]},{"r":6,"p":[[-3.1,591.8],[-2.2,606.7],[-3,612.2]]},{"r":6,"p":[[-1.9,583.6],[-3.1,591.7]]},{"r":4,"p":[[175.7,207.7],[175.4,203.4],[173.3,199.7],[166,200.6],[164.5,199.1],[164,196.3],[160.8,195.6],[156.4,191.6],[154.2,191.5]]},{"r":2,"p":[[818.9,193.3],[823,191.7],[836.9,192.5],[842.6,191.2],[850.2,187.5],[853.3,185],[852.6,184],[853.5,182.4],[853.1,179.3],[855.3,178],[859.4,172.5],[858.4,169.5],[853.9,170.1],[852.9,169.3]]},{"r":6,"p":[[289.8,700.9],[286.2,700.5],[286.6,694.5]]},{"r":6,"p":[[287.8,689.4],[287.3,683.8],[288.7,680.8],[294.9,674.6]]},{"r":6,"p":[[357.5,539.2],[356.1,538.2],[353.4,533.1],[351.5,535],[344,535.3],[342.6,534.4],[342.8,531.3]]},{"r":3,"p":[[444.8,362.9],[447.2,367.5],[450.7,369.7],[452,372.9]]},{"r":3,"p":[[699.2,358.2],[698.2,358.6],[696.1,356.6],[695.9,354.4],[697,352.7],[694.4,348.6],[690.7,347.3],[684.8,348.3]]},{"r":4,"p":[[804.4,181.9],[806.2,182.5],[807.9,179.6],[807.4,175.9]]},{"r":4,"p":[[806.6,175.4],[797.9,174.5]]},{"r":6,"p":[[988.1,226.4],[989.8,225.7],[991.6,226.9],[995.3,226],[997.3,224.1],[1000.1,223.8],[1002,221.5],[1016.7,222.4],[1020.8,214.8],[1022.8,214.2]]},{"r":6,"p":[[1035,206.1],[1032.8,210.3],[1025.1,211.4],[1022.8,214.2]]},{"r":6,"p":[[331.5,368.3],[332.4,360.1]]},{"r":4,"p":[[434,112.4],[436.3,113],[436.9,114],[444.4,113.1],[464,105.6],[475.5,103.7]]},{"r":6,"p":[[696.1,364.1],[692.5,361.4],[690.2,362],[686.4,358.4],[679,355.7],[677.6,354.3],[674.1,357.2],[670.3,357.5],[666.2,360.1],[663,358.6]]},{"r":6,"p":[[660.5,358.4],[661.3,362.6],[653.8,362.7],[649,361],[645,363.7],[641,368.9],[632.2,374.1],[629.8,374.6],[627.7,377.4],[620.1,379.3]]},{"r":4,"p":[[475.5,103.7],[477.9,99.9],[471.1,96.1],[469.1,93],[464,92],[454.5,87.3],[454.2,84.6],[452,83.4],[455.3,80],[448.2,78],[447.9,76.7]]},{"r":5,"p":[[394,105.6],[401.7,102.2],[407.4,101.8]]},{"r":5,"p":[[612.5,273.4],[608.2,273.5],[607.3,270.3],[603,265.6]]},{"r":5,"p":[[599.8,264.3],[602.1,254.7],[601.9,250.7],[600.9,248.4],[599.1,247.2],[598.9,245.2],[597.2,244.5],[594.3,239.8],[590.5,239.2],[585.5,232.8],[581.7,230.4],[576.5,229.4],[571.9,224],[567.6,224.7],[563.9,223.2],[559.3,224.1],[558,223],[558.5,221.3]]},{"r":5,"p":[[74.4,277.3],[65.8,278.9]]},{"r":5,"p":[[99.8,271],[94.8,275.1],[86.3,277.4],[83.6,276.1],[79.8,277.7]]},{"r":6,"p":[[690.8,271.6],[701.8,266.7],[711.4,266.9],[714.1,264.9],[717.9,265.1],[722.4,266.8],[730,266.1],[729.1,264.1],[725.5,262.7],[724.8,260.6],[727.6,259.1],[731.4,259]]},{"r":6,"p":[[1172.8,728],[1164.2,725.1],[1160.2,722.4]]},{"r":6,"p":[[700.8,90.7],[708,87],[708.4,85.9],[702.5,83.6],[697.5,84.4],[694,82.1],[689.9,83.2],[683.2,77.9],[684.1,77.1],[683.2,74.8],[686.5,73.5],[686.3,72.2],[688.5,70.7],[686.2,67.1],[687.3,66.4],[687.2,64.9],[682.8,62.7],[672.1,61.5],[666.1,59.4]]},{"r":5,"p":[[65.8,278.9],[56.1,280.9],[51.8,284.5]]},{"r":6,"p":[[146.8,173.1],[151.9,172.5],[152.2,174.8],[154.5,174.1],[156,175.5],[161.9,174.9]]},{"r":4,"p":[[414,303.6],[415,305.8],[417.3,307.1],[416.2,308.6],[419.3,311.8],[419.7,314.3],[418.5,318.9],[420.2,323.3],[421.3,331.2],[425.1,333.4],[424,337.7],[424.3,340],[430.9,346.8],[433.9,347.8],[436.5,346.5],[440.4,348.4],[440.3,351.2],[443.1,354.4],[444.5,358.1],[444.6,362.6]]},{"r":6,"p":[[276.2,219.2],[273.8,224.8],[273.9,229.2]]},{"r":6,"p":[[288.8,203.9],[278.4,211.7],[277,213.9],[276.2,219.2]]},{"r":6,"p":[[309,201.3],[307.5,204.5],[306.3,204.7],[301.2,202.8],[296.1,203.3],[295.6,200.5],[288.7,203.9]]},{"r":5,"p":[[556.3,173.2],[556.9,174.7],[560.1,175],[560.5,169.2],[562.2,166.9],[567.8,165.6],[574.5,161.2],[576.4,159],[576,155.3],[576.9,153.2],[583,150.6],[586.1,143.6],[588.4,141.4],[589.1,139.1],[592.9,136],[594.2,132.5],[597.6,129.7],[599,125.6],[604.6,124.3],[605.7,122.4]]},{"r":6,"p":[[742.3,157.2],[740.1,158.9],[738.7,158.9],[736.8,157.1],[725.6,156],[727.3,153.6],[727,149.9],[724.3,148.7],[724.2,146.5],[719.8,145.7],[714.8,141.5],[710.1,140.6],[709.5,135.3],[706,131.8]]},{"r":1,"p":[[781.6,332.1],[782.3,331.2],[786.8,330.8],[792.1,326.1],[794.9,326.4],[799.9,329.7],[804.1,334.8],[807.1,335.9],[809.9,339.2],[811.8,339.8],[815.3,345.3],[821.6,349.5],[824.6,355.8]]},{"r":6,"p":[[248.1,722.2],[247.9,719.3],[243.8,710.5],[241.9,703.1],[224,692.2],[218.5,690.1],[217.1,691]]},{"r":1,"p":[[765.4,330.2],[771.6,330.4],[774.6,331.5],[776.5,330.8],[781.6,332.1]]},{"r":3,"p":[[200.2,648.4],[200.3,652.4],[195.7,666.3],[193.1,693.9]]},{"r":3,"p":[[280,649.3],[276,647.7],[271.8,648.8],[269.2,646.5],[268.1,649.8],[266.4,650.1],[264.7,644.8],[261.3,648.4],[258.7,648.1],[257.5,649.8],[253.9,650],[251.6,651.3],[239.8,646.6],[234.3,646.5],[230.9,643.5],[216.1,639.9],[213.5,636],[210.3,633.2],[207.8,632.8],[204.3,635.3],[200.4,641.2],[200.2,648.4]]},{"r":4,"p":[[541.5,173],[541.7,176.4],[538.1,178.2],[518.7,172.4],[498.1,175.5],[493.8,177.5],[492,180.2],[490.9,184.5],[495.2,193.8],[491.5,202.7],[491.6,207.7],[492.9,211],[491.2,213.2]]},{"r":4,"p":[[548.8,150.3],[546.4,153.7],[547,157.3],[545.4,158.7],[545.9,160.7],[544.2,163.9],[545,166.7],[543.2,168.9]]},{"r":4,"p":[[774.6,172.7],[769.5,174.1],[763.8,174],[759.5,172.2],[758.7,170.4],[760.7,167.4],[759.7,165.9],[753.5,164.7],[753.7,161.3],[756.5,159.2],[753.3,156.5]]},{"r":4,"p":[[757.8,122.9],[759.4,124.4],[761.5,131.2],[764.3,135.1],[761.1,138.1],[756,139.3],[757.5,141.4],[757.1,142.6]]},{"r":1,"p":[[314.2,673.9],[316.5,683.4]]},{"r":1,"p":[[302.1,664.4],[305.2,663],[309.1,663.8],[309.9,667.4],[307.9,669.7],[309,670]]},{"r":6,"p":[[942.8,79],[942,81.3],[938.8,82.3],[927.5,81],[924.7,82.2],[913.2,83.3],[911.1,83.9],[911,84.8],[903.4,84.8],[901.2,86.1],[896.1,86.8],[895.3,87.9],[895.6,90.5],[898.6,93.9],[896.4,95.4],[890,94.3],[886.1,91.2],[883.5,90.6],[882,88.3],[879.1,88.1],[878,87],[872,86.8],[870.8,88],[871.2,89.4],[868.6,87.9],[865.7,88.1]]},{"r":6,"p":[[807.9,68.9],[814.5,70.9],[820.1,70.5],[822.9,72.5],[832.4,71.4],[834.5,73.2],[843.6,75.3],[843.5,77],[845.2,77.9],[843.2,80.3],[846.1,80.7],[845.6,81.5],[846.8,82.8],[845.4,83.9],[847.9,85.2]]},{"r":5,"p":[[278.1,187.7],[289.1,185.9],[296.5,183],[298.9,181.3],[300.3,177.2],[302,175.6],[299.6,172.9],[297.6,167.4],[292,167.1],[287.8,165.3],[284.7,162.1],[283.2,161.7],[284,160],[287.5,158.2],[291.5,151.6]]},{"r":3,"p":[[464.7,215.1],[467.1,216.2],[469.6,220.8]]},{"r":3,"p":[[454.9,185.2],[453.1,186.6],[445,199],[453.6,201.1],[454.8,202.2],[455.2,204.8],[464.5,214.7],[465.3,218.3],[461.6,223.4],[462,224.5]]},{"r":3,"p":[[487,158.7],[488.2,159.1],[487.6,160.8],[481.7,160.5],[477.7,161.6],[477.1,163.9],[472.3,169.5],[464.4,172.6]]},{"r":3,"p":[[451,133.6],[457.1,138.1],[466.3,137.4],[469.5,136.2],[473.4,137.6],[477.6,137.6],[478.7,139.3],[484.3,141.1],[484.3,142.7]]},{"r":3,"p":[[384.9,129.2],[385,131.5],[389.7,132.4],[391.8,134.4],[390.8,135.5],[395.4,137.1],[397.8,134.6],[403,132.4],[405.5,132.3],[407.1,133.3]]},{"r":3,"p":[[439.5,127.4],[447,128]]},{"r":3,"p":[[431.4,126.8],[429,124.3],[424.5,122.8]]},{"r":5,"p":[[53.6,619.8],[53.9,622.2],[56.9,623.2],[57.8,626]]},{"r":6,"p":[[269.5,105.3],[268.5,107.1],[265.2,107.7],[262,109.7]]},{"r":5,"p":[[520.6,97.4],[519.8,96.3],[513.6,95.4],[504,96.9],[503.3,95],[501,95],[501.4,93.6],[499.9,93.5],[492.8,94.3],[485.4,98.5],[477.9,99.9]]},{"r":5,"p":[[531.4,92.5],[528.1,91.5],[524.7,92.6],[524.6,94.8],[527.8,96.4],[527.6,97.6],[523,98.2],[520.5,97.4]]},{"r":4,"p":[[192.9,172],[189.9,172.8],[186.5,171.8]]},{"r":6,"p":[[943.2,252],[942.5,248.4],[945.7,246.6],[948.5,245.9],[955.8,246.2],[966.1,244.5]]},{"r":4,"p":[[943.2,445.8],[946.8,452.1]]},{"r":4,"p":[[929.2,438.7],[932.6,442],[938.3,442.9],[941.1,442.1]]},{"r":6,"p":[[966.1,244.5],[974.7,243.6],[979.1,241],[985.3,243.9]]},{"r":4,"p":[[920,439.4],[921.7,437.9],[926,439.6],[929.2,438.7]]},{"r":6,"p":[[674.8,363.5],[671.9,367.4],[669.2,368.7],[665.5,377.2],[667,386.1],[668.8,388.9],[668.9,392.8],[671.1,399],[680.4,405.1],[686,411.3],[692.3,414.2],[693.1,415.7],[695.2,416],[697.7,419.3],[699.1,420.1],[702.9,418.9]]},{"r":1,"p":[[936,377.9],[939.6,373.1],[941.7,372.1],[940.6,370.1],[941.7,370],[943.8,365.9],[947.3,366.9],[953.2,373.8],[955.9,374.9],[958.7,374.7]]},{"r":1,"p":[[958.7,374.7],[962.4,371.6],[962.9,368.6],[965,367.1],[965.1,365.8],[967.6,364.8],[968.8,361.4],[971.9,359.2],[973.6,352],[975.3,350.7],[980.3,350.4],[984,353.1]]},{"r":6,"p":[[667.9,318.4],[669.2,316.5],[668.3,315.1],[669.1,311.9],[666.6,309.6],[660.5,309.6],[656.4,305.2],[656.2,301.6],[658.1,300.5],[658.1,295.9],[659.4,294.8],[661.7,295.7],[665.3,292.6],[668,284.3],[671.4,281.3],[679.5,278.6],[687.6,272.5],[690.8,271.6]]},{"r":2,"p":[[745.1,381],[746.9,378.8],[763.2,379],[765.6,379.8],[768.2,379.2],[778.2,379.7],[787.2,382.4],[788.4,381.2],[795.3,379.5]]},{"r":4,"p":[[709.8,57.3],[709,59.4],[711,60.7],[712.1,63.7],[709.8,65.3],[716.6,66.5],[715.7,67.7],[719.4,68.5],[718.8,69.8],[720.4,70.8],[720,76],[718.7,78.3],[719.5,81.8],[718.2,85.9],[725.4,89.2],[729.2,92.4],[731.5,95.7],[734.9,97.9],[736.7,98],[734,100.2],[738.2,106.8],[749,116.8],[751.1,117.5],[752.1,119.9],[754.9,122.1],[757.8,122.9]]},{"r":6,"p":[[897.2,409.5],[897.8,411.2],[898.9,410.7],[899.5,407.5],[902.4,404.4],[907.3,407],[909.7,406],[911.3,403.8],[911.1,401.9],[915.6,400.8],[916.6,398.5],[917.3,394.4],[915.1,391.9],[917.2,386.6],[921.5,384.1],[923.9,384.7],[924.8,382.5],[928.1,382.7]]},{"r":2,"p":[[790.4,341.4],[796.5,341.5],[804.1,346.9],[806.4,347.2],[812.5,353.1]]},{"r":3,"p":[[248.8,810.2],[249,807.7],[246.7,807.5],[238.4,814.9],[236.1,819.3],[236,822.4],[237.5,827.9],[240.4,831.2],[242.5,838]]},{"r":6,"p":[[139,244.6],[138.5,239],[134.2,236.6],[133,234.3],[130.8,233.6],[130,231.9],[130.8,230.4]]},{"r":5,"p":[[162.6,212.9],[162.8,207.6],[158.4,205],[151.4,208.6],[143.2,210.9],[140.5,209.3],[130.9,210.9]]},{"r":5,"p":[[162.6,212.9],[164.8,214.2],[166.9,217.5],[165.3,226.1],[161.2,230.6],[161,231.5],[162.7,231.9]]}],"relief":[{"k":"m","hi":1,"c":[208,222],"r":[[243.6,217.7],[230.4,218.5],[216.7,222.7],[213.1,225.4],[197.6,222.1],[186.3,228.6],[183.1,238.6],[181,240.1],[171.7,242.3],[168.1,239.5],[168.9,233],[176.9,223.3],[192.1,212.7],[205.1,207.7],[223.9,204],[253.3,203.3],[251.6,207.9],[245.3,212.2],[243.6,217.7]]},{"k":"m","hi":1,"c":[711,251.7],"r":[[644.7,251],[640.9,250.7],[651.8,250.9],[658.1,246.4],[707.1,243.3],[713.7,239.6],[729.5,238],[738.6,240.1],[754.5,240.4],[766.8,237.7],[786.5,240.2],[789.2,245.6],[787.5,250.7],[781.1,252.4],[772,247],[759.7,246.9],[757,250],[751.9,251.4],[744.4,248.7],[742.1,252.8],[732.3,259.9],[715.4,257.5],[699.3,260.5],[664.6,277],[648.2,279.1],[635.4,278.2],[637.5,259.3],[635.9,252.8],[638.5,250.4],[644.7,251]]},{"k":"m","hi":0,"c":[557.8,114.2],"r":[[535.8,173],[533.2,174.1],[529,172.4],[526.8,167.4],[527.1,161.6],[534.9,144.6],[543,109.2],[550,93.3],[551.9,80.9],[559.5,71.8],[575.5,68.9],[592.4,59.3],[594.4,55.5],[600.5,55.6],[601.1,58.8],[599.4,62.2],[587.2,65.4],[561.1,79.9],[553.6,110.3],[556.3,137.5],[553.4,144.2],[544,154.4],[540.3,167.5],[535.8,173]]},{"k":"m","hi":1,"c":[434,248.5],"r":[[394.9,230.5],[412.1,230.3],[424.9,238.5],[436.2,240.9],[441.2,245.4],[447.6,244.3],[454.8,246.4],[455.6,251.7],[462,256.4],[466.4,263.4],[468.6,269],[468,272],[463.7,271.7],[450.4,262],[444.4,261.1],[433.2,255.2],[416,252.9],[399.2,236.9],[389.5,230.6],[390.5,229.5],[394.9,230.5]]},{"k":"m","hi":1,"c":[741.5,379.8],"r":[[724.4,380.8],[743.1,381.2],[748,379.4],[781.3,381.5],[788.1,383.7],[795.6,380.1],[801.8,374.8],[804.9,377.1],[798.8,382.5],[803.4,391.2],[792.8,401.5],[776.7,404.2],[760.8,403.7],[754.7,401.1],[747.1,403.7],[728.4,399.7],[712.7,393.1],[705.9,392.1],[667.1,361.4],[655.1,348.7],[654.1,342.4],[659.8,335.1],[668,334.4],[724.4,380.8]]},{"k":"p","hi":0,"c":[964.6,327.3],"r":[[952.6,281.4],[954.5,290.8],[957.9,293],[963.5,293.5],[965.5,295.6],[972.7,325.8],[981.4,330.8],[988.6,346.2],[996.6,353],[997.7,355.6],[987.1,351.7],[983.8,353.3],[988.7,352.9],[997.9,360.7],[998.7,363.7],[995.8,364.7],[992.3,369],[987.3,369.6],[985.6,364.4],[980.4,362.2],[967.7,364.1],[958.6,354.5],[942.9,347.6],[932.6,333.8],[927.7,323.7],[928.1,322.1],[934.7,318.5],[935.7,310],[930.9,289.5],[931.4,279.3],[939.3,280.4],[941.6,273.7],[943.6,272.7],[952.6,281.4]]},{"k":"p","hi":0,"c":[608.6,176.4],"r":[[570,147.5],[585,145.4],[611.6,145.4],[611.5,144],[631.6,145.8],[635.1,144.1],[655.4,144.3],[659.1,147.4],[677.9,143.4],[694.6,144.2],[699,146.4],[698.8,148.2],[687.5,154.9],[695.9,158.7],[699.8,158],[704.4,159.7],[704,166.2],[708.4,169.9],[703.1,170],[695.6,174.5],[704.9,197.1],[700.3,203.3],[690.5,204.3],[684.6,210],[638.6,210.3],[628.4,213.4],[598.2,214.5],[587.9,211.1],[584.2,206.8],[572.1,204.4],[556.8,204.8],[552.9,202.1],[537.4,202],[534.9,199.9],[527.7,205.1],[507,211.3],[507,204.4],[502.6,196.7],[496.9,194.8],[497.2,183.6],[499.8,176.2],[505.1,173.9],[524.1,173.6],[538.5,177.7],[541.9,176.3],[546.9,152.2],[548.7,150.5],[570,147.5]]},{"k":"p","hi":0,"c":[324.5,132.2],"r":[[596.2,55],[592.4,59.3],[575.5,68.9],[557.6,72.9],[551.9,80.9],[548.6,97.3],[545.9,101.6],[541.8,104.4],[530.2,106.4],[485.5,107.9],[463.4,111.8],[440.1,118],[401.5,134.6],[339.8,156.4],[313.5,163.7],[288,167.1],[220.7,170.9],[195.9,177.9],[181.6,185.3],[170.2,194],[140,224.8],[130.5,240.6],[118.4,243.8],[126,233.1],[124.8,233.3],[129,225.6],[130.8,230.4],[130.8,226.2],[128.9,224],[131.5,218.8],[127.9,217],[127.2,214.4],[127.6,211.3],[130.9,210.9],[126.1,210],[127.2,208.7],[125.4,207.3],[116,205.6],[115.2,203.3],[117.2,202.6],[116.1,201.6],[118.4,201.5],[115.4,201],[116,199.8],[127.3,196.9],[129.7,199.5],[138.9,198.5],[139.3,191.9],[149.5,193],[153.9,191.7],[152.2,191.2],[153.4,189.6],[162.9,186.4],[168.6,179.3],[181.2,175.5],[186.4,175.6],[181.9,174.3],[187,174.9],[185.7,173.8],[187.1,171.1],[195.3,163.3],[201.9,160.2],[210.8,158.9],[212.7,160.1],[214.1,157.1],[217,156.8],[219.4,156.9],[219.7,158.9],[221.1,157.5],[221.4,159.2],[223.9,155.4],[227.6,155.5],[230.2,157.9],[226.2,154.7],[227.2,152.3],[225.7,151.6],[228.2,149.5],[235.2,149.9],[234.1,150.7],[240.5,152.7],[238.7,154.3],[241.9,154.8],[251.2,150.7],[253.9,151.1],[257.5,153.2],[257.7,156],[261.2,157.3],[261.7,155.8],[257.8,155.4],[258,153.4],[260.9,155],[287.4,147.8],[289.3,148],[289.6,151.5],[294.4,151.3],[308.9,141.7],[303.7,146.6],[307.3,147],[311.5,134.3],[318.5,126.9],[324.8,127],[328.7,131.3],[334.1,129.2],[338.1,121],[333.5,120.9],[333.1,116.9],[334.6,115],[348.1,111.7],[360.3,113.7],[370.7,109.3],[385.6,109.1],[403.8,102.2],[414.3,100.9],[417.2,96.2],[414.8,89.9],[414.3,83.7],[415.7,79.5],[431.4,83.1],[432.9,79.5],[427.8,76.9],[429.6,73.9],[446.9,78],[448.2,76.6],[447.1,72.2],[451.9,69.1],[461.6,65.7],[467.1,66.3],[471.3,68.8],[474.6,64.8],[474.8,62.3],[472.2,60.5],[475.4,56.9],[474.5,54.5],[475.6,53.7],[483.5,53.7],[487.5,55.9],[478.2,60.3],[480,62.5],[486.1,64],[492.9,62.9],[495,59.9],[500.9,57.6],[519.2,53.8],[521.2,54.8],[523.1,54.1],[521.2,53.4],[528.7,51.4],[530.4,52],[529.1,54.7],[525.9,55.3],[534.6,55.7],[558.5,51.1],[558.3,54.3],[561.7,54.8],[568.8,51.2],[567,50],[569.3,46.5],[597.1,51],[597.9,53],[596.2,55]]},{"k":"p","hi":0,"c":[205.9,701.2],"r":[[281.3,631.1],[294.2,640],[298.2,649],[299.2,659.5],[278.3,701.7],[278.5,720.5],[281.7,735.9],[265.8,754.6],[258.6,777.5],[248.2,799.7],[233.2,814.7],[205.8,814.3],[200.3,808.3],[184,773.8],[178.7,769.3],[169,771.7],[160.9,760.2],[157.5,761.2],[152.5,756.9],[151.5,753.5],[156.8,751.1],[151.6,752.5],[149.1,744.6],[161,738.9],[170.5,731.2],[170.7,722.2],[166.1,720.9],[162.9,711.3],[165.1,700.2],[165.3,680],[162.5,663.3],[151,660.8],[147.3,651.8],[160.3,636.9],[170.2,622.3],[177.8,621.8],[191.7,626.3],[204.2,620.8],[219.5,619.6],[227.3,596.2],[237.5,585.4],[262,598.6],[269,613.1],[281.3,631.1]]},{"k":"d","hi":0,"c":[861.7,253.7],"r":[[941.3,234.7],[942,249.8],[938.2,253.9],[915.2,256.1],[906.4,265.6],[900.8,267.9],[875.2,263.9],[874,269.9],[865.8,275.6],[861.8,291.7],[855,295.9],[851.2,296.2],[845.6,292.9],[835.1,290.1],[826.7,282],[818.5,278.1],[793.2,272.8],[787.9,267.3],[785.6,260.7],[785.9,255.7],[790.1,247.3],[789.7,233.5],[794.3,231.6],[818.7,235.2],[836.2,233],[849,227.4],[877.8,226.5],[905.2,206.9],[909.1,206],[922,206.5],[935.4,209.8],[941.3,234.7]]},{"k":"d","hi":0,"c":[172.1,499.7],"r":[[221.9,377],[232.1,376.7],[254.5,369.2],[321,371.8],[326.8,367.5],[331.3,366.3],[332.5,371.8],[330.1,376.3],[331.7,383.3],[336.7,393.9],[338.7,406.3],[345.6,428.5],[349.6,434],[347.5,433.5],[347.9,444.2],[356.1,453.7],[357.4,484.2],[360.6,493],[359.2,497.7],[362.9,514.6],[363.3,525.6],[361.5,526],[358.4,531.8],[359,539.5],[356.6,543.4],[352.3,538.5],[351.5,528.8],[348.9,524.6],[344.4,527.3],[335.7,550.4],[324.4,558],[321.6,565.5],[321.7,580.9],[310.2,586.3],[291.5,585],[288.7,587.6],[272.7,582.9],[267.3,583],[263.8,577.7],[259.1,580.7],[241.9,576.7],[231.3,579.9],[224.8,573.7],[219.6,575],[222.6,577.8],[214,581.1],[212.3,577.5],[215.5,570.5],[213.8,568.6],[199.3,564.1],[192.4,564.1],[198.8,575.6],[195.3,578.4],[189.6,568.2],[185,563.9],[180.3,568.2],[180.6,579.9],[172.6,581.1],[169.4,578],[163,554.7],[157.4,550],[145.3,549.6],[137.1,546.1],[125.9,536.9],[101.8,536.7],[97.3,539],[84.2,536.3],[55.8,539.3],[45.8,536.5],[38,525.9],[30.5,528.1],[33.9,521],[40.5,519.9],[45.8,514.9],[39.1,514.5],[39.8,511.5],[52.4,507.3],[61,509.3],[61.4,507.1],[53.9,504.5],[38.1,510],[22.8,520.3],[25.7,521.4],[22,530],[-3.3,524.8],[-38.7,529.1],[-49.6,528.1],[-67.9,519.2],[-66.1,509.8],[-61,499.7],[-59.2,488],[-61.7,481.4],[-56.8,472.2],[-60.9,463.5],[-62.5,464.2],[-62.1,462.8],[-53.8,448.4],[-37.2,426],[-30.2,411.2],[-22.6,406.3],[-11.3,392.7],[3.3,391.3],[24,384.2],[50.1,370.4],[142.2,327.2],[163.7,331],[183,354.6],[202.2,363.3],[221.9,377]]},{"k":"t","hi":0,"c":[75.8,275.9],"r":[[76.8,241.6],[80.4,243.8],[89.2,242.5],[97.8,244.7],[109.1,244.2],[147,256.6],[136.3,264],[125.2,268.3],[126.1,269.2],[113.5,280.3],[113,284.8],[114.9,287.5],[108.4,291.5],[104.3,298.5],[97.1,300.7],[91.5,306.6],[75.4,306.8],[64.3,313.5],[61.8,311.9],[60.8,307.7],[63.1,304.8],[61.3,305.8],[59.5,301.4],[51.5,304.1],[43.2,303.9],[47.4,297.2],[49,290.5],[50.8,290.7],[50.1,289.3],[46.7,290.5],[47,288.5],[52,284.3],[48.1,287.7],[45.7,287.8],[59.4,268.9],[62.1,260],[60.9,259.6],[65,254.2],[63.4,254.8],[65.6,251.1],[63.1,252],[65,249.8],[63.4,248],[67.1,245.3],[71.6,245.4],[72.3,243.1],[76.8,241.6]]},{"k":"t","hi":1,"c":[769.3,342.6],"r":[[856.7,307.4],[860.8,320.4],[865.3,354.1],[864.5,359.3],[859.6,368.2],[860.7,375.6],[856.9,383.1],[849.4,386.1],[829.9,398.7],[810.8,393.1],[804.9,389.2],[796.6,399.3],[792.8,401.5],[776.7,404.2],[757.8,403.5],[753.6,401.3],[747.1,403.7],[728.4,399.7],[712.7,393.1],[705.9,392.1],[667.1,361.4],[635.3,328.8],[638.1,313.9],[646.6,300.2],[657.1,295.8],[663.8,294.3],[676.3,302.1],[683.7,304],[694,309.8],[722.9,301.4],[735.5,291],[739.3,291],[744.5,285.6],[795.3,274.6],[820.1,278.8],[835.1,290.1],[844.5,292.4],[855.8,304.5],[856.7,307.4]]},{"k":"m","hi":0,"c":[359.3,581.3],"r":[[373.3,563],[375.4,573],[372.8,587.3],[373.8,590],[386.1,584.2],[395.1,582.9],[399.5,591.4],[397.7,595.5],[391,592.8],[389.8,594.4],[383.2,593.9],[376.6,599.7],[376.9,602.9],[380.3,603.7],[382.6,609.5],[379.4,614.7],[379.3,625.6],[371.8,627.4],[369.6,631.9],[359.5,636.7],[358.2,643.8],[357,643.8],[354.9,634.7],[349.6,635.7],[342,622.3],[334.1,624.2],[333,621.8],[334.3,617.8],[330.8,613.5],[332.9,609.5],[331.1,605.3],[331.4,599.9],[326.4,591.4],[324.8,583.2],[330.2,568.9],[333.4,567.5],[335.3,563.8],[338.5,565.9],[341.3,561.8],[342.4,555.5],[346.9,552.3],[344.7,545.5],[351.1,543.5],[351.4,538.6],[356.7,535.1],[359.7,517.6],[357,513],[356.7,505.5],[358.9,497.6],[363.2,495.3],[365.8,501.6],[367.8,516],[376.3,532.2],[373.3,563]]},{"k":"m","hi":0,"c":[471.1,362.8],"r":[[497.7,404.9],[491.3,404],[482.1,397.9],[467.3,375.2],[455.8,349.6],[442.3,338.9],[440.2,333.5],[439,321.3],[442.3,314.9],[447.3,316.4],[457.1,329.1],[470.5,348.6],[487.3,378.6],[509.9,390.6],[510.1,396],[497.7,404.9]]},{"k":"m","hi":0,"c":[759.2,209.4],"r":[[825.2,238.4],[807.3,238.6],[802.4,245],[798.6,246],[786.6,236.2],[759.5,233.2],[751.7,226.6],[745.5,214.5],[738.6,207.9],[726.3,203.3],[710.8,201.5],[703,187.9],[694.1,181.7],[694.2,175.3],[697.2,170],[701.9,168],[727.6,171.8],[735,178],[737.5,185.1],[747.1,192.8],[754.4,194.8],[765.5,205],[798.4,219.9],[812.2,224.3],[825.1,233.2],[826.4,236.4],[825.2,238.4]]},{"k":"m","hi":0,"c":[959.9,201],"r":[[956.4,244.3],[956.6,245.6],[943.4,246.7],[940.1,219],[944,190.9],[942.1,173.6],[945,170.1],[941,162.4],[950,158.3],[967.5,161.2],[971.2,164.6],[973,171],[971.6,182.1],[968.9,188.4],[973.9,197.3],[969.3,203.2],[975.1,213.2],[975.5,218.6],[970.6,231],[966.7,236.2],[956.4,244.3]]},{"k":"m","hi":0,"c":[988.3,136.2],"r":[[963.8,128.9],[970.5,129.3],[979.6,133.1],[992.9,132.7],[999,130.4],[1028.6,131.9],[1034.9,129.9],[1040.9,135.1],[1023.4,150.4],[1005.4,151.9],[998.2,148.4],[962.7,147.4],[951.9,139.7],[946.7,133.3],[950.9,128.2],[963.8,128.9]]},{"k":"m","hi":0,"c":[892,506.7],"r":[[890.9,491.5],[914.8,523.1],[921,541.1],[920.8,562.9],[911.8,572.3],[907.8,572.3],[904.9,568.3],[903.9,556.7],[899.2,536.9],[893.5,528.7],[888.7,507.9],[876.4,490.4],[869,491.8],[865,485.2],[867.3,467.4],[870.4,460.1],[874.1,457.2],[886.5,461.3],[891.7,465.7],[892.2,468.7],[888.2,473.4],[886.9,478.8],[890.9,491.5]]},{"k":"m","hi":0,"c":[706.9,388.7],"r":[[690.6,377.6],[745,404.3],[746.2,408.1],[744,409.2],[703.7,394],[699.6,389.3],[683.1,379.8],[680.5,374.2],[685.8,373.3],[690.6,377.6]]},{"k":"m","hi":1,"c":[641,291.3],"r":[[648.5,280.9],[654,283.4],[662.7,291.4],[663.5,294.2],[653,298.4],[634.4,300.3],[628.4,303.3],[623.8,301.5],[622.1,298],[623.1,282.8],[629.6,280.5],[648.5,280.9]]},{"k":"m","hi":1,"c":[626.8,316.4],"r":[[647.6,299.8],[654.1,310.2],[654.7,316.2],[653.7,322.4],[645.1,332.2],[638.4,331.7],[627.3,327.2],[622.3,330.4],[610.6,330.1],[591.3,326.8],[590.3,325.4],[589,315.7],[594.3,308.1],[621.1,300.3],[628.7,303.2],[639.3,299.2],[647.6,299.8]]},{"k":"m","hi":1,"c":[668.9,320.5],"r":[[679.3,339.4],[672.6,338.4],[658.9,325.2],[654.3,309.9],[649.1,300.7],[659.7,295.6],[669.8,309.1],[680.6,316.9],[685.2,330.5],[679.3,339.4]]},{"k":"m","hi":1,"c":[749.6,310],"r":[[734.3,298.2],[766,298.9],[779.8,307.9],[795.6,310.9],[799.8,309.5],[813.5,314.1],[822,311.2],[826,313.8],[827.8,320.6],[825.9,322.6],[814.2,319.9],[739.3,316.8],[735,318.7],[692.1,321.7],[674.7,313.4],[670.9,306.9],[673,303.1],[679.4,302.9],[695.4,309.8],[701.1,307.2],[710.8,305.8],[728.8,297.4],[734.3,298.2]]},{"k":"m","hi":0,"c":[98,332],"r":[[182.6,307.2],[181.9,310.6],[177.1,314.9],[173,331.6],[163.2,331.8],[153.2,324.9],[149.6,324.1],[135.4,326.8],[99.3,343.8],[80.3,356.1],[61.7,361.2],[48.7,371.2],[40.3,373],[29.3,381.2],[21.9,384.7],[8.9,389.2],[5.2,389.5],[2.5,387.1],[26.6,365.7],[18.3,367.2],[17.1,365.1],[23.5,353.3],[43.2,341.9],[49.5,332.7],[59.4,329.1],[58.5,324],[61.7,315.7],[65.6,314.7],[66.1,318.9],[69,321.4],[78,321.4],[81.4,319.8],[81.8,322.2],[87.7,322.6],[101.6,315.1],[104.2,315.4],[113.4,309.5],[135,305.2],[142.1,305.2],[145.3,307.5],[153.9,303.7],[157.8,305],[162.6,304],[164.8,305.6],[178.7,301.3],[179.4,302.9],[181.5,301.9],[182.6,307.2]]},{"k":"p","hi":0,"c":[984.7,237.2],"r":[[996.6,245.4],[992.1,246.4],[989.5,254.2],[990.2,262.9],[986.4,264.6],[984.5,268.6],[982.3,269.4],[976.2,264.8],[978.1,254.7],[976.9,252.5],[971.1,248.5],[957.6,245.9],[958.5,242.3],[966,237.8],[973.7,224.5],[976.5,214.9],[972,206.7],[976.7,198.6],[981.4,195.3],[995.5,198],[1004.8,209.4],[1003.9,218.7],[1006.1,225.3],[1004.3,231.6],[1004.8,240.1],[996.6,245.4]]},{"k":"p","hi":0,"c":[560.3,266.6],"r":[[571.2,306.5],[563.2,311.6],[556.6,311.3],[544.5,305.8],[526.1,288.7],[519.1,284.8],[513.9,273.1],[515.5,262.6],[517.6,258.9],[535.3,240],[553.6,210.5],[566.1,208.5],[581.7,218.1],[596.7,233.4],[607.3,247.9],[607.9,254.8],[604.2,263.4],[593.9,279.4],[571.2,306.5]]},{"k":"p","hi":0,"c":[164.6,522.5],"r":[[359.1,497],[363.1,525.5],[358.7,532.2],[359,539.6],[356.6,543.5],[352.3,537.9],[351.3,529.1],[348.4,524.9],[343.7,528.8],[335.5,550.6],[324.3,559],[321.5,566.4],[321.7,580.5],[309.8,586.1],[289.1,587.8],[276.7,583.6],[267.6,583.5],[263.4,578.1],[260.3,580.3],[251.9,580.3],[242.1,576.8],[230,579.1],[224.3,573.4],[220.3,574.5],[222.5,578.2],[213,580.9],[212.2,578.8],[215.2,570.3],[211.1,566.6],[198.9,564.2],[192.3,564.5],[198.9,575.5],[197.7,577.8],[195,578.2],[189.8,568.9],[184.4,564],[180.4,567.9],[180.7,579.5],[172.7,580.3],[169.2,577.5],[164.7,560.4],[157.6,550.6],[147.3,549.5],[137.7,546.2],[127.7,537.8],[114.8,536.2],[96.7,538.4],[82.7,536.7],[56.9,538.9],[46.6,536.7],[43,534.1],[38.4,525.2],[30.2,528.1],[33.3,521.8],[40.1,519.3],[45.7,515],[38.9,514.4],[39.3,512],[48.2,508],[57.5,507.3],[60.3,509.1],[61.5,507.6],[56.6,505.2],[49.8,505.2],[40.5,508.8],[25.8,517.5],[23.3,520],[25.7,521.5],[22.1,529.7],[-2.9,524.5],[-46.7,529.1],[-63.2,523.1],[-67.9,518.7],[-65.6,508.6],[-61.5,500.2],[-37.9,473.9],[-31.2,475.4],[-14.6,462.5],[-4.3,462.7],[-3.7,466.9],[1.3,475.3],[28,479.1],[50.6,475.3],[67.7,464.9],[75.6,461.6],[83.6,461.2],[89.3,462.6],[94.5,469.2],[97.1,481.8],[101.3,486.1],[107.1,486.3],[116.4,483.6],[132.4,471.4],[139.9,470.7],[145.6,473.5],[157,499.4],[169,504.9],[205.5,508.6],[211.3,507.4],[226.7,494.8],[242.4,490.4],[274.3,496.3],[283.7,495.1],[290.8,491],[301.9,480],[314.1,476.5],[320.8,472.5],[326.5,467.8],[345.9,443.8],[347.6,443.7],[355.9,453.4],[357.4,484.2],[360.6,493.3],[359.1,497]]},{"k":"p","hi":0,"c":[413.4,212.6],"r":[[521.9,173.4],[506.3,173.2],[501.3,174.8],[497.7,178.8],[494.2,194.3],[491.6,196.2],[482.9,193.9],[467.7,194.4],[461.1,197.5],[456.7,202.9],[444.3,208.4],[442.2,211.7],[441.7,218.8],[449.4,231.4],[455.3,232.8],[454.1,235.2],[457.7,238.4],[457.5,248],[459.7,253.7],[456.2,251.7],[454.3,246.2],[448.8,244.4],[442.1,246.1],[437.6,241.7],[426.2,239.1],[412.8,230.6],[395.9,230.4],[387.5,226.7],[390.1,227.9],[393.3,227],[396.3,221.5],[400.3,220.7],[396.3,215.9],[401.3,215.7],[401.2,214.4],[407.2,212.4],[407.1,210.4],[383.2,216],[375.5,220.8],[355,217.4],[354.1,216.6],[359.4,217.3],[361.1,216.1],[357.6,215.9],[356.8,210.9],[356.4,215.8],[354.1,215.7],[354.6,214.7],[348.9,216.7],[339.2,224],[338.2,229.2],[335.5,231.2],[332.8,230.7],[327.5,240.7],[321,240.8],[318,237.7],[319.3,230.9],[326.5,224.7],[336.8,209.8],[342.4,205.2],[352.1,202.3],[362.3,191],[379.4,189.4],[413.9,178.8],[473.9,150.1],[497.7,145.8],[527,151.9],[528.9,154.6],[525.8,168.5],[521.9,173.4]]},{"k":"p","hi":0,"c":[737.7,430.1],"r":[[744.2,409.7],[751.1,408.2],[762.5,416],[775.1,435.8],[776,446.4],[774.8,447.6],[772.3,446.5],[770.2,437.5],[769.9,439.3],[767.7,438.9],[770.2,440.9],[769.3,446.2],[770.8,450.2],[768.1,455.7],[766.8,455.1],[767.8,452.4],[765.6,452.8],[765.9,449.2],[763,456.4],[762.1,451.1],[761.4,456.8],[758.9,453],[759,456.8],[756.2,456.8],[755.7,452.7],[755.5,456.8],[751.5,456.8],[752.3,452.5],[750.2,450.1],[752,452.7],[750.5,455.8],[747,455.5],[743.9,451.8],[740.4,437.1],[731.9,428.6],[727.1,426.5],[697.2,421.2],[688.2,416.2],[678.8,407.2],[674.2,405.5],[668.3,398.8],[664.6,390.1],[662.1,374.7],[662.9,368],[669.8,369.8],[681,376.2],[683.4,380.2],[698,388.1],[706.9,396.2],[718.7,398.8],[744.2,409.7]]},{"k":"p","hi":0,"c":[771.5,450.7],"r":[[772.2,453.1],[770.2,453.3],[771.3,450.6],[770.5,445],[772.7,449],[772.2,453.1]]},{"k":"t","hi":0,"c":[867.6,85.5],"r":[[970.2,98.2],[935.8,104.8],[924.8,104.3],[907.9,110.9],[884.7,109.6],[879.3,115.6],[867.4,120.2],[852.3,122.7],[809.1,115.6],[791.9,119.8],[758.6,117.1],[731.8,85.2],[721.7,64.6],[719.6,53.2],[722,47.4],[727.3,45.3],[898.1,38.2],[920.9,44.7],[916.4,50.5],[915.6,58.2],[922.1,68],[931.8,74.6],[945.3,79.9],[961.8,83.7],[970.7,92.4],[970.2,98.2]]},{"k":"t","hi":0,"c":[862.6,219.7],"r":[[871.3,182.7],[883.3,189.2],[895.4,189.5],[911.2,196.6],[918.2,211.1],[923.4,227.6],[926.5,240.6],[925.9,245.3],[919.4,251.5],[903.2,257.4],[877.1,253.7],[868.7,254.4],[862.3,257.5],[847.2,258.8],[816.8,254.1],[804.1,247.5],[804.1,240],[819.2,236.3],[826.8,228.6],[832.2,225.5],[833.5,218.4],[827.8,208.9],[829.1,204.9],[835.3,198.6],[838.9,197.1],[846.1,198.7],[851.2,192.7],[853.8,192.7],[856.2,185.2],[861.4,182.4],[871.3,182.7]]},{"k":"t","hi":0,"c":[669.3,512],"r":[[681.1,476.7],[698.1,477.3],[699.1,484.7],[692.7,498.9],[678.4,517.8],[678.1,531.4],[675.9,540.6],[676.9,547.9],[670.4,554.2],[662.3,551.5],[659.8,548.5],[659.6,540.4],[654.5,532.2],[651,511.4],[646.3,500],[644.6,488.1],[651.2,476.2],[654.9,473.6],[681.1,476.7]]},{"k":"d","hi":0,"c":[620.3,233.4],"r":[[635.2,233],[641,238.5],[640.5,244.8],[638.1,246.5],[625.1,247.5],[609.5,242.2],[602.6,237.1],[597,228.7],[596.8,224.9],[599.5,221.1],[614.6,216.4],[628.9,221.1],[635.2,233]]},{"k":"d","hi":0,"c":[645.3,365.1],"r":[[661.5,376.5],[658.1,379],[654.8,376.6],[624.1,380.1],[622.5,374.8],[624.1,362.2],[630.1,347.8],[641,342.5],[649.5,344.9],[655.3,349.8],[661.4,370.1],[661.5,376.5]]},{"k":"d","hi":0,"c":[463.9,464.6],"r":[[474.2,447.5],[483.7,445.8],[496.2,435.1],[497.9,434.6],[500.9,437],[505.5,447.7],[505,458.6],[500.6,472.3],[495.4,479.9],[479.6,493.8],[460.6,497.5],[432.9,510.3],[426.1,510.8],[418.2,507.6],[414.4,500.3],[414.9,490.1],[417.3,483.2],[443.2,455.3],[448.3,445.7],[455.2,437.8],[456.8,430.8],[463.7,435.1],[469.4,445.6],[474.2,447.5]]},{"k":"m","hi":0,"c":[110.9,333.7],"r":[[122.8,332.1],[87.6,351],[79,354.3],[76.6,352.3],[80.8,347.6],[104.9,336.2],[108.1,332.5],[110.3,331.6],[109.3,333.8],[111.3,332.8],[118.3,326.3],[132.9,317.5],[135,316.9],[136.7,318.4],[137.3,324.4],[122.8,332.1]]},{"k":"m","hi":0,"c":[55.2,352.7],"r":[[72.2,345.7],[71.4,347.4],[77.6,348.3],[75.9,350],[65.8,351.9],[64.6,350.8],[49.5,358.1],[36.3,360.9],[33.1,363],[21.2,366.1],[19.9,365.1],[25.7,360.3],[32.9,359.7],[53.8,345.3],[68.4,346],[76.1,341.4],[76.2,343],[72.2,345.7]]},{"k":"m","hi":0,"c":[153.5,729.9],"r":[[157.5,717.4],[161.8,730.5],[158.5,731.2],[151.2,723.9],[148.9,723.9],[148.9,727.5],[152.9,733.2],[158,736],[161.1,741.6],[162.8,748.5],[161.2,753.1],[163.4,759.8],[168.2,763.5],[173,770.7],[175.5,782.6],[172,785],[168.3,781.5],[160,764.9],[156.6,746.8],[153.5,740.6],[134.2,715.8],[131.8,702.4],[137,696.1],[135.4,686.1],[131.9,679.4],[132.9,674.9],[139.9,681.4],[141.1,687.7],[149.4,692.1],[157.5,717.4]]},{"k":"m","hi":0,"c":[210.1,457.4],"r":[[223.6,448.4],[219.1,472.3],[217.8,476.1],[214,479.8],[210.1,480.1],[203,476.4],[201,470.9],[193.4,473.8],[194.9,467.4],[193.4,462.3],[193.8,450.7],[196.6,453.9],[204,453.7],[207.9,447.6],[213.9,446.5],[215.7,438.1],[221.4,432.5],[226.8,433.4],[227.3,435.1],[223.6,448.4]]},{"k":"m","hi":0,"c":[116.1,430.9],"r":[[118,403.1],[118.2,417.5],[121.3,420.6],[125.3,420.8],[127.6,426],[130.8,427.9],[143,429.8],[143.6,431.8],[140.6,432.4],[139.1,438.6],[142.8,438.9],[138.9,446.7],[133.3,451.6],[130.9,446.9],[121.8,457.4],[119.5,454.7],[116.7,454.8],[117.5,450.8],[113.4,450.7],[107.8,447.3],[108.2,439.5],[110.8,435.4],[108.3,431],[95.1,431.4],[88.8,429.5],[85.2,424.6],[92.5,421.9],[92.9,425.1],[95.3,425.4],[98.6,417.4],[98.8,420.7],[102.3,418.8],[108.6,403.1],[110.3,404.8],[118,403.1]]},{"k":"m","hi":0,"c":[133.4,489.6],"r":[[133.6,502.3],[131.2,503.5],[128.9,498.5],[130.4,494.5],[129,487.6],[126.1,485.3],[124.1,479],[131.8,471.6],[135.7,471],[135.7,479.8],[140.7,484.5],[142.4,489.9],[137.1,495.8],[140.1,497.9],[133.6,502.3]]},{"k":"m","hi":0,"c":[287.3,701.3],"r":[[283.9,741.5],[284.9,747],[279.1,732.5],[275.5,728.5],[278.3,716.1],[280.3,692.7],[283.6,683.6],[296.2,666.4],[300,658.7],[302,658.9],[300.3,665.1],[295.4,670.5],[292.5,681.8],[285.6,695.4],[285.9,702.1],[284,704.1],[282,714.4],[284.9,723.5],[283.9,741.5]]},{"k":"m","hi":0,"c":[994.2,193.3],"r":[[1014,217.5],[1011.9,216.9],[994.3,196.8],[980,192.7],[976.3,189.8],[973.4,185.7],[971.6,179.1],[972.6,176.7],[978.5,173.3],[984.1,174.5],[992.2,185.4],[997.7,189.5],[1004.4,190.7],[1016.3,196],[1026,211.2],[1014,217.5]]},{"k":"m","hi":0,"c":[1064.9,212.7],"r":[[1053.6,249.9],[1048.8,247.8],[1048.1,239.8],[1060.1,212.7],[1064.3,197.4],[1064.6,186.3],[1069.6,175.4],[1074.3,174.8],[1076.4,177],[1081.4,192.3],[1081,199.3],[1070.3,231.5],[1063.1,244.2],[1053.6,249.9]]},{"k":"m","hi":0,"c":[967.9,69.5],"r":[[1023.2,90.1],[992.4,84.4],[956.9,80.5],[947.7,77.5],[939.9,71.6],[933.2,61.9],[929.6,49.2],[930.2,44.6],[937.3,42.4],[946.4,46.3],[953.5,60.9],[963.9,71],[970.1,73.6],[1015.9,82],[1022.6,86.2],[1023.2,90.1]]},{"k":"m","hi":0,"c":[908.8,540.6],"r":[[916.5,562],[909.2,561.9],[907.3,559.2],[906.5,548.4],[901,526.1],[900.6,519],[903,517.9],[907.9,518.5],[910,521.8],[917.8,550.3],[916.5,562]]},{"k":"m","hi":0,"c":[815.5,292.3],"r":[[850.7,299.9],[846.6,313],[836.5,311.8],[824.5,304.9],[817.1,304.7],[811.2,299.2],[803.8,298.4],[789.5,290.4],[789.1,287.6],[795.2,286.2],[788.1,282.9],[786.9,280.4],[789,276.9],[795.3,274.6],[814.5,277.4],[824.6,281.1],[835.6,291],[845.6,292.9],[850.7,299.9]]},{"k":"m","hi":0,"c":[784.1,155.7],"r":[[771.4,144.8],[784.3,142.8],[799.6,149.4],[831.9,167.6],[834.2,171.7],[800.2,172.8],[788.2,170.4],[777.4,163.9],[768.9,161],[754.4,149.6],[752.6,145.8],[758.3,139.7],[771.4,144.8]]},{"k":"m","hi":0,"c":[914.6,159.9],"r":[[925.7,172.6],[922.3,176.8],[918.6,176.4],[912,179.8],[911.7,188.2],[909.7,192],[904.1,192.4],[887.6,187.6],[885.7,185.3],[888.7,175.4],[896.5,161],[896.3,155.5],[900,147.6],[900.3,133.2],[903.6,120],[907.2,117.3],[914.7,117.8],[928.3,122.9],[935.4,131.4],[937,141.3],[935.2,150.9],[932.8,157.5],[930.6,158.5],[929.7,164.8],[928.3,168.2],[926,169.2],[925.7,172.6]]},{"k":"m","hi":0,"c":[946.1,358.3],"r":[[963.9,360.6],[956.8,371.8],[955,372.1],[947.7,363],[933.3,359.4],[930.9,355.9],[929.9,348.5],[934.7,347],[940.1,350.8],[950.9,351.8],[963.9,360.6]]},{"k":"m","hi":0,"c":[931.5,427.7],"r":[[942.7,436.9],[937.1,440.6],[933.7,440.9],[928.3,437.4],[918.6,434.7],[916.6,428.9],[913.6,426.3],[915.6,416.8],[919,414.2],[928.6,414.2],[932.6,417],[947.2,420.6],[949.2,424.5],[947.2,426],[942.7,436.9]]},{"k":"m","hi":0,"c":[649.4,521.9],"r":[[665.1,574.6],[661,573.5],[657.5,568.9],[640,516.4],[634.1,487.8],[634.8,483.6],[633.8,485.4],[634.6,475.3],[639.1,466.3],[642.5,468.1],[643.5,490.2],[657.6,546.6],[662,557.4],[669.8,560.3],[665.1,574.6]]},{"k":"m","hi":0,"c":[695.6,518],"r":[[680.2,566.3],[674.9,566.3],[672,561.3],[679.8,536.3],[680.8,516.5],[699,489.6],[700.1,482.3],[704.6,476.1],[707.8,475.2],[716.4,467.4],[724.3,468],[730,474],[722.1,489.1],[711.8,500.6],[697.8,504],[688.7,517.7],[685.9,534.5],[688.3,538.2],[689.1,544.9],[686.5,556.7],[682.2,565.3],[680.2,566.3]]},{"k":"m","hi":0,"c":[663.2,443.2],"r":[[664.9,446.6],[657.5,451.7],[652.6,451.4],[642,455.6],[639.5,453.7],[640.5,446.7],[646.7,447.2],[648.7,445.1],[658.7,441.7],[676.3,428.3],[680.5,427.8],[684.8,430],[686.1,435.5],[683.6,440.4],[675.7,441.5],[671.9,445.1],[664.9,446.6]]},{"k":"m","hi":0,"c":[970.1,406.2],"r":[[970,419.3],[963.9,416.5],[960.1,409.8],[962.5,394.7],[970,387.9],[976.1,389.7],[977.1,391.7],[976.7,414.7],[974.9,417.9],[970,419.3]]},{"k":"m","hi":0,"c":[702.5,210.1],"r":[[721,211],[720.9,214.6],[718.5,217.3],[710,218.2],[708.7,216.8],[710.1,214.4],[706.2,212.9],[699.3,213.6],[695.6,211.4],[684,210.7],[677.1,205.9],[675.3,201.7],[678.2,196.9],[689.4,198],[708.1,207.7],[719,209.1],[721,211]]},{"k":"m","hi":0,"c":[763,291.7],"r":[[785.3,286.4],[785.5,290.9],[782.1,290.9],[775.2,287.5],[765.3,288.6],[770.4,293.1],[769.7,297.6],[759.8,297.1],[753.2,299.3],[740,299.4],[734.8,298.2],[731.7,295.4],[734.4,292],[752.4,283.6],[783.2,280.4],[785.3,286.4]]},{"k":"m","hi":0,"c":[369.3,417.5],"r":[[380.3,446.1],[377.3,447.6],[375.7,445.6],[354.6,402.2],[352,387.5],[354.7,383.9],[361.8,386],[364.2,393.4],[370.9,403.9],[379.1,428.6],[381.3,439.4],[380.3,446.1]]},{"k":"m","hi":0,"c":[397.9,486.6],"r":[[406.5,511.1],[405.5,512.9],[403.3,510.7],[389.7,479.5],[384.9,463.6],[387,458.9],[392.1,460.3],[399.5,471.4],[404.1,486.9],[406.5,511.1]]},{"k":"m","hi":0,"c":[484,307.9],"r":[[483.1,308.3],[493.6,305.5],[504.5,304.6],[505.9,306.1],[504.7,310.3],[493.7,314.9],[488.9,319.6],[486.4,319.7],[457.4,303],[456.3,300.1],[460.7,296.1],[474.3,305.6],[483.1,308.3]]},{"k":"m","hi":0,"c":[272.3,85.9],"r":[[233,119.8],[228,118.9],[227.4,117.2],[229.4,116.2],[226.9,115.8],[231.9,112.3],[227.5,113.7],[228.2,111.4],[231.8,110.2],[229,110],[239.2,105.4],[229.2,109.1],[233.2,101.5],[240.5,100.9],[241.3,102.3],[245.6,100.5],[244.5,99.8],[245.6,98.9],[243.6,100.7],[233.5,101],[238.3,96.4],[243.1,95.9],[239.1,95.8],[267.6,84.6],[272.9,85.2],[277.7,82.9],[278.9,81.5],[268.3,84.8],[286.8,74.2],[292.3,73],[287.8,73.6],[297.2,67.9],[302,67.1],[297.9,67.4],[307.2,61.9],[313,61.6],[308.5,61.2],[311.9,59.4],[314.5,60.7],[315.6,59.7],[313.4,58.9],[319.9,56],[320.3,57.6],[321.7,55.2],[328.9,54.4],[325,54.2],[357.5,45.5],[371.1,46.3],[328.7,60.9],[273.5,94.1],[254.3,104.1],[233,119.8]]},{"k":"m","hi":0,"c":[292.6,205],"r":[[290,187.6],[301.8,188.5],[321.3,204],[324.1,217.3],[322.4,223.8],[318,228.4],[289.4,233.9],[283.1,231.7],[284.3,224.1],[290.4,212.8],[301.5,205.2],[302.3,201.3],[299.2,198.7],[294.7,198],[288.7,202.1],[278.6,204.6],[269.7,200.7],[266.1,194.5],[268,190.9],[273.7,187.7],[280.9,186.5],[290,187.6]]},{"k":"m","hi":0,"c":[215.9,252.9],"r":[[230.9,276.7],[227.3,273.4],[224,266.5],[214.8,260.7],[212.2,243.9],[208.1,240],[196.7,235.7],[195.2,233.4],[195.8,230.9],[199.8,230.2],[219,241.5],[221.9,254],[228.4,260.6],[233,269.9],[230.9,276.7]]},{"k":"m","hi":0,"c":[130.8,250.4],"r":[[128.5,245.5],[146.6,250.2],[146.5,256.9],[144,257.8],[133.7,256.1],[118.1,251.7],[112.6,245.8],[118.8,244],[128.5,245.5]]},{"k":"p","hi":0,"c":[102.3,633.3],"r":[[101.6,624.6],[105.5,622.1],[106.7,623.1],[112.5,635],[112.4,638.8],[110.1,639],[108.5,637.2],[109,639.4],[107.2,640.7],[106,637.1],[106.6,640.9],[104.8,641.2],[104.4,639.8],[104.2,641.2],[101.9,641.6],[102,640.3],[99.9,641.5],[95.2,632.7],[96.6,629],[95.3,629.8],[93.8,628.4],[95.9,627.6],[93.2,627.3],[90.1,621.1],[95.7,621.4],[101.6,624.6]]},{"k":"p","hi":0,"c":[465.3,220.9],"r":[[461.4,223.9],[464.6,215.5],[467,215.4],[470.8,220.1],[469.8,222.2],[461.8,225.2],[461.4,223.9]]},{"k":"p","hi":0,"c":[334,230.6],"r":[[331.8,232.6],[332.6,227.5],[338.9,227],[336.8,231.8],[333.1,232.5],[333.2,230.4],[331.8,232.6]]},{"k":"p","hi":0,"c":[897.6,579.6],"r":[[897.1,584.6],[893.8,582.4],[891.4,577.4],[890.6,572.5],[892.9,570.2],[896.4,570.6],[903.1,576.5],[900.6,577.3],[903.2,578.9],[901.9,582],[898.1,578.1],[901.5,584.8],[900.2,585.3],[895.7,580.5],[898.4,587.1],[897.1,584.6]]},{"k":"t","hi":0,"c":[266.9,814.7],"r":[[308.1,819.5],[295.5,842.7],[282.3,848.8],[254,870.3],[249.8,866.2],[247.1,861.1],[251,854.9],[248.9,844.5],[249.7,841.4],[254.7,842.8],[250.6,831.4],[255.5,826.1],[252.5,821.9],[238,825.5],[238.9,814.1],[228.1,808.9],[227.9,796.1],[242,782.5],[252.1,763.2],[266.2,754.9],[282,736.7],[283.6,761.9],[296.9,780.9],[310.5,787.4],[316.4,793.8],[316.4,799.9],[308.1,819.5]]},{"k":"t","hi":0,"c":[400.4,168.8],"r":[[399.2,188.8],[385.2,185.9],[380.9,179.4],[380.5,172.5],[385.5,161.3],[392.2,152.1],[401.3,147.4],[410.2,147.2],[418.5,154.2],[420.4,163.2],[419.4,169.2],[413.2,184.3],[399.2,188.8]]},{"k":"t","hi":0,"c":[981.1,125.7],"r":[[989.5,132.8],[980,132.4],[966.5,127.7],[964.8,123.6],[966.2,118.4],[973,115.6],[989.9,119.5],[991.4,124.9],[999.7,129.1],[989.5,132.8]]},{"k":"t","hi":0,"c":[863.2,416.9],"r":[[889.2,426.3],[889.2,436.2],[880,440.1],[874.9,439.5],[864.1,432.8],[858.6,434.1],[852.8,432.1],[846.2,427],[838.8,424.1],[833.9,416.3],[826.8,409.4],[825.9,403.2],[831.5,397.6],[862.7,379.5],[869.4,385.8],[879.7,389.9],[893.7,406.2],[894.6,414.4],[889.2,426.3]]},{"k":"t","hi":0,"c":[868.8,510.8],"r":[[889.8,522.9],[889.1,525.7],[883.6,527.5],[871.2,523.2],[860.5,525.6],[858.7,521.7],[853.3,520],[852.5,510.9],[844.1,501.4],[850.2,490.8],[854.3,488.9],[863,491.5],[864.9,493.7],[875.1,494.9],[883.7,505.7],[885.9,515.8],[889.8,522.9]]},{"k":"t","hi":0,"c":[817.5,457.3],"r":[[824.8,433.3],[826.6,441.9],[832.7,447.6],[836.1,465.3],[835.7,471.7],[828.5,475.7],[825,482.3],[812.7,483],[810.5,482.1],[803.8,472.9],[800.2,461.5],[800.3,454.8],[803.5,448.9],[803.8,443.5],[812.2,440.9],[816.4,434.8],[824.8,433.3]]},{"k":"d","hi":0,"c":[312.9,396.2],"r":[[306,370.1],[322.5,371.5],[321.2,380.4],[316.4,389.2],[316,398.1],[323.4,410.6],[325.1,412.3],[328.6,411.4],[326.1,419.4],[328.5,422.9],[269.2,425.2],[278.1,370],[306,370.1]]},{"k":"d","hi":0,"c":[328.4,478.8],"r":[[346.9,481.7],[330.1,498],[328,482.7],[324.3,479.4],[315.6,487.2],[310.5,495.2],[305.5,493.8],[303.6,478.2],[306.1,464.7],[314.9,452.7],[356.1,453.7],[356.8,476.9],[352.7,477.6],[346.9,481.7]]},{"k":"d","hi":0,"c":[282.8,454.9],"r":[[279.6,357.3],[285.2,356.5],[295.2,359.2],[307.1,364.2],[314.2,364.9],[319.4,368.3],[321.2,373.4],[320.4,378.1],[315.8,386.6],[314.9,398.3],[323.4,413.9],[326.6,414.3],[324.7,418.5],[326.5,436.8],[324.9,438.7],[326.3,439.6],[321.9,447],[320.6,445.6],[316.3,447.4],[310.6,458.8],[304.3,466.6],[303.1,476.7],[305.1,494.1],[309.4,495.8],[323.9,480],[327.7,483.6],[330,499.4],[327.1,507.4],[318,513],[315.7,527.3],[312.9,532],[317.4,548.3],[314.8,569.7],[310.1,575.7],[311.8,579.6],[304.9,587.3],[292.4,584.7],[288.3,587.6],[280.7,584.2],[271.1,582.5],[267.5,583.6],[264.2,578.5],[256,581.3],[241.8,577.1],[230.9,579.4],[224.9,574],[220.5,573.7],[226.9,504.4],[219.6,467.3],[227.5,442.2],[227.4,433.8],[219.7,431.7],[217.5,423.7],[218.6,411],[224.9,399.5],[221.8,389.1],[231.4,369.7],[237.2,367.7],[241,363],[241.8,354],[246.5,348.1],[251.9,345.1],[256.6,343.5],[260.9,344.1],[265.8,346.4],[266.9,350.6],[278.9,353.6],[279.6,357.3]]},{"k":"d","hi":0,"c":[627.6,398.7],"r":[[606.7,429.1],[602.3,427.6],[600.7,425.3],[599.8,403.4],[601,399.8],[618.4,383.4],[642.3,369.4],[646.3,367.7],[651.2,368.5],[654.4,373],[654.5,383],[652,390.2],[646.9,397.6],[634.3,409],[624.2,423.7],[606.7,429.1]]},{"k":"d","hi":0,"c":[388.8,351.4],"r":[[392.4,367.7],[382.7,366.4],[374.6,362.6],[369.2,356.3],[367.6,351.7],[368.5,344.4],[370.4,339.1],[373.9,335.4],[398.2,332.3],[409.3,336.4],[416,344.8],[416.5,352.9],[411.3,361.5],[392.4,367.7]]},{"k":"d","hi":0,"c":[548.9,268.4],"r":[[541,238.5],[538.8,239.6],[540,242.5],[538.2,244],[539.4,251.9],[544.5,255],[552.6,264.1],[556.7,265.5],[560.9,276.5],[568.4,284.1],[570.4,282.3],[569.8,280.2],[578.5,274.1],[590,276.2],[593.9,279.4],[571.2,306.5],[563.2,311.6],[556.6,311.3],[544.5,305.8],[526.1,288.7],[519.1,284.8],[514.9,277.8],[514,268.8],[515.5,262.6],[532.2,244.4],[543.2,226.1],[543.9,234.5],[541,238.5]]},{"k":"d","hi":0,"c":[567.4,251.3],"r":[[596.7,233.4],[607.3,247.9],[607.9,254.8],[604.2,263.4],[593.9,279.4],[590,276.2],[578.5,274.1],[569.8,280.2],[570.4,282.3],[568.4,284.1],[560.9,276.5],[556.7,265.5],[552.6,264.1],[544.5,255],[539.4,251.9],[538.2,244],[540,241.5],[538.7,239.7],[542.5,237.6],[543.9,234.5],[543.2,226.1],[553.6,210.5],[566.1,208.5],[581.7,218.1],[596.7,233.4]]},{"k":"p","hi":0,"c":[877.1,366.3],"r":[[874.1,354.4],[879.2,353.4],[887.6,357.3],[888.3,368.7],[895,374.3],[887.3,378.1],[882.7,384.3],[870.8,385.6],[862.4,378.2],[860.9,367.4],[868.9,353.3],[871.5,352.2],[874.1,354.4]]},{"k":"p","hi":0,"c":[715.1,281.6],"r":[[741.6,267.1],[748.3,267.7],[758.6,272],[760.8,275.3],[760,279.3],[757.2,281.5],[746.9,283.8],[712,304.4],[700.4,305.7],[695.7,307.9],[673.2,299.9],[664.5,292.6],[657.3,282.9],[659.6,279.3],[669.4,278.3],[694.4,263.3],[730.5,260.2],[741.6,267.1]]},{"k":"p","hi":0,"c":[668.9,87.2],"r":[[706.6,48.6],[708.2,54.2],[710.5,56],[709.4,59.9],[711.2,60.6],[712.4,64.5],[719.2,68.3],[724.1,82],[744.5,102.9],[760.6,125.6],[764.5,134.4],[756.4,141.4],[749.9,139.7],[727.2,141.4],[657.1,142.3],[643,131.2],[633,128.1],[617.7,126.7],[606.7,122.3],[606.9,119],[614.7,107.1],[614.8,104.7],[588.7,88],[593.6,81.1],[590.5,73.8],[593.9,68],[599.5,64.6],[612.3,64.2],[618,66.4],[628.9,67.4],[658,64.6],[662.1,59.4],[668,59.3],[662.3,58.6],[668.3,53.6],[701.1,46.7],[706.6,48.6]]},{"k":"p","hi":0,"c":[483.6,214.9],"r":[[475.3,194.1],[484.6,194.2],[490.9,196.2],[495.2,194],[497.3,196.1],[502.3,196.9],[507.9,212.1],[514.8,220.5],[515,226.6],[502.1,232.7],[497.4,238.1],[491.9,235.2],[487.5,234.9],[484.1,231.1],[487.9,227.3],[499.6,227.4],[496.9,225.3],[500.8,214.8],[499.3,213.2],[493.5,213.9],[487.7,211.8],[474.6,217],[469.7,222],[460.8,224.3],[456,231.7],[448.6,230.1],[442.1,219.3],[442.3,210.7],[458.5,202],[462.9,196],[471.1,193.6],[475.3,194.1]]},{"k":"p","hi":0,"c":[322.4,362.3],"r":[[321,371.7],[313.1,361.4],[321.5,357.3],[319.6,358.5],[323.8,356.7],[328.9,357.5],[330.4,363.9],[321,371.7]]},{"k":"p","hi":0,"c":[596.4,430.3],"r":[[599.4,429],[598.6,436.1],[596.9,433.9],[597,435],[594.1,435.3],[591.4,431.6],[590.5,426.1],[597.8,422.9],[599.4,424.3],[599.4,429]]},{"k":"p","hi":0,"c":[809.5,511.3],"r":[[804.7,504.2],[810.4,497.4],[815.9,502.1],[818.6,510.7],[816.7,508.6],[817.9,511.9],[813.6,515],[810.9,519.7],[810.4,515.7],[809.2,518.6],[807.3,518.7],[806.8,514.8],[805.1,517.7],[805.2,511.3],[801.6,516.6],[803.1,505.1],[804.7,504.2]]},{"k":"p","hi":0,"c":[761.4,447.6],"r":[[759,430.5],[762.8,429.1],[765.5,430.1],[775.6,442.4],[776.7,445.8],[773.3,447.8],[770.2,437.5],[769.9,439.3],[767.7,438.9],[770.2,440.9],[769.3,446.2],[770.8,450.2],[768.1,455.7],[766.8,455.1],[767.8,452.4],[765.6,452.8],[765.9,449.2],[763,456.4],[762.1,451.1],[761.4,456.9],[758.9,453],[759.1,457.6],[757.5,456.6],[756.7,458.3],[755.7,452.7],[755.4,457.5],[753.1,456.5],[751.9,457.7],[752.3,452.5],[750.2,450.1],[752,452.7],[748.3,457.6],[747.1,446.4],[750.3,436.4],[750.4,429.8],[759,430.5]]},{"k":"p","hi":0,"c":[771.5,450.7],"r":[[772.2,453.1],[770.2,453.3],[771.3,450.6],[770.5,445],[772.7,449],[772.2,453.1]]},{"k":"m","hi":0,"c":[30.1,373.8],"r":[[13.2,386.9],[6.3,388.6],[3.8,386.6],[20.3,371.1],[29,365.4],[54.5,356.7],[58.9,355.7],[60.6,357.4],[48.7,370.9],[31.4,374.9],[26.7,377.4],[24.6,380.9],[13.2,386.9]]},{"k":"m","hi":0,"c":[292.5,845.6],"r":[[278.5,872],[275.4,877.5],[272.7,877.3],[281.8,855.3],[285.4,851.6],[284.8,849],[287.9,842.7],[296.1,836.4],[304.6,818.1],[313,805.2],[314.8,805.2],[315.5,807],[312.3,816.2],[299.7,845.1],[298.9,850.5],[288.9,857.6],[286.1,863.3],[281.7,864.8],[278.5,872]]},{"k":"m","hi":0,"c":[1193.9,754],"r":[[1191.5,735.9],[1204.3,740.2],[1219.2,755.5],[1230.4,779.9],[1235.6,787.5],[1239.5,790.1],[1239.7,793.5],[1236.3,793.9],[1229.8,790.7],[1219.6,773.5],[1208.8,763.9],[1198.8,759.4],[1173.8,741.5],[1157.9,736.1],[1135.1,732.8],[1134,729.8],[1143.8,719.5],[1147.9,722.1],[1162.7,723.1],[1170.8,728.3],[1191.5,735.9]]},{"k":"m","hi":0,"c":[819.1,213.1],"r":[[842.5,222.4],[837,225.2],[824,223.8],[808.3,217.1],[795,213.9],[788.6,207.6],[788.1,203.6],[795.7,197.7],[807.4,198],[834.3,208.3],[840.9,212.8],[843.9,217.3],[842.5,222.4]]},{"k":"m","hi":0,"c":[1025.2,265.8],"r":[[1032.8,261.2],[1034.5,267.9],[1028.3,274.7],[1022.4,277.9],[1022.7,280.9],[1019.7,279.5],[1013.2,270.7],[1012.7,263.6],[1019.6,260.1],[1020.5,254.1],[1031.8,249.4],[1036.9,254],[1032.8,261.2]]},{"k":"m","hi":0,"c":[1029.7,68.7],"r":[[1061.2,81.1],[1012.1,68.5],[997.8,61.9],[987.2,53],[994.5,52.9],[1012.6,62.1],[1050.7,71.8],[1057.9,75.2],[1061.6,79.2],[1061.2,81.1]]},{"k":"m","hi":0,"c":[788.7,448.5],"r":[[794,459.3],[789.3,460.4],[786.5,457.3],[784.5,449.1],[785.8,441],[783,436.2],[783.8,434.7],[791.1,440.9],[794.8,446.9],[794,459.3]]},{"k":"m","hi":0,"c":[887.6,261.2],"r":[[905.4,260.3],[907.3,264.6],[901.7,268.1],[875.3,263.3],[871.3,266.2],[864.6,261.6],[865.9,256.1],[877.1,253.7],[901.7,257.8],[905.4,260.3]]},{"k":"m","hi":0,"c":[768.9,168.7],"r":[[783.3,173.5],[752.9,176],[751.2,173.7],[751.3,164.6],[752.2,162.9],[779.4,161.1],[782.5,163.9],[784.2,169.3],[783.3,173.5]]},{"k":"m","hi":0,"c":[746.1,172.4],"r":[[753.9,188.4],[754.3,194.2],[750.2,193.4],[737.2,184.4],[734.9,172],[735,161.8],[736.8,158.4],[742.6,156.6],[745.2,153.1],[748.8,153.5],[751.3,157.4],[751.7,173],[749.7,179.1],[753.9,188.4]]},{"k":"m","hi":0,"c":[770,181.4],"r":[[786.7,178.8],[790.6,183.9],[786.9,187.1],[778.8,182],[773.3,180.9],[761.8,181.7],[757.6,186.3],[753.1,188.2],[748,184.6],[752.5,177.7],[761.1,174.6],[773.3,173.8],[786.7,178.8]]},{"k":"m","hi":0,"c":[927.3,291.6],"r":[[932.5,318.8],[926.8,319.2],[926.5,313.1],[920.8,292.7],[922.5,284.2],[918.1,263.6],[923.2,260.5],[928.4,262.7],[930.2,266.8],[930.6,286.8],[935.3,311.5],[932.5,318.8]]},{"k":"m","hi":0,"c":[918.1,306.9],"r":[[923.8,325.5],[917.4,324.7],[913.9,319.7],[907.8,288.1],[907.8,271.7],[911.2,266.5],[922.9,301],[926.6,321.7],[926.1,324.6],[923.8,325.5]]},{"k":"m","hi":0,"c":[910.2,336.1],"r":[[927.3,326],[931.2,332],[931.1,334.5],[939,343.9],[937.8,347.5],[925.6,336.8],[925.6,340.2],[921.1,339.6],[922.3,342.3],[920.8,346],[913.8,344.4],[906.9,346.5],[900.4,345.8],[889.8,340.2],[875.1,340.6],[872.2,338.2],[870,332.8],[871.4,328.8],[874.7,326.9],[900.3,329.7],[913.7,325.3],[920.7,326.6],[925.8,324.8],[927.3,326]]},{"k":"m","hi":0,"c":[887.8,391.1],"r":[[896.6,380.1],[898.3,379.2],[901.1,386.8],[900,394.6],[895.3,399.2],[889.3,399.5],[886,404.6],[886,407.6],[881.5,408.7],[872.9,402],[868,390.8],[870.5,386.3],[882.7,384.3],[887.9,377.9],[891.7,376.2],[896.6,380.1]]},{"k":"m","hi":0,"c":[872.3,531],"r":[[860.7,526.3],[885.8,528.1],[890.3,526.4],[892.8,530],[892.7,534.3],[889.1,537.3],[878.9,535],[873.1,536.2],[868.1,539.7],[857.5,535.2],[853.5,530.9],[852.7,526.5],[856,521.4],[860.7,526.3]]},{"k":"m","hi":0,"c":[799.8,420.3],"r":[[797,440.1],[793.4,438.5],[790.5,431.5],[793.7,413],[799.6,404.1],[806.2,399.8],[808.2,401.9],[808.7,407.5],[803.2,416.6],[800.7,430.3],[797,440.1]]},{"k":"m","hi":0,"c":[801,482.3],"r":[[806.5,503.8],[804.1,500.8],[799.5,482],[794.1,473.6],[791.9,465.1],[794,461.1],[799.2,462.6],[801.1,470.4],[806.1,479.5],[808.2,503.1],[806.5,503.8]]},{"k":"m","hi":0,"c":[671.3,584.2],"r":[[678.5,572.8],[678.9,580.1],[669.7,587.7],[673,596.2],[672.7,598.4],[670.8,598.9],[667.8,597.2],[663.1,584.6],[661.7,573.3],[667.2,575.4],[673.3,572.8],[678.5,572.8]]},{"k":"m","hi":0,"c":[671.5,455.2],"r":[[683.8,457.4],[677.6,457.8],[670.8,462.1],[662.6,463.7],[652.9,463.6],[649.4,459.9],[652.4,453.9],[670.2,449.4],[679.4,444.5],[686.3,443.9],[689,449.3],[683.8,457.4]]},{"k":"m","hi":0,"c":[640.4,338.5],"r":[[636.8,343.8],[632.5,341.7],[633.1,332.6],[641.5,331.6],[651.4,334.4],[650.8,341.4],[636.8,343.8]]},{"k":"m","hi":0,"c":[709.9,239.6],"r":[[722.5,238.7],[730.9,243.4],[730.5,247.3],[723.3,248.5],[706.6,242.3],[698.9,241.6],[691.9,238.3],[691.2,234.3],[693,231],[697.7,231.2],[722.5,238.7]]},{"k":"m","hi":0,"c":[681.6,230.4],"r":[[696.7,224.4],[703.2,221.6],[705.1,228.9],[693.1,229.1],[689.4,235.4],[682.3,236],[674.9,239.9],[667.7,239.8],[666.4,237],[661.1,236.1],[662.1,233.3],[665.6,232],[671.3,225.4],[682.1,224.1],[688.1,218.8],[696.7,224.4]]},{"k":"m","hi":0,"c":[784,413.9],"r":[[794,407.9],[790.3,415.7],[790.7,420.1],[788.9,422.1],[779.8,419.8],[769.8,420.1],[767.3,418.4],[768,413.3],[785,409.4],[787.3,406.2],[792.6,406.2],[794,407.9]]},{"k":"m","hi":1,"c":[436,268.7],"r":[[440.2,263.4],[447.5,269.5],[451.5,275.5],[451.5,282.2],[449.9,284.5],[444.8,284.8],[438.3,279.2],[435.4,272.5],[430.4,270.1],[430.1,266],[417.6,263.6],[416.6,261.4],[419,257],[426.7,255.2],[434.6,257.4],[436.9,261.8],[440.2,263.4]]},{"k":"m","hi":0,"c":[388.2,264.5],"r":[[372.9,260.9],[374.4,260.3],[377.6,264.1],[391,267.3],[405.7,266.8],[412.7,264.4],[416.3,259.8],[417.5,261.9],[413.3,268.5],[408.8,271.7],[394.8,274.6],[382.5,272.7],[361.4,264.4],[362.1,261.4],[365.6,258.5],[369.2,258.4],[372.9,260.9]]},{"k":"m","hi":0,"c":[486.8,354.9],"r":[[506.6,383.4],[495.3,377.8],[492.5,374.7],[479.8,352.2],[478.4,344.3],[470.4,338.2],[466.6,328.7],[467.4,324.7],[469.7,325.2],[475.2,334],[481.7,339.1],[484.5,348.6],[496.6,366.2],[508.5,377.1],[508.7,381],[506.6,383.4]]},{"k":"m","hi":0,"c":[300.8,246.1],"r":[[292.6,243.7],[303.7,244.9],[314.7,243.8],[318.7,245.6],[317.1,249.1],[313.8,251.1],[300.1,252.8],[286.5,249.3],[284.4,242],[285,241],[292.6,243.7]]},{"k":"m","hi":1,"c":[254,239.5],"r":[[248.5,228.9],[267.6,232.5],[275,235.5],[278.4,242.3],[277.6,248.7],[273.7,252],[269.6,250.8],[260.8,259],[259.1,258.6],[256.8,254.5],[246,244.8],[240.3,243.6],[235.9,233.2],[236.6,229.6],[231.5,226.5],[230.7,221.6],[235.1,219.7],[248.5,228.9]]},{"k":"m","hi":0,"c":[98.6,248],"r":[[107,245.9],[114.7,247.1],[113.3,249.5],[110.3,250.4],[79.8,251.2],[75.9,248.8],[80.5,245.1],[107,245.9]]},{"k":"m","hi":0,"c":[86.7,301.2],"r":[[86.3,305.7],[76.3,304.8],[74.5,302.8],[84.3,296.3],[89.8,295.4],[95,297.2],[95.5,298.9],[92.6,304],[86.3,305.7]]},{"k":"m","hi":0,"c":[79.6,292.1],"r":[[92.6,287.8],[95.1,289],[91.7,292.8],[80.6,293.3],[60.5,300.6],[57.6,300.2],[62.5,294.4],[77.5,288.4],[85.7,286.8],[92.6,287.8]]},{"k":"m","hi":0,"c":[446.9,526.1],"r":[[443,537.4],[437.8,537.4],[430.3,541.7],[426.7,541.1],[427.1,530.5],[432.4,521.4],[449.4,510.9],[464.3,507.5],[468.1,508.2],[469.3,514.1],[468,522.6],[450.4,529.5],[443,537.4]]},{"k":"d","hi":0,"c":[177.6,428.1],"r":[[181.9,437.3],[175,439.9],[169.4,439.1],[165.4,430.4],[172.3,414.1],[182.9,411.7],[192.1,414.7],[181.9,437.3]]},{"k":"d","hi":0,"c":[42.2,382],"r":[[37.6,399.1],[25,403.6],[7.3,401.1],[2.6,397.1],[3.5,392.7],[8.8,389.7],[29.8,381.2],[39,373.9],[48.7,370.9],[64.1,360.6],[69.1,360.4],[72.7,366.2],[71.1,369.7],[65.3,369.9],[62.8,375.7],[54.6,380.3],[59.3,384],[37.6,399.1]]},{"k":"d","hi":0,"c":[165,485.7],"r":[[184.4,535.6],[179.6,539.3],[153.6,530],[146,524.2],[143.2,515.6],[141.4,482.4],[136.1,477.9],[137.4,470.4],[143.3,460.9],[140.2,425.9],[144.5,423.9],[153.4,435.7],[157.5,449.6],[177.4,460.4],[188.1,461.9],[192.7,470.3],[194.5,476.7],[193.4,486.9],[185.9,509.9],[188.3,527.4],[184.4,535.6]]},{"k":"d","hi":0,"c":[120.6,459.1],"r":[[144.9,450.6],[144.1,457.7],[137.4,470.2],[124.1,476.5],[113.2,478.9],[99.5,474.3],[100.1,465.4],[95.8,462.1],[96.4,453.6],[103.1,448.7],[107.4,447.7],[121.2,457.2],[132.6,451.2],[144.5,441.9],[144.9,450.6]]},{"k":"d","hi":0,"c":[138.5,416.2],"r":[[136.6,402.8],[137.4,405.9],[143.6,407.9],[152.4,406.8],[151.1,411.2],[155.9,418.3],[159.5,414.5],[158.8,430],[162.8,439.7],[159.1,447.3],[155.5,444.4],[154,435.8],[145.3,424.5],[141.8,423.1],[139.6,426.3],[134.2,427.9],[130.3,426.8],[131.3,419.4],[129.8,416.5],[127,416.5],[126.1,419.9],[123,421.8],[121.2,420.2],[118.6,402.8],[124.2,399.6],[125.1,402.4],[128.3,398],[128.1,402.1],[130.7,405.3],[131,401.1],[134.1,396.8],[136.6,402.8]]},{"k":"d","hi":0,"c":[248,391.4],"r":[[283,381.5],[282.1,388.2],[277,395],[269,403.8],[254.9,412.7],[245.2,427.5],[234.4,424.9],[222.1,415.5],[226.2,405.7],[225.9,399.8],[229.7,387.4],[232.1,385.8],[235.5,387.9],[239.9,377.7],[236.5,372.6],[237,368.2],[245.3,359.6],[252.7,361.7],[283,381.5]]},{"k":"d","hi":0,"c":[141.2,372.1],"r":[[132.6,385.9],[121.9,386.6],[121.9,383.4],[117,381],[121.7,375.3],[139.3,363.8],[159.3,344.4],[163.4,345.1],[164.1,363.2],[162.7,367.6],[159.4,371.3],[139.4,383.6],[132.6,385.9]]},{"k":"d","hi":0,"c":[96.2,363.8],"r":[[114.2,360.5],[111.9,368.8],[101.7,374.2],[89.2,376.2],[83.9,380.7],[79.6,379.4],[72.9,370.9],[73.1,366.8],[75.6,364.9],[77.9,365.8],[83.4,363.2],[89.4,364.5],[96.9,362.8],[102.1,358.7],[103.7,352.7],[107.2,352.4],[111,349],[116.5,349.7],[118.6,353.5],[114.2,360.5]]},{"k":"d","hi":0,"c":[58.1,421.9],"r":[[52,443.4],[43.5,446.8],[39.7,443.6],[28.6,441.6],[29.1,433.6],[52.8,418.7],[59,410.4],[60.9,402.8],[74.3,391.5],[80.7,393],[78.9,400.1],[80.2,407.1],[74.8,409.8],[61.8,429],[60.6,435.2],[52,443.4]]},{"k":"d","hi":0,"c":[16.3,463],"r":[[15.9,483],[7.5,489.3],[-2.2,489.1],[-15.2,477.9],[-17,472.5],[-15.9,467.7],[5.3,446.9],[18.1,438.2],[31.9,431.3],[48.3,432.7],[52.6,445.3],[49.8,454.2],[33.1,470.3],[15.9,483]]},{"k":"d","hi":0,"c":[887,283.8],"r":[[881.5,267.4],[902.3,272.7],[906,275.7],[906.5,282.1],[904.6,288.3],[906.4,296.4],[903.4,301.9],[898.8,299],[890.8,297.8],[881.3,299.2],[867.6,297.1],[864.4,285.9],[866.1,277.4],[869.2,272.8],[873.4,271.5],[875,272.7],[881.5,267.4]]},{"k":"d","hi":0,"c":[704.4,285.6],"r":[[714,301.2],[697.7,300.9],[682.2,295.8],[673.7,290.4],[673,285.6],[674.5,283.6],[679.8,282.1],[687.5,275.1],[718.9,270.5],[732.4,272.3],[736.7,274.9],[739.2,279.9],[738.5,284.3],[714,301.2]]},{"k":"d","hi":0,"c":[524,356.4],"r":[[534.8,374.4],[526,372.5],[515.6,360.9],[511.6,347.9],[512.3,341],[514.6,336.8],[516.8,336.6],[522.6,340.3],[537.1,364.7],[537.3,370.6],[534.8,374.4]]},{"k":"p","hi":0,"c":[308.3,740.1],"r":[[304.4,711.8],[306,716.9],[309.2,712.4],[310.3,714.2],[313.5,714.8],[313.8,727.2],[317.2,732.9],[318.3,739.6],[324.6,744.8],[328.8,757.2],[325.3,760.5],[327.5,772],[323.1,778.9],[317.7,781.3],[318.7,790.8],[302.7,782.2],[296.6,762.5],[290,754.4],[288.9,734.7],[291.3,728.7],[289,727.9],[288.8,719.1],[296.9,715.8],[299.8,710.8],[304.4,711.8]]},{"k":"t","hi":0,"c":[144,616.3],"r":[[143.8,633.9],[142.4,638.3],[137.8,643.4],[133.2,644.5],[131.6,637.5],[125.7,637.2],[118.4,626.6],[123.3,620.6],[122.5,618.3],[130.6,609.1],[134,608.1],[138.4,600.4],[142.7,596.9],[143.3,591.1],[146.8,588.6],[154.4,588.4],[161.1,592.6],[166.9,593.1],[178.7,599.3],[175.9,609.5],[165.1,619.9],[150,629.1],[144.7,630.3],[143.8,633.9]]},{"k":"t","hi":0,"c":[208,828.6],"r":[[226.7,846.5],[220.5,851.2],[214,847],[209.8,848],[204.2,852.9],[196.5,848.4],[191.6,842.4],[190,834.7],[193.6,834.3],[197,829.3],[198.9,815.4],[196.4,796.5],[197.6,794.1],[201.8,795.1],[204.9,800.9],[214.2,804.4],[217.5,808.8],[228.8,831.7],[229.8,843],[226.7,846.5]]},{"k":"t","hi":0,"c":[642.7,200.4],"r":[[642.8,181.6],[662.5,184.4],[670.8,189.2],[668.9,196.6],[669.9,206],[667.6,212.6],[661.5,214],[647.5,213.2],[641,218.1],[632.9,218.8],[614.1,215.3],[609.8,212.8],[610.5,196.1],[617.5,185.2],[623.4,181.4],[642.8,181.6]]},{"k":"t","hi":0,"c":[513.6,241.4],"r":[[523,248.5],[519.4,250.7],[513.5,249.5],[506.3,250.9],[498.9,248.3],[497.6,244],[499.5,236.1],[502.3,232.7],[514.5,227.8],[524.5,230.9],[526.7,233],[527.2,237],[523,248.5]]},{"k":"t","hi":0,"c":[882.2,136.4],"r":[[894.9,138.7],[898.2,148.6],[893.5,156.3],[891,156.5],[886.4,153.5],[875.1,154.9],[867.4,151.1],[867,142.5],[865.2,140.4],[860,151.8],[855.7,133.2],[861.3,124.7],[868.4,124],[884.6,110.7],[892.1,109.7],[897.6,112.3],[899.4,119.7],[895.1,127.1],[897,134.1],[894.9,138.7]]},{"k":"t","hi":0,"c":[878.5,311.1],"r":[[859.6,296.8],[880.9,299.8],[899.1,298.6],[912.3,312.2],[913.8,321.9],[908,326.5],[894.3,327.6],[871.7,324],[866.8,319.5],[861.6,318],[858.6,314.2],[855.7,301.1],[856.5,298.5],[859.6,296.8]]},{"k":"p","hi":0,"c":[726.9,231.6],"r":[[741.1,228.1],[749.1,235.5],[749.3,237.6],[745.6,238.8],[732.8,238.3],[717.5,235.3],[710.3,236],[705,231.8],[705.2,230.1],[709.7,229.8],[712.1,226.4],[722.9,222.8],[735.1,223.5],[741.1,228.1]]},{"k":"p","hi":0,"c":[795.1,304.3],"r":[[816.9,309.1],[817.4,313.2],[815.1,313.9],[802.8,310.2],[795.2,310.9],[778.1,307.1],[771.2,301.2],[770.2,291.6],[775.6,290.3],[787.6,294.6],[794,300.2],[816.9,309.1]]},{"k":"p","hi":0,"c":[514.4,94.2],"r":[[512.9,110.1],[498.8,110.1],[489.1,105.1],[486.4,98.2],[490.9,83],[497,78.2],[508.1,76.3],[528.8,75.5],[534.8,77.4],[538.3,83.7],[537.8,98],[534.8,105.5],[531.2,107.9],[512.9,110.1]]}],"provinces":[{"n":"北京","c":[942.5,274.1],"a":199,"r":[[[948.3,270.5],[949.3,269.8],[945.3,269.3],[942.4,266.1],[942.2,266.9],[941.2,266.8],[941.5,267.6],[940.5,267.3],[941.6,268.8],[940.1,268.6],[939.8,269.7],[937.1,270.9],[939.1,273.4],[938.5,274.5],[937.9,274.3],[936,275.6],[937.2,277.6],[936.3,277.9],[937.2,279.7],[938.2,279.5],[939.4,280.5],[940,279.6],[942.1,279.7],[944,281.1],[943.6,280.3],[944.4,279.7],[946.3,279.7],[947,278],[945.6,276.9],[945.3,275.6],[948.3,275.3],[949.3,274.1],[947.5,271.2],[948.3,270.5]]]},{"n":"天津","c":[950.8,282.6],"a":152,"r":[[[953.6,281.5],[954.3,281.4],[954.4,279.9],[952.4,279.9],[950.8,276.8],[950.8,275.9],[952.6,276.2],[952.3,275.3],[949.4,273.6],[948.2,275.3],[948.4,277.1],[949.1,277.4],[948.4,277.6],[948.9,279.2],[947.4,279.2],[947.1,278.6],[946.4,279.5],[948.1,284.2],[947.1,284.9],[947.5,287.6],[950,288.3],[950.5,289.2],[951.1,288.6],[951.5,289.4],[954.7,288.3],[953.8,286.9],[955.2,286.6],[954.9,284.1],[956,283.1],[954.3,281.8],[951.9,281.9],[952.4,281.3],[953.6,281.5]]]},{"n":"河北","c":[932.8,294.3],"a":2796,"r":[[[949,269.9],[947.5,271.2],[947.8,272.5],[949,273.8],[950.4,273.7],[952.3,275.3],[952.6,276.2],[950.8,275.9],[950.7,276.4],[952.4,279.9],[954.4,279.9],[954,281.9],[960.1,286.1],[959.9,284],[962.5,283.6],[962.4,284.1],[964.6,281.4],[964.3,278.4],[965.5,276.7],[967.4,276.3],[966,274],[965.2,273.7],[964,270.8],[961.8,270.9],[961,269.6],[960.2,269.7],[958.4,268.3],[958.5,267],[959.2,266.9],[958.5,266.1],[959.4,265.7],[960.1,263.7],[953.8,263.5],[951.5,259.9],[951.6,259.1],[952.5,259.5],[952.6,258.8],[951.9,256.9],[950.7,257.1],[950.4,255.9],[949.3,255.3],[949.3,253.9],[947.3,251.8],[945.1,251.9],[944.8,253.2],[942.6,253],[941.6,253.7],[941.9,255.7],[941.1,255.6],[942,256.6],[941.6,257.6],[940,258.1],[938.1,257.5],[937.1,259.5],[934.9,258],[932,260.1],[932.4,261.1],[931.2,261.4],[928.8,261.1],[928.8,258.8],[927.8,256.5],[925.6,256.2],[925.6,257.6],[924.5,257.9],[923.8,259.4],[924.5,261.9],[923.1,261.7],[922.2,262.7],[923.5,264.5],[922.4,265.7],[924.4,267.3],[927.2,272.4],[928.8,272.7],[928.5,273.4],[926,274.1],[926.2,275.2],[925.4,274.9],[925,275.8],[927.5,277.2],[928.7,277.1],[929.2,279.1],[930.5,279.9],[930.3,283.6],[929.8,284.5],[928.7,284.8],[927.6,284],[925.9,285.4],[926.8,287.5],[925.4,288.6],[925.1,290],[925.5,292.1],[927.7,293.1],[930,296.9],[929.7,297.5],[930.8,297.8],[929.1,302.7],[929.6,305.6],[929,305.3],[929,306.2],[927.6,307],[928.6,309],[930.7,310.6],[934.7,311.3],[936.7,312.6],[939,312.4],[939.2,313.3],[940.5,311.7],[942,312.9],[943.2,312.3],[941,309],[942.1,306.5],[943.5,306],[944.6,301],[946.5,300.7],[946.2,299.6],[946.8,298.7],[947.7,299.7],[949.7,296.1],[954.2,296.1],[954.9,294],[956.1,293.4],[956.9,291.1],[955.7,291.2],[954.2,288.8],[951.5,289.4],[951.1,288.6],[950.5,289.2],[950,288.3],[947.5,287.6],[947.1,284.9],[948.1,284.2],[946.4,279.5],[944.4,279.7],[943.6,280.3],[944,281.1],[942.1,279.7],[940,279.6],[939,280.4],[938.2,279.5],[937.2,279.7],[936.4,278.2],[937.2,277.6],[936,275.6],[937.9,274.3],[938.5,274.5],[939.1,273.4],[937.1,270.9],[939.8,269.7],[940.1,268.6],[941.6,268.8],[940.5,267.3],[941.5,267.6],[941.2,266.8],[942.2,266.9],[942.2,266.1],[945.3,269.3],[949,269.9]],[[948.3,275.1],[945.7,275.4],[945.3,276.2],[946.7,277.3],[946.8,278.8],[948.8,279.4],[948.4,277.6],[949.1,277.4],[948.1,276.4],[948.3,275.1]]]},{"n":"山西","c":[917.7,298.3],"a":1566,"r":[[[908.4,327.3],[911.7,327.1],[912.2,326],[913.7,325.3],[916.8,324.9],[918.2,322.8],[920,322.9],[919.7,320.7],[925,321.4],[926.4,320.5],[926.4,319.9],[927.4,320.2],[927.6,319.1],[928.5,319.3],[929.8,318.3],[929.9,317.1],[930.5,317.3],[929.9,315.5],[930.4,315.3],[930.1,310.3],[927.6,307],[929,306.2],[929,305.3],[929.6,305.6],[929.1,302.7],[930.8,297.8],[929.7,297.5],[930,296.9],[927.7,293.1],[925.5,292.1],[925.1,289.4],[926.8,287.5],[925.9,285.6],[926.6,284.6],[927.6,284],[928.2,284.8],[929.8,284.5],[930.5,283.2],[930,282.4],[930.5,279.9],[929.2,279.1],[928.7,277.1],[927.5,277.2],[925,275.8],[925.4,274.9],[926.2,275.2],[926,274.1],[928.5,273.4],[928.8,272.7],[927.2,272.4],[926.6,270.4],[925.3,269.1],[925.2,271],[923.8,271.6],[923.3,271.1],[921.9,272.7],[920.3,272.9],[919.6,272.1],[918.2,272.5],[916.5,274.3],[914.2,273.1],[913.3,273.5],[911.7,277.8],[911.7,279.4],[908.5,279.1],[907.9,281.2],[906.4,281.4],[907.4,282.4],[907,284.6],[906,285.5],[906.1,290.4],[903.9,292.9],[904.4,295.1],[906.2,296.9],[907,298.9],[906.7,299.9],[906.1,300],[906.6,301.5],[904.8,304],[905.4,307.3],[906.3,308.2],[906.6,312.2],[908.6,317.3],[906.9,324.6],[907.2,326.4],[908.4,327.3]]]},{"n":"内蒙古","c":[918,236.3],"a":25772,"r":[[[803.3,250.2],[809.3,260.6],[808,262.6],[810.8,265.7],[813.6,267.4],[814.1,270.6],[815.9,269.6],[815.4,269],[816.1,268.7],[817.2,270.3],[817,269.3],[818.3,268.6],[819.3,269.6],[819.6,267.9],[822.3,268],[823,267.2],[826.1,267.8],[827.2,269.2],[827.3,273.3],[825.3,275.8],[822.6,277],[825.3,277.2],[828.6,278.8],[830.7,281.5],[833.1,281.5],[833.5,285],[834.6,285.8],[836.4,285.1],[837.4,287.3],[840.7,288.4],[842.6,286.3],[840.6,284.4],[841.1,284.2],[844.8,282.9],[848.9,284.3],[851,282.1],[854.5,280.9],[856.2,281.3],[856.1,282.5],[857.6,285.4],[855.6,288.6],[852.8,290.9],[853.9,293.2],[852.9,294.3],[853.4,296],[855.5,296.8],[859.6,300.3],[867.3,297.5],[869.4,297.5],[869.4,296.8],[870.4,296.6],[869.9,288.6],[870.3,286.1],[871.2,283.8],[872.2,283.9],[872,282.8],[873.7,282.7],[874.2,281.7],[875.4,281.8],[877.3,285],[875.9,287.9],[875.6,291],[874.8,291.7],[878.4,293.4],[880.2,293.2],[882,295.2],[886.4,296.7],[886.9,298],[892.2,297.7],[891.8,294.2],[893,295.4],[893.8,294.5],[892.6,292.7],[893.1,290.6],[895,288.8],[894.7,288.1],[896.5,286.6],[897.2,284.7],[898.2,284.2],[897.8,282.7],[898.3,283.3],[900.1,282.6],[899.3,281],[901.2,282.3],[902.1,281.7],[903,282.8],[904.5,280.5],[906.1,279.8],[906.1,281.7],[907.8,281.3],[908.5,279.1],[911.7,279.4],[911.7,277.8],[913.3,273.5],[914.2,273.1],[916.5,274.3],[918.2,272.5],[919.6,272.1],[920.3,272.9],[921.5,272.8],[923.3,271.1],[923.8,271.6],[925.2,271],[925.3,269.1],[924.4,267.3],[922.4,265.7],[923.5,264.5],[922.2,262.8],[923.1,261.7],[924.5,261.9],[923.8,259.4],[924.5,257.9],[925.6,257.6],[925.6,256.2],[927.8,256.5],[928.8,258.8],[928.8,261.1],[931.2,261.4],[932.4,261.1],[932,260.1],[934.9,258],[937.1,259.5],[938.1,257.5],[940,258.1],[941.6,257.6],[942,256.6],[941.1,255.6],[941.9,255.7],[941.6,253.7],[942.6,253],[944.8,253.2],[945.1,251.9],[947.1,251.8],[949.3,253.9],[949.3,255.3],[950.4,255.9],[950.7,257.1],[951.9,256.9],[952.6,258.8],[952.5,259.5],[951.6,259.1],[951.5,259.9],[954.1,263.7],[957.2,263.2],[957.7,263.9],[959.9,264],[960.8,262.7],[960.8,261.4],[959.5,259.3],[959.5,256.6],[958.2,255.6],[959.6,253.9],[960.7,255.1],[962.4,255.5],[965.3,260.2],[966,258.1],[967.1,257.3],[967,256.5],[969.6,255],[970.9,255.1],[972.6,253.1],[974.1,252.7],[974.9,253.4],[975.9,252.3],[976,251.1],[979.2,251.2],[979.5,250.5],[978.5,249.9],[979.1,249.7],[982.3,250.9],[984.6,249.8],[984.4,248.4],[986.6,248.3],[986.6,245],[983.6,243.9],[983.4,243.3],[984.5,243.4],[984.1,242.9],[984.8,242.6],[982.5,239],[982.5,237.8],[980.2,236],[979.9,234.7],[977.3,236.7],[974.6,237],[974.2,235],[972.9,234.1],[972.7,232.4],[971.5,231.1],[971.9,227.9],[971.2,227.7],[971,226.5],[969.7,225.9],[969.1,224.2],[966.7,223.7],[967.6,222.6],[966.9,221.5],[967.4,221.3],[970.7,223.3],[971.8,222.2],[972.5,223.4],[974.3,224.1],[973.7,220.9],[975.4,220.6],[975.9,219.3],[973.9,216.5],[977.7,215.5],[977.2,213.7],[976.7,214.3],[976.5,213.2],[974.8,212.8],[975.7,214.2],[974.7,214.1],[974.6,215],[973.5,215.1],[972.2,213.1],[971.3,213],[971.6,212.1],[969.9,211.7],[968,209.7],[968.7,208],[971.9,206],[972.3,204.5],[974,203.7],[977.2,199.5],[979.6,202.6],[979.5,203.4],[980.1,202.8],[978.9,199.3],[979.3,194.6],[979.8,194],[981.3,194.5],[981.8,193.9],[981.4,191.7],[979.9,190],[980.5,189.9],[979.5,187.4],[980.1,186.5],[979.5,186.2],[980.5,185.3],[980.5,183.6],[982,182.4],[981,180.9],[982.4,179],[975.8,173.6],[974.3,173.3],[973.4,175.6],[970.9,175.6],[970.7,176.5],[965.8,175.5],[965.7,176.1],[964.4,176.5],[961.4,176.2],[956.9,170],[957.4,168.5],[955.3,168.1],[952.7,166.3],[951.8,168.1],[950.3,167.9],[949.5,166.9],[946.1,165.6],[948.8,162.3],[947.6,160.5],[946.1,159.7],[942,160.2],[939.7,163.4],[938.2,164.2],[939,165.7],[941.3,165.3],[943.4,166.1],[943.2,167.9],[944.7,169.2],[944.5,171.1],[941.4,173.2],[941.3,175.8],[940.5,177],[940.8,178],[939.6,179.8],[940,180.7],[938.4,183.8],[940,184.1],[940.4,185.7],[939.2,187.2],[935.9,187.7],[931.8,191.1],[923.8,188.4],[920.8,199.7],[921.5,201.9],[919.8,202.8],[920.6,204.8],[923.6,206.8],[925.3,205.2],[928.8,205],[933.4,207.2],[935.4,204],[940.5,204.2],[950.1,211.1],[952.3,213.6],[952.7,215.6],[952,215.5],[951.3,216.4],[949.2,216.2],[945.7,214.7],[945.1,215.5],[941.7,215],[938.4,216.9],[936,216.4],[936.2,218.3],[932.5,218.1],[931,218.9],[929.6,221.8],[930.1,223.5],[929.5,224.3],[928.6,224.3],[926.8,226.3],[924.6,226.9],[919.1,226.9],[918.8,228.5],[917,230.7],[914.1,232.6],[908.5,231.8],[905.3,229.7],[901.6,229.9],[900.2,232.3],[899.6,236.1],[903.5,239.8],[904.5,242.1],[903.5,242.2],[902.2,243.9],[898.7,245.3],[895.7,250.3],[890,253.1],[885.2,253.8],[875.5,253.2],[864.2,257.9],[861,259.7],[859.7,261.3],[859,260.6],[856.1,260.5],[855.9,258.6],[851.3,259.2],[848.1,258.5],[842.8,256],[838.2,255.3],[835.9,252.8],[829.2,251.3],[825.4,251.1],[819.9,252.2],[803.3,250.2]]]},{"n":"辽宁","c":[983.8,263.9],"a":2134,"r":[[[993.8,277.9],[997.7,277.5],[998.2,278.3],[998.9,275.2],[1001,272.4],[1002,271.4],[1002.9,271.6],[1002.6,270.9],[1004.1,269.8],[1005.2,270],[1006,268.6],[1006.7,268.8],[1006.7,267.9],[1005.7,267.3],[1006.5,265.1],[1004.3,262.9],[1002.9,260.4],[1002,260.4],[1001.5,259.1],[1001.1,257.7],[1002.1,256.2],[1000.8,256.1],[1000.4,254.8],[999.4,254.6],[998.2,252.9],[998.1,251.8],[996.8,250.1],[996.2,250.2],[995.4,247.1],[993.2,249.7],[992.5,249.4],[992.8,248.7],[991.9,248.3],[992.4,247.6],[990.9,246.2],[989.1,245.8],[987,243.9],[986.6,248.3],[984.4,248.4],[984.6,249.8],[982.3,250.9],[979.1,249.7],[978.5,249.9],[979.5,250.5],[979.2,251.2],[976,251.1],[975.9,252.3],[974.9,253.4],[974.1,252.7],[972.6,253.1],[970.9,255.1],[969.6,255],[967,256.5],[967.1,257.3],[966,258.1],[965.3,260.2],[962.4,255.5],[960.7,255.1],[959.6,253.9],[958.4,255],[958.2,255.6],[959.5,256.6],[959.5,259.3],[960.9,262.3],[959.4,265.7],[958.5,266.1],[959.2,266.9],[958.5,267],[958.4,268.3],[960.2,269.7],[961,269.6],[961.8,270.9],[964,270.8],[965.2,273.7],[966,274],[967.2,276],[971.3,274],[971.6,271.6],[972.7,269.7],[974,269.3],[973.4,268.4],[974.2,268.5],[974.3,267.8],[977,267.7],[977.5,268.3],[979.2,267.6],[980.6,269.6],[982,269.7],[983,271.1],[983,272.3],[981.5,273.6],[982.1,274.7],[980.9,276.5],[979.4,277.1],[979.3,279.4],[977.9,280.1],[978.6,281.7],[980.5,282.6],[981.8,281.8],[981.1,282.8],[981.8,284.5],[981.3,283.8],[981,284.9],[979.9,284.7],[979.9,285.4],[978.2,286],[979,287.9],[982.8,286.5],[982,285.7],[982.2,285.2],[984.1,285.5],[983.4,284.9],[984.9,284.7],[985.4,283.8],[984.9,283.2],[986.6,281.4],[990.3,279.1],[991.8,279],[992,278.2],[993.8,277.9]]]},{"n":"吉林","c":[1002.9,242],"a":3533,"r":[[[1030.1,253.6],[1031,253.1],[1030.6,248.3],[1033.5,249.3],[1033.9,250.9],[1035.5,252.4],[1036,251.8],[1037.3,253.5],[1036.3,251.3],[1034.9,250.8],[1039.4,248.9],[1038.9,248.1],[1039.1,243.8],[1038.1,244.5],[1037,243.7],[1036.1,244.4],[1034,242.7],[1032.4,242.4],[1031,238.9],[1029.6,240.8],[1028.2,239],[1027.1,240.4],[1023.9,240.9],[1024.4,243],[1022.1,243.4],[1020.5,241.7],[1020.4,240.6],[1017.6,237.9],[1016,234.7],[1015,236.2],[1014.2,236.2],[1015,238.1],[1013.1,238.6],[1010.1,235.6],[1009.7,234.7],[1010.2,234.1],[1007.4,233.5],[1006.7,234.2],[1005.6,231.9],[1006,230.8],[1004.6,229.2],[1001.6,228.1],[999.6,229.1],[997.9,228.9],[995.4,227.2],[994.9,225.8],[993.2,226],[993,226.9],[991.2,227],[989.5,225.6],[989.6,226.4],[986.3,226.4],[982.7,223.5],[983,222.9],[982.1,222.1],[982.3,221.3],[981.1,219],[978.6,219.5],[976.3,219.1],[975.4,220.6],[973.7,220.9],[974.3,224.1],[972.5,223.4],[971.8,222.2],[970.7,223.3],[968.9,221.9],[966.9,221.5],[967.6,222.6],[966.7,223.7],[969.1,224.2],[969.7,225.9],[971,226.5],[971.2,227.7],[971.9,227.9],[971.5,231.1],[972.7,232.4],[972.9,234.1],[974.2,235],[974.6,237],[977.3,236.7],[979.9,234.7],[980.2,236],[982.5,237.8],[982.5,239],[984.5,241.9],[984.5,243.4],[983.4,243.3],[984.6,244.6],[986.6,245],[986.7,244],[987.5,244.2],[989.1,245.8],[990.9,246.2],[992.4,247.6],[991.9,248.3],[992.8,248.7],[992.5,249.4],[993.2,249.7],[995.4,247.1],[996.2,250.2],[996.8,250.1],[998.1,251.8],[998.2,252.9],[999.4,254.6],[1000.4,254.8],[1000.8,256.1],[1002.1,256.2],[1001.1,257.8],[1002,260.4],[1002.9,260.4],[1004.3,262.9],[1006.5,265.1],[1005.7,267.6],[1008.9,267.3],[1009.1,265.8],[1011.3,263.2],[1011,260.5],[1011.6,260.4],[1011.4,259.7],[1012.3,260.2],[1013,259.1],[1016,262.1],[1018.9,262.8],[1021.4,262.5],[1022.4,263.3],[1023.3,261.3],[1020.2,257.4],[1026.6,257.2],[1026.5,256.5],[1027.9,255.5],[1027.7,254],[1028.3,253.2],[1029.8,254.1],[1030.1,253.6]]]},{"n":"黑龙江","c":[1001.6,203.8],"a":9006,"r":[[[978.6,219.5],[981.1,219],[982.3,221.3],[982.1,222.1],[983,222.9],[982.7,223.5],[986.3,226.4],[989.6,226.4],[989.5,225.6],[991.2,227],[993,226.9],[993.2,226],[994.9,225.8],[995.4,227.2],[997.9,228.9],[999.6,229.1],[1001.6,228.1],[1004.6,229.2],[1006,230.8],[1005.6,231.9],[1006.7,234.2],[1007.4,233.5],[1010.2,234.1],[1009.7,234.7],[1010.1,235.6],[1013.1,238.6],[1015,238.1],[1014.2,236.2],[1015,236.2],[1016,234.7],[1017.6,237.9],[1020.4,240.6],[1020.5,241.7],[1022.1,243.4],[1024.4,243],[1023.9,240.9],[1027.1,240.4],[1028.2,239],[1029.6,240.8],[1031,238.9],[1032.4,242.4],[1034,242.7],[1036.1,244.4],[1037,243.7],[1038.1,244.5],[1039,243.8],[1038.2,243.5],[1037.5,238.9],[1034.2,232.9],[1032.8,231.7],[1033.9,230.8],[1036.2,230.6],[1037.7,227.3],[1046,230.2],[1046.9,229.2],[1046.1,226.5],[1047.7,224.8],[1047.1,223],[1048.2,222],[1047.7,220.1],[1048.8,219.3],[1048.6,218],[1047.7,217.3],[1048.3,215.9],[1047.6,212.9],[1048.3,211.8],[1047.3,209.9],[1047.8,209],[1049.4,208.6],[1050.1,206.6],[1047.7,204.3],[1047.7,201.9],[1049.9,200.3],[1044.1,200.8],[1041.4,201.9],[1040.5,203.1],[1037.7,202.9],[1036.2,204.6],[1035.2,204.6],[1035.2,206.5],[1025,206.7],[1021.3,203.2],[1021.9,201.6],[1020.8,199.7],[1019.8,199.9],[1018.9,198.9],[1019,196.6],[1016.1,196.7],[1011.5,193.1],[1010.4,193],[1009.7,192],[1007,192.5],[1006.2,191.7],[1004.5,191.5],[1004,190.5],[1000.5,191],[997.9,190.5],[995.3,188.6],[994.5,186.6],[994.6,185.1],[992.5,184.2],[991.1,180.8],[987.7,178.2],[987.4,176.1],[986.7,176.1],[987.1,176.7],[986.4,176.4],[986.6,175.4],[982.1,170.9],[982.2,169.4],[980.3,168.8],[980.9,168.1],[976.9,165.4],[977.4,164.3],[976.5,164.3],[975.2,163.2],[974.3,163.5],[974.4,162.4],[973.3,161.7],[969.9,160.8],[968.4,161.1],[968.5,161.6],[958.4,157.9],[958.5,158.4],[956.9,157.9],[954.3,158.7],[951.1,158.3],[946.1,159.7],[948.9,161.9],[948.1,163.8],[946.1,165.6],[951.2,168.2],[952.7,166.3],[955.3,168.1],[957.4,168.5],[956.9,170],[961.4,176.2],[964.4,176.5],[965.7,176.1],[965.8,175.5],[970.7,176.5],[970.9,175.6],[973.4,175.6],[974.3,173.3],[975.8,173.6],[982.1,178.4],[982.2,179.8],[981,180.9],[982,182.4],[980.5,183.6],[980.5,185.3],[979.5,186.2],[980.1,186.5],[979.5,187.4],[980.5,189.9],[979.9,190],[981.4,191.7],[981.8,193.9],[981.3,194.5],[979.8,194],[979.3,194.6],[978.9,199.3],[980.1,202.8],[979.5,203.4],[979.6,202.6],[977.2,199.5],[974,203.7],[972.3,204.5],[971.9,206],[968.7,208],[968,209.7],[969.9,211.7],[971.6,212.1],[971.3,213],[972.2,213.1],[973.7,215.2],[974.6,215],[974.7,214.1],[975.7,214.2],[974.8,212.8],[976.5,213.2],[976.7,214.3],[977.2,213.7],[977.7,215.5],[973.9,216.5],[975.9,219.3],[978.6,219.5]]]},{"n":"上海","c":[995.7,361.9],"a":108,"r":[[[991.7,362.4],[992.4,362.5],[992.7,364.2],[993.5,364],[995.1,365.8],[997.9,364.4],[1000.1,364.7],[999.4,362],[997.4,359.6],[994.2,357.5],[992.7,358.9],[992.8,361],[991.4,361.3],[991.7,362.4]],[[998.7,356.5],[995.8,355.6],[993.4,354],[992.1,355.1],[994.3,357.1],[994.7,356.8],[997.9,358.3],[999,358],[998.7,356.5]],[[997.9,359.3],[995.5,357.7],[997.9,359.3]],[[997.9,359.1],[1000.2,360.1],[1000.3,359.4],[997.9,359.1]]]},{"n":"江苏","c":[977.9,343],"a":1990,"r":[[[959.2,327.6],[958.4,328.9],[957.2,326.2],[954.7,323.6],[954.7,324.2],[953.5,324],[952.1,324.8],[952.2,326.9],[956,329.3],[957,329.3],[958,331.6],[959.2,332.4],[961.5,332.5],[962.1,333.3],[962.4,332.8],[963.6,334.2],[963.9,335.9],[966.8,335.7],[966.1,340.7],[967,341.6],[968.2,341],[969.2,343.2],[969,344.4],[970.2,345.6],[972.9,345.5],[972.6,344.3],[973.2,343.3],[974.5,343.3],[975.9,344.6],[976.7,346.7],[975.8,348.3],[974.3,346.9],[971.8,346.9],[973.2,349.5],[973,350.6],[972,350.8],[971.4,352],[971.4,353.4],[972.5,354.9],[973.7,355.1],[973.9,356.2],[974.8,355.8],[975.5,356.4],[975.9,358.7],[975,359.4],[975.7,360.3],[979.7,359.6],[980.2,360.9],[981.9,361.5],[984.2,360.9],[986,363],[988.4,363.4],[989.2,365],[990.6,363.8],[990.3,362.9],[991.7,362.4],[991.4,361.3],[992.8,361],[992.7,358.9],[994.3,357.1],[992.1,355.1],[992.6,354.3],[993.4,354],[995.8,355.6],[998.7,356.5],[997.2,353.2],[993.9,351],[993.2,348.5],[989.4,346.7],[989.2,344.3],[987.3,340.2],[981.6,330.1],[976.2,327.6],[974.8,326.6],[975.1,326],[974,325.8],[974.8,325.8],[974.4,325.5],[972.9,325.3],[972.7,322.3],[969.7,323.2],[969.2,325.9],[969.7,326.1],[967.4,326.7],[967.3,329.1],[965.9,329.4],[965.6,327.8],[963.7,326.5],[962.6,326.8],[962.9,328.1],[962,327.8],[961.4,328.6],[959.2,327.6]]]},{"n":"浙江","c":[988.8,380.7],"a":1210,"r":[[[977.5,389.7],[978,390.2],[979.7,389.5],[980.4,390.2],[980.2,392.9],[981,393.5],[982.3,398.1],[983.1,397.7],[985.1,398.5],[987.3,395.9],[989,399.6],[992.6,398.4],[994.8,401.4],[995.8,399.1],[995.2,396.9],[996,394.9],[996.5,395.1],[997,393.7],[998.7,394.8],[999,394.4],[998.7,393.6],[997.3,393.1],[997.6,391.7],[997.9,391.2],[998.3,392.3],[999.2,392.3],[1000.5,389.6],[1001.7,390.1],[1001.9,388.5],[1000.4,386],[1001.4,385.4],[1001.2,383.9],[1001.8,383.9],[1000.1,380.9],[1002.9,382],[1002.3,376.7],[1001,376],[1002.9,373.5],[999.6,372.6],[996.3,368.9],[994,367.4],[993.7,366.9],[995,365.4],[993.5,364],[992.7,364.2],[992.4,362.5],[990.3,362.9],[990.6,363.8],[989.2,365],[988.4,363.4],[986,363],[984.2,360.9],[982,361.3],[982.2,364.3],[981.5,366.1],[981,365.7],[980,366.5],[981.6,368.8],[980.2,369.7],[978.3,369],[977.8,369.4],[978.5,373.2],[977.7,375.2],[976.2,377.4],[974.1,378.6],[973.2,380.5],[974,382.6],[975.4,383.4],[976.9,385.8],[977.5,389.7]],[[1002.9,372.7],[1004.2,372.8],[1003.7,371.6],[1001,370.7],[1001.9,372.6],[1002.9,372.7]]]},{"n":"安徽","c":[963.1,354.2],"a":1981,"r":[[[954.9,333],[955.4,334.2],[952.2,335.9],[950.2,333],[947.9,332.5],[947.4,334.3],[948,334.4],[947.7,335.3],[948.6,337.2],[946.5,338],[946.7,341.6],[943.9,341.6],[943.9,343],[946.5,344.3],[946.9,346.9],[948.5,347.1],[950.3,348.7],[952.2,347.1],[951.8,347.8],[953,351.1],[953.4,354.5],[950.5,355.9],[950.1,359.1],[952,361.2],[952.7,360.6],[955.7,362.5],[954,365.7],[955.3,367.4],[955.6,369.4],[956.9,370.5],[958,374.4],[959.2,374.7],[961,373.5],[961.6,371.8],[963.6,373.1],[962.2,375.5],[962.8,376.9],[965.5,375.4],[965,374.2],[966,373.3],[966.4,374.2],[967.6,374],[968.9,376.7],[972.4,376.8],[973.6,378.4],[975,378.3],[974.8,377.8],[976.2,377.4],[977.1,376.1],[978.5,373.2],[977.8,369.4],[978.3,369],[980.2,369.7],[981.6,368.8],[980,366.5],[981,365.7],[981.5,366.1],[982.3,362.4],[982.3,361.6],[980.2,360.9],[979.7,359.6],[975.7,360.3],[975,359.4],[975.9,358.7],[975.5,356.4],[974.8,355.8],[973.9,356.2],[974.2,355.6],[972.8,355.2],[971.4,353.4],[971.4,352],[972,350.8],[973,350.6],[973.2,349.5],[971.8,346.9],[974.3,346.9],[975.8,348.3],[976.7,346.7],[975.9,344.6],[974.5,343.3],[973.2,343.3],[972.6,344.3],[972.9,345.5],[970.2,345.6],[969,344.4],[969.2,343.2],[968.2,341],[967,341.6],[966.1,340.7],[966.8,335.7],[963.9,335.9],[963.6,334.2],[962.4,332.8],[962.1,333.3],[961.5,332.5],[959.2,332.4],[957.8,331.5],[957,329.3],[954.1,328.3],[952.6,326.8],[951,327.5],[951.5,329.4],[952.8,330.5],[954.4,330.5],[954.2,331.9],[954.9,333]]]},{"n":"福建","c":[977.4,412.2],"a":1571,"r":[[[986.5,423.4],[986.4,422.5],[985.9,422.8],[985.5,422.2],[986.1,421.4],[985.4,420.5],[986.7,420.9],[986.4,421.7],[987.3,422],[987.3,423],[987.1,420.8],[988.2,421.5],[989,420.5],[987,419.1],[987.5,418.3],[988.5,418.9],[988.4,417.8],[989.2,418.1],[989.2,418.9],[990.1,419.4],[990.2,418.5],[990.5,419.7],[990.9,418.3],[991.8,419.1],[992.4,418.4],[991.5,416.3],[990.9,418.2],[989.2,416.6],[990.1,416.1],[990.5,412.8],[989.4,411.2],[989.8,410.2],[991.8,409.3],[990.2,407],[988.6,406.6],[989.1,405.5],[990.8,406.4],[991.1,404.9],[992,405.1],[990.6,407.6],[992.8,406.4],[991.9,404.1],[993.1,403.7],[993.3,401.8],[994.5,401.3],[992.6,398.4],[989,399.6],[987.3,395.9],[985.1,398.5],[983.1,397.7],[982.3,398.1],[981,393.5],[980.2,392.9],[980.4,390.2],[979.7,389.5],[978,390.2],[977.5,389.7],[976.7,390.4],[977.2,391.7],[973.7,393.2],[973,394.6],[971.1,392.8],[969.4,393.9],[969.1,395.8],[967.7,396.4],[969.4,399.8],[968.8,401.7],[966.1,403],[965.3,404.4],[966.3,409.1],[965.6,408.7],[965,409.9],[965,411.1],[965.8,411.7],[965.1,413.3],[963.4,414.3],[963.9,415.1],[963.1,415.9],[963.1,419.8],[962.1,421],[962.9,422.6],[962.5,423.5],[964.2,424.6],[965.1,424.4],[965.6,425.2],[966.7,424.3],[968,427.1],[970.1,426.6],[969.8,427.7],[972.1,431.5],[971.7,432.7],[972.4,434.8],[974.4,437.9],[975.2,438],[976.4,437.6],[977.7,434.6],[978.5,434.3],[980.9,430.6],[979.9,429.1],[980.2,427.5],[981.2,428.1],[983.2,427.1],[984.1,428],[985.1,425.4],[983.9,424.7],[986.5,424.3],[985.9,423.8],[986.5,423.4]]]},{"n":"江西","c":[958.1,396.3],"a":2032,"r":[[[974.1,378.6],[972.4,376.8],[968.9,376.7],[967.6,374],[966.4,374.2],[966,373.3],[965,374.2],[965.5,375.4],[962.8,376.9],[962.1,375.6],[963.6,373.1],[961.6,371.8],[961,373.5],[959.2,374.7],[958.3,374.3],[956.5,375.3],[954.5,374.1],[953.3,374.2],[952,376.4],[950.6,375.7],[951.1,377.5],[949.9,376.8],[949,377.8],[949.6,377.9],[949.3,378.6],[946.6,379.3],[945,378.9],[944.7,380.2],[943.4,380.5],[942.7,381.6],[943,383.2],[944.5,384.3],[944.4,387],[945.5,387.7],[946,389.4],[944.2,391],[944.6,392.3],[942.7,393.3],[943,394.6],[941.9,397.2],[942.4,399.2],[944.3,398.8],[943.9,401.8],[945.3,403.3],[945.1,406.1],[947.1,407.1],[946.5,411.4],[948.1,410.7],[948.6,411.3],[947.3,412.1],[946.7,415.5],[948,420.3],[950.8,419.9],[951.8,418.8],[953.6,420.3],[953.7,421.9],[952.4,422.3],[951.3,423.6],[951.1,425.7],[949.9,426.3],[952.1,428.4],[953.8,427.4],[954.1,428],[954.2,427.1],[955.4,427.6],[955.6,426.6],[959.2,425.2],[961.7,427.8],[962.8,427.6],[961.9,425.7],[963,423.5],[962.1,421],[963.1,419.8],[963.1,415.9],[963.9,415.1],[963.4,414.3],[965.1,413.3],[965.8,411.7],[965,411.1],[965,409.9],[965.6,408.7],[966.3,409.1],[966.5,408],[965.6,407.2],[965.3,404.4],[966.1,403],[968.8,401.7],[969.4,399.8],[967.7,396.4],[969.1,395.8],[969.4,393.9],[971.1,392.8],[973,394.6],[973.7,393.2],[977.2,391.7],[976.7,390.4],[977.8,389.3],[976.2,384.4],[973.4,381.5],[974.1,378.6]]]},{"n":"山东","c":[962.4,310.2],"a":1982,"r":[[[952.2,326.9],[952.3,324.4],[954.7,324.2],[954.7,323.6],[957.2,326.2],[958.4,328.9],[959.6,327.4],[961,328.6],[962,327.8],[962.9,328.1],[962.6,326.8],[963.7,326.5],[965.6,327.8],[965.9,329.4],[967.3,329.1],[967.4,326.7],[969.7,326.1],[969.2,325.9],[969.7,323.2],[972.4,322.2],[973.4,322.6],[974.5,317.7],[976.3,317.2],[976.1,316.1],[976.8,316.5],[976.9,315],[978.5,314],[976.8,312.8],[977.1,311.8],[978.5,311.9],[978.2,313.3],[981.1,312.5],[980.5,310],[981.3,309.3],[981.8,310.2],[982.3,309.3],[982.3,308.5],[981.1,307.8],[982.5,308.3],[985.9,305.8],[985.4,306.2],[986.8,306.8],[986.5,306.1],[988.9,304.5],[990.3,305.7],[992.8,305.1],[992.9,303.8],[992,303.8],[991.9,303],[992.8,302.4],[992.2,301.4],[992.9,300.2],[989,300],[988.7,298.9],[984.7,300],[983.1,298.2],[981.9,298.6],[981,297.3],[977.9,296.3],[974.6,297.6],[975,298.9],[972.4,300.6],[973,301.7],[972.1,302.9],[969.2,303.1],[968,301.5],[967,301.8],[965.6,299.2],[966,298.1],[967.7,297.9],[967.5,295.9],[966.6,296.4],[964.2,293.4],[962.2,293.4],[961.8,294.2],[956.6,291.8],[955.7,294],[954.7,294.2],[954.2,296.1],[949.7,296.1],[947.7,299.7],[946.8,298.7],[946.2,299.6],[946.5,300.7],[944.6,301],[943.5,306],[942.1,306.5],[941,309],[942.9,311.4],[942.7,315.7],[947.7,312.7],[947.6,314],[946.6,314.1],[945.4,316.1],[943.9,316.5],[943.3,318.7],[941.5,319.4],[940.2,322.9],[941.1,323.7],[943.2,323.8],[946.3,327.6],[949.5,327.1],[951.4,327.7],[952.2,326.9]]]},{"n":"河南","c":[933.2,334.1],"a":2280,"r":[[[928.9,349.2],[932.4,348.5],[934.3,350],[936.3,348.7],[936.8,351.9],[938.1,354.3],[938.8,354.2],[939.2,355.2],[940.6,354.2],[941.4,355.2],[943.6,355.1],[943.7,357.1],[945.9,358.1],[947.8,357.6],[948.1,356.6],[949.5,358.8],[950.5,355.9],[951.7,354.9],[953.2,354.9],[953,351.1],[951.8,347.8],[952.2,347.1],[950.3,348.7],[948.5,347.1],[946.9,346.9],[946.5,344.3],[943.9,343],[943.9,341.6],[945.9,342],[946.8,341.4],[946.5,338],[948.6,337.2],[947.7,335.3],[948,334.4],[947.4,334.3],[947.6,332.8],[948.5,332.4],[950.2,333],[951.4,335.2],[952.9,335.7],[955.4,334.1],[954.2,331.9],[954.4,330.5],[952.8,330.5],[950.3,327.2],[946,327.4],[945,325.3],[943.7,324.9],[943.2,323.8],[941.1,323.7],[940.2,322.9],[941.3,319.8],[943.3,318.7],[943.9,316.5],[945.4,316.1],[946.6,314.1],[947.6,314],[947.7,312.7],[942.9,315.9],[943,312.1],[942,312.9],[940.5,311.7],[939.2,313.3],[939,312.4],[936.7,312.6],[934.7,311.3],[930.1,310.3],[930.4,315.3],[929.9,315.5],[930.5,317.3],[929.9,317.1],[929.8,318.3],[928.5,319.3],[927.6,319.1],[927.4,320.2],[926.4,319.9],[926.4,320.5],[925,321.4],[919.7,320.7],[920,322.9],[918.2,322.8],[916.8,324.9],[913.7,325.3],[912.2,326],[911.7,327.1],[908.4,327.3],[909.7,329.8],[909.4,330.7],[911,331.5],[910.8,332.9],[911.5,333.7],[911,334.2],[914.5,337.2],[914.8,340.4],[917.2,342.8],[917.3,344],[920.1,346.9],[920.5,346.5],[924.7,349],[926.1,349.5],[927.5,348.7],[928.9,349.2]]]},{"n":"湖北","c":[927.5,362.7],"a":2467,"r":[[[915.4,341.2],[914.6,340.4],[912.9,341.9],[911.8,340.4],[911.1,341.2],[909.3,341.3],[904.7,340.2],[903.6,341.4],[906.3,342.2],[906.5,344],[908,344],[909.4,345.2],[909.9,346.5],[908.7,347.3],[905.7,346.8],[905.1,349.8],[906.3,351.7],[906.6,355.4],[907.7,355.7],[907.8,357.2],[910.9,358.5],[911.9,361],[911.5,364.6],[909.9,363.6],[906.4,367.7],[905.8,366.3],[904.8,367.4],[903.9,366],[902.3,367.7],[901.3,366.7],[900.6,367.9],[899.5,367.7],[899.4,368.8],[900.9,370],[900.9,373.7],[899.9,374.1],[901,375.5],[902,374],[902.4,375.7],[904.1,376.5],[904.6,379.3],[905.6,378.5],[906.4,380.9],[907.5,381.3],[908.2,377.2],[908.7,376.3],[910.2,376.4],[910.5,375],[913,374.7],[915.1,376.2],[916.4,375.4],[917,374.8],[915.7,373.4],[915.5,372],[917.1,372.2],[918.1,371.3],[921.1,372.2],[922.4,373.4],[925.5,373.5],[927.7,375.7],[929.1,376],[929.6,377.4],[930.6,376.2],[932.5,376.5],[933.9,374.6],[934.3,375.7],[934.8,374.8],[934.2,376.5],[934.6,377.8],[935.4,377.3],[936.1,378.1],[938.8,374.1],[938.8,375.8],[939.7,375.7],[940.4,376.8],[939.7,377.3],[940.7,378.1],[939.9,380],[940.5,380.3],[940.8,381.8],[941.6,381.5],[942.4,382.3],[943.4,380.5],[944.7,380.2],[945,378.9],[946.6,379.3],[949.3,378.6],[949.6,377.9],[949,377.8],[949.9,376.8],[951.1,377.5],[950.6,375.7],[952,376.4],[953.3,374.2],[954.5,374.1],[956.5,375.3],[958,374.4],[956.9,370.5],[955.6,369.4],[955.3,367.4],[954,365.7],[954.5,364],[955.9,363],[954.1,361.1],[953.4,361.5],[952.4,360.5],[952,361.2],[950,358.6],[949.1,358.7],[948.1,356.6],[947.8,357.6],[945.9,358.1],[943.7,357.1],[943.6,355.1],[941.4,355.2],[940.6,354.2],[939.2,355.2],[937.1,352.8],[936.3,348.7],[934.3,350],[932.4,348.5],[929,349.2],[927.5,348.7],[926.1,349.5],[920.5,346.5],[920.1,346.9],[917.3,344],[916.4,341.8],[915.4,341.2]]]},{"n":"湖南","c":[927.7,396.4],"a":2345,"r":[[[933.4,425.8],[934.4,424.5],[934.1,421.2],[937.8,421.7],[939,424.2],[939.7,424.2],[940.6,423.8],[940.6,421.1],[939.3,420.5],[939.1,419.6],[939.6,420.1],[941.9,417.8],[944.7,420],[946.4,419.7],[947.3,418.6],[946.7,415.9],[947.1,412.7],[948.6,411.3],[948.1,410.7],[946.5,411.4],[947.1,407.1],[945.1,406.1],[945.3,403.3],[943.9,401.8],[944.3,398.8],[942.4,399.2],[941.9,397.2],[943,394.6],[942.7,393.3],[944.6,392.3],[944.2,391],[945.5,390.1],[945.9,388.6],[944.4,387],[944.5,384.3],[942.7,382.1],[940.8,381.8],[940.5,380.3],[939.9,380],[940.7,378.1],[939.7,377.3],[940.4,376.8],[939.7,375.7],[938.8,375.8],[938.8,374.1],[935.6,378.2],[935.4,377.3],[934.6,377.8],[934.2,376.5],[934.8,374.8],[934.3,375.7],[933.6,374.7],[932.5,376.5],[930.6,376.2],[929.6,377.4],[929.1,376],[927.7,375.7],[925.5,373.5],[922.4,373.4],[921.1,372.2],[917.3,371.4],[917.1,372.2],[915.5,372],[915.7,373.4],[917,374.8],[916.4,375.4],[915.1,376.2],[913,374.7],[911.2,374.8],[910.4,375.2],[910.2,376.4],[908.7,376.3],[908.2,377.2],[907.2,380.3],[908.1,385.1],[907.5,386.2],[908.5,386.8],[908.4,389.2],[909.4,389.9],[909.1,393.1],[910.7,397],[909.7,398.4],[908.4,398.2],[906.2,401.9],[907.4,402.6],[908,401.7],[909.1,402.1],[909.5,401.2],[911.3,401.4],[912.1,403.3],[911.3,403.8],[912.7,405.2],[910.4,405.8],[911.5,407.5],[910.7,409.6],[911.3,410.2],[912.2,409.7],[912.3,412.3],[914.5,413],[914.3,414.1],[915.3,414.1],[914.9,412.9],[916.1,410.9],[917.1,411.2],[917,412.4],[917.9,412.3],[918.6,413.3],[920.9,409.5],[922.6,410.3],[923.5,409],[926,410.1],[925.7,413.4],[926.2,414.3],[928,414.3],[926.8,415.7],[927.2,417.8],[925.1,421.4],[925.1,423.3],[926.1,423.7],[926,422.7],[927.2,421.6],[928.8,422.9],[929.1,426.5],[930,426.7],[930.9,425.3],[933.4,425.8]]]},{"n":"广东","c":[945.7,440.2],"a":3051,"r":[[[947.9,451.8],[948.5,449.4],[947.8,449.7],[949,448.4],[948.3,446.5],[950.2,449.4],[953.8,447.8],[955,449.4],[955.7,449],[955.5,447.4],[954.8,447.2],[956.1,445.8],[956.7,448],[957.8,448.4],[959,445.8],[959.9,446],[959.8,445.5],[963,447.2],[963.1,446.2],[962.6,446.2],[963.3,445],[964.8,446.4],[968.2,444.1],[969.8,444.4],[970,442.3],[971.8,441.6],[972.1,438.5],[974.4,437.9],[974.3,437.2],[973.1,436.5],[972.1,434.1],[972.1,431.5],[969.8,427.7],[970.1,426.6],[968,427.1],[966.7,424.3],[965.6,425.2],[965.1,424.4],[962.2,424],[961.9,425.7],[962.8,427.6],[961.7,427.8],[959.2,425.2],[955.6,426.6],[955.4,427.6],[954.2,427.1],[954.1,428],[953.8,427.4],[952.1,428.4],[949.9,426.3],[951.1,425.7],[951.3,423.6],[952.4,422.3],[953.7,421.9],[953.3,419.9],[951.8,418.8],[950.8,419.9],[948.2,420.5],[947.7,418.6],[946.8,418.6],[946.4,419.7],[944.7,420],[941.9,417.8],[939.6,420.1],[939.1,419.6],[939.3,420.5],[940.6,421.1],[940.6,423.8],[939,424.2],[937.8,421.7],[934.1,421.2],[934.4,424.5],[932.8,426.3],[934.1,429.9],[932.8,431],[933.6,433.5],[932.8,435.3],[931.5,435.1],[931.4,437.1],[930.5,437.2],[930,438.8],[929.8,440.7],[930.7,443.3],[930.2,444.8],[929.3,446.2],[928.1,446.4],[928.2,447.3],[925.9,448.2],[925.5,449],[926.4,451.1],[925.4,451.7],[925.7,452.2],[923.1,452],[923.8,455.1],[920.7,455.2],[920.3,457.4],[919,457.9],[919.5,459.6],[920.4,459.9],[919.4,460.7],[918.9,465.1],[921.7,472.6],[924.9,472.1],[926.3,470.4],[924.8,466.3],[923.1,465.5],[923.1,463.8],[923.4,464.2],[924.6,462.4],[926.2,462.1],[927.2,460.6],[929.2,459.8],[931,459.3],[931.1,460],[932.2,459],[933.8,459],[934.4,458],[935,458.6],[936.3,458.1],[936,457],[937.3,456.1],[939.1,457],[939.7,456],[941.3,456.5],[942.3,454.8],[943.4,455.6],[944.3,452.7],[946,455.3],[948.1,453.2],[947.9,451.8]],[[942.9,456.7],[941.8,457.3],[942.4,457.4],[942.5,458.5],[942.9,456.7]],[[925.5,463.5],[923.8,463.4],[923.2,465],[924.7,464.5],[925.8,465.2],[925.5,463.5]],[[974.2,466.7],[975.2,467.6],[974.2,468.5],[975.1,468.6],[975.5,467.2],[974.2,466.7]]]},{"n":"广西","c":[909.6,435.1],"a":2986,"r":[[[912.6,412.6],[911.8,415.6],[909.9,414.9],[908.5,415.8],[909.9,415.7],[909.7,417.9],[908,417.7],[907.7,416.7],[907,416.7],[906.8,419.9],[904.5,417.6],[903.9,418.7],[903.2,418.6],[903,420.9],[900.4,421.8],[899.5,419.9],[898.1,420.9],[897.6,419.1],[896.8,419],[895.7,416.9],[894,418.6],[894.3,420.7],[888.2,423.6],[888.6,425.5],[887.6,426.9],[886.9,425.9],[883.4,425],[882.8,423.8],[881.6,423.8],[881.1,423.1],[880.1,423.9],[879.9,425.3],[877.7,427],[876.1,425.8],[875.9,426.6],[877.8,430.1],[878.1,428.6],[880.8,429.1],[882.3,432.7],[882.7,432.2],[884.1,433.2],[884.8,431.9],[885.3,433],[887.2,432.9],[887.3,432.1],[888.3,432.4],[889.6,434.6],[889.5,437.8],[888.5,439],[887.3,438.2],[885.8,439.5],[886.3,440.3],[885.1,441.2],[885.6,443],[886.7,443],[888,444.5],[890.1,443.8],[891.8,445.1],[893,444.2],[895.5,445.7],[893.7,449.3],[893.8,450.4],[894.8,451.3],[895.2,454.4],[895.4,453.9],[897.5,454.5],[897.8,455.8],[899.6,457.1],[900.1,456.7],[900.8,458.2],[901.5,457.5],[902.1,458.3],[904.4,457.6],[905.3,458.8],[906.5,459.1],[907.4,458.1],[907.4,459.2],[909.4,458.6],[910.3,457.3],[911.3,458.1],[914.4,458.5],[913.7,459.6],[914.5,460.3],[917.5,459.8],[918,458.6],[919.5,459.6],[919,457.9],[920.3,457.4],[920.4,455.6],[923.8,455.1],[923.1,452],[925.4,452.4],[926,450.9],[926.4,451.1],[925.5,449],[926.1,447.9],[928.2,447.3],[928.1,446.4],[929.3,446.2],[930.2,444.8],[930.7,443.3],[929.8,440.7],[930,438.8],[930.5,437.2],[931.4,437.1],[931.5,435.1],[932.8,435.3],[933.6,433.5],[932.8,431],[934.1,429.9],[932.8,426.9],[933.4,425.8],[930.9,425.3],[930,426.7],[928.9,426.3],[928.5,422.1],[927.2,421.6],[926,422.7],[926.1,423.7],[925.1,423.3],[925.1,421.4],[927.2,417.8],[926.8,415.7],[928,414.3],[926.2,414.3],[925.7,413.4],[926,410.1],[923.5,409],[922.6,410.3],[920.9,409.5],[918.6,413.3],[917.9,412.3],[917,412.4],[917.1,411.2],[916.1,410.9],[914.9,412.9],[915,414.3],[914.3,414.1],[914.5,413],[913.7,412.4],[912.6,412.6]]]},{"n":"海南","c":[921.2,483.2],"a":431,"r":[[[923.2,474.5],[919.8,474.6],[918.6,476.1],[916.8,475.8],[916,477.8],[912.2,482.3],[913.1,490.6],[915,491.3],[915.6,492.4],[916.8,492.3],[920.7,494.2],[921.9,493.7],[922.1,492.1],[924.3,491.7],[925.5,489.3],[927.4,488.9],[928.6,481.2],[931.1,478.6],[929.9,474.6],[928.7,474.4],[927.6,473.1],[926.4,474],[924.8,473.6],[923.2,474.5]],[[960.8,606.1],[962.1,606.9],[964.5,605.8],[965.8,602.5],[964.8,602.4],[960.8,606.1]],[[925.6,609],[926,609.2],[927.5,607.2],[929.4,607],[927,606.6],[925.6,609]]]},{"n":"重庆","c":[895.9,371.9],"a":1395,"r":[[[886.4,387.3],[887.3,387.1],[886.8,384.2],[888.3,386.1],[887.8,387.7],[889.2,387.9],[889.2,386.5],[890.1,385.6],[889.6,384.8],[890.7,384.8],[890.8,383.7],[892.2,383.9],[892.7,385],[893.2,384.5],[893.9,383.1],[893.3,382.5],[893.4,380.7],[894.6,380.4],[894.8,381.1],[895.9,380.6],[897.1,383],[898.5,381.7],[900.3,381.8],[901.2,384.5],[900.9,385.8],[903.3,386.4],[903.2,389.2],[903.9,389.3],[904,387.6],[904.8,390.5],[907.2,390.8],[907.4,388.4],[908.2,387.6],[908.3,386.4],[907.5,386.2],[908.1,385.4],[907.5,383.7],[907.8,381.9],[906.4,380.9],[905.6,378.5],[904.6,379.3],[904.1,376.5],[902.4,375.7],[902,374],[901,375.5],[899.9,374.1],[900.9,373.7],[900.9,370],[899.4,368.8],[899.5,367.7],[900.6,367.9],[901.3,366.7],[902.3,367.7],[903.9,366],[904.8,367.4],[905.8,366.3],[906.4,367.7],[909.9,363.6],[911.5,364.6],[911.9,361],[910.9,358.5],[907.8,357.2],[907.7,355.7],[904.3,355.5],[902.6,353.4],[898,350.7],[897,351],[897.7,351.8],[896.4,353],[898.9,356],[897.6,357.5],[896.5,357.7],[896.6,359.3],[895.7,360.1],[896.1,362.1],[895.3,362.7],[895.8,363.5],[894.8,364.7],[893.9,363.8],[893.3,364.4],[892,364.2],[891.7,365.2],[892.5,366.1],[889.8,372.2],[889.2,371.7],[887.4,372.3],[885.8,369.4],[883.5,370.7],[882.8,369.5],[880.1,368.2],[879.6,370],[878.8,369.8],[879.2,370.5],[878.4,370.8],[880.1,372.4],[880.1,373.6],[877.1,376.8],[877.6,378.1],[878.4,378.5],[878.7,379.7],[880.4,379.7],[881.6,383.2],[883.1,382.8],[883.5,383.5],[884.7,383.5],[886.4,387.3]]]},{"n":"四川","c":[856.5,365.8],"a":6987,"r":[[[848.3,400.7],[848.2,402.5],[850.1,403.9],[850.4,405.5],[851.3,405.1],[850.6,406.9],[852.6,408.9],[852.7,410.6],[853.5,410.7],[854.4,412.4],[855.1,411.8],[856.5,412.2],[857.4,410.7],[859.7,409.2],[860.9,410.8],[862.1,409.2],[863,409.1],[863.2,407.2],[861.7,403.6],[861.2,399.7],[861.6,398.6],[863.1,398.5],[865.3,394.7],[865.7,392.8],[864.7,392.2],[865.6,390.3],[866.6,390.6],[867.8,389.4],[866.8,387.3],[867.2,385.9],[868.1,386.6],[871.6,386.3],[870.4,387.2],[870.8,389.2],[872.3,390.2],[872.3,391.5],[871.2,392.1],[873.5,394.2],[875.8,393.5],[876.9,391.6],[878.6,392.7],[879.2,395.6],[880.6,395],[881.6,396],[886.6,394.6],[886.6,393.1],[885.5,391.3],[883.2,391.4],[882.5,389.5],[881,389.4],[880.7,387.4],[881.5,386.4],[882.6,386.6],[883,385],[886.4,387.8],[884.7,383.5],[883.5,383.5],[883.1,382.8],[881.6,383.2],[880.4,379.7],[878.7,379.7],[878.4,378.5],[877.6,378.1],[877.1,376.8],[880.1,373.6],[880.1,372.4],[878.3,371],[879.2,370.5],[878.8,369.8],[879.6,370],[880.1,368.2],[882.8,369.5],[883.5,370.7],[885.8,369.4],[887.4,372.3],[888.7,372.3],[889.1,371.7],[889.8,372.1],[892.5,366.1],[891.7,365.2],[892,364.2],[893.3,364.4],[893.9,363.8],[894.8,364.7],[895.8,363.5],[895.3,362.7],[896.1,362.1],[895.7,360.1],[896.6,359.3],[896.5,357.7],[897.6,357.5],[898.9,356],[896.4,353],[897.2,352.8],[896.9,352],[897.7,351.8],[897,351],[897.9,350.3],[895.9,350],[894.1,351.3],[891.6,348.8],[889.9,348.6],[889.6,347.5],[888.1,348.5],[886.9,347.4],[886.6,345.7],[884.1,345.4],[882,346.6],[879.6,345.6],[878.9,344.2],[875.8,345.8],[874.6,343.6],[874,344.1],[874.7,345.5],[872.8,346.6],[868.8,346.2],[866,344.5],[865.8,343.4],[866.8,342.8],[866.1,342.5],[865.5,339.9],[866.4,339.7],[864.8,338.9],[864.3,337],[863.2,336.2],[859.3,336.2],[859.2,335],[858,335.6],[856.6,335],[856.4,332.3],[854.1,330.1],[852,331.7],[852.5,332.3],[850.9,332.3],[850.7,333.4],[848.8,333.4],[850.8,337],[851.8,337.6],[851.8,338.5],[849.9,339.6],[850.1,340.7],[849.4,340.1],[849.3,340.9],[847.5,341.7],[846.9,340.2],[848,338.5],[847.1,337],[846,339.1],[846.6,340.1],[846.1,341.9],[844.9,340.7],[844.2,341.4],[843.4,340.3],[842.2,340.7],[842.5,343.8],[843.5,344.6],[843,346.2],[841.4,346.8],[839.6,346],[839.4,347.5],[837.2,345.8],[837.3,345.3],[836.3,345.4],[836.1,346.7],[835.3,346.4],[835.2,344.5],[833.2,342.4],[832.3,345.5],[829.6,343.9],[828.9,344.1],[828.2,342.5],[825.6,341.4],[824.7,340.2],[823.6,336.5],[821.6,334.4],[821.3,332.3],[816.9,331.1],[815.9,331.9],[815.8,333.9],[814,334.6],[814.5,337],[815.3,337.2],[815.7,338.3],[817.2,338.9],[815.5,341.2],[815.9,343],[814.7,343.9],[815.9,346.3],[821.6,349.3],[823.5,352.6],[823.5,354.4],[827.5,358.9],[826.7,360.1],[825.7,359.2],[825.5,360.7],[828.5,364.9],[832.1,388.3],[833.9,390.8],[833.8,387.1],[835.9,384.1],[836.4,385.6],[839.9,389.3],[839.8,390.5],[838.8,391.1],[840.2,393.6],[841.3,394],[841.4,395.4],[842.3,394],[843.1,394.5],[844,393.4],[847.4,400.5],[848.3,400.7]]]},{"n":"贵州","c":[892,404.5],"a":2130,"r":[[[908.2,387.6],[907.4,388.4],[907.2,390.8],[904.8,390.5],[904,387.6],[903.9,389.3],[903.2,389.2],[903.3,386.4],[900.9,385.8],[901.2,384.5],[900.3,381.8],[898.5,381.7],[897.1,383],[895.9,380.6],[895.6,381.1],[893.6,380.5],[893.6,384.1],[892.7,385],[892.2,383.9],[890.8,383.7],[890.7,384.8],[889.5,385],[890,386.3],[889.2,386.5],[889,388.1],[887.8,387.7],[888.3,386.1],[886.8,384.2],[887.3,387.1],[886.5,386.9],[886.4,387.8],[883,385],[882.6,386.6],[881.5,386.4],[880.7,387.4],[881,389.4],[882.5,389.5],[883.2,391.4],[885,391],[886,391.9],[886.8,394],[886.2,395],[881.6,396],[880.6,395],[879.5,395.2],[878.6,399],[877.7,398.5],[876.3,399.8],[875.9,399.2],[873.7,399.4],[872.3,398],[871,400.1],[869,398.2],[868.7,399.9],[866.9,402.1],[868.3,403.2],[867.9,404.8],[868.6,406.9],[869.4,407.7],[870.9,407.7],[871.2,406.4],[873,406.6],[873.5,405.7],[875.8,409.1],[874.8,410.3],[873.6,416.5],[874.7,418.3],[875.6,417.7],[876.4,420.1],[877.9,420.7],[876.5,422.5],[877.3,423.1],[876.1,425.8],[876.9,426.6],[877.7,427],[878.5,426.4],[881.1,423.1],[881.6,423.8],[882.8,423.8],[883.4,425],[886.9,425.9],[887.6,426.9],[888.6,425.5],[888.2,423.6],[894.3,420.7],[894,418.6],[895.7,416.9],[896.8,419],[897.6,419.1],[898.1,420.9],[899.5,419.9],[901,421.9],[903,420.9],[903.2,418.6],[903.9,418.7],[904.2,417.7],[906.8,419.9],[907,416.7],[907.7,416.7],[908,417.7],[909.7,417.9],[909.9,415.7],[908.5,415.8],[909.9,414.9],[911.8,415.6],[912.7,411.6],[912.2,409.7],[911.3,410.2],[910.7,409.6],[911.5,407.5],[910.4,405.8],[911.8,405.2],[911.3,403.8],[912.1,403.3],[911.7,402.1],[910.8,401.2],[909.5,401.2],[909.1,402.1],[908,401.7],[907.4,402.6],[906.2,401.9],[908.4,398.2],[909.7,398.4],[910.7,397],[910.7,395.9],[909.5,394.8],[909.1,393.1],[909.6,392.3],[909,392.3],[909.4,389.9],[908.5,389.5],[908.2,387.6]]]},{"n":"云南","c":[852.6,423],"a":5519,"r":[[[879.2,395.6],[878.6,392.7],[876.9,391.6],[875.8,393.5],[873,393.9],[871.2,392.1],[872.3,391.5],[872.1,389.9],[870.5,388.6],[870.4,387.2],[871.6,386.3],[868.1,386.6],[867.2,385.9],[866.8,387.3],[867.8,389.4],[866.6,390.6],[865.6,390.3],[864.7,392.2],[865.7,392.8],[865.3,394.7],[863.1,398.5],[861.6,398.6],[861.2,399.7],[861.7,403.6],[863.2,407.2],[862.8,409.4],[862.1,409.2],[860.9,410.8],[859.7,409.2],[857.4,410.7],[856.5,412.2],[855.1,411.8],[854.4,412.4],[854.1,411.3],[852.3,410],[852.6,408.9],[850.6,406.9],[851.3,405.1],[850.4,405.5],[850.1,403.9],[848.2,402.5],[848.3,400.7],[847.4,400.5],[844,393.4],[843.1,394.5],[842.3,394],[841.4,395.4],[841.3,394],[840.2,393.6],[838.8,391.1],[839.8,390.5],[839.9,389.3],[836.4,385.6],[835.9,384.1],[833.8,387.1],[833.9,390.8],[832.1,388.3],[831.1,380.3],[830,380.9],[830.4,384.2],[829.5,384.6],[828.8,382.6],[827.6,383],[828.3,385.2],[827.6,385.9],[828.9,390.3],[826.6,391.5],[825.7,388.8],[825,389],[825.5,390.2],[824.8,390.5],[824.7,392.7],[826.5,397.5],[827.3,397.2],[827.3,396],[829.4,397.1],[830.7,406.6],[830.2,410.5],[830.6,411.6],[829.5,411.7],[830.7,414.4],[830.3,414.9],[829.4,414.5],[828,417.5],[826.8,416.8],[826.8,419.2],[825.4,420.9],[824.6,420.3],[823.8,422.3],[824.5,424.7],[822.7,425.8],[822.8,428.8],[823.8,428.7],[824.7,431.7],[823.1,434.1],[824.1,435],[827.3,432.5],[830.8,432],[831.2,432.5],[833.3,431.8],[833.5,432.3],[831.9,433.8],[831.9,435.4],[832.8,435.6],[833.7,437.3],[833.2,438.1],[834.1,439.2],[834.1,441.5],[835.8,442.7],[837.6,442.3],[839.1,443],[839.4,444.4],[838.5,444.3],[838.7,445.2],[837.7,446.3],[838.3,448.9],[836.8,452.3],[843.2,453.4],[843.1,455.8],[843.6,457],[845,457.5],[844.5,458.3],[845.1,459.3],[847.1,458.8],[848.3,459.7],[852.3,456.3],[853.4,461.9],[854,462.5],[855.8,461.7],[857.7,462.8],[858.1,461.7],[857.3,460.9],[857.3,458.3],[857.8,457.9],[857.2,455.7],[855.9,454.3],[855.2,451.5],[856,449.1],[856.8,448.7],[857.8,450],[858.9,449.2],[860.6,449.6],[862.2,446],[866.5,449.4],[868.5,445.6],[870.2,447.8],[870.9,445.8],[873.6,448.8],[874.6,445.6],[875.7,445.3],[876.7,446.8],[878.2,445.2],[879.3,445.4],[880.1,444.4],[879.6,442.5],[880.2,442],[882.8,440.9],[883.4,439.6],[885.2,441.7],[885.5,440.4],[886.3,440.3],[885.8,439.5],[887.3,438.2],[888.5,439],[889.5,437.8],[889.6,434.6],[887.9,432.1],[886.4,433.1],[886.1,432.6],[885.3,433],[884.8,431.9],[884.1,433.2],[882.7,432.2],[882.3,432.7],[880.8,429.1],[878.1,428.6],[877.8,430.1],[876.7,429],[875.9,426.6],[877.3,423.1],[876.5,422.5],[877.9,420.7],[876.4,420.1],[875.6,417.7],[874.7,418.3],[873.6,416.5],[875.6,408.5],[873.5,405.7],[873,406.6],[871.2,406.4],[870.9,407.7],[869,407.5],[867.9,404.8],[868.3,403.2],[866.9,402.1],[868.7,399.9],[869,398.2],[871,400.1],[872.3,398],[874.3,399.6],[875.9,399.2],[876.3,399.8],[877.7,398.5],[878.6,399],[879.2,395.6]]]},{"n":"西藏","c":[749.3,357],"a":14855,"r":[[[756.3,312.9],[750.4,310.3],[749.3,311],[747,309.1],[740.6,310.5],[739.5,309.7],[737.5,310.9],[734.6,311],[731.3,312.1],[729.8,315.3],[727.3,316.2],[726.7,317.1],[724.2,315.8],[722.6,316.1],[718.3,318.1],[718.4,318.8],[716.3,319.9],[715.2,319.3],[712.4,320.2],[708.8,319.5],[707.8,318.7],[707.5,317],[705.8,317.2],[703.8,316.5],[702.9,317.1],[702.9,318],[700.8,319],[700.8,320.3],[698.3,321.1],[697.1,321.1],[695.9,320],[694.9,320.3],[694,319.5],[693,320.4],[689.1,319.1],[688,320.5],[688.7,321.4],[686.3,323.1],[684.8,328.5],[679.2,329],[678.4,331.6],[676.5,332.3],[677.5,335.7],[676.8,336.5],[680.3,341.1],[681.6,346.8],[680.2,349.1],[679.2,349.4],[677.8,348],[677.4,345.8],[674.9,347.5],[675.8,349.8],[675.5,351.5],[677.7,353.2],[677,354.5],[678.4,356.6],[677.6,357.9],[678.1,359.6],[678.6,359.5],[680.4,362.7],[682.2,362.9],[682.7,361.9],[684.2,363.3],[684.7,362.8],[686.5,364.3],[687.6,366.5],[692,368],[695.1,370.1],[695.8,372.4],[696.8,372.4],[696.8,371],[697.7,370.6],[697.9,368.4],[698.9,368.9],[699.4,368.1],[703,369.1],[703.7,371.9],[706.6,373],[708.7,375.7],[709.5,375.5],[712,376.8],[714.6,380.8],[716.9,379.3],[718.4,379.7],[719.1,380.2],[719.5,383.7],[720.8,384],[721.4,385.2],[722.4,385.3],[724.3,386.9],[726.3,385.8],[726.8,386.3],[726.3,389.1],[728.3,389.9],[729.4,389.3],[730,390.1],[730.9,388.9],[733.2,393.6],[734.1,393.4],[733.7,391.7],[734.5,390.9],[734.9,392.9],[736.3,393.6],[737.4,391.6],[738.4,391.6],[742.5,394.5],[745.1,394],[746.3,394.6],[747,393.4],[749.1,394],[749.4,393],[751.3,392.9],[753,391.5],[754,391.9],[755,394.2],[754.4,398],[756.1,400.6],[757.5,398.9],[756.8,398],[757.7,394.7],[759.6,391.8],[761.6,390.2],[763.5,391.2],[764.2,390.7],[765.5,391.1],[766.2,392],[767.8,392.4],[768.6,391.9],[771.1,394.1],[771.8,394.2],[773.2,392],[774.4,392.6],[775.6,393.7],[775.1,394.4],[775.9,395],[775.6,397.3],[776.6,398],[778.8,397.9],[779.3,398.8],[779.8,400],[779.2,401.6],[779.9,404.2],[783.9,403.2],[787.5,403.9],[792.8,402.5],[792.9,401],[795.9,396.8],[797.8,396.7],[800.4,395.2],[803.3,393.2],[804,391.2],[807.1,389.6],[808.4,390.6],[810.5,390.3],[810.8,391.2],[811.7,391],[813.9,393.1],[816.7,394.5],[816.8,395.2],[818.5,393.5],[819.2,393.8],[819.3,392.5],[818.4,391.9],[818.6,390.2],[819.8,389.3],[820,387.2],[824.6,391.2],[825.5,390.2],[825,389],[825.7,388.8],[826.6,391.5],[828.3,391],[829.1,389.4],[828,387.5],[827.6,385.9],[828.3,385.2],[827.6,383],[828.8,382.6],[829.5,384.6],[830.4,384.2],[830,380.9],[831.1,380.3],[829.8,375.8],[830.1,373.2],[828.5,364.9],[825.5,360.7],[825.7,359.2],[826.7,360.1],[827.5,358.9],[823.5,354.4],[823.5,352.6],[821.6,349.3],[818.3,347.6],[815.1,347.2],[815.8,349.5],[814.9,349.8],[815.1,352],[812.9,352],[812,353.1],[810.8,352.6],[812,355.5],[811.5,355.9],[809.2,355],[808.4,353.5],[807,353.7],[807.6,355.7],[807,356.6],[805.5,354.5],[804.9,354.5],[804.4,355.9],[803,354.9],[802.1,355.2],[800.8,353.1],[801.4,352.6],[801.2,351.2],[800.3,351.3],[799.6,349.6],[798.4,350],[799.7,349.3],[799.4,348.8],[797.1,348.6],[794.7,346.1],[791.3,348.4],[789.3,348.1],[788.2,347],[786.7,348],[784.5,346.2],[783.3,346.6],[782.9,345.5],[777.2,345.6],[776.7,344.2],[774.9,344.6],[771.6,341.9],[770.9,342.2],[769.3,341.5],[768.8,342.2],[767,342.1],[763.2,340.3],[760.1,337.5],[759.5,335],[757,332.6],[758.3,331.5],[758.6,329.9],[757.3,326.7],[758.2,325.2],[757.6,324.2],[756.1,324.4],[756.1,322.4],[754.9,321.2],[755.5,320.7],[755.2,319.9],[757.1,318.7],[756.5,318.1],[757.1,315.2],[755.2,315.1],[754.1,313.6],[756.3,312.9]]]},{"n":"陕西","c":[896.6,320.9],"a":3043,"r":[[[908.4,327.3],[907.2,326.4],[906.9,324.6],[908.6,317.3],[906.6,312.2],[906.3,308.2],[905.4,307.3],[904.8,304],[906.6,301.5],[906.1,300],[906.7,299.9],[907,298.9],[906.2,296.9],[904.4,295.1],[903.9,292.9],[906.2,289.8],[906,285.5],[907,284.6],[907.4,282.4],[905.9,281.5],[906.1,279.8],[904.3,280.6],[903.5,282.7],[902.1,281.7],[901.2,282.3],[899.3,281],[900.1,282.6],[898.3,283.3],[897.8,282.7],[898.2,284.2],[897.2,284.7],[896.5,286.6],[894.7,288.1],[895,288.8],[893.1,290.6],[892.6,292.7],[893.8,294.5],[893,295.4],[891.8,294.2],[892.2,297.7],[887.7,298.3],[886.9,298],[886.4,296.7],[884.1,295.7],[883.8,296.8],[882.9,296.9],[881.8,298.4],[882.8,305],[887.3,306.6],[888.7,308.1],[889.5,308.4],[889.8,307.7],[891.8,309.7],[892.1,309.2],[893.3,310.1],[894.1,313.6],[892.9,315],[894.5,320.2],[889.8,321],[888.2,320.4],[887.6,321],[889.5,323.4],[887.3,323.7],[887.1,324.3],[885.4,324.1],[885.2,324.6],[882.3,322.5],[879.7,322.6],[879.4,323.6],[880.4,325.6],[878.7,327.5],[881.9,329.5],[881.6,330.7],[880.6,330.3],[881.3,331.7],[880.3,334],[882,337.2],[881.7,337.9],[880.9,336.9],[879.1,337.5],[877.4,336.9],[877,337.4],[876.7,339.2],[875.8,339.1],[877.9,340.9],[877.8,342.9],[875.9,344.1],[874.8,343.7],[875.5,345.6],[878.9,344.2],[879.6,345.6],[882,346.6],[884.1,345.4],[886.6,345.7],[886.9,347.4],[888.5,348.7],[889.6,347.5],[889.9,348.6],[891.6,348.8],[894.1,351.3],[895.9,350],[897.6,350],[902.6,353.4],[904.3,355.5],[906.6,355.4],[906.3,351.7],[905.1,349.8],[905.7,346.8],[908.7,347.3],[909.9,346.5],[908.9,344.5],[906.5,344],[906.3,342.2],[903.6,341.4],[904,340.6],[904.7,340.2],[910.2,341.3],[911.1,341.2],[911.5,340.4],[912.9,341.9],[915,339.6],[914.5,337.2],[911,334.2],[911.5,333.7],[910.8,332.9],[911,331.5],[909.4,330.7],[909.7,329.8],[908.4,327.3]]]},{"n":"甘肃","c":[858.7,313.2],"a":11768,"r":[[[878.6,316.3],[878.1,316.8],[879.1,319.9],[878.2,321.1],[876.6,319.2],[876.2,319.9],[875.8,318.9],[874.6,319.4],[875.6,318.6],[874.4,318.1],[874.1,318.7],[872.7,316.7],[873.2,316.4],[870.3,315.8],[869.8,313.4],[870.9,312.3],[869.3,309],[868.4,308.5],[867.8,307],[868.7,306.1],[867.2,304.2],[865.6,303.8],[864.1,301.8],[863.1,302.3],[863.2,300.3],[859.6,300.3],[855.5,296.8],[853.4,296],[852.8,293.8],[853.9,293.2],[852.8,290.9],[855.6,288.6],[857.6,285.4],[856.1,282.5],[856.2,281.3],[854.5,280.9],[851,282.1],[848.9,284.3],[844.8,282.9],[841.1,284.2],[840.6,284.4],[842.6,286.3],[840.7,288.4],[837.4,287.3],[836.4,285.1],[834.6,285.8],[833.5,285],[833.1,281.5],[830.7,281.5],[828.6,278.8],[825.3,277.2],[822.6,277],[825.3,275.8],[827.3,273.3],[827.2,269.2],[826.1,267.8],[823,267.2],[822.3,268],[819.6,267.9],[819.3,269.6],[818.3,268.6],[817,269.3],[817.2,270.3],[816.1,268.7],[815.4,269],[815.9,269.6],[814.1,270.6],[813.6,267.4],[810.8,265.7],[808,262.6],[809.3,260.6],[803.3,250.2],[797.9,250.8],[796.1,251.9],[795.4,253.4],[797,255.4],[796.4,256.1],[796.9,257.3],[796.4,258],[793.2,259.3],[791.5,261.4],[790.2,259.5],[788.4,260.5],[787.7,261.7],[786.2,262],[782.9,265.6],[781.7,267.7],[781.6,269.7],[775.8,270.6],[774.7,280.4],[772.8,283],[773.1,284.7],[778.3,283.6],[779,286],[782.9,286],[784.1,286.5],[783.2,287.1],[784.2,287.9],[787.7,287.5],[789.4,291.4],[792.3,290.6],[795.9,291.9],[797.6,290.9],[800.4,293],[801.8,293.3],[802.5,292.1],[804.6,292.5],[804.4,290.1],[805.2,289.9],[805.1,288.9],[807,289.1],[805.9,286.1],[805.7,283.4],[808.5,283.7],[814.2,287.3],[815.2,286.4],[815.3,285],[817.6,285.9],[819.1,284.4],[821.3,285.7],[821.1,286.2],[825.8,290.4],[829.4,292.5],[829.6,291.6],[828.2,290.3],[828.6,289.8],[831.6,292.1],[835.1,293],[835.2,294.6],[837.6,296.1],[838.8,296.7],[839.4,296],[840.5,296.3],[842.2,298],[843.5,297.3],[844.5,299.6],[848.9,303.2],[847.8,303.4],[847.6,304.5],[849.8,306.4],[849,307],[851.3,310.6],[853,311.7],[851.8,313],[852.5,313.3],[852.6,315.4],[850.9,315.5],[851.8,318.3],[849.7,317.8],[849.4,319.2],[848.3,319.3],[849.4,321.7],[847.4,323.5],[847.3,324.5],[846.2,324.6],[846.7,327.4],[848.4,328.2],[849.3,329.6],[848.6,330.5],[848,330.3],[847.4,332],[846.5,331.6],[845.6,332.3],[844.2,331],[839.7,329.4],[838.5,331.4],[840.5,334.2],[841.8,334.6],[842.1,336.4],[845.1,336.3],[845.6,338],[847.4,337.2],[848,338.5],[846.9,340.2],[847.8,341.9],[848.2,341.1],[849.3,340.9],[849.4,340.1],[850.1,340.7],[850.4,338.9],[851.8,338.5],[851.8,337.6],[850.8,337],[848.8,333.4],[850.7,333.4],[850.9,332.3],[852.5,332.3],[852,331.7],[854.1,330.1],[856.4,332.3],[856.6,335],[858,335.6],[859.2,335],[859.3,336.2],[863.2,336.2],[864.3,337],[864.8,338.9],[866.4,339.7],[865.5,339.9],[866.1,342.5],[866.8,342.8],[865.8,343.4],[866,344.5],[868.8,346.2],[872.3,346.9],[874.7,345.5],[874.2,343.6],[875.5,344.1],[877.5,343.5],[877.9,340.9],[875.8,339.1],[876.7,339.2],[877,337.4],[877.4,336.9],[879.1,337.5],[880.9,336.9],[881.7,337.9],[882,337.2],[880.3,334],[881.3,331.7],[880.6,330.3],[881.6,330.7],[881.9,329.5],[878.7,327.5],[880.4,325.6],[879.4,323.6],[879.7,322.6],[882.3,322.5],[885.2,324.6],[885.4,324.1],[887.1,324.3],[887.3,323.7],[889.5,323.4],[887.6,321],[888.2,320.4],[889.8,321],[894.5,320.2],[892.9,315],[894.1,313.6],[892.9,309.6],[892.1,309.2],[891.8,309.7],[889.8,307.7],[889.5,308.4],[888.7,308.1],[887.3,306.6],[882.8,305],[881.5,302.8],[877.4,303],[877.9,304.5],[877.1,304.3],[878.3,306.8],[877.3,306.9],[876.5,308.5],[877.7,309.3],[877.9,311.2],[880.3,311.6],[881.4,312.9],[881.5,314.4],[880.9,314.8],[881.4,316.1],[880.4,316.7],[878.6,316.3]]]},{"n":"青海","c":[802.5,316.4],"a":7249,"r":[[[851.1,310.3],[849,307],[849.8,306.4],[847.6,304.5],[847.8,303.4],[848.9,303.2],[848.5,302.5],[844.5,299.6],[843.5,297.3],[842.2,298],[840.5,296.3],[839.4,296],[838.8,296.7],[837.6,296.1],[835.2,294.6],[835.1,293],[831.6,292.1],[828.6,289.8],[828.2,290.3],[829.6,291.6],[829.4,292.5],[825.8,290.4],[821.1,286.2],[821.3,285.7],[819.1,284.4],[817.6,285.9],[815.3,285],[815.2,286.4],[814.2,287.3],[808.5,283.7],[805.7,283.4],[805.9,286.1],[807,289.1],[805.1,288.9],[805.2,289.9],[804.4,290.1],[804.6,292.5],[802.5,292.1],[801.8,293.3],[800.4,293],[797.6,290.9],[795.9,291.9],[792.3,290.6],[789.4,291.4],[787.7,287.5],[784.2,287.9],[783.2,287.1],[784.1,286.5],[782.9,286],[779,286],[778.3,283.6],[774,284.3],[773.3,285.3],[765.7,287.6],[761,288.4],[759.7,290],[757.6,290],[757.7,291.5],[758.8,292.4],[760.6,291.7],[760.9,297.2],[765.1,299.7],[766.8,302.6],[767.1,304.1],[763.9,305],[763.1,305.8],[763.1,307.4],[763.4,308.1],[765.5,308.7],[766.5,312.7],[764.6,313.6],[763.1,312.5],[760,312.2],[758.2,311.1],[757.9,313.1],[756.1,312.9],[754.1,313.6],[755.2,315.1],[757.1,315.2],[756.5,318.1],[757.1,318.7],[755.2,319.9],[755.5,320.7],[754.9,321.2],[756.1,322.4],[756.1,324.4],[757.6,324.2],[758.2,325.2],[757.3,326.7],[758.6,329.9],[758.3,331.5],[757,332.6],[759.5,335],[760.1,337.5],[762.9,340.1],[767,342.1],[768.8,342.2],[769.3,341.5],[770.9,342.2],[771.6,341.9],[774.9,344.6],[776.7,344.2],[777.2,345.6],[782.9,345.5],[783.3,346.6],[784.5,346.2],[786.7,348],[788.2,347],[789.3,348.1],[791.3,348.4],[794.7,346.1],[797.1,348.6],[799.4,348.8],[799.7,349.3],[798.4,350],[799.6,349.6],[800.3,351.3],[801.2,351.2],[801.4,352.6],[800.8,353.1],[802.1,355.2],[803,354.9],[804.4,355.9],[804.9,354.5],[805.5,354.5],[807.4,356.7],[807,353.7],[808.4,353.5],[809.2,355],[811.5,355.9],[812,355.5],[810.8,352.6],[812,353.1],[812.9,352],[815.1,352],[814.9,349.8],[815.8,349.5],[814.9,347.4],[815.7,346.9],[817.8,347.5],[815.4,345.8],[814.7,343.9],[815.9,343],[815.5,341.2],[817.2,338.9],[815.7,338.3],[815.3,337.2],[814.5,337],[814,334.6],[815.8,333.9],[815.9,331.9],[816.9,331.1],[821.3,332.3],[821.6,334.4],[823.6,336.5],[824.7,340.2],[825.6,341.4],[828.2,342.5],[828.9,344.1],[829.6,343.9],[832.3,345.5],[833.2,342.4],[835.2,344.5],[835.1,346.1],[836.1,346.7],[836.3,345.4],[837.3,345.3],[837.2,345.8],[839.4,347.5],[839.6,346],[841.4,346.8],[843,346.2],[843.5,344.6],[842.5,343.8],[842.2,340.7],[843.4,340.3],[844.2,341.4],[844.9,340.7],[846.1,341.9],[846.6,340.1],[846,339.1],[846.7,337.7],[845.6,338],[844.5,336],[842.1,336.4],[841.8,334.6],[840.5,334.2],[838.5,331.4],[838.8,330],[839.7,329.4],[841.5,329.8],[845.8,332.3],[846.5,331.6],[847.4,332],[848,330.3],[848.6,330.5],[849.3,329.6],[848.4,328.2],[846.7,327.4],[846.2,324.6],[847.3,324.5],[847.4,323.5],[849.4,321.7],[848.3,319.3],[849.4,319.2],[849.7,317.8],[851.5,318.6],[851.9,318],[850.8,316],[851.4,315.1],[852.6,315.4],[852.5,313.3],[851.8,313],[853,311.7],[851.1,310.3]]]},{"n":"宁夏","c":[874,301.4],"a":934,"r":[[[882.2,303.2],[882.7,302.9],[881.8,301],[881.8,298.4],[884,296.2],[880.2,293.2],[878.4,293.4],[874.8,291.7],[875.6,291],[875.9,287.9],[877.3,285],[875.4,281.8],[874.2,281.7],[873.7,282.7],[872,282.8],[872.2,283.9],[871.2,283.8],[870.3,286.1],[869.9,288.6],[870.4,296.6],[869.4,296.8],[869.4,297.5],[867.3,297.5],[865.4,298.7],[861.2,299.3],[860.3,300.1],[863.2,300.3],[863.1,302.3],[864.1,301.8],[865.6,303.8],[867.2,304.2],[868.7,306.1],[867.8,307],[868.4,308.5],[869.3,309],[870.9,312.3],[869.8,313.4],[870.3,315.8],[873.2,316.4],[872.7,316.7],[874.1,318.7],[874.4,318.1],[875.8,318.5],[876.2,319.9],[876.6,319.2],[877.1,319.4],[878.2,321.1],[879.1,319.9],[878.1,316.8],[879.4,316.2],[880.4,316.7],[881.6,315.6],[880.9,314.8],[881.5,314.4],[881.1,312.4],[879.2,311.1],[877.9,311.2],[877.7,309.3],[876.4,308.2],[877,308.4],[877.3,306.9],[878.3,306.8],[877.1,304.3],[877.9,304.5],[877.4,303],[882.2,303.2]]]},{"n":"新疆","c":[721.4,263.2],"a":21633,"r":[[[797.9,250.8],[797.5,249.2],[793.8,245.8],[790.5,239.2],[789.1,239],[789.4,236.6],[786.6,237],[784.6,236.2],[780.8,233.3],[775.6,230.6],[771.3,229.9],[766.9,230.2],[765.6,229.6],[762.2,229.7],[759.1,228.4],[757.4,228.7],[755.7,225.2],[755.8,223.9],[757.7,221.3],[756.6,218.8],[757.5,216.6],[757.2,215.2],[756,213.1],[753.5,211],[751.9,207.2],[750.1,206.5],[749.5,205.1],[747.5,205.5],[746.1,203.8],[742.8,204.2],[741.8,203.1],[739.7,202.5],[738.7,200.6],[734.9,199.2],[735.6,197.9],[733.2,196.6],[734.2,195.7],[733.5,194.1],[731,194.9],[727.3,194.4],[726.3,195.6],[726.9,197.8],[725.7,199.5],[720.5,200.5],[719.3,202.5],[719,203.7],[720.6,210.3],[719.7,212.3],[717.9,212.2],[715.9,214],[714.4,212.7],[708.9,213],[705,211.2],[702.6,210.9],[699.4,221.7],[698.6,222.1],[698.2,224.9],[698.4,225.6],[700.3,226.6],[700.5,228.5],[696.1,228.3],[695.1,227],[689.1,229.2],[683.7,229.9],[682.3,231.2],[683.1,232.2],[684.2,231.7],[685.9,233.7],[686,238.2],[688.7,243.8],[688.3,245.3],[689.2,246.7],[686.3,248],[687.9,249.3],[685.6,249.9],[684.9,251.7],[686,255.1],[685.1,255.6],[685,257.1],[683.4,257],[682.5,258.4],[679.3,259.2],[674.7,262.3],[671.3,263.1],[671.1,264.5],[669,265.2],[668.7,266.4],[662.4,266.4],[661.5,267],[660,271.6],[658.6,272.7],[658.2,271.8],[654.2,273.3],[654.3,271.5],[653.4,269.8],[650.9,271.7],[648,271.1],[647.7,271.8],[648.5,272.7],[647,272.7],[644.6,275.1],[642.3,275.1],[641,277.5],[641.8,279.6],[641.2,280.7],[639.3,280.9],[638.6,281.7],[640.3,285],[641,285.2],[640,286.6],[640.7,288.9],[642.2,289.7],[643.2,288.3],[645.2,288.6],[648.3,290.1],[647.9,293.1],[649.4,296.9],[648.6,297.8],[650.4,300.8],[648.8,302],[645.9,301.9],[645.8,303.5],[648.3,303.6],[648.7,304.8],[649.7,304],[652.4,304.6],[652.8,306.9],[654,306.4],[655.8,307.4],[657.2,311.6],[656.4,313.1],[657.5,313.5],[658,315.4],[659.5,315.4],[660.8,314.5],[661.1,316],[662.4,317.1],[665.5,318.4],[669.2,319.1],[670.1,318.4],[672.4,318.6],[671.5,319.9],[671.6,321.2],[673.3,324.5],[673.1,326.1],[674.8,327.8],[676.8,328],[678.2,329.7],[679.2,329.9],[679,329.2],[680.1,328.8],[684.8,328.5],[686.3,323.1],[688.7,321.4],[688,320.5],[689.1,319.1],[693,320.4],[694,319.5],[694.9,320.3],[695.9,320],[697.1,321.1],[698.3,321.1],[700.8,320.3],[700.8,319],[702.9,318],[702.9,317.1],[703.8,316.5],[705.8,317.2],[707.5,317],[707.8,318.7],[708.8,319.5],[712.4,320.2],[715.2,319.3],[716.3,319.9],[718.4,318.8],[718.3,318.1],[722.6,316.1],[724.2,315.8],[726.7,317.1],[727.3,316.2],[729.8,315.3],[730.7,312.5],[734.6,311],[737.5,310.9],[739,309.7],[740.6,310.5],[747,309.1],[749.3,311],[750.4,310.3],[756.7,313],[757.9,313.1],[758.5,311.1],[760,312.2],[763.1,312.5],[764.6,313.6],[766.5,312.7],[765.5,308.7],[763.4,308.1],[763.1,305.8],[766.2,303.9],[767.1,304.1],[766.8,302.6],[765.1,299.7],[760.9,297.2],[760.6,291.7],[758.8,292.4],[757.5,290.2],[759.7,290],[761.2,288.3],[765.7,287.6],[773.5,285.2],[772.8,283],[774.7,280.4],[775.8,270.6],[781.6,269.7],[781.7,267.7],[782.9,265.6],[786.2,262],[787.7,261.7],[788.4,260.5],[790.2,259.5],[791.5,261.4],[793.2,259.3],[796.4,258],[796.9,257.3],[796.4,256.1],[797,255.4],[795.4,253.4],[796.1,251.9],[797.9,250.8]]]},{"n":"台湾","c":[1003.1,435.9],"a":455,"r":[[[1000.7,449.4],[1002.5,451.5],[1003.3,454.7],[1004.6,455.2],[1005,447.2],[1006.2,446],[1007.4,442.2],[1007.8,432.3],[1009.1,427.9],[1008.4,424.8],[1009.4,423.1],[1008.5,421.7],[1007.1,421.4],[1005.7,419.9],[1001.8,422.7],[996.5,436.4],[996.7,442.9],[997.6,443.6],[999.3,448.2],[1000.7,449.4]]]},{"n":"香港","c":[952.2,450.1],"a":15,"r":[[[951.2,448.8],[950.4,449.6],[951.4,450.4],[950.4,450.8],[950.2,452],[951.3,451.8],[951.7,450.6],[953.4,451.9],[953.3,450],[953.9,450.5],[954.2,449.5],[953.5,449],[952.8,449.6],[953.6,448.8],[952.9,448.3],[951.2,448.8]]]}]};

  // 同源 Equal Earth 等积地球投影（lon0=73°E，面积 1:1 严格等积＋纬线水平中国端正，与预计算矢量严丝合缝）
  var DEG = Math.PI / 180;
  var EE_A1 = 1.340264, EE_A2 = -0.081106, EE_A3 = 0.000893, EE_A4 = 0.003796, EE_S3_2 = Math.sqrt(3) / 2;
  var LON0 = 73 * DEG, MAP_SCALE = 532, OX = 635, OY = 688;
  function project(lon, lat) {
    var phi = Math.max(-85, Math.min(85, lat)) * DEG;
    var lam = Math.max(-35, Math.min(175, lon)) * DEG;
    var th = Math.asin(EE_S3_2 * Math.sin(phi));
    var th2 = th * th, th6 = th2 * th2 * th2;
    var denom = 3 * (EE_A1 + 3 * EE_A2 * th2 + th6 * (7 * EE_A3 + 9 * EE_A4 * th2));
    var x = (2 * Math.sqrt(3) * (lam - LON0) * Math.cos(th)) / denom;
    var y = th * (EE_A1 + EE_A2 * th2 + th6 * (EE_A3 + EE_A4 * th2));
    return [OX + MAP_SCALE * x, OY - MAP_SCALE * y];
  }

  // 39 座真实经纬节点：大晟 25 城 + 14 域外名邦都城（全带现代城市/国家对照！）
  var NODES = [
    // === 大晟三京 ===
    { id:'changan', name:'西京长安', short:'长安', modern:'西安', dao:'大晟 · 京畿道', kind:'capital', tier:1, lon:108.94, lat:34.26,
      specialty:'三省中枢、东西两市万国奇珍、平康坊诗乐、关中良麦名酿',
      price:'两京繁华坊市宅院 320~600 两；精白面 14 文/斤，胡姬名酒豪宴 8~12 两',
      desc:'大晟国都，朱雀大街分万年、长安两县，东市聚世家贵戚，西市汇粟特波斯胡商，广通渠东连黄河漕运。',
      scene: "西市胡商驼队晨起卸香药琉璃，东市朱门马车络绎，平康坊傍晚灯火初上、丝竹与诗笺齐飞。",
      hotTrades: ["胡商奇货","飞钱柜坊","朱门宴席"],
      tryHooks: [
        "去西市波斯胡商大肆摸清琉璃与龙脑香的现货行情，试探包下一批稀缺货",
        "备一份体面拜帖赴曲江池畔雅集，借诗酒结交京兆小吏与豪门子弟"
      ],
      marketBias: {
        "米粮": "偏贵·京畿百万口仰赖漕粮",
        "官盐": "平稳·度支盐院直供",
        "绢布": "偏贵·京城衣冠讲究上等绫罗",
        "肉蔬": "偏贵·王公府邸采买多",
        "雇工": "偏贵·工匠书手抢手",
        "运脚": "平稳·官道驿路通达"
      }
    },
    { id:'luoyang', name:'东都洛阳', short:'洛阳', modern:'洛阳', dao:'大晟 · 都畿道', kind:'capital', tier:1, lon:112.45, lat:34.62,
      specialty:'含嘉仓天下粮枢、南市百货、洛阳牡丹、伊洛名瓷',
      price:'东都宅院 280~500 两；大运河转输总汇，南北货殖平价充沛',
      desc:'隋唐大运河中心枢纽，永济渠北通幽州、通济渠东南贯淮扬，江南半壁财赋皆聚于此。',
      scene: "通济渠漕船首尾相接，天津桥下商旅云集，含嘉仓外车马昼夜转运粮帛，牡丹园畔贵游如织。",
      hotTrades: ["漕粮转运","洛阳锦缎","东都宅院"],
      tryHooks: [
        "去南市粮行与漕帮管事攀谈，打听近期江南漕粮到港与官仓平粜的风声",
        "寻牙行看几处临洛水的好宅院与临街旺铺，顺便摸清东都勋贵急售的产业"
      ],
      marketBias: {
        "米粮": "平稳·含嘉大仓调剂",
        "官盐": "平稳·漕盐直达",
        "绢布": "略低·中州织造兴盛",
        "肉蔬": "平稳·伊洛平原丰饶",
        "雇工": "平稳·工坊齐备",
        "运脚": "偏低·大运河水运便利"
      }
    },
    { id:'taiyuan', name:'北都太原', short:'太原', modern:'太原', dao:'大晟 · 河东道', kind:'capital', tier:2, lon:112.55, lat:37.87,
      specialty:'晋北精铁甲刃、河东池盐、并州快马、汾酒',
      price:'府城宅院 180 两；精铁池盐产地价廉，北防重镇军需旺盛',
      desc:'控扼太行与晋北高原，屏藩关中与河北，兼通朔方互市马场。',
      scene: "汾水畔煤铁冶坊烟火不绝，北门外边军采买马料铁器，晋商柜坊门前驮队往来如梭。",
      hotTrades: ["边贸马料","煤铁冶铸","晋商汇兑"],
      tryHooks: [
        "去太原铁市与炉主接洽，打听边镇军械农具与精铁批发的官府采买门路",
        "拜会河东老字号柜坊大掌柜，商议借飞钱便换打通京畿与朔方的银钱往来"
      ],
      marketBias: {
        "米粮": "略贵·山多田少靠外调",
        "官盐": "偏低·河东池盐近水楼台",
        "绢布": "略贵·精丝多自江南运入",
        "肉蔬": "平稳·牛羊充裕",
        "雇工": "平稳·冶匠脚夫多",
        "运脚": "略贵·太行山道艰险"
      }
    },
    // === 大晟十五道重镇与都护 ===
    { id:'yangzhou', name:'淮南扬州', short:'扬州', modern:'扬州', dao:'大晟 · 淮南道', kind:'capital', tier:1, lon:119.41, lat:32.39,
      specialty:'两淮官盐总引、瘦西湖画舫歌吹、铜镜玉器、南北漕船万帆集散',
      price:'盐商云集豪宅 300~550 两；“腰缠十万贯，骑鹤上扬州”第一销金窟',
      desc:'山阳渎入长江总口，执天下盐铁转运牛耳，兼聚波斯大食江海番商。',
      scene: "二十四桥画舫云集，运河盐船桅杆如林，茶楼酒肆彻夜灯明，盐商挥金如土、波斯大食商馆林立。",
      hotTrades: ["淮南盐引","运河漕运","扬州铜镜"],
      tryHooks: [
        "去盐运司附近茶楼坐半日，结识手握盐引的淮商管事打听下季盐票行情",
        "逛十里长街选几面名匠精铸的百炼铜镜与扬州漆器，筹谋运往长安溢价售卖"
      ],
      marketBias: {
        "米粮": "偏低·江淮鱼米之乡",
        "官盐": "偏低·两淮盐场核心产区",
        "绢布": "平稳·南北丝布交汇",
        "肉蔬": "偏低·水产禽畜丰盛",
        "雇工": "略贵·商贾云集工价抬升",
        "运脚": "极低·运河长江十字枢纽"
      }
    },
    { id:'guangzhou', name:'岭南广州', short:'广州', modern:'广州', dao:'大晟 · 岭南道', kind:'capital', tier:1, lon:113.26, lat:23.13,
      specialty:'市舶司番舶珍宝、大食香料沉香、南海明珠象牙犀角、岭南荔枝',
      price:'番坊宝石香料一手批发价最低，海舶压舱奇珍动辄万贯',
      desc:'珠江入海巨埠，朝廷特设市舶使总管南海万国商船，划番坊供波斯大食胡商聚居。',
      scene: "珠江口番舶云集，市舶司前验货抽解，番坊香料象牙堆积如山，岭南荔枝与南洋珍宝琳琅满目。",
      hotTrades: ["海舶香料","象牙犀角","市舶抽解"],
      tryHooks: [
        "去市舶司码头趁新到番舶开舱，凭现银抢购一批乳香、胡椒与波斯琉璃",
        "在番坊设宴结交大食与室利佛逝船主，谈妥一单合股出海运瓷器丝绸的契书"
      ],
      marketBias: {
        "米粮": "偏低·岭南稻作多熟",
        "官盐": "偏低·南海晒盐充沛",
        "绢布": "略贵·上等丝绸需北调出口",
        "肉蔬": "偏低·海错蔬果四季不断",
        "雇工": "平稳·码头脚力充沛",
        "运脚": "偏低·海运江运成本低"
      }
    },
    { id:'bianzhou', name:'汴州陈留', short:'汴州', modern:'开封', dao:'大晟 · 河南道', kind:'city', tier:2, lon:114.31, lat:34.80,
      specialty:'通济渠水陆总码头、汴绣、麦粮集散、舟车行会',
      price:'府城铺面 260 两；客船 20 文/人百里、漕运 30 文/百斤百里',
      desc:'扼通济渠咽喉，南船北马在此换载，商旅昼夜喧阗。',
      scene: "汴河两岸酒旗招展，南北商旅在虹桥下卸货换船，州桥夜市宵禁前人声鼎沸，脚行栈房门庭若市。",
      hotTrades: ["南北转运","汴河栈房","中原粮油"],
      tryHooks: [
        "去汴河码头牙行盘下一座带水码头的空栈房，专收南北过境商货的仓租",
        "在州桥酒楼打听近期淮南与洛阳两地的差价，雇两条快船做一趟短线倒货"
      ],
      marketBias: {
        "米粮": "平稳·中原产粮兼漕运中转",
        "官盐": "平稳·运河直供",
        "绢布": "平稳·汴绫质优价公",
        "肉蔬": "平稳·供应充足",
        "雇工": "平稳·水手脚夫云集",
        "运脚": "偏低·汴水通济便利"
      }
    },
    { id:'weizhou', name:'魏州大名', short:'魏州', modern:'河北大名', dao:'大晟 · 河北道', kind:'city', tier:2, lon:115.15, lat:36.28,
      specialty:'河北丝绢、永济渠粮仓、平原良粟',
      price:'府城小院 170 两；北方绢帛大宗集散地',
      desc:'永济渠重镇，河北富庶粮绢之乡，北连幽燕、南接东都。',
      scene: "御河渡口车马喧嚣，河北豪强庄客佩刀过市，市集上大布粗粮堆积，牙兵巡街颇具威仪。",
      hotTrades: ["河北大布","军粮采买","骡马畜市"],
      tryHooks: [
        "去魏州大布市考察织户工价，谈一笔包销北疆冬衣粗布的买卖",
        "在驿馆酒肆探听魏博军镇近月粮草采办风声，结交军需押运官"
      ],
      marketBias: {
        "米粮": "平稳·冀南沃野产麦",
        "官盐": "略贵·仰赖沧州海盐",
        "绢布": "偏低·河北绢布产区",
        "肉蔬": "平稳·畜牧农耕兼备",
        "雇工": "平稳·壮丁充裕",
        "运脚": "平稳·陆路平川兼御河"
      }
    },
    { id:'youzhou', name:'幽州范阳', short:'幽州', modern:'北京', dao:'大晟 · 河北道北疆', kind:'frontier', tier:2, lon:116.40, lat:39.90,
      specialty:'幽燕劲骑、辽东人参貂皮、塞北互市毛毡',
      price:'边镇良马豪烈，粮草仰赖永济渠北运接济',
      desc:'永济渠北端尽头，控居庸、卢龙雄关，通辽东与塞北互市。',
      scene: "蓟城北门外胡汉混居，马市嘶鸣声不断，契丹与奚人商队携貂皮人参换取茶盐铁锅，边防烽火台隐约可见。",
      hotTrades: ["关外皮货","边市茶马","范阳铁器"],
      tryHooks: [
        "去幽州北关互市挑一批上等紫貂皮与野山参，算好脚价运回两京卖给豪门",
        "拜访范阳大商行掌柜，打听关外部落急缺的砖茶与粗布行情"
      ],
      marketBias: {
        "米粮": "偏贵·边军驻扎消耗大",
        "官盐": "略贵·转运至边城",
        "绢布": "略贵·关外抢手易溢价",
        "肉蔬": "平稳·皮毛牛羊便宜",
        "雇工": "平稳·豪侠壮士众多",
        "运脚": "略贵·北道远且需护卫"
      }
    },
    { id:'dengzhou', name:'登州蓬莱', short:'登州', modern:'山东蓬莱', dao:'大晟 · 河南道东海', kind:'city', tier:2, lon:120.76, lat:37.81,
      specialty:'东洋海船造船坊、新罗纸墨、东瀛铜料、海珍干货',
      price:'海盐产地 8~10 文/斤；东渡新罗高丽商舶候风启航港',
      desc:'山东半岛北端良港，东洋海贸线北门户，直通新罗与倭国。',
      scene: "蓬莱水城海风咸涩，新罗与东瀛商船候风泊港，码头晒满海参干贝，海市蜃楼传闻引得文人驻足。",
      hotTrades: ["东洋海贸","海味干货","登州盐渔"],
      tryHooks: [
        "去蓬莱水城新罗坊找海商接洽，收购东瀛倭刀、新罗人参或高丽纸",
        "在渔市批量收一批干海参与渤海大盐，雇船转运汴州洛阳赚取差价"
      ],
      marketBias: {
        "米粮": "平稳·胶东农渔并重",
        "官盐": "极低·胶东晒盐大产区",
        "绢布": "平稳·青齐丝绸不缺",
        "肉蔬": "偏低·海鲜干货极便宜",
        "雇工": "平稳·水手渔民众多",
        "运脚": "偏低·海运直通辽东东洋"
      }
    },
    { id:'shuofang', name:'朔方灵州', short:'朔方', modern:'宁夏灵武', dao:'大晟 · 关内道北疆', kind:'frontier', tier:2, lon:106.34, lat:38.09,
      specialty:'河套战马、塞上羔皮、盐池良盐、军屯粟麦',
      price:'茶绢易战马要冲，铁器甲胄严禁私出关塞',
      desc:'朔方节度使治所，控河套水草平原，北御草原南下。',
      scene: "黄河灌渠旁麦浪青青，灵州军城甲士往来，朔方马场骏马成群，塞上风沙中驼铃清脆。",
      hotTrades: ["朔方战马","塞上药材","河套军粮"],
      tryHooks: [
        "去灵州官市与边商打听枸杞、甘草与良马的出货价，挑两匹上等脚力骏马",
        "设宴结识朔方军押粮小校，探听边镇急缺的医药布匹采办清单"
      ],
      marketBias: {
        "米粮": "平稳·黄河灌区塞上江南",
        "官盐": "偏低·邻近青白池盐",
        "绢布": "偏贵·丝绸运抵边塞加价",
        "肉蔬": "偏低·牛羊畜牧极盛",
        "雇工": "略贵·边地人手紧",
        "运脚": "偏贵·沙道远途须带护院"
      }
    },
    { id:'liangzhou', name:'河西凉州', short:'凉州', modern:'甘肃武威', dao:'大晟 · 陇右道', kind:'city', tier:2, lon:102.64, lat:37.93,
      specialty:'凉州葡萄酒、西域良驹、河西绿洲良麦、胡腾舞乐',
      price:'西域番货初入关集散，水草绿洲骡马行脚昌盛',
      desc:'河西走廊东段大都会，汉胡商队混居，驼铃彻夜不绝。',
      scene: "河西走廊驼队络绎，酒肆里琵琶胡旋舞不停，葡萄美酒满街飘香，西域玉石与中原丝绸在此易手。",
      hotTrades: ["葡萄美酒","丝路中转","河西良驹"],
      tryHooks: [
        "去凉州大酒坊尝新酿葡萄酒，谈一笔贴牌封坛运往长安平康坊的独家生意",
        "在凉州胡市雇一支熟路的骆驼商队，打听敦煌与安西近期商道安危"
      ],
      marketBias: {
        "米粮": "略贵·绿洲产粮有限",
        "官盐": "平稳·池盐易得",
        "绢布": "偏贵·丝路抢手硬通货",
        "肉蔬": "偏低·牛羊瓜果丰美",
        "雇工": "平稳·胡汉驼夫云集",
        "运脚": "偏贵·河西长途需重金雇镖"
      }
    },
    { id:'dunhuang', name:'沙州敦煌', short:'敦煌', modern:'甘肃敦煌', dao:'大晟 · 陇右道西端', kind:'frontier', tier:1, lon:94.66, lat:40.14,
      specialty:'莫高彩塑、于阗美玉中转、西域香料胡毯、阳关过所',
      price:'过关须验官府过所路引；番香宝石一转关中翻倍',
      desc:'咽喉玉门、阳关两道，西出即分天山南北两路通安西、北庭。',
      scene: "鸣沙山下僧侣诵经、画师修窟，阳关玉门关外商旅整装补水，市集上于阗美玉与波斯银币随处可见。",
      hotTrades: ["于阗玉石","丝路补给","佛窟供养"],
      tryHooks: [
        "去沙州玉市请老眼力掌柜掌眼，低价淘一批刚出西域的羊脂白玉籽料",
        "在敦煌驿肆囤一批清水皮囊、干粮与铁掌马蹄，高价转售给急着出关的大商队"
      ],
      marketBias: {
        "米粮": "偏贵·沙漠绿洲补给贵",
        "官盐": "平稳·戈壁盐碱充裕",
        "绢布": "极贵·出关前丝绸翻倍",
        "肉蔬": "略贵·瓜果甘甜但青菜少",
        "雇工": "偏贵·资深向导难求",
        "运脚": "极贵·大漠穿行风险高"
      }
    },
    { id:'anxi', name:'安西都护府', short:'安西', modern:'新疆库车', dao:'大晟 · 安西四镇', kind:'frontier', tier:1, lon:82.96, lat:41.72,
      specialty:'大食琉璃、波斯锦毯、龟兹乐舞、汗血宝马、于阗美玉',
      price:'胡商金银币与官银通兑，番货源头价廉而路险万里',
      desc:'统辖龟兹、于阗、疏勒、碎叶安西四镇，大晟西域丝路最高军政中心。',
      scene: "龟兹乐声回荡城头，安西军旗猎猎作响，粟特、波斯、天竺商旅摩肩接踵，胡饼烤肉香气四溢。",
      hotTrades: ["西域珍宝","大晟丝绸","安西军需"],
      tryHooks: [
        "在龟兹大巴扎用中原丝绸与瓷器置换波斯宝石、地毯与良血汗马",
        "备厚礼拜会安西都护府军需官，打听驻军急需的中原茶叶、药材与铁器"
      ],
      marketBias: {
        "米粮": "偏贵·绿洲屯田供应驻军",
        "官盐": "平稳·本地岩盐充足",
        "绢布": "极贵·中原丝绸堪比硬通货",
        "肉蔬": "偏低·瓜果羊肉极丰富",
        "雇工": "偏贵·懂双语通译紧俏",
        "运脚": "极贵·万里戈壁脚价翻番"
      }
    },
    { id:'beiting', name:'北庭都护府', short:'北庭', modern:'新疆吉木萨尔', dao:'大晟 · 天山北路', kind:'frontier', tier:2, lon:89.18, lat:44.00,
      specialty:'天山北麓牧场良驹、寒铁毛皮、草原互市皮货',
      price:'绢帛茶叶易换北疆骏马利厚',
      desc:'坐镇天山北路，护卫丝路北道商旅与北疆边防。',
      scene: "天山北麓雪峰皑皑，铁骑巡逻牧场，草原部族驱赶牛羊马群入城易货，皮毛毡帐连绵数里。",
      hotTrades: ["天山骏马","雪莲药材","草原皮毛"],
      tryHooks: [
        "去北庭互市用中原砖茶与布匹换一批上等羊绒毛毡与天山雪莲",
        "结交熟悉天山北路的商队首领，探听漠北回纥汗国的最新动向"
      ],
      marketBias: {
        "米粮": "偏贵·游牧为主粮靠屯田",
        "官盐": "平稳·湖盐可得",
        "绢布": "极贵·布匹茶叶极度紧俏",
        "肉蔬": "极低·牛羊马匹极充裕",
        "雇工": "偏贵·汉地工匠稀缺",
        "运脚": "极贵·天山北道艰远"
      }
    },
    { id:'anbei', name:'安北都护府', short:'安北', modern:'内蒙古西北部', dao:'大晟 · 漠北羁縻', kind:'frontier', tier:2, lon:106.50, lat:42.20,
      specialty:'阴山良马、牛羊皮毛、塞外毛毡榷场',
      price:'凭官引以茶盐布帛易换大宗马匹皮革',
      desc:'大晟北疆草原前哨，联结阴山南北与漠北回纥诸部。',
      scene: "大漠孤烟、毡帐星罗，羁縻部落首领纵马驰骋，边市以砖茶铁锅换取成群战马与貂狐皮张。",
      hotTrades: ["漠北马群","砖茶换皮","草原向导"],
      tryHooks: [
        "带几车压紧的江南砖茶与粗布进羁縻互市，换一批精壮草原马驹",
        "请都护府老译官引荐本地部落头人，打听草原各部今冬草场与雪灾消息"
      ],
      marketBias: {
        "米粮": "极贵·全靠关内北运",
        "官盐": "平稳·漠北盐湖自产",
        "绢布": "极贵·中原布帛奇货可居",
        "肉蔬": "极低·牛羊遍野",
        "雇工": "偏贵·中原匠人极少",
        "运脚": "极贵·大漠运粮成本极高"
      }
    },
    { id:'hanzhong', name:'山南汉中', short:'汉中', modern:'陕西汉中', dao:'大晟 · 山南西道', kind:'city', tier:2, lon:107.02, lat:33.07,
      specialty:'秦巴山珍药材、汉水春茶、褒斜金牛蜀道驿站',
      price:'入川陆运骡马百斤百里 90 文以上，蜀道险峻',
      desc:'北依秦岭、南屏巴山，关中南下剑南益州必经咽喉。',
      scene: "汉水绕城、秦巴云雾缭绕，栈道脚夫背负蜀锦药材歇脚茶棚，铁铺叮当打造山行器具。",
      hotTrades: ["蜀道转运","秦巴药材","汉中茶漆"],
      tryHooks: [
        "去汉中栈道口栈房收一批刚翻过秦岭的川贝、天麻与生漆，顺汉水东运襄阳",
        "与本地背夫行头结交，打听入蜀栈道近期有无塌方或官府抽税变化"
      ],
      marketBias: {
        "米粮": "平稳·汉中盆地小天府",
        "官盐": "略贵·入山转运加脚钱",
        "绢布": "略低·蜀锦过境货源近",
        "肉蔬": "偏低·山珍菌菇丰富",
        "雇工": "偏低·山民背夫充裕",
        "运脚": "偏贵·秦巴栈道艰险"
      }
    },
    { id:'xiangyang', name:'山南襄阳', short:'襄阳', modern:'湖北襄阳', dao:'大晟 · 山南东道', kind:'city', tier:2, lon:112.12, lat:32.01,
      specialty:'汉水舟楫转运、荆襄良木漆器、南阳美玉',
      price:'南北水陆交会，县府铺面 180~260 两',
      desc:'跨汉水通江汉平原，北抵洛阳、南连大江。',
      scene: "汉江帆影蔽日，古城墙下南北商旅交汇，酒肆里侠客与书生同席论诗，水师战船泊于江湾。",
      hotTrades: ["江汉木料","南北茶药","水陆客栈"],
      tryHooks: [
        "去襄阳江岸木行看一批刚从巴山放排下来的上等楠木杉木，转手卖往洛阳修宅",
        "在岘山脚下酒楼请客，结交往来荆襄的船帮把头与江湖消息灵通客"
      ],
      marketBias: {
        "米粮": "偏低·江汉鱼米丰足",
        "官盐": "平稳·淮盐川盐交汇",
        "绢布": "平稳·南北布帛齐备",
        "肉蔬": "偏低·江鲜农产便宜",
        "雇工": "平稳·水手木匠多",
        "运脚": "偏低·汉江直通长江"
      }
    },
    { id:'chengdu', name:'剑南益州', short:'益州', modern:'成都', dao:'大晟 · 剑南道', kind:'city', tier:2, lon:104.06, lat:30.67,
      specialty:'天府蜀锦、卓筒井盐、蒙顶名茶、雕版印书',
      price:'号称“扬一益二”，上等沃田 20~25 两/亩，蜀锦销行天下',
      desc:'沃野千里天府之国，丝织、井盐与印书冠绝西南。',
      scene: "锦江春色映织坊，蜀锦机杼声彻夜不息，茶馆竹椅满街、花市药市香飘十里，号称「扬一益二」。",
      hotTrades: ["顶级蜀锦","巴蜀名茶","川药井盐"],
      tryHooks: [
        "去益州官锦坊外找老织师定制一批独家纹样蜀锦，筹备运往长安与西域售卖",
        "在青羊宫药市收一批地道川芎、黄连与蒙顶新茶，顺便听听剑南官场风声"
      ],
      marketBias: {
        "米粮": "极低·天府之国米贱如泥",
        "官盐": "平稳·蜀中井盐自给",
        "绢布": "极低·蜀锦产区源头价",
        "肉蔬": "极低·物产极其丰饶",
        "雇工": "平稳·巧匠绣娘众多",
        "运脚": "偏贵·蜀道难出川脚价高"
      }
    },
    { id:'suzhou', name:'江南苏州', short:'苏州', modern:'苏州', dao:'大晟 · 江南东道', kind:'city', tier:2, lon:120.62, lat:31.30,
      specialty:'吴中双面苏绣、太湖稻米、精织绫罗丝绸',
      price:'精白米 12~14 文/斤，丝绸工坊日夜机杼不断',
      desc:'江南河漕粮大仓，水巷画桥枕河人家，财赋甲于东南。',
      scene: "小桥流水画舫轻摇，丝织机声从粉墙黛瓦间传出，山塘街绸缎庄与江南名园比邻，文人墨客云集。",
      hotTrades: ["苏绣绫罗","江南太湖米","园林雅集"],
      tryHooks: [
        "去苏州绸缎行向织户预付定银，包下一季上等吴绫与双面苏绣运往两京",
        "借诗社雅集结交江南名士与世家公子，打听当地书画古玩与旺铺转让消息"
      ],
      marketBias: {
        "米粮": "极低·苏湖熟天下足",
        "官盐": "偏低·两浙盐场近",
        "绢布": "极低·天下丝织第一源头",
        "肉蔬": "偏低·太湖鱼虾蔬果丰盛",
        "雇工": "平稳·绣娘巧匠技艺高",
        "运脚": "极低·水网密布直通运河"
      }
    },
    { id:'hangzhou', name:'江南杭州', short:'杭州', modern:'杭州', dao:'大晟 · 江南东道', kind:'city', tier:2, lon:120.15, lat:30.28,
      specialty:'钱塘丝茶、越窑秘色青瓷、竹纸漆器',
      price:'江南河南端终点，临街旺铺 300 两，茶楼画舫极盛',
      desc:'大运河最南端总埠，北接苏扬、东连明州海港。',
      scene: "西子湖畔画舫如织，钱塘江潮头商船往来，龙井茶香漫过市井，越窑青瓷与丝绸堆满码头货栈。",
      hotTrades: ["越窑青瓷","两浙名茶","钱塘海丝"],
      tryHooks: [
        "去钱塘江口瓷行收一批秘色越窑青瓷，准备转运明州广州装海舶销往海外",
        "逛西湖茶肆品明前新茶，结识两浙茶商探讨合股包山采茶的生意"
      ],
      marketBias: {
        "米粮": "偏低·浙西沃野丰产",
        "官盐": "偏低·两浙海盐充沛",
        "绢布": "偏低·杭罗丝绸源头",
        "肉蔬": "偏低·湖鲜山珍齐备",
        "雇工": "平稳·茶农瓷工齐备",
        "运脚": "极低·运河终点兼江海口"
      }
    },
    { id:'mingzhou', name:'东海明州', short:'明州', modern:'宁波', dao:'大晟 · 东海海门', kind:'city', tier:2, lon:121.55, lat:29.87,
      specialty:'远洋福船大坞、越州青瓷外销、东瀛高丽珍货',
      price:'东洋与南洋航线交汇港，海船合股一航利厚',
      desc:'东海深水良港，商舶顺季风直渡东瀛与南洋。',
      scene: "三江口海舶待发，造船厂巨木铿锵，东瀛遣唐使船与新罗商队在此泊港，青瓷丝绸整箱吊装入舱。",
      hotTrades: ["东海造船","青瓷出海","东瀛新罗货"],
      tryHooks: [
        "去明州船厂打听一条三百料海船的造价与租期，结识熟知东洋航线的老舵公",
        "在海港货栈低价截留一批刚下船的东瀛屏风、硫磺与新罗青铜器"
      ],
      marketBias: {
        "米粮": "偏低·浙东鱼米产区",
        "官盐": "极低·浙东晒盐基地",
        "绢布": "偏低·邻近杭苏丝源",
        "肉蔬": "极低·海味渔获极丰",
        "雇工": "平稳·船匠水手密集",
        "运脚": "极低·东海良港海运便利"
      }
    },
    { id:'hongzhou', name:'江南洪州', short:'洪州', modern:'南昌', dao:'大晟 · 江南西道', kind:'city', tier:2, lon:115.86, lat:28.68,
      specialty:'鄱阳稻米、洪州名窑青瓷、赣江大木造船、浮梁茶市',
      price:'水运顺赣江入长江仅 30 文/百斤百里',
      desc:'襟江带湖控鄱阳水系，南逾大庾梅关即通岭南广州。',
      scene: "滕王阁下赣江帆影如云，景德昌南窑瓷船顺流北上，江西造船木行与茶商码头终日喧哗。",
      hotTrades: ["昌南白瓷","赣江造船","江南茶叶"],
      tryHooks: [
        "去洪州江岸瓷市直接向昌南窑客批一批精品影青白瓷，省去中间牙商差价",
        "在洪州粮市与茶行打听今夏鄱阳湖水位与运往扬州、广州的船脚行情"
      ],
      marketBias: {
        "米粮": "极低·鄱阳湖粮仓",
        "官盐": "平稳·淮盐逆江而上",
        "绢布": "平稳·夏布苎麻便宜",
        "肉蔬": "偏低·江鲜禽畜丰足",
        "雇工": "偏低·船工窑工充裕",
        "运脚": "偏低·赣江长江水运直通"
      }
    },
    { id:'chenzhou', name:'黔中辰州', short:'辰州', modern:'湖南沅陵', dao:'大晟 · 黔中道', kind:'city', tier:2, lon:110.39, lat:28.45,
      specialty:'辰砂丹矿、桐油良木、沅水苗疆奇药银饰',
      price:'丹砂药材源头价廉，山溪急流行船需老艄公',
      desc:'武陵群山与沅水重镇，通西南溪洞朱砂药材商路。',
      scene: "沅水两岸吊脚楼错落，苗汉山民背篓入市，朱砂水银、上等桐油与楠木药材沿江排筏外运。",
      hotTrades: ["辰砂水银","山林楠木","桐油生漆"],
      tryHooks: [
        "去辰州山货行收一批成色极佳的辰州朱砂与上等桐油，运往扬州明州卖给船厂画坊",
        "寻本地熟识山寨的牙人引路，谈一笔收购深山老林药材与木材的长期契书"
      ],
      marketBias: {
        "米粮": "平稳·河谷稻作自给",
        "官盐": "偏贵·入湘西山路脚价高",
        "绢布": "略贵·精致丝绸少见",
        "肉蔬": "极低·山珍野味便宜",
        "雇工": "偏低·山民伐木工价低",
        "运脚": "略贵·沅水滩险需熟船工"
      }
    },
    { id:'quanzhou', name:'闽海泉州', short:'泉州', modern:'泉州', dao:'大晟 · 江南东道南端', kind:'city', tier:2, lon:118.67, lat:24.87,
      specialty:'刺桐海港番货、德化白瓷、闽茶、甘蔗糖霜',
      price:'南洋沉香玳瑁珍珠与番药泊岸抽解港',
      desc:'东南海疆巨港，万国海舶云集，瓷茶丝绸远销南溟。',
      scene: "刺桐花开满城红，后渚港海商云集，南洋香料与德化白瓷在此吞吐，番商寺观与闽商宗祠并立。",
      hotTrades: ["刺桐海舶","闽茶白瓷","南洋香料"],
      tryHooks: [
        "去刺桐港牙行打听近期下南洋的商船股分，入股一笔丝瓷出海博取数倍海利",
        "逛闽南茶市收一批武夷岩茶与德化白瓷，转售给即将返航的波斯与室利佛逝船主"
      ],
      marketBias: {
        "米粮": "略贵·八山一水需海运调粮",
        "官盐": "极低·闽海晒盐充裕",
        "绢布": "平稳·外销丝货集散",
        "肉蔬": "偏低·海产荔枝龙眼丰盛",
        "雇工": "平稳·闽南敢闯海手多",
        "运脚": "极低·天然深水良港"
      }
    },
    { id:'annan', name:'安南都护府', short:'安南', modern:'越南河内', dao:'大晟 · 岭南南疆', kind:'frontier', tier:2, lon:105.85, lat:21.03,
      specialty:'交趾翠羽、沉水奇香、热带紫檀红木、南溟补给',
      price:'极南边陲珍木奇香产地，湿热瘴疠需备良药',
      desc:'大晟最南端都护府，控红河三角洲与南溟海路前哨。',
      scene: "红河三角洲椰影婆娑，交州城内珍珠玳瑁、沉香翡翠与犀角象牙交易兴旺，都护府甲士控扼南疆海陆。",
      hotTrades: ["交趾沉香","南海珍珠","象牙翡翠"],
      tryHooks: [
        "去交州香市请老香师辨货，收一批顶级奇楠沉香与南海东珠运回两京献礼豪门",
        "拜会安南都护府幕僚，打听南洋诸国海商北上航线与关税风声"
      ],
      marketBias: {
        "米粮": "极低·红河稻米一年多熟",
        "官盐": "偏低·南海海盐易得",
        "绢布": "偏贵·中原丝帛在南疆抢手",
        "肉蔬": "极低·热带果蔬海产极廉",
        "雇工": "偏低·人工低廉",
        "运脚": "平稳·海路直连广州"
      }
    },

    // === 14 域外名邦与异域都城（贯通陆海丝绸之路）===
    { id:'tufan', name:'吐蕃 · 逻些', short:'吐蕃', modern:'青藏·拉萨', dao:'雪域吐蕃王朝', kind:'foreign', tier:1, lon:91.13, lat:29.65,
      specialty:'雪域藏红花、天珠松石、牦牛毛毡、吐蕃良马、精锻藏甲',
      price:'以中原茶砖、丝绸换取雪域良马药材利润极丰',
      desc:'雄踞青藏雪域高原，东临剑南陇右、西接西域天竺，茶马古道贸易与边防并存。' },
    { id:'huihe', name:'回纥 · 斡耳朵八里', short:'回纥', modern:'蒙古高原', dao:'漠北回纥汗国', kind:'foreign', tier:2, lon:102.65, lat:47.43,
      specialty:'漠北铁骑骏马、貂皮狐裘、塞外牛羊',
      price:'绢马互市大宗：一匹良马可换数十匹中原丝绢',
      desc:'漠北草原强国，与大晟常行绢马互市，控制草原北丝绸之路。' },
    { id:'sogdia', name:'昭武九姓 · 康国', short:'撒马尔罕', modern:'乌兹别克斯坦', dao:'中亚粟特九姓', kind:'foreign', tier:1, lon:66.96, lat:39.65,
      specialty:'粟特胡旋乐舞、金银器皿、青金石宝石、汗血良驹、西域果干',
      price:'丝绸之路中转心脏，长安西市半数胡商祖籍皆出于此',
      desc:'阿姆河与锡尔河之间绿洲商邦联盟，精于万里商贸与多语通译。' },
    { id:'abbasid', name:'大食 · 报达', short:'巴格达', modern:'伊拉克·阿拉伯帝国', dao:'两河大食帝国', kind:'foreign', tier:1, lon:44.37, lat:33.31,
      specialty:'大食精雕琉璃、大马士革弯刀、阿拉伯良马、乳香没药、天文历算典籍',
      price:'波斯湾与两河流域财富总汇，中原丝绸青瓷在此身价十倍',
      desc:'横跨西亚北非的庞大帝国都城，陆上丝路与印度洋海贸终极枢纽之一。' },
    { id:'persia', name:'大食波斯 · 尸罗夫', short:'波斯湾港', modern:'伊朗南部', dao:'波斯湾海贸总埠', kind:'foreign', tier:2, lon:52.34, lat:27.66,
      specialty:'波斯织金地毯、玫瑰香露、珍珠宝石、伊斯兰蓝彩陶器',
      price:'中国海舶西航最远常驻大港，番商云集',
      desc:'波斯湾北岸大港，接驳南海印度洋远洋帆船与西亚陆路商队。' },
    { id:'india_n', name:'中天竺 · 曲女城', short:'中天竺', modern:'北印度', dao:'恒河流域名邦', kind:'foreign', tier:1, lon:79.92, lat:27.05,
      specialty:'天竺细白棉布、砂糖、红蓝宝石、佛经象牙、奇珍香料',
      price:'棉织品与胡椒香料极丰，极重中原丝绸与瓷器',
      desc:'恒河沃野繁华佛国都城，人口稠密、学术与手工棉纺名闻天下。' },
    { id:'ceylon', name:'狮子国 · 锡兰', short:'狮子国', modern:'斯里兰卡', dao:'印度洋宝石海岛', kind:'foreign', tier:2, lon:80.70, lat:7.87,
      specialty:'星光蓝宝石、猫眼石、肉桂香料、南海珍珠',
      price:'东西洋海舶必停补给换货中转站',
      desc:'印度洋航线正中明珠，波斯湾与广州海商在此交汇易货。' },
    { id:'fulin', name:'拂菻 · 君士坦丁堡', short:'拂菻', modern:'东罗马·土耳其伊斯坦布尔', dao:'东罗马拜占庭帝国', kind:'foreign', tier:1, lon:28.98, lat:41.01,
      specialty:'拜占庭紫袍丝锦、金银币、彩色玻璃马赛克、地中海橄榄油葡萄酒',
      price:'欧亚咽喉黄金大城，大晟丝绸抵此堪比黄金等价',
      desc:'扼黑海与地中海海峡的千年帝都，连接黑海草原、大食与法兰克西欧。' },
    { id:'frank', name:'法兰克 · 巴黎', short:'法兰克', modern:'法国·西欧', dao:'西欧法兰克王国', kind:'foreign', tier:1, lon:2.35, lat:48.86,
      specialty:'西欧毛呢织物、琥珀、葡萄酒、精铁剑甲、骑士庄园特产',
      price:'极西欧陆大国，东方丝瓷香料视为王室无上珍宝',
      desc:'西欧查理曼系强盛王国，经地中海与拂菻间接联通东方丝路。' },
    { id:'nanzhao', name:'南诏 · 太和城', short:'南诏', modern:'中国云南大理', dao:'西南南诏国', kind:'foreign', tier:2, lon:100.22, lat:25.60,
      specialty:'滇南良马、洱海珍珠、大理石器、普洱茶饼、象牙犀角',
      price:'西南丝绸之路咽喉，通吐蕃、剑南与缅甸天竺',
      desc:'苍山洱海间强盛西南古国，控西南茶马与南亚陆路通道。' },
    { id:'chenla', name:'真腊 · 吴哥', short:'真腊', modern:'柬埔寨', dao:'中南半岛名邦', kind:'foreign', tier:2, lon:103.86, lat:13.41,
      specialty:'极品沉香、翡翠翠羽、象牙犀角、热带奇木稻米',
      price:'南海商舶常泊采买香料珍木之邦',
      desc:'湄公河下游富庶古国，与广州、泉州海商往来密切。' },
    { id:'srivijaya', name:'室利佛逝 · 巨港', short:'室利佛逝', modern:'印尼·苏门答腊', dao:'南洋马六甲海国', kind:'foreign', tier:1, lon:104.76, lat:-2.99,
      specialty:'苏门答腊龙脑冰片、丁香肉豆蔻、胡椒、金沙玳瑁',
      price:'扼守南海通往印度洋咽喉海峡，万国海舶候季风必停巨埠',
      desc:'雄控马六甲与巽他海峡的海上强国，中国海商西航大食天竺必经中转大港。' },
    { id:'silla', name:'新罗 · 金城', short:'新罗', modern:'韩国·庆州', dao:'朝鲜半岛新罗国', kind:'foreign', tier:1, lon:129.22, lat:35.85,
      specialty:'高丽人参、新罗精纸徽墨、海豹皮、银器漆器',
      price:'登州/明州海船数日可达，长安常驻大量新罗留学生与商客',
      desc:'仰慕盛唐礼乐的东邻友邦，海贸、书画与使节往来极其频繁。' },
    { id:'japan', name:'倭国 · 平城京', short:'倭国', modern:'日本·奈良', dao:'东瀛遣唐使邦', kind:'foreign', tier:1, lon:135.80, lat:34.69,
      specialty:'东瀛精炼铜料、描金莳绘漆器、折扇、砂金珍珠',
      price:'遣唐使舶冒海风赴明州/扬州，以砂金铜料高价求购唐典丝瓷',
      desc:'隔大东海相望的东瀛岛国，频遣使团与商舶西渡学习礼制并通海贸。' }
  ];

  // 大国与大洋底字（参考图经典布局，缩小时醒目大气，附现代对照）
  var REALM_LABELS = [
    { lon:108.2, lat:29.5, text:'大  晟', mod:'中国盛唐', size:26 },
    { lon:86.5, lat:32.2, text:'吐 蕃', mod:'青藏高原', size:17 },
    { lon:99.0, lat:48.5, text:'回 纥', mod:'蒙古高原', size:16 },
    { lon:66.0, lat:42.8, text:'昭武九姓', mod:'中亚粟特', size:15 },
    { lon:45.5, lat:28.5, text:'大  食', mod:'阿拉伯帝国', size:20 },
    { lon:78.5, lat:23.0, text:'中天竺', mod:'北印度', size:15 },
    { lon:77.8, lat:14.2, text:'南天竺', mod:'南印度', size:13 },
    { lon:30.0, lat:39.2, text:'拂 菻', mod:'东罗马帝国', size:17 },
    { lon:34.0, lat:53.5, text:'斯拉夫', mod:'东欧诸部', size:16 },
    { lon:4.0, lat:47.2, text:'法兰克', mod:'西欧·法国', size:16 },
    { lon:101.2, lat:24.8, text:'南诏', mod:'云南', size:12 },
    { lon:104.8, lat:14.8, text:'真腊', mod:'柬埔寨', size:12 },
    { lon:101.6, lat:-1.5, text:'室利佛逝', mod:'印尼苏门答腊', size:13 }
  ];
  var OCEAN_LABELS = [
    { lon:72.0, lat:2.5, text:'印 度 洋' },
    { lon:115.0, lat:14.0, text:'南  海' },
    { lon:127.0, lat:28.0, text:'大 东 海' },
    { lon:18.5, lat:35.0, text:'地 中 海' },
    { lon:38.2, lat:21.0, text:'红海' },
    { lon:34.0, lat:43.4, text:'黑海' },
    { lon:50.5, lat:41.5, text:'里海' }
  ];

  var NODE_MAP = {};
  NODES.forEach(function (n) {
    var xy = project(n.lon, n.lat);
    n.x = Math.round(xy[0] * 10) / 10;
    n.y = Math.round(xy[1] * 10) / 10;
    NODE_MAP[n.id] = n;
  });

  // 全欧亚水陆丝路 + 大运河 + 市舶海贸网络（单位：百里）
  var EDGES = [
    // 隋唐大运河
    ['changan','luoyang',8,'canal','广通渠·崤函漕道'],
    ['luoyang','bianzhou',4,'canal','通济渠西段'],
    ['bianzhou','yangzhou',9,'canal','通济渠·山阳渎'],
    ['yangzhou','suzhou',4,'canal','江南河北段'],
    ['suzhou','hangzhou',4,'canal','江南河南段'],
    ['luoyang','weizhou',5,'canal','永济渠南段'],
    ['weizhou','youzhou',9,'canal','永济渠北段'],
    // 长江与内河水路
    ['chengdu','xiangyang',14,'river','川江三峡水路'],
    ['xiangyang','yangzhou',10,'river','汉水·扬子江水道'],
    ['xiangyang','hongzhou',7,'river','江汉·鄱阳水道'],
    ['hongzhou','yangzhou',7,'river','大江下水航道'],
    ['xiangyang','chenzhou',7,'river','荆江·沅水航道'],
    // 陆上丝绸之路（贯通欧亚）
    ['changan','liangzhou',13,'silk','陇右丝路东段'],
    ['liangzhou','dunhuang',11,'silk','河西走廊丝路'],
    ['dunhuang','anxi',18,'silk','天山南路丝道'],
    ['dunhuang','beiting',13,'silk','天山北路丝道'],
    ['anxi','beiting',9,'silk','天山驰道'],
    ['anxi','sogdia',26,'silk','葱岭·帕米尔丝道'],
    ['beiting','sogdia',25,'silk','碎叶·河中丝道'],
    ['sogdia','abbasid',38,'silk','呼罗珊·大食大道'],
    ['sogdia','persia',32,'silk','波斯高原商道'],
    ['sogdia','india_n',28,'silk','兴都库什南亚丝道'],
    ['abbasid','persia',14,'silk','两河波斯湾商道'],
    ['abbasid','fulin',30,'silk','小亚细亚·拂菻大道'],
    ['fulin','frank',36,'silk','地中海欧陆驿道'],
    // 海上丝绸之路（东洋＋南洋＋印度洋）
    ['dengzhou','silla',14,'sea','黄海·新罗航线'],
    ['silla','japan',9,'sea','对马海峡航线'],
    ['mingzhou','japan',16,'sea','东海遣唐使航线'],
    ['dengzhou','mingzhou',14,'sea','东海近洋航线'],
    ['mingzhou','quanzhou',11,'sea','闽浙沿海航线'],
    ['quanzhou','guangzhou',10,'sea','南海东段航线'],
    ['guangzhou','annan',14,'sea','交趾南溟航线'],
    ['guangzhou','chenla',28,'sea','南海中南半岛航线'],
    ['guangzhou','srivijaya',42,'sea','南海直航室利佛逝'],
    ['chenla','srivijaya',22,'sea','暹罗湾·马六甲海路'],
    ['srivijaya','ceylon',46,'sea','孟加拉湾·印度洋航线'],
    ['ceylon','india_n',24,'sea','天竺沿海海路'],
    ['ceylon','persia',54,'sea','阿拉伯海·波斯湾海路'],
    // 大晟境内与周边官道
    ['changan','taiyuan',10,'road','汾渭驿道'],
    ['changan','shuofang',10,'road','关内北驿道'],
    ['changan','hanzhong',7,'road','秦岭褒斜栈道'],
    ['hanzhong','chengdu',8,'road','金牛蜀道'],
    ['hanzhong','xiangyang',8,'road','汉江驿道'],
    ['changan','xiangyang',9,'road','商山武关驿道'],
    ['luoyang','taiyuan',7,'road','太行天井关道'],
    ['luoyang','xiangyang',7,'road','南阳宛襄官道'],
    ['taiyuan','anbei',9,'road','雁门阴山边道'],
    ['taiyuan','weizhou',6,'road','井陉太行驿道'],
    ['taiyuan','youzhou',9,'road','代北飞狐驿道'],
    ['shuofang','anbei',8,'road','河套漠北道'],
    ['shuofang','liangzhou',9,'road','贺兰山驿道'],
    ['anbei','huihe',14,'road','漠北参天可汗道'],
    ['bianzhou','dengzhou',11,'road','齐鲁官道'],
    ['hangzhou','mingzhou',4,'road','浙东驿道'],
    ['hangzhou','hongzhou',8,'road','浙赣驿道'],
    ['hongzhou','quanzhou',9,'road','武夷杉关道'],
    ['hongzhou','guangzhou',11,'road','大庾岭梅关古道'],
    ['chenzhou','guangzhou',12,'road','湘桂骑田岭道'],
    ['chenzhou','annan',14,'road','西南镇南驿道'],
    ['chengdu','chenzhou',11,'road','巴黔山驿道'],
    ['chengdu','nanzhao',11,'road','灵关·南方丝路'],
    ['chengdu','tufan',22,'road','唐蕃川藏古道'],
    ['changan','tufan',30,'road','唐蕃会盟官道'],
    ['tufan','india_n',18,'road','喜马拉雅泥婆罗古道'],
    ['nanzhao','chenla',20,'road','澜沧湄公古商道'],
    ['nanzhao','annan',12,'road','滇越红河古道']
  ];

  // 第三级高清细节（≥ 2.8× 自动浮现的山川水脉与地理名胜，自动 2D 避让）
  var GEO_LABELS = [
    { lon:110.8, lat:35.5, text:'黄  河', kind:'rv' },
    { lon:114.6, lat:30.2, text:'长  江', kind:'rv' },
    { lon:112.4, lat:23.3, text:'珠  江', kind:'rv' },
    { lon:117.4, lat:32.9, text:'淮  水', kind:'rv' },
    { lon:108.6, lat:33.1, text:'秦  岭', kind:'mt' },
    { lon:113.8, lat:37.3, text:'太行山', kind:'mt' },
    { lon:114.0, lat:25.1, text:'大庾岭·南岭', kind:'mt' },
    { lon:117.6, lat:27.2, text:'武夷山', kind:'mt' },
    { lon:99.5, lat:38.8, text:'河西走廊', kind:'mt' },
    { lon:98.0, lat:37.4, text:'祁连山', kind:'mt' },
    { lon:83.5, lat:42.8, text:'天  山', kind:'mt' },
    { lon:83.0, lat:36.2, text:'昆仑山', kind:'mt' },
    { lon:85.2, lat:28.3, text:'喜马拉雅', kind:'mt' },
    { lon:73.5, lat:38.2, text:'帕米尔葱岭', kind:'mt' },
    { lon:83.5, lat:39.4, text:'塔里木盆地', kind:'mt' },
    { lon:105.7, lat:30.3, text:'四川盆地', kind:'mt' },
    { lon:107.6, lat:34.8, text:'关中平原', kind:'mt' },
    { lon:119.5, lat:31.1, text:'太湖水乡', kind:'rv' },
    { lon:116.5, lat:29.4, text:'鄱阳湖', kind:'rv' },
    { lon:112.6, lat:29.2, text:'洞庭湖', kind:'rv' },
    { lon:82.5, lat:25.2, text:'恒  河', kind:'rv' },
    { lon:44.5, lat:31.5, text:'两河流域', kind:'rv' },
    { lon:101.2, lat:2.2, text:'马六甲海峡', kind:'rv' },
    { lon:51.8, lat:26.2, text:'波斯湾', kind:'rv' }
  ];

  var MAP_W = 1200, MAP_H = 820;

  // ===== 皇城后宫无限翻页视觉宫卷体系（v3：每页同款盛唐建筑地图，支持无限加页＋12种建筑＋自定义备注＋暗道＋多妃宣召＋翻牌） =====
  function getAtlasLS() {
    try { if (hostWindow && hostWindow.localStorage) return hostWindow.localStorage; } catch (e) {}
    try { if (win.parent && win.parent !== win && win.parent.localStorage) return win.parent.localStorage; } catch (e) {}
    try { return win.localStorage; } catch (e) { return null; }
  }
  function getAtlasChatKey() {
    try { if (hostApi && typeof hostApi.resolveChatKey === 'function') return hostApi.resolveChatKey() || 'default'; } catch (e) {}
    try { if (win.__shnResolveChatKey) return win.__shnResolveChatKey() || 'default'; } catch (e) {}
    return 'default';
  }
  function getPalaceStorageKey() {
    return 'shn_ancient_palace_v1::' + getAtlasChatKey();
  }
  function isMountedInDark() {
    var m = doc.getElementById('shn-ancient-atlas-mount');
    if (m && m.getAttribute('data-tone')) return m.getAttribute('data-tone') === 'dark';
    var sr = doc.getElementById('shenhao-status-root');
    return !!(sr && sr.getAttribute('data-wv-tone') === 'dark');
  }
  var TUNNEL_TYPES = ['地下暗道', '水下暗渠', '夹壁密廊', '曲径回廊'];
  var TUNNEL_SECRECY = [
    '唯天子独知（严禁宫女太监与外人察觉）',
    '天子与本宫主位共知（禁外人近身）',
    '皇室暗卫轮值守护（凭金龙密符通行）'
  ];

  // 12 种统一盛唐建筑制式（所有页面每一座宫殿通用！）
  var PALACE_STYLES = {
    grand_hall:     { id:'grand_hall',     icon:'', name:'重檐主殿', silver:5000, doubleEave:true,  roofLight:'#b9770e', roofDark:'#d4a017', bodyLight:'#fdf3dc', bodyDark:'#2c1e12', borderLight:'#9c241d', borderDark:'#eab308' },
    palace:         { id:'palace',         icon:'', name:'东西正宫', silver:3500, doubleEave:false, roofLight:'#9c241d', roofDark:'#c0392b', bodyLight:'#fbf0db', bodyDark:'#2a1b16', borderLight:'#8c2d23', borderDark:'#e07a5f' },
    hot_spring:     { id:'hot_spring',     icon:'',  name:'温泉汤池', silver:3600, doubleEave:false, roofLight:'#0f766e', roofDark:'#2a9d8f', bodyLight:'#ebf7f4', bodyDark:'#142624', borderLight:'#0f766e', borderDark:'#2dd4bf' },
    waterside:      { id:'waterside',      icon:'', name:'水榭画舫', silver:2800, doubleEave:false, roofLight:'#155e75', roofDark:'#2c8ca6', bodyLight:'#edf5f8', bodyDark:'#14222b', borderLight:'#155e75', borderDark:'#60a5fa' },
    music_hall:     { id:'music_hall',     icon:'', name:'歌舞教坊', silver:3200, doubleEave:false, roofLight:'#9d174d', roofDark:'#c9366f', bodyLight:'#faf0f4', bodyDark:'#2b1720', borderLight:'#9d174d', borderDark:'#f472b6' },
    herb_spa:       { id:'herb_spa',       icon:'', name:'药浴芳斋', silver:2400, doubleEave:false, roofLight:'#3f6212', roofDark:'#65a30d', bodyLight:'#f1f7eb', bodyDark:'#1a2614', borderLight:'#4d7c0f', borderDark:'#a3e635' },
    secret_chamber: { id:'secret_chamber', icon:'', name:'藏娇秘阁', silver:4200, doubleEave:false, roofLight:'#4c1d95', roofDark:'#7c3aed', bodyLight:'#f4effa', bodyDark:'#211730', borderLight:'#5b21b6', borderDark:'#a78bfa' },
    garden:         { id:'garden',         icon:'', name:'幽篁别院', silver:1800, doubleEave:false, roofLight:'#6b4c9a', roofDark:'#8b74bd', bodyLight:'#f6f0fa', bodyDark:'#221c2c', borderLight:'#6b4c9a', borderDark:'#b39ddb' },
    library:        { id:'library',        icon:'', name:'藏书文渊', silver:2600, doubleEave:false, roofLight:'#78350f', roofDark:'#b45309', bodyLight:'#faf3e6', bodyDark:'#291d12', borderLight:'#92400e', borderDark:'#f59e0b' },
    treasury:       { id:'treasury',       icon:'', name:'珍宝金库', silver:4500, doubleEave:true,  roofLight:'#a16207', roofDark:'#ca8a04', bodyLight:'#fdf6dc', bodyDark:'#2b2210', borderLight:'#a16207', borderDark:'#facc15' },
    observatory:    { id:'observatory',    icon:'', name:'观星楼台', silver:3800, doubleEave:false, roofLight:'#1e3a8a', roofDark:'#3b82f6', bodyLight:'#eef2fb', bodyDark:'#151d30', borderLight:'#1d4ed8', borderDark:'#93c5fd' },
    secluded:       { id:'secluded',       icon:'', name:'冷宫静室', silver:600,  doubleEave:false, roofLight:'#64748b', roofDark:'#64748b', bodyLight:'#eceae4', bodyDark:'#1f2226', borderLight:'#64748b', borderDark:'#94a3b8' }
  };

  var LUXURY_TIERS = {
    small:  { id:'small',  name:'雅致小筑', mult:0.6 },
    medium: { id:'medium', name:'精工别院', mult:1.0 },
    grand:  { id:'grand',  name:'皇家巨制', mult:2.0 },
    wonder: { id:'wonder', name:'倾国奇观', mult:4.0 }
  };

  var ACCESS_LEVELS = {
    public:  { id:'public',  name:'全宫通行',     badge:'全宫通行' },
    token:   { id:'token',   name:'凭腰牌出入',   badge:'凭腰牌' },
    emperor: { id:'emperor', name:'唯天子独入秘境', badge:'唯天子独入' }
  };

  var FUNC_TAGS = [
    '温泉汤池', '暗道直通', '丝竹歌舞', '珍宝库藏', '药浴养颜',
    '诗书雅集', '暗卫护卫', '禁足清修', '品茗御膳', '赏花游宴'
  ];

  // 《唐六典》盛唐皇室尊长（太后/太妃）、宗室（公主/郡主）与内命妇九品制（皇后＋正一品至正九品）
  var PALACE_RANKS = [
    { name: '太皇太后', tier: '太后', rankCode: '尊位', color: '#991b1b', order: -4, group: 'dowager_main' },
    { name: '皇太后',   tier: '太后', rankCode: '尊位', color: '#991b1b', order: -3, group: 'dowager_main' },
    { name: '太后',     tier: '太后', rankCode: '尊位', color: '#991b1b', order: -2, group: 'dowager_main' },
    { name: '皇贵太妃', tier: '太妃', rankCode: '先朝', color: '#7e22ce', order: -1.6, group: 'dowager_side' },
    { name: '贵太妃',   tier: '太妃', rankCode: '先朝', color: '#7e22ce', order: -1.5, group: 'dowager_side' },
    { name: '淑太妃',   tier: '太妃', rankCode: '先朝', color: '#7e22ce', order: -1.4, group: 'dowager_side' },
    { name: '德太妃',   tier: '太妃', rankCode: '先朝', color: '#7e22ce', order: -1.3, group: 'dowager_side' },
    { name: '贤太妃',   tier: '太妃', rankCode: '先朝', color: '#7e22ce', order: -1.2, group: 'dowager_side' },
    { name: '太妃',     tier: '太妃', rankCode: '先朝', color: '#7e22ce', order: -1.1, group: 'dowager_side' },
    { name: '太嫔',     tier: '太妃', rankCode: '先朝', color: '#7e22ce', order: -1.0, group: 'dowager_side' },
    { name: '大长公主', tier: '公主', rankCode: '宗室', color: '#0f766e', order: 0.2, group: 'princess' },
    { name: '长公主',   tier: '公主', rankCode: '宗室', color: '#0f766e', order: 0.3, group: 'princess' },
    { name: '公主',     tier: '公主', rankCode: '宗室', color: '#0f766e', order: 0.4, group: 'princess' },
    { name: '郡主',     tier: '公主', rankCode: '宗室', color: '#0d9488', order: 0.5, group: 'princess' },
    { name: '县主',     tier: '公主', rankCode: '宗室', color: '#0d9488', order: 0.6, group: 'princess' },
    { name: '皇后',     tier: '皇后', rankCode: '中宫',   color: '#b91c1c', order: 1 },
    { name: '皇贵妃',   tier: '一品', rankCode: '正一品', color: '#9d174d', order: 2 },
    { name: '贵妃',     tier: '一品', rankCode: '正一品', color: '#9d174d', order: 3 },
    { name: '淑妃',     tier: '一品', rankCode: '正一品', color: '#9d174d', order: 4 },
    { name: '德妃',     tier: '一品', rankCode: '正一品', color: '#9d174d', order: 5 },
    { name: '贤妃',     tier: '一品', rankCode: '正一品', color: '#9d174d', order: 6 },
    { name: '惠妃',     tier: '一品', rankCode: '正一品', color: '#9d174d', order: 7 },
    { name: '丽妃',     tier: '一品', rankCode: '正一品', color: '#9d174d', order: 8 },
    { name: '华妃',     tier: '一品', rankCode: '正一品', color: '#9d174d', order: 9 },
    { name: '昭仪',     tier: '二品', rankCode: '正二品', color: '#7e22ce', order: 10 },
    { name: '昭容',     tier: '二品', rankCode: '正二品', color: '#7e22ce', order: 11 },
    { name: '昭媛',     tier: '二品', rankCode: '正二品', color: '#7e22ce', order: 12 },
    { name: '修仪',     tier: '二品', rankCode: '正二品', color: '#7e22ce', order: 13 },
    { name: '修容',     tier: '二品', rankCode: '正二品', color: '#7e22ce', order: 14 },
    { name: '修媛',     tier: '二品', rankCode: '正二品', color: '#7e22ce', order: 15 },
    { name: '充仪',     tier: '二品', rankCode: '正二品', color: '#7e22ce', order: 16 },
    { name: '充容',     tier: '二品', rankCode: '正二品', color: '#7e22ce', order: 17 },
    { name: '充媛',     tier: '二品', rankCode: '正二品', color: '#7e22ce', order: 18 },
    { name: '婕妤',     tier: '三品', rankCode: '正三品', color: '#be123c', order: 19 },
    { name: '美人',     tier: '四品', rankCode: '正四品', color: '#c2410c', order: 20 },
    { name: '才人',     tier: '五品', rankCode: '正五品', color: '#b45309', order: 21 },
    { name: '宝林',     tier: '六品', rankCode: '正六品', color: '#0f766e', order: 22 },
    { name: '御女',     tier: '七品', rankCode: '正七品', color: '#0369a1', order: 23 },
    { name: '采女',     tier: '八品', rankCode: '正八品', color: '#1d4ed8', order: 24 },
    { name: '选侍',     tier: '九品', rankCode: '正九品', color: '#64748b', order: 25 },
    { name: '更衣',     tier: '九品', rankCode: '正九品', color: '#64748b', order: 26 },
    { name: '尚宫',     tier: '宫官', rankCode: '正五品宫官', color: '#0e7490', order: 27, group: 'palace_official' },
    { name: '尚仪',     tier: '宫官', rankCode: '正五品宫官', color: '#0e7490', order: 28, group: 'palace_official' },
    { name: '尚服',     tier: '宫官', rankCode: '正五品宫官', color: '#0e7490', order: 29, group: 'palace_official' },
    { name: '尚食',     tier: '宫官', rankCode: '正五品宫官', color: '#0e7490', order: 30, group: 'palace_official' },
    { name: '尚寝',     tier: '宫官', rankCode: '正五品宫官', color: '#0e7490', order: 31, group: 'palace_official' },
    { name: '尚功',     tier: '宫官', rankCode: '正五品宫官', color: '#0e7490', order: 32, group: 'palace_official' },
    { name: '司记',     tier: '宫官', rankCode: '正六品宫官', color: '#0e7490', order: 33, group: 'palace_official' },
    { name: '司言',     tier: '宫官', rankCode: '正六品宫官', color: '#0e7490', order: 34, group: 'palace_official' },
    { name: '司籍',     tier: '宫官', rankCode: '正六品宫官', color: '#0e7490', order: 35, group: 'palace_official' },
    { name: '司衣',     tier: '宫官', rankCode: '正六品宫官', color: '#0e7490', order: 36, group: 'palace_official' },
    { name: '司膳',     tier: '宫官', rankCode: '正六品宫官', color: '#0e7490', order: 37, group: 'palace_official' },
    { name: '司设',     tier: '宫官', rankCode: '正六品宫官', color: '#0e7490', order: 38, group: 'palace_official' },
    { name: '司制',     tier: '宫官', rankCode: '正六品宫官', color: '#0e7490', order: 39, group: 'palace_official' },
    { name: '典膳',     tier: '宫官', rankCode: '正七品宫官', color: '#0284c7', order: 40, group: 'palace_official' },
    { name: '典记',     tier: '宫官', rankCode: '正七品宫官', color: '#0284c7', order: 41, group: 'palace_official' },
    { name: '掌膳',     tier: '宫官', rankCode: '正八品宫官', color: '#0369a1', order: 42, group: 'palace_official' },
    { name: '掌记',     tier: '宫官', rankCode: '正八品宫官', color: '#0369a1', order: 43, group: 'palace_official' },
    { name: '尚宫女史', tier: '宫人', rankCode: '流外无品', color: '#78716c', order: 44, group: 'palace_servant' },
    { name: '掌事姑姑', tier: '宫人', rankCode: '无品宫人', color: '#78716c', order: 45, group: 'palace_servant' },
    { name: '贴身宫女', tier: '宫人', rankCode: '无品宫人', color: '#78716c', order: 46, group: 'palace_servant' }
  ];
  function getRankMeta(rankName) {
    return PALACE_RANKS.find(function (r) { return r.name === rankName; }) || { name: rankName || '未册封', tier: '未册封', rankCode: '未入品', color: '#8b7355', order: 99, group: 'normal' };
  }
  function getRankGroup(rankName) {
    var rk = String(rankName || '').trim();
    if (!rk) return 'normal';
    var meta = PALACE_RANKS.find(function (r) { return r.name === rk; });
    if (meta && meta.group && meta.group !== 'palace_official' && meta.group !== 'palace_servant') return meta.group;
    if (/太后/.test(rk)) return 'dowager_main';
    if (/太妃|太嫔/.test(rk)) return 'dowager_side';
    if (/公主|郡主|县主/.test(rk)) return 'princess';
    return 'normal';
  }
  function renderRankSelectOptions(selectedRank, defaultRank) {
    var sel = String(selectedRank || defaultRank || '');
    var g1 = PALACE_RANKS.filter(function (r) { return r.group === 'dowager_main' || r.group === 'dowager_side'; });
    var g2 = PALACE_RANKS.filter(function (r) { return r.group === 'princess'; });
    var g3 = PALACE_RANKS.filter(function (r) { return !r.group || r.group === 'normal'; });
    var g4 = PALACE_RANKS.filter(function (r) { return r.group === 'palace_official'; });
    var g5 = PALACE_RANKS.filter(function (r) { return r.group === 'palace_servant'; });
    var mk = function (arr) {
      return arr.map(function (r) {
        return '<option value="' + r.name + '"' + (r.name === sel ? ' selected' : '') + '>' + r.rankCode + ' · ' + r.name + '</option>';
      }).join('');
    };
    return '<optgroup label="皇室尊长（太后 / 太妃）">' + mk(g1) + '</optgroup>'
      + '<optgroup label="皇室宗室（公主 / 郡主）">' + mk(g2) + '</optgroup>'
      + '<optgroup label="中宫与内命妇（皇后 / 九品）">' + mk(g3) + '</optgroup>'
      + '<optgroup label="内廷六尚宫官（非妃嫔）">' + mk(g4) + '</optgroup>'
      + '<optgroup label="内廷无品宫人（女史 / 宫女）">' + mk(g5) + '</optgroup>';
  }

  var PALACE_RANDOM_NAMES = [
    ['含凉殿', '清风徐来'], ['甘露殿', '仁泽苍生'], ['翠微宫', '青岚映玉'],
    ['瑶光殿', '星辉明月'], ['承香殿', '幽兰凝露'], ['未央阁', '长乐未央'],
    ['昭阳宫', '日升月恒'], ['凝晖殿', '瑞霭祥云'], ['玉芙蓉苑', '出水清涟'],
    ['绛雪轩', '红梅映雪'], ['听雨楼', '潇湘夜雨'], ['栖凤宫', '百鸟朝凤'],
    ['锦瑟阁', '清商雅乐'], ['凌波榭', '惊鸿照影'], ['莲华汤池', '春寒赐浴']
  ];

  var MOCK_ARCHIVE_WOMEN = [
    '长孙婉儿', '苏明月', '沈清欢', '谢知微', '安娜雅（西域胡姬）',
    '柳如烟', '青黛', '鱼幼微', '公孙盈', '萧婉清',
    '裴若兰', '拓跋月', '崔明珠', '陆凝霜', '花蕊夫人'
  ];

  // 4 种通用盛唐建筑卷轴模板：新增页左右两翼共 16 宫 ＋ 正中 288px 宽敞留白御庭（百搭通用！）
  function buildOpenCenter16Plots(prefix, zoneNames) {
    // 左翼 x=92,282 (w=174) | 中央留白御庭 x=456..744 (288px宽敞空开！) | 右翼 x=744,934 (w=174)
    var xs = [92, 282, 744, 934];
    var ys = [92, 250, 408, 566];
    var out = [];
    var idx = 0;
    for (var r = 0; r < 4; r++) {
      for (var c = 0; c < 4; c++) {
        idx++;
        out.push({ id: prefix + '-' + idx, zone: zoneNames[idx - 1] || ('第' + idx + '院基'), x: xs[c], y: ys[r], w: 174, h: 130 });
      }
    }
    return out;
  }

  var PALACE_TEMPLATES = {
    courtyard: {
      id: 'courtyard', name: '通用御庭（16宫·宽敞中庭）', icon: '', northGate: '北 · 仪门', southGate: '南 · 正门',
      plots: buildOpenCenter16Plots('g', [
        '西院北首','西廊上院','东廊上院','东院北首',
        '西翼花庭','西中主院','东中主院','东翼松庭',
        '西廊雅舍','西侧临庭','东侧临庭','东廊雅舍',
        '西南清苑','南西仪院','南东仪院','东南清苑'
      ])
    },
    spring: {
      id: 'spring', name: '汤泉清溪（16宫·中庭溪泉）', icon: '', northGate: '北 · 温脉水门', southGate: '南 · 华清正门',
      plots: buildOpenCenter16Plots('s', [
        '西泉北首','玉液临溪','莲波东岸','东泉北首',
        '西苑花溪','暖玉主泉','药香东泉','东苑竹溪',
        '西侧画廊','曲水西亭','曲水东亭','东侧松轩',
        '西南梅苑','南西仪院','南东仪院','东南清舍'
      ])
    },
    lake: {
      id: 'lake', name: '碧波莲湖（16宫·中庭澄湖）', icon: '', northGate: '北 · 蓬莱渡口', southGate: '南 · 碧波水门',
      plots: buildOpenCenter16Plots('l', [
        '西堤柳岸','北洲画舫','东洲水阁','东堤荷塘',
        '西湖临波','瑶台西榭','澄心东榭','东湖明镜',
        '烟波西轩','石桥西畔','石桥东畔','清风东轩',
        '南湖泊舟','西南渔歌','东南竹筏','南岸观澜'
      ])
    },
    bamboo: {
      id: 'bamboo', name: '幽竹别境（16宫·中庭竹石）', icon: '', northGate: '北 · 幽篁小门', southGate: '南 · 紫竹重门',
      plots: buildOpenCenter16Plots('k', [
        '西北秘阁','玄微上院','暗香内轩','东北寒梅',
        '西竹幽居','金屋西阁','藏珍东阁','东林深院',
        '西廊静室','月影西庭','星辉东庭','东廊暗轩',
        '西南清修','南西秘阶','南东秘阶','东南清院'
      ])
    },
    imperial: {
      id: 'imperial', name: '大明中轴皇城（19宫）', icon: '', northGate: '北 · 玄武门', southGate: '南 · 丹凤门（通长安朱雀大街）',
      plots: [
        { id:'c-garden', zone:'太液池心岛', x:490, y:88,  w:220, h:112 },
        { id:'c-main',   zone:'中轴皇后正宫', x:480, y:236, w:240, h:134 },
        { id:'c-south',  zone:'前朝内寝便殿', x:480, y:592, w:240, h:112 },
        { id:'w-1', zone:'西苑北隅·临池', x:100, y:96,  w:174, h:112 },
        { id:'w-2', zone:'西内北上院',   x:290, y:96,  w:172, h:112 },
        { id:'w-3', zone:'西六宫主院',   x:100, y:244, w:174, h:124 },
        { id:'w-4', zone:'西内近中宫',   x:290, y:244, w:172, h:124 },
        { id:'w-5', zone:'西内南清院',   x:100, y:404, w:174, h:120 },
        { id:'w-6', zone:'西侧御道旁',   x:290, y:404, w:172, h:120 },
        { id:'e-1', zone:'东内北上院',   x:738, y:96,  w:172, h:112 },
        { id:'e-2', zone:'东苑偏隅静地', x:926, y:96,  w:174, h:112 },
        { id:'e-3', zone:'东内近中宫',   x:738, y:244, w:172, h:124 },
        { id:'e-4', zone:'东六宫主院',   x:926, y:244, w:174, h:124 },
        { id:'e-5', zone:'东侧御道旁',   x:738, y:404, w:172, h:120 },
        { id:'e-6', zone:'东内南清院',   x:926, y:404, w:174, h:120 },
        { id:'x-1', zone:'西南外苑新基', x:100, y:568, w:174, h:120 },
        { id:'x-2', zone:'南西仪门新基', x:290, y:568, w:172, h:120 },
        { id:'x-3', zone:'南东仪门新基', x:738, y:568, w:172, h:120 },
        { id:'x-4', zone:'东南外苑新基', x:926, y:568, w:174, h:120 }
      ]
    }
  };

  function calcPalaceSilver(styleId, luxId) {
    var st = PALACE_STYLES[styleId] || PALACE_STYLES.palace;
    var lx = LUXURY_TIERS[luxId] || LUXURY_TIERS.medium;
    return Math.round(st.silver * lx.mult);
  }

  function isPlainObj(v) {
    return !!v && typeof v === 'object' && !Array.isArray(v);
  }
  function hasOwnKey(obj, key) {
    return !!obj && Object.prototype.hasOwnProperty.call(obj, key);
  }
  function cloneJsonValue(v) {
    if (v === undefined) return undefined;
    try { return JSON.parse(JSON.stringify(v)); } catch (_eClone) { return v; }
  }

  function createEmptyPalaceData(complexName, dynastyTitle) {
    return {
      version: 4,
      emperorUnlocked: false,
      dynastyTitle: String(dynastyTitle || '').trim(),
      complexName: String(complexName || '').trim() || '大晟皇城 · 内廷后宫',
      tunnels: [],
      辖地: {},
      pages: [
        { id: 'page-1', name: '核心内廷', template: 'imperial', buildings: {} }
      ]
    };
  }

  function createDemoPalaceData() {
    return {
      version: 4,
      emperorUnlocked: true,
      dynastyTitle: '大晟天子',
      complexName: '西京长安 · 大明宫皇城后宫',
      辖地: {},
      tunnels: [
        { id:'tn-1', from:'page-1:c-main', to:'page-2:s-2', type:'地下暗道', bidirectional:true,
          mechanism:'立政殿西壁书架第三格青铜镇纸左旋半圈开启，直通莲华汤池西壁汉白玉暗门',
          secrecy:'天子与本宫主位共知（禁外人近身）' },
        { id:'tn-2', from:'page-1:c-south', to:'page-2:s-6', type:'地下暗道', bidirectional:true,
          mechanism:'紫宸殿御案后龙纹屏风暗扣按压开启，甬道内嵌夜明珠引路',
          secrecy:'唯天子独知（严禁宫女太监与外人察觉）' },
        { id:'tn-3', from:'page-1:c-south', to:'page-1:c-main', type:'夹壁密廊', bidirectional:true,
          mechanism:'紫宸殿暖阁铜镜后暗门直通中宫立政殿内室',
          secrecy:'天子与本宫主位共知（禁外人近身）' }
      ],
      pages: [
        {
          id: 'page-1',
          name: '大明宫·核心内廷',
          template: 'imperial',
          buildings: {
            'c-main': {
              name: '立政殿', style: 'grand_hall', luxury: 'grand', access: 'token', mode: 'residence', motto: '母仪天下',
              tags: ['赏花游宴'], note: '中宫皇后正殿，掌六宫凤印与内廷礼制，西壁设暗道通往华清别苑莲华汤池。',
              pinNote: false, manager: null,
              main: { name: '长孙婉儿', rank: '皇后' },
              sides: [{ name: '青黛', rank: '尚宫女史' }],
              logs: [{ t: '中宫入主', text: '皇后长孙婉儿入主立政殿，尚宫女史青黛随侍配殿。' }]
            },
            'c-garden': {
              name: '蓬莱水殿', style: 'waterside', luxury: 'grand', access: 'token', mode: 'residence', motto: '碧波瑶台',
              tags: ['赏花游宴', '丝竹歌舞'], note: '居太液池心岛，三面临水，夏日最宜避暑听曲。',
              pinNote: false, manager: null,
              main: { name: '苏明月', rank: '贵妃' }, sides: [],
              logs: [{ t: '赐居落成', text: '贵妃苏明月入主太液池心蓬莱水殿。' }]
            },
            'c-south': {
              name: '紫宸殿', style: 'grand_hall', luxury: 'wonder', access: 'emperor', mode: 'venue', motto: '万国来朝',
              tags: ['暗卫护卫', '暗道直通'], note: '天子内寝与批红便殿，地下暗道直通第2页华清别苑金屋藏娇阁。',
              pinNote: false, manager: null,
              main: null, sides: [],
              logs: [{ t: '紫宸修缮', text: '暗修秘道直通华清别苑深处。' }]
            },
            'w-2': {
              name: '芙蓉轩', style: 'garden', luxury: 'medium', access: 'token', mode: 'residence', motto: '春风沉醉',
              tags: ['丝竹歌舞'], note: '植满西域石榴与芙蓉，夜常奏胡旋乐舞。',
              pinNote: false, manager: null,
              main: { name: '安娜雅（西域胡姬）', rank: '昭仪' }, sides: [], logs: []
            },
            'w-3': {
              name: '长乐宫', style: 'palace', luxury: 'grand', access: 'token', mode: 'residence', motto: '长乐未央',
              tags: ['诗书雅集'], note: '西六宫主院，宽敞宏丽，藏书画雅器甚丰。',
              pinNote: false, manager: null,
              main: { name: '沈清欢', rank: '淑妃' }, sides: [{ name: '柳如烟', rank: '才人' }], logs: []
            },
            'e-3': {
              name: '永宁宫', style: 'palace', luxury: 'grand', access: 'token', mode: 'residence', motto: '淑德安澜',
              tags: ['品茗御膳'], note: '东六宫近中宫上院，清雅宁静，善烹江南名茶。',
              pinNote: false, manager: null,
              main: { name: '谢知微', rank: '德妃' }, sides: [], logs: []
            },
            'e-2': {
              name: '清冷院', style: 'secluded', luxury: 'small', access: 'token', mode: 'residence', motto: '闭门思过',
              tags: ['禁足清修'], note: '东苑偏隅清修静室，供贬谪思过或带发修行之用。',
              pinNote: false, manager: null,
              main: null, sides: [], logs: []
            }
          }
        },
        {
          id: 'page-2',
          name: '华清汤泉别苑',
          template: 'spring',
          buildings: {
            's-2': {
              name: '莲华汤池', style: 'hot_spring', luxury: 'grand', access: 'token', mode: 'venue', motto: '春寒赐浴',
              tags: ['温泉汤池', '药浴养颜', '暗道直通'],
              note: '引骊山温脉入汉白玉莲池，常备花瓣药浴调理身子，西壁暗门可直通第1页立政殿。',
              pinNote: false,
              manager: { name: '青黛', rank: '尚宫女史' }, main: null, sides: [],
              logs: [{ t: '初建落成', text: '引骊山温泉玉脉落成莲华大池，设暗道直通立政殿。' }]
            },
            's-3': {
              name: '沉香画舫阁', style: 'waterside', luxury: 'medium', access: 'token', mode: 'residence', motto: '轻舟听曲',
              tags: ['丝竹歌舞', '赏花游宴'],
              note: '临温泉花溪而建，夜可张灯听霓裳羽衣曲，内设沉香暖榻。',
              pinNote: false, manager: null,
              main: { name: '鱼幼微', rank: '婕妤' }, sides: [],
              logs: [{ t: '赐居入住', text: '册封鱼幼微为婕妤，赐居沉香画舫阁。' }]
            },
            's-6': {
              name: '金屋藏娇阁', style: 'secret_chamber', luxury: 'wonder', access: 'emperor', mode: 'residence', motto: '秘境倾城',
              tags: ['暗道直通', '珍宝库藏', '暗卫护卫'],
              note: '双层夹壁密室配皇室暗卫轮值，藏西域琉璃奇珍，唯持金龙密符可自第1页紫宸殿暗道悄然直达。',
              pinNote: false, manager: null,
              main: { name: '公孙盈', rank: '美人' }, sides: [],
              logs: [{ t: '秘阁落成', text: '于汤泉别苑深处秘密兴建金屋藏娇阁，贯通紫宸殿暗道。' }]
            }
          }
        }
      ]
    };
  }

  function normalizePalaceData(parsed) {
    if (parsed && Array.isArray(parsed.pages) && parsed.pages.length) {
      if (!Array.isArray(parsed.tunnels)) parsed.tunnels = [];
      if (typeof parsed.emperorUnlocked !== 'boolean') {
        var hasCustom = parsed.pages.some(function (pg) { return pg && pg.buildings && Object.keys(pg.buildings).length > 0; });
        parsed.emperorUnlocked = !!hasCustom;
      }
      if (!parsed.complexName) parsed.complexName = '大晟皇城 · 内廷后宫';
      if (typeof parsed.dynastyTitle !== 'string') parsed.dynastyTitle = '';
      parsed.pages.forEach(function (pg) {
        if (!pg || typeof pg !== 'object') return;
        if (!pg.pageRole) {
          if (/太后|慈宁|寿康/.test(pg.name || '')) pg.pageRole = 'dowager';
          else if (/公主/.test(pg.name || '')) pg.pageRole = 'princess';
        }
      });
      if (!hasOwnKey(parsed, '辖地')) parsed.辖地 = {};
      parsed.version = 4;
      return parsed;
    }
    if (parsed && parsed.buildings && typeof parsed.buildings === 'object') {
      var def = createEmptyPalaceData();
      def.pages[0].buildings = parsed.buildings;
      def.emperorUnlocked = Object.keys(parsed.buildings).length > 0;
      if (hasOwnKey(parsed, '辖地')) def.辖地 = cloneJsonValue(parsed.辖地);
      if (hasOwnKey(parsed, '宫闱')) def.宫闱 = cloneJsonValue(parsed.宫闱);
      if (hasOwnKey(parsed, '_mvuExtra')) def._mvuExtra = cloneJsonValue(parsed._mvuExtra);
      return def;
    }
    return createEmptyPalaceData();
  }

  function getTunnelsForRef(ref) {
    var idxMap = {};
    getAllPalacesIndex().forEach(function (x) { idxMap[x.ref] = x; });
    var out = [];
    (state.palaceData.tunnels || []).forEach(function (tn) {
      if (!idxMap[tn.from] || !idxMap[tn.to]) return;
      if (tn.from === ref) {
        out.push({ tn: tn, other: idxMap[tn.to], dir: tn.bidirectional ? '双向互通' : '单向去往', canGo: true });
      } else if (tn.to === ref) {
        out.push({ tn: tn, other: idxMap[tn.from], dir: tn.bidirectional ? '双向互通' : '单向来路（仅对方可入）', canGo: !!tn.bidirectional });
      }
    });
    return out;
  }

  function cleanupOrphanTunnels() {
    var valid = {};
    getAllPalacesIndex().forEach(function (x) { valid[x.ref] = true; });
    state.palaceData.tunnels = (state.palaceData.tunnels || []).filter(function (tn) {
      return valid[tn.from] && valid[tn.to] && tn.from !== tn.to;
    });
  }

  function swapTunnelRefs(refA, refB) {
    (state.palaceData.tunnels || []).forEach(function (tn) {
      if (tn.from === refA) tn.from = refB; else if (tn.from === refB) tn.from = refA;
      if (tn.to === refA) tn.to = refB; else if (tn.to === refB) tn.to = refA;
    });
  }


  function findAncientPalaceBridge() {
    try { if (hostWindow.__shnAncientPalaceBridge) return hostWindow.__shnAncientPalaceBridge; } catch (_eBr) {}
    return null;
  }
  function pushDirectPromptInject(promptId, text) {
    var clean = String(text || '').trim();
    try {
      var wList = [win, win.parent, hostWindow];
      for (var i = 0; i < wList.length; i++) {
        var w = wList[i];
        if (!w) continue;
        var th = w.TavernHelper || w;
        var uninj = (typeof w.uninjectPrompts === 'function' && w.uninjectPrompts) || (th && typeof th.uninjectPrompts === 'function' && th.uninjectPrompts);
        var inj = (typeof w.injectPrompts === 'function' && w.injectPrompts) || (th && typeof th.injectPrompts === 'function' && th.injectPrompts);
        if (uninj) { try { uninj([promptId]); } catch (_eU) {} }
        if (clean && inj) {
          inj([{ id: promptId, position: 'in_chat', depth: 2, role: 'system', should_scan: false, content: clean }]);
          return true;
        }
        if (!clean && uninj) return true;
      }
    } catch (_eDir) {}
    return false;
  }
  function syncPinnedNotesInject() {
    var sr = doc.getElementById('shenhao-status-root');
    var stage = sr ? sr.getAttribute('data-wv-stage') : 'ancient';
    if ((stage && stage !== 'ancient') || !state.palaceData || !state.palaceData.emperorUnlocked) {
      var br0 = findAncientPalaceBridge();
      if (br0) br0.clearAll();
      else { pushDirectPromptInject('shn_ancient_palace_pinned', ''); pushDirectPromptInject('shn_ancient_palace_action', ''); }
      return;
    }
    var txt = buildAiPalaceSummary();
    var br = findAncientPalaceBridge();
    if (br) br.setPinnedInject(txt);
    else pushDirectPromptInject('shn_ancient_palace_pinned', txt);
  }

  function fillAtlasInput(text) {
    var clean = String(text === null || text === undefined ? '' : text);
    if (!clean) return false;
    try {
      if (hostApi && typeof hostApi.fillInput === 'function' && hostApi.fillInput(clean)) return true;
    } catch (_eFillHost) {}
    try {
      if (typeof win.__shnFillInputForAtlas === 'function' && win.__shnFillInputForAtlas(clean)) return true;
    } catch (_eFillWin) {}
    try {
      if (hostWindow && hostWindow !== win && typeof hostWindow.__shnFillInputForAtlas === 'function' && hostWindow.__shnFillInputForAtlas(clean)) return true;
    } catch (_eFillTop) {}
    return false;
  }

  function dispatchPalaceStoryAction(opts) {
    if (!opts) return;
    var filled = fillAtlasInput(opts.userInput);
    var injected = false;
    var br = findAncientPalaceBridge();
    if (br) injected = !!br.setActionInject(opts.storyInject);
    else injected = pushDirectPromptInject('shn_ancient_palace_action', opts.storyInject);
    state.lastDispatch = Object.assign({}, opts, { filled: filled, injected: injected });
    if (opts.logRef && opts.logText) {
      var found = getAllPalacesIndex().find(function (x) { return x.ref === opts.logRef; });
      if (found && found.building) {
        found.building.logs = found.building.logs || [];
        found.building.logs.push({ t: opts.logTag || '御驾行程', text: opts.logText });
        savePalaceData();
      }
    }
    renderInjectSheet();
    if (state.view === 'palace') renderDrawer();
    try { if (hostApi && typeof hostApi.scheduleHudFit === 'function') hostApi.scheduleHudFit(); } catch (_eHf) {}
  }

  function renderInjectSheet() {
    var el = doc.getElementById('amInjectSheet');
    if (!el) return;
    var d = state.lastDispatch;
    if (!d) { el.classList.remove('is-show'); return; }
    el.classList.add('is-show');
    var statusBadges = '<span class="am-tag">' + (d.filled ? '已填入酒馆输入框' : '输入框未就绪·可复制') + '</span>'
      + '<span class="am-tag">' + (d.injected ? '已挂载 @D2 本轮正文注入' : '未检测到酒馆注入接口') + '</span>';
    el.innerHTML = '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px">'
      + '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px"><b style="color:var(--am-accent)">' + escHtml(d.title) + ' · 行动句与正文注入</b>' + statusBadges + '</div>'
      + '<div class="bar-grp">'
      + '<button type="button" class="am-btn" id="btnRefillInjectCmd" style="padding:2px 8px">' + ico('edit') + '再填输入框</button>'
      + '<button type="button" class="am-btn" id="btnCloseInjectSheet" style="padding:2px 8px">' + ico('close') + '关闭</button></div></div>'
      + '<div style="font-size:11.5px;font-weight:600;color:var(--am-ink-muted)">1. 填入输入框的行动句（可直接在酒馆发送前微调）</div>'
      + '<pre class="am-inject-pre">' + escHtml(d.userInput) + '</pre>'
      + '<div style="font-size:11.5px;font-weight:600;color:var(--am-ink-muted);margin-top:8px">2. 随本轮静默注入给 AI 的正文规则（@D2 · 本轮回复后自动撤回）</div>'
      + '<pre class="am-inject-pre">' + escHtml(typeof d.displayInject === 'string' ? d.displayInject : d.storyInject) + '</pre>';
  }

  function loadPalaceData() {
    try {
      var ls = getAtlasLS(); var raw = ls ? ls.getItem(getPalaceStorageKey()) : null;
      if (raw) return normalizePalaceData(JSON.parse(raw));
    } catch (_e) {}
    return createEmptyPalaceData();
  }

  var PALACE_STYLE_REV = Object.create(null);
  Object.keys(PALACE_STYLES).forEach(function (k) {
    PALACE_STYLE_REV[PALACE_STYLES[k].name] = k;
    PALACE_STYLE_REV[k] = k;
  });
  var PALACE_LUX_REV = Object.create(null);
  Object.keys(LUXURY_TIERS).forEach(function (k) {
    PALACE_LUX_REV[LUXURY_TIERS[k].name] = k;
    PALACE_LUX_REV[k] = k;
  });
  var PALACE_ACC_REV = Object.create(null);
  Object.keys(ACCESS_LEVELS).forEach(function (k) {
    PALACE_ACC_REV[ACCESS_LEVELS[k].name] = k;
    PALACE_ACC_REV[ACCESS_LEVELS[k].badge] = k;
    PALACE_ACC_REV[k] = k;
  });

  function resolveStyleIdFromMvu(raw) {
    var s = String(raw || '').trim();
    if (!s) return 'palace';
    if (PALACE_STYLE_REV[s]) return PALACE_STYLE_REV[s];
    if (/主殿|正殿|大殿/.test(s)) return 'grand_hall';
    if (/温泉|汤池/.test(s)) return 'hot_spring';
    if (/水榭|画舫|湖心/.test(s)) return 'waterside';
    if (/歌舞|教坊|乐舞/.test(s)) return 'music_hall';
    if (/药浴|芳斋/.test(s)) return 'herb_spa';
    if (/秘阁|藏娇|密室/.test(s)) return 'secret_chamber';
    if (/别院|幽篁|园林|花园|轩/.test(s)) return 'garden';
    if (/藏书|文渊|书阁/.test(s)) return 'library';
    if (/金库|珍宝/.test(s)) return 'treasury';
    if (/观星|楼台/.test(s)) return 'observatory';
    if (/冷宫|静室|思过/.test(s)) return 'secluded';
    return 'palace';
  }
  function resolveLuxuryIdFromMvu(raw) {
    var s = String(raw || '').trim();
    if (PALACE_LUX_REV[s]) return PALACE_LUX_REV[s];
    if (/小筑|简朴|雅致/.test(s)) return 'small';
    if (/巨制|华丽|宏伟/.test(s)) return 'grand';
    if (/奇观|绝世|倾国/.test(s)) return 'wonder';
    return 'medium';
  }
  function resolveAccessIdFromMvu(raw) {
    var s = String(raw || '').trim();
    if (PALACE_ACC_REV[s]) return PALACE_ACC_REV[s];
    if (/全宫|公开|自由/.test(s)) return 'public';
    if (/天子|秘境|御用|独入/.test(s)) return 'emperor';
    return 'token';
  }
  function resolveModeFromMvu(raw) {
    var s = String(raw || '').trim();
    if (s === 'venue' || /游宴|别苑|公用|设施|行宫/.test(s)) return 'venue';
    return 'residence';
  }
  function parseMvuPersonEntry(v, defRank) {
    if (!v) return null;
    if (typeof v === 'object' && !Array.isArray(v)) {
      var nm = String(v.姓名 || v.名称 || v.name || '').trim();
      if (!nm) return null;
      return { name: nm, rank: String(v.位份 || v.品级 || v.rank || defRank || '未册封').trim() || '未册封' };
    }
    if (typeof v === 'string') {
      var s = v.trim();
      if (!s || /^(?:无|空|暂无|none|null)$/i.test(s)) return null;
      var m = s.match(/^([^s（(]+)s*[（(]([^）)]+)[）)]$/);
      if (m) return { name: m[1].trim(), rank: m[2].trim() || defRank || '未册封' };
      return { name: s, rank: defRank || '未册封' };
    }
    return null;
  }
  function findPalaceNameByRef(pd, ref) {
    var parts = String(ref || '').split(':');
    if (parts.length < 2) return '';
    var pg = (pd.pages || []).find(function (p) { return p && p.id === parts[0]; });
    var b = pg && pg.buildings && pg.buildings[parts[1]];
    return b && b.name ? String(b.name) : '';
  }

  // v1.8.8：MVU 顶层与嵌套未知字段也必须随写入原样保留，不能再让 UI 操作冲掉辖地、宫闱或后续扩展字段。
  var PALACE_MVU_TOP_KEYS = ['已称帝', '国号帝号', '宫城名', '宫殿', '暗道', '辖地', '宫闱'];
  var PALACE_LOCAL_TOP_KEYS = ['version', 'emperorUnlocked', 'dynastyTitle', 'complexName', 'tunnels', 'pages', '_mvuSynced', '_mvuExtra'];
  var PALACE_MVU_BUILDING_KEYS = ['制式', '规格', '门禁', '用途', '匾额', '标签', '备注', '主位', '侧位', '管事', '纪事'];
  var PALACE_LOCAL_BUILDING_KEYS = ['name', 'style', 'luxury', 'access', 'mode', 'motto', 'tags', 'note', 'pinNote', 'manager', 'main', 'sides', 'logs', '_mvuExtra'];
  var PALACE_MVU_TUNNEL_KEYS = ['起点', '终点', '类型', '双向', '机关', '秘级'];
  var PALACE_LOCAL_TUNNEL_KEYS = ['id', 'from', 'to', '_mvuExtra'];

  function pickUnknownFields(source, knownKeys) {
    var out = {};
    if (!isPlainObj(source)) return out;
    Object.keys(source).forEach(function (k) {
      if (!k || k.charAt(0) === '_' || knownKeys.indexOf(k) >= 0) return;
      out[k] = cloneJsonValue(source[k]);
    });
    return out;
  }
  function copyPalaceMvuFields(pd, rawMvu) {
    if (!pd || !isPlainObj(rawMvu)) return;
    if (hasOwnKey(rawMvu, '辖地')) {
      if (rawMvu.辖地 === undefined) delete pd.辖地;
      else pd.辖地 = cloneJsonValue(rawMvu.辖地);
    } else if (!hasOwnKey(pd, '辖地')) {
      pd.辖地 = {};
    }
    if (hasOwnKey(rawMvu, '宫闱')) {
      if (rawMvu.宫闱 === undefined) delete pd.宫闱;
      else pd.宫闱 = cloneJsonValue(rawMvu.宫闱);
    }
    var extras = pickUnknownFields(rawMvu, PALACE_MVU_TOP_KEYS);
    if (Object.keys(extras).length) pd._mvuExtra = extras;
  }

  function serializePalaceToMvu(pd) {
    if (!pd || !Array.isArray(pd.pages)) return {};
    var palacesMap = {};
    var hasAny = false;
    pd.pages.forEach(function (pg) {
      if (!pg || !pg.buildings) return;
      getPagePlots(pg).forEach(function (pl) {
        var b = pg.buildings[pl.id];
        if (!b || !b.name) return;
        hasAny = true;
        var stObj = PALACE_STYLES[b.style] || PALACE_STYLES.palace;
        var lxObj = LUXURY_TIERS[b.luxury] || LUXURY_TIERS.medium;
        var acObj = ACCESS_LEVELS[b.access] || ACCESS_LEVELS.token;
        var bOut = {};
        if (isPlainObj(b._mvuExtra)) {
          Object.keys(b._mvuExtra).forEach(function (k) { bOut[k] = cloneJsonValue(b._mvuExtra[k]); });
        }
        bOut.制式 = stObj.name;
        bOut.规格 = lxObj.name;
        bOut.门禁 = acObj.name;
        bOut.用途 = b.mode === 'venue' ? '游宴别苑' : '后宫居所';
        bOut.匾额 = String(b.motto || '');
        bOut.标签 = Array.isArray(b.tags) ? b.tags.slice(0, 8) : [];
        bOut.备注 = String(b.note || '');
        bOut.主位 = (b.main && b.main.name) ? { 姓名: String(b.main.name), 位份: String(b.main.rank || '未册封') } : null;
        bOut.侧位 = (Array.isArray(b.sides) ? b.sides : []).filter(function (sd) { return sd && sd.name; }).map(function (sd) {
          return { 姓名: String(sd.name), 位份: String(sd.rank || '未册封') };
        });
        bOut.管事 = (b.manager && b.manager.name) ? { 姓名: String(b.manager.name), 位份: String(b.manager.rank || '尚宫女史') } : null;
        bOut.纪事 = (Array.isArray(b.logs) ? b.logs : []).slice(-8).map(function (lg) {
          return { 题: String((lg && lg.t) || '宫廷纪事'), 文: String((lg && lg.text) || '') };
        });
        palacesMap[String(b.name)] = bOut;
      });
    });
    var tunnelsOut = (Array.isArray(pd.tunnels) ? pd.tunnels : []).map(function (tn) {
      var fn = findPalaceNameByRef(pd, tn.from);
      var tnNm = findPalaceNameByRef(pd, tn.to);
      if (!fn || !tnNm) return null;
      var tOut = {};
      if (isPlainObj(tn._mvuExtra)) {
        Object.keys(tn._mvuExtra).forEach(function (k) { tOut[k] = cloneJsonValue(tn._mvuExtra[k]); });
      }
      tOut.起点 = fn;
      tOut.终点 = tnNm;
      tOut.类型 = String(tn.type || '地下暗道');
      tOut.双向 = tn.bidirectional !== false;
      tOut.机关 = String(tn.mechanism || '');
      tOut.秘级 = String(tn.secrecy || '天子与本宫主位共知');
      return tOut;
    }).filter(Boolean);
    var out = {};
    if (isPlainObj(pd._mvuExtra)) {
      Object.keys(pd._mvuExtra).forEach(function (k) {
        if (PALACE_MVU_TOP_KEYS.indexOf(k) < 0) out[k] = cloneJsonValue(pd._mvuExtra[k]);
      });
    }
    var directExtras = pickUnknownFields(pd, PALACE_MVU_TOP_KEYS.concat(PALACE_LOCAL_TOP_KEYS));
    Object.keys(directExtras).forEach(function (k) { out[k] = directExtras[k]; });
    var territoryOut = hasOwnKey(pd, '辖地') ? cloneJsonValue(pd.辖地) : {};
    var hasCourt = hasOwnKey(pd, '宫闱') && pd.宫闱 !== undefined && pd.宫闱 !== null;
    var hasTerritory = isPlainObj(territoryOut) ? Object.keys(territoryOut).length > 0 : (Array.isArray(territoryOut) ? territoryOut.length > 0 : !!territoryOut);
    if (!pd.emperorUnlocked && !hasAny && !tunnelsOut.length && !hasTerritory && !hasCourt && !Object.keys(out).length) return {};
    out.已称帝 = !!pd.emperorUnlocked;
    out.国号帝号 = String(pd.dynastyTitle || '');
    out.宫城名 = String(pd.complexName || '大晟皇城 · 内廷后宫');
    out.宫殿 = palacesMap;
    out.暗道 = tunnelsOut;
    out.辖地 = territoryOut;
    if (hasCourt) out.宫闱 = cloneJsonValue(pd.宫闱);
    return out;
  }
  function canonicalizeJsonValue(v) {
    if (Array.isArray(v)) return v.map(canonicalizeJsonValue);
    if (isPlainObj(v)) {
      var out = {};
      Object.keys(v).sort().forEach(function (k) {
        if (v[k] !== undefined) out[k] = canonicalizeJsonValue(v[k]);
      });
      return out;
    }
    return v;
  }
  function canonicalMvuPalaceSig(rawMvu) {
    if (!isPlainObj(rawMvu)) return '{}';
    var pMap = isPlainObj(rawMvu.宫殿) ? rawMvu.宫殿 : {};
    var pKeys = Object.keys(pMap);
    var unlocked = !!rawMvu.已称帝 || pKeys.length > 0;
    var tunnels = Array.isArray(rawMvu.暗道) ? rawMvu.暗道 : [];
    var territory = hasOwnKey(rawMvu, '辖地') ? rawMvu.辖地 : {};
    var hasTerritory = isPlainObj(territory) ? Object.keys(territory).length > 0 : (Array.isArray(territory) ? territory.length > 0 : (territory !== undefined && territory !== null && territory !== ''));
    var hasCourt = hasOwnKey(rawMvu, '宫闱') && rawMvu.宫闱 !== undefined && rawMvu.宫闱 !== null;
    var unknown = pickUnknownFields(rawMvu, PALACE_MVU_TOP_KEYS);
    if (!unlocked && !rawMvu.国号帝号 && !rawMvu.宫城名 && !tunnels.length && !hasTerritory && !hasCourt && !Object.keys(unknown).length) return '{}';
    var norm = cloneJsonValue(unknown) || {};
    norm.已称帝 = unlocked;
    norm.国号帝号 = String(rawMvu.国号帝号 || '');
    norm.宫城名 = String(rawMvu.宫城名 || '');
    norm.宫殿 = cloneJsonValue(pMap);
    norm.暗道 = cloneJsonValue(tunnels);
    norm.辖地 = cloneJsonValue(territory);
    if (hasOwnKey(rawMvu, '宫闱')) norm.宫闱 = cloneJsonValue(rawMvu.宫闱);
    return JSON.stringify(canonicalizeJsonValue(norm));
  }
  function detectPalaceRoleGroup(pName, spec) {
    var mainObj = parseMvuPersonEntry(spec && spec.主位, '未册封');
    if (mainObj) {
      var g = getRankGroup(mainObj.rank);
      if (g !== 'normal') return g;
    }
    if (Array.isArray(spec && spec.侧位)) {
      for (var i = 0; i < spec.侧位.length; i++) {
        var sd = parseMvuPersonEntry(spec.侧位[i], '未册封');
        if (sd) {
          var sg = getRankGroup(sd.rank);
          if (sg !== 'normal') return sg;
        }
      }
    }
    if (/太后|慈宁|寿康/.test(pName || '')) return 'dowager_main';
    if (/太妃/.test(pName || '')) return 'dowager_side';
    if (/公主府|公主殿|公主苑/.test(pName || '')) return 'princess';
    return 'normal';
  }
  function ensureSpecialPalacePage(pd, roleType, roleGroup) {
    pd.pages = pd.pages || [];
    if (roleType === 'dowager') {
      var hitD = pd.pages.find(function (pg) {
        if (!pg || (pg.pageRole !== 'dowager' && !/太后|慈宁|寿康/.test(pg.name || ''))) return false;
        pg.pageRole = 'dowager';
        var bMap = pg.buildings || {};
        return getPagePlots(pg).some(function (pl) {
          if (pl.id === 'c-main' && roleGroup === 'dowager_side') return false;
          return !bMap[pl.id];
        });
      });
      if (hitD) { if (!hitD.buildings) hitD.buildings = {}; return hitD; }
      var dCount = pd.pages.filter(function (pg) { return pg && pg.pageRole === 'dowager'; }).length;
      var pgD = { id: 'page-dowager-' + (pd.pages.length + 1), name: dCount ? ('慈宁寿康 · 第' + (dCount + 1) + '卷') : '慈宁寿康 · 太后太妃卷', template: 'imperial', pageRole: 'dowager', buildings: {} };
      pd.pages.push(pgD);
      return pgD;
    }
    if (roleType === 'princess') {
      var hitP = pd.pages.find(function (pg) {
        if (!pg || (pg.pageRole !== 'princess' && !/公主/.test(pg.name || ''))) return false;
        pg.pageRole = 'princess';
        var bMap = pg.buildings || {};
        return getPagePlots(pg).some(function (pl) { return !bMap[pl.id]; });
      });
      if (hitP) { if (!hitP.buildings) hitP.buildings = {}; return hitP; }
      var pCount = pd.pages.filter(function (pg) { return pg && pg.pageRole === 'princess'; }).length;
      var pgP = { id: 'page-princess-' + (pd.pages.length + 1), name: pCount ? ('宗室公主苑·第' + (pCount + 1) + '卷') : '宗室公主苑', template: 'courtyard', pageRole: 'princess', buildings: {} };
      pd.pages.push(pgP);
      return pgP;
    }
    return null;
  }
  function findFreePlotForNewPalace(pd, pName, spec) {
    var pages = pd.pages || [];
    var roleGroup = detectPalaceRoleGroup(pName, spec);
    if (roleGroup === 'dowager_main' || roleGroup === 'dowager_side') {
      var pgDow = ensureSpecialPalacePage(pd, 'dowager', roleGroup);
      if (roleGroup === 'dowager_main') {
        if (!pgDow.buildings['c-main']) return { pg: pgDow, plotId: 'c-main' };
        if (!pgDow.buildings['c-garden']) return { pg: pgDow, plotId: 'c-garden' };
      }
      var dowPlots = getPagePlots(pgDow);
      var prefOrder = ['w-3', 'e-3', 'w-2', 'e-4', 'w-4', 'e-2', 'w-1', 'e-1', 'c-garden', 'w-5', 'e-5', 'w-6', 'e-6', 'x-1', 'x-2', 'x-3', 'x-4', 'c-south'];
      for (var di = 0; di < prefOrder.length; di++) {
        var pidD = prefOrder[di];
        if (!pgDow.buildings[pidD] && dowPlots.some(function (pl) { return pl.id === pidD; })) return { pg: pgDow, plotId: pidD };
      }
      for (var dj = 0; dj < dowPlots.length; dj++) {
        var pidFallback = dowPlots[dj].id;
        if (pidFallback === 'c-main' && roleGroup === 'dowager_side') continue;
        if (!pgDow.buildings[pidFallback]) return { pg: pgDow, plotId: pidFallback };
      }
    }
    if (roleGroup === 'princess') {
      var pgPr = ensureSpecialPalacePage(pd, 'princess');
      var prPlots = getPagePlots(pgPr);
      for (var piP = 0; piP < prPlots.length; piP++) {
        if (!pgPr.buildings[prPlots[piP].id]) return { pg: pgPr, plotId: prPlots[piP].id };
      }
    }
    var p1 = pages[0];
    var mainObj = parseMvuPersonEntry(spec && spec.主位, '未册封');
    var mode = resolveModeFromMvu(spec && spec.用途);
    if (p1 && p1.buildings && p1.pageRole !== 'dowager' && p1.pageRole !== 'princess') {
      if (mainObj && mainObj.rank === '皇后' && !p1.buildings['c-main']) return { pg: p1, plotId: 'c-main' };
      if ((mode === 'venue' || /紫宸|太极|含元|乾清|御寝/.test(pName)) && !p1.buildings['c-south']) return { pg: p1, plotId: 'c-south' };
    }
    for (var pi = 0; pi < pages.length; pi++) {
      var pg = pages[pi];
      if (!pg || pg.pageRole === 'dowager' || pg.pageRole === 'princess') continue;
      if (!pg.buildings) pg.buildings = {};
      var plots = getPagePlots(pg);
      for (var qi = 0; qi < plots.length; qi++) {
        var pid = plots[qi].id;
        if (!pg.buildings[pid]) return { pg: pg, plotId: pid };
      }
    }
    var nextIdx = pages.length + 1;
    var newPg = { id: 'page-' + nextIdx, name: '外廷新苑·第' + nextIdx + '卷', template: 'courtyard', buildings: {} };
    pages.push(newPg);
    var firstPlot = getPagePlots(newPg)[0];
    return { pg: newPg, plotId: firstPlot ? firstPlot.id : 'g-1' };
  }
  function mergeMvuPalaceIntoLocal(rawMvu) {
    var sig = canonicalMvuPalaceSig(rawMvu);
    if (sig === state._lastMvuPalaceSig) return false;
    var pMap = (rawMvu && rawMvu.宫殿 && typeof rawMvu.宫殿 === 'object' && !Array.isArray(rawMvu.宫殿)) ? rawMvu.宫殿 : {};
    var pNames = Object.keys(pMap).map(function (k) { return String(k || '').trim(); }).filter(Boolean);
    var unlocked = !!(rawMvu && rawMvu.已称帝) || pNames.length > 0;
    if (!unlocked) {
      state._lastMvuPalaceSig = sig;
      if (state.palaceData && state.palaceData._mvuSynced) {
        state.palaceData = createEmptyPalaceData();
        copyPalaceMvuFields(state.palaceData, rawMvu);
        state.activePageId = (state.palaceData.pages[0] && state.palaceData.pages[0].id) || 'page-1';
        savePalaceData({ syncMvu: false });
        return true;
      }
      if (state.palaceData) copyPalaceMvuFields(state.palaceData, rawMvu);
      return false;
    }

    if (!state.palaceData || !Array.isArray(state.palaceData.pages) || !state.palaceData.pages.length) {
      state.palaceData = createEmptyPalaceData();
    }
    var pd = state.palaceData;
    copyPalaceMvuFields(pd, rawMvu);
    pd.emperorUnlocked = true;
    pd._mvuSynced = true;
    if (rawMvu.国号帝号) pd.dynastyTitle = String(rawMvu.国号帝号).trim();
    if (rawMvu.宫城名) pd.complexName = String(rawMvu.宫城名).trim();

    var prevResidentHome = Object.create(null);
    var existingByName = Object.create(null);
    pd.pages.forEach(function (pg) {
      if (!pg || !pg.buildings) return;
      Object.keys(pg.buildings).forEach(function (pid) {
        var b = pg.buildings[pid];
        if (!b || !b.name) return;
        existingByName[b.name] = { pg: pg, plotId: pid, building: b };
        if (b.main && b.main.name) prevResidentHome[b.main.name] = b.name;
        (b.sides || []).forEach(function (sd) { if (sd && sd.name) prevResidentHome[sd.name] = b.name; });
      });
    });

    var keepSet = Object.create(null);
    pNames.forEach(function (nm) { keepSet[nm] = 1; });
    pd.pages.forEach(function (pg) {
      if (!pg || !pg.buildings) return;
      Object.keys(pg.buildings).forEach(function (pid) {
        var b = pg.buildings[pid];
        if (b && b.name && !keepSet[b.name]) delete pg.buildings[pid];
      });
    });

    var residentOwner = Object.create(null);
    pNames.forEach(function (pName) {
      var spec = (pMap[pName] && typeof pMap[pName] === 'object') ? pMap[pName] : {};
      var hit = existingByName[pName];
      var pinKeep = hit && hit.building ? !!hit.building.pinNote : false;
      var mainP = parseMvuPersonEntry(spec.主位, '未册封');
      var sidesArr = [];
      if (Array.isArray(spec.侧位)) {
        spec.侧位.forEach(function (x) {
          var pe = parseMvuPersonEntry(x, '未册封');
          if (pe && (!mainP || pe.name !== mainP.name)) sidesArr.push(pe);
        });
      }
      var mgrP = parseMvuPersonEntry(spec.管事, '尚宫女史');
      var logsArr = Array.isArray(spec.纪事) ? spec.纪事.slice(-8).map(function (lg) {
        if (typeof lg === 'string') return { t: '宫廷纪事', text: lg };
        return { t: String((lg && (lg.题 || lg.t)) || '宫廷纪事'), text: String((lg && (lg.文 || lg.text)) || '') };
      }).filter(function (lg) { return lg.text; }) : [];
      var bExtra = pickUnknownFields(spec, PALACE_MVU_BUILDING_KEYS);
      if (!Object.keys(bExtra).length && hit && hit.building && isPlainObj(hit.building._mvuExtra)) bExtra = cloneJsonValue(hit.building._mvuExtra);
      var built = {
        name: pName,
        style: resolveStyleIdFromMvu(spec.制式),
        luxury: resolveLuxuryIdFromMvu(spec.规格),
        access: resolveAccessIdFromMvu(spec.门禁),
        mode: resolveModeFromMvu(spec.用途),
        motto: String(spec.匾额 || ''),
        tags: Array.isArray(spec.标签) ? spec.标签.map(String).filter(Boolean).slice(0, 8) : [],
        note: String(spec.备注 || ''),
        pinNote: pinKeep,
        manager: mgrP,
        main: mainP,
        sides: sidesArr,
        logs: logsArr
      };
      if (Object.keys(bExtra).length) built._mvuExtra = bExtra;
      if (hit) {
        hit.pg.buildings[hit.plotId] = built;
      } else {
        var spot = findFreePlotForNewPalace(pd, pName, spec);
        spot.pg.buildings[spot.plotId] = built;
      }
      if (mainP) {
        if (!residentOwner[mainP.name] || prevResidentHome[mainP.name] !== pName) residentOwner[mainP.name] = pName;
      }
      sidesArr.forEach(function (sd) {
        if (!residentOwner[sd.name] || prevResidentHome[sd.name] !== pName) residentOwner[sd.name] = pName;
      });
    });

    // Global deduplication across palaces when a resident moves
    pd.pages.forEach(function (pg) {
      if (!pg || !pg.buildings) return;
      Object.keys(pg.buildings).forEach(function (pid) {
        var b = pg.buildings[pid];
        if (!b) return;
        if (b.main && b.main.name && residentOwner[b.main.name] && residentOwner[b.main.name] !== b.name) b.main = null;
        if (Array.isArray(b.sides)) {
          b.sides = b.sides.filter(function (sd) {
            return sd && sd.name && (!residentOwner[sd.name] || residentOwner[sd.name] === b.name) && (!b.main || b.main.name !== sd.name);
          });
        }
      });
    });

    // Sync tunnels by palace names
    var nameToRef = Object.create(null);
    getAllPalacesIndex().forEach(function (x) { if (x && x.name && !nameToRef[x.name]) nameToRef[x.name] = x.ref; });
    var rawTunnels = Array.isArray(rawMvu.暗道) ? rawMvu.暗道 : [];
    pd.tunnels = rawTunnels.map(function (tn, tidx) {
      if (!tn || typeof tn !== 'object') return null;
      var fRef = nameToRef[String(tn.起点 || '').trim()];
      var tRef = nameToRef[String(tn.终点 || '').trim()];
      if (!fRef || !tRef || fRef === tRef) return null;
      var tnBuilt = {
        id: 'tn-mvu-' + (tidx + 1),
        from: fRef,
        to: tRef,
        type: String(tn.类型 || '地下暗道'),
        bidirectional: tn.双向 !== false,
        mechanism: String(tn.机关 || ''),
        secrecy: String(tn.秘级 || '天子与本宫主位共知')
      };
      var tExtra = pickUnknownFields(tn, PALACE_MVU_TUNNEL_KEYS);
      if (Object.keys(tExtra).length) tnBuilt._mvuExtra = tExtra;
      return tnBuilt;
    }).filter(Boolean);

    state._lastMvuPalaceSig = sig;
    savePalaceData({ syncMvu: false });
    return true;
  }

  function savePalaceData(opts) {
    var syncMvu = !(opts && opts.syncMvu === false);
    try { var ls = getAtlasLS(); if (ls) ls.setItem(getPalaceStorageKey(), JSON.stringify(state.palaceData)); } catch (_e) {}
    if (syncMvu && state.palaceData && hostApi && typeof hostApi.commitPalaceMvu === 'function') {
      state.palaceData._mvuSynced = true;
      var mvuPayload = serializePalaceToMvu(state.palaceData);
      state._lastMvuPalaceSig = canonicalMvuPalaceSig(mvuPayload);
      try {
        hostApi.commitPalaceMvu(mvuPayload);
      } catch (_eMvuW) {}
    }
    try {
      var occSrc = stat.占领辖地 || (stat.自立势力 && stat.自立势力.辖地) || (stat.皇城后宫 && stat.皇城后宫.辖地);
      if (occSrc && typeof occSrc === 'object') {
        v3.occupiedLands.clear();
        Object.keys(occSrc).forEach(function (lk) { if (occSrc[lk]) v3.occupiedLands.set(lk, String(occSrc[lk] === true ? v3.factionName : occSrc[lk])); });
      }
      if (!state.manualCityPicked && v3.ready && v3.places.length) {
        var ls = String((stat.user && (stat.user.位置 || stat.user.location)) || stat.地点 || stat.location || '');
        if (ls) {
          var bp = null, bl = 0;
          v3.places.forEach(function (p) {
            [p.name, p.original].forEach(function (nm) { if (nm && ls.indexOf(nm) >= 0 && nm.length > bl) { bp = p; bl = nm.length; } });
          });
          if (bp) { v3.currentPlace = bp; if (simSelect) simSelect.value = bp.id; }
        }
      }
    } catch (_eV3Stat) {}
    syncPinnedNotesInject();
    try {
      if (hostApi && typeof hostApi.onRosterChanged === 'function') hostApi.onRosterChanged();
      else win.dispatchEvent(new win.CustomEvent('shn-palace-roster-changed'));
    } catch (_eEvR) {}
  }

  function getActivePalacePage() {
    var pages = state.palaceData.pages || [];
    var pg = pages.find(function (p) { return p.id === state.activePageId; }) || pages[0];
    if (pg) state.activePageId = pg.id;
    return pg;
  }

  function getPagePlots(pg) {
    var tpl = PALACE_TEMPLATES[(pg && pg.template) || 'imperial'] || PALACE_TEMPLATES.imperial;
    return tpl.plots;
  }

  function getAllPalacesIndex() {
    var out = [];
    (state.palaceData.pages || []).forEach(function (pg, pIdx) {
      getPagePlots(pg).forEach(function (pl) {
        var b = pg.buildings && pg.buildings[pl.id];
        if (b) out.push({ ref: pg.id + ':' + pl.id, pageId: pg.id, pageNum: pIdx + 1, pageName: pg.name, plotId: pl.id, name: b.name, building: b });
      });
    });
    return out;
  }

  function getCandidateFemaleList() {
    var out = [], seen = Object.create(null);
    (state.liveWomen || []).forEach(function (nm) {
      if (nm && !seen[nm]) { seen[nm] = 1; out.push(nm); }
    });
    return out;
  }

  function getPalaceRoster() {
    var list = [];
    (state.palaceData.pages || []).forEach(function (pg, pIdx) {
      getPagePlots(pg).forEach(function (pl) {
        var b = pg.buildings && pg.buildings[pl.id];
        if (!b || b.mode === 'venue') return;
        if (b.main && b.main.name) {
          list.push({ name: b.main.name, rank: b.main.rank, role: '主位', ref: pg.id + ':' + pl.id, pageId: pg.id, pageNum: pIdx + 1, plotId: pl.id, palaceName: b.name, order: getRankMeta(b.main.rank).order });
        }
        (b.sides || []).forEach(function (sd) {
          if (sd && sd.name) {
            list.push({ name: sd.name, rank: sd.rank, role: '配殿', ref: pg.id + ':' + pl.id, pageId: pg.id, pageNum: pIdx + 1, plotId: pl.id, palaceName: b.name, order: getRankMeta(sd.rank).order + 0.5 });
          }
        });
      });
    });
    list.sort(function (a, b) { return a.order - b.order; });
    return list;
  }

  function findConcubineHome(name) {
    return getPalaceRoster().find(function (x) { return x.name === name; }) || null;
  }

  function removeConcubineEverywhere(name) {
    (state.palaceData.pages || []).forEach(function (pg) {
      var blds = pg.buildings || {};
      Object.keys(blds).forEach(function (pid) {
        var b = blds[pid];
        if (!b) return;
        if (b.main && b.main.name === name) b.main = null;
        if (Array.isArray(b.sides)) {
          b.sides = b.sides.filter(function (s) { return s && s.name !== name; });
        }
      });
    });
  }

  // 统一常驻 @D2 文本生成（「碑记与同步」预览 与 实际注入 100% 同源：未称帝或未勾选常驻时严格 0 字）
  function buildAiPalaceSummary() {
    var pd = state.palaceData;
    if (!pd || !pd.emperorUnlocked || !Array.isArray(pd.pages)) return '';
    var palIdx = getAllPalacesIndex();
    var pinnedLines = [];
    var pinnedRefs = Object.create(null);
    pd.pages.forEach(function (pg, pIdx) {
      var bmap = pg.buildings || {};
      getPagePlots(pg).forEach(function (pl) {
        var b = bmap[pl.id];
        if (!b || !b.pinNote) return;
        var ref = pg.id + ':' + pl.id;
        pinnedRefs[ref] = true;
        var occ = '';
        if (b.mode === 'venue') {
          occ = b.manager && b.manager.name ? ('管事:' + b.manager.rank + '·' + b.manager.name) : '公用场所';
        } else {
          var whoArr = [];
          if (b.main && b.main.name) whoArr.push('主位=' + b.main.rank + '·' + b.main.name);
          if (b.sides && b.sides.length) whoArr.push('配殿=' + b.sides.map(function (s) { return s.rank + '·' + s.name; }).join('、'));
          occ = whoArr.length ? whoArr.join(', ') : '空殿';
        }
        var acc = (ACCESS_LEVELS[b.access || 'token'] || ACCESS_LEVELS.token).badge;
        pinnedLines.push('- [P' + (pIdx + 1) + ' ' + pg.name + '·' + b.name + '] (' + acc + ' / ' + occ + ')' + (b.note ? (' 备注: ' + b.note) : ''));
      });
    });
    if (!pinnedLines.length) return '';
    var tLines = (pd.tunnels || []).filter(function (tn) {
      return pinnedRefs[tn.from] || pinnedRefs[tn.to];
    }).slice(0, 12).map(function (tn) {
      var fInfo = palIdx.find(function (x) { return x.ref === tn.from; });
      var tInfo = palIdx.find(function (x) { return x.ref === tn.to; });
      if (!fInfo || !tInfo || !fInfo.building || !tInfo.building) return '';
      return '- [密道:' + tn.type + '] ' + fInfo.building.name + (tn.bidirectional ? ' ↔ ' : ' → ') + tInfo.building.name + (tn.mechanism ? ('（机关:' + tn.mechanism + '）') : '') + ' | ' + (tn.secrecy || TUNNEL_SECRECY[0]);
    }).filter(Boolean);
    var out = '<palace_pinned_notes complex="' + (pd.complexName || '皇城后宫') + '" depth="D2">\n'
      + pinnedLines.join('\n') + '\n';
    if (tLines.length) out += '关联暗道:\n' + tLines.join('\n') + '\n';
    out += '</palace_pinned_notes>';
    return out;
  }

  // ===== v1.8.8 皇城宫卷「宫闱」生态分栏（只读展示 + 手动开关/烈度写回 + 手动 @D2 推演） =====
  var COURT_INTENSITY_META = [
    { level: 0, name: '和睦后宅', hint: '日常温情，偶有小醋意不伤和气。' },
    { level: 1, name: '争风吃醋', hint: '言语机锋，争抢侍寝与赏赐。' },
    { level: 2, name: '明争暗斗', hint: '拉拢宫人、截胡、借礼制拿捏。' },
    { level: 3, name: '深宅风云', hint: '派系倾轧、外朝家世联动、借题构陷。' },
    { level: 4, name: '步步惊心', hint: '严密筹谋，生死荣辱博弈。' }
  ];
  function normalizeCourtIntensity(v) {
    var n = Number(v);
    if (!isFinite(n)) return 1;
    n = Math.floor(n);
    return Math.max(0, Math.min(4, n));
  }
  function getCourtIntensityMeta(level) {
    var lv = normalizeCourtIntensity(level);
    for (var i = 0; i < COURT_INTENSITY_META.length; i++) if (COURT_INTENSITY_META[i].level === lv) return COURT_INTENSITY_META[i];
    return COURT_INTENSITY_META[1];
  }
  function getCourtRaw() {
    return state.palaceData && isPlainObj(state.palaceData.宫闱) ? state.palaceData.宫闱 : null;
  }
  function isCourtEcologyEnabled(raw) {
    if (!isPlainObj(raw)) return false;
    if (typeof raw.已开启 === 'boolean') return raw.已开启;
    if (typeof raw.开启 === 'boolean') return raw.开启;
    if (isPlainObj(raw.设置) && typeof raw.设置.已开启 === 'boolean') return raw.设置.已开启;
    return false;
  }
  function getCourtIntensity(raw) {
    if (!isPlainObj(raw)) return 1;
    if (isPlainObj(raw.设置) && raw.设置.烈度 !== undefined) return normalizeCourtIntensity(raw.设置.烈度);
    if (raw.烈度 !== undefined) return normalizeCourtIntensity(raw.烈度);
    return 1;
  }
  function courtText(v) {
    if (v === null || v === undefined) return '';
    if (typeof v === 'string') return v.trim();
    if (typeof v === 'number' || typeof v === 'boolean') return String(v);
    if (Array.isArray(v)) return v.map(courtText).filter(Boolean).join('；');
    if (isPlainObj(v)) {
      var keys = ['文', '正文', '内容', 'text', '说明', '事由', '摘要', '标题', '名称', 'title', 'description', 'value'];
      for (var i = 0; i < keys.length; i++) {
        if (hasOwnKey(v, keys[i])) {
          var t = courtText(v[keys[i]]);
          if (t) return t;
        }
      }
    }
    return '';
  }
  function courtPick(obj, keys) {
    if (!isPlainObj(obj)) return '';
    for (var i = 0; i < keys.length; i++) {
      if (!hasOwnKey(obj, keys[i])) continue;
      var t = courtText(obj[keys[i]]);
      if (t) return t;
    }
    return '';
  }
  function courtClip(s, max) {
    s = String(s === null || s === undefined ? '' : s).replace(/\s+/g, ' ').trim();
    if (!max || s.length <= max) return s;
    return s.slice(0, max) + '…';
  }
  function courtPromptText(v, max) {
    return courtClip(String(v === null || v === undefined ? '' : v).replace(/</g, '‹').replace(/>/g, '›'), max || 140);
  }
  function expandCourtEntry(item) {
    if (isPlainObj(item) && hasOwnKey(item, '_mapKey') && hasOwnKey(item, '_value')) {
      if (isPlainObj(item._value)) {
        var o = cloneJsonValue(item._value);
        if (!hasOwnKey(o, '_mapKey')) o._mapKey = item._mapKey;
        return o;
      }
      return { _mapKey: item._mapKey, _scalar: item._value };
    }
    return item;
  }
  function courtExpandSource(src) {
    if (Array.isArray(src)) return src;
    if (!isPlainObj(src)) return [];
    var wrapKeys = ['列表', '榜', '排行', '条目', 'items', 'list'];
    for (var i = 0; i < wrapKeys.length; i++) {
      var w = src[wrapKeys[i]];
      if (Array.isArray(w)) return w;
      if (isPlainObj(w)) return courtExpandSource(w);
    }
    return Object.keys(src).map(function (k) { return { _mapKey: k, _value: src[k] }; });
  }
  function extractCourtFavors(raw) {
    if (!isPlainObj(raw)) return [];
    var src = hasOwnKey(raw, '恩宠') ? raw.恩宠 : (hasOwnKey(raw, '恩宠榜') ? raw.恩宠榜 : null);
    var items = courtExpandSource(src);
    var out = [];
    items.forEach(function (item, idx) {
      item = expandCourtEntry(item);
      if (typeof item === 'string') {
        var m = item.match(/^(.+?)\s*[:：]?\s*(\d+(?:\.\d+)?)\s*(?:分)?$/);
        if (m) out.push({ name: m[1].trim(), score: Number(m[2]), reason: '', order: idx });
        else if (item.trim()) out.push({ name: item.trim(), score: null, reason: '', order: idx });
        return;
      }
      if (!isPlainObj(item)) return;
      var name = courtPick(item, ['姓名', '名称', '人物', '名字', 'name', '妃嫔', '主子']);
      if (!name && hasOwnKey(item, '_mapKey')) name = String(item._mapKey || '').trim();
      if (!name) return;
      var scoreRaw;
      var scoreKeys = ['恩宠值', '恩宠', '恩宠分', '分值', '分数', 'score', 'value', 'favor'];
      for (var si = 0; si < scoreKeys.length; si++) {
        if (hasOwnKey(item, scoreKeys[si]) && item[scoreKeys[si]] !== '' && item[scoreKeys[si]] !== null && item[scoreKeys[si]] !== undefined) {
          scoreRaw = item[scoreKeys[si]];
          break;
        }
      }
      if (scoreRaw === undefined && hasOwnKey(item, '_scalar')) scoreRaw = item._scalar;
      var score = null;
      if (scoreRaw !== undefined && scoreRaw !== null) {
        var sm = String(scoreRaw).replace(/,/g, '').match(/-?\d+(?:\.\d+)?/);
        if (sm && isFinite(Number(sm[0]))) score = Number(sm[0]);
      }
      var reasonRaw = null;
      var reasonKeys = ['近期事由', '最近事由', '事由', '近事', '缘由', '原因', '说明', '纪事', '记录', '日志', '备注', '详情'];
      for (var ri = 0; ri < reasonKeys.length; ri++) {
        if (hasOwnKey(item, reasonKeys[ri]) && courtText(item[reasonKeys[ri]])) { reasonRaw = item[reasonKeys[ri]]; break; }
      }
      var reason = Array.isArray(reasonRaw) ? courtText(reasonRaw[reasonRaw.length - 1]) : courtText(reasonRaw);
      out.push({ name: name, score: score, reason: reason, order: idx });
    });
    out.sort(function (a, b) {
      var av = a.score === null ? -Infinity : a.score;
      var bv = b.score === null ? -Infinity : b.score;
      if (bv !== av) return bv - av;
      return a.order - b.order;
    });
    return out;
  }
  function matchCourtRoster(name) {
    var nm = String(name || '').trim();
    if (!nm) return null;
    var roster = getPalaceRoster();
    var hit = roster.find(function (r) { return r.name === nm; });
    if (hit) return hit;
    var base = nm.replace(/[（(].*$/, '').trim();
    if (!base) return null;
    hit = roster.find(function (r) { return r.name.replace(/[（(].*$/, '').trim() === base; });
    if (hit) return hit;
    hit = roster.find(function (r) {
      var rb = r.name.replace(/[（(].*$/, '').trim();
      return base.length >= 2 && (r.name.indexOf(base) >= 0 || (rb && base.indexOf(rb) >= 0));
    });
    return hit || null;
  }
  function extractCourtRelations(raw) {
    if (!isPlainObj(raw)) return [];
    var src = hasOwnKey(raw, '关系') ? raw.关系 : (hasOwnKey(raw, '妃嫔关系') ? raw.妃嫔关系 : null);
    var items = courtExpandSource(src);
    var out = [];
    items.forEach(function (item) {
      item = expandCourtEntry(item);
      if (typeof item === 'string') {
        if (item.trim()) out.push({ pair: '', surface: '', real: item.trim(), note: '' });
        return;
      }
      if (!isPlainObj(item)) return;
      var a = courtPick(item, ['人物甲', '甲方', '人物', '姓名', 'from', 'name', 'source']);
      var b = courtPick(item, ['人物乙', '乙方', '对象', '对方', 'target', 'to', 'other']);
      var keyName = hasOwnKey(item, '_mapKey') ? String(item._mapKey || '').trim() : '';
      var pair = (a && b) ? (a + ' ⇄ ' + b) : (a || b || keyName);
      var surface = courtPick(item, ['表面往来', '表面态度', '表面', '明面', '公开态度']);
      var real = courtPick(item, ['真实态度', '实际态度', '私下态度', '暗中态度', '真实', '私下']);
      var note = courtPick(item, ['说明', '备注', '关系', '现状', '情况', 'detail', 'note']);
      if (hasOwnKey(item, '_scalar')) note = courtText(item._scalar) || note;
      if (!pair && !surface && !real && !note) return;
      out.push({ pair: pair, surface: surface, real: real, note: note });
    });
    return out;
  }
  function extractCourtFactions(raw) {
    if (!isPlainObj(raw)) return [];
    var src = hasOwnKey(raw, '派系') ? raw.派系 : (hasOwnKey(raw, '阵营') ? raw.阵营 : null);
    var items = courtExpandSource(src);
    var out = [];
    items.forEach(function (item) {
      item = expandCourtEntry(item);
      if (typeof item === 'string') {
        if (item.trim()) out.push({ name: '', leader: '', members: '', stance: item.trim() });
        return;
      }
      if (!isPlainObj(item)) return;
      var name = courtPick(item, ['名称', '派系', '派系名', '阵营', 'name', '标题']);
      if (!name && hasOwnKey(item, '_mapKey')) name = String(item._mapKey || '').trim();
      if (!name && hasOwnKey(item, '_scalar')) name = courtText(item._scalar);
      var leader = courtPick(item, ['首领', '领袖', '核心', '主导', '领头', '代表人物', 'leader']);
      var members = courtText(item.成员 || item.人员 || item.人马 || item.members);
      var stance = courtPick(item, ['立场', '诉求', '目标', '态度', '说明', '现状', '备注', 'stance', 'goal']);
      if (!name && !leader && !members && !stance) return;
      out.push({ name: name, leader: leader, members: members, stance: stance });
    });
    return out;
  }
  function courtEventKnown(raw) {
    if (!isPlainObj(raw)) return false;
    var v = raw.主角已知;
    if (typeof v === 'boolean') return v;
    if (typeof v === 'number') return v === 1;
    var s = String(v === null || v === undefined ? '' : v).trim().toLowerCase();
    if (/^(true|1|是|已|已知|已禀明|已禀报|公开|明面)$/.test(s)) return true;
    if (/^(false|0|否|未知|未|未禀明|未公开|秘密|幕后|不知道)$/.test(s)) return false;
    if (!hasOwnKey(raw, '主角已知')) {
      var alt = raw.已知;
      if (typeof alt === 'boolean') return alt;
      if (typeof alt === 'string') return /^(true|1|是|已知)$/i.test(alt.trim());
    }
    return false;
  }
  function courtEventClosed(ev) {
    if (!isPlainObj(ev)) return false;
    if (ev.已结束 === true || ev.已完结 === true) return true;
    var st = String(ev.阶段 || ev.状态 || '').trim();
    return /已收束|已取消|已完结|已结束|^完结$|^结束$|^取消$|^终止$/.test(st);
  }
  function courtEventNextText(ev) {
    var v = ev.下一步;
    if (v === undefined || v === null) return courtPick(ev, ['后续', '下一步计划', '计划', '期限', '截止', '期限说明', 'next']);
    var t = courtText(v);
    if (t) return t;
    if (isPlainObj(v)) {
      var keys = ['说明', '内容', '标题', '动作', '计划', '条件', '目标', '触发方式', '截止', '最早', '最晚', 'note', 'text'];
      for (var i = 0; i < keys.length; i++) { var x = courtText(v[keys[i]]); if (x) return x; }
    }
    return '';
  }
  function extractCourtEvents(raw) {
    if (!isPlainObj(raw)) return [];
    var src = hasOwnKey(raw, '事件') ? raw.事件 : (hasOwnKey(raw, '在办事件') ? raw.在办事件 : null);
    var items = courtExpandSource(src);
    var out = [];
    items.forEach(function (item, idx) {
      item = expandCourtEntry(item);
      if (typeof item === 'string') {
        if (item.trim()) out.push({ title: courtClip(item.trim(), 28), phase: '', known: false, fact: item.trim(), next: '', involved: '', time: '', key: '', closed: false, raw: null, order: idx });
        return;
      }
      if (!isPlainObj(item)) return;
      var key = hasOwnKey(item, '_mapKey') ? String(item._mapKey || '') : '';
      var fact = courtPick(item, ['当前事实', '当前进展', '最新进展', '进展', '事实', '详情', '内容', '说明', '经过', '描述', '摘要', '备注']);
      if (!fact && hasOwnKey(item, '_scalar')) fact = courtText(item._scalar);
      var title = courtPick(item, ['标题', '事项', '事件名', '名称', '题目', 'title', '事件']);
      if (!title) title = courtClip(fact || key || '未名事项', 24);
      var phase = courtPick(item, ['阶段', '状态', '进度', 'phase', 'status']);
      var known = courtEventKnown(item);
      var involved = courtText(item.涉及人物 || item.涉及方 || item.相关人 || item.参与人 || item.人物 || item.involved);
      var time = courtPick(item, ['时间', '日期', '发生时间', '起始时间', '更新时间', 'createdAt', 'updatedAt']);
      out.push({ title: title, phase: phase, known: known, fact: fact, next: courtEventNextText(item), involved: involved, time: time, key: key, closed: courtEventClosed(item), raw: item, order: idx });
    });
    return out;
  }
  function extractCourtArchive(raw) {
    if (!isPlainObj(raw)) return [];
    var src = hasOwnKey(raw, '实录') ? raw.实录 : (hasOwnKey(raw, '记录') ? raw.记录 : (hasOwnKey(raw, '日志') ? raw.日志 : null));
    var items = courtExpandSource(src);
    var out = [];
    items.forEach(function (item, idx) {
      item = expandCourtEntry(item);
      if (typeof item === 'string') {
        if (item.trim()) out.push({ time: '', title: '', text: item.trim(), order: idx });
        return;
      }
      if (!isPlainObj(item)) return;
      var time = courtPick(item, ['时间', '日期', '日期时间', '时刻', '发生时间', 't', 'time', 'date']);
      var title = courtPick(item, ['题', '标题', 'title', '事项', '事件', '名称', '主题']);
      var text = courtPick(item, ['文', '正文', '内容', 'text', '经过', '摘要', '记录', '说明', '详情', '事由']);
      if (!text && hasOwnKey(item, '_scalar')) text = courtText(item._scalar);
      if (!title && !text) return;
      out.push({ time: time, title: title, text: text, order: idx });
    });
    return out;
  }
  function persistCourtEcology(nextRaw) {
    if (!state.palaceData) state.palaceData = createEmptyPalaceData();
    state.palaceData.宫闱 = nextRaw;
    savePalaceData();
  }
  function toggleCourtEcology() {
    var pd = state.palaceData;
    if (!pd || !pd.emperorUnlocked) return;
    var raw = isPlainObj(pd.宫闱) ? cloneJsonValue(pd.宫闱) : {};
    var turnOn = !isCourtEcologyEnabled(raw);
    if (raw.设置 && raw.设置.烈度 === undefined) raw.设置.烈度 = raw.烈度;
    raw.已开启 = turnOn;
    if (!isPlainObj(raw.设置)) raw.设置 = {};
    raw.设置.烈度 = normalizeCourtIntensity(raw.设置.烈度 !== undefined ? raw.设置.烈度 : getCourtIntensity(raw));
    if (turnOn) {
      ['恩宠', '关系', '派系', '事件', '实录'].forEach(function (k) { if (raw[k] === undefined) raw[k] = []; });
    }
    persistCourtEcology(raw);
    renderDrawer();
    showDrawerToast(turnOn
      ? ('已开启宫闱生态（烈度 ' + raw.设置.烈度 + ' · ' + getCourtIntensityMeta(raw.设置.烈度).name + '），宫殿/暗道/辖地原样保留。')
      : '已关闭宫闱生态，既有记录保留，不再显示或推演。');
  }
  function setCourtIntensity(value) {
    var pd = state.palaceData;
    if (!pd || !pd.emperorUnlocked) return;
    var raw = isPlainObj(pd.宫闱) ? cloneJsonValue(pd.宫闱) : null;
    if (!raw || !isCourtEcologyEnabled(raw)) return;
    var lv = normalizeCourtIntensity(value);
    if (!isPlainObj(raw.设置)) raw.设置 = {};
    raw.设置.烈度 = lv;
    persistCourtEcology(raw);
    renderDrawer();
    showDrawerToast('宫闱烈度已调整为 ' + lv + ' · ' + getCourtIntensityMeta(lv).name + '。');
  }
  function buildCourtEcologyInject(raw, redactHidden) {
    var lv = getCourtIntensity(raw);
    var meta = getCourtIntensityMeta(lv);
    var favors = extractCourtFavors(raw).slice(0, 5);
    var events = extractCourtEvents(raw).filter(function (ev) { return !ev.closed; });
    var lines = [];
    lines.push('<palace_ecology_inject depth="D2">');
    lines.push('宫闱生态: 已开启｜烈度 ' + lv + '（' + meta.name + '）');
    lines.push('红线: 恩宠≠个人好感/堕落值/正式位份/实权；位份与居所只以宫殿主位/侧位为准；严禁改写人物好感与位份；主角未知的幕后事件只可暗中推进，正文不得直接剧透，也不得让主角凭空得知；不设必出事天数，高烈度也不强行写坏人物。');
    lines.push('恩宠前列（按恩宠值降序，最多5人）:');
    if (!favors.length) lines.push('- 暂无记录');
    favors.forEach(function (f, i) {
      var roster = matchCourtRoster(f.name);
      var rank = roster ? roster.rank : '未列宫籍';
      var place = roster ? (roster.palaceName + ' · ' + (roster.role === '主位' ? '主位' : '侧位')) : '未关联宫殿';
      var score = f.score === null ? '—' : String(Math.round(f.score));
      lines.push('- ' + (i + 1) + '. ' + courtPromptText(f.name, 28) + '｜' + courtPromptText(rank, 18) + '｜' + courtPromptText(place, 36) + '｜恩宠 ' + score + '｜近期事由: ' + courtPromptText(f.reason || '暂无', 72));
    });
    lines.push('在办事件（' + events.length + '项）:');
    if (!events.length) lines.push('- 暂无在办事件，可自然留白，不必强行生事');
    events.slice(0, 8).forEach(function (ev) {
      var phase = ev.phase ? ('（' + courtPromptText(ev.phase, 12) + '）') : '';
      if (ev.known) {
        lines.push('- [已禀明] ' + courtPromptText(ev.title, 32) + phase + ': ' + courtPromptText(ev.fact || '暂无详情', 120) + (ev.next ? ('；下一步: ' + courtPromptText(ev.next, 72)) : ''));
      } else if (redactHidden) {
        lines.push('- [幕后暗流] 尚有未禀明动向正在暗中推进（明细已隐去，仅随本轮供叙事模型把握；正文不得剧透或让主角未卜先知）');
      } else {
        lines.push('- [主角未知·幕后暗流，仅幕后推进，严禁向主角或正文读者剧透] ' + courtPromptText(ev.title, 32) + phase + ': ' + courtPromptText(ev.fact || '暂无详情', 120) + (ev.next ? ('；下一步: ' + courtPromptText(ev.next, 72)) : ''));
      }
    });
    lines.push('本轮推演要求: 按当前烈度 ' + lv + ' 的生态推进——' + meta.hint + ' 请只做自然铺垫与暗流推进，给玩家可介入的线索与选择；不要每轮自动加戏，不要自动改写任何数值。');
    lines.push('</palace_ecology_inject>');
    return lines.join('\n');
  }
  function buildCourtActionSentence(lv) {
    if (lv >= 3) return '我于御书房密召暗卫与尚宫，查问六宫近日异动与宫外往来，不动声色地看清各宫盘算。';
    if (lv >= 1) return '我命尚宫局呈上六宫近日请安、赏赐与侍寝记档，细察各宫动静，再决定今日往何处走动。';
    return '我忙里偷闲入后宫走走，与诸位妃嫔闲话家常，听听各宫近来的心事与难处。';
  }
  function dispatchCourtInference() {
    var pd = state.palaceData;
    if (!pd || !pd.emperorUnlocked) { showDrawerToast('尚未称帝开启皇城宫卷。'); return; }
    var raw = getCourtRaw();
    if (!isCourtEcologyEnabled(raw)) { showDrawerToast('请先开启宫闱生态，再推演宫闱动向。'); return; }
    var full = buildCourtEcologyInject(raw, false);
    var display = buildCourtEcologyInject(raw, true);
    var cmd = buildCourtActionSentence(getCourtIntensity(raw));
    dispatchPalaceStoryAction({ title: '推演宫闱动向', userInput: cmd, storyInject: full, displayInject: display });
    showDrawerToast('已将宫闱摘要挂到本轮 @D2，并填入可编辑行动句（未自动发送、未改数值）。');
  }
  function courtEmptyHtml(text) {
    return '<div class="am-court-empty">' + escHtml(text) + '</div>';
  }
  function renderCourtFavorCard(raw) {
    var favors = extractCourtFavors(raw);
    var rows = favors.length ? favors.map(function (f, i) {
      var roster = matchCourtRoster(f.name);
      var rank = roster ? roster.rank : '未列宫籍';
      var rankColor = roster ? getRankMeta(roster.rank).color : '#8b7355';
      var place = roster ? (roster.palaceName + ' · ' + (roster.role === '主位' ? '主位' : '侧位')) : '未关联宫殿主位/侧位';
      var score = f.score === null ? '—' : String(Math.round(f.score));
      var pct = f.score === null ? 0 : Math.max(0, Math.min(100, Math.round(f.score)));
      var reason = f.reason ? courtClip(f.reason, 180) : '暂无近期事由';
      return '<div class="am-favor-row">'
        + '<div class="am-favor-top"><span class="am-favor-no">' + (i + 1 < 10 ? '0' : '') + (i + 1) + '</span>'
        + '<span class="am-favor-name">' + escHtml(f.name) + '</span>'
        + '<span class="am-rank-badge" style="background:' + escHtml(rankColor) + '">' + escHtml(rank) + '</span>'
        + '<span class="am-favor-place">' + escHtml(place) + '</span>'
        + '<span class="am-favor-score"><b>' + escHtml(score) + '</b>' + (f.score === null ? '' : '<small>/100</small>') + '</span></div>'
        + '<div class="am-favor-bar" aria-hidden="true"><i style="width:' + pct + '%"></i></div>'
        + '<div class="am-favor-reason">近期事由：' + escHtml(reason) + '</div>'
        + '</div>';
    }).join('') : courtEmptyHtml('宫闱生态已开启，暂无恩宠记录。翻牌、赏赐或委以协理六宫后，可由正文与变量更新写入。');
    return '<section class="am-court-card"><div class="am-court-card-head"><h3 class="am-court-card-title">恩宠榜</h3><span class="am-court-card-sub">按恩宠值降序 · 关联真实宫籍位份</span></div>'
      + '<div class="am-court-list">' + rows + '</div></section>';
  }
  function renderCourtRelationsCard(raw) {
    var relations = extractCourtRelations(raw);
    var factions = extractCourtFactions(raw);
    var relHtml = relations.length ? relations.map(function (r) {
      return '<div class="am-relation-row">'
        + (r.pair ? '<div class="am-relation-pair">' + escHtml(r.pair) + '</div>' : '')
        + (r.surface ? '<div class="am-relation-line"><span class="am-relation-key">表面往来：</span>' + escHtml(courtClip(r.surface, 180)) + '</div>' : '')
        + (r.real ? '<div class="am-relation-line"><span class="am-relation-key">真实态度：</span>' + escHtml(courtClip(r.real, 180)) + '</div>' : '')
        + (r.note ? '<div class="am-relation-line"><span class="am-relation-key">备注：</span>' + escHtml(courtClip(r.note, 180)) + '</div>' : '')
        + '</div>';
    }).join('') : courtEmptyHtml('暂无妃嫔关系记录。');
    var facHtml = factions.length ? factions.map(function (f) {
      return '<div class="am-faction-row">'
        + '<div class="am-relation-pair">' + escHtml(f.name || '未名派系') + '</div>'
        + (f.leader ? '<div class="am-relation-line"><span class="am-relation-key">核心：</span>' + escHtml(courtClip(f.leader, 120)) + '</div>' : '')
        + (f.members ? '<div class="am-relation-line"><span class="am-relation-key">成员：</span>' + escHtml(courtClip(f.members, 180)) + '</div>' : '')
        + (f.stance ? '<div class="am-relation-line"><span class="am-relation-key">立场与诉求：</span>' + escHtml(courtClip(f.stance, 180)) + '</div>' : '')
        + '</div>';
    }).join('') : courtEmptyHtml('暂无派系记录，派系可自然形成或瓦解。');
    return '<section class="am-court-card"><div class="am-court-card-head"><h3 class="am-court-card-title">关系与派系</h3><span class="am-court-card-sub">表面往来 · 真实态度 · 自然聚散</span></div>'
      + '<div class="am-court-subhead">妃嫔关系</div><div class="am-court-list">' + relHtml + '</div>'
      + '<div class="am-court-subhead">宫闱派系</div><div class="am-court-list">' + facHtml + '</div></section>';
  }
  function renderCourtEventsCard(raw) {
    var all = extractCourtEvents(raw);
    var active = all.filter(function (ev) { return !ev.closed; });
    var hiddenCount = active.filter(function (ev) { return !ev.known; }).length;
    var rows = active.length ? active.slice(0, 24).map(function (ev) {
      var phaseHtml = ev.phase ? '<span class="am-court-tag">' + escHtml(courtClip(ev.phase, 14)) + '</span>' : '';
      if (!ev.known) {
        return '<div class="am-event-row is-hidden"><div class="am-event-top"><span class="am-event-title">尚未禀明的暗流</span><span class="am-court-tag is-hidden">幕后暗流</span>' + phaseHtml + '</div>'
          + '<div class="am-event-detail">此事主角尚未获知；待密报、人证或当场撞破后方可揭晓，此处不剧透明细。</div></div>';
      }
      return '<div class="am-event-row"><div class="am-event-top"><span class="am-event-title">' + escHtml(ev.title) + '</span><span class="am-court-tag is-known">已禀明</span>' + phaseHtml + '</div>'
        + (ev.fact ? '<div class="am-event-detail">' + escHtml(courtClip(ev.fact, 300)) + '</div>' : '')
        + (ev.next ? '<div class="am-event-detail"><span class="am-relation-key">下一步：</span>' + escHtml(courtClip(ev.next, 180)) + '</div>' : '')
        + (ev.involved ? '<div class="am-event-detail"><span class="am-relation-key">相关：</span>' + escHtml(courtClip(ev.involved, 140)) + '</div>' : '')
        + '</div>';
    }).join('') : courtEmptyHtml('暂无在办事件。可在正文中自然发生，不必强行制造事端。');
    var sub = active.length ? ('在办 ' + active.length + ' 项 · 已禀明 ' + (active.length - hiddenCount) + ' · 幕后 ' + hiddenCount) : '当前无在办事件';
    if (active.length > 24) sub += ' · 仅列前24项';
    return '<section class="am-court-card"><div class="am-court-card-head"><h3 class="am-court-card-title">在办事件</h3><span class="am-court-card-sub">' + escHtml(sub) + '</span></div>'
      + '<div class="am-court-list">' + rows + '</div></section>';
  }
  function renderCourtArchiveCard(raw) {
    var archive = extractCourtArchive(raw).slice().reverse();
    var rows = archive.length ? archive.slice(0, 30).map(function (entry) {
      return '<li class="am-archive-row"><div class="am-archive-head"><b>' + escHtml(entry.title || '宫闱实录') + '</b>'
        + (entry.time ? '<span class="am-archive-time">' + escHtml(courtClip(entry.time, 36)) + '</span>' : '') + '</div>'
        + (entry.text ? '<div class="am-archive-text">' + escHtml(courtClip(entry.text, 360)) + '</div>' : '') + '</li>';
    }).join('') : '<li class="am-archive-row">' + courtEmptyHtml('暂无宫闱实录。事件完结后会凝练记入。') + '</li>';
    return '<section class="am-court-card"><div class="am-court-card-head"><h3 class="am-court-card-title">宫闱实录</h3><span class="am-court-card-sub">事件完结后凝练归档</span></div>'
      + '<ul class="am-timeline" style="max-height:310px">' + rows + '</ul></section>';
  }
  function renderCourtEcologyHtml() {
    var raw = getCourtRaw();
    var enabled = isCourtEcologyEnabled(raw);
    var level = getCourtIntensity(raw);
    var meta = getCourtIntensityMeta(level);
    var switchHtml = '<button type="button" id="btnToggleCourtEcology" class="am-court-switch" role="switch" aria-checked="' + (enabled ? 'true' : 'false') + '">'
      + '<span class="am-court-switch-track" aria-hidden="true"><span class="am-court-switch-thumb"></span></span><span>' + (enabled ? '已开启' : '未开启') + '</span></button>';
    var levelOpts = COURT_INTENSITY_META.map(function (m) {
      return '<option value="' + m.level + '"' + (m.level === level ? ' selected' : '') + '>' + m.level + ' ' + escHtml(m.name) + '</option>';
    }).join('');
    var head = '<div class="am-court-head">'
      + '<div><div class="am-court-kicker">皇城 · 宫闱生态</div><h3 class="am-court-title">恩宠、关系与宫闱风云</h3>'
      + '<p class="am-court-desc">恩宠只记宫廷际遇，不改人物好感、堕落值与正式唐制位份；幕后未知事件只作暗线推演，不在正文直接剧透。</p></div>'
      + '<div class="am-court-controls">'
      + '<div class="am-court-field"><span>宫闱生态</span>' + switchHtml + '</div>'
      + '<label class="am-court-field"><span>烈度</span><select id="selCourtIntensity" class="am-select" aria-label="宫闱烈度"' + (enabled ? '' : ' disabled') + '>' + levelOpts + '</select></label>'
      + '<button type="button" class="am-btn is-primary am-court-infer-btn" id="btnCourtInfer"' + (enabled ? '' : ' disabled') + ' title="仅本次手动将宫闱紧凑摘要经 @D2 注入，并向聊天输入框填入一句可编辑行动句">' + ico('scroll') + '推演宫闱动向</button>'
      + '<span class="am-court-hint">仅手动触发 · 不常驻 · 每轮不自动注水<br>' + escHtml(meta.hint) + '</span>'
      + '</div></div>';
    if (!enabled) {
      var offText = raw
        ? '宫闱生态已关闭，既有恩宠、事件与实录仍保留在存档中。点击上方开关即可继续；关闭期间不读取、不推演、不注入任何宫闱内容，也不会改动宫殿、暗道与辖地。'
        : '老存档尚未启用宫闱生态。点击上方开关即可新建恩宠、关系、派系、事件与实录记录；原有宫殿、暗道与辖地原样保留，不会被覆盖。开启前不读取、不推演、不注入任何宫闱内容。';
      return '<div class="am-court-shell">' + head + '<div class="am-court-off"><strong>未开启 · 宫闱生态</strong><span>' + escHtml(offText) + '</span></div></div>';
    }
    return '<div class="am-court-shell">' + head
      + '<div class="am-court-grid">' + renderCourtFavorCard(raw) + renderCourtRelationsCard(raw) + renderCourtEventsCard(raw) + renderCourtArchiveCard(raw) + '</div>'
      + '</div>';
  }

  var state = {
    view: 'world',
    currentCityId: 'changan',
    selectedId: 'abbasid',
    activePageId: 'page-1',
    selectedPlotId: 'c-main',
    palaceSwapFrom: '',
    palaceEditing: false,
    palaceSubTab: 'overview',
    palaceAssignOpen: false,
    palaceTunnelAddOpen: false,
    lastDispatch: null,
    palaceMoreOpen: false,
    haremRosterOpen: false,
    palaceEventType: '温泉共浴与药浴小叙',
    palaceInvitees: [],
    addingPageOpen: false,
    palaceSearch: '',
    drawOpen: false,
    drawResult: null,
    highlightPlotId: '',
    crownModalOpen: false,
    modalMode: '', // '' | 'crown' | 'rename' | 'blueprint'
    confirmAction: '',
    confirmTimer: null,
    palaceData: loadPalaceData(),
    currentStat: null,
    showModern: true,
    layers: { provinces: true, canal: true, silk: true, frontier: true, assets: true },
    scale: 1,
    tx: 0,
    ty: 0,
    isExpanded: false,
    fsDrawerOpen: false,
    simAssets: { yangzhou:['淮南益丰盐号','瘦西湖画舫坞'], changan:['西市胡姬酒肆'], guangzhou:['珠江合股海舶'] },
    simEvents: { youzhou:'边市战马急涨', luoyang:'含嘉仓秋粮入库', srivijaya:'南洋香料大船集结' }
  };

  function getMinZoom() { return 0.85; }
  function getMaxZoom() {
    if (state.view !== 'world') return 6.0;
    return (vp && vp.clientWidth && vp.clientWidth < 640) ? 24.0 : 16.0;
  }

  var vp = doc.getElementById('amViewport');

  // ===== V1.7.34 盛唐古卷 3.3 全球高精矢量引擎（自托管 jsDelivr 双链 + 占领变色 + 算路启程） =====
  var V3_ASSET_BASES = [
    'https://gcore.jsdelivr.net/gh/yizichen123/shenhaojiaoben@v1.8.8/ancient-atlas/assets/',
    'https://testingcf.jsdelivr.net/gh/yizichen123/shenhaojiaoben@v1.8.8/ancient-atlas/assets/'
  ];
  var v3 = {
    ready: false, loading: false, extent: 4096,
    scale: 1, cx: 2048, cy: 1863.68,
    selected: null, currentPlace: null,
    places: [], byId: new Map(), adj: new Map(), prefPaths: {}, regionMap: {},
    map: null, relief: [], catalogue: [], overviewLabels: [], neutralRegions: new Set(),
    occupiedLands: new Map(), occupiedG: null, factionName: '大晟天朝', travelTier: 'carriage',
    mountedTiles: new Map(), mountedRelief: new Map(), iconNodes: new Map(),
    chart: null, defs: null, antiqueG: null, canalEl: null, silkLandEl: null, silkSeaEl: null,
    roadsG: null, prefEl: null, riversEl: null, areasG: null, routeHiEl: null, marksG: null, ringEl: null, labelsG: null,
    drag: null, raf: 0, previewTx: 0, previewTy: 0, previewScale: 1, commitTimer: 0, pointers: new Map(), gesture: null, lastTapAt: 0, lastTapX: 0, lastTapY: 0, size: { w: 0, h: 0 }, rect: null, left: 0, top: 0, visibleW: 4096, visibleH: 4096, unit: 1
  };
  var V3_ALIASES = new Map([
    ['长安','西京长安'],['西安','西京长安'],['京师','西京长安'],
    ['洛阳','东都洛阳'],['太原','北都太原'],['北京','幽州（范阳）'],['顺天','幽州（范阳）'],
    ['南京','金陵（润州）'],['应天','金陵（润州）'],['开封','汴州'],
    ['成都','益州（成都）'],['武昌','鄂州（武昌）'],['武汉','鄂州（武昌）'],['长沙','潭州（长沙）'],['拉萨','逻些（吐蕃）'],
    ['君士坦丁堡','君士坦丁堡'],['伊斯坦布尔','君士坦丁堡'],['拂菻','君士坦丁堡'],
    ['拜占庭','君士坦丁堡'],['东罗马','君士坦丁堡'],['巴黎','巴黎'],['罗马','罗马'],['伦敦','伦敦']
  ]);
  var V3_COUNTRY_MODERN = {
    '大晟':'中国盛唐','拂菻（东罗马）':'土耳其·希腊','大食 · 波斯':'伊朗·伊拉克','大食 · 汉志':'沙特阿拉伯',
    '大食 · 埃及':'埃及','大食 · 北非':'利比亚·突尼斯','大食 · 极西':'摩洛哥','白衣大食 · 伊比利亚':'西班牙·葡萄牙',
    '法兰克帝国':'德国·中欧','法兰克王国':'法国','盎格鲁诸邦':'英国','北欧维京（北海）':'挪威·丹麦',
    '北欧维京（东海）':'瑞典','西斯拉夫诸部':'波兰·立陶宛','东欧斯拉夫':'俄罗斯','可萨汗国':'克里米亚·南俄',
    '吐蕃帝国':'青藏高原','回纥汗国':'蒙古高原','安西四镇':'新疆南疆','北庭 · 葛逻禄':'新疆北疆',
    '昭武九姓 · 突骑施':'中亚哈萨克','昭武 · 安国':'乌兹别克','天竺诸邦':'印度','东瀛（扶桑）':'日本',
    '新罗':'朝鲜半岛','靺鞨 · 渤海':'中国东北','安南都护府':'越南北部','真腊':'柬埔寨',
    '室利佛逝':'印尼苏门答腊·马来','诃陵 · 爪哇':'印尼爪哇','骠国':'缅甸','堕罗钵底':'泰国',
    '流求':'琉球群岛','阿克苏姆':'埃塞俄比亚','扶桑极东荒陆':'北美洲','南溟绝域山国':'南美洲','南溟大荒陆':'大洋洲'
  };
  var V3_CITY_MODERN = {
    '君士坦丁堡':'伊斯坦布尔','巴格达':'伊拉克巴格达','大马士革':'叙利亚大马士革','伊斯法罕':'伊朗伊斯法罕',
    '撒马尔罕':'乌兹别克撒马尔罕','布哈拉':'乌兹别克布哈拉','巴黎':'法国巴黎','罗马':'意大利罗马',
    '伦敦':'英国伦敦','威尼斯':'意大利威尼斯','麦加':'沙特麦加','开罗':'埃及开罗'
  };
  var V3_SILK_LAND = [
    [[108.94,34.26],[105.7,34.6],[102.6,37.9],[98.5,39.8],[94.66,40.14],[89.2,42.95],[82.96,41.72],[75.99,39.47],[66.96,39.65],[62.19,37.66],[58.79,36.21],[51.4,35.7],[44.36,33.31],[36.29,33.51],[32.8,39.9],[28.97,41.01],[22.9,40.6],[12.5,41.9],[4.8,45.7],[2.35,48.86]],
    [[94.66,40.14],[88.0,39.0],[79.92,37.11],[75.99,39.47]],
    [[89.2,42.95],[87.6,43.8],[75.3,42.84],[66.96,39.65]],
    [[66.96,39.65],[69.2,34.5],[74.3,31.5],[77.21,28.61],[85.14,25.59]],
    [[108.94,34.26],[101.8,36.6],[91.1,29.65],[85.3,27.7],[85.14,25.59]],
    [[28.97,41.01],[30.52,50.45],[31.27,58.52],[18.0,59.3],[10.0,55.0]]
  ];
  var V3_SILK_SEA = [
    [[120.76,37.81],[126.9,37.4],[129.2,35.8],[130.5,33.6],[135.8,34.69]],
    [[121.55,29.87],[126.5,31.2],[130.5,33.6]],
    [[121.55,29.87],[119.8,26.0],[118.6,24.8],[113.26,23.12],[108.5,18.0],[109.5,12.5],[105.0,8.5],[103.8,1.3],[104.8,-2.8]],
    [[103.8,1.3],[98.0,5.5],[88.0,8.0],[80.0,6.8],[76.0,9.8],[72.8,18.9],[64.0,24.5],[56.5,26.5],[50.0,29.5]],
    [[76.0,9.8],[60.0,14.5],[45.0,12.8],[43.3,12.6],[39.0,21.5],[32.5,29.9],[29.92,31.20],[26.0,36.5],[28.97,41.01]],
    [[29.92,31.20],[21.0,35.5],[15.5,38.0],[12.5,41.9],[12.3,45.4]],
    [[12.5,41.9],[4.0,40.0],[-5.0,36.2]]
  ];
  var V3_CANAL = [
    [[116.39,39.91],[117.2,39.1],[116.0,37.5],[114.5,35.8],[112.45,34.62],[114.35,34.79],[117.2,33.6],[119.4,32.39],[118.78,32.05],[120.6,31.3],[120.15,30.27]]
  ];
  function v3AntiqueColor(hex) {
    var m = String(hex || '').trim().match(/^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i);
    if (!m) return hex || '#cbb992';
    var r = parseInt(m[1], 16), g = parseInt(m[2], 16), b = parseInt(m[3], 16);
    var lum = 0.299 * r + 0.587 * g + 0.114 * b;
    // 适度降饱和 + 38% 混入宣纸暖底 rgb(235, 222, 188) = 零 GPU 开销矿物质古画色
    r = r * 0.68 + lum * 0.32; g = g * 0.68 + lum * 0.32; b = b * 0.68 + lum * 0.32;
    r = Math.round(r * 0.62 + 235 * 0.38);
    g = Math.round(g * 0.62 + 222 * 0.38);
    b = Math.round(b * 0.62 + 188 * 0.38);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }
  function v3ApplyPreviewTransform() {
    if (!v3.chart) return;
    v3.chart.style.transform = 'translate3d(' + v3.previewTx.toFixed(2) + 'px,' + v3.previewTy.toFixed(2) + 'px,0) scale(' + v3.previewScale.toFixed(5) + ')';
  }
  function v3ClearPreviewTransform() {
    v3.previewTx = 0; v3.previewTy = 0; v3.previewScale = 1;
    if (v3.chart) v3.chart.style.transform = '';
  }
  function v3CommitPreview(skipPaint) {
    if (v3.commitTimer) { win.clearTimeout(v3.commitTimer); v3.commitTimer = 0; }
    var ds = v3.previewScale || 1, tx = v3.previewTx || 0, ty = v3.previewTy || 0;
    if (ds !== 1 || tx !== 0 || ty !== 0) {
      var szW = (v3.size && v3.size.w) || 800, szH = (v3.size && v3.size.h) || 500;
      var targetScale = Math.max(1, Math.min(64, v3.scale * ds));
      var actDs = targetScale / Math.max(0.001, v3.scale);
      v3.cx = v3.left + ((szW / 2 - tx) / actDs) * v3.unit;
      v3.cy = v3.top + ((szH / 2 - ty) / actDs) * v3.unit;
      v3.scale = targetScale;
      v3ClearPreviewTransform();
      if (!skipPaint) v3Paint();
    } else if (!skipPaint && v3.chart && v3.chart.style.transform) {
      v3ClearPreviewTransform();
    }
  }
  function v3ScheduleCommit(delayMs) {
    if (v3.commitTimer) win.clearTimeout(v3.commitTimer);
    v3.commitTimer = win.setTimeout(function () {
      v3.commitTimer = 0;
      v3CommitPreview(false);
    }, delayMs == null ? 90 : delayMs);
  }
  function v3Project(pos) {
    var lon = pos[0], lat = pos[1], ext = v3.extent;
    return [
      (lon + 180) * ext / 360,
      (1 - Math.asinh(Math.tan(Math.max(-85.05, Math.min(85.05, lat)) * Math.PI / 180)) / Math.PI) * ext / 2
    ];
  }
  function v3HaversineKm(a, b) {
    var toRad = function (d) { return d * Math.PI / 180; };
    var dLat = toRad(b[1] - a[1]), dLon = toRad(b[0] - a[0]);
    var s = Math.pow(Math.sin(dLat / 2), 2) + Math.cos(toRad(a[1])) * Math.cos(toRad(b[1])) * Math.pow(Math.sin(dLon / 2), 2);
    return 6371 * 2 * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
  }
  function v3SmoothPath(coordsList) {
    return coordsList.map(function (pts) {
      var xy = pts.map(v3Project);
      var d = 'M' + xy[0][0].toFixed(1) + ' ' + xy[0][1].toFixed(1);
      for (var i = 1; i < xy.length - 1; i++) {
        var mx = ((xy[i][0] + xy[i + 1][0]) / 2).toFixed(1);
        var my = ((xy[i][1] + xy[i + 1][1]) / 2).toFixed(1);
        d += ' Q' + xy[i][0].toFixed(1) + ' ' + xy[i][1].toFixed(1) + ' ' + mx + ' ' + my;
      }
      var last = xy[xy.length - 1];
      return d + ' L' + last[0].toFixed(1) + ' ' + last[1].toFixed(1);
    }).join(' ');
  }
  function v3Svg(tag, attrs) {
    var el = doc.createElementNS('http://www.w3.org/2000/svg', tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { el.setAttribute(k, attrs[k]); });
    for (var i = 2; i < arguments.length; i++) if (arguments[i]) el.appendChild(arguments[i]);
    return el;
  }
  function v3CalcShortest(fromId, toId) {
    if (!fromId || !toId || fromId === toId) return null;
    var dist = new Map([[fromId, 0]]), prev = new Map(), vis = new Set();
    while (true) {
      var u = null, best = Infinity;
      dist.forEach(function (d, k) { if (!vis.has(k) && d < best) { best = d; u = k; } });
      if (!u || u === toId) break;
      vis.add(u);
      (v3.adj.get(u) || []).forEach(function (e) {
        if (vis.has(e.to)) return;
        var nd = best + e.km;
        if (nd < (dist.has(e.to) ? dist.get(e.to) : Infinity)) {
          dist.set(e.to, nd);
          prev.set(e.to, { from: u, edge: e });
        }
      });
    }
    if (!prev.has(toId)) return null;
    var ids = [], paths = [], cur = toId;
    while (cur && cur !== fromId) {
      ids.unshift(cur);
      var step = prev.get(cur);
      paths.unshift(step.edge.path);
      cur = step.from;
    }
    ids.unshift(fromId);
    var li = Math.round(dist.get(toId) * 2);
    var minD = Math.max(1, Math.round(li / 280));
    var maxD = Math.max(minD + 1, Math.round(li / 120));
    var silver = Math.max(2, Math.round(li / 180 * 1.6));
    return { ids: ids, paths: paths, li: li, minDays: minD, maxDays: maxD, silver: silver };
  }
  function v3GetLandKey(row) {
    if (!row) return null;
    if (row.group === '府州') return (v3.regionMap[row.region] || row.region) + '/' + row.name;
    if (row.group === '道州地区') return row.name;
    if (row.place) {
      var reg = row.place.region, orig = row.place.original || row.place.name;
      var keys = Object.keys(v3.prefPaths);
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i];
        if (k.indexOf(reg + '/') === 0 && (k.endsWith('/' + orig) || k.endsWith('/' + orig + '府') || k.endsWith('/' + row.place.name))) return k;
      }
      return reg;
    }
    return null;
  }
  var V3_TERRITORY_ALIASES = {
    '大晟':'大晟','大唐':'大晟','中原':'大晟','大晟天朝':'大晟','中国':'大晟',
    '东瀛':'东瀛（扶桑）','日本':'东瀛（扶桑）','扶桑':'东瀛（扶桑）','倭国':'东瀛（扶桑）',
    '新罗':'新罗','朝鲜':'新罗','高丽':'新罗','半岛':'新罗',
    '吐蕃':'吐蕃帝国','西藏':'吐蕃帝国','乌思藏':'吐蕃帝国',
    '拂菻':'拂菻（东罗马）','东罗马':'拂菻（东罗马）','拜占庭':'拂菻（东罗马）','奥斯曼':'拂菻（东罗马）',
    '波斯':'大食 · 波斯','大食':'大食 · 波斯','阿拉伯':'大食 · 波斯',
    '法兰克':'法兰克帝国','西欧':'法兰克帝国','法国':'法兰克王国','德国':'法兰克帝国',
    '北欧':'北欧维京（北海）','维京':'北欧维京（北海）','瑞典':'北欧维京（东海）',
    '英国':'盎格鲁诸邦','不列颠':'盎格鲁诸邦','西班牙':'白衣大食 · 伊比利亚',
    '天竺':'天竺诸邦','印度':'天竺诸邦','回纥':'回纥汗国','回鹘':'回纥汗国','漠北':'回纥汗国',
    '安西':'安西四镇','西域':'安西四镇','北庭':'北庭 · 葛逻禄','突厥':'突厥 · 阴山',
    '安南':'安南都护府','交趾':'安南都护府','越南':'安南都护府',
    '流求':'流求','琉球':'流求','室利佛逝':'室利佛逝','南洋':'室利佛逝','真腊':'真腊','高棉':'真腊',
    '靺鞨':'靺鞨 · 渤海','渤海':'靺鞨 · 渤海','契丹':'契丹诸部','南诏':'南诏 · 剑南'
  };
  function v3ResolveTerritoryPaths(rawKey, prefSegs) {
    var out = [];
    if (!rawKey || !v3.map) return out;
    var k = String(rawKey).trim();
    if (!k) return out;
    var canonCountry = V3_TERRITORY_ALIASES[k] || k;
    // 1) 优先整国匹配（如“大晟”“东瀛”“新罗”“吐蕃”“拂菻”→展开该国全部多边形）
    var countryRows = v3.map.borders.filter(function (r) {
      return r.country && (r.country === canonCountry || r.country === k || r.country.indexOf(k) === 0);
    });
    if (countryRows.length) {
      countryRows.forEach(function (r) { if (r.path) out.push({ label: r.country + ' · ' + r.name, d: r.path }); });
      return out;
    }
    // 2) 精确府州匹配（234府州）
    var span = v3.prefPaths[k];
    if (span) {
      var dPref = prefSegs.slice(span[0], span[0] + span[1]).join('');
      if (dPref) return [{ label: k, d: dPref }];
    }
    // 3) 单个道州/地区匹配（194地区）
    var bRow = v3.map.borders.find(function (r) { return r.name === k || r.name === canonCountry || (k.length >= 2 && r.name && r.name.indexOf(k) >= 0); });
    if (bRow && bRow.path) return [{ label: bRow.name, d: bRow.path }];
    // 4) 按247城反查所属府州或道州
    var pl = v3.places.find(function (p) { return p.name === k || p.original === k || (k.length >= 2 && p.name.indexOf(k) >= 0); });
    if (pl) {
      var lk = v3GetLandKey({ place: pl });
      if (lk && lk !== k) return v3ResolveTerritoryPaths(lk, prefSegs);
    }
    return out;
  }
  function v3ApplyTerritoryFromStat(stat) {
    if (!stat || typeof stat !== 'object') return;
    v3._pendingStat = stat;
    var pal = (stat.皇城后宫 && typeof stat.皇城后宫 === 'object') ? stat.皇城后宫 : {};
    var dynName = String(pal.国号帝号 || '').trim();
    v3.factionName = dynName || '大晟天朝';
    v3.occupiedLands.clear();
    var addEntries = function (src) {
      if (!src) return;
      if (typeof src === 'string') {
        src.split(/[、,，;；\n]+/).forEach(function (t) { var c = t.trim(); if (c) v3.occupiedLands.set(c, v3.factionName); });
      } else if (Array.isArray(src)) {
        src.forEach(function (it) {
          if (typeof it === 'string' && it.trim()) v3.occupiedLands.set(it.trim(), v3.factionName);
          else if (it && typeof it === 'object') {
            var nm = String(it.地名 || it.国名 || it.名称 || it.name || '').trim();
            if (nm) v3.occupiedLands.set(nm, String(it.归属 || it.势力 || v3.factionName).trim() || v3.factionName);
          }
        });
      } else if (typeof src === 'object') {
        Object.keys(src).forEach(function (lk) {
          var val = src[lk];
          if (!lk || val === false || val == null || val === '') return;
          v3.occupiedLands.set(lk.trim(), val === true ? v3.factionName : String(val).trim() || v3.factionName);
        });
      }
    };
    addEntries(stat.占领辖地);
    if (stat.自立势力 && stat.自立势力.辖地) addEntries(stat.自立势力.辖地);
    if (pal.辖地 || pal.占领辖地 || pal.版图 || pal.领土) addEntries(pal.辖地 || pal.占领辖地 || pal.版图 || pal.领土);

    // 正文称帝自动兜底：主角为皇帝/天子/女帝或已称帝时，自动点亮当前所属国家全境版图
    var uObj = (stat.user && typeof stat.user === 'object') ? stat.user : {};
    var uRoleTxt = [uObj.身份, uObj.称号, uObj.职业, uObj.官职, uObj.头衔, dynName].filter(Boolean).join(' ');
    var isEmperor = !!(pal.已称帝 || (state.palaceData && state.palaceData.emperorUnlocked) || /皇帝|天子|女帝|圣上|陛下|大晟帝|开国君主|太上皇|登基/.test(uRoleTxt));
    if (isEmperor) {
      var homeCountry = (v3.currentPlace && v3.currentPlace.country) ? v3.currentPlace.country : '大晟';
      var hasHome = false;
      v3.occupiedLands.forEach(function (_, k) {
        if ((V3_TERRITORY_ALIASES[k] || k) === homeCountry) hasHome = true;
      });
      if (!hasHome) v3.occupiedLands.set(homeCountry, v3.factionName);
    }

    if (!state.manualCityPicked && v3.ready && v3.places.length) {
      var ls = String(uObj.位置 || uObj.location || stat.地点 || stat.location || '');
      if (ls) {
        var bp = null, bl = 0;
        v3.places.forEach(function (p) {
          [p.name, p.original].forEach(function (nm) { if (nm && ls.indexOf(nm) >= 0 && nm.length > bl) { bp = p; bl = nm.length; } });
        });
        if (bp) { v3.currentPlace = bp; if (simSelect) simSelect.value = bp.id; }
      }
    }
    if (v3.ready) { v3RenderOccupied(); v3RenderRecord(); }
  }
  function v3RenderOccupied() {
    if (!v3.occupiedG || !v3.map) return;
    while (v3.occupiedG.firstChild) v3.occupiedG.removeChild(v3.occupiedG.firstChild);
    var banner = doc.getElementById('amV3FactionBanner');
    var prefSegs = (v3.map.prefectureBorders && v3.map.prefectureBorders.match(/M[^M]*/g)) || [];
    var ownNames = [];
    var seenD = Object.create(null);
    v3.occupiedLands.forEach(function (owner, land) {
      var items = v3ResolveTerritoryPaths(land, prefSegs);
      if (!items.length) return;
      var fill = owner === v3.factionName ? '#a6261c' : ((v3.map.borders.find(function (r) { return r.country === owner; }) || {}).color || '#8a7a60');
      items.forEach(function (it) {
        if (!it.d || seenD[it.d]) return;
        seenD[it.d] = 1;
        var ttl = v3Svg('title'); ttl.textContent = it.label + ' · 归属：' + owner;
        v3.occupiedG.appendChild(v3Svg('path', { d: it.d, fill: fill, stroke: '#6e140e', 'stroke-width': '0.8', 'vector-effect': 'non-scaling-stroke', 'data-territory': land }, ttl));
      });
      if (owner === v3.factionName) ownNames.push(land + (items.length > 1 ? '（全境）' : ''));
    });
    if (banner) {
      if (ownNames.length > 0 && state.view === 'world') {
        banner.innerHTML = '<span><b style="color:var(--am-accent)">⚑ ' + escHtml(v3.factionName) + ' · 吾朝直辖/占领疆域：' + ownNames.length + ' 处</b>（' + escHtml(ownNames.slice(0, 5).join('、')) + (ownNames.length > 5 ? ' 等' : '') + '）</span>'
          + '<button type="button" class="am-btn" style="min-height:24px;padding:1px 8px;font-size:11px" id="amV3ClearOcc">清空占领</button>';
        banner.hidden = false;
        var clBtn = doc.getElementById('amV3ClearOcc');
        if (clBtn) clBtn.onclick = function () { v3.occupiedLands.clear(); v3RenderOccupied(); v3RenderRecord(); renderDrawer(); v3Paint(); };
      } else {
        banner.hidden = true;
      }
    }
  }
  var V3_TRAVEL_TIERS = [
    { id: 'frugal',   name: '简行搭船', minSpd: 60,  maxSpd: 75,  ratePer100Li: 0.03, dailyPerDay: 0.04, desc: '孤身微服、拼客船驴车、宿通铺食粗粮' },
    { id: 'rider',    name: '轻骑疾行', minSpd: 120, maxSpd: 160, ratePer100Li: 0.16, dailyPerDay: 0.16, desc: '租乘良马轻装赶路、宿独间食酒肉' },
    { id: 'carriage', name: '香车护院', minSpd: 80,  maxSpd: 100, ratePer100Li: 0.45, dailyPerDay: 1.80, desc: '华盖香车/包舱楼船、4~6名镖师侍从、上房体面席' },
    { id: 'relay',    name: '急驿换马', minSpd: 260, maxSpd: 360, ratePer100Li: 1.80, dailyPerDay: 2.50, desc: '凭勘合或重金雇私驿接力良马、昼夜换马疾驰' },
    { id: 'imperial', name: '豪奢仪仗', empName: '帝王巡幸', minSpd: 75, maxSpd: 95, ratePer100Li: 3.20, dailyPerDay: 18.0, desc: '雕金六马御辇/三层画舫、亲卫乐伎随行、包场豪宴' }
  ];
  function v3FormatSilver(val) {
    var v = Number(val) || 0;
    if (v < 1) return Math.max(10, Math.round(v * 1000)) + ' 文';
    if (v < 10) return (Math.round(v * 10) / 10) + ' 两官银';
    return Math.round(v) + ' 两官银';
  }
  function v3EstimateTravel(route, destPlace, tierId) {
    if (!route) return null;
    var tid = tierId || v3.travelTier || 'carriage';
    var tier = V3_TRAVEL_TIERS.find(function (t) { return t.id === tid; }) || V3_TRAVEL_TIERS[2];
    var isEmperor = !!(v3.occupiedLands.size && /帝|圣上|陛下|天朝|贞观|开元/.test(v3.factionName));
    var tierLabel = (tier.id === 'imperial' && isEmperor && tier.empName) ? tier.empName : tier.name;
    var li = route.li || 100;
    var minDays = Math.max(1, Math.round(li / tier.maxSpd));
    var maxDays = Math.max(minDays + 1, Math.round(li / tier.minSpd));
    var avgDays = (minDays + maxDays) / 2;
    var isForeign = !!(destPlace && destPlace.country && destPlace.country !== '大晟');
    var isCanalEast = !!(destPlace && destPlace.country === '大晟' && /江南|淮南|浙江|福建|岭南|山南东/.test(String(destPlace.region || '')));
    var transportFactor = isCanalEast ? 0.85 : 1.0;
    var fare = (li / 100) * tier.ratePer100Li * transportFactor;
    var dailyCost = avgDays * tier.dailyPerDay;
    var riskCost = isForeign ? (fare + dailyCost) * 0.35 : (destPlace && destPlace.port ? fare * 0.12 : 0);
    var total = fare + dailyCost + riskCost;
    return {
      tier: tier,
      tierLabel: tierLabel,
      li: li,
      minDays: minDays,
      maxDays: maxDays,
      fare: fare,
      dailyCost: dailyCost,
      riskCost: riskCost,
      total: total,
      totalText: v3FormatSilver(total),
      fareText: v3FormatSilver(fare),
      dailyText: v3FormatSilver(dailyCost),
      riskText: riskCost > 0 ? v3FormatSilver(riskCost) : '无',
      isForeign: isForeign,
      isCanalEast: isCanalEast
    };
  }
  function v3BuildTierPillsHtml() {
    var curTier = v3.travelTier || 'carriage';
    var isEmperor = !!(v3.occupiedLands.size && /帝|圣上|陛下|天朝|贞观|开元/.test(v3.factionName));
    return '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:4px;margin-bottom:5px"><span style="font-size:11px;color:var(--am-ink-sec);font-weight:700">出行规格：</span>'
      + V3_TRAVEL_TIERS.map(function (t) {
        var nm = (t.id === 'imperial' && isEmperor && t.empName) ? t.empName : t.name;
        var on = t.id === curTier;
        return '<button type="button" class="am-btn ' + (on ? 'is-primary' : '') + '" style="min-height:24px;padding:1px 8px;font-size:11px" data-v3tier="' + t.id + '" title="' + escHtml(t.desc) + '">' + escHtml(nm) + '</button>';
      }).join('') + '</div>';
  }
  function v3RenderRecord() {
    var bar = doc.getElementById('amV3RecordBar');
    if (!bar) return;
    if (state.view !== 'world' || !v3.selected || !v3.ready) {
      bar.hidden = true;
      if (v3.routeHiEl) v3.routeHiEl.setAttribute('d', '');
      return;
    }
    var sel = v3.selected, p = sel.place, cur = v3.currentPlace;
    var route = (p && cur && p.id !== cur.id) ? v3CalcShortest(cur.id, p.id) : null;
    var est = route ? v3EstimateTravel(route, p, v3.travelTier) : null;
    if (v3.routeHiEl) v3.routeHiEl.setAttribute('d', route ? route.paths.join('') : '');
    var lKey = v3GetLandKey(sel);
    var isOwned = !!(lKey && v3.occupiedLands.get(lKey) === v3.factionName);
    var ownerTag = lKey ? (' · 归属：' + (v3.occupiedLands.get(lKey) || (p ? p.country : sel.region) || '未定')) : '';
    var meta = p
      ? [p.country, p.region, p.kind, p.port ? '海贸大港' : '', (p.original && p.name.indexOf(p.original) < 0) ? ('今' + p.original) : ''].filter(Boolean).join(' · ')
      : [sel.group, sel.region].filter(Boolean).join(' · ');
    var routeHtml = est
      ? '<div style="font-size:12px;padding:6px 9px;border-radius:3px;background:var(--am-card);border:1px solid var(--am-border-soft)">'
        + v3BuildTierPillsHtml()
        + '<div><b>御批行迹（' + escHtml(est.tierLabel) + ' · 自 ' + escHtml(cur.name) + '）：</b>约 <b>' + est.li + '</b> 里 · 预计 <b>' + est.minDays + '~' + est.maxDays + ' 日</b> · 总盘缠约 <b style="color:var(--am-accent)">' + escHtml(est.totalText) + '</b></div>'
        + '<div style="font-size:11px;color:var(--am-ink-sec);margin-top:2px">明细：车马船资 ' + escHtml(est.fareText) + (est.isCanalEast ? '(水运85折)' : '') + ' ＋ 沿途食宿人工 ' + escHtml(est.dailyText) + (est.riskCost > 0 ? (' ＋ 关津险资 ' + escHtml(est.riskText)) : '') + ' · 途经 ' + escHtml(route.ids.map(function (id) { return (v3.byId.get(id) || {}).name || id; }).slice(0, 6).join(' → ')) + (route.ids.length > 6 ? ' …' : '') + '</div>'
        + '</div>'
      : (p && cur && p.id === cur.id ? '<div style="font-size:12px;padding:5px 9px;border-radius:3px;background:var(--am-card);border:1px solid var(--am-border-soft)">⚑ <b>吾身当前驻跸之地</b></div>' : '');
    var conns = p
      ? (v3.adj.get(p.id) || []).map(function (e) { return { place: v3.byId.get(e.to), km: e.km }; })
      : (sel.places || []).slice(0, 10).map(function (pl) { return { place: pl, km: 0 }; });
    var connHtml = conns.length
      ? '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:5px;font-size:11.5px;color:var(--am-ink-sec)"><span>' + (p ? '驿道通往：' : '境内重镇：') + '</span>'
        + conns.map(function (c) { return '<button type="button" class="am-btn" style="min-height:24px;padding:1px 7px;font-size:11px" data-v3jump-id="' + escHtml(c.place.id) + '">' + escHtml(c.place.name) + (c.km ? ' (' + (c.km * 2) + '里)' : '') + '</button>'; }).join('') + '</div>'
      : '';
    bar.innerHTML =
      '<div style="display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:6px 10px">'
        + '<div><b style="font-family:var(--font-serif);font-size:15.5px;color:var(--am-accent)">' + escHtml(sel.name) + '</b> <span style="font-size:11.5px;color:var(--am-ink-sec)">' + escHtml(meta + ownerTag) + '</span></div>'
        + '<div class="bar-grp">'
          + (lKey ? '<button type="button" class="am-btn ' + (isOwned ? '' : 'is-primary') + '" style="min-height:26px;padding:2px 8px;font-size:11.5px" id="amV3OccupyBtn">' + (isOwned ? '× 撤出辖地' : '⚑ 占领变色') + '</button>' : '')
          + (p && cur && p.id !== cur.id ? '<button type="button" class="am-btn is-primary" style="min-height:26px;padding:2px 9px;font-size:11.5px" id="amV3TravelBtn">✦ 启程赴此</button>' : '')
          + '<button type="button" class="am-btn" style="min-height:26px;padding:1px 7px" id="amV3CloseRec">×</button>'
        + '</div>'
      + '</div>'
      + routeHtml
      + (p && p.seas && p.seas.length ? '<div style="font-size:11.5px;color:var(--am-ink-sec)">临近海域：' + escHtml(p.seas.join('、')) + '</div>' : '')
      + connHtml;
    bar.hidden = false;
    var occBtn = doc.getElementById('amV3OccupyBtn');
    if (occBtn && lKey) occBtn.onclick = function () {
      if (v3.occupiedLands.get(lKey) === v3.factionName) v3.occupiedLands.delete(lKey);
      else v3.occupiedLands.set(lKey, v3.factionName);
      v3RenderOccupied(); v3RenderRecord(); v3Paint();
    };
    var trBtn = doc.getElementById('amV3TravelBtn');
    if (trBtn && p && cur) trBtn.onclick = function () {
      v3DispatchTravel(p, route);
    };
    var clBtn = doc.getElementById('amV3CloseRec');
    if (clBtn) clBtn.onclick = function () { v3.selected = null; v3RenderRecord(); renderDrawer(); v3Paint(); };
  }
  function v3FindLegacyNode(p) {
    if (!p) return null;
    var names = [p.name, p.original].filter(Boolean);
    for (var i = 0; i < NODES.length; i++) {
      var nd = NODES[i];
      for (var j = 0; j < names.length; j++) {
        if (nd.short === names[j] || nd.name === names[j] || (nd.modern && nd.modern.indexOf(names[j]) >= 0) || (names[j].indexOf(nd.short) >= 0 && nd.short.length >= 2)) return nd;
      }
    }
    return null;
  }
  function v3DispatchTravel(destPlace, route) {
    var cur = v3.currentPlace;
    if (!destPlace || !cur || destPlace.id === cur.id) return;
    var rt = route || v3CalcShortest(cur.id, destPlace.id);
    var est = rt ? v3EstimateTravel(rt, destPlace, v3.travelTier) : null;
    var isOverseas = destPlace.country && destPlace.country !== '大晟';
    var modTxt = (destPlace.original && destPlace.name.indexOf(destPlace.original) < 0) ? ('（今' + destPlace.original + '）') : '';
    var routeNames = rt ? rt.ids.map(function (id) { return (v3.byId.get(id) || {}).name || id; }).join(' → ') : (cur.name + ' → ' + destPlace.name);
    var tierClause = est ? ('按【' + est.tierLabel + '（' + est.tier.desc + '）】规制') : '';
    var goCmd = '我决定' + tierClause + '，自【' + cur.name + '】' + (isOverseas ? '启程远行前往域外【' : '启程前往【') + destPlace.name + modTxt + '】'
      + (est ? ('，沿「' + routeNames + '」而行（全程约 ' + est.li + ' 里，需 ' + est.minDays + '~' + est.maxDays + ' 日，备盘缠约 ' + est.totalText + '，请按此出行规格与古朝实际水陆时差推进，勿瞬移抵达）。') : '，请按古朝实际水陆时差推进。');
    var leg = v3FindLegacyNode(destPlace);
    var trInj = '<atlas_travel_inject depth="D2">\n出发地: ' + cur.name + '\n目的地: ' + destPlace.name + modTxt + ' · ' + [destPlace.country, destPlace.region].filter(Boolean).join(' · ') + '\n'
      + (est ? ('出行等级: ' + est.tierLabel + '（' + est.tier.desc + '）\n路线与耗时: ' + routeNames + '（约 ' + est.li + ' 里 · 需 ' + est.minDays + '~' + est.maxDays + ' 日）\n旅费盘缠: 总计约 ' + est.totalText + '（车马船资 ' + est.fareText + ' + 沿途食宿人工 ' + est.dailyText + (est.riskCost > 0 ? ' + 关津险资 ' + est.riskText : '') + '）\n') : '')
      + (leg && leg.specialty ? ('当地特产与风物: ' + leg.specialty + '\n') : '')
      + '要求: 请结合所选出行排场描写整顿车马/登舟启行与沿途水陆风物，严禁一笔瞬移抵达。\n</atlas_travel_inject>';
    dispatchPalaceStoryAction({ title: est ? (est.tierLabel + ' · 赴【' + destPlace.name + '】') : ('启程前往【' + destPlace.name + '】'), userInput: goCmd, storyInject: trInj });
  }
  function v3SyncTiles(srcList, grid, minZoom, layer, mounted) {
    var s = v3.extent / grid;
    for (var i = 0; i < srcList.length; i++) {
      var tile = srcList[i], x = tile.x * s, y = tile.y * s;
      var need = v3.scale >= minZoom && x + s > v3.left && x < v3.left + v3.visibleW && y + s > v3.top && y < v3.top + v3.visibleH;
      if (need && !mounted.has(tile)) {
        var im = v3Svg('image', { x: x, y: y, width: s, height: s, href: tile.src });
        layer.appendChild(im); mounted.set(tile, im);
      } else if (!need && mounted.has(tile)) {
        mounted.get(tile).remove(); mounted.delete(tile);
      }
    }
  }
  function v3Paint() {
    if (v3.raf) { win.cancelAnimationFrame(v3.raf); v3.raf = 0; }
    if (!v3.ready || !v3.chart || state.view !== 'world') return;
    if (!v3.size || !v3.size.w || !v3.size.h) {
      var r0 = v3.chart.getBoundingClientRect();
      if (!r0.width || !r0.height) return;
      v3.rect = r0;
      v3.size = { w: r0.width, h: r0.height };
    }
    v3.visibleW = v3.extent / v3.scale;
    v3.visibleH = v3.visibleW * v3.size.h / v3.size.w;
    v3.unit = v3.visibleW / v3.size.w;
    v3.cx = Math.max(v3.visibleW / 2, Math.min(v3.extent - v3.visibleW / 2, v3.cx));
    v3.cy = v3.visibleH >= v3.extent ? v3.extent / 2 : Math.max(v3.visibleH / 2, Math.min(v3.extent - v3.visibleH / 2, v3.cy));
    v3.left = v3.cx - v3.visibleW / 2;
    v3.top = v3.cy - v3.visibleH / 2;
    v3.chart.setAttribute('viewBox', [v3.left, v3.top, v3.visibleW, v3.visibleH].join(' '));
    var badgeEl = doc.getElementById('amV3Badge');
    if (badgeEl) badgeEl.textContent = '倍率 ' + v3.scale.toFixed(1) + '× · ' + (v3.scale >= 12 ? '府州与驿道工笔层' : (v3.scale >= 5 ? '重镇、山影与丝路层' : '盛唐天下万邦古卷总览'));
    if (zoomValEl) zoomValEl.textContent = v3.scale.toFixed(1) + '×';
    v3SyncTiles(v3.map.tiles, 4, 3, v3.tilesG, v3.mountedTiles);
    v3SyncTiles(v3.relief, 16, 5, v3.reliefG, v3.mountedRelief);
    if (v3.roadsG) v3.roadsG.style.display = v3.scale >= 4 ? '' : 'none';
    if (v3.prefEl) v3.prefEl.style.display = (v3.scale >= 12 && state.layers.provinces) ? '' : 'none';
    if (v3.riversEl) v3.riversEl.style.display = v3.scale >= 4 ? '' : 'none';
    if (v3.silkLandEl) v3.silkLandEl.style.display = state.layers.silk ? '' : 'none';
    if (v3.silkSeaEl) v3.silkSeaEl.style.display = state.layers.silk ? '' : 'none';
    if (v3.canalEl) v3.canalEl.style.display = state.layers.canal ? '' : 'none';
    if (v3.areasG) v3.areasG.style.strokeWidth = String((v3.scale >= 4 ? 0.65 : 0.35) * v3.unit);

    var textRows = [];
    var onScr = function (x, y, m) { var mg = m || 0; return x >= v3.left - mg && x <= v3.left + v3.visibleW + mg && y >= v3.top - mg && y <= v3.top + v3.visibleH + mg; };
    var addLbl = function (name, pos, rank, offset, sub) {
      var xy = v3Project(pos);
      if (onScr(xy[0], xy[1], 0)) textRows.push({ name: name, x: xy[0], y: xy[1], rank: rank, offset: offset || 0, sub: sub || '' });
    };
    if (v3.scale <= 9) v3.overviewLabels.forEach(function (r) { addLbl(r.name, r.position, 2, 0, V3_COUNTRY_MODERN[r.name] || ''); });
    if (v3.scale >= 4 && v3.scale <= 18) v3.map.regionLabels.forEach(function (r) { if (v3.scale > 9 || !v3.neutralRegions.has(r.name)) addLbl(r.name, r.position, 3, 0, ''); });
    if (v3.scale <= 12) v3.map.seaLabels.forEach(function (r) { addLbl(r.name, r.position, 5, 0, ''); });
    if (v3.scale >= 18) v3.map.prefectures.forEach(function (r) { addLbl(r.name, r.position, 6, 0, ''); });

    v3.places.forEach(function (p) {
      var xy = v3Project(p.position), isSel = v3.selected && v3.selected.place === p, isCur = p === v3.currentPlace;
      var allow = state.layers.frontier || p.country === '大晟' || isSel || isCur;
      var vis = allow && (v3.scale >= 5 || isSel || isCur) && onScr(xy[0], xy[1], 32 * v3.unit);
      var el = v3.iconNodes.get(p.id);
      if (!vis) { if (el) { el.remove(); v3.iconNodes.delete(p.id); } return; }
      if (!el) {
        var ttl = v3Svg('title'); ttl.textContent = p.name + ' · ' + p.kind;
        el = v3Svg('g', { 'data-place': p.id, class: 'am-hit-ring' }, ttl, v3Svg('rect', { x: -.5, y: -.5, width: 1, height: 1, fill: 'transparent' }), v3Svg('use', { href: '#v3-ico-' + p.icon }));
        v3.marksG.appendChild(el); v3.iconNodes.set(p.id, el);
      }
      var s = (isSel ? 32 : (v3.scale >= 12 ? 25 : 16)) * v3.unit;
      el.setAttribute('transform', 'translate(' + xy[0] + ' ' + xy[1] + ') scale(' + s + ')');
      var cMod = (p.original && p.name.indexOf(p.original) < 0) ? ('今' + p.original) : (V3_CITY_MODERN[p.name] ? ('今' + V3_CITY_MODERN[p.name]) : '');
      if (v3.scale >= 7 || isSel || isCur) addLbl(p.name, p.position, isSel ? 0 : 4, s / v3.unit / 2 + 3, cMod);
    });
    if (v3.currentPlace && v3.ringEl) {
      var cxy = v3Project(v3.currentPlace.position);
      v3.ringEl.setAttribute('cx', cxy[0]); v3.ringEl.setAttribute('cy', cxy[1]);
      v3.ringEl.setAttribute('r', (v3.scale >= 5 ? 14 : 6) * v3.unit); v3.ringEl.style.display = '';
      addLbl(v3.currentPlace.name, v3.currentPlace.position, v3.selected ? 1 : 0, v3.scale >= 5 ? 18 : 9, '');
    }
    var boxes = [], frag = doc.createDocumentFragment();
    textRows.sort(function (a, b) { return a.rank - b.rank; }).forEach(function (tr) {
      var font = tr.rank <= 2 ? 14 : (tr.rank === 3 ? 12 : 11);
      var wantSub = !!(state.showModern && tr.sub && (tr.rank <= 2 || tr.rank === 0 || v3.scale >= 8));
      var subFont = Math.max(9, font - 3.5);
      var px = (tr.x - v3.left) / v3.unit, py = (tr.y - v3.top) / v3.unit + tr.offset;
      var half = Math.max(tr.name.length * font * 0.54, wantSub ? tr.sub.length * subFont * 0.52 : 0) + 2;
      var b = [px - half, py - font - 1, px + half, py + (wantSub ? subFont + 4 : 3)];
      if (b[0] < 0 || b[2] > v3.size.w || b[1] < 0 || b[3] > v3.size.h) return;
      for (var bi = 0; bi < boxes.length; bi++) {
        var o = boxes[bi];
        if (b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]) return;
      }
      boxes.push(b);
      var t1 = v3Svg('text', { x: tr.x, y: tr.y + tr.offset * v3.unit, 'font-size': font * v3.unit, 'stroke-width': 2.5 * v3.unit, 'data-rank': tr.rank });
      t1.textContent = tr.name;
      frag.appendChild(t1);
      if (wantSub) {
        var t2 = v3Svg('text', { x: tr.x, y: tr.y + (tr.offset + subFont + 2.5) * v3.unit, 'font-size': subFont * v3.unit, 'stroke-width': 2.0 * v3.unit, class: 'v3-sub-lbl' });
        t2.textContent = tr.sub;
        frag.appendChild(t2);
      }
    });
    while (v3.labelsG.firstChild) v3.labelsG.removeChild(v3.labelsG.firstChild);
    v3.labelsG.appendChild(frag);
  }
  function v3Queue() { if (!v3.raf) v3.raf = win.requestAnimationFrame(function () { v3.raf = 0; v3Paint(); }); }
  function v3Choose(row, targetScale) {
    if (!row || !v3.ready) return;
    if (v3.commitTimer) { win.clearTimeout(v3.commitTimer); v3.commitTimer = 0; }
    v3ClearPreviewTransform();
    v3.selected = row;
    var inp = doc.getElementById('amV3SearchInput'), res = doc.getElementById('amV3Results');
    if (inp) inp.value = '';
    if (res) res.innerHTML = '';
    v3RenderRecord();
    renderDrawer();
    if (row.position) {
      var xy = v3Project(row.position);
      v3.cx = xy[0]; v3.cy = xy[1];
      v3.scale = targetScale || (row.group === '万邦国度' || row.group === '海域' ? 5 : 14);
    }
    v3Paint();
  }
  function v3LoadCloudAtlas() {
    if (v3.ready || v3.loading) return;
    v3.loading = true;
    var stEl = doc.getElementById('amV3Status');
    if (stEl) stEl.textContent = '正在展开盛唐古卷（247城 / 483路网）…';
    
// Fixed-point coordinate deltas use the encoded-polyline alphabet. ! starts a
// subpath and ; closes it. Decode on first access, when the map is opened.
function expandPath(encoded) {
  let offset = 0, x = 0, y = 0;
  const parts = [];
  function delta() {
    let value = 0, shift = 0, digit;
    do {
      digit = encoded.charCodeAt(offset++) - 63;
      value |= (digit & 31) << shift;
      shift += 5;
    } while (digit >= 32);
    return (value >>> 1) ^ -(value & 1);
  }
  while (offset < encoded.length) {
    const marker = encoded[offset];
    if (marker === ';') {
      parts.push('Z');
      offset++;
      continue;
    }
    if (marker === '!') offset++;
    x += delta();
    y += delta();
    parts.push(marker === '!' ? 'M' : 'L', String(x / 100), ',', String(y / 100));
  }
  return parts.join('');
}

function readAtlasPaths(map) {
  function defer(object, key) {
    const encoded = object[key];
    Object.defineProperty(object, key, {
      configurable: true, enumerable: true,
      get() {
        const path = expandPath(encoded);
        Object.defineProperty(object, key, {value: path, writable: true, enumerable: true, configurable: true});
        return path;
      }
    });
  }
  for (const row of map.borders) defer(row, 'path');
  for (const row of map.roads) defer(row, 'path');
  for (const key of ['prefectureBorders', 'rivers', 'lakes']) defer(map, key);
  return map;
}


    function tryBase(idx) {
      if (idx >= V3_ASSET_BASES.length) {
        v3.loading = false;
        if (stEl) stEl.textContent = '舆图加载受阻，可点击全图重试';
        return;
      }
      var base = V3_ASSET_BASES[idx];
      fetch(base + 'atlas.json', { credentials: 'omit', referrerPolicy: 'no-referrer' })
        .then(function (r) { if (!r.ok) throw Error('HTTP ' + r.status); return r.json(); })
        .then(function (raw) {
          var map = readAtlasPaths(raw.map), relief = raw.relief || [];
          map.base = base + map.base;
          map.tiles.forEach(function (t) { t.src = base + t.src; });
          relief.forEach(function (t) { t.src = base + t.src; });
          Object.keys(map.icons).forEach(function (k) { map.icons[k] = base + map.icons[k]; });
          v3.map = map; v3.relief = relief; v3.places = raw.places || [];
          v3.prefPaths = raw.prefPaths || {}; v3.regionMap = raw.regionMap || {};
          v3.byId = new Map(); v3.adj = new Map();
          v3.places.forEach(function (p) { v3.byId.set(p.id, p); v3.adj.set(p.id, []); });
          map.roads.forEach(function (r) {
            var a = v3.byId.get(r.from), b = v3.byId.get(r.to);
            if (!a || !b) return;
            var km = Math.max(30, Math.round(v3HaversineKm(a.position, b.position)));
            v3.adj.get(r.from).push({ to: r.to, km: km, path: r.path, level: r.level });
            v3.adj.get(r.to).push({ to: r.from, km: km, path: r.path, level: r.level });
          });
          var cMap = new Map();
          v3.places.forEach(function (p) {
            if (!p.country) return;
            if (!cMap.has(p.country)) cMap.set(p.country, []);
            cMap.get(p.country).push(p);
          });
          var cCenters = [];
          cMap.forEach(function (list, nm) {
            var seat = list.find(function (p) { return p.name === '西京长安' || p.name === '东都洛阳'; }) || list.find(function (p) { return p.seat; }) || list[0];
            cCenters.push({ name: nm, position: seat.position, places: list, group: '万邦国度' });
          });
          v3.neutralRegions = new Set(map.borders.filter(function (r) { return r.country === null; }).map(function (r) { return r.name; }));
          v3.overviewLabels = cCenters.concat(map.regionLabels.filter(function (r) { return v3.neutralRegions.has(r.name); }));
          v3.catalogue = v3.places.map(function (p) { return { name: p.name, position: p.position, group: p.kind, place: p }; })
            .concat(cCenters)
            .concat(map.regionLabels.map(function (p) { return Object.assign({}, p, { group: '道州地区' }); }))
            .concat(map.prefectures.map(function (p) { return Object.assign({}, p, { group: '府州' }); }))
            .concat(map.seaLabels.map(function (p) { return Object.assign({}, p, { group: '海域' }); }));
          v3.currentPlace = v3.places.find(function (p) { return p.name === '西京长安'; }) || v3.places[0];

          if (simSelect) {
            simSelect.innerHTML = '';
            v3.places.slice().sort(function (a, b) { return (a.country === '大晟' ? -1 : 1) - (b.country === '大晟' ? -1 : 1); }).forEach(function (p) {
              var o = doc.createElement('option');
              o.value = p.id;
              o.textContent = p.name + (p.original && p.name.indexOf(p.original) < 0 ? '（今' + p.original + '）' : '') + ' · ' + (p.country || p.region || '');
              if (p === v3.currentPlace) o.selected = true;
              simSelect.appendChild(o);
            });
            simSelect.onchange = function () {
              v3.currentPlace = v3.byId.get(simSelect.value) || v3.currentPlace;
              state.manualCityPicked = true;
              v3RenderRecord(); v3Paint();
            };
          }

          v3.chart = doc.getElementById('amWorldV3Chart');
          if (v3.chart) {
            while (v3.chart.firstChild) v3.chart.removeChild(v3.chart.firstChild);
            v3.defs = v3Svg('defs');
            Object.keys(map.icons).forEach(function (nm) {
              v3.defs.appendChild(v3Svg('image', { id: 'v3-ico-' + nm, href: map.icons[nm], x: -.5, y: -.5, width: 1, height: 1 }));
            });
            v3.antiqueG = v3Svg('g', { class: 'v3-antique-layer' });
            v3.tilesG = v3Svg('g'); v3.reliefG = v3Svg('g', { class: 'v3-hillshade' });
            v3.areasG = v3Svg('g', { class: 'v3-countries', 'fill-rule': 'evenodd' });
            map.borders.forEach(function (r) { v3.areasG.appendChild(v3Svg('path', { d: r.path, fill: v3AntiqueColor(r.color), 'data-country': r.country || '', 'data-region': r.name || '' })); });
            v3.occupiedG = v3Svg('g', { class: 'v3-occupied', 'fill-rule': 'evenodd', 'fill-opacity': 0.72 });
            var gridD = '';
            for (var gx = 256; gx < v3.extent; gx += 256) gridD += 'M' + gx + ' 0V' + v3.extent;
            for (var gy = 256; gy < v3.extent; gy += 256) gridD += 'M0 ' + gy + 'H' + v3.extent;
            v3.riversEl = v3Svg('path', { class: 'v3-rivers', d: map.rivers });
            v3.prefEl = v3Svg('path', { class: 'v3-divisions', d: map.prefectureBorders });
            v3.roadsG = v3Svg('g', { class: 'v3-roads' });
            var lvls = new Set(map.roads.map(function (r) { return r.level; }));
            lvls.forEach(function (lv) { v3.roadsG.appendChild(v3Svg('path', { d: map.roads.filter(function (r) { return r.level === lv; }).map(function (r) { return r.path; }).join('') })); });
            v3.antiqueG.appendChild(v3Svg('image', { href: map.base, width: v3.extent, height: v3.extent }));
            v3.antiqueG.appendChild(v3.tilesG); v3.antiqueG.appendChild(v3.areasG); v3.antiqueG.appendChild(v3.occupiedG);
            v3.antiqueG.appendChild(v3.reliefG); v3.antiqueG.appendChild(v3Svg('path', { class: 'v3-lakes', d: map.lakes, 'fill-rule': 'evenodd' }));
            v3.antiqueG.appendChild(v3Svg('path', { class: 'v3-grid', d: gridD }));
            v3.antiqueG.appendChild(v3.riversEl); v3.antiqueG.appendChild(v3.prefEl); v3.antiqueG.appendChild(v3.roadsG);
            v3.canalEl = v3Svg('path', { class: 'v3-canal-line', d: v3SmoothPath(V3_CANAL) });
            v3.silkSeaEl = v3Svg('path', { class: 'v3-silk-sea', d: v3SmoothPath(V3_SILK_SEA) });
            v3.silkLandEl = v3Svg('path', { class: 'v3-silk-land', d: v3SmoothPath(V3_SILK_LAND) });
            v3.routeHiEl = v3Svg('path', { class: 'v3-route-hi' });
            v3.marksG = v3Svg('g'); v3.ringEl = v3Svg('circle', { class: 'v3-current-pin' }); v3.labelsG = v3Svg('g', { class: 'v3-labels' });
            v3.chart.appendChild(v3.defs); v3.chart.appendChild(v3.antiqueG);
            v3.chart.appendChild(v3.canalEl); v3.chart.appendChild(v3.silkSeaEl); v3.chart.appendChild(v3.silkLandEl);
            v3.chart.appendChild(v3.routeHiEl); v3.chart.appendChild(v3.marksG); v3.chart.appendChild(v3.ringEl); v3.chart.appendChild(v3.labelsG);

            if (win.ResizeObserver) {
              var v3Ro = new win.ResizeObserver(function () {
                if (!v3.chart || !v3.chart.isConnected) { v3Ro.disconnect(); return; }
                var cr = v3.chart.getBoundingClientRect();
                if (cr.width && cr.height) { v3.rect = cr; v3.size = { w: cr.width, h: cr.height }; v3Queue(); }
              });
              v3Ro.observe(v3.chart);
            }
            function v3StartPinchFromPointers() {
              var arr = [];
              v3.pointers.forEach(function (pt) { arr.push(pt); });
              if (arr.length < 2) return;
              var cr = v3.chart.getBoundingClientRect();
              v3.rect = cr;
              v3.size = { w: cr.width || v3.size.w || 800, h: cr.height || v3.size.h || 500 };
              var p0 = arr[0], p1 = arr[1];
              v3.gesture = {
                mode: 'pinch',
                dist0: Math.max(8, Math.hypot(p1.x - p0.x, p1.y - p0.y)),
                midX0: (p0.x + p1.x) / 2 - cr.left,
                midY0: (p0.y + p1.y) / 2 - cr.top
              };
            }
            function v3FinishPointer(e, cancelled) {
              if (!v3.pointers.has(e.pointerId)) return;
              v3.pointers.delete(e.pointerId);
              var g = v3.gesture;
              if (v3.pointers.size >= 2) {
                v3CommitPreview(false);
                v3StartPinchFromPointers();
                return;
              }
              if (v3.pointers.size === 1) {
                v3CommitPreview(false);
                var remId = v3.pointers.keys().next().value;
                var remPt = v3.pointers.get(remId);
                v3.gesture = { mode: 'pan', x0: remPt.x, y0: remPt.y, moved: true, place: '' };
                return;
              }
              v3.gesture = null;
              if (!cancelled && g && g.mode === 'pan' && !g.moved) {
                if (g.place) {
                  v3ClearPreviewTransform();
                  v3Choose(v3.catalogue.find(function (r) { return r.place && r.place.id === g.place; }));
                  return;
                }
                if (g.region || g.country) {
                  var hitRow = (g.region && v3.catalogue.find(function (r) { return r.group === '道州地区' && r.name === g.region; }))
                    || (g.country && v3.catalogue.find(function (r) { return r.group === '万邦国度' && r.name === g.country; }));
                  if (hitRow) {
                    v3ClearPreviewTransform();
                    v3Choose(hitRow, Math.max(v3.scale, hitRow.group === '万邦国度' ? 4 : 7));
                    return;
                  }
                }
                var now = Date.now();
                var dt = now - (v3.lastTapAt || 0);
                var dp = Math.hypot((e.clientX || 0) - (v3.lastTapX || 0), (e.clientY || 0) - (v3.lastTapY || 0));
                if (dt > 0 && dt < 290 && dp < 28) {
                  v3.lastTapAt = 0;
                  var cr2 = v3.chart.getBoundingClientRect();
                  var mx = (e.clientX || 0) - cr2.left, my = (e.clientY || 0) - cr2.top;
                  if (v3.scale >= 24) {
                    v3.cx = v3.extent / 2; v3.cy = v3.extent * 0.455; v3.scale = 1;
                    v3ClearPreviewTransform(); v3Paint();
                  } else {
                    var targetScale = Math.min(64, v3.scale * 2.2);
                    var ds = targetScale / Math.max(0.1, v3.scale);
                    v3.cx = v3.left + (mx * (1 - 1 / ds) + (cr2.width / 2) / ds) * v3.unit;
                    v3.cy = v3.top + (my * (1 - 1 / ds) + (cr2.height / 2) / ds) * v3.unit;
                    v3.scale = targetScale;
                    v3ClearPreviewTransform(); v3Paint();
                  }
                  return;
                }
                v3.lastTapAt = now; v3.lastTapX = e.clientX || 0; v3.lastTapY = e.clientY || 0;
                v3ClearPreviewTransform();
                return;
              }
              v3ScheduleCommit(70);
            }
            v3.chart.addEventListener('pointerdown', function (e) {
              if (e.pointerType === 'mouse' && e.button !== 0) return;
              if (v3.commitTimer) v3CommitPreview(false);
              var pl = e.target.closest('[data-place]');
              var rgEl = !pl && e.target.closest('[data-region]');
              v3.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
              try { v3.chart.setPointerCapture(e.pointerId); } catch (_ec) {}
              if (v3.pointers.size >= 2) {
                v3CommitPreview(false);
                v3StartPinchFromPointers();
              } else {
                var cr = v3.chart.getBoundingClientRect();
                if (cr.width && cr.height) { v3.rect = cr; v3.size = { w: cr.width, h: cr.height }; }
                v3.gesture = { mode: 'pan', x0: e.clientX, y0: e.clientY, moved: false, place: pl ? pl.getAttribute('data-place') : '', region: rgEl ? rgEl.getAttribute('data-region') : '', country: rgEl ? rgEl.getAttribute('data-country') : '' };
              }
            });
            v3.chart.addEventListener('pointermove', function (e) {
              if (!v3.pointers.has(e.pointerId) || !v3.gesture) return;
              v3.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
              if (v3.gesture.mode === 'pinch' && v3.pointers.size >= 2) {
                var arr = [];
                v3.pointers.forEach(function (pt) { arr.push(pt); });
                var p0 = arr[0], p1 = arr[1], cr = v3.rect || v3.chart.getBoundingClientRect();
                var dist1 = Math.max(8, Math.hypot(p1.x - p0.x, p1.y - p0.y));
                var midX1 = (p0.x + p1.x) / 2 - cr.left, midY1 = (p0.y + p1.y) / 2 - cr.top;
                var minDs = 1 / Math.max(1, v3.scale), maxDs = 64 / Math.max(1, v3.scale);
                var ds = Math.max(minDs, Math.min(maxDs, dist1 / v3.gesture.dist0));
                v3.previewScale = ds;
                v3.previewTx = midX1 - v3.gesture.midX0 * ds;
                v3.previewTy = midY1 - v3.gesture.midY0 * ds;
                v3ApplyPreviewTransform();
              } else if (v3.gesture.mode === 'pan') {
                var dx = e.clientX - v3.gesture.x0, dy = e.clientY - v3.gesture.y0;
                if (!v3.gesture.moved && Math.hypot(dx, dy) > 5) v3.gesture.moved = true;
                if (v3.gesture.moved) {
                  v3.previewScale = 1;
                  v3.previewTx = dx;
                  v3.previewTy = dy;
                  v3ApplyPreviewTransform();
                }
              }
            });
            v3.chart.addEventListener('pointerup', function (e) { v3FinishPointer(e, false); });
            v3.chart.addEventListener('pointercancel', function (e) { v3FinishPointer(e, true); });
            v3.chart.addEventListener('lostpointercapture', function (e) { v3FinishPointer(e, true); });
            v3.chart.addEventListener('wheel', function (e) {
              if (!e.deltaY) return;
              e.preventDefault();
              var cr = v3.rect || v3.chart.getBoundingClientRect();
              if (!cr.width || !cr.height) return;
              var mx = e.clientX - cr.left, my = e.clientY - cr.top;
              var factor = e.deltaY < 0 ? 1.25 : 0.8;
              var minDs = 1 / Math.max(1, v3.scale), maxDs = 64 / Math.max(1, v3.scale);
              var oldDs = v3.previewScale || 1;
              var newDs = Math.max(minDs, Math.min(maxDs, oldDs * factor));
              var ratio = newDs / oldDs;
              v3.previewScale = newDs;
              v3.previewTx = mx - (mx - v3.previewTx) * ratio;
              v3.previewTy = my - (my - v3.previewTy) * ratio;
              v3ApplyPreviewTransform();
              v3ScheduleCommit(95);
            }, { passive: false });
          }

          v3.ready = true; v3.loading = false;
          if (stEl) stEl.textContent = '绢本古卷就绪 · 247城 / 64国 / 483路网';
          if (v3._pendingStat) v3ApplyTerritoryFromStat(v3._pendingStat);
          if (typeof renderAll === 'function' && state.view === 'world') renderAll(false);
          else { v3RenderOccupied(); v3Paint(); }
        })
        .catch(function () { tryBase(idx + 1); });
    }
    tryBase(0);
  }
  (function bindV3UiControls() {
    var sInp = doc.getElementById('amV3SearchInput'), sRes = doc.getElementById('amV3Results');
    if (sInp && sRes) {
      sInp.addEventListener('input', function () {
        var raw = sInp.value.trim(), q = V3_ALIASES.get(raw) || raw;
        sRes.innerHTML = '';
        if (!q || !v3.ready) return;
        var list = v3.catalogue.filter(function (r) {
          return r.name.indexOf(q) >= 0 || (r.place && r.place.original && r.place.original.indexOf(raw) >= 0) || (r.place && r.place.country && r.place.country.indexOf(raw) >= 0);
        }).sort(function (a, b) { return (b.name === q ? 1 : 0) - (a.name === q ? 1 : 0); }).slice(0, 12);
        if (!list.length) { sRes.innerHTML = '<span style="font-size:11.5px;color:var(--am-ink-sec)">未找到此地名</span>'; return; }
        list.forEach(function (r) {
          var b = doc.createElement('button'); b.type = 'button'; b.className = 'am-btn'; b.style.minHeight = '24px'; b.style.padding = '1px 8px'; b.style.fontSize = '11.5px';
          b.textContent = r.name + ' · ' + r.group;
          b.onclick = function () { v3Choose(r); };
          sRes.appendChild(b);
        });
      });
    }
    var jBar = doc.getElementById('amV3Jumps');
    if (jBar) jBar.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-v3jump]');
      if (!btn || !v3.ready) return;
      var k = btn.getAttribute('data-v3jump'), xy;
      if (k === 'world') { v3.cx = v3.extent / 2; v3.cy = v3.extent * 0.455; v3.scale = 1; }
      else if (k === 'dasheng') { xy = v3Project([110, 34]); v3.cx = xy[0]; v3.cy = xy[1]; v3.scale = 7; }
      else if (k === 'frontier') { xy = v3Project([100, 40]); v3.cx = xy[0]; v3.cy = xy[1]; v3.scale = 8; }
      else if (k === 'west') { xy = v3Project([55, 34]); v3.cx = xy[0]; v3.cy = xy[1]; v3.scale = 6; }
      else if (k === 'europe') { xy = v3Project([22, 43]); v3.cx = xy[0]; v3.cy = xy[1]; v3.scale = 6.5; }
      v3Paint();
    });
    var recBar = doc.getElementById('amV3RecordBar');
    if (recBar) recBar.addEventListener('click', function (e) {
      var tb = e.target.closest('[data-v3tier]');
      if (tb) { v3.travelTier = tb.getAttribute('data-v3tier'); v3RenderRecord(); renderDrawer(); return; }
      var b = e.target.closest('[data-v3jump-id]');
      if (b && v3.ready) v3Choose(v3.catalogue.find(function (r) { return r.place && r.place.id === b.getAttribute('data-v3jump-id'); }), Math.max(v3.scale, 12));
    });
    var frGrid = doc.getElementById('amV3FrontierGrid');
    if (frGrid) {
      [
        { name: '安西大都护府 · 龟兹/碎叶', pos: [83.0, 41.7], desc: '统辖安西四镇，控扼天山南路与葱岭丝路西出咽喉。' },
        { name: '北庭大都护府 · 庭州', pos: [89.2, 43.9], desc: '坐镇天山北麓，护卫北丝路商旅并屏藩河西走廊北翼。' },
        { name: '安北 / 单于都护府 · 阴山', pos: [110.5, 41.2], desc: '扼守阴山河套与参天可汗道，监察漠北回纥并掌茶马互市。' },
        { name: '安东都护府 · 辽东', pos: [122.5, 41.2], desc: '镇守辽东与营州走廊，东联新罗、北抚靺鞨契丹诸部。' },
        { name: '安南都护府 · 交州', pos: [105.8, 21.0], desc: '控扼岭南交趾与南溟海路，护持南海商舶与西南边疆。' },
        { name: '朔方 / 河西 / 陇右边镇', pos: [102.5, 38.6], desc: '灵州、凉州与敦煌玉门关连成万里西北防线，互市战马丝帛。' }
      ].forEach(function (fd) {
        var b = doc.createElement('button'); b.type = 'button'; b.className = 'am-v3-fcard';
        b.innerHTML = '<b>⚑ ' + fd.name + '</b><span>' + fd.desc + '</span>';
        b.onclick = function () { if (!v3.ready) return; var xy = v3Project(fd.pos); v3.cx = xy[0]; v3.cy = xy[1]; v3.scale = 10; v3Paint(); };
        frGrid.appendChild(b);
      });
    }
  })();
  v3LoadCloudAtlas();

  var stageEl = doc.getElementById('amStage');
  var shellEl = doc.getElementById('atlasShell');
  var canvas = doc.getElementById('amCanvas');
  var ctx = null; try { ctx = canvas.getContext('2d'); } catch (_eC2) { ctx = null; } if (!ctx) return;
  var svgEl = doc.getElementById('amSvg');
  var zoomSliderEl = doc.getElementById('zoomSlider');
  var zoomValEl = doc.getElementById('zoomVal');
  var btnFsEl = doc.getElementById('btnFullscreen');
  var btnFsReopenEl = doc.getElementById('btnFsReopenDrawer');

  var paintState = { tx: 0, ty: 0, totalScale: 1, vpW: 1200, vpH: 820 };
  var lastSvgScale = 1;
  var lastLodKey = '0';
  var crispTimer = null;
  var cachedMetrics = null;
  var cachedVpRect = null;

  function invalidateMetrics() {
    cachedMetrics = null;
    cachedVpRect = null;
  }
  function getMetrics(forceFresh) {
    if (!forceFresh && cachedMetrics && cachedMetrics.vpW > 0 && cachedMetrics.vpH > 0) return cachedMetrics;
    var vpW = vp.clientWidth || 1100;
    var vpH = vp.clientHeight || 750;
    var baseScale = Math.min(vpW / MAP_W, vpH / MAP_H);
    cachedMetrics = { vpW: vpW, vpH: vpH, baseScale: baseScale };
    return cachedMetrics;
  }
  function getVpRect(forceFresh) {
    if (!forceFresh && cachedVpRect && cachedVpRect.width > 0) return cachedVpRect;
    cachedVpRect = vp.getBoundingClientRect();
    return cachedVpRect;
  }
  try {
    if (typeof win.ResizeObserver === 'function') {
      new win.ResizeObserver(function () { invalidateMetrics(); }).observe(vp);
    }
  } catch (_eRo) {}

  function getTotalScale(m) {
    return (m || getMetrics()).baseScale * state.scale;
  }

  function clampPan(m) {
    m = m || getMetrics();
    var ts = m.baseScale * state.scale;
    var mapPxW = MAP_W * ts;
    var mapPxH = MAP_H * ts;
    var margin = 44;
    if (mapPxW <= m.vpW) {
      var cx = (m.vpW - mapPxW) / 2;
      state.tx = Math.max(cx - margin, Math.min(cx + margin, state.tx));
    } else {
      state.tx = Math.max(m.vpW - mapPxW - margin, Math.min(margin, state.tx));
    }
    if (mapPxH <= m.vpH) {
      var cy = (m.vpH - mapPxH) / 2;
      state.ty = Math.max(cy - margin, Math.min(cy + margin, state.ty));
    } else {
      state.ty = Math.max(m.vpH - mapPxH - margin, Math.min(margin, state.ty));
    }
  }

  var simSelect = doc.getElementById('simCurrentLoc');
  NODES.forEach(function (n) {
    var opt = doc.createElement('option');
    opt.value = n.id;
    opt.textContent = n.name + '（今' + n.modern + '）';
    if (n.id === state.currentCityId) opt.selected = true;
    simSelect.appendChild(opt);
  });

  // Dijkstra 全欧亚水陆最短路程与盘缠测算
  var ADJ = {};
  NODES.forEach(function (n) { ADJ[n.id] = []; });
  EDGES.forEach(function (e) {
    var factor = e[3] === 'canal' ? 0.85 : (e[3] === 'river' ? 0.90 : (e[3] === 'sea' ? 0.88 : (e[3] === 'silk' ? 1.12 : 1.0)));
    ADJ[e[0]].push({ to:e[1], dist:e[2], weight:e[2]*factor, type:e[3], label:e[4] });
    ADJ[e[1]].push({ to:e[0], dist:e[2], weight:e[2]*factor, type:e[3], label:e[4] });
  });

  function calcShortestRoute(fromId, toId) {
    if (!fromId || !toId || fromId === toId || !ADJ[fromId] || !ADJ[toId]) return null;
    var dist = {}, prev = {}, usedEdge = {}, vis = {};
    NODES.forEach(function (n) { dist[n.id] = Infinity; });
    dist[fromId] = 0;
    for (var s = 0; s < NODES.length; s++) {
      var u = null, best = Infinity;
      for (var id in dist) { if (!vis[id] && dist[id] < best) { best = dist[id]; u = id; } }
      if (!u || u === toId) break;
      vis[u] = true;
      ADJ[u].forEach(function (ed) {
        var alt = dist[u] + ed.weight;
        if (alt < dist[ed.to]) { dist[ed.to] = alt; prev[ed.to] = u; usedEdge[ed.to] = ed; }
      });
    }
    if (!isFinite(dist[toId])) return null;
    var pathIds = [], segments = [], cur = toId;
    while (cur) {
      pathIds.unshift(cur);
      if (prev[cur]) segments.unshift(usedEdge[cur]);
      cur = prev[cur];
    }
    var totalBaiLi = 0, fastDays = 0, normDays = 0, travelWen = 0, cargoWen = 0;
    var tLbl = { canal:'运河漕船', river:'江船', sea:'远洋海舶', silk:'丝路驼马', road:'官道车马' };
    segments.forEach(function (seg) {
      totalBaiLi += seg.dist;
      if (seg.type === 'canal' || seg.type === 'river') {
        fastDays += seg.dist / 3.2; normDays += seg.dist / 2.0; travelWen += seg.dist * 20; cargoWen += seg.dist * 30;
      } else if (seg.type === 'sea') {
        fastDays += seg.dist / 4.2; normDays += seg.dist / 2.6; travelWen += seg.dist * 35; cargoWen += seg.dist * 32;
      } else {
        fastDays += seg.dist / 4.0; normDays += seg.dist / 1.5; travelWen += seg.dist * 65; cargoWen += seg.dist * 90;
      }
    });
    var minD = Math.max(1, Math.round(fastDays));
    var maxD = Math.max(minD + 1, Math.ceil(normDays));
    var silver = ((travelWen + maxD * 180) / 1000).toFixed(2);
    var routeDesc = pathIds.map(function (id, idx) {
      var n = NODE_MAP[id];
      var nm = state.showModern ? (n.short + '(' + n.modern.split('·')[0] + ')') : n.short;
      if (idx === 0) return nm;
      return '—[' + (tLbl[segments[idx - 1].type] || '驿道') + ']→ ' + nm;
    }).join(' ');
    return { pathIds:pathIds, segments:segments, li:totalBaiLi*100, minDays:minD, maxDays:maxD, silver:silver, cargoWen:cargoWen, routeDesc:routeDesc };
  }

  // ===== 动态 HiDPI 视口矢量重绘：仿古羊皮卷 + Natural Earth 50m 分层设色地形 + 315° 西北光照晕渲 =====
  // 分区水彩晕染中心（裁切在真实陆地内部，1:1 复刻参考图大唐赭黄、吐蕃雪灰、大食暖棕、天竺杏黄！）
  var REALM_WASHES = [
    { lon:111, lat:33, r:210, light:'rgba(218,162,76,0.34)', dark:'rgba(186,128,46,0.22)' },   // 大晟暖赭黄
    { lon:88, lat:32.5, r:125, light:'rgba(226,232,238,0.68)', dark:'rgba(165,180,196,0.28)' }, // 吐蕃青藏雪灰高原
    { lon:45, lat:29, r:175, light:'rgba(196,134,82,0.34)', dark:'rgba(162,96,52,0.22)' },     // 大食暖棕
    { lon:79, lat:22, r:125, light:'rgba(224,178,94,0.32)', dark:'rgba(182,138,56,0.20)' },    // 天竺杏黄
    { lon:24, lat:45, r:180, light:'rgba(204,174,126,0.24)', dark:'rgba(148,118,76,0.16)' },   // 拂菻欧陆浅褐
    { lon:104, lat:12, r:125, light:'rgba(208,166,86,0.28)', dark:'rgba(168,128,54,0.18)' }    // 南洋中南半岛
  ];

  function drawRingPath(c, ring) {
    if (!ring || ring.length < 3) return;
    c.moveTo(ring[0][0], ring[0][1]);
    for (var i = 1; i < ring.length; i++) c.lineTo(ring[i][0], ring[i][1]);
    c.closePath();
  }

  // 平滑二次样条曲线（用于河流与标准地形等高线，彻底消除放大后的折线棱角）
  function drawSmoothOpenLine(c, pts) {
    if (!pts || pts.length < 2) return;
    c.moveTo(pts[0][0], pts[0][1]);
    if (pts.length === 2) { c.lineTo(pts[1][0], pts[1][1]); return; }
    for (var i = 1; i < pts.length - 1; i++) {
      var mx = (pts[i][0] + pts[i + 1][0]) * 0.5;
      var my = (pts[i][1] + pts[i + 1][1]) * 0.5;
      c.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
    }
    var last = pts[pts.length - 1];
    c.lineTo(last[0], last[1]);
  }

  function drawSmoothClosedRing(c, ring, shrinkCenter, shrinkFactor) {
    if (!ring || ring.length < 3) return;
    var n = ring.length;
    if (n > 3 && ring[0][0] === ring[n - 1][0] && ring[0][1] === ring[n - 1][1]) n--;
    if (n < 3) return;
    function ptAt(idx) {
      var p = ring[idx % n];
      if (!shrinkCenter || !shrinkFactor) return p;
      return [
        shrinkCenter[0] + (p[0] - shrinkCenter[0]) * shrinkFactor,
        shrinkCenter[1] + (p[1] - shrinkCenter[1]) * shrinkFactor
      ];
    }
    var pPrev = ptAt(n - 1), pCur = ptAt(0);
    c.moveTo((pPrev[0] + pCur[0]) * 0.5, (pPrev[1] + pCur[1]) * 0.5);
    for (var i = 0; i < n; i++) {
      var a = ptAt(i), b = ptAt(i + 1);
      c.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5);
    }
    c.closePath();
  }

  function ringIntersectsVis(ring, vx0, vy0, vx1, vy1) {
    var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (var i = 0; i < ring.length; i++) {
      var px = ring[i][0], py = ring[i][1];
      if (px < x0) x0 = px; if (px > x1) x1 = px;
      if (py < y0) y0 = py; if (py > y1) y1 = py;
    }
    return !(x1 < vx0 || x0 > vx1 || y1 < vy0 || y0 > vy1);
  }

  function drawShip(c, x, y, scale, isDark) {
    c.save();
    c.translate(x, y);
    c.scale(scale, scale);
    c.strokeStyle = isDark ? 'rgba(220,185,120,0.75)' : 'rgba(72,46,24,0.72)';
    c.fillStyle = isDark ? 'rgba(210,175,112,0.55)' : 'rgba(246,235,205,0.85)';
    c.lineWidth = 1.2;
    // 水波
    c.beginPath(); c.moveTo(-16, 8); c.quadraticCurveTo(0, 11, 16, 8); c.stroke();
    // 船身
    c.beginPath(); c.moveTo(-12, 4); c.lineTo(12, 4); c.lineTo(8, 8); c.lineTo(-9, 8); c.closePath();
    c.fillStyle = isDark ? '#785226' : '#6e4726'; c.fill(); c.stroke();
    // 帆桅
    c.beginPath(); c.moveTo(-2, 4); c.lineTo(-2, -13); c.moveTo(5, 4); c.lineTo(5, -9); c.stroke();
    c.fillStyle = isDark ? 'rgba(235,212,168,0.62)' : 'rgba(252,243,218,0.88)';
    c.beginPath(); c.moveTo(-2, -12); c.quadraticCurveTo(6, -6, -2, 1); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(5, -8); c.quadraticCurveTo(11, -3, 5, 2); c.closePath(); c.fill(); c.stroke();
    c.restore();
  }

  function drawSealStamp(c, x, y, text, isDark) {
    c.save();
    c.translate(x, y);
    c.fillStyle = isDark ? 'rgba(185,46,38,0.82)' : 'rgba(176,38,30,0.86)';
    c.strokeStyle = isDark ? 'rgba(245,160,145,0.5)' : 'rgba(130,22,18,0.75)';
    c.lineWidth = 1.4;
    c.fillRect(0, 0, 24, 24);
    c.strokeRect(2, 2, 20, 20);
    c.fillStyle = '#fdf2df';
    c.font = 'bold 9.5px "Noto Serif SC", "Songti SC", serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(text.slice(0, 2), 12, 8.5);
    c.fillText(text.slice(2, 4), 12, 17);
    c.restore();
  }

  // ===== 预编译 Path2D + 2400×1640 离屏静态底图缓存（平移/缩放 0.3ms 贴图，100× 提速！） =====
  var _geoCache = null;
  function getGeoCache() {
    if (_geoCache) return _geoCache;
    try {
      var shared = hostWindow && hostWindow.__shnAtlasGeoShared;
      if (shared && shared.landPath && shared.sortedProvs) { _geoCache = shared; return _geoCache; }
    } catch (_eSh) {}
    var hasP2D = typeof win.Path2D === 'function';
    var landPath = hasP2D ? new win.Path2D() : null;
    var lakesPath = hasP2D ? new win.Path2D() : null;
    var provPath = hasP2D ? new win.Path2D() : null;
    var gratPath = hasP2D ? new win.Path2D() : null;

    if (landPath) {
      GEO.land.forEach(function (ring) { drawRingPath(landPath, ring); });
    }
    if (lakesPath) {
      GEO.lakes.forEach(function (ring) { drawRingPath(lakesPath, ring); });
    }
    if (provPath && GEO.provinces && GEO.provinces.length) {
      GEO.provinces.forEach(function (pv) {
        (pv.r || []).forEach(function (ring) { drawRingPath(provPath, ring); });
      });
    }
    if (gratPath) {
      for (var lat = -10; lat <= 65; lat += 10) {
        for (var lon = -20; lon <= 160; lon += 4) {
          var pt = project(lon, lat);
          if (lon === -20) gratPath.moveTo(pt[0], pt[1]); else gratPath.lineTo(pt[0], pt[1]);
        }
      }
      for (var lon2 = -15; lon2 <= 155; lon2 += 15) {
        for (var lat2 = -18; lat2 <= 72; lat2 += 4) {
          var pt2 = project(lon2, lat2);
          if (lat2 === -18) gratPath.moveTo(pt2[0], pt2[1]); else gratPath.lineTo(pt2[0], pt2[1]);
        }
      }
    }

    var paperDots = [];
    var seed = 1337;
    function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
    for (var s = 0; s < 360; s++) {
      paperDots.push([rnd() * MAP_W, rnd() * MAP_H, 2 + rnd() * 24]);
    }

    var washPts = REALM_WASHES.map(function (rw) {
      var cp = project(rw.lon, rw.lat);
      return { x: cp[0], y: cp[1], r: rw.r, light: rw.light, dark: rw.dark };
    });
    var shipPts = [[62, 12, 0.95], [88, 13, 0.8], [116, 17, 0.95], [128, 25, 0.82]].map(function (sp) {
      var p = project(sp[0], sp[1]);
      return [p[0], p[1], sp[2]];
    });
    var calcBox = function (pts) {
      var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (var i = 0; i < pts.length; i++) {
        var qx = pts[i][0], qy = pts[i][1];
        if (qx < x0) x0 = qx; if (qx > x1) x1 = qx;
        if (qy < y0) y0 = qy; if (qy > y1) y1 = qy;
      }
      return [x0, y0, x1, y1];
    };
    var reliefItems = (GEO.relief || []).map(function (rf) {
      return { rf: rf, box: calcBox(rf.r || []) };
    });
    var riverItems = (GEO.rivers || []).map(function (rv) {
      return { rv: rv, box: calcBox(rv.p || []) };
    });

    var sortedProvs = (GEO.provinces && GEO.provinces.length)
      ? GEO.provinces.slice().sort(function (a, b) { return (b.a || 0) - (a.a || 0); })
      : [];
    var geoLabels = (typeof GEO_LABELS !== 'undefined' && Array.isArray(GEO_LABELS))
      ? GEO_LABELS.map(function (gl) { var p = project(gl.lon, gl.lat); return { x: p[0], y: p[1], text: gl.text, kind: gl.kind }; })
      : [];
    _geoCache = {
      landPath: landPath,
      lakesPath: lakesPath,
      provPath: provPath,
      gratPath: gratPath,
      paperDots: paperDots,
      washPts: washPts,
      shipPts: shipPts,
      reliefItems: reliefItems,
      riverItems: riverItems,
      sortedProvs: sortedProvs,
      geoLabels: geoLabels
    };
    try { if (hostWindow) hostWindow.__shnAtlasGeoShared = _geoCache; } catch (_eShW) {}
    return _geoCache;
  }

  var baseCacheCanvas = null;
  var baseCacheCtx = null;
  var baseCacheKey = '';
  function isMobileAtlas() {
    try {
      var m = getMetrics();
      if (m && m.vpW > 0 && m.vpW < 640) return true;
      if (win.matchMedia && win.matchMedia('(pointer: coarse)').matches) return true;
    } catch (_eMob) {}
    return false;
  }
  var BASE_CACHE_SCALE = isMobileAtlas() ? 1.5 : 2; // 移动端 1800×1230 省 44% 显存防发烫，桌面端 2400×1640

  function drawStaticMapScene(c, isDark, lwScale, visX0, visY0, visX1, visY1) {
    var gc = getGeoCache();

    // 1. 羊皮海面底色
    var seaGrad = c.createRadialGradient(600, 410, 80, 600, 410, 760);
    if (isDark) {
      seaGrad.addColorStop(0, '#182124');
      seaGrad.addColorStop(0.75, '#13191c');
      seaGrad.addColorStop(1, '#0c1012');
    } else {
      seaGrad.addColorStop(0, '#ebe2c9');
      seaGrad.addColorStop(0.72, '#dfd3b4');
      seaGrad.addColorStop(1, '#cbb992');
    }
    c.fillStyle = seaGrad;
    c.fillRect(0, 0, MAP_W, MAP_H);

    // 2. 轻微古纸做旧纤维斑点
    c.fillStyle = isDark ? 'rgba(210,170,95,0.015)' : 'rgba(136,92,42,0.025)';
    for (var s = 0; s < gc.paperDots.length; s++) {
      var dot = gc.paperDots[s];
      if (dot[0] + dot[2] < visX0 || dot[0] - dot[2] > visX1 || dot[1] + dot[2] < visY0 || dot[1] - dot[2] > visY1) continue;
      c.beginPath(); c.arc(dot[0], dot[1], dot[2], 0, Math.PI * 2); c.fill();
    }

    if (state.view === 'world') {
      c.save();
      c.beginPath(); c.rect(40, 32, 1120, 756); c.clip();
      c.strokeStyle = isDark ? 'rgba(212,175,95,0.10)' : 'rgba(116,84,48,0.14)';
      c.lineWidth = 0.72 * lwScale;
      if (gc.gratPath) {
        c.stroke(gc.gratPath);
      } else {
        for (var lat = -10; lat <= 65; lat += 10) {
          c.beginPath();
          for (var lon = -20; lon <= 160; lon += 4) {
            var pt = project(lon, lat);
            if (lon === -20) c.moveTo(pt[0], pt[1]); else c.lineTo(pt[0], pt[1]);
          }
          c.stroke();
        }
        for (var lon2 = -15; lon2 <= 155; lon2 += 15) {
          c.beginPath();
          for (var lat2 = -18; lat2 <= 72; lat2 += 4) {
            var pt2 = project(lon2, lat2);
            if (lat2 === -18) c.moveTo(pt2[0], pt2[1]); else c.lineTo(pt2[0], pt2[1]);
          }
          c.stroke();
        }
      }

      // 4. 欧亚非大陆（使用预编译 Path2D，避免每帧重拼 6686 顶点！）
      c.strokeStyle = isDark ? 'rgba(0,0,0,0.42)' : 'rgba(92,68,42,0.18)';
      c.lineWidth = 5.6 * lwScale;
      c.lineJoin = 'round';
      c.fillStyle = isDark ? '#271e15' : '#f1e1bc';
      if (gc.landPath) {
        c.stroke(gc.landPath);
        c.fill(gc.landPath);
      } else {
        c.beginPath();
        GEO.land.forEach(function (ring) { drawRingPath(c, ring); });
        c.stroke();
        c.fill();
      }

      // 裁切至陆地内部
      c.save();
      if (gc.landPath) {
        c.clip(gc.landPath);
      } else {
        c.beginPath();
        GEO.land.forEach(function (ring) { drawRingPath(c, ring); });
        c.clip();
      }

      // 4a. 大国历史分区水彩晕染
      for (var wi = 0; wi < gc.washPts.length; wi++) {
        var rw = gc.washPts[wi];
        if (rw.x + rw.r < visX0 || rw.x - rw.r > visX1 || rw.y + rw.r < visY0 || rw.y - rw.r > visY1) continue;
        var g = c.createRadialGradient(rw.x, rw.y, 10, rw.x, rw.y, rw.r);
        g.addColorStop(0, isDark ? rw.dark : rw.light);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = g;
        c.fillRect(rw.x - rw.r, rw.y - rw.r, rw.r * 2, rw.r * 2);
      }

      // 4b. 地形分层设色（O(1) 包围盒裁剪）
      var passOrder = ['p', 'd', 't', 'm'];
      for (var pi = 0; pi < passOrder.length; pi++) {
        var kind = passOrder[pi];
        for (var ri = 0; ri < gc.reliefItems.length; ri++) {
          var item = gc.reliefItems[ri];
          var rf = item.rf;
          if (rf.k !== kind) continue;
          var bx = item.box;
          if (bx[2] < visX0 || bx[0] > visX1 || bx[3] < visY0 || bx[1] > visY1) continue;
          if (kind === 'p') {
            c.beginPath(); drawSmoothClosedRing(c, rf.r);
            c.fillStyle = isDark ? 'rgba(104,130,92,0.12)' : 'rgba(184,196,142,0.22)'; c.fill();
            c.strokeStyle = isDark ? 'rgba(130,152,110,0.16)' : 'rgba(136,148,96,0.22)'; c.lineWidth = 0.6 * lwScale; c.stroke();
          } else if (kind === 'd') {
            c.beginPath(); drawSmoothClosedRing(c, rf.r);
            c.fillStyle = isDark ? 'rgba(176,136,76,0.14)' : 'rgba(226,188,120,0.28)'; c.fill();
            c.save(); c.setLineDash([2.5 * lwScale, 3.2 * lwScale]);
            c.strokeStyle = isDark ? 'rgba(196,154,90,0.26)' : 'rgba(154,110,54,0.34)'; c.lineWidth = 0.68 * lwScale; c.stroke(); c.restore();
          } else if (kind === 't') {
            var shOffT = 1.4 * lwScale;
            c.save(); c.translate(shOffT, shOffT); c.beginPath(); drawSmoothClosedRing(c, rf.r);
            c.fillStyle = isDark ? 'rgba(0,0,0,0.24)' : 'rgba(102,72,42,0.14)'; c.fill(); c.restore();
            c.beginPath(); drawSmoothClosedRing(c, rf.r);
            c.fillStyle = rf.hi ? (isDark ? 'rgba(164,176,190,0.24)' : 'rgba(222,226,232,0.52)') : (isDark ? 'rgba(148,112,72,0.18)' : 'rgba(196,158,108,0.24)'); c.fill();
            c.strokeStyle = rf.hi ? (isDark ? 'rgba(196,204,214,0.34)' : 'rgba(128,120,112,0.40)') : (isDark ? 'rgba(182,142,92,0.28)' : 'rgba(132,94,54,0.32)');
            c.lineWidth = 0.78 * lwScale; c.stroke();
          } else if (kind === 'm') {
            var shOff = (rf.hi ? 1.85 : 1.35) * lwScale;
            c.save(); c.translate(shOff, shOff); c.beginPath(); drawSmoothClosedRing(c, rf.r);
            c.fillStyle = isDark ? 'rgba(0,0,0,0.32)' : 'rgba(98,64,34,0.20)'; c.fill(); c.restore();
            c.save(); c.translate(-shOff * 0.65, -shOff * 0.65); c.beginPath(); drawSmoothClosedRing(c, rf.r);
            c.fillStyle = isDark ? 'rgba(224,192,138,0.12)' : 'rgba(255,248,232,0.28)'; c.fill(); c.restore();
            c.beginPath(); drawSmoothClosedRing(c, rf.r);
            c.fillStyle = rf.hi ? (isDark ? 'rgba(148,118,86,0.30)' : 'rgba(164,126,84,0.26)') : (isDark ? 'rgba(138,104,68,0.24)' : 'rgba(174,136,88,0.22)'); c.fill();
            c.strokeStyle = isDark ? 'rgba(194,154,102,0.38)' : 'rgba(116,78,42,0.38)'; c.lineWidth = 0.76 * lwScale; c.stroke();
            c.beginPath(); drawSmoothClosedRing(c, rf.r, rf.c, 0.66);
            c.fillStyle = rf.hi ? (isDark ? 'rgba(168,144,116,0.26)' : 'rgba(148,112,76,0.20)') : (isDark ? 'rgba(154,118,78,0.20)' : 'rgba(154,114,70,0.16)'); c.fill();
            c.strokeStyle = isDark ? 'rgba(204,168,118,0.28)' : 'rgba(110,74,40,0.28)'; c.lineWidth = 0.56 * lwScale; c.stroke();
            if (rf.hi) {
              c.beginPath(); drawSmoothClosedRing(c, rf.r, rf.c, 0.36);
              c.fillStyle = isDark ? 'rgba(222,226,232,0.22)' : 'rgba(250,247,240,0.48)'; c.fill();
            }
          }
        }
      }

      // 4c. 真实水系（O(1) 包围盒裁剪）
      c.strokeStyle = isDark ? 'rgba(78,158,184,0.62)' : 'rgba(56,108,126,0.68)';
      c.lineCap = 'round';
      c.lineJoin = 'round';
      for (var rvi = 0; rvi < gc.riverItems.length; rvi++) {
        var rItem = gc.riverItems[rvi];
        var rb = rItem.box;
        if (rb[2] < visX0 || rb[0] > visX1 || rb[3] < visY0 || rb[1] > visY1) continue;
        c.beginPath();
        drawSmoothOpenLine(c, rItem.rv.p);
        c.lineWidth = (rItem.rv.r <= 2 ? 1.75 : (rItem.rv.r <= 4 ? 1.18 : 0.80)) * lwScale;
        c.stroke();
      }

      // 4d. 省界轮廓（预编译 Path2D）
      if (state.layers.provinces && GEO.provinces && GEO.provinces.length) {
        c.save();
        var provAlpha = state.scale >= 2.2 ? (isDark ? 0.68 : 0.72) : (isDark ? 0.50 : 0.56);
        c.strokeStyle = isDark ? ('rgba(232,190,108,' + provAlpha + ')') : ('rgba(120,52,26,' + provAlpha + ')');
        c.lineWidth = (state.scale >= 2.2 ? 1.2 : 1.05) * lwScale;
        c.setLineDash([5.5 * lwScale, 2.6 * lwScale, 1.4 * lwScale, 2.6 * lwScale]);
        c.lineJoin = 'round';
        if (gc.provPath) {
          c.stroke(gc.provPath);
        } else {
          c.beginPath();
          GEO.provinces.forEach(function (pv) {
            (pv.r || []).forEach(function (ring) {
              if (ringIntersectsVis(ring, visX0, visY0, visX1, visY1)) drawRingPath(c, ring);
            });
          });
          c.stroke();
        }
        c.restore();
      }

      // 4e. 内陆海岸柔焦描边
      c.strokeStyle = isDark ? 'rgba(180,136,72,0.28)' : 'rgba(130,86,42,0.24)';
      c.lineWidth = 4.2 * lwScale;
      if (gc.landPath) c.stroke(gc.landPath);
      else { c.beginPath(); GEO.land.forEach(function (ring) { drawRingPath(c, ring); }); c.stroke(); }
      c.restore(); // 结束陆地 clip

      // 5. 海岸精细黑墨线
      c.strokeStyle = isDark ? 'rgba(196,158,92,0.78)' : 'rgba(72,46,24,0.82)';
      c.lineWidth = 1.08 * lwScale;
      c.lineJoin = 'round';
      if (gc.landPath) c.stroke(gc.landPath);
      else { c.beginPath(); GEO.land.forEach(function (ring) { drawRingPath(c, ring); }); c.stroke(); }

      // 6. 真实内陆湖泊
      c.fillStyle = isDark ? '#182428' : '#d6cbb0';
      c.strokeStyle = isDark ? 'rgba(168,144,98,0.65)' : 'rgba(74,52,30,0.7)';
      c.lineWidth = 0.85 * lwScale;
      if (gc.lakesPath) {
        c.fill(gc.lakesPath);
        c.stroke(gc.lakesPath);
      } else {
        c.beginPath(); GEO.lakes.forEach(function (ring) { drawRingPath(c, ring); }); c.fill(); c.stroke();
      }

      // 7. 古典帆船
      for (var shi = 0; shi < gc.shipPts.length; shi++) {
        var sp = gc.shipPts[shi];
        drawShip(c, sp[0], sp[1], sp[2], isDark);
      }
      c.restore(); // 结束主图内框 clip
    } else if (state.view === 'palace') {
      var curPg = getActivePalacePage();
      var tplId = (curPg && curPg.template) || 'imperial';
      var tpl = PALACE_TEMPLATES[tplId] || PALACE_TEMPLATES.imperial;
      var pgIdx = (state.palaceData.pages || []).findIndex(function (p) { return p.id === (curPg && curPg.id); });

      c.save();
      c.beginPath(); c.rect(41, 33, 1118, 754); c.clip();
      var paperFill = isDark
        ? (tplId === 'spring' ? '#131d1e' : (tplId === 'lake' ? '#121a21' : (tplId === 'bamboo' ? '#161c17' : '#1a1410')))
        : (tplId === 'spring' ? '#eef3e8' : (tplId === 'lake' ? '#edf3f0' : (tplId === 'bamboo' ? '#f0f1e6' : '#f4e9cf')));
      c.fillStyle = paperFill; c.fillRect(41, 33, 1118, 754);
      c.fillStyle = isDark ? 'rgba(130,36,28,0.10)' : 'rgba(156,36,29,0.045)'; c.fillRect(72, 56, 1056, 708);
      c.strokeStyle = isDark ? 'rgba(218,170,74,0.72)' : 'rgba(146,36,28,0.72)'; c.lineWidth = 4.2 * lwScale; c.strokeRect(72, 56, 1056, 708);
      c.strokeStyle = isDark ? 'rgba(218,170,74,0.34)' : 'rgba(146,36,28,0.30)'; c.lineWidth = 1.2 * lwScale; c.strokeRect(80, 64, 1040, 692);
      [[64,48],[1118,48],[64,756],[1118,756]].forEach(function (pt) {
        c.fillStyle = isDark ? '#8c2d23' : '#9c241d'; c.fillRect(pt[0], pt[1], 18, 18);
        c.strokeStyle = '#f5c04e'; c.lineWidth = 1.2 * lwScale; c.strokeRect(pt[0] + 2, pt[1] + 2, 14, 14);
      });
      function drawTreeDot(tx, ty, r) {
        c.beginPath(); c.arc(tx, ty, r || 11, 0, Math.PI * 2);
        c.fillStyle = isDark ? 'rgba(66,116,74,0.42)' : 'rgba(96,138,84,0.34)'; c.fill();
        c.beginPath(); c.arc(tx - 3.5, ty - 2.5, (r || 11) * 0.62, 0, Math.PI * 2);
        c.fillStyle = isDark ? 'rgba(84,142,90,0.36)' : 'rgba(122,164,104,0.34)'; c.fill();
      }
      if (tplId === 'imperial') {
        c.beginPath(); c.moveTo(420, 145);
        c.bezierCurveTo(415, 72, 785, 72, 780, 145);
        c.bezierCurveTo(785, 224, 680, 226, 600, 218);
        c.bezierCurveTo(510, 226, 415, 220, 420, 145); c.closePath();
        var pondGrad = c.createRadialGradient(600, 145, 20, 600, 145, 190);
        pondGrad.addColorStop(0, isDark ? 'rgba(34,116,126,0.52)' : 'rgba(116,178,184,0.52)');
        pondGrad.addColorStop(1, isDark ? 'rgba(20,66,76,0.34)' : 'rgba(154,202,200,0.34)');
        c.fillStyle = pondGrad; c.fill();
        c.strokeStyle = isDark ? 'rgba(94,186,196,0.52)' : 'rgba(56,118,126,0.56)'; c.lineWidth = 1.6 * lwScale; c.stroke();
        c.fillStyle = isDark ? '#544230' : '#d8c398';
        c.fillRect(466, 136, 26, 16); c.fillRect(708, 136, 26, 16); c.fillRect(588, 200, 24, 34);
        [[445,94],[755,94],[432,196],[768,196],[390,145],[810,145],[460,554],[740,554]].forEach(function (tr) { drawTreeDot(tr[0], tr[1], 11); });
        c.fillStyle = isDark ? 'rgba(218,174,82,0.13)' : 'rgba(186,138,54,0.16)';
        c.fillRect(576, 64, 48, 692); c.fillRect(80, 382, 1040, 14); c.fillRect(80, 218, 1040, 12); c.fillRect(80, 540, 1040, 16);
        c.strokeStyle = isDark ? 'rgba(212,175,95,0.22)' : 'rgba(136,84,42,0.26)';
        c.lineWidth = 1.4 * lwScale; c.setLineDash([6 * lwScale, 4 * lwScale]);
        c.beginPath(); c.moveTo(472, 68); c.lineTo(472, 750); c.moveTo(728, 68); c.lineTo(728, 750); c.stroke(); c.setLineDash([]);
        c.fillStyle = isDark ? 'rgba(232,202,146,0.48)' : 'rgba(124,68,34,0.46)';
        c.font = 'bold 13px "Noto Serif SC", "Songti SC", serif'; c.textAlign = 'center';
        c.fillText('西 内 六 宫 区', 280, 82); c.fillText('东 内 六 宫 区', 920, 82);
        c.fillText('太液池 · 御花园', 600, 78); c.fillText('— 南 端 前 朝 · 紫 宸 含 元 —', 600, 578);
      } else {
        c.fillStyle = isDark ? 'rgba(218,174,82,0.06)' : 'rgba(186,144,68,0.08)'; c.fillRect(472, 72, 256, 676);
        c.strokeStyle = isDark ? 'rgba(212,175,95,0.20)' : 'rgba(136,84,42,0.22)';
        c.lineWidth = 1.2 * lwScale; c.setLineDash([5 * lwScale, 4 * lwScale]);
        c.beginPath(); c.moveTo(472, 74); c.lineTo(472, 746); c.moveTo(728, 74); c.lineTo(728, 746); c.stroke(); c.setLineDash([]);
        [232, 392, 550].forEach(function (ry) {
          c.fillStyle = isDark ? 'rgba(218,174,82,0.12)' : 'rgba(186,144,68,0.16)'; c.fillRect(84, ry, 1032, 12);
        });
        if (tplId === 'spring') {
          c.beginPath(); c.moveTo(600, 72);
          c.bezierCurveTo(662, 220, 538, 355, 616, 485); c.bezierCurveTo(660, 585, 560, 670, 600, 748);
          c.strokeStyle = isDark ? 'rgba(42,157,143,0.44)' : 'rgba(78,168,162,0.42)'; c.lineWidth = 64; c.lineCap = 'round'; c.stroke();
          c.strokeStyle = isDark ? 'rgba(128,224,214,0.24)' : 'rgba(240,253,250,0.52)'; c.lineWidth = 16; c.stroke();
          [229, 389, 547].forEach(function (by) {
            c.fillStyle = isDark ? '#544230' : '#dfcca4'; c.fillRect(546, by, 108, 18);
            c.strokeStyle = isDark ? '#c6a564' : '#8f6b3e'; c.lineWidth = 1.2 * lwScale; c.strokeRect(546, by, 108, 18);
          });
          [[518,132],[682,190],[514,320],[686,475],[520,635],[682,690]].forEach(function (tr) { drawTreeDot(tr[0], tr[1], 12); });
        } else if (tplId === 'lake') {
          c.beginPath(); c.ellipse(600, 410, 96, 255, 0, 0, Math.PI * 2);
          var lGrad = c.createRadialGradient(600, 410, 20, 600, 410, 240);
          lGrad.addColorStop(0, isDark ? 'rgba(30,112,148,0.52)' : 'rgba(104,174,202,0.46)');
          lGrad.addColorStop(1, isDark ? 'rgba(18,64,88,0.26)' : 'rgba(148,202,214,0.26)');
          c.fillStyle = lGrad; c.fill();
          c.strokeStyle = isDark ? 'rgba(96,178,214,0.50)' : 'rgba(48,116,144,0.50)'; c.lineWidth = 1.5 * lwScale; c.stroke();
          c.fillStyle = isDark ? '#544230' : '#dfcca4'; c.fillRect(492, 401, 216, 18);
          [[510,145],[690,145],[510,675],[690,675]].forEach(function (tr) { drawTreeDot(tr[0], tr[1], 13); });
        } else {
          c.fillStyle = isDark ? 'rgba(218,174,82,0.14)' : 'rgba(186,144,68,0.18)'; c.fillRect(574, 72, 52, 676);
          c.beginPath(); c.arc(600, 410, 74, 0, Math.PI * 2);
          c.fillStyle = isDark ? 'rgba(212,175,95,0.10)' : 'rgba(222,196,142,0.42)'; c.fill();
          c.strokeStyle = isDark ? 'rgba(212,175,95,0.42)' : 'rgba(136,84,42,0.42)'; c.lineWidth = 1.6 * lwScale; c.stroke();
          c.beginPath(); c.arc(600, 410, 48, 0, Math.PI * 2);
          c.strokeStyle = isDark ? 'rgba(212,175,95,0.24)' : 'rgba(136,84,42,0.26)'; c.lineWidth = 1.0 * lwScale; c.stroke();
          [[516,162],[684,162],[516,320],[684,320],[516,500],[684,500],[516,655],[684,655]].forEach(function (tr) { drawTreeDot(tr[0], tr[1], tplId === 'bamboo' ? 14 : 11); });
        }
        c.fillStyle = isDark ? 'rgba(232,202,146,0.48)' : 'rgba(124,68,34,0.46)';
        c.font = 'bold 13px "Noto Serif SC", "Songti SC", serif'; c.textAlign = 'center';
        c.fillText('西  翼  宫  苑', 274, 80);
        c.fillText(tplId === 'spring' ? '中 庭 · 温 泉 玉 脉' : (tplId === 'lake' ? '中 庭 · 碧 波 莲 湖' : (tplId === 'bamboo' ? '中 庭 · 幽 竹 雅 境' : '中 央 御 庭 广 场')), 600, 80);
        c.fillText('东  翼  宫  苑', 926, 80);
      }
      var northTitle = '第' + (pgIdx + 1) + '页 · ' + (curPg ? curPg.name : '皇城后宫') + '（' + tpl.northGate + '）';
      [[600, 56, northTitle], [600, 764, tpl.southGate]].forEach(function (gm) {
        var bw = gm[2].length * 11 + 28;
        c.fillStyle = isDark ? '#7f1d1d' : (tplId === 'secret' ? '#4c1d95' : '#9c241d');
        c.fillRect(gm[0] - bw / 2, gm[1] - 11, bw, 22);
        c.strokeStyle = '#f5c04e'; c.lineWidth = 1.2 * lwScale; c.strokeRect(gm[0] - bw / 2, gm[1] - 11, bw, 22);
        c.fillStyle = '#fff8e7'; c.font = 'bold 11.5px "Noto Serif SC", "Songti SC", serif';
        c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(gm[2], gm[0], gm[1]);
      });
      c.restore();
    } else {
      c.fillStyle = isDark ? '#1e1610' : '#f3e5c3';
      c.fillRect(40, 32, 1120, 756);
    }

    // 8. 外框暗角、方位大字与朱砂篆章
    var edgeVignette = c.createRadialGradient(600, 410, 380, 600, 410, 740);
    edgeVignette.addColorStop(0, 'rgba(0,0,0,0)');
    edgeVignette.addColorStop(1, isDark ? 'rgba(0,0,0,0.48)' : 'rgba(116,74,30,0.28)');
    c.fillStyle = edgeVignette; c.fillRect(0, 0, MAP_W, MAP_H);
    c.strokeStyle = isDark ? 'rgba(204,164,92,0.72)' : 'rgba(66,42,20,0.82)';
    c.lineWidth = 2.0 * lwScale; c.strokeRect(36, 28, 1128, 764);
    c.lineWidth = 0.9 * lwScale; c.strokeRect(41, 33, 1118, 754);
    c.fillStyle = isDark ? '#ebd5a7' : '#2a1a0d';
    c.font = 'bold 17px "Noto Serif SC", "Songti SC", serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('北', 600, 15); c.fillText('南', 600, 806); c.fillText('西', 18, 410); c.fillText('東', 1182, 410);
    drawSealStamp(c, 1124, 42, '大晟舆图', isDark);
    drawSealStamp(c, 50, 752, '盛唐万里', isDark);
  }

  function ensureBaseCache(isDark) {
    var curPg = state.view === 'palace' ? getActivePalacePage() : null;
    var key = state.view + '|' + (isDark ? 'd' : 'l') + '|'
      + (state.view === 'world' ? (state.layers.provinces ? 'p1' : 'p0') : (curPg ? (curPg.id + ':' + curPg.template + ':' + curPg.name) : 'p'));
    if (baseCacheCanvas && baseCacheKey === key) return baseCacheCanvas;
    if (!baseCacheCanvas) {
      baseCacheCanvas = doc.createElement('canvas');
      baseCacheCanvas.width = MAP_W * BASE_CACHE_SCALE;
      baseCacheCanvas.height = MAP_H * BASE_CACHE_SCALE;
      baseCacheCtx = baseCacheCanvas.getContext('2d');
    }
    baseCacheCtx.save();
    baseCacheCtx.setTransform(BASE_CACHE_SCALE, 0, 0, BASE_CACHE_SCALE, 0, 0);
    baseCacheCtx.clearRect(0, 0, MAP_W, MAP_H);
    drawStaticMapScene(baseCacheCtx, isDark, 1, -100, -100, MAP_W + 100, MAP_H + 100);
    baseCacheCtx.restore();
    baseCacheKey = key;
    return baseCacheCanvas;
  }

  function renderCanvasBase() {
    var isDark = isMountedInDark();
    var m = getMetrics();
    var ts = m.baseScale * state.scale;
    var isMob = isMobileAtlas();
    var dpr = Math.min(win.devicePixelRatio || 1, isMob ? 1.5 : 2);
    var targetW = Math.max(1, Math.round(m.vpW * dpr));
    var targetH = Math.max(1, Math.round(m.vpH * dpr));
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    if (stageEl) stageEl.style.transform = 'none';
    canvas.style.transform = 'none';

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = isDark ? '#101518' : '#d8caa8';
    ctx.fillRect(0, 0, m.vpW, m.vpH);
    ctx.setTransform(dpr * ts, 0, 0, dpr * ts, dpr * state.tx, dpr * state.ty);

    // 常用倍率（ts <= 3.2，覆盖 1×~4× 电脑与 1×~6× 手机）直接离屏高速贴图（~0.3ms，提速 100×+！）
    // 超高深放大（ts > 3.2）按需走预编译 Path2D + 视野裁剪矢量精绘，16× 下照样丝滑锐利！
    if (state.view !== 'world' || ts <= (isMob ? 6.5 : 4.8)) {
      var bmp = ensureBaseCache(isDark);
      ctx.drawImage(bmp, 0, 0, MAP_W, MAP_H);
    } else {
      var visPad = 48 / Math.max(1, state.scale);
      var visX0 = (0 - state.tx) / ts - visPad;
      var visY0 = (0 - state.ty) / ts - visPad;
      var visX1 = (m.vpW - state.tx) / ts + visPad;
      var visY1 = (m.vpH - state.ty) / ts + visPad;
      var lwScale = 1 / Math.pow(Math.max(1, state.scale), 0.52);
      drawStaticMapScene(ctx, isDark, lwScale, visX0, visY0, visX1, visY1);
    }

    ctx.restore();
    paintState = { tx: state.tx, ty: state.ty, totalScale: ts, vpW: m.vpW, vpH: m.vpH };
  }

  // ===== 交互 SVG 叠加层（三级 LOD + 自动稳住字号与线宽，最高 16× 依然锐利） =====
  // 按真实屏幕像素密度 ts = baseScale * state.scale 自动分级（手机窄屏与电脑宽屏呈现完全一致的地图密度！）
  function getWorldLodTier(tsVal) {
    var ts = tsVal != null ? tsVal : (getMetrics().baseScale * state.scale);
    if (ts >= 3.80) return 4;
    if (ts >= 2.45) return 3;
    if (ts >= 1.35) return 2;
    return 1;
  }

  function updateZoomBadge() {
    var badge = doc.getElementById('zoomBadge');
    if (!badge) return;
    if (state.view === 'palace') {
      badge.textContent = '皇城后宫 ' + state.scale.toFixed(1) + '×（上限 6× · 点空地敕建，点宫殿分妃）';
      return;
    }
    var zt = getWorldLodTier();
    var hint = zt === 1
      ? ' · 省名与都城概览（继续放大展开州府）'
      : (zt === 2 ? ' · 大区级（州府与省名智能避让）'
        : (zt === 3 ? ' · 省域级（今名与山川展开）' : ' · 细部级（全城＋山川＋商道名）'));
    badge.textContent = '倍率 ' + state.scale.toFixed(1) + '×' + hint;
  }

  function renderWorldSvg() {
    var m = getMetrics();
    var ts = m.baseScale * state.scale;
    svgEl.setAttribute('viewBox', '0 0 ' + m.vpW + ' ' + m.vpH);

    var activeRoute = (state.selectedId && state.selectedId !== state.currentCityId)
      ? calcShortestRoute(state.currentCityId, state.selectedId) : null;
    var zTier = getWorldLodTier(ts); // 按真实屏幕密度分层：Z1(ts<1.35) Z2(<2.45) Z3(<3.80) Z4(>=3.80)

    // 参照 MapLibre v8 / 高德稳态字阶：Z1 清爽略收(0.88)，放大至 24× 稳在 0.96~1.06
    var screenFactor = zTier === 1 ? 0.88 : Math.min(1.06, 0.96 + 0.03 * Math.log2(Math.max(1, ts)));
    var invScale = screenFactor / Math.max(0.25, ts);
    var strokeComp = 1 / Math.pow(Math.max(0.45, ts), 0.82);
    var realmScale = Math.max(0.28, 0.84 / Math.pow(Math.max(0.6, ts), 0.66));

    // 高德 / MapLibre 屏幕像素级 2D 碰撞盒（AABB + text-padding）
    var occupied = [];
    function overlaps(b, pad) {
      var p = pad || 0;
      for (var i = 0; i < occupied.length; i++) {
        var o = occupied[i];
        if (b.x0 - p < o.x1 && b.x1 + p > o.x0 && b.y0 - p < o.y1 && b.y1 + p > o.y0) return true;
      }
      return false;
    }
    function textBoxPx(cx, cy, str, fontPx, anchor) {
      var w = 0;
      for (var i = 0; i < str.length; i++) w += (str.charCodeAt(i) > 127 ? fontPx : fontPx * 0.58);
      w = (w + 5) * screenFactor;
      var hh = (fontPx + 2.5) * screenFactor;
      if (anchor === 'start') return { x0: cx, y0: cy - hh * 0.72, x1: cx + w, y1: cy + hh * 0.35 };
      if (anchor === 'end') return { x0: cx - w, y0: cy - hh * 0.72, x1: cx, y1: cy + hh * 0.35 };
      return { x0: cx - w / 2, y0: cy - hh * 0.72, x1: cx + w / 2, y1: cy + hh * 0.35 };
    }

    var h = '<defs><clipPath id="innerFrameClip"><rect x="41" y="33" width="1118" height="754"/></clipPath></defs>';
    h += '<g id="amSvgCamera" transform="translate(' + state.tx.toFixed(2) + ',' + state.ty.toFixed(2) + ') scale(' + ts.toFixed(5) + ')">';
    h += '<g clip-path="url(#innerFrameClip)">';

    // 1. 航线与驿道
    var routeLabelCandidates = [];
    EDGES.forEach(function (e) {
      var a = NODE_MAP[e[0]], b = NODE_MAP[e[1]], t = e[3], lbl = e[4];
      if (!a || !b) return;
      if ((t === 'canal' || t === 'river') && !state.layers.canal) return;
      if ((t === 'silk' || t === 'sea') && !state.layers.silk) return;
      if ((a.kind === 'foreign' || b.kind === 'foreign' || a.kind === 'frontier' || b.kind === 'frontier') && !state.layers.frontier && t === 'road') return;
      if (t === 'road' && zTier < 2 && a.kind !== 'capital' && b.kind !== 'capital') return;
      var cls = (t === 'canal' || t === 'river') ? 'am-canal-path' : (t === 'silk' ? 'am-silk-path' : (t === 'sea' ? 'am-sea-path' : 'am-road-path'));
      var baseW = (t === 'canal' || t === 'river') ? 1.85 : (t === 'silk' ? 1.65 : (t === 'sea' ? 1.5 : 1.0));
      var dash = (t === 'canal' || t === 'river' || t === 'silk')
        ? ((5 * strokeComp).toFixed(2) + ' ' + (4 * strokeComp).toFixed(2))
        : (t === 'sea' ? ((3 * strokeComp).toFixed(2) + ' ' + (5 * strokeComp).toFixed(2)) : 'none');
      var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 + (t === 'sea' ? 16 : -7);
      var styleAttr = 'stroke-width:' + (baseW * strokeComp).toFixed(3) + 'px;' + (dash !== 'none' ? 'stroke-dasharray:' + dash + ';' : '');
      h += '<path d="M ' + a.x + ' ' + a.y + ' Q ' + mx + ' ' + my + ' ' + b.x + ' ' + b.y + '" class="' + cls + '" style="' + styleAttr + '"/>';
      if (zTier >= 4 && lbl) {
        var qx = 0.25 * a.x + 0.5 * mx + 0.25 * b.x;
        var qy = 0.25 * a.y + 0.5 * my + 0.25 * b.y;
        var prio = (t === 'canal' || t === 'silk' || t === 'sea') ? 2 : 1;
        routeLabelCandidates.push({ x: qx, y: qy, text: lbl, type: t, prio: prio });
      }
    });

    // 2. 当前算路高亮流光轨迹
    if (activeRoute && activeRoute.pathIds.length > 1) {
      var actW = (2.8 * strokeComp).toFixed(3);
      var actDash = (8 * strokeComp).toFixed(2) + ' ' + (6 * strokeComp).toFixed(2);
      for (var ri = 0; ri < activeRoute.pathIds.length - 1; ri++) {
        var p1 = NODE_MAP[activeRoute.pathIds[ri]], p2 = NODE_MAP[activeRoute.pathIds[ri + 1]];
        var seg = activeRoute.segments[ri];
        var rmx = (p1.x + p2.x) / 2, rmy = (p1.y + p2.y) / 2 + (seg && seg.type === 'sea' ? 16 : -7);
        h += '<path d="M ' + p1.x + ' ' + p1.y + ' Q ' + rmx + ' ' + rmy + ' ' + p2.x + ' ' + p2.y + '" class="am-active-path" style="stroke-width:' + actW + 'px;stroke-dasharray:' + actDash + ';"/>';
      }
    }

    // 3. 大洋名与域外大国底字（开启省界时「大晟」自动柔化为背景水印，把前景让给省名与都城！）
    var realmOpacity = zTier >= 3 ? '0.14' : (zTier === 2 ? '0.32' : '0.84');
    var oceanOpacity = zTier >= 3 ? '0.42' : '0.72';
    OCEAN_LABELS.forEach(function (ol) {
      var p = project(ol.lon, ol.lat);
      h += '<g transform="translate(' + p[0].toFixed(1) + ',' + p[1].toFixed(1) + ') scale(' + realmScale.toFixed(3) + ')" opacity="' + oceanOpacity + '">'
        + '<text x="0" y="0" text-anchor="middle" class="am-ocean-lbl">' + ol.text + '</text></g>';
    });
    REALM_LABELS.forEach(function (rl) {
      var p = project(rl.lon, rl.lat);
      var isDasheng = rl.text.indexOf('晟') >= 0;
      var isTufan = rl.text.indexOf('吐') >= 0;
      var op = (isDasheng && state.layers.provinces && zTier <= 2) ? '0.20' : realmOpacity;
      h += '<g opacity="' + op + '" transform="translate(' + p[0].toFixed(1) + ',' + p[1].toFixed(1) + ') scale(' + realmScale.toFixed(3) + ')">';
      h += '<text x="0" y="0" text-anchor="middle" class="am-realm-title" style="font-size:' + rl.size + 'px">' + rl.text + '</text>';
      if (state.showModern && zTier === 1 && !isDasheng && !(isTufan && state.layers.provinces)) {
        h += '<text x="0" y="13" text-anchor="middle" class="am-realm-sub">' + rl.mod + '</text>';
      }
      h += '</g>';
    });

    // 4. 城池优先级排序（symbol-sort-key）＋ MapLibre 8 方位智能避让（text-variable-anchor）
    var visibleNodes = NODES.filter(function (n) {
      var isHere = n.id === state.currentCityId;
      var isSel = n.id === state.selectedId;
      var inRoute = activeRoute && activeRoute.pathIds.indexOf(n.id) >= 0;
      if ((n.kind === 'foreign' || n.kind === 'frontier') && !state.layers.frontier && !isHere && !isSel && !inRoute) return false;
      return true;
    });

    var nodeIconBoxes = {};
    visibleNodes.forEach(function (n) {
      var sx = n.x * ts, sy = n.y * ts;
      nodeIconBoxes[n.id] = { x0: sx - 5, y0: sy - 5, x1: sx + 5, y1: sy + 5 };
    });

    // Z1 省名＋都城概览：仅展示大晟三京都城（西京长安/东都洛阳/北都太原）+ 吾身/已选；其余州府收为精致小圆点，画面彻底清爽！
    var z1Capitals = { changan:1, luoyang:1, taiyuan:1 };
    var sortedNodes = visibleNodes.slice().sort(function (a, b) {
      function prio(n) {
        if (n.id === state.currentCityId) return 100;
        if (n.id === state.selectedId) return 96;
        if (n.id === 'changan' || n.id === 'luoyang' || n.id === 'taiyuan') return 92;
        if (activeRoute && activeRoute.pathIds.indexOf(n.id) >= 0) return 88;
        if (n.kind === 'capital') return 82;
        if (n.tier === 1) return 70;
        if (n.kind === 'frontier') return 58;
        return 50;
      }
      return prio(b) - prio(a);
    });

    // Z1 预留域外大国底字区（排除「大晟」与「吐蕃」，让中国省名和都城主导前景）
    if (zTier === 1) {
      REALM_LABELS.forEach(function (rl) {
        if (rl.text.indexOf('晟') >= 0 || rl.text.indexOf('吐') >= 0) return;
        var rp = project(rl.lon, rl.lat);
        var rsx = rp[0] * ts, rsy = rp[1] * ts;
        var rw = rl.text.length * rl.size * 0.36;
        occupied.push({ x0: rsx - rw, y0: rsy - 9, x1: rsx + rw, y1: rsy + 12 });
      });
    }

    var nodeLabelPlan = {};
    // 8 方位 text-variable-anchor 候选（上/右/下/左 + 四个对角方位）
    var anchorCands = [
      { pos: 'top',    tx: 0,   ty: -9,   anchor: 'middle', subX: 0,   subY: 14 },
      { pos: 'right',  tx: 9,   ty: 3.5,  anchor: 'start',  subX: 9,   subY: 14 },
      { pos: 'bottom', tx: 0,   ty: 15,   anchor: 'middle', subX: 0,   subY: 25 },
      { pos: 'left',   tx: -9,  ty: 3.5,  anchor: 'end',    subX: -9,  subY: 14 },
      { pos: 'tr',     tx: 8,   ty: -7,   anchor: 'start',  subX: 8,   subY: 4  },
      { pos: 'tl',     tx: -8,  ty: -7,   anchor: 'end',    subX: -8,  subY: 4  },
      { pos: 'br',     tx: 8,   ty: 13,   anchor: 'start',  subX: 8,   subY: 23 },
      { pos: 'bl',     tx: -8,  ty: 13,   anchor: 'end',    subX: -8,  subY: 23 }
    ];

    sortedNodes.forEach(function (n) {
      var isHere = n.id === state.currentCityId;
      var isSel = n.id === state.selectedId;
      var mustShow = isHere || isSel;
      if (zTier === 1 && !mustShow && !z1Capitals[n.id]) return;

      var sx = n.x * ts, sy = n.y * ts;
      var titleStr = n.short;
      var modShort = n.modern.split('·')[0];
      // Z1 彻底隐藏今名副标，保证省名与都城极度干净
      var showSub = state.showModern && modShort !== n.short && (zTier >= 3 || (zTier >= 2 && isSel));
      var fontPx = n.kind === 'capital' ? 12.2 : 11.2;

      var picked = null;
      var padPx = zTier === 1 ? 2.5 : (zTier === 2 ? 4 : 3);
      for (var ci = 0; ci < anchorCands.length; ci++) {
        var c = anchorCands[ci];
        var bMain = textBoxPx(sx + c.tx * screenFactor, sy + c.ty * screenFactor, titleStr, fontPx, c.anchor);
        var box = bMain;
        if (showSub) {
          var bSub = textBoxPx(sx + c.subX * screenFactor, sy + c.subY * screenFactor, modShort, 9.5, c.anchor);
          box = { x0: Math.min(bMain.x0, bSub.x0), y0: Math.min(bMain.y0, bSub.y0), x1: Math.max(bMain.x1, bSub.x1), y1: Math.max(bMain.y1, bSub.y1) };
        }
        if (isHere) {
          if (zTier === 1 && n.id === 'changan') {
            box = { x0: Math.min(box.x0, sx - 32 * screenFactor), y0: Math.min(box.y0, sy - 3), x1: Math.max(box.x1, sx - 4), y1: Math.max(box.y1, sy + 11) };
          } else {
            box = { x0: Math.min(box.x0, sx + 6), y0: Math.min(box.y0, sy - 13), x1: Math.max(box.x1, sx + 36 * screenFactor), y1: Math.max(box.y1, sy + 5) };
          }
        }
        if (mustShow || !overlaps(box, padPx)) {
          picked = { c: c, box: box, showSub: showSub, modShort: modShort };
          break;
        }
      }
      if (picked) {
        occupied.push(picked.box);
        nodeLabelPlan[n.id] = picked;
      }
    });

    // 为城标中心留白（Z1 仅保护已出字的都城标点，让出最大空间给省名）
    visibleNodes.forEach(function (n) {
      if (zTier > 1 || nodeLabelPlan[n.id]) occupied.push(nodeIconBoxes[n.id]);
    });

    // 5. 省名展示（Z1 全图概览起即展示省名！按省域面积大→小排序 + 2D 碰撞避让，干净清爽绝不叠字）
    if (ts <= 9.0 && state.layers.provinces && GEO.provinces && GEO.provinces.length) {
      var sortedProvs = getGeoCache().sortedProvs || [];
      var pFontPx = zTier === 1 ? 9.4 : 10.5;
      var pPad = zTier === 1 ? 1.5 : 4.5;
      var pCls = zTier === 1 ? 'am-prov-lbl is-z1' : 'am-prov-lbl';
      sortedProvs.forEach(function (pv) {
        if (!pv.c || !pv.n) return;
        if (zTier === 1 && (pv.n === '香港' || pv.n === '澳门' || pv.n === '天津' || pv.n === '上海' || pv.n === '北京')) return;
        var psx = pv.c[0] * ts, psy = pv.c[1] * ts;
        var pBox = textBoxPx(psx, psy, pv.n, pFontPx, 'middle');
        if (overlaps(pBox, pPad)) return;
        occupied.push(pBox);
        h += '<g transform="translate(' + pv.c[0].toFixed(1) + ',' + pv.c[1].toFixed(1) + ') scale(' + invScale.toFixed(4) + ')">'
          + '<text x="0" y="0" text-anchor="middle" class="' + pCls + '">' + pv.n + '</text></g>';
      });
    }

    // 6. 山川水脉名（Z3 ≥ 2.8× 按碰撞避让浮现）
    if (zTier >= 3) {
      (getGeoCache().geoLabels || []).forEach(function (gl) {
        var gsx = gl.x * ts, gsy = gl.y * ts;
        var gBox = textBoxPx(gsx, gsy, gl.text, 11.5, 'middle');
        if (overlaps(gBox, 5)) return;
        occupied.push(gBox);
        var cls = gl.kind === 'rv' ? 'am-geo-rv' : 'am-geo-mt';
        h += '<g transform="translate(' + gl.x.toFixed(1) + ',' + gl.y.toFixed(1) + ') scale(' + invScale.toFixed(4) + ')">'
          + '<text x="0" y="0" text-anchor="middle" class="' + cls + '">' + gl.text + '</text></g>';
      });
    }

    // 7. 商道/运河名（Z4 ≥ 4.5× 按碰撞避让浮现）
    if (zTier >= 4) {
      routeLabelCandidates.sort(function (x, y) { return y.prio - x.prio; });
      routeLabelCandidates.forEach(function (rc) {
        var rsx = rc.x * ts, rsy = rc.y * ts;
        var rBox = textBoxPx(rsx, rsy, rc.text, 10, 'middle');
        if (overlaps(rBox, 6)) return;
        occupied.push(rBox);
        var rcls = 'am-route-lbl' + ((rc.type === 'canal' || rc.type === 'river') ? ' is-canal' : (rc.type === 'silk' ? ' is-silk' : (rc.type === 'sea' ? ' is-sea' : '')));
        h += '<g transform="translate(' + rc.x.toFixed(1) + ',' + rc.y.toFixed(1) + ') scale(' + invScale.toFixed(4) + ')">'
          + '<text x="0" y="0" text-anchor="middle" class="' + rcls + '">' + rc.text + '</text></g>';
      });
    }

    // 8. 渲染 39 座交互城池（text-optional 精致图例 + 即时悬浮提示）
    visibleNodes.forEach(function (n) {
      var isHere = n.id === state.currentCityId;
      var isSel = n.id === state.selectedId;
      var plan = nodeLabelPlan[n.id];
      var assets = state.layers.assets ? (state.simAssets[n.id] || []) : [];
      var evt = state.layers.assets ? (state.simEvents[n.id] || '') : '';
      var showBadges = zTier >= 3;

      h += '<g class="am-node" data-node-id="' + n.id + '" transform="translate(' + n.x + ',' + n.y + ') scale(' + invScale.toFixed(4) + ')">';
      h += '<circle cx="0" cy="0" r="16" fill="transparent" class="am-hit-ring"/>';
      if (isHere) h += '<circle cx="0" cy="0" r="9.5" class="am-here-ring"/>';
      if (isSel) h += '<circle cx="0" cy="0" r="10" class="am-sel-ring" fill="none" stroke="var(--am-gold)" stroke-width="2" stroke-dasharray="3 2"/>';

      if (n.kind === 'capital') {
        h += '<rect x="-4.6" y="-4.6" width="9.2" height="9.2" rx="1.6" fill="#9c241d" stroke="#fff7e8" stroke-width="1.3"/>';
        h += '<rect x="-1.9" y="-1.9" width="3.8" height="3.8" fill="#f5c04e"/>';
      } else if (n.kind === 'foreign') {
        h += '<polygon points="0,-5.4 5.4,0 0,5.4 -5.4,0" fill="#8b4513" stroke="#fff7e8" stroke-width="1.1"/>';
      } else if (n.kind === 'frontier') {
        h += '<polygon points="0,-5.2 4.8,3.8 -4.8,3.8" fill="#b45309" stroke="#fff7e8" stroke-width="1.1"/>';
      } else {
        h += '<circle cx="0" cy="0" r="' + (plan ? '3.6' : '2.5') + '" fill="#faf0d7" stroke="#9c241d" stroke-width="1.5"/>';
      }

      if (plan) {
        var lblCls = n.kind === 'capital' ? 'am-city-lbl is-capital' : 'am-city-lbl';
        h += '<text x="' + plan.c.tx + '" y="' + plan.c.ty + '" text-anchor="' + plan.c.anchor + '" class="' + lblCls + '">' + n.short + '</text>';
        if (plan.showSub) {
          h += '<text x="' + plan.c.subX + '" y="' + plan.c.subY + '" text-anchor="' + plan.c.anchor + '" class="am-city-mod">' + plan.modShort + '</text>';
        }
      }
      if (isHere) {
        var hOffX = (zTier === 1 && n.id === 'changan') ? -32 : 8;
        var hOffY = (zTier === 1 && n.id === 'changan') ? 4 : -7;
        h += '<g transform="translate(' + hOffX + ',' + hOffY + ')"><rect x="0" y="-7.5" width="26" height="13.5" rx="2.5" fill="#b91c1c" stroke="#fff4e0" stroke-width="0.9"/>'
          + '<text x="13" y="2" text-anchor="middle" fill="#fff7ea" font-size="8.8" font-weight="700">吾身</text></g>';
      }
      if (assets.length && showBadges) {
        var by = (plan && plan.showSub && plan.c.pos !== 'bottom') ? 18 : 9;
        h += '<g transform="translate(-22,' + by + ')"><rect x="0" y="0" width="29" height="12" rx="2.5" fill="#d99b26"/>'
          + '<text x="14.5" y="8.8" text-anchor="middle" fill="#1e1204" font-size="8.2" font-weight="700">产×' + assets.length + '</text></g>';
      } else if (assets.length && !showBadges) {
        h += '<circle cx="-7" cy="6" r="2.4" fill="#d99b26" stroke="#fff8e8" stroke-width="0.8"/>';
      }
      if (evt && showBadges) {
        var by2 = (plan && plan.showSub && plan.c.pos !== 'bottom') ? 18 : 9;
        h += '<g transform="translate(' + (assets.length ? '10' : '-13') + ',' + by2 + ')"><rect x="0" y="0" width="26" height="12" rx="2.5" fill="#0f766e"/>'
          + '<text x="13" y="8.8" text-anchor="middle" fill="#f0fdfa" font-size="8.2" font-weight="700">风闻</text></g>';
      } else if (evt && !showBadges) {
        h += '<circle cx="7" cy="6" r="2.4" fill="#0f766e" stroke="#fff8e8" stroke-width="0.8"/>';
      }
      h += '</g>';
    });

    h += '</g></g>';
    svgEl.innerHTML = h;
    lastSvgScale = state.scale;
    lastLodKey = String(zTier);
    updateZoomBadge();
  }

  function escHtml(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  var floatToastTimer = null;
  function showDrawerToast(msg) {
    var box = doc.getElementById('amFloatToast');
    var txt = doc.getElementById('amFloatToastText');
    if (!box || !txt) return;
    txt.textContent = msg;
    box.classList.add('is-show');
    if (floatToastTimer) clearTimeout(floatToastTimer);
    floatToastTimer = setTimeout(function () { box.classList.remove('is-show'); }, msg.length > 55 ? 8500 : 4200);
  }

  // ===== v1.8.8 盛唐市井活商机与只读参考行情（只读 stat_data，不扣款、不写 MVU） =====
  var CITY_MARKET_KEYS = ['米粮', '官盐', '绢布', '肉蔬', '雇工', '运脚'];
  var CITY_MARKET_KEYWORDS = ['断运', '漕运', '灾荒', '旱涝', '战事', '边市', '税令'];
  var CITY_MARKET_BADGE_META = {
    '缺': { key: 'short', rank: 4 },
    '↑偏紧': { key: 'tight', rank: 3 },
    '稳': { key: 'stable', rank: 2 },
    '↓充裕': { key: 'ample', rank: 1 }
  };

  function collectTextStrings(v, out, depth) {
    if (v === null || v === undefined || depth > 7 || out.length > 160) return;
    if (typeof v === 'string') { var t = v.trim(); if (t) out.push(t); return; }
    if (typeof v !== 'object') return;
    if (Array.isArray(v)) { v.forEach(function (x) { collectTextStrings(x, out, depth + 1); }); return; }
    Object.keys(v).forEach(function (k) {
      if (k === 'id' || k === '编号') return;
      collectTextStrings(v[k], out, depth + 1);
    });
  }
  function isActiveWorldEvent(ev) {
    if (ev === null || ev === undefined) return false;
    if (typeof ev === 'string') return !!ev.trim();
    if (typeof ev !== 'object' || Array.isArray(ev)) return false;
    if (ev.已结束 === true || ev.已完结 === true || ev.活跃 === false) return false;
    var st = String(ev.阶段 || ev.状态 || '').trim();
    if (/已收束|已取消|已完结|已结束|完结|取消|终止/.test(st)) return false;
    return true;
  }
  function collectActiveWorldEventTexts() {
    var texts = [], seen = Object.create(null), eventCount = 0;
    var st = state.currentStat;
    if (!st || typeof st !== 'object') return { texts: texts, eventCount: 0 };
    var world = st.世界运行;
    if (!world || typeof world !== 'object') return { texts: texts, eventCount: 0 };
    function pushEvent(ev, kind) {
      var active = kind === '事件' ? isActiveWorldEvent(ev) : (isActiveWorldEvent(ev) || typeof ev === 'string');
      if (!active) return;
      eventCount++;
      var arr = [];
      collectTextStrings(ev, arr, 0);
      arr.forEach(function (t) { if (!seen[t]) { seen[t] = 1; texts.push(t); } });
    }
    ['事件', '活跃事件', '当前事件'].forEach(function (key) {
      var bucket = world[key];
      if (typeof bucket === 'string') { pushEvent(bucket, key); return; }
      if (Array.isArray(bucket)) { bucket.forEach(function (ev) { pushEvent(ev, key); }); return; }
      if (isPlainObj(bucket)) {
        Object.keys(bucket).forEach(function (k) { pushEvent(bucket[k], key); });
      }
    });
    return { texts: texts, eventCount: eventCount };
  }
  function scanCityMarketSignals() {
    var collected = collectActiveWorldEventTexts();
    var texts = collected.texts;
    var joined = texts.join('\n');
    var found = Object.create(null), keywords = [];
    CITY_MARKET_KEYWORDS.forEach(function (kw) {
      if (joined.indexOf(kw) >= 0) { found[kw] = true; keywords.push(kw); }
    });
    var stateMap = Object.create(null);
    CITY_MARKET_KEYS.forEach(function (cat) { stateMap[cat] = { badges: [], signals: [] }; });
    function applySignal(cat, badge, kw) {
      var slot = stateMap[cat];
      if (!slot) return;
      if (slot.badges.indexOf(badge) < 0) slot.badges.push(badge);
      if (slot.signals.indexOf(kw) < 0) slot.signals.push(kw);
    }
    var rules = [
      { kw: '断运', effects: { '米粮': '↑偏紧', '官盐': '↑偏紧', '绢布': '↑偏紧', '运脚': '缺' } },
      { kw: '灾荒', effects: { '米粮': '缺', '肉蔬': '↑偏紧' } },
      { kw: '旱涝', effects: { '米粮': '↑偏紧', '肉蔬': '↑偏紧' } },
      { kw: '战事', effects: { '官盐': '↑偏紧', '绢布': '↑偏紧', '雇工': '↑偏紧', '运脚': '↑偏紧' } },
      { kw: '边市', effects: { '绢布': '↑偏紧', '运脚': '↑偏紧' } },
      { kw: '税令', effects: { '官盐': '↑偏紧', '绢布': '↑偏紧', '雇工': '↑偏紧', '运脚': '↑偏紧' } }
    ];
    rules.forEach(function (rule) {
      if (!found[rule.kw]) return;
      Object.keys(rule.effects).forEach(function (cat) { applySignal(cat, rule.effects[cat], rule.kw); });
    });
    if (found['漕运']) {
      var chaoTexts = texts.filter(function (t) { return t.indexOf('漕运') >= 0; });
      var negRe = /断|阻|停|塞|绝|废|滞|延误|漂没|灾|涸|浅|不通|失期|积压|瘫痪|吃紧/;
      var posRe = /畅通|顺行|直达|抵港|到港|满载|丰产|丰收|开仓|充裕|运抵|疏通|正常|平稳|源源/;
      var chaoNeg = chaoTexts.some(function (t) { return negRe.test(t); });
      var chaoPos = chaoTexts.some(function (t) { return posRe.test(t); });
      var chaoEffects = chaoNeg
        ? { '米粮': '↑偏紧', '官盐': '↑偏紧', '运脚': '↑偏紧' }
        : (chaoPos ? { '米粮': '↓充裕', '官盐': '↓充裕', '运脚': '↓充裕' } : { '米粮': '稳' });
      Object.keys(chaoEffects).forEach(function (cat) { applySignal(cat, chaoEffects[cat], '漕运'); });
    }
    var byCategory = {};
    CITY_MARKET_KEYS.forEach(function (cat) {
      var badges = stateMap[cat].badges.slice().sort(function (a, b) {
        return CITY_MARKET_BADGE_META[b].rank - CITY_MARKET_BADGE_META[a].rank;
      });
      var chosen = badges[0] || '稳';
      byCategory[cat] = { badge: chosen, meta: CITY_MARKET_BADGE_META[chosen], signals: stateMap[cat].signals };
    });
    return { eventCount: collected.eventCount, keywords: keywords, byCategory: byCategory };
  }
  function splitMarketBias(raw) {
    var s = String(raw === null || raw === undefined ? '' : raw).trim();
    var idx = s.indexOf('·');
    if (idx < 0) idx = s.indexOf('：');
    if (idx < 0) idx = s.indexOf(':');
    if (idx < 0) return { bias: s || '暂无参考', reason: '暂无本地参考。' };
    return { bias: s.slice(0, idx).trim() || '暂无参考', reason: s.slice(idx + 1).trim() || '暂无本地参考。' };
  }
  function buildCityActionSentence(rawHook) {
    var s = String(rawHook === null || rawHook === undefined ? '' : rawHook).trim();
    if (!s) return '';
    if (!/^我/.test(s)) s = '我' + s;
    if (!/[。！？!?…]$/.test(s)) s += '。';
    return s;
  }
  function buildCityLifeHtml(city) {
    if (!city || city.kind === 'foreign') return '';
    var scene = String(city.scene || '').trim();
    var hot = Array.isArray(city.hotTrades) ? city.hotTrades.map(function (x) { return String(x || '').trim(); }).filter(Boolean).slice(0, 8) : [];
    var hooks = Array.isArray(city.tryHooks) ? city.tryHooks.map(function (x) { return String(x || '').trim(); }).filter(Boolean).slice(0, 2) : [];
    var bias = isPlainObj(city.marketBias) ? city.marketBias : {};
    if (!scene && !hot.length && !hooks.length && !Object.keys(bias).length) return '';
    var market = scanCityMarketSignals();
    var hotHtml = hot.map(function (t) { return '<span class="am-trade-pill">' + escHtml(t) + '</span>'; }).join('');
    var tryHtml = hooks.map(function (h, idx) {
      var sentence = buildCityActionSentence(h);
      return '<button type="button" class="am-try-btn" data-city-id="' + escHtml(city.id || '') + '" data-city-try="' + idx + '" title="' + escHtml(sentence) + '">'
        + '<span class="am-try-seal">不妨一试</span><span class="am-try-text">' + escHtml(sentence) + '</span></button>';
    }).join('');
    var bazaar = '<section class="am-bazaar-card" aria-label="市井小景与热行当">'
      + '<div class="am-city-block-k"><h3 class="am-city-block-title">市井小景 · 热行当 · 不妨一试</h3><span class="am-city-block-note">点选只填入输入框，不自动发送</span></div>'
      + (scene ? '<p class="am-bazaar-scene">' + escHtml(scene) + '</p>' : '')
      + (hotHtml ? '<div class="am-trade-row"><span class="am-trade-label">热行当</span>' + hotHtml + '</div>' : '')
      + (tryHtml ? '<div class="am-try-list">' + tryHtml + '</div>' : '<div class="am-court-empty">此地暂无现成行动引子，可自由在城中寻访。</div>')
      + '</section>';
    var rowsHtml = CITY_MARKET_KEYS.map(function (cat) {
      var parsed = splitMarketBias(bias[cat]);
      var sig = market.byCategory[cat] || { badge: '稳', meta: CITY_MARKET_BADGE_META['稳'], signals: [] };
      var sigText = sig.signals.length ? ('活跃事件信号：' + sig.signals.join('、')) : '当前活跃事件未见直接信号';
      return '<div class="am-market-item">'
        + '<div class="am-market-head"><span class="am-market-name">' + escHtml(cat) + '</span>'
        + '<span class="am-market-badge" data-market-state="' + sig.meta.key + '" title="' + escHtml(sigText) + '" aria-label="' + escHtml(cat + '动态参考：' + sig.badge + '，' + sigText) + '">' + escHtml(sig.badge) + '</span></div>'
        + '<div class="am-market-bias">' + escHtml(parsed.bias) + '</div>'
        + '<div class="am-market-reason">' + escHtml(parsed.reason) + '</div>'
        + '</div>';
    }).join('');
    var signalSummary = market.eventCount
      ? ('已扫描 ' + market.eventCount + ' 项世界运行活跃事件' + (market.keywords.length ? ('，检出：' + market.keywords.join('、')) : '，未检出指定关键词'))
      : '当前世界运行暂无活跃事件，六类动态均记「稳」';
    var marketBlock = '<section class="am-market-card" aria-label="本地参考行情卡">'
      + '<div class="am-city-block-k"><h3 class="am-city-block-title">本地参考行情卡</h3><span class="am-city-block-note">静态地方偏置 × 当前活跃事件</span></div>'
      + '<p class="am-market-meta">' + escHtml(signalSummary) + '</p>'
      + '<div class="am-market-grid">' + rowsHtml + '</div>'
      + '<div class="am-market-foot"><span class="am-market-readonly">只读参考</span>参考行情，实际成交以在地问价为准</div>'
      + '</section>';
    return '<div class="am-city-life">' + bazaar + marketBlock + '</div>';
  }

  function renderPalaceSvg() {
    var m = getMetrics();
    var ts = m.baseScale * state.scale;
    var isDark = isMountedInDark();
    svgEl.setAttribute('viewBox', '0 0 ' + m.vpW + ' ' + m.vpH);

    var pg = getActivePalacePage();
    var plots = getPagePlots(pg);
    var blds = (pg && pg.buildings) || {};
    var kw = (state.palaceSearch || '').trim().toLowerCase();
    var idxMap = {};
    getAllPalacesIndex().forEach(function (x) { idxMap[x.ref] = x; });

    var h = '<g id="amSvgCamera" transform="translate(' + state.tx.toFixed(2) + ',' + state.ty.toFixed(2) + ') scale(' + ts.toFixed(5) + ')">';

    plots.forEach(function (pl) {
      var b = blds[pl.id];
      var isSel = state.selectedPlotId === pl.id;
      var isSwapSrc = state.palaceSwapFrom === (pg.id + ':' + pl.id);
      var isHi = state.highlightPlotId === (pg.id + ':' + pl.id);
      var isMatch = false;
      if (kw && b) {
        var hay = (b.name + ' ' + (b.motto || '') + ' ' + (b.note || '') + ' ' + (b.tags || []).join(' ')
          + ' ' + (b.main ? b.main.name : '') + ' ' + (b.manager ? b.manager.name : '')
          + ' ' + (b.sides || []).map(function (s) { return s.name; }).join(' ')).toLowerCase();
        isMatch = hay.indexOf(kw) >= 0;
      }
      var cx = pl.x + pl.w / 2;

      h += '<g class="am-node" data-plot-id="' + pl.id + '">';

      if (!b) {
        var fillEmpty = isDark ? 'rgba(212,175,95,0.06)' : 'rgba(148,108,58,0.08)';
        var strokeEmpty = isSwapSrc ? '#f59e0b' : (isSel ? 'var(--am-accent)' : (isDark ? 'rgba(212,175,95,0.38)' : 'rgba(130,86,42,0.44)'));
        h += '<rect x="' + pl.x + '" y="' + pl.y + '" width="' + pl.w + '" height="' + pl.h + '" rx="7" fill="' + fillEmpty + '" stroke="' + strokeEmpty + '" stroke-width="' + (isSel || isSwapSrc ? '3' : '1.5') + '" stroke-dasharray="7 4"/>';
        h += '<text x="' + cx + '" y="' + (pl.y + pl.h / 2 - 8) + '" text-anchor="middle" fill="' + (isDark ? '#d8c39b' : '#76512c') + '" font-size="14" font-weight="700">＋ 敕建新宫殿</text>';
        h += '<text x="' + cx + '" y="' + (pl.y + pl.h / 2 + 14) + '" text-anchor="middle" fill="' + (isDark ? '#a89270' : '#8d6840') + '" font-size="11.5">' + escHtml(pl.zone) + '</text>';
        h += '</g>';
        return;
      }

      var st = PALACE_STYLES[b.style] || PALACE_STYLES.palace;
      var roofCol = isDark ? st.roofDark : st.roofLight;
      var bodyCol = isDark ? st.bodyDark : st.bodyLight;
      var bdrCol = (isSwapSrc || isHi || isMatch) ? '#f59e0b' : (isSel ? 'var(--am-accent)' : (isDark ? st.borderDark : st.borderLight));
      var doubleEave = st.doubleEave || b.luxury === 'wonder';

      if (isSel || isHi || isSwapSrc || isMatch) {
        h += '<rect x="' + (pl.x - 5) + '" y="' + (pl.y - 5) + '" width="' + (pl.w + 10) + '" height="' + (pl.h + 10) + '" rx="10" fill="none" stroke="' + (isHi || isSwapSrc || isMatch ? '#f59e0b' : 'var(--am-accent)') + '" stroke-width="3.2" class="' + (isHi || isSwapSrc || isMatch ? 'am-palace-glow' : '') + '"/>';
      }

      h += '<rect x="' + pl.x + '" y="' + (pl.y + 18) + '" width="' + pl.w + '" height="' + (pl.h - 18) + '" rx="6" fill="' + bodyCol + '" stroke="' + bdrCol + '" stroke-width="' + (isSel ? '2.8' : '1.7') + '"/>';

      var rx0 = pl.x - 6, rx1 = pl.x + pl.w + 6, ryBase = pl.y + 24;
      h += '<path d="M ' + rx0 + ' ' + ryBase + ' Q ' + (pl.x + 14) + ' ' + (pl.y + 8) + ' ' + (pl.x + 28) + ' ' + (pl.y + 4) + ' L ' + (pl.x + pl.w - 28) + ' ' + (pl.y + 4) + ' Q ' + (pl.x + pl.w - 14) + ' ' + (pl.y + 8) + ' ' + rx1 + ' ' + ryBase + ' Z" fill="' + roofCol + '" stroke="' + (isDark ? '#f5d27a' : '#4a2511') + '" stroke-width="1.2"/>';
      if (doubleEave) {
        h += '<path d="M ' + (pl.x + 18) + ' ' + (pl.y + 12) + ' Q ' + (pl.x + 32) + ' ' + (pl.y - 3) + ' ' + (pl.x + 48) + ' ' + (pl.y - 6) + ' L ' + (pl.x + pl.w - 48) + ' ' + (pl.y - 6) + ' Q ' + (pl.x + pl.w - 32) + ' ' + (pl.y - 3) + ' ' + (pl.x + pl.w - 18) + ' ' + (pl.y + 12) + ' Z" fill="' + roofCol + '" stroke="#fde68a" stroke-width="1.1"/>';
      }
      h += '<line x1="' + (pl.x + 28) + '" y1="' + (pl.y + 4) + '" x2="' + (pl.x + pl.w - 28) + '" y2="' + (pl.y + 4) + '" stroke="#fde68a" stroke-width="2.2" stroke-linecap="round"/>';

      var titleTxt = b.name;
      var plaqueW = Math.min(pl.w - 22, Math.max(88, b.name.length * 15 + 36));
      h += '<rect x="' + (cx - plaqueW / 2) + '" y="' + (pl.y + 16) + '" width="' + plaqueW + '" height="24" rx="4" fill="' + (isDark ? '#4a1c15' : '#8c1d18') + '" stroke="#f5c04e" stroke-width="1.3"/>';
      h += '<text x="' + cx + '" y="' + (pl.y + 32.5) + '" text-anchor="middle" fill="#fff7e2" font-size="13.5" font-weight="800" letter-spacing="1">' + escHtml(titleTxt) + '</text>';

      var pTunnels = getTunnelsForRef(pg.id + ':' + pl.id);
      if (pTunnels.length) {
        var tw = pTunnels.length > 1 ? 26 : 18;
        h += '<g transform="translate(' + (pl.x + pl.w - tw - 6) + ',' + (pl.y + 20) + ')"><rect x="0" y="0" width="' + tw + '" height="16" rx="3" fill="#5c3a1a" stroke="#e7c980" stroke-width="0.8"/>'
          + '<text x="' + (tw / 2) + '" y="11.5" text-anchor="middle" fill="#fff7e2" font-size="9.5" font-weight="600">密' + (pTunnels.length > 1 ? pTunnels.length : '') + '</text></g>';
      }
      if (b.pinNote) {
        h += '<circle cx="' + (pl.x + 12) + '" cy="' + (pl.y + 28) + '" r="3" fill="#b45309"/>';
      }

      var contentY = pl.y + 62;
      if (b.mode === 'venue') {
        var mgrTxt = (b.manager && b.manager.name) ? ('管事·' + b.manager.name.split('（')[0]) : '公用功能场所';
        h += '<rect x="' + (cx - 64) + '" y="' + (contentY - 12) + '" width="128" height="21" rx="4" fill="' + (isDark ? 'rgba(180,83,9,0.34)' : 'rgba(180,83,9,0.14)') + '" stroke="rgba(180,83,9,0.55)" stroke-width="1"/>';
        h += '<text x="' + cx + '" y="' + (contentY + 2.5) + '" text-anchor="middle" fill="' + (isDark ? '#e6cfa3' : '#5c3a1a') + '" font-size="11.5" font-weight="600">' + escHtml(mgrTxt) + '</text>';
      } else if (b.main && b.main.name) {
        var rMeta = getRankMeta(b.main.rank);
        var mainLabel = b.main.name.length > 7 ? (b.main.name.slice(0, 6) + '…') : b.main.name;
        var rankW = Math.max(36, b.main.rank.length * 11 + 12);
        var totalBadgeW = Math.min(pl.w - 14, rankW + mainLabel.length * 13 + 14);
        var startX = cx - totalBadgeW / 2;
        h += '<rect x="' + startX + '" y="' + (contentY - 12) + '" width="' + rankW + '" height="20" rx="4" fill="' + rMeta.color + '"/>';
        h += '<text x="' + (startX + rankW / 2) + '" y="' + (contentY + 2) + '" text-anchor="middle" fill="#fffaf0" font-size="11" font-weight="700">' + escHtml(b.main.rank) + '</text>';
        h += '<text x="' + (startX + rankW + 6) + '" y="' + (contentY + 3) + '" text-anchor="start" fill="' + (isDark ? '#fdf2dc' : '#251408') + '" font-size="13.8" font-weight="800">' + escHtml(mainLabel) + '</text>';
      } else {
        h += '<text x="' + cx + '" y="' + (contentY + 2) + '" text-anchor="middle" fill="' + (isDark ? '#a89270' : '#85643e') + '" font-size="12" >正殿空置 · 待赐居</text>';
      }

      var sideList = b.sides || [];
      var footTxt = '';
      if (sideList.length) {
        footTxt = '配殿：' + sideList.slice(0, 2).map(function (s) { return s.name.split('（')[0]; }).join('、') + (sideList.length > 2 ? (' +' + sideList.length + '人') : '');
      } else if (b.note) {
        var maxChars = pl.w >= 210 ? 15 : 11;
        footTxt = b.note.length > maxChars ? (b.note.slice(0, maxChars) + '…') : b.note;
      } else if (b.tags && b.tags.length) {
        footTxt = b.tags.slice(0, 2).join(' ');
      } else if (b.motto) {
        footTxt = '「' + b.motto + '」· ' + st.name;
      } else {
        footTxt = st.name;
      }
      h += '<text x="' + cx + '" y="' + (pl.y + pl.h - 13) + '" text-anchor="middle" fill="' + (isDark ? '#d8c29a' : '#5f3f1e') + '" font-size="11.2" font-weight="600">' + escHtml(footTxt) + '</text>';
      h += '</g>';
    });

    // 选中宫殿若有本页连通暗道，绘出柔和发光密道连线（跨页暗道在下方暗道面板清晰列出）
    var selRefNow = pg.id + ':' + state.selectedPlotId;
    var selPlot = plots.find(function (p) { return p.id === state.selectedPlotId; });
    if (selPlot && blds[state.selectedPlotId]) {
      getTunnelsForRef(selRefNow).forEach(function (item) {
        if (item.other.pageId !== pg.id) return;
        var dstPlot = plots.find(function (p) { return p.id === item.other.plotId; });
        if (!dstPlot) return;
        var x1 = selPlot.x + selPlot.w / 2, y1 = selPlot.y + selPlot.h / 2;
        var x2 = dstPlot.x + dstPlot.w / 2, y2 = dstPlot.y + dstPlot.h / 2;
        var mx = (x1 + x2) / 2 + (y2 - y1) * 0.14;
        var my = (y1 + y2) / 2 - (x2 - x1) * 0.14;
        h += '<path d="M ' + x1 + ' ' + y1 + ' Q ' + mx.toFixed(1) + ' ' + my.toFixed(1) + ' ' + x2 + ' ' + y2 + '" class="am-tunnel-line"/>';
      });
    }

    h += '</g>';
    svgEl.innerHTML = h;
    lastSvgScale = state.scale;
    updateZoomBadge();
  }

  function jumpToPalaceRef(ref) {
    if (!ref) return;
    var parts = String(ref).split(':');
    var pageId = parts[0], plotId = parts[1];
    var pages = state.palaceData.pages || [];
    var pg = pages.find(function (p) { return p.id === pageId; });
    if (!pg) return;
    state.view = 'palace';
    state.activePageId = pg.id;
    state.selectedPlotId = plotId || getPagePlots(pg)[0].id;
    state.highlightPlotId = pg.id + ':' + state.selectedPlotId;
    state.palaceEditing = false;
    state.fsDrawerOpen = true;
    var pl = getPagePlots(pg).find(function (p) { return p.id === state.selectedPlotId; });
    if (pl) {
      var m = getMetrics();
      state.scale = Math.min(getMaxZoom(), Math.max(state.scale, 1.45));
      var ts = m.baseScale * state.scale;
      state.tx = m.vpW / 2 - (pl.x + pl.w / 2) * ts;
      state.ty = m.vpH / 2 - (pl.y + pl.h / 2) * ts;
      clampPan(m);
    }
    renderAll(true);
    setTimeout(function () {
      if (state.highlightPlotId === (pg.id + ':' + state.selectedPlotId)) {
        state.highlightPlotId = '';
        if (state.view === 'palace') renderPalaceSvg();
      }
    }, 2400);
  }

  function triggerPageSlide(dir) {
    var st = doc.getElementById('amStage');
    if (!st) return;
    st.classList.remove('is-slide-next', 'is-slide-prev');
    void st.offsetWidth;
    st.classList.add(dir >= 0 ? 'is-slide-next' : 'is-slide-prev');
  }

  function armConfirm(key) {
    if (state.confirmTimer) { clearTimeout(state.confirmTimer); state.confirmTimer = null; }
    if (state.confirmAction === key) {
      state.confirmAction = '';
      return true;
    }
    state.confirmAction = key;
    state.confirmTimer = setTimeout(function () {
      state.confirmAction = '';
      renderHaremBar();
      if (state.fsDrawerOpen) renderDrawer();
    }, 3500);
    renderHaremBar();
    if (state.fsDrawerOpen) renderDrawer();
    return false;
  }

  function flipPalacePage(delta) {
    if (!state.palaceData || !state.palaceData.emperorUnlocked) return;
    var pages = state.palaceData.pages || [];
    if (pages.length < 2) return;
    var idx = pages.findIndex(function (p) { return p.id === state.activePageId; });
    if (idx < 0) idx = 0;
    var nextIdx = (idx + delta + pages.length) % pages.length;
    var nextPg = pages[nextIdx];
    state.activePageId = nextPg.id;
    state.selectedPlotId = getPagePlots(nextPg)[0].id;
    state.palaceEditing = false;
    state.palaceSubTab = 'overview';
    state.palaceAssignOpen = false;
    state.fsDrawerOpen = false;
    triggerPageSlide(delta);
    resetZoom();
  }

  function renderPageDots() {
    var dotsEl = doc.getElementById('amPageDots');
    if (!dotsEl) return;
    var pages = state.palaceData.pages || [];
    if (state.view !== 'palace' || pages.length < 2) {
      dotsEl.classList.remove('is-show');
      return;
    }
    dotsEl.classList.add('is-show');
    var curIdx = pages.findIndex(function (p) { return p.id === state.activePageId; });
    if (curIdx < 0) curIdx = 0;
    dotsEl.innerHTML = pages.map(function (pg, i) {
      return '<button type="button" class="am-pdot' + (i === curIdx ? ' is-on' : '') + '" data-dot-page="' + pg.id + '" title="第' + (i + 1) + '页 · ' + escHtml(pg.name) + '"></button>';
    }).join('') + '<span style="margin-left:3px;font-weight:700">第 ' + (curIdx + 1) + ' / ' + pages.length + ' 页</span>';
  }

  function renderHaremBar() {
    var bar = doc.getElementById('amHaremBar');
    var prevBtn = doc.getElementById('btnPalacePrev');
    var nextBtn = doc.getElementById('btnPalaceNext');
    if (!bar) return;
    var pages = state.palaceData.pages || [];
    var showArrows = state.view === 'palace' && pages.length > 1;
    if (prevBtn) prevBtn.classList.toggle('is-show', showArrows);
    if (nextBtn) nextBtn.classList.toggle('is-show', showArrows);
    renderPageDots();

    if (state.view !== 'palace' || !state.palaceData.emperorUnlocked) {
      bar.classList.remove('is-show');
      renderNewPagePanel();
      renderDrawPanel();
      return;
    }
    bar.classList.add('is-show');
    var curPg = getActivePalacePage();
    var roster = getPalaceRoster();

    var pageTabsHtml = pages.map(function (pg, i) {
      var cnt = Object.keys(pg.buildings || {}).length;
      var isAct = curPg && curPg.id === pg.id;
      return '<button type="button" class="am-chip' + (isAct ? ' is-on' : '') + '" data-switch-page="' + pg.id + '">'
        + 'P' + (i + 1) + ' · ' + escHtml(pg.name) + ' (' + cnt + ')</button>';
    }).join('');

    var pillsHtml = roster.length
      ? roster.map(function (r) {
          var rm = getRankMeta(r.rank);
          var isAct = state.activePageId === r.pageId && state.selectedPlotId === r.plotId;
          return '<button type="button" class="am-harem-pill' + (isAct ? ' is-active' : '') + '" data-jump-ref="' + r.ref + '" title="点击翻至第' + r.pageNum + '页 · ' + escHtml(r.palaceName) + '">'
            + '<span class="am-rank-dot" style="background:' + rm.color + '"></span>'
            + '<b>' + escHtml(r.name.split('（')[0]) + '</b>'
            + '<span style="color:var(--am-accent);font-weight:700">' + escHtml(r.palaceName) + (r.role === '配殿' ? '(配)' : '') + '</span>'
            + '</button>';
        }).join('')
      : '<span style="opacity:.75">皇城尚空，点地图任意虚线地块即可敕建新宫并安排红颜入住</span>';

    var swapLabel = !state.palaceSwapFrom ? '换位' : (state.palaceSwapFrom === '__PICK_FIRST__' ? '点起点' : '点终点');
    var resetConf = state.confirmAction === 'demo';
    var delConf = state.confirmAction === 'delpage';

    bar.innerHTML = '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px;width:100%">'
      + '<div class="am-page-tabs">'
      + '<span class="am-tag" style="font-weight:600">' + escHtml(state.palaceData.complexName || '大晟皇城 · 内廷后宫') + '</span>'
      + pageTabsHtml
      + '<button type="button" class="am-btn" id="btnToggleNewPage" style="border-style:dashed">' + ico('plus') + '加页</button>'
      + '</div>'
      + '<div class="bar-grp">'
      + '<button type="button" class="am-btn' + (state.drawOpen ? ' is-on' : '') + '" id="btnToggleDraw">' + ico('dice') + '翻牌</button>'
      + '<button type="button" class="am-btn" id="btnOpenHaremEcology" title="打开皇城宫卷的宫闱生态分栏">' + ico('crown') + '宫闱</button>'
      + '<button type="button" class="am-btn' + (state.palaceSwapFrom ? ' is-on' : '') + '" id="btnPalaceSwap">' + ico('swap') + swapLabel + '</button>'
      + '<input type="text" id="inpPalaceSearch" class="am-input" style="min-width:96px;width:118px;padding:3px 7px;font-size:11.5px" placeholder="搜索宫殿或备注" value="' + escHtml(state.palaceSearch) + '">'
      + '<span class="am-more-wrap">'
      + '<button type="button" class="am-btn" id="btnPalaceMore">' + ico('more') + '更多</button>'
      + '<div class="am-more-menu' + (state.palaceMoreOpen ? ' is-open' : '') + '" id="amPalaceMoreMenu">'
      + '<button type="button" class="am-more-item" id="btnPalaceRename">' + ico('edit') + '重命名皇宫/当前页</button>'
      + '<button type="button" class="am-more-item" id="btnPalaceExport">' + ico('download') + '导出与复制蓝图</button>'
      + '<button type="button" class="am-more-item" id="btnPalaceImport">' + ico('upload') + '导入/粘贴蓝图</button>'
      + '<button type="button" class="am-more-item' + (resetConf ? ' is-danger' : '') + '" id="btnPalaceResetDefault">' + ico('rotate') + (resetConf ? '再次点击确认覆盖示范' : '载入双页示范布局') + '</button>'
      + (pages.length > 1 ? '<button type="button" class="am-more-item is-danger" id="btnDelCurPage">' + ico('trash') + (delConf ? '再次点击确认删页' : '删除当前页') + '</button>' : '')
      + '<button type="button" class="am-more-item" id="btnPalaceRetire">' + ico('close') + '退回未称帝（隐藏）</button>'
      + '</div></span>'
      + '</div></div>'
      + '<div class="am-harem-roster" style="width:100%;padding-top:4px;border-top:1px dashed var(--am-border)">'
      + '<button type="button" class="am-harem-roster-toggle" id="btnToggleHaremRoster" aria-expanded="' + (state.haremRosterOpen ? 'true' : 'false') + '">'
      + '按妃寻宫 (' + roster.length + ') ' + (state.haremRosterOpen ? '▾' : '▸')
      + '<span class="am-harem-roster-hint">' + (state.haremRosterOpen ? '点击收起' : '点击展开快速定位') + '</span>'
      + '</button>'
      + (state.haremRosterOpen ? ('<div class="am-harem-roster-list">' + pillsHtml + '</div>') : '') + '</div>';
    renderNewPagePanel();
    renderDrawPanel();
  }

  function renderNewPagePanel() {
    var el = doc.getElementById('amNewPagePanel');
    if (!el) return;
    if (state.view !== 'palace' || !state.addingPageOpen) {
      el.classList.remove('is-show');
      return;
    }
    el.classList.add('is-show');
    // 默认选中最百搭的「通用御庭（16宫·宽敞中庭）」
    var tplOrder = ['courtyard', 'spring', 'lake', 'bamboo', 'imperial'];
    var tplOpts = tplOrder.map(function (k) {
      var t = PALACE_TEMPLATES[k];
      return '<option value="' + k + '">' + t.name + '</option>';
    }).join('');
    el.innerHTML = '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px">'
      + '<span><b>新增宫卷页</b> <span style="color:var(--am-ink-muted)">中央留白御庭布局，适用于东宫、行宫或别苑</span></span>'
      + '<div class="bar-grp">'
      + '<input type="text" id="inpNewPageName" class="am-input" style="min-width:165px" placeholder="页名（如：洛阳行宫、江南别苑）">'
      + '<select id="selNewPageTpl" class="am-select">' + tplOpts + '</select>'
      + '<button type="button" class="am-btn is-primary" id="btnConfirmNewPage">创建并翻页</button>'
      + '<button type="button" class="am-btn" id="btnCancelNewPage">取消</button>'
      + '</div></div>';
  }

  function renderDrawPanel() {
    var dp = doc.getElementById('amDrawPanel');
    if (!dp) return;
    if (state.view !== 'palace' || !state.drawOpen) {
      dp.classList.remove('is-show');
      return;
    }
    dp.classList.add('is-show');
    var res = state.drawResult;
    var flipped = !!(res && res.revealed);
    dp.innerHTML = '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px">'
      + '<div><b>敬事房 · 翻牌与巡幸</b></div>'
      + '<div class="bar-grp">'
      + '<button type="button" class="am-btn is-primary" id="btnDrawSleep">' + ico('dice') + '翻牌侍寝</button>'
      + '<button type="button" class="am-btn" id="btnDrawTour">' + ico('compass') + '巡幸游园</button>'
      + '<button type="button" class="am-btn" id="btnCloseDraw">' + ico('close') + '</button>'
      + '</div></div>'
      + '<div class="am-flip-scene">'
      + '<div class="am-flip-card' + (flipped ? ' is-flipped' : '') + '" id="amFlipCard">'
      + '<div class="am-flip-face am-flip-front">'
      + '<div><span class="am-green-cap">敬事房 · 绿头牌</span><div style="margin-top:6px;font-size:14px;font-weight:800;letter-spacing:1.5px">选择翻牌侍寝或巡幸游园</div></div>'
      + '<span style="opacity:.75">' + ico('palace') + '</span>'
      + '</div>'
      + '<div class="am-flip-face am-flip-back">'
      + (res ? ('<div style="flex:1;min-width:180px"><b>' + '' + escHtml(res.title) + '</b><div style="font-size:11.5px;opacity:.82;margin-top:3px">' + escHtml(res.sub) + '</div></div>'
        + '<div class="bar-grp"><button type="button" class="am-btn" data-jump-ref="' + res.ref + '">' + ico('eye') + '查看</button>'
        + '<button type="button" class="am-btn is-primary" id="btnDrawConfirmCmd">' + ico('scroll') + '确认宣召</button></div>') : '')
      + '</div></div></div>';
  }

  function renderCurrentSvg() {
    if (state.view === 'palace') renderPalaceSvg();
    else renderWorldSvg();
  }

  function syncFsDrawerVis() {
    var modal = doc.getElementById('amDrawerModal');
    var open = !!state.fsDrawerOpen;
    if (modal) {
      modal.classList.toggle('is-open', open);
      modal.setAttribute('aria-hidden', open ? 'false' : 'true');
    }
    if (btnFsReopenEl) btnFsReopenEl.classList.toggle('is-visible', !open);
    try { if (typeof win.__shnScheduleHudFit === 'function') win.__shnScheduleHudFit(); } catch (_eDrFit) {}
  }

  function renderPalaceDrawer(drawer, fsCloseBtn) {
    var pg = getActivePalacePage();
    var plots = getPagePlots(pg);
    var pl = plots.find(function (p) { return p.id === state.selectedPlotId; }) || plots[0];
    state.selectedPlotId = pl.id;
    var curRef = pg.id + ':' + pl.id;
    var b = pg.buildings && pg.buildings[pl.id];
    var aiSummary = buildAiPalaceSummary();
    var subTab = state.palaceSubTab || 'overview';

    function palaceSegBarHtml(tunnelCnt) {
      return '<div class="am-seg-bar">'
        + '<button type="button" class="am-seg-btn' + (subTab === 'overview' ? ' is-on' : '') + '" data-psub="overview">' + ico('palace') + '概览与住客</button>'
        + '<button type="button" class="am-seg-btn' + (subTab === 'event' ? ' is-on' : '') + '" data-psub="event">' + ico('key') + '暗道与宴游' + (tunnelCnt ? (' (' + tunnelCnt + ')') : '') + '</button>'
        + '<button type="button" class="am-seg-btn' + (subTab === 'edit' ? ' is-on' : '') + '" data-psub="edit">' + ico('edit') + '改建与备注</button>'
        + '<button type="button" class="am-seg-btn' + (subTab === 'log' ? ' is-on' : '') + '" data-psub="log">' + ico('scroll') + '碑记与同步</button>'
        + '<button type="button" class="am-seg-btn' + (subTab === 'harem' ? ' is-on' : '') + '" data-psub="harem">' + ico('crown') + '宫闱</button>'
        + '</div>';
    }

    if (!b) {
      if (subTab === 'harem') {
        drawer.innerHTML = '<div class="am-drawer-head">'
          + '<div class="am-drawer-title">' + ico('crown') + '<span>宫闱 · ' + escHtml(state.palaceData.complexName || '大晟皇城 · 内廷后宫') + '</span>'
          + '<span class="am-tag">第 ' + escHtml(pg.name || '后宫卷') + '</span></div>'
          + '<div class="bar-grp">' + fsCloseBtn + '</div></div>'
          + palaceSegBarHtml(0) + renderCourtEcologyHtml();
        syncFsDrawerVis();
        return;
      }
      var curNew = {
        name: '', motto: '', style: pg.template === 'spring' ? 'hot_spring' : (pg.template === 'lake' ? 'waterside' : (pg.template === 'bamboo' ? 'secret_chamber' : 'palace')),
        luxury: 'medium', access: 'token', mode: 'residence', tags: [], note: '', pinNote: false
      };
      drawer.innerHTML = buildPalaceFormHtml(true, curNew, pg, pl, curRef, fsCloseBtn, false);
      syncFsDrawerVis();
      return;
    }

    var st = PALACE_STYLES[b.style] || PALACE_STYLES.palace;
    var lx = LUXURY_TIERS[b.luxury || 'medium'] || LUXURY_TIERS.medium;
    var acc = ACCESS_LEVELS[b.access || 'token'] || ACCESS_LEVELS.token;
    var silver = calcPalaceSilver(b.style, b.luxury || 'medium');
    var tunnels = getTunnelsForRef(curRef);
    var departTunnels = tunnels.filter(function (x) { return x.canGo; });

    // 顶部极简统一入口：只有清晰的「🏮 明面摆驾前往此宫」与（若有暗道）「🗝 走暗道前往」——绝不再出现模棱两可的碎按钮！
    var headerHtml = '<div class="am-drawer-head">'
      + '<div class="am-drawer-title"><span>' + escHtml(b.name) + '</span>'
      + '<span class="am-tag">' + st.name + '·' + lx.name + '（' + silver + '两）</span>'
      + '<span class="am-tag">' + acc.badge + '</span>'
      + (b.motto ? '<span class="am-tag">「' + escHtml(b.motto) + '」</span>' : '')
      + '</div><div class="bar-grp">'
      + '<button type="button" class="am-btn is-primary" id="btnTravelOpenHere" title="生成明面前往此宫行动句与正文注入">' + ico('compass') + '明面摆驾前往</button>'
      + (departTunnels.length === 1
          ? '<button type="button" class="am-btn" data-travel-tunnel="' + departTunnels[0].tn.id + '" title="经暗道秘密往返并生成正文注入">' + ico('key') + '走暗道至 ' + escHtml(departTunnels[0].other.name) + '</button>'
          : (departTunnels.length > 1
              ? '<button type="button" class="am-btn" data-psub="event" title="此宫连有多条暗道，点此选择路线">' + ico('key') + '暗道出发 (' + departTunnels.length + '条)</button>'
              : ''))
      + fsCloseBtn + '</div></div>';

    // 5 段现代分段页签：概览 / 暗道宴游 / 改建 / 碑记 / 宫闱生态
    var segBar = palaceSegBarHtml(tunnels.length);

    var bodyHtml = '';
    var roster = getPalaceRoster();
    var rankOpts = renderRankSelectOptions('美人');

    function renderTunnelListHtml(showDel) {
      if (!tunnels.length) {
        return '<div style="font-size:12px;opacity:.72;margin-top:4px">此宫尚未修筑暗道，可点下方「' + ico('plus') + '修筑暗道」连通任意宫卷里的其他宫殿。</div>';
      }
      return tunnels.map(function (item) {
        var tn = item.tn, ot = item.other;
        return '<div class="am-tunnel-row">'
          + '<div style="flex:1;min-width:180px">'
          + '<div><b>' + escHtml(tn.type) + ' ↔ ' + escHtml(ot.name) + '</b> <span class="am-tag">P' + ot.pageNum + ' · ' + escHtml(item.dir) + '</span></div>'
          + (tn.mechanism ? '<div style="font-size:11px;opacity:.82;margin-top:2px">机关：' + escHtml(tn.mechanism) + '</div>' : '')
          + '<div style="font-size:11px;opacity:.76">保密：' + escHtml(tn.secrecy || TUNNEL_SECRECY[0]) + '</div>'
          + '</div>'
          + '<div class="bar-grp">'
          + '<button type="button" class="am-btn" data-jump-ref="' + ot.ref + '" title="仅切换地图视角看看对方宫殿，不发剧情">' + ico('eye') + '看对方宫</button>'
          + (item.canGo ? '<button type="button" class="am-btn is-on" data-travel-tunnel="' + tn.id + '" title="经此暗道秘密前往并注入本轮正文设定">' + ico('key') + '经此暗道前往</button>' : '<span class="am-tag">仅对方单向可入</span>')
          + (showDel ? '<button type="button" class="am-btn" data-del-tunnel="' + tn.id + '" title="封堵暗道">' + ico('trash') + '</button>' : '')
          + '</div></div>';
      }).join('');
    }

    if (subTab === 'overview') {
      var noteCard = '<div class="am-box"><div class="am-box-k">建筑功用备注与连通暗道</div>'
        + '<div class="am-note-hero">' + (b.note ? escHtml(b.note) : '<span style="opacity:.7">尚未填写备注，可切至「改建与备注」写明用途、机关与规矩。</span>') + '</div>'
        + ((b.tags && b.tags.length) ? ('<div style="margin-top:7px;display:flex;flex-wrap:wrap;gap:5px">' + b.tags.map(function (t) { return '<span class="am-tag">' + escHtml(t) + '</span>'; }).join('') + '</div>') : '')
        + (tunnels.length ? ('<div style="margin-top:8px">' + renderTunnelListHtml(false) + '</div>') : '')
        + '</div>';

      var occCard = '';
      if (b.mode === 'venue') {
        var curMgrRank = (b.manager && b.manager.rank) || '尚宫女史';
        var mgrRankOpts = renderRankSelectOptions(curMgrRank, '尚宫女史');
        var mgrPool = getCandidateFemaleList();
        roster.forEach(function (r) { if (mgrPool.indexOf(r.name) < 0) mgrPool.push(r.name); });
        var mgrArchiveOpts = '<option value="">— 从女性角色档案快选管事 —</option>' + mgrPool.map(function (nm) {
          return '<option value="' + escHtml(nm) + '"' + (b.manager && b.manager.name === nm ? ' selected' : '') + '>' + escHtml(nm) + '</option>';
        }).join('');
        var mgrTxt = (b.manager && b.manager.name) ? (b.manager.rank + ' · ' + b.manager.name) : '暂未委派管事';
        occCard = '<div class="am-box"><div class="am-box-k">公用功能场所 · 管事委派</div>'
          + '<div class="am-res-row"><span><b>当前掌管：</b>' + escHtml(mgrTxt) + '</span><button type="button" class="am-btn" data-psub="event">宣召多妃赴宴</button></div>'
          + (mgrPool.length ? ('<div class="am-form-row"><select id="selMgrArchive" class="am-select" style="flex:1">' + mgrArchiveOpts + '</select></div>') : '')
          + '<div class="am-form-row"><input type="text" id="inpPalaceMgrName" class="am-input" style="flex:1" placeholder="或直接填管事姑姑/掌院姓名" value="' + escHtml(b.manager ? b.manager.name : '') + '">'
          + '<select id="selPalaceMgrRank" class="am-select">' + mgrRankOpts + '</select>'
          + '<button type="button" class="am-btn is-primary" id="btnPalaceSetMgr">委派</button></div></div>';
      } else {
        var mainRow = (b.main && b.main.name)
          ? ('<div class="am-res-row"><div><span class="am-rank-badge" style="background:' + getRankMeta(b.main.rank).color + '">' + escHtml(b.main.rank) + '</span> <b>' + escHtml(b.main.name) + '</b> <span style="opacity:.7">主位</span></div>'
            + '<div class="bar-grp"><button type="button" class="am-btn" data-palace-act="demote-main">移配殿</button><button type="button" class="am-btn" data-palace-act="remove-main">迁出</button></div></div>')
          : '<div class="am-res-row"><span style="opacity:.72">正殿主位空置，点右上角「' + ico('plus') + '安排入住」。</span></div>';
        var sideRows = (b.sides || []).map(function (s, idx) {
          return '<div class="am-res-row"><div><span class="am-rank-badge" style="background:' + getRankMeta(s.rank).color + '">' + escHtml(s.rank) + '</span> <b>' + escHtml(s.name) + '</b> <span style="opacity:.7">配殿</span></div>'
            + '<div class="bar-grp"><button type="button" class="am-btn" data-palace-act="promote-side" data-idx="' + idx + '">升主位</button><button type="button" class="am-btn" data-palace-act="remove-side" data-idx="' + idx + '">迁出</button></div></div>';
        }).join('');

        var assignFormHtml = '';
        if (state.palaceAssignOpen) {
          var rMap = {}; roster.forEach(function (r) { rMap[r.name] = r; });
          var wPool = getCandidateFemaleList();
          roster.forEach(function (r) { if (wPool.indexOf(r.name) < 0) wPool.push(r.name); });
          var wOpts = '<option value="">— 从女性角色档案挑选 —</option>' + wPool.map(function (nm) {
            var h2 = rMap[nm];
            return '<option value="' + escHtml(nm) + '">' + escHtml(nm + (h2 ? (' [P' + h2.pageNum + '·' + h2.palaceName + ']') : ' [未分宫]')) + '</option>';
          }).join('');
          assignFormHtml = '<div style="margin-top:8px;padding-top:8px;border-top:1px dashed var(--am-border)">'
            + '<div class="am-form-row"><select id="selAssignArchive" class="am-select" style="flex:1">' + wOpts + '</select></div>'
            + '<div class="am-form-row"><input type="text" id="inpAssignCustom" class="am-input" style="flex:1" placeholder="或直接填新秀女姓名">'
            + '<select id="selAssignRank" class="am-select">' + rankOpts + '</select>'
            + '<select id="selAssignRole" class="am-select"><option value="main">主位</option><option value="side">配殿</option></select></div>'
            + '<div class="am-form-row"><button type="button" class="am-btn is-primary" id="btnPalaceAssign">确认入住</button>'
            + '<button type="button" class="am-btn" id="btnPalaceAssignCmd">入住并传旨赐居</button></div></div>';
        }
        occCard = '<div class="am-box"><div style="display:flex;align-items:center;justify-content:space-between"><div class="am-box-k">住客名册</div>'
          + '<button type="button" class="am-btn is-primary" id="btnToggleAssignForm" style="padding:2px 8px;font-size:11.5px">' + (state.palaceAssignOpen ? '收起' : '' + ico('plus') + '安排入住') + '</button></div>'
          + mainRow + sideRows + assignFormHtml + '</div>';
      }
      bodyHtml = '<div class="am-grid">' + noteCard + occCard + '</div>';
    } else if (subTab === 'event') {
      // 页签 2：双向多条暗道网管理 ＋ 跨宫多妃宣召宴游（均附带正文注入！）
      var otherPalaces = getAllPalacesIndex().filter(function (x) { return x.ref !== curRef; });
      var dstOpts = otherPalaces.map(function (x) {
        return '<option value="' + x.ref + '">[P' + x.pageNum + '·' + escHtml(x.pageName) + '] ' + escHtml(x.name) + '</option>';
      }).join('');
      var tTypeOpts = TUNNEL_TYPES.map(function (t) { return '<option value="' + t + '">' + t + '</option>'; }).join('');
      var tSecOpts = TUNNEL_SECRECY.map(function (s) { return '<option value="' + escHtml(s) + '">' + escHtml(s) + '</option>'; }).join('');

      var addTunnelForm = state.palaceTunnelAddOpen
        ? ('<div style="margin-top:8px;padding-top:8px;border-top:1px dashed var(--am-border)">'
          + '<div class="am-form-row"><select id="selNewTnDst" class="am-select" style="flex:1">' + dstOpts + '</select>'
          + '<select id="selNewTnType" class="am-select">' + tTypeOpts + '</select></div>'
          + '<div class="am-form-row"><input type="text" id="inpNewTnMech" class="am-input" style="flex:1" placeholder="机关入口备注（如：书架青铜镇纸左旋开启）"></div>'
          + '<div class="am-form-row"><select id="selNewTnSec" class="am-select" style="flex:1">' + tSecOpts + '</select>'
          + '<label style="font-size:11.5px;cursor:pointer"><input type="checkbox" id="chkNewTnBi" checked> 双向互通</label></div>'
          + '<div class="am-form-row"><button type="button" class="am-btn is-primary" id="btnAddTunnelSave">贯通暗道</button>'
          + '<button type="button" class="am-btn" id="btnToggleAddTunnel">取消</button></div></div>')
        : '';

      var tunnelBox = '<div class="am-box"><div style="display:flex;align-items:center;justify-content:space-between">'
        + '<div class="am-box-k">本宫密道网（双向或多条）</div>'
        + '<button type="button" class="am-btn" id="btnToggleAddTunnel" style="padding:3px 8px;font-size:11.5px">' + (state.palaceTunnelAddOpen ? '收起' : ico('plus') + '修筑暗道') + '</button></div>'
        + renderTunnelListHtml(true) + addTunnelForm + '</div>';

      var scenes = [
        ['温泉共浴与药浴小叙', '温泉共浴'],
        ['夜宴丝竹赏乐', '夜宴听曲'],
        ['秘阁私会密谈', '秘阁私会'],
        ['诗酒雅集游园', '诗酒雅集'],
        ['御驾巡幸视察', '巡幸视察']
      ];
      var invitePool = roster.map(function (r) {
        return { key: r.rank + '·' + r.name, name: r.name, rank: r.rank, color: getRankMeta(r.rank).color };
      });
      var rosterNames = {};
      roster.forEach(function (r) { rosterNames[r.name] = true; });
      getCandidateFemaleList().forEach(function (nm) {
        if (nm && !rosterNames[nm]) {
          invitePool.push({ key: '红颜·' + nm, name: nm, rank: '未分宫', color: '#785226' });
        }
      });
      var validGuestKeys = {};
      invitePool.forEach(function (g) { validGuestKeys[g.key] = true; });
      state.palaceInvitees = (state.palaceInvitees || []).filter(function (k) { return !!validGuestKeys[k]; });

      var guestPills = invitePool.map(function (g) {
        var picked = state.palaceInvitees.indexOf(g.key) >= 0;
        return '<button type="button" class="am-pill-sel' + (picked ? ' is-on' : '') + '" data-toggle-guest="' + escHtml(g.key) + '">'
          + '<span class="am-rank-dot" style="background:' + g.color + '"></span>'
          + escHtml(g.name.split('（')[0]) + '<span style="opacity:.75;font-size:10.5px">' + escHtml(g.rank) + '</span></button>';
      }).join('');
      var sceneCards = scenes.map(function (sc) {
        var isOn = state.palaceEventType === sc[0];
        return '<button type="button" class="am-scene-card' + (isOn ? ' is-on' : '') + '" data-pick-scene="' + escHtml(sc[0]) + '">' + sc[1] + '</button>';
      }).join('');

      var banquetBox = '<div class="am-box">'
        + '<div class="am-box-k">跨宫宣召 · 多妃宴游</div>'
        + '<div class="am-tag-picker">' + (guestPills || '<span style="opacity:.72">暂无在宫妃嫔或已建档红颜，可直接传旨独自前往或先安排入住</span>') + '</div>'
        + '<div class="am-scene-grid">' + sceneCards + '</div>'
        + '<div class="am-form-row" style="margin-top:9px">'
        + '<button type="button" class="am-btn is-primary" id="btnPalaceSendInvite">' + ico('users') + '传旨宣召赴宴</button>'
        + '</div></div>';

      bodyHtml = '<div class="am-grid">' + tunnelBox + banquetBox + '</div>';
    } else if (subTab === 'edit') {
      bodyHtml = buildPalaceFormHtml(false, b, pg, pl, curRef, fsCloseBtn, true);
    } else if (subTab === 'harem') {
      bodyHtml = renderCourtEcologyHtml();
    } else {
      var logsHtml = (b.logs || []).slice().reverse().map(function (lg) {
        return '<li><b>[' + escHtml(lg.t) + ']</b> ' + escHtml(lg.text) + '</li>';
      }).join('') || '<li>暂无碑记，可在下方随手记下一笔。</li>';
      var syncPreviewText = aiSummary || '当前未勾选任何「常驻 @D2 同步完整备注」的宫殿，后台保持 0 Token 常驻注入。\n只有主动点击「明面摆驾」「经此暗道」「宣召赴宴」等按钮时，才按需触发当轮注入。';
      bodyHtml = '<div class="am-grid">'
        + '<div class="am-box"><div class="am-box-k">兴造碑记与起居注</div>'
        + '<ul class="am-timeline">' + logsHtml + '</ul>'
        + '<div class="am-form-row"><input type="text" id="inpPalaceLog" class="am-input" style="flex:1" placeholder="记一笔本宫大事（如：中秋赐琉璃步摇）"><button type="button" class="am-btn is-primary" id="btnPalaceAddLog">记录</button></div></div>'
        + '<div class="am-box"><div class="am-box-k">后台 @D2 常驻同步实际内容</div>'
        + '<pre class="am-inject-pre" style="max-height:155px;overflow-y:auto">' + escHtml(syncPreviewText) + '</pre></div></div>';
    }

    drawer.innerHTML = headerHtml + segBar + bodyHtml;
    syncFsDrawerVis();
  }

  function buildPalaceFormHtml(isNew, cur, pg, pl, curRef, fsCloseBtn, inlineBodyOnly) {
    var buildAssignSection = '';
    if (isNew) {
      var candListB = getCandidateFemaleList();
      var candOptsB = '<option value="">暂不入住（仅建空殿）</option>' + candListB.map(function (nm) {
        return '<option value="' + escHtml(nm) + '">' + escHtml(nm) + '</option>';
      }).join('');
      buildAssignSection = '<div class="am-box" style="margin-top:8px"><div class="am-box-k">三、同步安排入住（选填 · 太后自动新开专属主殿，太妃同页，公主独立成苑）</div>'
        + '<div class="am-form-row"><select id="selBuildAssignArchive" class="am-select" style="flex:1">' + candOptsB + '</select>'
        + '<input type="text" id="inpBuildAssignCustom" class="am-input" style="flex:1" placeholder="或手填姓名（如：太后/公主名）"></div>'
        + '<div class="am-form-row"><select id="selBuildAssignRank" class="am-select" style="flex:1">' + renderRankSelectOptions('美人') + '</select>'
        + '<select id="selBuildAssignRole" class="am-select"><option value="main">正殿主位</option><option value="side">配殿侧位</option></select></div></div>';
    }
    var styleOpts = Object.keys(PALACE_STYLES).map(function (k) {
      var s = PALACE_STYLES[k];
      return '<option value="' + k + '"' + (cur.style === k ? ' selected' : '') + '>' + s.name + '（' + s.silver + '两）</option>';
    }).join('');
    var luxOpts = Object.keys(LUXURY_TIERS).map(function (k) {
      var l = LUXURY_TIERS[k];
      return '<option value="' + k + '"' + ((cur.luxury || 'medium') === k ? ' selected' : '') + '>' + l.name + '（×' + l.mult + '）</option>';
    }).join('');
    var accOpts = Object.keys(ACCESS_LEVELS).map(function (k) {
      var a = ACCESS_LEVELS[k];
      return '<option value="' + k + '"' + ((cur.access || 'token') === k ? ' selected' : '') + '>' + a.badge + '</option>';
    }).join('');
    var tagChips = FUNC_TAGS.map(function (t) {
      var picked = (cur.tags || []).indexOf(t) >= 0;
      return '<span class="am-tag-opt' + (picked ? ' is-picked' : '') + '" data-pick-tag="' + escHtml(t) + '">' + escHtml(t) + '</span>';
    }).join('');

    var demConf = state.confirmAction === ('demolish:' + curRef);
    var grid = '<div class="am-grid">'
      + '<div class="am-box"><div class="am-box-k">一、建筑名、12 种制式、规模与门禁</div>'
      + '<div class="am-form-row"><input type="text" id="inpPalaceName" class="am-input" style="flex:1" placeholder="宫殿/设施名（如：莲华汤池）" value="' + escHtml(cur.name) + '">'
      + '<button type="button" class="am-btn" id="btnPalaceRandName">随机雅名</button>'
      + '<input type="text" id="inpPalaceMotto" class="am-input" style="flex:1" placeholder="匾额题词" value="' + escHtml(cur.motto || '') + '"></div>'
      + '<div class="am-form-row"><select id="selPalaceStyle" class="am-select" style="flex:1">' + styleOpts + '</select><select id="selPalaceLuxury" class="am-select">' + luxOpts + '</select></div>'
      + '<div class="am-form-row"><select id="selPalaceMode" class="am-select" style="flex:1"><option value="residence"' + (cur.mode !== 'venue' ? ' selected' : '') + '>妃嫔寝居</option><option value="venue"' + (cur.mode === 'venue' ? ' selected' : '') + '>公用功能场所</option></select><select id="selPalaceAccess" class="am-select">' + accOpts + '</select></div>'
      + '<div style="margin-top:8px;font-size:11.5px;opacity:.76">落成后可在「暗道与宴游」页签修筑双向或单向暗道。</div></div>'
      + '<div class="am-box"><div class="am-box-k">二、修建功能备注与快捷标签</div>'
      + '<div class="am-tag-picker" id="palaceTagPicker">' + tagChips + '</div>'
      + '<div class="am-form-row"><textarea id="txtPalaceNote" class="am-textarea" placeholder="备注专属功用、机关、规矩（摆驾/走暗道/赴宴时自动注入给 AI）...">' + escHtml(cur.note || '') + '</textarea></div>'
      + '<div class="am-form-row" style="justify-content:space-between"><label style="font-size:11.5px;cursor:pointer"><input type="checkbox" id="chkPalacePin"' + (cur.pinNote ? ' checked' : '') + '> 常驻 @D2 同步完整备注</label>'
      + (!isNew ? '<button type="button" class="am-btn' + (demConf ? ' is-confirm' : '') + '" id="btnPalaceDemolish"' + (demConf ? '' : ' style="color:#b91c1c"') + '>' + ico('trash') + (demConf ? '再次点击确认拆除' : '拆除复垦') + '</button>' : '') + '</div>'
      + buildAssignSection
      + '<div class="am-form-row" style="margin-top:8px"><button type="button" class="am-btn is-primary" id="btnPalaceSaveBuild">' + (isNew ? '立即落成' : '保存修改') + '</button>'
      + '<button type="button" class="am-btn" id="btnPalaceBuildAndCmd">落成并传旨敕建</button></div></div></div>';

    if (inlineBodyOnly) return grid;
    return '<div class="am-drawer-head"><div class="am-drawer-title"><span>敕建新宫殿</span><span class="am-tag">' + escHtml(pg.name + ' · ' + pl.zone) + '</span></div>'
      + '<div class="bar-grp"><button type="button" class="am-btn" id="btnBackWorld">' + ico('back') + '返回总图</button>' + fsCloseBtn + '</div></div>' + grid;
  }

  function renderDrawer() {
    var drawer = doc.getElementById('amDrawer');
    var fsCloseBtn = '<button type="button" class="am-btn am-fs-close-drawer" id="btnFsCollapseDrawer" title="关闭详情弹窗">' + ico('close') + '关闭</button>';

    if (state.modalMode === 'crown') {
      var pdC = state.palaceData || createEmptyPalaceData();
      drawer.innerHTML = '<div class="am-drawer-head"><div class="am-drawer-title">' + ico('crown') + '<span>登基称帝 · 开启皇城后宫</span></div>'
        + '<div class="bar-grp">' + fsCloseBtn + '</div></div>'
        + '<div class="am-box">'
        + '<div class="am-box-k">开启前默认保持 0 虚构人物、0 默认 @D2 注入；登基后皇城将从干净空殿起步，由你自主敕建。</div>'
        + '<div class="am-form-row"><label style="min-width:86px;color:var(--am-ink-sec)">国号 / 帝号</label><input type="text" id="inpCrownDynasty" class="am-input" style="flex:1" placeholder="选填，如：大晟 / 贞观天子" value="' + escHtml(pdC.dynastyTitle || '') + '"></div>'
        + '<div class="am-form-row"><label style="min-width:86px;color:var(--am-ink-sec)">皇城名称</label><input type="text" id="inpCrownPalace" class="am-input" style="flex:1" placeholder="大晟皇城 · 内廷后宫" value="' + escHtml(pdC.complexName || '大晟皇城 · 内廷后宫') + '"></div>'
        + '<div class="am-form-row"><label style="font-size:12px;cursor:pointer"><input type="checkbox" id="chkCrownSendCmd"> 登基时同时将登基诏书行动句填入酒馆输入框</label></div>'
        + '<div class="am-form-row" style="margin-top:10px">'
        + '<button type="button" class="am-btn is-primary" id="btnConfirmCrown">' + ico('crown') + '确认称帝 · 开启后宫</button>'
        + '<button type="button" class="am-btn" id="btnCancelCrown">暂不称帝</button>'
        + '</div></div>';
      syncFsDrawerVis();
      return;
    }

    if (state.modalMode === 'rename') {
      var curPgR = getActivePalacePage();
      drawer.innerHTML = '<div class="am-drawer-head"><div class="am-drawer-title">' + ico('edit') + '<span>重命名皇宫与当前宫卷</span></div>'
        + '<div class="bar-grp">' + fsCloseBtn + '</div></div>'
        + '<div class="am-box">'
        + '<div class="am-form-row"><label style="min-width:86px;color:var(--am-ink-sec)">皇城总名</label><input type="text" id="inpEditComplexName" class="am-input" style="flex:1" value="' + escHtml(state.palaceData.complexName || '大晟皇城 · 内廷后宫') + '"></div>'
        + '<div class="am-form-row"><label style="min-width:86px;color:var(--am-ink-sec)">当前宫卷名</label><input type="text" id="inpEditPageName" class="am-input" style="flex:1" value="' + escHtml(curPgR ? curPgR.name : '') + '"></div>'
        + '<div class="am-form-row" style="margin-top:10px">'
        + '<button type="button" class="am-btn is-primary" id="btnSaveRename">保存名称</button>'
        + '<button type="button" class="am-btn" id="btnFsCollapseDrawer">取消</button>'
        + '</div></div>';
      syncFsDrawerVis();
      return;
    }

    if (state.modalMode === 'blueprint') {
      var bpJson = JSON.stringify(state.palaceData, null, 2);
      drawer.innerHTML = '<div class="am-drawer-head"><div class="am-drawer-title">' + ico('copy') + '<span>后宫蓝图导入与导出（手机端文本兜底）</span></div>'
        + '<div class="bar-grp">' + fsCloseBtn + '</div></div>'
        + '<div class="am-grid">'
        + '<div class="am-box"><div class="am-box-k">一、导出或复制当前蓝图 JSON</div>'
        + '<div class="am-form-row"><button type="button" class="am-btn is-primary" id="btnDownloadBlueprint">' + ico('download') + '下载 .json 文件</button>'
        + '<button type="button" class="am-btn" id="btnCopyBlueprintText">' + ico('copy') + '复制蓝图文本</button></div>'
        + '<pre class="am-inject-pre" style="max-height:140px;overflow:auto">' + escHtml(bpJson) + '</pre></div>'
        + '<div class="am-box"><div class="am-box-k">二、从文件或粘贴文本导入蓝图</div>'
        + '<div class="am-form-row"><button type="button" class="am-btn" id="btnPickBlueprintFile">' + ico('upload') + '选择本地 .json 文件</button></div>'
        + '<div class="am-form-row"><textarea id="txtPasteBlueprint" class="am-textarea" placeholder="也可在此直接粘贴之前复制的后宫蓝图 JSON 文本..."></textarea></div>'
        + '<div class="am-form-row"><button type="button" class="am-btn is-primary" id="btnApplyPasteBlueprint">应用粘贴的蓝图</button></div>'
        + '</div></div>';
      syncFsDrawerVis();
      return;
    }

    if (state.view === 'palace' && state.palaceData && state.palaceData.emperorUnlocked) {
      renderPalaceDrawer(drawer, fsCloseBtn);
      return;
    }

    if (v3 && v3.ready && (v3.selected || v3.currentPlace)) {
      var v3Sel = v3.selected || { name: v3.currentPlace.name, group: v3.currentPlace.kind || '城池', place: v3.currentPlace };
      var vpObj = v3Sel.place || null;
      var vCur = v3.currentPlace;
      var vHere = !!(vpObj && vCur && vpObj.id === vCur.id);
      var vRoute = (vpObj && vCur && !vHere) ? v3CalcShortest(vCur.id, vpObj.id) : null;
      var vLeg = v3FindLegacyNode(vpObj);
      var vAssets = vLeg ? (state.simAssets[vLeg.id] || []) : [];
      var vEvt = vLeg ? (state.simEvents[vLeg.id] || '') : '';
      var vUnlocked = !!(state.palaceData && state.palaceData.emperorUnlocked);
      var vLKey = v3GetLandKey(v3Sel);
      var vOwned = !!(vLKey && v3.occupiedLands.get(vLKey) === v3.factionName);
      var vMod = vpObj ? ((vpObj.original && vpObj.name.indexOf(vpObj.original) < 0) ? vpObj.original : (V3_CITY_MODERN[vpObj.name] || vpObj.original || '')) : (V3_COUNTRY_MODERN[v3Sel.name] || '');
      var vHeadBtns = ((vpObj && vpObj.name === '西京长安' && vUnlocked) ? '<button type="button" class="am-btn is-primary" id="btnEnterPalace">' + ico('palace') + '进入皇城后宫</button>' : '')
        + (vLKey ? '<button type="button" class="am-btn ' + (vOwned ? '' : 'is-primary') + '" id="btnDrawerV3Occupy">' + (vOwned ? '× 撤出辖地' : '⚑ 占领变色') + '</button>' : '')
        + fsCloseBtn;
      var vRouteHtml = '';
      if (vHere) {
        vRouteHtml = '<div class="am-route-bar"><span><b>吾身当前所在（' + escHtml(vpObj.name) + (vMod ? ' · 今' + escHtml(vMod) : '') + '）</b>。可点选任意大晟州府或域外万邦测算水陆丝路行程。</span></div>';
      } else if (vpObj && vRoute) {
        var vEst = v3EstimateTravel(vRoute, vpObj, v3.travelTier);
        var vOverseas = vpObj.country && vpObj.country !== '大晟';
        var vRouteStr = vRoute.ids.map(function (id) { return (v3.byId.get(id) || {}).name || id; }).join(' → ');
        vRouteHtml = '<div class="am-route-bar">'
          + '<div style="flex:1;min-width:220px">'
          + v3BuildTierPillsHtml()
          + '<div><b>' + (vOverseas ? '丝路海贸路引：' : '水陆路引：') + '</b>' + escHtml(vRouteStr) + '</div>'
          + '<div style="margin-top:3px;opacity:.92">出行方式：<b>' + escHtml(vEst.tierLabel) + '</b>（' + escHtml(vEst.tier.desc) + '）</div>'
          + '<div style="margin-top:3px;opacity:.88">全程约 <b>' + vEst.li + '</b> 里 · 预计 <b>' + vEst.minDays + '~' + vEst.maxDays + ' 日</b> · 预估总盘缠 <b style="color:var(--am-accent)">' + escHtml(vEst.totalText) + '</b>（车马船资 ' + escHtml(vEst.fareText) + ' ＋ 食宿人工 ' + escHtml(vEst.dailyText) + (vEst.riskCost > 0 ? (' ＋ 关津险资 ' + escHtml(vEst.riskText)) : '') + '）</div>'
          + '</div>'
          + '<button type="button" class="am-btn is-primary" id="btnDrawerV3Depart">' + ico('compass') + (vOverseas ? '启程远行' : '启程前往') + '</button>'
          + '</div>';
      } else if (!vpObj && v3Sel.places && v3Sel.places.length) {
        vRouteHtml = '<div class="am-route-bar"><span>境内重镇：' + escHtml(v3Sel.places.slice(0, 8).map(function (x) { return x.name; }).join('、')) + (v3Sel.places.length > 8 ? ' 等 ' + v3Sel.places.length + ' 城' : '') + '</span></div>';
      }
      var vDesc = vLeg ? vLeg.desc : (vpObj ? ([vpObj.country, vpObj.region, vpObj.kind, vpObj.port ? '海贸大港' : ''].filter(Boolean).join(' · ') + (vpObj.seas && vpObj.seas.length ? ('，临近' + vpObj.seas.join('、')) : '') + '。') : (v3Sel.name + ' · ' + (v3Sel.group || '天下疆域') + '。'));
      var vSpec = vLeg ? vLeg.specialty : (vpObj && vpObj.port ? '海陆商舶转运、地方织造与土产互市' : '地方粮盐、手工业与商旅驿站');
      var vPrice = vLeg ? vLeg.price : ('当前归属：' + (v3.occupiedLands.get(vLKey) || (vpObj && vpObj.country) || v3Sel.name || '未定'));
      var vCityLife = vLeg ? buildCityLifeHtml(vLeg) : '';
      drawer.innerHTML = '<div class="am-drawer-head">'
        + '<div class="am-drawer-title"><span>' + escHtml(v3Sel.name) + (vMod ? '（今 ' + escHtml(vMod) + '）' : '') + '</span>'
        + (vpObj && vpObj.country ? '<span class="am-tag">' + escHtml(vpObj.country) + '</span>' : '')
        + (vpObj && vpObj.region ? '<span class="am-tag">' + escHtml(vpObj.region) + '</span>' : '<span class="am-tag">' + escHtml(v3Sel.group || '疆域') + '</span>')
        + '</div><div class="bar-grp">' + vHeadBtns + '</div></div>'
        + '<div class="am-grid">'
        + '<div class="am-box"><div class="am-box-k">形胜与风物</div>' + escHtml(vDesc) + '<br><span style="opacity:.86">特产：' + escHtml(vSpec) + '</span></div>'
        + '<div class="am-box"><div class="am-box-k">行市物价与本城动态</div>' + escHtml(vPrice)
        + (vAssets.length ? '<br><b style="color:var(--am-gold)">◆ 名下本城产业：</b>' + escHtml(vAssets.join('、')) : '')
        + (vEvt ? '<br><b style="color:var(--am-canal)">◉ 天下风闻：</b>' + escHtml(vEvt) : '')
        + '</div></div>' + vCityLife + vRouteHtml + '<div class="am-toast" id="amToast"></div>';
      var dOccBtn = doc.getElementById('btnDrawerV3Occupy');
      if (dOccBtn && vLKey) dOccBtn.onclick = function () {
        if (v3.occupiedLands.get(vLKey) === v3.factionName) v3.occupiedLands.delete(vLKey);
        else v3.occupiedLands.set(vLKey, v3.factionName);
        v3RenderOccupied(); v3RenderRecord(); renderDrawer(); v3Paint();
      };
      var dGoBtn = doc.getElementById('btnDrawerV3Depart');
      if (dGoBtn && vpObj) dGoBtn.onclick = function () { v3DispatchTravel(vpObj, vRoute); };
      drawer.querySelectorAll('[data-v3tier]').forEach(function (tb) {
        tb.onclick = function () { v3.travelTier = tb.getAttribute('data-v3tier'); v3RenderRecord(); renderDrawer(); };
      });
      syncFsDrawerVis();
      return;
    }

    var target = NODE_MAP[state.selectedId] || NODE_MAP[state.currentCityId];
    var isHere = target.id === state.currentCityId;
    var assets = state.simAssets[target.id] || [];
    var evt = state.simEvents[target.id] || '';
    var route = !isHere ? calcShortestRoute(state.currentCityId, target.id) : null;
    var unlockedNow = !!(state.palaceData && state.palaceData.emperorUnlocked);
    var headBtns = (target.id === 'changan' && unlockedNow ? '<button type="button" class="am-btn is-primary" id="btnEnterPalace">' + ico('palace') + '进入皇城后宫</button>' : '') + fsCloseBtn;

    var routeHtml = '';
    var cityLifeLegacy = buildCityLifeHtml(target);
    if (isHere) {
      routeHtml = '<div class="am-route-bar"><span><b>吾身当前所在（' + escHtml(target.name) + ' · 今' + escHtml(target.modern) + '）</b>。可点选任意大晟州府或域外名邦测算水陆丝路行程。</span></div>';
    } else if (route) {
      var isOverseas = target.kind === 'foreign';
      var goCmd = '我决定整顿行装自【' + NODE_MAP[state.currentCityId].short + '】' + (isOverseas ? '遣商舶/启程远行前往域外【' : '启程前往【') + target.name + '（今' + target.modern + '）】，沿「' + route.routeDesc + '」而行（全程约 ' + route.li + ' 里，常规需 ' + route.minDays + '~' + route.maxDays + ' 日，请按古朝实际水陆与海贸时差推进，勿瞬移抵达）。';
      routeHtml = '<div class="am-route-bar">'
        + '<div style="flex:1;min-width:220px">'
        + '<div><b>' + (isOverseas ? '丝路海贸路引：' : '水陆路引：') + '</b>' + escHtml(route.routeDesc) + '</div>'
        + '<div style="margin-top:3px;opacity:.88">全程约 <b>' + route.li + '</b> 里 · 轻骑快船 <b>' + route.minDays + '</b> 日 / 寻常舟车商队 <b>' + route.maxDays + '</b> 日 · 预估旅费盘缠 <b>' + route.silver + ' 两官银</b>（货运约 ' + route.cargoWen + ' 文/百斤）</div>'
        + '</div>'
        + '<button type="button" class="am-btn is-primary" data-go-cmd="' + escHtml(goCmd) + '">' + (isOverseas ? '' + ico('compass') + '启程远行' : '' + ico('compass') + '启程前往') + '</button>'
        + '</div>';
    }

    drawer.innerHTML = '<div class="am-drawer-head">'
      + '<div class="am-drawer-title"><span>' + escHtml(target.name) + '（今 ' + escHtml(target.modern) + '）</span>'
      + '<span class="am-tag">' + escHtml(target.dao) + '</span>'
      + '<span class="am-tag">' + (target.kind === 'capital' ? '大晟都会' : (target.kind === 'foreign' ? '域外名邦' : (target.kind === 'frontier' ? '边镇都护' : '州府重镇'))) + '</span>'
      + '</div><div class="bar-grp">' + headBtns + '</div></div>'
      + '<div class="am-grid">'
      + '<div class="am-box"><div class="am-box-k">形胜与风物</div>' + escHtml(target.desc) + '<br><span style="opacity:.86">特产：' + escHtml(target.specialty) + '</span></div>'
      + '<div class="am-box"><div class="am-box-k">行市物价与本城动态</div>' + escHtml(target.price)
      + (assets.length ? '<br><b style="color:var(--am-gold)">◆ 名下本城产业：</b>' + escHtml(assets.join('、')) : '')
      + (evt ? '<br><b style="color:var(--am-canal)">◉ 天下风闻：</b>' + escHtml(evt) : '')
      + '</div></div>' + cityLifeLegacy + routeHtml + '<div class="am-toast" id="amToast"></div>';
    syncFsDrawerVis();
  }

  function scaleToSlider(sc) {
    var minZ = getMinZoom(), maxZ = getMaxZoom();
    var clamped = Math.max(minZ, Math.min(maxZ, sc));
    return (Math.log(clamped / minZ) / Math.log(maxZ / minZ)) * 100;
  }
  function sliderToScale(val) {
    var minZ = getMinZoom(), maxZ = getMaxZoom();
    return minZ * Math.pow(maxZ / minZ, Math.max(0, Math.min(100, Number(val))) / 100);
  }

  var _lastZoomStr = '';
  function syncZoomControls() {
    var zs = state.scale.toFixed(1) + '×';
    if (zs === _lastZoomStr) return;
    _lastZoomStr = zs;
    if (zoomSliderEl) zoomSliderEl.value = scaleToSlider(state.scale).toFixed(1);
    if (zoomValEl) zoomValEl.textContent = zs;
    updateZoomBadge();
  }

  var cameraRafId = 0;
  function flushCameraFrame() {
    cameraRafId = 0;
    var m = getMetrics();
    clampPan(m);
    var ts = m.baseScale * state.scale;
    // 拖拽/缩放全程用 GPU 合成层整体平移缩放 stageEl（Canvas + SVG 一体 120fps，0 SVG DOM 改动、0 回流！）
    if (stageEl && paintState.totalScale > 0) {
      var ratio = ts / paintState.totalScale;
      var dtx = state.tx - paintState.tx * ratio;
      var dty = state.ty - paintState.ty * ratio;
      stageEl.style.transform = 'translate3d(' + dtx.toFixed(2) + 'px,' + dty.toFixed(2) + 'px,0) scale(' + ratio.toFixed(5) + ')';
    } else {
      var cam = doc.getElementById('amSvgCamera');
      if (cam) cam.setAttribute('transform', 'translate(' + state.tx.toFixed(2) + ',' + state.ty.toFixed(2) + ') scale(' + ts.toFixed(5) + ')');
      if (paintState.totalScale > 0) {
        var ratio2 = ts / paintState.totalScale;
        var dtx2 = state.tx - paintState.tx * ratio2;
        var dty2 = state.ty - paintState.ty * ratio2;
        canvas.style.transform = 'translate3d(' + dtx2.toFixed(2) + 'px,' + dty2.toFixed(2) + 'px,0) scale(' + ratio2.toFixed(5) + ')';
      }
    }
    syncZoomControls();
  }

  function applyCameraOnly(immediate) {
    if (immediate) {
      if (cameraRafId) { win.cancelAnimationFrame(cameraRafId); cameraRafId = 0; }
      var m = getMetrics();
      clampPan(m);
      var ts = m.baseScale * state.scale;
      if (stageEl) stageEl.style.transform = 'none';
      canvas.style.transform = 'none';
      var cam = doc.getElementById('amSvgCamera');
      if (cam) cam.setAttribute('transform', 'translate(' + state.tx.toFixed(2) + ',' + state.ty.toFixed(2) + ') scale(' + ts.toFixed(5) + ')');
      syncZoomControls();
      return;
    }
    if (!cameraRafId) {
      cameraRafId = win.requestAnimationFrame(flushCameraFrame);
    }
  }

  function commitCrispView() {
    if (cameraRafId) { win.cancelAnimationFrame(cameraRafId); cameraRafId = 0; }
    if (stageEl) stageEl.classList.remove('is-interacting');
    var m = getMetrics();
    clampPan(m);
    renderCanvasBase();
    var ts = m.baseScale * state.scale;
    if (state.view === 'world') {
      var nextLod = String(getWorldLodTier(ts));
      if (nextLod !== lastLodKey || Math.abs(state.scale - lastSvgScale) / Math.max(0.1, lastSvgScale) > 0.18) {
        renderWorldSvg();
      } else {
        var cam = doc.getElementById('amSvgCamera');
        if (cam) cam.setAttribute('transform', 'translate(' + state.tx.toFixed(2) + ',' + state.ty.toFixed(2) + ') scale(' + ts.toFixed(5) + ')');
      }
    } else {
      var camP = doc.getElementById('amSvgCamera');
      if (camP) camP.setAttribute('transform', 'translate(' + state.tx.toFixed(2) + ',' + state.ty.toFixed(2) + ') scale(' + ts.toFixed(5) + ')');
    }
    syncZoomControls();
  }

  function scheduleCrispRedraw(delayMs) {
    if (activePointers.size > 0) return;
    if (crispTimer) clearTimeout(crispTimer);
    crispTimer = setTimeout(function () {
      crispTimer = null;
      if (activePointers.size > 0) return;
      commitCrispView();
    }, delayMs == null ? 120 : delayMs);
  }

  function selectWorldNodeFast(nid) {
    state.selectedId = nid;
    state.fsDrawerOpen = true;
    try {
      var oldRings = svgEl.querySelectorAll('.am-sel-ring');
      for (var i = 0; i < oldRings.length; i++) oldRings[i].remove();
      var targetG = svgEl.querySelector('g.am-node[data-node-id="' + nid + '"]');
      if (targetG) {
        var ring = doc.createElementNS('http://www.w3.org/2000/svg', 'circle');
        ring.setAttribute('cx', '0');
        ring.setAttribute('cy', '0');
        ring.setAttribute('r', '10');
        ring.setAttribute('class', 'am-sel-ring');
        ring.setAttribute('fill', 'none');
        ring.setAttribute('stroke', 'var(--am-gold)');
        ring.setAttribute('stroke-width', '2');
        ring.setAttribute('stroke-dasharray', '3 2');
        targetG.insertBefore(ring, targetG.children[1] || targetG.firstChild);
      }
    } catch (_eSel) {}
    renderDrawer();
  }

  function renderAll(redrawBase) {
    if (!state.palaceData || !state.palaceData.emperorUnlocked) state.view = 'world';
    var entryBtn = doc.getElementById('btnPalaceEntry');
    if (entryBtn) {
      if (state.palaceData && state.palaceData.emperorUnlocked) {
        entryBtn.className = 'am-chip' + (state.view === 'palace' ? ' is-on' : '');
        entryBtn.setAttribute('data-view', 'palace');
        entryBtn.innerHTML = ico('palace') + '<span class="am-lbl-full">皇城后宫</span><span class="am-lbl-short">皇城后宫</span>';
      } else {
        entryBtn.className = 'am-btn am-crown-btn';
        entryBtn.removeAttribute('data-view');
        entryBtn.innerHTML = ico('crown') + '<span class="am-lbl-full">称帝</span><span class="am-lbl-short">称帝</span>';
      }
    }
    doc.querySelectorAll('#viewSwitchBar .am-chip').forEach(function (btn) {
      var v = btn.getAttribute('data-view') || btn.getAttribute('data-city-map');
      btn.classList.toggle('is-on', v === state.view);
    });
    var isW = state.view === 'world';
    var v3Wrap = doc.getElementById('amWorldV3Wrap'); if (v3Wrap) v3Wrap.hidden = !isW;
    var amStageEl = doc.getElementById('amStage'); if (amStageEl) amStageEl.style.display = isW ? 'none' : '';
    var v3Sr = doc.getElementById('amV3SearchRow'); if (v3Sr) v3Sr.hidden = !isW;
    var v3Fr = doc.getElementById('amV3Frontier'); if (v3Fr) v3Fr.hidden = !isW;
    doc.getElementById('amLegend').style.display = 'none';
    if (isW && typeof v3Paint === 'function') { v3RenderOccupied(); v3RenderRecord(); v3Paint(); }
    renderHaremBar();
    clampPan();
    if (redrawBase !== false) renderCanvasBase();
    renderCurrentSvg();
    renderDrawer();
    applyCameraOnly(true);
  }

  function resetZoom() {
    invalidateMetrics();
    var m = getMetrics(true);
    state.scale = 1;
    state.tx = (m.vpW - MAP_W * m.baseScale) / 2;
    state.ty = (m.vpH - MAP_H * m.baseScale) / 2;
    renderAll(true);
  }

  function focusRegion(lon, lat, targetScale) {
    state.view = 'world';
    var pt = project(lon, lat);
    var m = getMetrics();
    state.scale = Math.max(getMinZoom(), Math.min(getMaxZoom(), targetScale));
    var ts = m.baseScale * state.scale;
    state.tx = m.vpW / 2 - pt[0] * ts;
    state.ty = m.vpH / 2 - pt[1] * ts;
    clampPan(m);
    renderAll(true);
  }

  function setZoomAt(nextScale, mx, my, immediate) {
    var m = getMetrics();
    var oldTs = m.baseScale * state.scale;
    nextScale = Math.max(getMinZoom(), Math.min(getMaxZoom(), nextScale));
    var newTs = m.baseScale * nextScale;
    state.tx = mx - ((mx - state.tx) / oldTs) * newTs;
    state.ty = my - ((my - state.ty) / oldTs) * newTs;
    state.scale = nextScale;
    clampPan(m);

    if (immediate) {
      if (crispTimer) { clearTimeout(crispTimer); crispTimer = null; }
      renderCanvasBase();
      renderCurrentSvg();
      applyCameraOnly(true);
      return;
    }

    // 滚轮/捏合过程中严禁同步重建 SVG DOM！全程纯 GPU 合成，停手 110ms 后一次性切换 LOD 与高清贴图
    applyCameraOnly(false);
    scheduleCrispRedraw(110);
  }

  // ===== 多点触控（单指拖拽 + 双指捏合缩放）+ 滚轮 + 零吞点即时点击 =====
  var activePointers = new Map();
  var dragging = false, startX = 0, startY = 0, oTx = 0, oTy = 0, moved = false;
  var downPointerType = 'mouse', downNodeId = '', downPlotId = '';
  var lastPointerTapAt = 0;
  var pinchStartDist = 0, pinchStartScale = 1, pinchMidX = 0, pinchMidY = 0;

  function getTwoPointers() {
    var arr = Array.from(activePointers.values());
    return arr.length >= 2 ? [arr[0], arr[1]] : null;
  }

  function handleMapTap(nid, pid) {
    if (pid) {
      var curPg = getActivePalacePage();
      if (state.palaceSwapFrom) {
        if (state.palaceSwapFrom === '__PICK_FIRST__') {
          state.palaceSwapFrom = curPg.id + ':' + pid;
          state.selectedPlotId = pid;
          state.fsDrawerOpen = false;
          renderAll(false);
          var pickB = curPg.buildings && curPg.buildings[pid];
          showDrawerToast('已锁定起点【' + (pickB ? pickB.name : '空地基') + '】，请点击目标地块完成互换（可先翻页）。');
          return;
        }
        var targetRef = curPg.id + ':' + pid;
        if (state.palaceSwapFrom === targetRef) {
          state.palaceSwapFrom = '';
          renderAll(false);
          showDrawerToast('已取消换位。');
          return;
        }
        var sp = state.palaceSwapFrom.split(':');
        var srcPg = (state.palaceData.pages || []).find(function (p) { return p.id === sp[0]; });
        var tmpB = srcPg && srcPg.buildings ? (srcPg.buildings[sp[1]] || null) : null;
        var dstB = curPg.buildings ? (curPg.buildings[pid] || null) : null;
        if (!tmpB && !dstB) {
          state.palaceSwapFrom = '';
          renderAll(false);
          showDrawerToast('两个地块均为空地，无需换位。');
          return;
        }
        if (srcPg) {
          srcPg.buildings = srcPg.buildings || {};
          curPg.buildings = curPg.buildings || {};
          if (dstB) srcPg.buildings[sp[1]] = dstB; else delete srcPg.buildings[sp[1]];
          if (tmpB) curPg.buildings[pid] = tmpB; else delete curPg.buildings[pid];
        }
        swapTunnelRefs(state.palaceSwapFrom, targetRef);
        state.palaceSwapFrom = '';
        state.selectedPlotId = pid;
        state.palaceEditing = false;
        savePalaceData();
        renderAll(false);
        showDrawerToast('已完成两宫换位（支持跨页换位）并自动保存。');
        return;
      }
      state.selectedPlotId = pid;
      state.palaceEditing = false;
      state.palaceSubTab = 'overview';
      state.palaceAssignOpen = false;
      state.fsDrawerOpen = true;
      renderAll(false);
      return;
    }
    if (nid) {
      selectWorldNodeFast(nid);
    }
  }

  vp.addEventListener('pointerdown', function (e) {
    if (e.button && e.button !== 0) return;
    if (e.target.closest('.am-zoom-hint')) return;
    invalidateMetrics();
    var rect = getVpRect(true);
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (activePointers.size === 1) {
      dragging = true; moved = false;
      downPointerType = e.pointerType || 'mouse';
      startX = e.clientX; startY = e.clientY; oTx = state.tx; oTy = state.ty;
      var hitPlot = e.target.closest('[data-plot-id]');
      var hitNode = e.target.closest('[data-node-id]');
      downPlotId = hitPlot ? (hitPlot.getAttribute('data-plot-id') || '') : '';
      downNodeId = hitNode ? (hitNode.getAttribute('data-node-id') || '') : '';
    } else if (activePointers.size === 2) {
      dragging = false; moved = true;
      if (stageEl) stageEl.classList.add('is-interacting');
      downPlotId = ''; downNodeId = '';
      var pair = getTwoPointers();
      pinchStartDist = Math.max(10, Math.hypot(pair[1].x - pair[0].x, pair[1].y - pair[0].y));
      pinchStartScale = state.scale;
      pinchMidX = (pair[0].x + pair[1].x) / 2 - rect.left;
      pinchMidY = (pair[0].y + pair[1].y) / 2 - rect.top;
    }
  });

  function onWinPointerMove(e) {
    if (!activePointers.has(e.pointerId)) return;
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (activePointers.size === 2) {
      var pair = getTwoPointers();
      var rect = getVpRect(false);
      var dist = Math.max(10, Math.hypot(pair[1].x - pair[0].x, pair[1].y - pair[0].y));
      var midX = (pair[0].x + pair[1].x) / 2 - rect.left;
      var midY = (pair[0].y + pair[1].y) / 2 - rect.top;
      var nextSc = pinchStartScale * (dist / pinchStartDist);
      state.tx += (midX - pinchMidX);
      state.ty += (midY - pinchMidY);
      pinchMidX = midX; pinchMidY = midY;
      setZoomAt(nextSc, midX, midY, false);
      return;
    }
    if (!dragging) return;
    var dx = e.clientX - startX, dy = e.clientY - startY;
    var slop = downPointerType === 'touch' ? 12 : 8;
    // 未超出点击死区前绝不移动地图、绝不触发重绘，彻底杜绝手指微抖把点击吞掉！
    if (!moved) {
      if (Math.hypot(dx, dy) <= slop) return;
      moved = true;
      vp.classList.add('is-dragging');
      if (stageEl) stageEl.classList.add('is-interacting');
    }
    state.tx = oTx + dx; state.ty = oTy + dy;
    applyCameraOnly(false);
  }
  win.addEventListener('pointermove', onWinPointerMove);

  function endPointer(e) {
    if (!activePointers.has(e.pointerId)) return;
    activePointers.delete(e.pointerId);
    if (activePointers.size === 1) {
      var rem = Array.from(activePointers.values())[0];
      dragging = true; startX = rem.x; startY = rem.y; oTx = state.tx; oTy = state.ty;
    } else if (activePointers.size === 0) {
      var wasMoved = moved;
      var tapNode = downNodeId, tapPlot = downPlotId;
      dragging = false;
      downNodeId = ''; downPlotId = '';
      vp.classList.remove('is-dragging');
      if (!wasMoved && e.type === 'pointerup' && (tapNode || tapPlot)) {
        lastPointerTapAt = Date.now();
        handleMapTap(tapNode, tapPlot);
      } else if (wasMoved) {
        // 拖拽松手后下一帧立即落定高清位姿（0.3ms 离屏贴图），不留残影
        scheduleCrispRedraw(16);
      }
    }
  }
  win.addEventListener('pointerup', endPointer);
  win.addEventListener('pointercancel', endPointer);

  vp.addEventListener('wheel', function (e) {
    e.preventDefault();
    if (stageEl) stageEl.classList.add('is-interacting');
    var rect = getVpRect(false);
    setZoomAt(state.scale * (e.deltaY < 0 ? 1.22 : (1 / 1.22)), e.clientX - rect.left, e.clientY - rect.top, false);
  }, { passive: false });

  vp.addEventListener('dblclick', function (e) {
    if (e.target.closest('[data-node-id],[data-ward-id],[data-plot-id]')) return;
    var rect = getVpRect(true);
    var mx = e.clientX - rect.left, my = e.clientY - rect.top;
    if (state.scale >= getMaxZoom() * 0.9) resetZoom();
    else setZoomAt(state.scale * 2.2, mx, my, true);
  });

  // ===== 全屏 / 顶层大图展开（优先原生全屏，受限 iframe 自动平滑降级顶层弹层） =====
  function captureMapCenter() {
    var m = getMetrics();
    var ts = m.baseScale * state.scale;
    return { x: (m.vpW / 2 - state.tx) / ts, y: (m.vpH / 2 - state.ty) / ts };
  }
  function restoreMapCenter(center) {
    invalidateMetrics();
    var m = getMetrics(true);
    var ts = m.baseScale * state.scale;
    state.tx = m.vpW / 2 - center.x * ts;
    state.ty = m.vpH / 2 - center.y * ts;
    clampPan(m);
    renderCanvasBase();
    renderCurrentSvg();
    applyCameraOnly(true);
  }

  function setExpanded(on, fromFsEvent) {
    if (state.isExpanded === on) return;
    var center = captureMapCenter();
    state.isExpanded = on;
    if (on) state.fsDrawerOpen = false;
    shellEl.classList.toggle('is-expanded', on);
    btnFsEl.innerHTML = on ? (ico('compress') + '退出全屏') : (ico('expand') + '全屏');
    syncFsDrawerVis();

    if (!fromFsEvent) {
      try {
        if (on && shellEl.requestFullscreen && !doc.fullscreenElement) {
          var p = shellEl.requestFullscreen();
          if (p && typeof p.catch === 'function') p.catch(function () {});
        } else if (!on && doc.fullscreenElement === shellEl && doc.exitFullscreen) {
          var p2 = doc.exitFullscreen();
          if (p2 && typeof p2.catch === 'function') p2.catch(function () {});
        }
      } catch (_err) {}
    }

    win.requestAnimationFrame(function () { restoreMapCenter(center); });
  }

  btnFsEl.addEventListener('click', function () { setExpanded(!state.isExpanded, false); });
  btnFsReopenEl.addEventListener('click', function () { state.modalMode = ''; state.fsDrawerOpen = true; renderDrawer(); });
  var drawerBackdropEl = doc.getElementById('amDrawerBackdrop');
  if (drawerBackdropEl) {
    drawerBackdropEl.addEventListener('click', function () { state.modalMode = ''; state.fsDrawerOpen = false; syncFsDrawerVis(); });
  }

  function onFsChange() {
    if (!doc.fullscreenElement && state.isExpanded) {
      setExpanded(false, true);
    } else if (doc.fullscreenElement === shellEl) {
      var center = captureMapCenter();
      win.requestAnimationFrame(function () { restoreMapCenter(center); });
    }
  }
  function onWinKeydown(e) {
    if (e.key === 'Escape') {
      if (state.fsDrawerOpen) { state.modalMode = ''; state.fsDrawerOpen = false; syncFsDrawerVis(); return; }
      if (state.isExpanded) setExpanded(false, false);
    }
  }
  var resizeTimer = null;
  function onWinResize() {
    if (!isAtlasTabVisible()) { state._dirtyRender = true; return; }
    var center = captureMapCenter();
    if (resizeTimer) clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () { restoreMapCenter(center); }, 60);
  }
  doc.addEventListener('fullscreenchange', onFsChange);
  win.addEventListener('keydown', onWinKeydown);
  win.addEventListener('resize', onWinResize);

  svgEl.addEventListener('click', function (e) {
    if (moved || (Date.now() - lastPointerTapAt < 400)) return;
    var plotEl = e.target.closest('[data-plot-id]');
    if (plotEl) {
      handleMapTap('', plotEl.getAttribute('data-plot-id') || '');
      return;
    }
    var nodeEl = e.target.closest('[data-node-id]');
    if (nodeEl) {
      handleMapTap(nodeEl.getAttribute('data-node-id') || '', '');
    }
  });

  doc.getElementById('btnPalacePrev').addEventListener('click', function () { flipPalacePage(-1); });
  doc.getElementById('btnPalaceNext').addEventListener('click', function () { flipPalacePage(1); });
  doc.getElementById('amPageDots').addEventListener('click', function (e) {
    var dot = e.target.closest('[data-dot-page]');
    if (!dot) return;
    var pid = dot.getAttribute('data-dot-page');
    var pages = state.palaceData.pages || [];
    var curI = pages.findIndex(function (p) { return p.id === state.activePageId; });
    var nxtI = pages.findIndex(function (p) { return p.id === pid; });
    if (nxtI >= 0 && nxtI !== curI) {
      state.activePageId = pages[nxtI].id;
      state.selectedPlotId = getPagePlots(pages[nxtI])[0].id;
      state.palaceSubTab = 'overview';
      state.palaceAssignOpen = false;
      triggerPageSlide(nxtI > curI ? 1 : -1);
      resetZoom();
    }
  });
  doc.getElementById('amInjectSheet').addEventListener('click', function (e) {
    if (e.target.closest('#btnRefillInjectCmd') && state.lastDispatch) {
      var refilled = fillAtlasInput(state.lastDispatch.userInput);
      showDrawerToast(refilled ? '已重新填入酒馆输入框。' : '未检测到可用的酒馆输入框。');
      return;
    }
    if (e.target.closest('#btnCloseInjectSheet')) { state.lastDispatch = null; renderInjectSheet(); }
  });
  doc.getElementById('btnCloseToast').addEventListener('click', function () {
    var b = doc.getElementById('amFloatToast');
    if (b) b.classList.remove('is-show');
  });

  var tooltipEl = doc.getElementById('amTooltip');
  var lastHoverNodeId = '';
  var lastTooltipW = 180;
  svgEl.addEventListener('pointermove', function (e) {
    if (!tooltipEl || e.pointerType === 'touch') return;
    if (dragging || state.view !== 'world') {
      if (lastHoverNodeId) { lastHoverNodeId = ''; tooltipEl.style.display = 'none'; }
      return;
    }
    var nodeEl = e.target.closest('[data-node-id]');
    var nid = nodeEl ? (nodeEl.getAttribute('data-node-id') || '') : '';
    if (!nid) {
      if (lastHoverNodeId) { lastHoverNodeId = ''; tooltipEl.style.display = 'none'; }
      return;
    }
    var nd = NODE_MAP[nid];
    if (!nd) {
      if (lastHoverNodeId) { lastHoverNodeId = ''; tooltipEl.style.display = 'none'; }
      return;
    }
    if (nid !== lastHoverNodeId) {
      lastHoverNodeId = nid;
      tooltipEl.textContent = nd.name + '（今 ' + nd.modern + '）· ' + nd.dao;
      tooltipEl.style.display = 'block';
      lastTooltipW = tooltipEl.offsetWidth || 180;
    }
    var rect = getVpRect(false);
    var lx = Math.min(rect.width - lastTooltipW - 10, Math.max(8, e.clientX - rect.left + 12));
    var ly = Math.max(8, e.clientY - rect.top - 32);
    tooltipEl.style.transform = 'translate3d(' + lx.toFixed(1) + 'px,' + ly.toFixed(1) + 'px,0)';
  });
  svgEl.addEventListener('pointerleave', function () {
    lastHoverNodeId = '';
    if (tooltipEl) tooltipEl.style.display = 'none';
  });

  function onDocMoreClick(e) {
    if (state.palaceMoreOpen && !e.target.closest('.am-more-wrap')) {
      state.palaceMoreOpen = false;
      var mm = doc.getElementById('amPalaceMoreMenu');
      if (mm) mm.classList.remove('is-open');
    }
  }
  doc.addEventListener('click', onDocMoreClick);
  function cleanupAtlasResources() {
    try {
      if (cameraRafId) { win.cancelAnimationFrame(cameraRafId); cameraRafId = 0; }
      if (crispTimer) { clearTimeout(crispTimer); crispTimer = null; }
      if (resizeTimer) { clearTimeout(resizeTimer); resizeTimer = null; }
      win.removeEventListener('pointermove', onWinPointerMove);
      win.removeEventListener('pointerup', endPointer);
      win.removeEventListener('pointercancel', endPointer);
      win.removeEventListener('keydown', onWinKeydown);
      win.removeEventListener('resize', onWinResize);
      doc.removeEventListener('fullscreenchange', onFsChange);
      doc.removeEventListener('click', onDocMoreClick);
      if (baseCacheCanvas) { baseCacheCanvas.width = 0; baseCacheCanvas.height = 0; baseCacheCanvas = null; baseCacheCtx = null; baseCacheKey = ''; }
    } catch (_eCln) {}
  }
  win.addEventListener('pagehide', cleanupAtlasResources, { once: true });

  var haremBarEl = doc.getElementById('amHaremBar');
  haremBarEl.addEventListener('input', function (e) {
    if (e.target && e.target.id === 'inpPalaceSearch') {
      state.palaceSearch = e.target.value;
      var kw = state.palaceSearch.trim().toLowerCase();
      if (kw) {
        var all = getAllPalacesIndex();
        var hit = all.find(function (x) {
          var b = x.building;
          return (b.name + ' ' + (b.note || '') + ' ' + (b.main ? b.main.name : '')).toLowerCase().indexOf(kw) >= 0;
        });
        if (hit) {
          state.highlightPlotId = hit.ref;
          if (hit.pageId !== state.activePageId) {
            state.activePageId = hit.pageId;
            state.selectedPlotId = hit.plotId;
            renderCanvasBase();
          }
          if (state.view === 'palace') renderPalaceSvg();
          setTimeout(function () {
            if (state.highlightPlotId === hit.ref) {
              state.highlightPlotId = '';
              if (state.view === 'palace') renderPalaceSvg();
            }
          }, 2200);
          return;
        }
      } else {
        state.highlightPlotId = '';
      }
      if (state.view === 'palace') renderPalaceSvg();
    }
  });
  haremBarEl.addEventListener('click', function (e) {
    if (e.target.closest('#btnPalaceMore')) {
      state.palaceMoreOpen = !state.palaceMoreOpen;
      var mm = doc.getElementById('amPalaceMoreMenu');
      if (mm) mm.classList.toggle('is-open', state.palaceMoreOpen);
      return;
    }
    if (e.target.closest('#btnOpenHaremEcology')) {
      state.palaceMoreOpen = false;
      state.modalMode = '';
      state.palaceSubTab = 'harem';
      state.fsDrawerOpen = true;
      renderDrawer();
      return;
    }
    state.palaceMoreOpen = false;
    var swPg = e.target.closest('[data-switch-page]');
    if (swPg) {
      var pid = swPg.getAttribute('data-switch-page');
      var pages = state.palaceData.pages || [];
      var curI = pages.findIndex(function (p) { return p.id === state.activePageId; });
      var nxtI = pages.findIndex(function (p) { return p.id === pid; });
      if (nxtI >= 0) {
        state.activePageId = pages[nxtI].id;
        state.selectedPlotId = getPagePlots(pages[nxtI])[0].id;
        state.palaceSubTab = 'overview';
        state.palaceAssignOpen = false;
        if (nxtI !== curI) triggerPageSlide(nxtI > curI ? 1 : -1);
        resetZoom();
      }
      return;
    }
    var jumpBtn = e.target.closest('[data-jump-ref]');
    if (jumpBtn) { jumpToPalaceRef(jumpBtn.getAttribute('data-jump-ref')); return; }
    if (e.target.closest('#btnToggleNewPage')) {
      state.addingPageOpen = !state.addingPageOpen;
      renderNewPagePanel();
      return;
    }
    if (e.target.closest('#btnDelCurPage')) {
      var pages = state.palaceData.pages || [];
      if (pages.length <= 1) return;
      if (!armConfirm('delpage')) {
        showDrawerToast('请再次点击「删除当前页」确认删除（3.5秒后取消）。');
        return;
      }
      var delPg = getActivePalacePage();
      state.palaceData.pages = pages.filter(function (p) { return p.id !== delPg.id; });
      state.activePageId = state.palaceData.pages[0].id;
      state.selectedPlotId = getPagePlots(state.palaceData.pages[0])[0].id;
      cleanupOrphanTunnels();
      savePalaceData();
      resetZoom();
      showDrawerToast('已删除宫卷页【' + delPg.name + '】。');
      return;
    }
    if (e.target.closest('#btnToggleDraw')) {
      state.drawOpen = !state.drawOpen;
      renderHaremBar();
      return;
    }
    if (e.target.closest('#btnPalaceSwap')) {
      if (state.palaceSwapFrom) {
        state.palaceSwapFrom = '';
        renderAll(false);
        showDrawerToast('已退出两宫换位模式。');
      } else {
        state.palaceSwapFrom = '__PICK_FIRST__';
        state.fsDrawerOpen = false;
        state.modalMode = '';
        renderAll(false);
        showDrawerToast('换位模式开启：请直接在宫卷上依次点击「起点宫殿」和「目标地块」（再点换位取消）。');
      }
      return;
    }
    if (e.target.closest('#btnPalaceRename')) {
      state.modalMode = 'rename';
      state.fsDrawerOpen = true;
      renderDrawer();
      return;
    }
    if (e.target.closest('#btnPalaceExport') || e.target.closest('#btnPalaceImport')) {
      state.modalMode = 'blueprint';
      state.fsDrawerOpen = true;
      renderDrawer();
      return;
    }
    if (e.target.closest('#btnPalaceResetDefault')) {
      if (!armConfirm('demo')) {
        showDrawerToast('载入双页示范布局将覆盖当前后宫建造，请再次点击确认。');
        return;
      }
      state.palaceData = createDemoPalaceData();
      state.activePageId = 'page-1';
      state.selectedPlotId = 'c-main';
      state.palaceSwapFrom = '';
      state.palaceEditing = false;
      state.addingPageOpen = false;
      state.fsDrawerOpen = false;
      state.modalMode = '';
      savePalaceData();
      resetZoom();
      showDrawerToast('已载入双页宫卷示范布局（均保持 0 默认常驻注入）。');
      return;
    }
    if (e.target.closest('#btnToggleHaremRoster')) {
      state.haremRosterOpen = !state.haremRosterOpen;
      renderHaremBar();
      return;
    }
    if (e.target.closest('#btnPalaceRetire')) {
      state.palaceData.emperorUnlocked = false;
      state.view = 'world';
      state.palaceSwapFrom = '';
      state.palaceEditing = false;
      state.addingPageOpen = false;
      state.fsDrawerOpen = false;
      state.modalMode = '';
      state.lastDispatch = null;
      savePalaceData();
      renderInjectSheet();
      resetZoom();
      showDrawerToast('已退回未称帝状态（已建宫殿存档仍保留，随时可再点「称帝」恢复，后台已撤回后宫注入）。');
    }
  });

  doc.getElementById('amNewPagePanel').addEventListener('click', function (e) {
    if (e.target.closest('#btnCancelNewPage')) { state.addingPageOpen = false; renderNewPagePanel(); return; }
    if (e.target.closest('#btnConfirmNewPage')) {
      var nmEl = doc.getElementById('inpNewPageName');
      var tplEl = doc.getElementById('selNewPageTpl');
      var tplId = (tplEl && tplEl.value) || 'courtyard';
      var tpl = PALACE_TEMPLATES[tplId] || PALACE_TEMPLATES.spring;
      var num = (state.palaceData.pages || []).length + 1;
      var pName = (nmEl && nmEl.value || '').trim() || ('别苑新卷·' + tpl.name.split('（')[0]);
      var newPg = { id: 'page-' + Date.now(), name: pName, template: tplId, buildings: {} };
      state.palaceData.pages.push(newPg);
      state.activePageId = newPg.id;
      state.selectedPlotId = tpl.plots[0].id;
      state.addingPageOpen = false;
      state.palaceEditing = false;
      savePalaceData();
      resetZoom();
      showDrawerToast('已新建第 ' + num + ' 页视觉宫卷【' + pName + '】（' + tpl.name + '），点击任意空地即可无上限敕建。');
    }
  });

  function runImperialDraw(mode) {
    var allPalaces = getAllPalacesIndex();
    if (!allPalaces.length) {
      var pg0 = (state.palaceData.pages && state.palaceData.pages[0]) || { id: 'page-1' };
      var firstPlot = (getPagePlots(pg0)[0] && getPagePlots(pg0)[0].id) || '';
      state.drawResult = { mode: mode, revealed: true, title: '皇城尚无已建宫殿', sub: '请先点地图空白虚线地块敕建至少一座宫殿。', ref: firstPlot ? (pg0.id + ':' + firstPlot) : '', cmd: '' };
      renderDrawPanel();
      return;
    }
    var roster = getPalaceRoster();
    var venues = allPalaces.filter(function (x) { return x.building && (x.building.mode === 'venue' || x.building.note); });
    if (!roster.length && !(mode === 'tour' && venues.length)) {
      state.drawResult = { mode: mode, revealed: true, title: '后宫尚无入住妃嫔', sub: '可先点已建宫殿安排红颜入住，或改用「巡幸游园」。', ref: allPalaces[0].ref, cmd: '' };
      renderDrawPanel();
      return;
    }
    // 先翻回正面再 3D 旋转揭晓
    state.drawResult = { mode: mode, revealed: false, title: '', sub: '', ref: '', cmd: '' };
    renderDrawPanel();
    setTimeout(function () {
      if (mode === 'tour' && venues.length) {
        var v = venues[Math.floor(Math.random() * venues.length)];
        var vb = v.building;
        var vNote = vb.note ? ('（' + vb.note + '）') : '';
        if (roster.length) {
          var rTour = roster[Math.floor(Math.random() * roster.length)];
          state.drawResult = {
            mode: 'tour', revealed: true,
            title: '携【' + rTour.rank + ' · ' + rTour.name + '】同赴【' + v.name + '】',
            sub: '第' + v.pageNum + '页·' + v.pageName + (vb.note ? (' · ' + vb.note.slice(0, 36)) : ''),
            ref: v.ref,
            cmd: '今日兴致颇佳，我传旨宣召【' + rTour.rank + '·' + rTour.name + '】伴驾，一同前往【' + v.pageName + '·' + v.name + '】游园享乐' + vNote + '。'
          };
        } else {
          state.drawResult = {
            mode: 'tour', revealed: true,
            title: '天子独步巡幸【' + v.name + '】',
            sub: '第' + v.pageNum + '页·' + v.pageName + (vb.note ? (' · ' + vb.note.slice(0, 36)) : ''),
            ref: v.ref,
            cmd: '今日兴致颇佳，我独自起驾前往【' + v.pageName + '·' + v.name + '】巡幸游园' + vNote + '。'
          };
        }
      } else {
        var r = roster[Math.floor(Math.random() * roster.length)];
        var bObj = allPalaces.find(function (x) { return x.ref === r.ref; });
        var uNote = bObj && bObj.building && bObj.building.note ? ('（' + bObj.building.note + '）') : '';
        state.drawResult = {
          mode: 'sleep', revealed: true,
          title: '【' + r.rank + ' · ' + r.name + '】 → ' + r.palaceName + (r.role === '配殿' ? '（配殿）' : ''),
          sub: '第' + r.pageNum + '页' + (uNote ? (' · ' + uNote.slice(0, 36)) : ''),
          ref: r.ref,
          cmd: '今晚敬事房呈上绿头牌，我翻牌点中【' + r.rank + '·' + r.name + '】，起驾前往【' + r.palaceName + '】' + (r.role === '配殿' ? '配殿' : '正殿') + '留宿叙情' + uNote + '。'
        };
      }
      renderDrawPanel();
    }, 180);
  }

  doc.getElementById('amDrawPanel').addEventListener('click', function (e) {
    if (e.target.closest('#btnCloseDraw')) { state.drawOpen = false; renderHaremBar(); return; }
    if (e.target.closest('#btnDrawSleep')) { runImperialDraw('sleep'); return; }
    if (e.target.closest('#btnDrawTour')) { runImperialDraw('tour'); return; }
    var jBtn = e.target.closest('[data-jump-ref]');
    if (jBtn) { jumpToPalaceRef(jBtn.getAttribute('data-jump-ref')); return; }
    if (e.target.closest('#btnDrawConfirmCmd') && state.drawResult && state.drawResult.cmd) {
      var found = getAllPalacesIndex().find(function (x) { return x.ref === state.drawResult.ref; });
      if (found && found.building) {
        found.building.logs = found.building.logs || [];
        found.building.logs.push({ t: state.drawResult.mode === 'tour' ? '御驾巡幸' : '翻牌侍寝', text: state.drawResult.title });
        savePalaceData();
      }
      var rD = state.drawResult;
      var fD = getAllPalacesIndex().find(function (x) { return x.ref === rD.ref; });
      var fb = fD && fD.building;
      var inj = '<palace_travel_inject mode="' + (rD.mode === 'tour' ? 'royal_tour' : 'imperial_flip') + '" depth="D2">\n'
        + '事件: ' + (rD.mode === 'tour' ? '御驾巡幸游园' : '敬事房翻牌侍寝') + '\n'
        + '目的地: ' + (fD ? ('第' + fD.pageNum + '页·' + fD.pageName + '·' + fD.name) : '') + '\n'
        + (fb && fb.note ? ('宫殿功用备注: ' + fb.note + '\n') : '')
        + '剧情指令: 请按古朝宫廷礼制与该宫布景自然展开。\n</palace_travel_inject>';
      jumpToPalaceRef(rD.ref);
      dispatchPalaceStoryAction({ title: rD.mode === 'tour' ? '巡幸游园已派发' : '翻牌侍寝已派发', userInput: rD.cmd, storyInject: inj });
    }
  });

  doc.getElementById('palaceImportInput').addEventListener('change', function (e) {
    var f = e.target.files && e.target.files[0];
    if (!f) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var parsed = normalizePalaceData(JSON.parse(String(reader.result || '')));
        parsed.emperorUnlocked = true;
        state.palaceData = parsed;
        state.activePageId = parsed.pages[0].id;
        state.selectedPlotId = getPagePlots(parsed.pages[0])[0].id;
        state.palaceSwapFrom = '';
        state.palaceEditing = false;
        state.modalMode = '';
        state.fsDrawerOpen = false;
        savePalaceData();
        resetZoom();
        showDrawerToast('已成功导入后宫宫卷蓝图（共 ' + parsed.pages.length + ' 页）。');
      } catch (err) {
        showDrawerToast('导入失败：请提供有效的后宫蓝图 JSON 文件。');
      }
      e.target.value = '';
    };
    reader.readAsText(f, 'utf-8');
  });

  doc.getElementById('viewSwitchBar').addEventListener('click', function (e) {
    var entryClicked = e.target.closest('#btnPalaceEntry');
    if (entryClicked && (!state.palaceData || !state.palaceData.emperorUnlocked)) {
      state.modalMode = 'crown';
      state.fsDrawerOpen = true;
      renderDrawer();
      return;
    }
    var btn = e.target.closest('[data-view]');
    if (!btn) return;
    var nextView = btn.getAttribute('data-view');
    if (nextView === 'palace' && (!state.palaceData || !state.palaceData.emperorUnlocked)) return;
    state.view = nextView;
    state.modalMode = '';
    state.palaceSwapFrom = '';
    state.palaceEditing = false;
    state.addingPageOpen = false;
    state.fsDrawerOpen = false;
    resetZoom();
  });
  doc.getElementById('btnFocusTang').addEventListener('click', function () {
    state.view = 'world';
    if (v3.ready) { var xy = v3Project([110, 34]); v3.cx = xy[0]; v3.cy = xy[1]; v3.scale = 7; renderAll(false); }
    else { var m = getMetrics(); focusRegion(106.5, 34.0, 1.15 / Math.max(0.2, m.baseScale)); }
  });
  doc.getElementById('btnLocateMe').addEventListener('click', function () {
    if (state.view === 'world' && v3.ready && v3.currentPlace) {
      var xy = v3Project(v3.currentPlace.position); v3.cx = xy[0]; v3.cy = xy[1]; v3.scale = 14; v3Paint(); return;
    }
    var cur = NODE_MAP[state.currentCityId];
    if (cur) {
      state.selectedId = cur.id;
      var m = getMetrics();
      focusRegion(cur.lon, cur.lat, 2.85 / Math.max(0.2, m.baseScale));
    }
  });
  var btnMobLayers = doc.getElementById('btnMobileLayers');
  var mobChipsEl = doc.getElementById('amLayerChips');
  if (btnMobLayers && mobChipsEl) {
    btnMobLayers.addEventListener('click', function () {
      var open = mobChipsEl.classList.toggle('is-open');
      btnMobLayers.classList.toggle('is-primary', open);
    });
  }
  doc.getElementById('btnModernToggle').addEventListener('click', function () {
    state.showModern = !state.showModern;
    this.classList.toggle('is-on', state.showModern);
    renderAll(false);
  });
  doc.getElementById('layerBar').addEventListener('click', function (e) {
    var chip = e.target.closest('[data-layer]');
    if (!chip) return;
    var k = chip.getAttribute('data-layer');
    state.layers[k] = !state.layers[k];
    chip.classList.toggle('is-on', state.layers[k]);
    renderAll(k === 'provinces');
  });
  doc.getElementById('btnZoomIn').addEventListener('click', function () {
    if (state.view === 'world' && v3.ready) { v3.scale = Math.min(64, v3.scale * 1.6); v3Paint(); return; }
    var r = vp.getBoundingClientRect();
    setZoomAt(state.scale * 1.45, r.width / 2, r.height / 2, true);
  });
  doc.getElementById('btnZoomOut').addEventListener('click', function () {
    if (state.view === 'world' && v3.ready) { v3.scale = Math.max(1, v3.scale / 1.6); v3Paint(); return; }
    var r = vp.getBoundingClientRect();
    setZoomAt(state.scale / 1.45, r.width / 2, r.height / 2, true);
  });
  zoomSliderEl.addEventListener('input', function () {
    var r = vp.getBoundingClientRect();
    setZoomAt(sliderToScale(zoomSliderEl.value), r.width / 2, r.height / 2, false);
  });
  zoomSliderEl.addEventListener('change', function () {
    var r = vp.getBoundingClientRect();
    setZoomAt(sliderToScale(zoomSliderEl.value), r.width / 2, r.height / 2, true);
  });
  doc.getElementById('btnZoomReset').addEventListener('click', function () {
    if (state.view === 'world' && v3.ready) { v3.cx = v3.extent / 2; v3.cy = v3.extent * 0.455; v3.scale = 1; v3Paint(); return; }
    resetZoom();
  });

  function commitPalaceBuild(emitCmd) {
    var pg = getActivePalacePage();
    pg.buildings = pg.buildings || {};
    var nameEl = doc.getElementById('inpPalaceName');
    var mottoEl = doc.getElementById('inpPalaceMotto');
    var styleEl = doc.getElementById('selPalaceStyle');
    var luxEl = doc.getElementById('selPalaceLuxury');
    var modeEl = doc.getElementById('selPalaceMode');
    var accEl = doc.getElementById('selPalaceAccess');
    var noteEl = doc.getElementById('txtPalaceNote');
    var pinEl = doc.getElementById('chkPalacePin');
    var pickedTags = [];
    doc.querySelectorAll('#palaceTagPicker .am-tag-opt.is-picked').forEach(function (el) {
      pickedTags.push(el.getAttribute('data-pick-tag'));
    });

    var pName = (nameEl && nameEl.value || '').trim();
    if (!pName) {
      var pick = PALACE_RANDOM_NAMES[Math.floor(Math.random() * PALACE_RANDOM_NAMES.length)];
      pName = pick[0];
    }
    var pMotto = (mottoEl && mottoEl.value || '').trim();
    var pStyle = (styleEl && styleEl.value) || 'palace';
    var pLux = (luxEl && luxEl.value) || 'medium';
    var pMode = (modeEl && modeEl.value) || 'residence';
    var pAcc = (accEl && accEl.value) || 'token';
    var pNote = (noteEl && noteEl.value || '').trim();
    var pPin = !!(pinEl && pinEl.checked);

    var bArchEl = doc.getElementById('selBuildAssignArchive');
    var bCustEl = doc.getElementById('inpBuildAssignCustom');
    var bRankEl = doc.getElementById('selBuildAssignRank');
    var bRoleEl = doc.getElementById('selBuildAssignRole');
    var bWho = pMode !== 'venue' ? (((bCustEl && bCustEl.value) || '').trim() || ((bArchEl && bArchEl.value) || '').trim()) : '';
    var bRank = (bRankEl && bRankEl.value) || '美人';
    var bRole = (bRoleEl && bRoleEl.value) || 'main';
    var bGroup = bWho ? getRankGroup(bRank) : 'normal';

    var targetPg = pg;
    var targetPlotId = state.selectedPlotId;
    var prev = pg.buildings[state.selectedPlotId];
    if (!prev && bWho && bGroup !== 'normal') {
      var routed = findFreePlotForNewPalace(state.palaceData, pName, { 主位: { 姓名: bWho, 位份: bRank } });
      if (routed && routed.pg && routed.plotId) {
        targetPg = routed.pg;
        targetPlotId = routed.plotId;
        state.activePageId = targetPg.id;
        state.selectedPlotId = targetPlotId;
        prev = targetPg.buildings[targetPlotId];
      }
    }

    var logs = prev && Array.isArray(prev.logs) ? prev.logs.slice() : [];
    var clearedResidents = (pMode === 'venue') && prev && ((prev.main && prev.main.name) || (prev.sides && prev.sides.length));
    logs.push({ t: prev ? '修缮改建' : '初建落成', text: (prev ? '更新【' : '敕建【') + pName + '】' + (pNote ? ('，备注：' + pNote.slice(0, 36)) : '。') });
    if (clearedResidents) logs.push({ t: '规制改易', text: '改为公用功能场所，原住客已自动迁出。' });

    var newMain = pMode === 'venue' ? null : (prev ? (prev.main || null) : null);
    var newSides = pMode === 'venue' ? [] : (prev ? (prev.sides || []) : []);
    if (bWho) {
      removeConcubineEverywhere(bWho);
      if (bRole === 'main') {
        if (newMain && newMain.name && newMain.name !== bWho) newSides.unshift(newMain);
        newMain = { name: bWho, rank: bRank };
      } else {
        newSides.push({ name: bWho, rank: bRank });
      }
      logs.push({ t: '恭请入住', text: '安排【' + bRank + '·' + bWho + '】入住' + (bRole === 'main' ? '正殿主位' : '配殿') + '。' });
    }

    targetPg.buildings[targetPlotId] = {
      name: pName, style: pStyle, luxury: pLux, access: pAcc, mode: pMode, motto: pMotto,
      tags: pickedTags, note: pNote, pinNote: pPin,
      manager: pMode === 'venue' ? (prev ? (prev.manager || null) : null) : null,
      main: newMain,
      sides: newSides,
      logs: logs
    };
    state.palaceEditing = false;
    state.palaceSubTab = 'overview';
    savePalaceData();
    renderAll(false);

    var st = PALACE_STYLES[pStyle] || PALACE_STYLES.palace;
    var lx = LUXURY_TIERS[pLux] || LUXURY_TIERS.medium;
    var acc = ACCESS_LEVELS[pAcc] || ACCESS_LEVELS.token;
    var silver = calcPalaceSilver(pStyle, pLux);
    var pl = getPagePlots(targetPg).find(function (p) { return p.id === targetPlotId; });
    if (emitCmd) {
      var cmd = '';
      if (bWho && bGroup === 'dowager_main') {
        cmd = '我传旨内廷修缮【' + targetPg.name + '·' + pName + '】，恭请【' + bRank + '·' + bWho + '】移驾入主主殿。';
      } else if (bWho && bGroup === 'dowager_side') {
        cmd = '我传旨内廷修缮【' + targetPg.name + '·' + pName + '】，恭迎【' + bRank + '·' + bWho + '】移居颐养。';
      } else if (bWho && bGroup === 'princess') {
        cmd = '我传旨赐建【' + targetPg.name + '·' + pName + '】，予【' + bRank + '·' + bWho + '】作为别苑居所。';
      } else {
        cmd = '我传旨修造司，于【' + targetPg.name + '·' + (pl ? pl.zone : '') + '】' + (prev ? '修缮改建' : '敕建') + '【' + pName + '】（' + st.name + ' · ' + lx.name + '，耗银约 ' + silver + ' 两官银）' + (bWho ? ('，并迎【' + bRank + '·' + bWho + '】入住') : '') + '。';
      }
      var injB = '<palace_build_inject depth="D2">\n新建/改建宫殿: ' + targetPg.name + ' · ' + pName + '（制式：' + st.name + '｜规格：' + lx.name + '｜门禁：' + acc.name + '）\n'
        + (bWho ? ('入住人物: ' + bWho + '（身份位份：' + bRank + '｜' + (bRole === 'main' ? '正殿主位' : '配殿') + '）\n') : '')
        + (pNote ? ('宫殿功用备注: ' + pNote + '\n') : '') + '要求: 请结合宫殿规制、人物尊卑礼制与备注细节展开修造落成或入住剧情。\n</palace_build_inject>';
      dispatchPalaceStoryAction({ title: (prev ? '改建【' : '敕建【') + pName + '】', userInput: cmd, storyInject: injB });
    } else {
      showDrawerToast('已在【' + targetPg.name + '】落成【' + pName + '】（' + st.name + ' · 约 ' + silver + ' 两官银）' + (bWho ? ('，并安排【' + bRank + '·' + bWho + '】入住') : '') + '。');
    }
  }

  function commitPalaceAssign(emitCmd) {
    var pg = getActivePalacePage();
    var b = pg.buildings && pg.buildings[state.selectedPlotId];
    if (!b) return;
    var archEl = doc.getElementById('selAssignArchive');
    var custEl = doc.getElementById('inpAssignCustom');
    var rankEl = doc.getElementById('selAssignRank');
    var roleEl = doc.getElementById('selAssignRole');
    var who = ((custEl && custEl.value) || '').trim() || ((archEl && archEl.value) || '').trim();
    if (!who) { showDrawerToast('请先从女性角色档案挑选一位妃嫔，或在输入框填写新秀女姓名。'); return; }
    var rank = (rankEl && rankEl.value) || '美人';
    var role = (roleEl && roleEl.value) || 'main';
    var prevHome = findConcubineHome(who);
    removeConcubineEverywhere(who);
    b.sides = b.sides || [];
    if (role === 'main') {
      if (b.main && b.main.name && b.main.name !== who) b.sides.unshift(b.main);
      b.main = { name: who, rank: rank };
    } else {
      b.sides.push({ name: who, rank: rank });
    }
    b.logs = b.logs || [];
    b.logs.push({ t: '赐居入住', text: '安排【' + rank + '·' + who + '】入住' + (role === 'main' ? '正殿主位' : '配殿') + '。' });
    savePalaceData();
    renderAll(false);
    var moveNote = (prevHome && prevHome.palaceName !== b.name) ? ('（已自动从【' + prevHome.palaceName + '】迁入）') : '';
    if (emitCmd) {
      var _aGrp = getRankGroup(rank);
      var cmd = _aGrp === 'dowager_main'
        ? ('我恭请【' + rank + '·' + who + '】移驾入主【' + pg.name + '·' + b.name + '】' + (role === 'main' ? '正殿主位' : '配殿') + '。')
        : (_aGrp === 'dowager_side'
          ? ('我恭迎【' + rank + '·' + who + '】移居【' + pg.name + '·' + b.name + '】' + (role === 'main' ? '主位' : '配殿') + '颐养。')
          : (_aGrp === 'princess'
            ? ('我传旨赐居【' + pg.name + '·' + b.name + '】予【' + rank + '·' + who + '】作为别苑居所。')
            : ('我传旨尚宫局，册封【' + who + '】为【' + rank + '】，赐居【' + pg.name + '·' + b.name + '】' + (role === 'main' ? '正殿主位' : '配殿') + '。')));
      var injA = '<palace_confer_inject depth="D2">\n册封人物: ' + who + '（位份：' + rank + '）\n赐居宫殿: ' + pg.name + '·' + b.name + '（' + (role === 'main' ? '正殿主位' : '配殿') + '）\n'
        + (b.note ? ('宫殿功用备注: ' + b.note + '\n') : '') + '要求: 尚宫局按位份备齐份例仪仗迎其入宫，后续正文记住其新居所。\n</palace_confer_inject>';
      dispatchPalaceStoryAction({ title: '传旨赐居【' + who + '】→ ' + b.name, userInput: cmd, storyInject: injA });
    } else {
      showDrawerToast('已安排【' + rank + ' · ' + who + '】入住【' + b.name + '】' + (role === 'main' ? '正殿主位' : '配殿') + moveNote + '。');
    }
  }

  doc.getElementById('amDrawer').addEventListener('change', function (e) {
    if (e.target && e.target.id === 'selCourtIntensity') {
      setCourtIntensity(e.target.value);
      return;
    }
    if (e.target && e.target.id === 'selMgrArchive' && e.target.value) {
      var inp = doc.getElementById('inpPalaceMgrName');
      if (inp) inp.value = e.target.value;
    }
    if (e.target && e.target.id === 'selBuildAssignRank') {
      var g = getRankGroup(e.target.value);
      var nEl = doc.getElementById('inpPalaceName'), mEl = doc.getElementById('inpPalaceMotto');
      var sEl = doc.getElementById('selPalaceStyle'), lEl = doc.getElementById('selPalaceLuxury');
      if (g === 'dowager_main') {
        if (nEl && !nEl.value.trim()) nEl.value = '慈宁宫';
        if (mEl && !mEl.value.trim()) mEl.value = '圣寿无疆';
        if (sEl) sEl.value = 'grand_hall';
        if (lEl) lEl.value = 'grand';
      } else if (g === 'dowager_side') {
        if (nEl && !nEl.value.trim()) nEl.value = '寿安宫';
        if (mEl && !mEl.value.trim()) mEl.value = '福履绥之';
        if (sEl) sEl.value = 'palace';
        if (lEl) lEl.value = 'medium';
      } else if (g === 'princess') {
        if (nEl && !nEl.value.trim()) nEl.value = '琼华别苑';
        if (mEl && !mEl.value.trim()) mEl.value = '金枝玉叶';
        if (sEl) sEl.value = 'garden';
        if (lEl) lEl.value = 'medium';
      }
    }
  });

  doc.getElementById('amDrawer').addEventListener('click', function (e) {
    var cityTryBtn = e.target.closest('[data-city-try]');
    if (cityTryBtn) {
      var cityId = cityTryBtn.getAttribute('data-city-id') || '';
      var cityTryIdx = Number(cityTryBtn.getAttribute('data-city-try'));
      var cityTryNode = NODE_MAP[cityId];
      var rawCityHook = (cityTryNode && Array.isArray(cityTryNode.tryHooks)) ? cityTryNode.tryHooks[cityTryIdx] : '';
      var cityActionSentence = buildCityActionSentence(rawCityHook);
      if (cityActionSentence) {
        var cityFilled = fillAtlasInput(cityActionSentence);
        showDrawerToast(cityFilled
          ? '已将第一人称行动句填入酒馆聊天输入框，可修改后再发送（未自动发送、未扣款、未修改变量）。'
          : '未检测到可用的酒馆输入框；未发送消息、未扣款、未修改变量。');
      }
      return;
    }
    if (e.target.closest('#btnToggleCourtEcology')) { toggleCourtEcology(); return; }
    if (e.target.closest('#btnCourtInfer')) { dispatchCourtInference(); return; }
    if (e.target.closest('#btnFsCollapseDrawer') || e.target.closest('#btnCancelCrown')) { state.modalMode = ''; state.fsDrawerOpen = false; syncFsDrawerVis(); return; }
    if (e.target.closest('#btnConfirmCrown')) {
      var dynEl = doc.getElementById('inpCrownDynasty');
      var palEl = doc.getElementById('inpCrownPalace');
      var cmdEl = doc.getElementById('chkCrownSendCmd');
      var dyn = (dynEl && dynEl.value || '').trim();
      var pal = (palEl && palEl.value || '').trim() || (dyn ? (dyn + '皇城 · 内廷后宫') : '大晟皇城 · 内廷后宫');
      state.palaceData = state.palaceData || createEmptyPalaceData(pal, dyn);
      state.palaceData.emperorUnlocked = true;
      if (dyn) state.palaceData.dynastyTitle = dyn;
      state.palaceData.complexName = pal;
      state.modalMode = '';
      state.fsDrawerOpen = false;
      state.view = 'palace';
      savePalaceData();
      resetZoom();
      if (cmdEl && cmdEl.checked) {
        var crownCmd = '我于【' + pal + '】登基称帝，昭告天下开启皇城内廷。';
        var crownInj = '<palace_coronation_inject depth="D2">\n'
          + (dyn ? ('帝号/国号: ' + dyn + '\n') : '')
          + '皇城: ' + pal + '\n'
          + '说明: 主角已正式登基称帝并启用皇城内廷，正统礼制与百官朝仪可按帝王篇展开。\n</palace_coronation_inject>';
        dispatchPalaceStoryAction({ title: '登基称帝 · 开启后宫', userInput: crownCmd, storyInject: crownInj });
      } else {
        showDrawerToast('已登基并开启【' + pal + '】，可点击任意虚线地块自主敕建。');
      }
      return;
    }
    if (e.target.closest('#btnSaveRename')) {
      var cxEl = doc.getElementById('inpEditComplexName');
      var pgEl = doc.getElementById('inpEditPageName');
      var cxVal = (cxEl && cxEl.value || '').trim();
      var pgVal = (pgEl && pgEl.value || '').trim();
      if (cxVal) state.palaceData.complexName = cxVal;
      var curPgRm = getActivePalacePage();
      if (curPgRm && pgVal) curPgRm.name = pgVal;
      state.modalMode = '';
      state.fsDrawerOpen = false;
      savePalaceData();
      renderAll(false);
      showDrawerToast('已更新皇城与当前宫卷名称。');
      return;
    }
    if (e.target.closest('#btnDownloadBlueprint')) {
      var jsonStr = JSON.stringify(state.palaceData, null, 2);
      var blob = new Blob([jsonStr], { type: 'application/json' });
      var a = doc.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'dasheng_harem_scrolls.json';
      a.click();
      showDrawerToast('已触发下载 dasheng_harem_scrolls.json（若手机拦截下载，可点右侧「复制蓝图文本」）。');
      return;
    }
    if (e.target.closest('#btnCopyBlueprintText')) {
      var txtBp = JSON.stringify(state.palaceData, null, 2);
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txtBp);
          showDrawerToast('已复制全部后宫蓝图文本到剪贴板。');
        } else {
          showDrawerToast('请全选上方文本框内容手动复制。');
        }
      } catch (_eCp) { showDrawerToast('请全选上方文本框内容手动复制。'); }
      return;
    }
    if (e.target.closest('#btnPickBlueprintFile')) {
      doc.getElementById('palaceImportInput').click();
      return;
    }
    if (e.target.closest('#btnApplyPasteBlueprint')) {
      var pasteEl = doc.getElementById('txtPasteBlueprint');
      var rawBp = (pasteEl && pasteEl.value || '').trim();
      if (!rawBp) { showDrawerToast('请先粘贴后宫蓝图 JSON 文本。'); return; }
      try {
        var parsedBp = normalizePalaceData(JSON.parse(rawBp));
        parsedBp.emperorUnlocked = true;
        state.palaceData = parsedBp;
        state.activePageId = parsedBp.pages[0].id;
        state.selectedPlotId = getPagePlots(parsedBp.pages[0])[0].id;
        state.palaceSwapFrom = '';
        state.palaceEditing = false;
        state.modalMode = '';
        state.fsDrawerOpen = false;
        savePalaceData();
        resetZoom();
        showDrawerToast('已成功从粘贴文本导入后宫蓝图（共 ' + parsedBp.pages.length + ' 页）。');
      } catch (_ePb) {
        showDrawerToast('文本解析失败：请检查粘贴的 JSON 格式是否完整。');
      }
      return;
    }
    if (e.target.closest('#btnEnterPalace')) {
      if (!state.palaceData || !state.palaceData.emperorUnlocked) return;
      state.view = 'palace'; state.fsDrawerOpen = false; resetZoom(); return;
    }
    if (e.target.closest('#btnBackWorld')) { state.view = 'world'; state.palaceSwapFrom = ''; state.palaceEditing = false; state.fsDrawerOpen = false; resetZoom(); return; }
    var jBtn = e.target.closest('[data-jump-ref]');
    if (jBtn) { jumpToPalaceRef(jBtn.getAttribute('data-jump-ref')); return; }
    // 4 段分段页签切换（修复！）
    var subBtn = e.target.closest('[data-psub]');
    if (subBtn) { state.palaceSubTab = subBtn.getAttribute('data-psub'); renderDrawer(); return; }
    if (e.target.closest('#btnToggleAssignForm')) { state.palaceAssignOpen = !state.palaceAssignOpen; renderDrawer(); return; }
    if (e.target.closest('#btnToggleAddTunnel')) { state.palaceTunnelAddOpen = !state.palaceTunnelAddOpen; renderDrawer(); return; }
    var gPill = e.target.closest('[data-toggle-guest]');
    if (gPill) {
      var gk = gPill.getAttribute('data-toggle-guest');
      var ixG = state.palaceInvitees.indexOf(gk);
      if (ixG >= 0) state.palaceInvitees.splice(ixG, 1); else state.palaceInvitees.push(gk);
      renderDrawer();
      return;
    }
    var scBtn = e.target.closest('[data-pick-scene]');
    if (scBtn) { state.palaceEventType = scBtn.getAttribute('data-pick-scene'); renderDrawer(); return; }

    // 🏮 明面摆驾前往当前宫殿（生成玩家输入＋正文注入）
    if (e.target.closest('#btnTravelOpenHere')) {
      var pgT = getActivePalacePage();
      var bT = pgT.buildings && pgT.buildings[state.selectedPlotId];
      if (!bT) return;
      var stT = PALACE_STYLES[bT.style] || PALACE_STYLES.palace;
      var accT = ACCESS_LEVELS[bT.access || 'token'] || ACCESS_LEVELS.token;
      var whoT = bT.mode === 'venue'
        ? ('公用场所' + (bT.manager && bT.manager.name ? ('，管事：' + bT.manager.rank + '·' + bT.manager.name) : ''))
        : ((bT.main && bT.main.name ? ('主位=' + bT.main.rank + '·' + bT.main.name) : '主位空置') + ((bT.sides && bT.sides.length) ? ('，配殿=' + bT.sides.map(function (s) { return s.rank + '·' + s.name; }).join('、')) : ''));
      var uInp = (bT.mode !== 'venue' && bT.main && bT.main.name)
        ? ('我摆驾自正门仪仗前往【' + pgT.name + '·' + bT.name + '】，探望【' + bT.main.rank + '·' + bT.main.name + '】。')
        : ('我摆驾前往【' + pgT.name + '·' + bT.name + '】巡幸小憩。');
      var sInj = '<palace_travel_inject mode="open_visit" depth="D2">\n'
        + '方式: 明面摆驾（正门通传仪仗）\n'
        + '目的地: ' + pgT.name + ' · ' + bT.name + '（' + stT.name + '｜门禁：' + accT.name + '）\n'
        + '在宫人物: ' + whoT + '\n'
        + (bT.note ? ('宫殿功用备注: ' + bT.note + '\n') : '')
        + '要求: 请结合宫殿规制、备注布景与在宫妃嫔礼仪自然展开剧情。\n</palace_travel_inject>';
      dispatchPalaceStoryAction({ title: '明面摆驾前往【' + bT.name + '】', userInput: uInp, storyInject: sInj, logRef: pgT.id + ':' + state.selectedPlotId, logTag: '明面摆驾', logText: '圣上明面摆驾临幸本宫。' });
      return;
    }

    // 🗝 经指定暗道秘密前往（明确区分「走暗道」＋ 完整暗道机关与保密红线正文注入！）
    var trTnBtn = e.target.closest('[data-travel-tunnel]');
    if (trTnBtn) {
      var tnId = trTnBtn.getAttribute('data-travel-tunnel');
      var pgC = getActivePalacePage();
      var fromRef = pgC.id + ':' + state.selectedPlotId;
      var foundItem = getTunnelsForRef(fromRef).find(function (x) { return x.tn.id === tnId; });
      if (!foundItem || !foundItem.canGo) return;
      var tn = foundItem.tn, dst = foundItem.other, dstB = dst.building;
      var srcB = pgC.buildings[state.selectedPlotId];
      var dstAcc = ACCESS_LEVELS[(dstB && dstB.access) || 'token'] || ACCESS_LEVELS.token;
      var dstWho = dstB.mode === 'venue'
        ? ('公用场所' + (dstB.manager && dstB.manager.name ? ('，管事=' + dstB.manager.rank + '·' + dstB.manager.name) : ''))
        : ((dstB.main && dstB.main.name ? ('主位=' + dstB.main.rank + '·' + dstB.main.name) : '正殿空置') + ((dstB.sides && dstB.sides.length) ? ('，配殿=' + dstB.sides.map(function (s) { return s.rank + '·' + s.name; }).join('、')) : ''));
      var uInpS = '夜色深沉，我屏退左右，在【' + srcB.name + '】开启隐秘机关，经「' + tn.type + '」悄然潜行至【' + dst.name + '】。';
      var sInjS = '<palace_travel_inject mode="secret_tunnel" depth="D2">\n'
        + '出发地: ' + pgC.name + ' · ' + srcB.name + '\n'
        + '目的地: 第' + dst.pageNum + '页·' + dst.pageName + ' · ' + dst.name + '（门禁：' + dstAcc.name + '）\n'
        + '在宫人物: ' + dstWho + '\n'
        + '暗道类型: ' + tn.type + '（' + (tn.bidirectional ? '双向互通' : '单向密门') + '）\n'
        + (tn.mechanism ? ('开启机关: ' + tn.mechanism + '\n') : '')
        + '保密红线: ' + (tn.secrecy || TUNNEL_SECRECY[0]) + '——正文必须描写隐蔽潜行与机关启闭，严禁不知情宫女/太监/外人无故撞破！\n'
        + (dstB.note ? ('目的宫殿备注: ' + dstB.note + '\n') : '')
        + '</palace_travel_inject>';
      dispatchPalaceStoryAction({ title: '经' + tn.type + '秘密前往【' + dst.name + '】', userInput: uInpS, storyInject: sInjS, logRef: dst.ref, logTag: '暗道密访', logText: '自【' + srcB.name + '】经' + tn.type + '秘密抵达本宫。' });
      return;
    }

    // ' + ico('plus') + '修筑暗道 / 🗑 封堵暗道
    if (e.target.closest('#btnAddTunnelSave')) {
      var pgN = getActivePalacePage();
      var fRef = pgN.id + ':' + state.selectedPlotId;
      var tRef = (doc.getElementById('selNewTnDst') && doc.getElementById('selNewTnDst').value) || '';
      if (!tRef || tRef === fRef) { showDrawerToast('请先选择要连通的目标宫殿。'); return; }
      var tType = (doc.getElementById('selNewTnType') && doc.getElementById('selNewTnType').value) || '地下暗道';
      var tMech = (doc.getElementById('inpNewTnMech') && doc.getElementById('inpNewTnMech').value || '').trim();
      var tSec = (doc.getElementById('selNewTnSec') && doc.getElementById('selNewTnSec').value) || TUNNEL_SECRECY[0];
      var tBi = !!(doc.getElementById('chkNewTnBi') && doc.getElementById('chkNewTnBi').checked);
      state.palaceData.tunnels = state.palaceData.tunnels || [];
      state.palaceData.tunnels.push({ id: 'tn-' + Date.now(), from: fRef, to: tRef, type: tType, bidirectional: tBi, mechanism: tMech, secrecy: tSec });
      state.palaceTunnelAddOpen = false;
      savePalaceData();
      renderAll(false);
      showDrawerToast('已贯通新' + tType + (tBi ? '（双方双向互通）' : '（单向暗门）') + '。');
      return;
    }
    var delTnBtn = e.target.closest('[data-del-tunnel]');
    if (delTnBtn) {
      var delId = delTnBtn.getAttribute('data-del-tunnel');
      state.palaceData.tunnels = (state.palaceData.tunnels || []).filter(function (t) { return t.id !== delId; });
      savePalaceData();
      renderAll(false);
      showDrawerToast('已封堵并拆除该条暗道。');
      return;
    }

    var tagOpt = e.target.closest('[data-pick-tag]');
    if (tagOpt) { tagOpt.classList.toggle('is-picked'); return; }
    if (e.target.closest('#btnPalaceRandName')) {
      var pick = PALACE_RANDOM_NAMES[Math.floor(Math.random() * PALACE_RANDOM_NAMES.length)];
      var nInp = doc.getElementById('inpPalaceName'), mInp = doc.getElementById('inpPalaceMotto');
      if (nInp) nInp.value = pick[0];
      if (mInp) mInp.value = pick[1];
      return;
    }
    if (e.target.closest('#btnPalaceSaveBuild')) { commitPalaceBuild(false); return; }
    if (e.target.closest('#btnPalaceBuildAndCmd')) { commitPalaceBuild(true); return; }
    if (e.target.closest('#btnPalaceEdit')) { state.palaceEditing = true; renderDrawer(); return; }
    if (e.target.closest('#btnPalaceCancelEdit')) { state.palaceEditing = false; renderDrawer(); return; }
    if (e.target.closest('#btnPalaceSwapThis')) {
      state.palaceSwapFrom = getActivePalacePage().id + ':' + state.selectedPlotId;
      state.fsDrawerOpen = false;
      renderAll(false);
      showDrawerToast('已锁定当前宫殿，请关闭详情后直接在宫卷（支持翻页）点击另一地块完成互换。');
      return;
    }
    if (e.target.closest('#btnPalaceDemolish')) {
      var pgD = getActivePalacePage();
      var oldB = pgD.buildings && pgD.buildings[state.selectedPlotId];
      if (!oldB) return;
      var demKey = 'demolish:' + pgD.id + ':' + state.selectedPlotId;
      if (!armConfirm(demKey)) {
        showDrawerToast('确定拆除【' + oldB.name + '】吗？请再次点击红色确认按钮。');
        return;
      }
      delete pgD.buildings[state.selectedPlotId];
      cleanupOrphanTunnels();
      state.fsDrawerOpen = false;
      savePalaceData();
      renderAll(false);
      showDrawerToast('已拆除【' + oldB.name + '】，地基已复垦可重新敕建新殿。');
      return;
    }
    if (e.target.closest('#btnPalaceSetMgr')) {
      var pgM = getActivePalacePage();
      var curM = pgM.buildings && pgM.buildings[state.selectedPlotId];
      if (!curM) return;
      var mn = (doc.getElementById('inpPalaceMgrName') && doc.getElementById('inpPalaceMgrName').value || '').trim();
      var mr = (doc.getElementById('selPalaceMgrRank') && doc.getElementById('selPalaceMgrRank').value) || '尚宫女史';
      curM.manager = mn ? { name: mn, rank: mr } : null;
      savePalaceData(); renderAll(false);
      showDrawerToast(mn ? ('已委派【' + mr + ' · ' + mn + '】掌管【' + curM.name + '】。') : '已清除管事委派。');
      return;
    }
    if (e.target.closest('#btnPalaceAssign')) { commitPalaceAssign(false); return; }
    if (e.target.closest('#btnPalaceAssignCmd')) { commitPalaceAssign(true); return; }
    if (e.target.closest('#btnPalaceSendInvite')) {
      var pgI = getActivePalacePage();
      var curI = pgI.buildings && pgI.buildings[state.selectedPlotId];
      if (!curI) return;
      var guests = state.palaceInvitees.slice();
      var evtType = state.palaceEventType || '游园小叙';
      var accObj = ACCESS_LEVELS[curI.access || 'token'] || ACCESS_LEVELS.token;
      var guestClause = guests.length ? ('宣召【' + guests.join('、') + '】同赴') : '独自起驾前往';
      var invCmd = '我传旨' + guestClause + '【' + pgI.name + '·' + curI.name + '】举行「' + evtType + '」。';
      var invInj = '<palace_banquet_inject depth="D2">\n活动: ' + evtType + '\n地点: ' + pgI.name + ' · ' + curI.name + '（门禁：' + accObj.name + '）\n'
        + '受邀妃嫔: ' + (guests.length ? guests.join('、') : '天子独行') + '\n'
        + (curI.note ? ('宫殿功用备注: ' + curI.note + '\n') : '')
        + '要求: 请结合本宫特色功用、门禁氛围与诸妃互动展开描写。\n</palace_banquet_inject>';
      dispatchPalaceStoryAction({ title: '多妃宣召 · ' + evtType, userInput: invCmd, storyInject: invInj, logRef: pgI.id + ':' + state.selectedPlotId, logTag: evtType.slice(0, 4), logText: (guests.length ? ('邀 ' + guests.map(function (g) { return g.split('·')[1] || g; }).join('、') + ' ') : '') + '共赴' + evtType + '。' });
      return;
    }
    if (e.target.closest('#btnPalaceAddLog')) {
      var pgL = getActivePalacePage();
      var curL = pgL.buildings && pgL.buildings[state.selectedPlotId];
      var logInp = doc.getElementById('inpPalaceLog');
      var txt = (logInp && logInp.value || '').trim();
      if (!curL || !txt) { showDrawerToast('请先输入想记录的一句碑记/起居注。'); return; }
      curL.logs = curL.logs || [];
      curL.logs.push({ t: '御笔手记', text: txt });
      savePalaceData(); renderDrawer();
      showDrawerToast('已镌入【' + curL.name + '】兴造碑记。');
      return;
    }

    var actBtn = e.target.closest('[data-palace-act]');
    if (actBtn) {
      var act = actBtn.getAttribute('data-palace-act');
      var pgA = getActivePalacePage();
      var curB = pgA.buildings && pgA.buildings[state.selectedPlotId];
      if (!curB) return;
      curB.sides = curB.sides || [];
      if (act === 'remove-main' && curB.main) {
        var rmName = curB.main.name; curB.main = null; savePalaceData(); renderAll(false);
        showDrawerToast('已将【' + rmName + '】从【' + curB.name + '】正殿迁出。');
      } else if (act === 'demote-main' && curB.main) {
        var dm = curB.main; curB.main = null; curB.sides.unshift(dm); savePalaceData(); renderAll(false);
        showDrawerToast('已将【' + dm.name + '】移入【' + curB.name + '】配殿。');
      } else if (act === 'promote-side') {
        var idx = Number(actBtn.getAttribute('data-idx'));
        if (curB.sides[idx]) {
          var chosen = curB.sides.splice(idx, 1)[0];
          if (curB.main) curB.sides.push(curB.main);
          curB.main = chosen; savePalaceData(); renderAll(false);
          showDrawerToast('已将【' + chosen.name + '】升为【' + curB.name + '】正殿主位。');
        }
      } else if (act === 'remove-side') {
        var idx2 = Number(actBtn.getAttribute('data-idx'));
        if (curB.sides[idx2]) {
          var rm2 = curB.sides.splice(idx2, 1)[0];
          savePalaceData(); renderAll(false);
          showDrawerToast('已将【' + rm2.name + '】从【' + curB.name + '】配殿迁出。');
        }
      }
      return;
    }

    var goBtn = e.target.closest('[data-go-cmd]');
    if (goBtn) {
      var tCity = NODE_MAP[state.selectedId];
      var fCity = NODE_MAP[state.currentCityId];
      var cmdTxt = goBtn.getAttribute('data-go-cmd') || '';
      var rt = (fCity && tCity) ? calcShortestRoute(fCity.id, tCity.id) : null;
      var trInj = '<atlas_travel_inject depth="D2">\n出发地: ' + (fCity ? fCity.name : '') + '\n目的地: ' + (tCity ? (tCity.name + '（今' + tCity.modern + ' · ' + tCity.dao + '）') : '') + '\n'
        + (rt ? ('路线与耗时: ' + rt.routeDesc + '（约 ' + rt.li + ' 里 · 轻骑快船 ' + rt.minDays + ' 日 / 寻常商旅 ' + rt.maxDays + ' 日 · 旅费 ' + rt.silver + ' 两）\n') : '')
        + (tCity && tCity.specialty ? ('当地特产与风物: ' + tCity.specialty + '\n') : '')
        + '要求: 请先写整顿车马/登舟启行与沿途水陆风物，严禁一笔瞬移抵达。\n</atlas_travel_inject>';
      dispatchPalaceStoryAction({ title: '启程前往【' + (tCity ? tCity.name : '') + '】', userInput: cmdTxt, storyInject: trInj });
      return;
    }
  });

  simSelect.addEventListener('change', function () {
    state.manualCityPicked = true;
    state.currentCityId = simSelect.value;
    if (state.selectedId === state.currentCityId) state.selectedId = state.currentCityId === 'changan' ? 'abbasid' : 'changan';
    renderAll(false);
  });
  doc.getElementById('btnToggleTone').addEventListener('click', function () {
    doc.body.setAttribute('data-tone', isMountedInDark() ? 'light' : 'dark');
    renderAll(true);
  });



  var atlasBooted = false;
  function applyStatToAtlas(stat) {
    if (!stat || typeof stat !== 'object') return;
    state.currentStat = stat;
    var ck = getAtlasChatKey();
    if (state.loadedChatKey && state.loadedChatKey !== ck) {
      state.loadedChatKey = ck;
      state._lastMvuPalaceSig = '';
      state.palaceData = loadPalaceData();
      state.activePageId = (state.palaceData.pages[0] && state.palaceData.pages[0].id) || 'page-1';
      state.manualCityPicked = false;
    }
    if (!state.loadedChatKey) state.loadedChatKey = ck;
    if (Object.prototype.hasOwnProperty.call(stat, '皇城后宫')) {
      try { mergeMvuPalaceIntoLocal(stat.皇城后宫); } catch (_eMergeP) {}
    }

    var names = [], seenW = Object.create(null);
    function pushPool(pool) {
      if (!pool || typeof pool !== 'object') return;
      Object.keys(pool).forEach(function (nm) {
        var clean = String(nm || '').trim();
        if (clean && !seenW[clean]) { seenW[clean] = 1; names.push(clean); }
      });
    }
    pushPool(stat.当前在场互动女性);
    pushPool(stat.女性角色档案);
    if (Array.isArray(stat.后宫状态)) {
      stat.后宫状态.forEach(function (r) { var nm = r && (r.姓名 || r.名称 || r.name); if (nm && !seenW[nm]) { seenW[nm] = 1; names.push(nm); } });
    } else {
      pushPool(stat.后宫状态);
    }
    state.liveWomen = names;

    try {
      var assetObj = stat.user && stat.user.名下资产;
      var newAssets = {};
      if (assetObj && typeof assetObj === 'object') {
        Object.keys(assetObj).forEach(function (k) {
          var it = assetObj[k] || {};
          var txt = k + ' ' + (it.所在城市 || it.城市 || it.位置 || it.描述 || '');
          NODES.forEach(function (nd) {
            if (nd.kind === 'foreign') return;
            if (txt.indexOf(nd.short) >= 0 || txt.indexOf(nd.modern.split(/[·/]/)[0]) >= 0) {
              newAssets[nd.id] = newAssets[nd.id] || [];
              if (newAssets[nd.id].indexOf(k) < 0) newAssets[nd.id].push(k);
            }
          });
        });
      }
      if (Object.keys(newAssets).length) state.simAssets = newAssets;
    } catch (_eAs) {}

    if (!state.manualCityPicked) {
      var locStr = String((stat.user && (stat.user.位置 || stat.user.location)) || stat.location || '');
      if (locStr) {
        var best = null, bestLen = 0;
        NODES.forEach(function (nd) {
          [nd.name, nd.short, nd.modern].forEach(function (c) {
            if (c && locStr.indexOf(c) >= 0 && c.length > bestLen) { best = nd; bestLen = c.length; }
          });
        });
        if (best && state.currentCityId !== best.id) {
          state.currentCityId = best.id;
          if (state.selectedId === 'changan' || state.selectedId === best.id) state.selectedId = best.id;
        }
        if (typeof simSelect !== 'undefined' && simSelect && simSelect.value !== state.currentCityId) {
          simSelect.value = state.currentCityId;
        }
      }
    }
    try { v3ApplyTerritoryFromStat(stat); } catch (_eV3St) {}
    syncPinnedNotesInject();
    if (atlasBooted) {
      if (isAtlasTabVisible()) {
        renderAll(false);
        state._dirtyRender = false;
      } else {
        state._dirtyRender = true;
      }
    }
  }

  function isAtlasTabVisible() {
    try {
      var tw = doc.getElementById('tab-world');
      if (!tw || !tw.classList || typeof tw.classList.contains !== 'function') return true;
      return tw.classList.contains('active');
    } catch (_eVis) { return true; }
  }

  function ensureMounted(stat, tone) {
    var mRoot = doc.getElementById('shn-ancient-atlas-mount');
    if (mRoot && (tone === 'light' || tone === 'dark')) mRoot.setAttribute('data-tone', tone);
    if (!atlasBooted) {
      atlasBooted = true;
      state.loadedChatKey = getAtlasChatKey();
      state.palaceData = loadPalaceData();
      state.activePageId = (state.palaceData.pages[0] && state.palaceData.pages[0].id) || 'page-1';
      if (stat) applyStatToAtlas(stat);
      if (isAtlasTabVisible()) {
        resetZoom();
        state._hasFirstPaint = true;
        state._dirtyRender = false;
      } else {
        state._hasFirstPaint = false;
        state._dirtyRender = true;
      }
      syncPinnedNotesInject();
    } else if (stat) {
      applyStatToAtlas(stat);
    } else if (isAtlasTabVisible()) {
      renderAll(true);
      state._hasFirstPaint = true;
      state._dirtyRender = false;
    } else {
      state._dirtyRender = true;
    }
  }

  return {
    ensureMounted: ensureMounted,
    syncFromStat: function (stat) { if (atlasBooted) applyStatToAtlas(stat); },
    onToneSync: function (tone) {
      var mRoot = doc.getElementById('shn-ancient-atlas-mount');
      if (mRoot && (tone === 'light' || tone === 'dark')) mRoot.setAttribute('data-tone', tone);
      if (atlasBooted) {
        if (isAtlasTabVisible()) { renderAll(true); state._dirtyRender = false; }
        else state._dirtyRender = true;
      }
    },
    onTabShown: function () {
      invalidateMetrics();
      if (!atlasBooted) return;
      win.requestAnimationFrame(function () {
        if (!state._hasFirstPaint) {
          resetZoom();
          state._hasFirstPaint = true;
          state._dirtyRender = false;
        } else if (state._dirtyRender) {
          renderAll(true);
          state._dirtyRender = false;
        }
      });
    },
    onTabHidden: function () {
      if (cameraRafId) { win.cancelAnimationFrame(cameraRafId); cameraRafId = 0; }
      if (crispTimer) { clearTimeout(crispTimer); crispTimer = null; }
      if (stageEl) stageEl.classList.remove('is-interacting');
    },
    onLeaveAncient: function () {
      var br = findAncientPalaceBridge();
      if (br) br.clearAll();
      else { pushDirectPromptInject('shn_ancient_palace_action', ''); pushDirectPromptInject('shn_ancient_palace_pinned', ''); }
    },
    getRosterRankMap: function () {
      var map = Object.create(null);
      if (!state.palaceData || !state.palaceData.emperorUnlocked) return map;
      getPalaceRoster().forEach(function (r) {
        if (!r || !r.name) return;
        var rm = getRankMeta(r.rank);
        map[r.name] = { rank: r.rank, tier: rm.tier || '未册封', rankCode: rm.rankCode || '未入品', palaceName: r.palaceName || '', role: r.role || '' };
      });
      return map;
    },
    isMounted: function () { return atlasBooted; }
  };

  }

  var bundle = {
    version: 'v1.8.8',
    css: ATLAS_CSS,
    html: ATLAS_HTML,
    mountInto: mountInto
  };
  try { hostWindow.__shnAncientAtlasBundle = bundle; } catch (e) {}
  try { window.__shnAncientAtlasBundle = bundle; } catch (e) {}
  try {
    if (hostWindow && typeof hostWindow.CustomEvent === 'function' && typeof hostWindow.dispatchEvent === 'function') {
      hostWindow.dispatchEvent(new hostWindow.CustomEvent('shn-ancient-atlas-ready'));
    }
  } catch (e) {}
})();
