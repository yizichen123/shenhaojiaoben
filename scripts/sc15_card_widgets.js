(() => {
  'use strict';

  const host = window.parent || window;
  const doc = host.document;
  const STYLE_ID = 'shenhao-widgets-light-style';
  const ATTR_KEY = 'data-shenhao-widgets';
  const THEME_KEY = 'shenhao-hud-theme';
  const SCRIPT_ID = 'shenhao-card-widgets-light-v1';

  const previous = host.__shenhaoWidgetsLight;
  previous?.dispose();

  const style = doc.createElement('style');
  style.id = STYLE_ID;
  const widgetCss = `
#chat[data-shenhao-widgets="light40"] {
  --shw-ink: #332d34;
  --shw-sans: "Inter", "Microsoft YaHei", system-ui, -apple-system, sans-serif;
  --shw-serif: "Noto Serif SC", "Songti SC", SimSun, serif;
}

/* ② 正文对话气泡浅色改色（完整保留原有头像、左右对齐、性别徽标与外语双语字幕） */
#chat[data-shenhao-widgets="light40"] .shdlg-row {
  --ink: #65405f;
  --wash: #f3eaf0;
  --rule: #c9a9bd;
  --ring-a: #dbc0d2;
  --ring-b: #9b6f91;
}
#chat[data-shenhao-widgets="light40"] .shdlg-row[data-voice-tone="1"] {
  --ink: #4e5f82;
  --wash: #edf0f8;
  --rule: #b8c4da;
  --ring-a: #c3d1e8;
  --ring-b: #7187b0;
}
#chat[data-shenhao-widgets="light40"] .shdlg-row[data-voice-tone="2"] {
  --ink: #725133;
  --wash: #f4ecdf;
  --rule: #d1b696;
  --ring-a: #e0c9ab;
  --ring-b: #9e774d;
}
#chat[data-shenhao-widgets="light40"] .shdlg-row[data-voice-tone="3"] {
  --ink: #794b59;
  --wash: #f8ebed;
  --rule: #d8b8c2;
  --ring-a: #e6c6d0;
  --ring-b: #ac7284;
}
#chat[data-shenhao-widgets="light40"] .shdlg-row.shdlg-user {
  --ink: #734d1a;
  --wash: #f6e7cc;
  --rule: #cfa970;
  --ring-a: #ebd09b;
  --ring-b: #b38136;
}
#chat[data-shenhao-widgets="light40"] .shdlg-row .shdlg-avatar {
  background: linear-gradient(145deg, var(--ring-a), var(--ring-b));
  box-shadow: 0 4px 12px rgba(74, 61, 56, 0.16), 0 0 0 1px rgba(255, 255, 255, 0.72);
}
#chat[data-shenhao-widgets="light40"] .shdlg-row .shdlg-avatar::after {
  border-color: var(--rule);
  opacity: 0.72;
}
#chat[data-shenhao-widgets="light40"] .shdlg-row .shdlg-avatar img {
  background: #f5eff6;
}
#chat[data-shenhao-widgets="light40"] .shdlg-row .shdlg-speaker {
  width: fit-content;
  padding: 2px 9px;
  margin-bottom: 6px;
  border-radius: 999px;
  border: 1px solid color-mix(in srgb, var(--rule) 72%, #fff);
  background: color-mix(in srgb, var(--wash) 82%, #fff);
  box-shadow: 0 1px 4px rgba(52, 42, 56, 0.10);
  color: var(--ink);
  font-weight: 650;
}
#chat[data-shenhao-widgets="light40"] .shdlg-row.shdlg-user .shdlg-speaker {
  margin-left: auto;
  border-color: #d6b685;
  background: #fbf1df;
  color: #6b4514;
}
#chat[data-shenhao-widgets="light40"] .shdlg-row .shdlg-speaker::before {
  display: none;
}
#chat[data-shenhao-widgets="light40"] .shdlg-row .shdlg-gender-badge {
  color: var(--ink);
  border-color: var(--rule);
  background: color-mix(in srgb, var(--wash) 75%, #fff);
  opacity: 1;
}
#chat[data-shenhao-widgets="light40"] .shdlg-row .shdlg-text {
  border-color: color-mix(in srgb, var(--rule) 67%, #fff);
  background: linear-gradient(140deg, color-mix(in srgb, var(--wash) 46%, #fff) 0%, var(--wash) 100%);
  box-shadow: 0 3px 10px rgba(74, 61, 56, 0.09), inset 0 1px 0 rgba(255, 255, 255, 0.78);
  color: #322e33;
  text-shadow: none;
}
#chat[data-shenhao-widgets="light40"] .shdlg-row .shdlg-text::before {
  background: linear-gradient(90deg, color-mix(in srgb, var(--rule) 72%, transparent), transparent 72%);
}
#chat[data-shenhao-widgets="light40"] .shdlg-row.shdlg-user .shdlg-text {
  border-color: #d6b685;
  background: linear-gradient(135deg, #fcf4e4 0%, #f4e2c2 100%);
  box-shadow: 0 3px 10px rgba(130, 88, 30, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.82);
  color: #453015;
  text-shadow: none;
}
#chat[data-shenhao-widgets="light40"] .shdlg-row.shdlg-user .shdlg-text::before {
  background: linear-gradient(270deg, rgba(199, 154, 78, 0.72), transparent 72%);
}
/* V6.24 外语双语字幕行浅色高对比适配 */
#chat[data-shenhao-widgets="light40"] .shdlg-row .shdlg-tr {
  border-top-color: rgba(116, 78, 100, 0.28);
  color: #625366;
}
#chat[data-shenhao-widgets="light40"] .shdlg-row.shdlg-user .shdlg-tr {
  border-top-color: rgba(148, 102, 38, 0.32);
  color: #6c4e24;
}
#chat[data-shenhao-widgets="light40"] .shdlg-fallback {
  color: #332d34;
  background: #f3eee7;
  border-left: 2px solid #bbaaa2;
}

/* ③ 【消费监测】收据小票卡片 */
#chat[data-shenhao-widgets="light40"] blockquote:has(.sh-receipt),
#chat[data-shenhao-widgets="light40"] p:has(.sh-receipt) {
  background: none !important;
  border: 0 !important;
  box-shadow: none !important;
  padding-inline: 0 !important;
  padding-block: .65em;
}
#chat[data-shenhao-widgets="light40"] blockquote:has(.sh-receipt) > p {
  margin: 0;
  padding: 0;
}
#chat[data-shenhao-widgets="light40"] .sh-source[hidden] { display: none !important; }
#chat[data-shenhao-widgets="light40"] .sh-receipt {
  display: block;
  max-width: 32em;
  margin: .35em auto;
  background: #fffaf5;
  border: 1px solid #cfbac8;
  border-radius: 10px;
  overflow: hidden;
  color: #473847;
  text-align: start;
  text-indent: 0;
  font: 400 1em/1.45 var(--shw-sans);
  font-variant-numeric: tabular-nums;
  letter-spacing: 0;
  box-shadow: 0 3px 12px rgba(91, 53, 79, 0.08);
}
#chat[data-shenhao-widgets="light40"] .sh-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: .8em;
  padding: .62em 1.05em;
  background: #5b354f;
  color: #fff6ef;
  font-size: .86em;
}
#chat[data-shenhao-widgets="light40"] .sh-title {
  display: inline-flex;
  gap: .52em;
  align-items: center;
  font-weight: 700;
  white-space: nowrap;
}
#chat[data-shenhao-widgets="light40"] .sh-title::before {
  content: "";
  width: .72em;
  height: .94em;
  border: 1px solid #e3d7b3;
  border-radius: 1px;
  background: repeating-linear-gradient(to bottom, transparent 0 2px, #e3d7b3 2px 3px) center / 54% 55% no-repeat;
}
#chat[data-shenhao-widgets="light40"] .sh-who { text-align: end; color: #f4e3ea; }
#chat[data-shenhao-widgets="light40"] .sh-values {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: .8em;
  padding: .82em 1em;
}
#chat[data-shenhao-widgets="light40"] .sh-col { display: grid; align-content: start; gap: .15em; min-width: 0; }
#chat[data-shenhao-widgets="light40"] .sh-col + .sh-col { padding-left: .9em; border-left: 1px solid #e6d7d8; }
#chat[data-shenhao-widgets="light40"] .sh-key { font-size: .78em; color: #685867; }
#chat[data-shenhao-widgets="light40"] :is(.sh-num, .sh-balance) {
  font-family: var(--shw-sans);
  font-weight: 650;
  font-variant-numeric: lining-nums tabular-nums;
  overflow-wrap: anywhere;
}
#chat[data-shenhao-widgets="light40"] .sh-num { font-size: 1.24em; line-height: 1.22; color: #4d4339; }
#chat[data-shenhao-widgets="light40"] .sh-col + .sh-col .sh-num { color: #885219; }
#chat[data-shenhao-widgets="light40"] .sh-foot {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: .3em .8em;
  margin: 0 1em;
  padding: .6em 0;
  border-top: 1px dashed #cab5bf;
  font-size: .86em;
}
#chat[data-shenhao-widgets="light40"] .sh-balance { color: #603c56; }
#chat[data-shenhao-widgets="light40"] .sh-detail { display: block; padding: .75em 1em; white-space: pre-wrap; color: #3d313d; }

/* ④ 微信聊天框重绘（兼容 .ubp-sl-thread 与历史 <微信> 抢救） */
#chat[data-shenhao-widgets="light40"] .mes_text :is(.ubp-sl-thread, .custom-ubp-sl-thread) {
  box-sizing: border-box;
  width: auto;
  max-width: 42em;
  margin: .85em auto;
  padding: 0;
  clear: both;
  color: #262b26;
  background: #f8f8f5;
  border: 1px solid #e4e4dc;
  border-radius: 14px;
  box-shadow: 0 2px 8px rgba(52, 59, 44, 0.08);
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
  font: 400 .95em/1.55 var(--shw-sans);
  text-shadow: none;
  text-indent: 0;
}
#chat[data-shenhao-widgets="light40"] .mes_text :is(.ubp-sl-thread, .custom-ubp-sl-thread) :is(.ubp-sl-thread-head, .custom-ubp-sl-thread-head) {
  display: flex;
  align-items: center;
  gap: .67em;
  margin: 0;
  padding: .58em 1em;
  border: 0;
  border-bottom: 1px solid #e4e4dc;
  border-radius: 13px 13px 0 0;
  background: #fffefa;
  color: #262b26;
}
#chat[data-shenhao-widgets="light40"] .mes_text :is(.ubp-sl-thread, .custom-ubp-sl-thread) :is(.ubp-sl-head-name, .custom-ubp-sl-head-name) {
  min-width: 0;
  color: #2e3530;
  font-family: inherit;
  font-size: .96em;
  font-weight: 600;
  line-height: 1.4;
  text-align: start;
  text-indent: 0;
  white-space: normal;
  overflow-wrap: anywhere;
}
#chat[data-shenhao-widgets="light40"] .mes_text :is(.ubp-sl-thread, .custom-ubp-sl-thread) :is(.ubp-sl-head-meta, .custom-ubp-sl-head-meta) {
  flex: none;
  margin-inline-start: auto;
  padding: 0;
  border: 0;
  color: #555f56;
  font-size: .76em;
  line-height: 1.4;
  opacity: 1;
}
#chat[data-shenhao-widgets="light40"] .mes_text :is(.ubp-sl-thread, .custom-ubp-sl-thread) :is(.ubp-sl-head-av, .custom-ubp-sl-head-av, .ubp-sl-head-glyph, .custom-ubp-sl-head-glyph) {
  display: none !important;
}
#chat[data-shenhao-widgets="light40"] .mes_text :is(.ubp-sl-thread, .custom-ubp-sl-thread) :is(.ubp-sl-av, .custom-ubp-sl-av) {
  display: grid;
  place-items: center;
  box-sizing: border-box;
  flex: 0 0 auto;
  width: 30px;
  height: 30px;
  margin: 0;
  border: 0;
  border-radius: 7px;
  background: #ead8cd !important;
  color: #724c3d;
  box-shadow: none;
  font-size: 0;
}
#chat[data-shenhao-widgets="light40"] .mes_text :is(.ubp-sl-thread, .custom-ubp-sl-thread) :is(.ubp-sl-av, .custom-ubp-sl-av) > * { display: none; }
#chat[data-shenhao-widgets="light40"] .mes_text :is(.ubp-sl-thread, .custom-ubp-sl-thread) [data-sh-wx-initial]::before {
  content: attr(data-sh-wx-initial);
  font-size: 13px;
  line-height: 1;
  font-weight: 500;
}
#chat[data-shenhao-widgets="light40"] .mes_text :is(.ubp-sl-thread, .custom-ubp-sl-thread) :is(.ubp-sl-thread-body, .custom-ubp-sl-thread-body) {
  display: flex;
  flex-direction: column;
  gap: .65em;
  padding: .82em 1em .95em;
  background: none;
}
#chat[data-shenhao-widgets="light40"] .mes_text :is(.ubp-sl-thread, .custom-ubp-sl-thread) :is(.ubp-sl-wx, .custom-ubp-sl-wx) {
  --chat-fill: #ebeee9;
  --chat-ink: #293129;
  display: flex;
  justify-content: flex-start;
  align-items: flex-start;
  flex-direction: row;
  gap: var(--wx-gap, 10px);
  margin: 0;
  padding: 0;
  min-width: 0;
  width: 100%;
  max-width: none;
  align-self: stretch;
  background: none;
  box-shadow: none;
}
#chat[data-shenhao-widgets="light40"] .mes_text :is(.ubp-sl-thread, .custom-ubp-sl-thread) :is(.ubp-sl-wx, .custom-ubp-sl-wx):is(.ubp-sl-me, .custom-ubp-sl-me, [data-ubp-sl-side="right"]) {
  --chat-fill: #b8e9a8;
  --chat-ink: #1c361d;
  justify-content: flex-start;
  flex-direction: row-reverse;
}
#chat[data-shenhao-widgets="light40"] .mes_text :is(.ubp-sl-thread, .custom-ubp-sl-thread) :is(.ubp-sl-me, .custom-ubp-sl-me, [data-ubp-sl-side="right"]) :is(.ubp-sl-av, .custom-ubp-sl-av) {
  background: #dce8d8 !important;
  color: #37523a;
}
#chat[data-shenhao-widgets="light40"] .mes_text :is(.ubp-sl-thread, .custom-ubp-sl-thread) :is(.ubp-sl-col, .custom-ubp-sl-col) {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  max-width: min(calc(100% - 30px - var(--wx-gap, 10px)), 36em);
  min-width: 0;
}
#chat[data-shenhao-widgets="light40"] .mes_text :is(.ubp-sl-thread, .custom-ubp-sl-thread) :is(.ubp-sl-me, .custom-ubp-sl-me, [data-ubp-sl-side="right"]) :is(.ubp-sl-col, .custom-ubp-sl-col) {
  align-items: flex-end;
}
#chat[data-shenhao-widgets="light40"] .mes_text :is(.ubp-sl-thread, .custom-ubp-sl-thread) :is(.ubp-sl-wx-name, .custom-ubp-sl-wx-name) {
  color: #4e594d;
  opacity: 1;
  font-size: .78em;
  font-weight: 500;
}
#chat[data-shenhao-widgets="light40"] .mes_text :is(.ubp-sl-thread, .custom-ubp-sl-thread) :is(.ubp-sl-wx-bubble, .custom-ubp-sl-wx-bubble) {
  position: relative;
  box-sizing: border-box;
  max-width: 100%;
  width: fit-content;
  margin: 0;
  padding: .46em .73em;
  border: 0;
  border-radius: 7px 12px 12px;
  background: var(--chat-fill);
  color: var(--chat-ink);
  overflow: visible;
  box-shadow: none;
  font-size: .96em;
  font-style: normal;
  font-weight: 400;
  line-height: 1.55;
  text-align: start;
  text-indent: 0;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
#chat[data-shenhao-widgets="light40"] .mes_text :is(.ubp-sl-thread, .custom-ubp-sl-thread) :is(.ubp-sl-me, .custom-ubp-sl-me, [data-ubp-sl-side="right"]) :is(.ubp-sl-wx-bubble, .custom-ubp-sl-wx-bubble) {
  border-radius: 12px 7px 12px 12px;
}
#chat[data-shenhao-widgets="light40"] .mes_text :is(.ubp-sl-thread, .custom-ubp-sl-thread) :is(.ubp-sl-wx, .custom-ubp-sl-wx) :is(.ubp-sl-wx-bubble, .custom-ubp-sl-wx-bubble)::before {
  content: "";
  position: absolute;
  inset: auto;
  inset-block-start: 11px;
  inset-inline-start: -4px;
  width: 8px;
  height: 8px;
  border: 0;
  border-radius: 1px;
  background: var(--chat-fill);
  transform: rotate(45deg);
  opacity: 1;
  box-shadow: none;
  pointer-events: none;
}
#chat[data-shenhao-widgets="light40"] .mes_text :is(.ubp-sl-thread, .custom-ubp-sl-thread) :is(.ubp-sl-wx, .custom-ubp-sl-wx):is(.ubp-sl-me, .custom-ubp-sl-me, [data-ubp-sl-side="right"]) :is(.ubp-sl-wx-bubble, .custom-ubp-sl-wx-bubble)::before {
  inset-inline: auto -4px;
}
#chat[data-shenhao-widgets="light40"] .mes_text :is(.ubp-sl-thread, .custom-ubp-sl-thread) :is(.ubp-sl-wx, .custom-ubp-sl-wx) :is(.ubp-sl-wx-bubble, .custom-ubp-sl-wx-bubble)::after { content: none; }
#chat[data-shenhao-widgets="light40"] .mes_text :is(.ubp-sl-thread, .custom-ubp-sl-thread) .sh-wx-pay {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: .18em .52em;
}
#chat[data-shenhao-widgets="light40"] .mes_text :is(.ubp-sl-thread, .custom-ubp-sl-thread) .sh-wx-pay-amount {
  font-weight: 750;
  font-variant-numeric: lining-nums tabular-nums;
  white-space: nowrap;
}
#chat[data-shenhao-widgets="light40"] .mes_text :is(.ubp-sl-thread, .custom-ubp-sl-thread) .sh-wx-pay-note { font-size: .86em; }
#chat[data-shenhao-widgets="light40"] .mes_text :is(.ubp-sl-thread, .custom-ubp-sl-thread) [data-sh-wx-redundant] { display: none; }
#chat[data-shenhao-widgets="light40"] .sh-wx-sticker {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: .4em;
}
#chat[data-shenhao-widgets="light40"] .sh-wx-sticker-kind {
  padding-inline: .34em;
  border: 1px solid color-mix(in srgb, currentColor 28%, transparent);
  border-radius: 4px;
  font-size: .76em;
  white-space: nowrap;
}
#chat[data-shenhao-widgets="light40"] .sh-wx-sticker-name { min-width: 0; overflow-wrap: anywhere; }

/* ④ 同步适配本卡真实楼层私信（.kdn-fc-root）与楼层消费订单（.kdn-order-root）浅色模式 */
#chat[data-shenhao-widgets="light40"] .kdn-fc-root {
  background: #f8f8f5 !important;
  border: 1px solid #e4e4dc !important;
  box-shadow: 0 3px 12px rgba(52, 59, 44, 0.08) !important;
  color: #262b26;
}
#chat[data-shenhao-widgets="light40"] .kdn-fc-time-line { color: #6b5b6e; }
#chat[data-shenhao-widgets="light40"] .kdn-fc-time-line span {
  background: linear-gradient(90deg, transparent, #d5c5d8, transparent);
}
#chat[data-shenhao-widgets="light40"] .kdn-fc-name-row { color: #566156; }
#chat[data-shenhao-widgets="light40"] .kdn-fc-avatar-them {
  background: #ead8cd;
  border-color: #d6beaf;
  color: #724c3d;
  box-shadow: none;
}
#chat[data-shenhao-widgets="light40"] .kdn-fc-avatar-user {
  background: #dce8d8;
  border-color: #bed3b8;
  color: #37523a;
  box-shadow: none;
}
#chat[data-shenhao-widgets="light40"] .kdn-fc-bubble-them {
  background: #ebeee9;
  border-color: #dce1d9;
  color: #293129;
  box-shadow: none;
}
#chat[data-shenhao-widgets="light40"] .kdn-fc-bubble-user {
  background: #b8e9a8;
  border: 1px solid #a2d990;
  color: #1c361d;
  text-shadow: none;
  box-shadow: none;
}
#chat[data-shenhao-widgets="light40"] .kdn-order-root {
  background: #fffaf5 !important;
  border: 1px solid #cfbac8 !important;
  box-shadow: 0 3px 12px rgba(91, 53, 79, 0.08) !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
}
#chat[data-shenhao-widgets="light40"] .kdn-order-header { border-bottom-color: #e6d7df; }
#chat[data-shenhao-widgets="light40"] .kdn-order-tag { color: #5b354f; }
#chat[data-shenhao-widgets="light40"] .kdn-order-time { color: #7b697c; }
#chat[data-shenhao-widgets="light40"] .kdn-order-name { color: #332d34; }
#chat[data-shenhao-widgets="light40"] .kdn-order-quality {
  color: #6b4520;
  background: #fbf0e0;
  border-color: #dfc198;
}
#chat[data-shenhao-widgets="light40"] .kdn-order-price { color: #885219; text-shadow: none; }
#chat[data-shenhao-widgets="light40"] .kdn-order-grid {
  background: #f9f3f8;
  border-color: #e5d8e4;
}
#chat[data-shenhao-widgets="light40"] .kdn-order-label { color: #6e5c70; }
#chat[data-shenhao-widgets="light40"] .kdn-order-value { color: #332d34; }
#chat[data-shenhao-widgets="light40"] .kdn-order-footer { color: #70556d; }
#chat[data-shenhao-widgets="light40"] .kdn-order-status-badge {
  color: #256e4d;
  background: #e6f5ec;
  border-color: #b5dec6;
}

/* ⑤ 行内 [交易]/[转账]/[红包] 金额徽章 */
#chat[data-shenhao-widgets="light40"] .sh-money-card {
  --money-ink: #533956;
  --money-line: #d7c1d4;
  --money-paper: #f6edf5;
  display: inline-flex;
  box-sizing: border-box;
  align-items: baseline;
  flex-wrap: wrap;
  gap: .3em .64em;
  max-width: 100%;
  margin: .13em .13em;
  padding: .3em .65em;
  border: 1px solid var(--money-line);
  border-radius: .7em;
  background: var(--money-paper);
  color: var(--money-ink);
  font: 500 .88em/1.45 var(--shw-sans);
  vertical-align: baseline;
  white-space: normal;
}
#chat[data-shenhao-widgets="light40"] .sh-money-card[data-money-direction="out"] {
  --money-ink: #74491f;
  --money-line: #dbc09d;
  --money-paper: #fbf0e3;
}
#chat[data-shenhao-widgets="light40"] .sh-money-card[data-money-kind="red-packet"] {
  --money-ink: #7d3749;
  --money-line: #dfbbc3;
  --money-paper: #fae9ed;
}
#chat[data-shenhao-widgets="light40"] .sh-money-label { font-weight: 650; white-space: nowrap; }
#chat[data-shenhao-widgets="light40"] .sh-money-value {
  min-width: 0;
  font-weight: 720;
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}
#chat[data-shenhao-widgets="light40"] .sh-money-unit { margin-inline-start: .23em; font-weight: 550; }
#chat[data-shenhao-widgets="light40"] .sh-money-unit:empty { display: none; }
#chat[data-shenhao-widgets="light40"] .sh-money-note {
  min-width: 0;
  max-width: 100%;
  padding-inline-start: .56em;
  border-inline-start: 1px solid var(--money-line);
  overflow-wrap: anywhere;
}
@media (max-width: 480px) {
  #chat[data-shenhao-widgets="light40"] .mes_text :is(.ubp-sl-thread, .custom-ubp-sl-thread) { --wx-gap: 8px; }
  #chat[data-shenhao-widgets="light40"] .mes_text :is(.ubp-sl-thread, .custom-ubp-sl-thread) :is(.ubp-sl-thread-head, .custom-ubp-sl-thread-head, .ubp-sl-thread-body, .custom-ubp-sl-thread-body) {
    padding-inline: .65em;
  }
}
`;

  let active = false;
  let appliedChat = null;
  let disposed = false;
  let pendingRaf = 0;
  let queuedChat = null;

  const receiptLabel = /^【消费[监检]测】\s*/;
  const transactionRe = /^支出\s*([\d,，.]+)\s*元\s*[（(]([^）)]+)[）)]\s*[,，]?\s*返利\s*([\d.]+)\s*倍到账\s*([\d,，.]+)\s*元[。.,，\s]*当前余额\s*[:：]?\s*([\d,，.]+)\s*元[。.!！]?$/;
  const receipts = new Map();
  const restoredWechatParagraphs = new Map();
  const wechatLine = /^<微信>[ \t]*([^<>\r\n]+?)[ \t]*(?:<\/微信>)?$/u;
  const stickerFilename = /^[\[【]([^\[\]【】<>\r\n]+)\.(gif|webp)[\]】]$/i;
  const currencyCards = new Map();
  const currencyWrappers = new Map();

  const currencyCardRules = [
    { kind: 'transaction', direction: 'in', label: '收入', sign: '+', pattern: '\\[交易\\]\\s*\\+(\\d[\\d,]*(?:\\.\\d+)?)\\s*([^\\|\\[\\]\\n。，！？；、]*)\\|([^\\[\\]\\n。，！？；、]*)', flags: 'g', outerTag: 'span', outerStyle: 'display:inline-flex;align-items:center;gap:6px;background:rgba(47,164,126,.06);border:1px solid #bfe0cd;border-left:3px solid #2fa47e;border-radius:8px;padding:2px 10px;margin:0 3px;font-size:.92em;white-space:nowrap;vertical-align:middle;max-width:100%;flex-wrap:wrap', originalLabel: '收入' },
    { kind: 'transaction', direction: 'out', label: '支出', sign: '−', pattern: '\\[交易\\]\\s*(?!\\+)-?(\\d[\\d,]*(?:\\.\\d+)?)\\s*([^\\|\\[\\]\\n。，！？；、]*)\\|([^\\[\\]\\n。，！？；、]*)', flags: 'g', outerTag: 'span', outerStyle: 'display:inline-flex;align-items:center;gap:6px;background:rgba(255,59,48,.05);border:1px solid #f0c4bd;border-left:3px solid #e0483c;border-radius:8px;padding:2px 10px;margin:0 3px;font-size:.92em;white-space:nowrap;vertical-align:middle;max-width:100%;flex-wrap:wrap', originalLabel: '支出' },
    { kind: 'transfer', direction: 'in', label: '收到转账', sign: '+', pattern: '\\[转账\\]\\s*\\+(\\d[\\d,]*(?:\\.\\d+)?)\\s*([^\\|\\[\\]\\n。，！？；、]*)\\|([^\\[\\]\\n。，！？；、]*)', flags: 'g', outerTag: 'div', outerStyle: 'display:flex;align-items:center;gap:10px;max-width:440px;margin:9px 0;padding:10px 14px;border-radius:12px;background:#eef7f1;border:1.5px solid #b9dcc6;color:#2e5c43;font-size:.95em;line-height:1.6', originalLabel: '收到转账' },
    { kind: 'transfer', direction: 'out', label: '转出转账', sign: '−', pattern: '\\[转账\\]\\s*(?!\\+)-?(\\d[\\d,]*(?:\\.\\d+)?)\\s*([^\\|\\[\\]\\n。，！？；、]*)\\|([^\\[\\]\\n。，！？；、]*)', flags: 'g', outerTag: 'div', outerStyle: 'display:flex;align-items:center;gap:10px;max-width:440px;margin:9px 0;padding:10px 14px;border-radius:12px;background:linear-gradient(135deg,#fa9d3b,#f68b33);color:#fff;box-shadow:0 3px 12px rgba(246,139,51,.3);font-size:.95em;line-height:1.6', originalLabel: '转出转账' },
    { kind: 'red-packet', direction: 'in', label: '收到红包', sign: '+', noteSuffix: ' · 待拆开', pattern: '\\[红包\\]\\s*\\+(\\d[\\d,]*(?:\\.\\d+)?)\\s*([^\\|\\[\\]\\n。，！？；、]*)\\|([^\\[\\]\\n。，！？；、]*)', flags: 'g', outerTag: 'div', outerStyle: 'display:flex;align-items:center;gap:10px;max-width:440px;margin:9px 0;padding:10px 14px;border-radius:12px;background:linear-gradient(135deg,#e05545,#c8402c);color:#ffede6;box-shadow:0 3px 12px rgba(224,85,69,.3);font-size:.95em;line-height:1.6', originalLabel: '收到红包' },
    { kind: 'red-packet', direction: 'out', label: '发出的红包', sign: '−', noteSuffix: ' · 已塞钱', pattern: '\\[红包\\]\\s*(?!\\+)-?(\\d[\\d,]*(?:\\.\\d+)?)\\s*([^\\|\\[\\]\\n。，！？；、]*)\\|([^\\[\\]\\n。，！？；、]*)', flags: 'g', outerTag: 'div', outerStyle: 'display:flex;align-items:center;gap:10px;max-width:440px;margin:9px 0;padding:10px 14px;border-radius:12px;background:#fdeee9;border:1.5px solid #f0bfa9;color:#a04a2e;font-size:.95em;line-height:1.6', originalLabel: '发出的红包' },
  ].map(({ pattern, flags, ...design }) => ({ ...design, regex: new RegExp(pattern, flags) }));

  const currencyTemplates = new Map(currencyCardRules.map(rule => [rule.outerStyle, rule]));
  const skipCurrencyCards = [
    'a', 'code', 'pre', 'textarea', 'script', 'style', '[hidden]', '.TH-render',
    '.sh-receipt', '.sh-wx-pay', '.sh-money-card', '[data-sh-money-wrapper]',
    '[data-kdn-floor-social-raw]', '.kdn-fc-root', '.kdn-order-root',
  ].join(',');

  function span(cls, value) {
    const el = doc.createElement('span');
    el.className = cls;
    if (value !== undefined) el.textContent = value;
    return el;
  }

  function formatMoney(token) {
    const [whole, decimal = ''] = token.replace(/[,，]/g, '').split('.');
    return '¥' + whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '.' + decimal.padEnd(2, '0');
  }

  function paintReceipt(p) {
    if (receipts.has(p) && p.firstElementChild === receipts.get(p)) return;
    const text = p.textContent.trim();
    if (!receiptLabel.test(text)) return;
    const body = text.replace(receiptLabel, '');
    const fields = transactionRe.exec(body);
    const card = span('sh-receipt');
    const head = span('sh-head');
    head.append(span('sh-title', '消费监测'));
    card.append(head);
    if (fields) {
      const [, expense, category, multiple, credit, balance] = fields;
      head.append(span('sh-who', category.replace(/\s*[/／]\s*/g, ' · ')));
      const values = span('sh-values');
      for (const [key, value] of [['本次支出', '−' + formatMoney(expense)], ['返利到账 · ' + multiple + ' 倍', '+' + formatMoney(credit)]]) {
        const col = span('sh-col');
        col.append(span('sh-key', key), span('sh-num', value));
        values.append(col);
      }
      const foot = span('sh-foot');
      foot.append(span('sh-key', '当前余额'), span('sh-balance', formatMoney(balance)));
      card.append(values, foot);
    } else {
      card.append(span('sh-detail', body));
    }
    const source = span('sh-source');
    source.hidden = true;
    source.append(...p.childNodes);
    p.replaceChildren(source, card);
    receipts.set(p, source);
  }

  function restoreReceipts(clear) {
    for (const [p, source] of receipts) {
      if (clear || !p.isConnected || !p.contains(source)) {
        if (source.parentNode === p) p.replaceChildren(...source.childNodes);
        receipts.delete(p);
      }
    }
  }

  function renderHistoryWechat(paragraph) {
    if (!paragraph.matches('p') || paragraph.querySelector('code, pre, a, img, br')) return paragraph;
    const record = paragraph.textContent.trim().match(wechatLine);
    if (!record) return paragraph;
    const fields = record[1].split(/[|｜]/).map(field => field.trim());
    if (fields.length < 2 || fields.length > 3 || fields.some(field => !field)) return paragraph;
    const [sender] = fields;
    const outgoing = sender === '我';
    const recipient = fields.length === 3 ? fields[1] : '';
    const message = fields.at(-1);
    const contact = outgoing ? recipient : sender;
    if (!contact || [sender, recipient].some(name => name.length > 60 || /[\[\]【】]/.test(name))) return paragraph;

    const thread = doc.createElement('div');
    thread.className = 'ubp-sl-thread';
    const header = doc.createElement('div');
    header.className = 'ubp-sl-thread-head';
    header.append(span('ubp-sl-head-name', contact), span('ubp-sl-head-meta', '微信'));
    const body = doc.createElement('div');
    body.className = 'ubp-sl-thread-body';
    const row = doc.createElement('div');
    row.className = outgoing ? 'ubp-sl-wx ubp-sl-me' : 'ubp-sl-wx';
    row.dataset.sender = sender;
    if (recipient) row.dataset.peer = recipient;
    const column = doc.createElement('div');
    column.className = 'ubp-sl-col';
    if (!outgoing && recipient && recipient !== '我') column.append(span('ubp-sl-wx-name', sender + ' → ' + recipient));
    const bubble = doc.createElement('div');
    bubble.className = 'ubp-sl-wx-bubble';
    bubble.textContent = message;
    column.append(bubble);
    row.append(span('ubp-sl-av'), column);
    body.append(row);
    thread.append(header, body);

    restoredWechatParagraphs.set(thread, paragraph);
    paragraph.replaceWith(thread);
    return thread;
  }

  function restoreWechatParagraphs(clear) {
    for (const [thread, paragraph] of restoredWechatParagraphs) {
      if (clear && thread.isConnected) thread.replaceWith(paragraph);
      if (clear || !thread.isConnected) restoredWechatParagraphs.delete(thread);
    }
  }

  function decorateWechatSticker(bubble) {
    if (bubble.classList.contains('sh-wx-sticker')) return true;
    const sticker = bubble.textContent.trim().match(stickerFilename);
    if (!sticker) return false;
    bubble.classList.add('sh-wx-sticker');
    bubble.replaceChildren(span('sh-wx-sticker-kind', '表情'), span('sh-wx-sticker-name', sticker[1]));
    return true;
  }

  function decorateWechat(block) {
    const thread = block.matches('.ubp-sl-thread,.custom-ubp-sl-thread')
      ? block
      : block.querySelector('.ubp-sl-thread,.custom-ubp-sl-thread');
    if (!thread) return;
    const title = thread.querySelector('.ubp-sl-head-name,.custom-ubp-sl-head-name')?.textContent.trim();
    for (const avatar of thread.querySelectorAll('.ubp-sl-av,.custom-ubp-sl-av')) {
      const sender = avatar.closest('[data-sender]')?.getAttribute('data-sender')?.trim();
      if (sender) avatar.dataset.shWxInitial = [...sender][0];
    }
    for (const label of thread.querySelectorAll('.ubp-sl-wx-name,.custom-ubp-sl-wx-name')) {
      label.toggleAttribute('data-sh-wx-redundant', label.textContent.trim() === title);
    }
    for (const message of thread.querySelectorAll('.ubp-sl-wx-bubble,.custom-ubp-sl-wx-bubble')) {
      if (message.classList.contains('sh-wx-pay') || decorateWechatSticker(message)) continue;
      const payment = message.textContent.trim().match(/^[\[【]微信转账\s*([¥￥]\s*[\d,]+(?:\.\d+)?)\s*(?:备注[:：]\s*([\s\S]*?))?[\]】]$/);
      if (!payment) continue;
      message.classList.add('sh-wx-pay');
      message.replaceChildren(span('sh-wx-pay-label', '微信转账'), span('sh-wx-pay-amount', payment[1].replace(/\s/g, '')));
      if (payment[2]) message.append(span('sh-wx-pay-note', '备注 ' + payment[2]));
    }
  }

  function currencyCardMatches(text) {
    return currencyCardRules.flatMap(rule => [...text.matchAll(rule.regex)].map(match => ({
      rule,
      start: match.index,
      source: match[0],
      amount: match[1],
      unit: match[2].trim(),
      description: match[3].trim(),
    }))).sort((a, b) => a.start - b.start);
  }

  function makeCurrencyCard({ rule, source, amount, unit, description }) {
    const card = span('sh-money-card');
    card.dataset.moneyKind = rule.kind;
    card.dataset.moneyDirection = rule.direction;
    const label = span('sh-money-label', rule.label);
    const value = span('sh-money-value', rule.sign + amount);
    value.append(span('sh-money-unit', unit));
    card.append(label, value);
    if (description) card.append(span('sh-money-note', description));
    if (source !== undefined) currencyCards.set(card, source);
    return card;
  }

  function renderedCurrencyRule(element) {
    const rule = currencyTemplates.get(element.getAttribute('style'));
    return rule?.outerTag === element.localName ? rule : undefined;
  }

  function decorateRenderedCurrency(element) {
    const rule = renderedCurrencyRule(element);
    if (!rule || element.closest(skipCurrencyCards)) return;
    const isTransaction = rule.kind === 'transaction';
    const label = isTransaction
      ? element.querySelector(':scope > b')?.previousElementSibling
      : element.querySelector(':scope > span > b');
    if (label?.textContent.trim() !== rule.originalLabel) return;
    const value = isTransaction ? label.nextElementSibling : label.parentElement.nextElementSibling;
    const fields = value?.textContent.trim().match(/^[+\-−]?\s*(\d[\d,]*(?:\.\d+)?)\s*(.*)$/);
    if (!fields) return;
    const unit = isTransaction ? value.nextElementSibling?.textContent.trim() : fields[2].trim();
    const note = isTransaction ? value.nextElementSibling?.nextElementSibling : label.nextElementSibling;
    let description = note?.textContent.trim() ?? '';
    if (rule.noteSuffix && description.endsWith(rule.noteSuffix)) {
      description = description.slice(0, -rule.noteSuffix.length).trimEnd();
    }
    const original = { style: element.getAttribute('style'), nodes: [...element.childNodes] };
    element.replaceChildren(makeCurrencyCard({ rule, amount: fields[1], unit: unit ?? '', description }));
    element.removeAttribute('style');
    element.setAttribute('data-sh-money-wrapper', '');
    currencyWrappers.set(element, original);
  }

  function decorateCurrency(block) {
    if (block.closest(skipCurrencyCards)) return;
    decorateRenderedCurrency(block);
    for (const element of block.querySelectorAll('span[style],div[style]')) decorateRenderedCurrency(element);
    if (!/\[(交易|转账|红包)\]/.test(block.textContent)) return;
    const walker = doc.createTreeWalker(block, host.NodeFilter.SHOW_TEXT);
    const sourceNodes = [];
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (/\[(交易|转账|红包)\]/.test(node.data) && !node.parentElement.closest(skipCurrencyCards)) {
        sourceNodes.push(node);
      }
    }
    for (const node of sourceNodes) {
      const matches = currencyCardMatches(node.data);
      if (!matches.length) continue;
      const fragment = doc.createDocumentFragment();
      let offset = 0;
      for (const match of matches) {
        fragment.append(node.data.slice(offset, match.start), makeCurrencyCard(match));
        offset = match.start + match.source.length;
      }
      fragment.append(node.data.slice(offset));
      node.replaceWith(fragment);
    }
  }

  function restoreCurrencyCards(clear) {
    for (const [card, source] of currencyCards) {
      if (clear || !card.isConnected) {
        if (clear && card.isConnected) card.replaceWith(doc.createTextNode(source));
        currencyCards.delete(card);
      }
    }
    for (const [wrapper, original] of currencyWrappers) {
      if (clear && wrapper.isConnected) {
        wrapper.replaceChildren(...original.nodes);
        wrapper.setAttribute('style', original.style);
        wrapper.removeAttribute('data-sh-money-wrapper');
      }
      if (clear || !wrapper.isConnected) currencyWrappers.delete(wrapper);
    }
  }

  function assignVoiceTones(container) {
    for (const row of container.querySelectorAll('.shdlg-row:not([data-voice-tone])')) {
      const name = row.getAttribute('data-shdlg-row-speaker') || '';
      let tone = 0;
      for (const ch of name) tone = (tone * 31 + ch.codePointAt(0)) >>> 0;
      row.dataset.voiceTone = String(tone % 4);
    }
  }

  function decorateBlock(block) {
    decorateWechat(block);
    if (block.matches('p')) paintReceipt(block);
    else if (block.matches('blockquote')) {
      for (const p of block.querySelectorAll(':scope > p')) paintReceipt(p);
    }
    decorateCurrency(block);
    assignVoiceTones(block);
  }

  function readGlobalTheme() {
    try {
      const val = host.localStorage?.getItem(THEME_KEY);
      return val === 'classic' ? 'classic' : 'light40';
    } catch (e) {
      return 'light40';
    }
  }

  function isActiveShenhaoCard() {
    try {
      const context = host.SillyTavern?.getContext?.();
      if (!context || !context.characters || context.characterId == null) return true;
      const current = context.characters[context.characterId];
      if (!current) return true;
      const scripts = current?.data?.extensions?.tavern_helper?.scripts;
      if (!Array.isArray(scripts)) return false;
      return scripts.some(entry => entry.id === SCRIPT_ID && entry.enabled !== false);
    } catch (e) {
      return true;
    }
  }

  function renderWidgets(chat) {
    restoreReceipts(!active);
    restoreCurrencyCards(!active);
    restoreWechatParagraphs(!active);
    if (!active || !chat) return;
    const messages = chat.querySelectorAll('.mes[is_user="false"][is_system="false"] .mes_text:not(.inline_media), .mes[is_user="true"][is_system="false"] .mes_text:not(.inline_media)');
    for (const mesText of messages) {
      assignVoiceTones(mesText);
      for (const child of [...mesText.children]) {
        if (child.matches('.TH-render, iframe, pre, .edit_textarea') || child.querySelector('iframe, .TH-render, .edit_textarea')) {
          continue;
        }
        const block = renderHistoryWechat(child);
        if (
          block.hasAttribute('data-sh-money-wrapper') ||
          renderedCurrencyRule(block) ||
          block.matches('p, ul, ol, blockquote, .shdlg-render, .shdlg-cot-render, .custom-shdlg-render, .custom-shdlg-cot-render, .ubp-sl-thread, .custom-ubp-sl-thread, [data-shdlg-render], [data-shdlg-cot-render]')
        ) {
          decorateBlock(block);
        }
      }
    }
  }

  function queueRender(chat) {
    queuedChat = chat;
    if (pendingRaf) return;
    pendingRaf = -1;
    const id = host.requestAnimationFrame(() => {
      pendingRaf = 0;
      if (!disposed) renderWidgets(queuedChat);
    });
    if (pendingRaf === -1) pendingRaf = id || 1;
  }

  function refresh(forcedTheme) {
    if (disposed) return;
    const chat = doc.getElementById('chat');
    const cardEnabled = isActiveShenhaoCard();
    const theme = forcedTheme === 'classic' || forcedTheme === 'light40' ? forcedTheme : readGlobalTheme();
    const shouldEnable = cardEnabled && theme === 'light40';

    if (appliedChat && appliedChat !== chat) appliedChat.removeAttribute(ATTR_KEY);
    appliedChat = chat;
    active = shouldEnable;

    if (shouldEnable) {
      if (style.textContent !== widgetCss) style.textContent = widgetCss;
      if (!style.isConnected) (doc.head || doc.documentElement).append(style);
      chat?.setAttribute(ATTR_KEY, 'light40');
    } else {
      chat?.removeAttribute(ATTR_KEY);
      if (style.isConnected) style.remove();
    }
    queueRender(shouldEnable ? chat : null);
  }

  const context = host.SillyTavern?.getContext?.();
  const bus = context?.eventSource;
  const events = [...new Set([
    context?.eventTypes?.APP_READY,
    context?.eventTypes?.CHAT_CHANGED,
    context?.eventTypes?.CHARACTER_MESSAGE_RENDERED,
    context?.eventTypes?.USER_MESSAGE_RENDERED,
    context?.eventTypes?.MESSAGE_UPDATED,
    context?.eventTypes?.MESSAGE_SWIPED,
  ].filter(Boolean))];

  let observer = null;
  function observeChat() {
    const chat = doc.getElementById('chat');
    if (chat !== appliedChat) {
      observer?.disconnect();
      if (chat) {
        observer = new host.MutationObserver(records => {
          if (records.length && active) queueRender(chat);
        });
        observer.observe(chat, { childList: true, subtree: true, characterData: true });
      }
    }
    refresh();
  }

  function onThemeEvent(ev) {
    const next = ev?.detail?.theme;
    if (next === 'light40' || next === 'classic') refresh(next);
  }
  function onStorageEvent(ev) {
    if (ev && ev.key === THEME_KEY) refresh(ev.newValue);
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    active = false;
    restoreReceipts(true);
    restoreCurrencyCards(true);
    restoreWechatParagraphs(true);
    for (const event of events) bus?.removeListener?.(event, observeChat);
    host.removeEventListener('shenhao-theme-change', onThemeEvent);
    host.removeEventListener('storage', onStorageEvent);
    observer?.disconnect();
    if (pendingRaf) host.cancelAnimationFrame(pendingRaf);
    appliedChat?.removeAttribute(ATTR_KEY);
    style.remove();
    if (host.__shenhaoWidgetsLight === runtime) delete host.__shenhaoWidgetsLight;
  }

  const runtime = { dispose, refresh };
  host.__shenhaoWidgetsLight = runtime;
  for (const event of events) bus?.on?.(event, observeChat);
  host.addEventListener('shenhao-theme-change', onThemeEvent);
  host.addEventListener('storage', onStorageEvent);
  window.addEventListener('pagehide', dispose, { once: true });
  observeChat();
})();
