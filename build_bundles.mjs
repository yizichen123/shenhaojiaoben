#!/usr/bin/env node
// shenhaojiaoben/build_bundles.mjs
// 确定性构建脚本：保持本地 scripts/sc*.js、phone/index.js、scout-jailbreak/index.js 分模块源码不变，
// 自动打包生成 3 个零冲突、按固定顺序初始化的云端合包（供 万界神豪 v2.1.0+ 方案 A 七脚本架构使用）：
//   1. dist/core-runtime.js  (10合1：sc01/sc03/sc04/sc05/sc06/sc07/sc11/sc12/sc13/sc14)
//   2. dist/phone-suite.js   (3合1：scout-jailbreak + 统一媒体桥[kaidan-note-bridge] + phone/index.js)
//   3. dist/chat-ui.js       (2合1：sc10_dialog_bubbles + sc15_card_widgets)
// 零外部依赖；每次运行输出确定性产物并执行 node --check 语法核验。

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.join(__dirname, 'dist');
const BUNDLE_VERSION = 'v2.1.0';

function readLf(relPath) {
  const full = path.join(__dirname, relPath);
  if (!fs.existsSync(full)) throw new Error('Missing source file: ' + full);
  return fs.readFileSync(full, 'utf8').replace(/\r\n/g, '\n');
}

function sha256Hex(str) {
  return createHash('sha256').update(str, 'utf8').digest('hex');
}

function makeSubRunnerSnippet(bundleId) {
  return `const __SHN_HOST__ = (() => {
  let w = typeof window !== 'undefined' ? window : globalThis;
  try { for (let i = 0; i < 8 && w.parent && w.parent !== w && w.parent.document; i++) w = w.parent; } catch (_) {}
  return w;
})();
const __SHN_ERR_BUCKET__ = (() => {
  const all = (__SHN_HOST__.__SHN_BUNDLE_ERRORS__ = __SHN_HOST__.__SHN_BUNDLE_ERRORS__ || {});
  const cur = Object.create(null);
  all[${JSON.stringify(bundleId)}] = cur;
  return cur;
})();
function __shnRunModule(subId, fn) {
  try {
    return fn();
  } catch (err) {
    const msg = String((err && err.stack) || (err && err.message) || err);
    __SHN_ERR_BUCKET__[subId] = msg;
    console.error('[万界神豪合包:' + ${JSON.stringify(bundleId)} + '] 子模块异常 [' + subId + ']:', err);
    return undefined;
  }
}`;
}

function wrapIsolatedModule(relPath, subId, src) {
  return [
    `// ===== [MODULE: ${subId} <- ${relPath}] =====`,
    `__shnRunModule(${JSON.stringify(subId)}, function () {`,
    src.trimEnd(),
    `});`,
    ''
  ].join('\n');
}

// ---------------------------------------------------------------------------
// 1. dist/core-runtime.js (10 合 1 纯后台规则引擎)
// ---------------------------------------------------------------------------
function buildCoreRuntime() {
  const sc01Raw = readLf('scripts/sc01_schema.js');
  const importRe = /^\s*import\s+\{\s*registerMvuSchema\s*\}\s+from\s+['"][^'"]+['"]\s*;?\s*$/m;
  const importMatch = sc01Raw.match(importRe);
  if (!importMatch) {
    throw new Error('scripts/sc01_schema.js 顶部未找到 registerMvuSchema import 语句');
  }
  const importLine = importMatch[0].trim();
  const exportRe = /^export\s+const\s+Schema\s*=/m;
  if (!exportRe.test(sc01Raw)) {
    throw new Error('scripts/sc01_schema.js 未找到 export const Schema =');
  }
  const sc01Body = sc01Raw
    .replace(importRe, '// [hoisted registerMvuSchema import to bundle top]')
    .replace(exportRe, 'const Schema =');

  const orderedSubModules = [
    ['sc03_migration', 'scripts/sc03_migration.js'],
    ['sc04_narrative', 'scripts/sc04_narrative.js'],
    ['sc05_cycle', 'scripts/sc05_cycle.js'],
    ['sc06_affinity_clamp', 'scripts/sc06_affinity_clamp.js'],
    ['sc07_reputation', 'scripts/sc07_reputation.js'],
    ['sc11_world_runtime', 'scripts/sc11_world_runtime.js'],
    ['sc12_business', 'scripts/sc12_business.js'],
    ['sc13_delegation', 'scripts/sc13_delegation.js'],
    ['sc14_economy', 'scripts/sc14_economy.js'],
  ];

  const parts = [
    `// shenhaojiaoben/dist/core-runtime.js | ${BUNDLE_VERSION} | 万界神豪 · 核心引擎 10合1`,
    `// 由 build_bundles.mjs 自动生成（源码位于 scripts/sc01~sc14），请勿手工编辑本文件`,
    importLine,
    '',
    makeSubRunnerSnippet('shn_core_runtime'),
    '',
    `// ===== [MODULE: sc01_schema <- scripts/sc01_schema.js] =====`,
    `export const Schema = __shnRunModule('sc01_schema', function () {`,
    sc01Body.trimEnd(),
    `return Schema;`,
    `});`,
    ''
  ];

  for (const [subId, relPath] of orderedSubModules) {
    parts.push(wrapIsolatedModule(relPath, subId, readLf(relPath)));
  }

  parts.push(
    `__SHN_HOST__.__SHN_CORE_RUNTIME_INFO__ = {`,
    `  version: ${JSON.stringify(BUNDLE_VERSION)},`,
    `  modules: ['sc01_schema','sc03_migration','sc04_narrative','sc05_cycle','sc06_affinity_clamp','sc07_reputation','sc11_world_runtime','sc12_business','sc13_delegation','sc14_economy'],`,
    `  errors: Object.assign({}, __SHN_ERR_BUCKET__)`,
    `};`,
    ''
  );

  return parts.join('\n');
}

// ---------------------------------------------------------------------------
// 2. dist/phone-suite.js (3 合 1：星探破限 + 统一媒体桥 + 小手机/平板)
// ---------------------------------------------------------------------------
const UNIFIED_MEDIA_BRIDGE_SRC = `// 统一媒体桥（合并自 sc09_media_library.js，读写统一归口至 kaidan-note-bridge）
// 兼容：1) 对外保持 window.__phMedia = { version, scriptId, read, write } 原接口；
//       2) read() 实时直读酒馆助手内存变量，避免与小手机内部写操作产生缓存漂移；
//       3) 若存在旧独立 ph-media-library 残留且新库为空，自动兜底读取。
(function () {
  'use strict';

  var helperWindow = window;
  var hostWindow = resolveHostWindow();
  var RUNTIME_KEY = '__phMediaLibraryRuntime';
  var previous = helperWindow[RUNTIME_KEY] || hostWindow[RUNTIME_KEY];
  if (previous && typeof previous.destroy === 'function') {
    try { previous.destroy('replace'); } catch (e) {}
  }

  var runtime = { build: '2.1.0-unified', destroyed: false, destroy: destroy };
  helperWindow[RUNTIME_KEY] = runtime;
  try { hostWindow[RUNTIME_KEY] = runtime; } catch (e) {}

  function resolveHostWindow() {
    var current = window;
    try {
      for (var i = 0; i < 4; i++) {
        if (!current.parent || current.parent === current) break;
        void current.parent.document.body;
        current = current.parent;
      }
    } catch (e) {}
    return current;
  }

  function getTavernHelper() {
    try { if (typeof TavernHelper !== 'undefined' && TavernHelper) return TavernHelper; } catch (e) {}
    try { return hostWindow.TavernHelper || null; } catch (e) { return null; }
  }

  function getVariablesReader() {
    try { if (typeof getVariables === 'function') return getVariables; } catch (e) {}
    try {
      var helper = getTavernHelper();
      if (helper && typeof helper.getVariables === 'function') return helper.getVariables.bind(helper);
    } catch (e) {}
    try { if (typeof hostWindow.getVariables === 'function') return hostWindow.getVariables.bind(hostWindow); } catch (e) {}
    return null;
  }

  function getVariablesReplacer() {
    try { if (typeof replaceVariables === 'function') return replaceVariables; } catch (e) {}
    try {
      var helper = getTavernHelper();
      if (helper && typeof helper.replaceVariables === 'function') return helper.replaceVariables.bind(helper);
    } catch (e) {}
    try { if (typeof hostWindow.replaceVariables === 'function') return hostWindow.replaceVariables.bind(hostWindow); } catch (e) {}
    return null;
  }

  var PRIMARY_SCRIPT_ID = 'kaidan-note-bridge';
  var LEGACY_SCRIPT_ID = 'ph-media-library';
  function primaryOpt() { return { type: 'script', script_id: PRIMARY_SCRIPT_ID }; }
  function legacyOpt() { return { type: 'script', script_id: LEGACY_SCRIPT_ID }; }

  function safeObj(v) {
    return (v && typeof v === 'object' && !Array.isArray(v)) ? v : {};
  }

  function readBridgeMediaVariables() {
    var reader = getVariablesReader();
    if (!reader) throw new Error('酒馆助手脚本变量读取接口尚未就绪');
    var primary = safeObj(reader(primaryOpt()));
    var hasPrimaryAssets = primary.assets && typeof primary.assets === 'object' && Object.keys(primary.assets).length > 0;
    if (hasPrimaryAssets) return primary;
    try {
      var legacy = safeObj(reader(legacyOpt()));
      var hasLegacyAssets = legacy.assets && typeof legacy.assets === 'object' && Object.keys(legacy.assets).length > 0;
      if (hasLegacyAssets) {
        var merged = Object.assign({}, legacy, primary);
        merged.assets = Object.assign({}, legacy.assets, safeObj(primary.assets));
        return merged;
      }
    } catch (_) {}
    return primary;
  }

  function writeBridgeMediaVariables(value) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('媒体库数据无效');
    var replace = getVariablesReplacer(), reader = getVariablesReader();
    if (!replace || !reader) throw new Error('酒馆助手脚本变量写入接口尚未就绪');
    var expected = JSON.stringify(value);
    replace(value, primaryOpt());
    var verified = reader(primaryOpt());
    if (!verified || typeof verified !== 'object' || Array.isArray(verified) || JSON.stringify(verified) !== expected) {
      throw new Error('媒体库写入后校验失败');
    }
    return verified;
  }

  var MEDIA_BRIDGE_VALUE = {
    version: '1.1.0',
    scriptId: PRIMARY_SCRIPT_ID,
    read: function () { return readBridgeMediaVariables(); },
    write: writeBridgeMediaVariables
  };
  var MEDIA_BRIDGE = typeof Object.freeze === 'function' ? Object.freeze(MEDIA_BRIDGE_VALUE) : MEDIA_BRIDGE_VALUE;

  function exposeMediaBridge(target) {
    if (!target) return;
    try { target.__phMedia = MEDIA_BRIDGE; } catch (e) {}
  }

  function clearMediaBridge(target) {
    if (!target) return;
    try { if (target.__phMedia === MEDIA_BRIDGE) delete target.__phMedia; } catch (e) {}
  }

  function destroy() {
    if (runtime.destroyed) return;
    runtime.destroyed = true;
    clearMediaBridge(helperWindow);
    if (hostWindow !== helperWindow) clearMediaBridge(hostWindow);
    try { if (helperWindow[RUNTIME_KEY] === runtime) delete helperWindow[RUNTIME_KEY]; } catch (e) {}
    try { if (hostWindow[RUNTIME_KEY] === runtime) delete hostWindow[RUNTIME_KEY]; } catch (e) {}
  }

  exposeMediaBridge(helperWindow);
  if (hostWindow !== helperWindow) exposeMediaBridge(hostWindow);
})();`;

function buildPhoneSuite() {
  const scoutSrc = readLf('scout-jailbreak/index.js');
  const phoneSrc = readLf('phone/index.js');
  const parts = [
    `// shenhaojiaoben/dist/phone-suite.js | ${BUNDLE_VERSION} | 万界神豪 · 小手机与媒体 3合1`,
    `// 由 build_bundles.mjs 自动生成（scout-jailbreak + 统一媒体桥 + phone/index.js），请勿手工编辑本文件`,
    '',
    makeSubRunnerSnippet('shn_phone_suite'),
    '',
    wrapIsolatedModule('scout-jailbreak/index.js', 'sc16_scout_jailbreak', scoutSrc),
    wrapIsolatedModule('scripts/sc09_media_library.js (unified)', 'sc09_media_library', UNIFIED_MEDIA_BRIDGE_SRC),
    wrapIsolatedModule('phone/index.js', 'sc08_phone', phoneSrc),
    `__SHN_HOST__.__SHN_PHONE_SUITE_INFO__ = {`,
    `  version: ${JSON.stringify(BUNDLE_VERSION)},`,
    `  modules: ['sc16_scout_jailbreak','sc09_media_library','sc08_phone'],`,
    `  errors: Object.assign({}, __SHN_ERR_BUCKET__)`,
    `};`,
    ''
  ];
  const out = parts.join('\n');
  if (/<\/script>/i.test(out)) {
    throw new Error('dist/phone-suite.js 检测到裸 </script> 标签，已中止构建');
  }
  return out;
}

// ---------------------------------------------------------------------------
// 3. dist/chat-ui.js (2 合 1：正文对话气泡 + 正文卡片美化)
// ---------------------------------------------------------------------------
function buildChatUi() {
  const parts = [
    `// shenhaojiaoben/dist/chat-ui.js | ${BUNDLE_VERSION} | 万界神豪 · 正文美化 2合1`,
    `// 由 build_bundles.mjs 自动生成（scripts/sc10_dialog_bubbles.js + scripts/sc15_card_widgets.js），请勿手工编辑本文件`,
    '',
    makeSubRunnerSnippet('shn_chat_ui'),
    '',
    wrapIsolatedModule('scripts/sc10_dialog_bubbles.js', 'sc10_dialog_bubbles', readLf('scripts/sc10_dialog_bubbles.js')),
    wrapIsolatedModule('scripts/sc15_card_widgets.js', 'sc15_card_widgets', readLf('scripts/sc15_card_widgets.js')),
    `__SHN_HOST__.__SHN_CHAT_UI_INFO__ = {`,
    `  version: ${JSON.stringify(BUNDLE_VERSION)},`,
    `  modules: ['sc10_dialog_bubbles','sc15_card_widgets'],`,
    `  errors: Object.assign({}, __SHN_ERR_BUCKET__)`,
    `};`,
    ''
  ];
  return parts.join('\n');
}

function main() {
  fs.mkdirSync(DIST_DIR, { recursive: true });
  const outputs = [
    ['core-runtime.js', buildCoreRuntime()],
    ['phone-suite.js', buildPhoneSuite()],
    ['chat-ui.js', buildChatUi()],
  ];

  const manifest = { version: BUNDLE_VERSION, files: {} };
  for (const [name, content] of outputs) {
    const outPath = path.join(DIST_DIR, name);
    fs.writeFileSync(outPath, content, 'utf8');
    const chk = spawnSync(process.execPath, ['--check', outPath], { encoding: 'utf8' });
    if (chk.status !== 0) {
      throw new Error(`node --check 失败 (${name}): ${chk.stderr || chk.stdout}`);
    }
    const bytes = Buffer.byteLength(content, 'utf8');
    const hash = sha256Hex(content);
    manifest.files[name] = { bytes, sha256: hash };
    console.log(`✔ dist/${name} (${(bytes / 1024).toFixed(1)} KB, ${bytes.toLocaleString()} B) sha256=${hash.slice(0, 12)}`);
  }
  console.log('ALL 3 BUNDLES BUILT & SYNTAX-CHECKED OK');
}

main();
