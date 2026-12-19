// dsh-ashare-review · 网页半边：侧栏「A股复盘」入口 + Happy Hues V2.0 面板。
// 本文件由 scripts/build-client.py 生成：样式与 UI 模块内联自 src/ashare-happyhues.css 与 src/ashare-happyhues-ui.js。
// 改样式/UI 请改 src 下那两个源文件，然后重新运行 scripts/build-client.py。
window.__ModuleLoader__.load({
  id: 'dsh-ashare-review',
  factory: (require) => {
    var module = { exports: {} }
    var exports = module.exports
    const React = require('react')
    const h = React.createElement
    const inject = ['slots']
    const PANEL_ID = 'ashare-review'
    const API = '/ashare/api'
    const CSS_ID = 'ashare-happyhues-css'

    // ---------------- Happy Hues V2.0 CSS（内联） ----------------
    const HH_CSS = "/* ==========================================================================\n   DSH A-Share Review Plugin — Happy Hues Editorial UI (V2.0)\n   Zero-dependency, strictly scoped under .ashare-hh-root\n   ========================================================================== */\n\n.ashare-hh-root {\n  /* Theme A (Default): Warm Paper & Deep Ink (暖纸蓝墨) */\n  --hh-bg: #fef6e4;\n  --hh-surface: #fffffe;\n  --hh-surface-alt: #f8eed8;\n  --hh-headline: #001858;\n  --hh-paragraph: #172c66;\n  --hh-muted: #5c6b8e;\n  --hh-stroke: #001858;\n  --hh-stroke-soft: rgba(0, 24, 88, 0.16);\n  --hh-shadow-soft: rgba(0, 24, 88, 0.08);\n  --hh-button: #ff8e3c;\n  --hh-button-text: #001858;\n  --hh-secondary: #8bd3dd;\n  --hh-tertiary: #f582ae;\n\n  /* Semantic Colors (A-Share Red Up / Mint Green Down / Amber Warn) */\n  --hh-up: #d92d4f;\n  --hh-up-bg: #ffe4e8;\n  --hh-up-border: rgba(217, 45, 79, 0.35);\n  --hh-down: #0f766e;\n  --hh-down-bg: #d5f5ef;\n  --hh-down-border: rgba(15, 118, 110, 0.35);\n  --hh-warn: #b45309;\n  --hh-warn-bg: #fef0c7;\n  --hh-warn-border: rgba(180, 83, 9, 0.38);\n  --hh-info: #1d4ed8;\n  --hh-info-bg: #e0f2fe;\n  --hh-info-border: rgba(29, 78, 216, 0.28);\n\n  /* Motion System Tokens */\n  --hh-ease-out: cubic-bezier(0.22, 1, 0.36, 1);\n  --hh-ease-snappy: cubic-bezier(0.2, 0.8, 0.2, 1);\n  --hh-dur-fast: 150ms;\n  --hh-dur-base: 260ms;\n  --hh-dur-slow: 420ms;\n\n  /* Typography */\n  --hh-font-sans: system-ui, -apple-system, BlinkMacSystemFont, \"PingFang SC\", \"Hiragino Sans GB\", \"Microsoft YaHei\", sans-serif;\n  --hh-font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;\n\n  position: relative;\n  box-sizing: border-box;\n  width: 100%;\n  min-height: 100%;\n  background-color: var(--hh-bg);\n  color: var(--hh-paragraph);\n  font-family: var(--hh-font-sans);\n  font-size: 13.5px;\n  line-height: 1.55;\n  -webkit-font-smoothing: antialiased;\n}\n\n.ashare-hh-root *,\n.ashare-hh-root *::before,\n.ashare-hh-root *::after {\n  box-sizing: border-box;\n}\n\n/* Theme B: Pure Coral (纯净珊瑚 — Classic Happy Hues) */\n.ashare-hh-root[data-theme=\"pure-coral\"] {\n  --hh-bg: #f4effc;\n  --hh-surface: #ffffff;\n  --hh-surface-alt: #ebe3f7;\n  --hh-headline: #1f1235;\n  --hh-paragraph: #2e2545;\n  --hh-muted: #675c7a;\n  --hh-stroke: #1f1235;\n  --hh-stroke-soft: rgba(31, 18, 53, 0.16);\n  --hh-shadow-soft: rgba(31, 18, 53, 0.08);\n  --hh-button: #ff6e6c;\n  --hh-button-text: #1f1235;\n  --hh-secondary: #fbdd74;\n  --hh-tertiary: #a78bfa;\n}\n\n/* Theme C: Soft Gray & Warm Orange (柔灰暖橙) */\n.ashare-hh-root[data-theme=\"soft-gray\"] {\n  --hh-bg: #eff0f3;\n  --hh-surface: #fffffe;\n  --hh-surface-alt: #e4e6eb;\n  --hh-headline: #0d0d0d;\n  --hh-paragraph: #2a2a2a;\n  --hh-muted: #64748b;\n  --hh-stroke: #0d0d0d;\n  --hh-stroke-soft: rgba(13, 13, 13, 0.15);\n  --hh-shadow-soft: rgba(13, 13, 13, 0.07);\n  --hh-button: #ff8e3c;\n  --hh-button-text: #0d0d0d;\n  --hh-secondary: #7dd3fc;\n  --hh-tertiary: #f472b6;\n}\n\n/* Utilities */\n.ashare-hh-root .hh-mono {\n  font-family: var(--hh-font-mono);\n  font-variant-numeric: tabular-nums;\n}\n\n.ashare-hh-root .hh-num {\n  font-variant-numeric: tabular-nums;\n}\n\n.ashare-hh-root .hh-tactile {\n  transition: transform var(--hh-dur-fast) var(--hh-ease-snappy),\n              box-shadow var(--hh-dur-fast) var(--hh-ease-snappy),\n              background-color var(--hh-dur-fast) ease,\n              border-color var(--hh-dur-fast) ease;\n}\n\n.ashare-hh-root .hh-tactile:hover {\n  transform: translate(-1.5px, -1.5px);\n  box-shadow: 3px 3px 0 var(--hh-stroke);\n}\n\n.ashare-hh-root .hh-tactile:active {\n  transform: translate(1px, 1px);\n  box-shadow: 0 0 0 var(--hh-stroke);\n}\n\n/* Keyframes */\n@keyframes hh-fade-up {\n  from {\n    opacity: 0;\n    transform: translateY(8px);\n  }\n  to {\n    opacity: 1;\n    transform: translateY(0);\n  }\n}\n\n@keyframes hh-bar-grow {\n  from {\n    transform: scaleX(0);\n  }\n  to {\n    transform: scaleX(1);\n  }\n}\n\n@keyframes hh-pulse-ring {\n  0% {\n    transform: scale(1);\n    opacity: 0.65;\n  }\n  70% {\n    transform: scale(2.35);\n    opacity: 0;\n  }\n  100% {\n    transform: scale(2.35);\n    opacity: 0;\n  }\n}\n\n@keyframes hh-spin {\n  to {\n    transform: rotate(360deg);\n  }\n}\n\n@keyframes hh-shimmer {\n  0%, 100% {\n    opacity: 0.45;\n  }\n  50% {\n    opacity: 0.9;\n  }\n}\n\n@keyframes hh-toast-in {\n  from {\n    opacity: 0;\n    transform: translateY(10px) scale(0.97);\n  }\n  to {\n    opacity: 1;\n    transform: translateY(0) scale(1);\n  }\n}\n\n.ashare-hh-root .hh-stagger {\n  animation: hh-fade-up var(--hh-dur-base) var(--hh-ease-out) both;\n  animation-delay: calc(min(var(--i, 0), 8) * 35ms);\n}\n\n/* ==========================================================================\n   Sticky Header & Sliding Pill Navigation\n   ========================================================================== */\n.ashare-hh-root .hh-header {\n  position: sticky;\n  top: 0;\n  z-index: 30;\n  background-color: var(--hh-surface);\n  border-bottom: 1.5px solid var(--hh-stroke);\n  padding: 12px 20px;\n  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  justify-content: space-between;\n  gap: 12px;\n}\n\n.ashare-hh-root .hh-brand {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  min-width: 0;\n}\n\n.ashare-hh-root .hh-logo-badge {\n  width: 32px;\n  height: 32px;\n  border-radius: 9px;\n  background: var(--hh-button);\n  border: 1.5px solid var(--hh-stroke);\n  box-shadow: 2px 2px 0 var(--hh-stroke);\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  color: var(--hh-button-text);\n  flex-shrink: 0;\n}\n\n.ashare-hh-root .hh-title-wrap {\n  display: flex;\n  flex-direction: column;\n  gap: 1px;\n}\n\n.ashare-hh-root .hh-title {\n  margin: 0;\n  font-size: 16px;\n  font-weight: 800;\n  letter-spacing: -0.01em;\n  color: var(--hh-headline);\n  line-height: 1.2;\n}\n\n.ashare-hh-root .hh-engine-status {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  font-size: 11.5px;\n  font-weight: 600;\n  color: var(--hh-muted);\n}\n\n.ashare-hh-root .hh-status-dot-wrap {\n  position: relative;\n  width: 8px;\n  height: 8px;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n}\n\n.ashare-hh-root .hh-status-dot {\n  width: 8px;\n  height: 8px;\n  border-radius: 50%;\n  border: 1px solid var(--hh-stroke);\n  background: var(--hh-down);\n  position: relative;\n  z-index: 2;\n}\n\n.ashare-hh-root .hh-status-dot.is-online::after {\n  content: \"\";\n  position: absolute;\n  inset: -1px;\n  border-radius: 50%;\n  background: var(--hh-down);\n  animation: hh-pulse-ring 2.5s var(--hh-ease-out) infinite;\n  z-index: 1;\n}\n\n.ashare-hh-root .hh-status-dot.is-warn {\n  background: var(--hh-button);\n}\n\n.ashare-hh-root .hh-status-dot.is-offline {\n  background: var(--hh-up);\n}\n\n/* Sliding Pill Tabs */\n.ashare-hh-root .hh-tabs {\n  position: relative;\n  display: inline-flex;\n  align-items: center;\n  background: var(--hh-bg);\n  border: 1.5px solid var(--hh-stroke);\n  border-radius: 999px;\n  padding: 3px;\n  gap: 2px;\n}\n\n.ashare-hh-root .hh-tab-glider {\n  position: absolute;\n  top: 3px;\n  bottom: 3px;\n  left: 0;\n  border-radius: 999px;\n  background: var(--hh-button);\n  border: 1.5px solid var(--hh-stroke);\n  transition: transform 240ms var(--hh-ease-out), width 240ms var(--hh-ease-out);\n  pointer-events: none;\n  z-index: 1;\n}\n\n.ashare-hh-root .hh-tab-btn {\n  position: relative;\n  z-index: 2;\n  appearance: none;\n  border: none;\n  background: transparent;\n  color: var(--hh-paragraph);\n  font-family: inherit;\n  font-size: 13px;\n  font-weight: 700;\n  padding: 6px 14px;\n  border-radius: 999px;\n  cursor: pointer;\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  white-space: nowrap;\n  transition: color var(--hh-dur-fast) ease;\n}\n\n.ashare-hh-root .hh-tab-btn[aria-selected=\"true\"] {\n  color: var(--hh-button-text);\n}\n\n.ashare-hh-root .hh-tab-btn:hover:not([aria-selected=\"true\"]) {\n  color: var(--hh-headline);\n}\n\n/* Header Right Controls */\n.ashare-hh-root .hh-header-actions {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  flex-wrap: wrap;\n}\n\n.ashare-hh-root .hh-date-badge {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  padding: 5px 10px;\n  border-radius: 999px;\n  background: var(--hh-surface-alt);\n  border: 1px solid var(--hh-stroke-soft);\n  color: var(--hh-headline);\n  font-size: 12px;\n  font-weight: 700;\n}\n\n.ashare-hh-root .hh-theme-group {\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n  padding: 3px 6px;\n  border-radius: 999px;\n  background: var(--hh-bg);\n  border: 1px solid var(--hh-stroke-soft);\n}\n\n.ashare-hh-root .hh-theme-dot {\n  width: 14px;\n  height: 14px;\n  border-radius: 50%;\n  border: 1.5px solid var(--hh-stroke);\n  cursor: pointer;\n  padding: 0;\n  transition: transform var(--hh-dur-fast) var(--hh-ease-snappy);\n}\n\n.ashare-hh-root .hh-theme-dot:hover {\n  transform: scale(1.18);\n}\n\n.ashare-hh-root .hh-theme-dot.is-active {\n  box-shadow: 0 0 0 2px var(--hh-surface), 0 0 0 3.5px var(--hh-stroke);\n}\n\n.ashare-hh-root .hh-btn {\n  appearance: none;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 6px;\n  font-family: inherit;\n  font-size: 12.5px;\n  font-weight: 700;\n  padding: 6px 12px;\n  border-radius: 9px;\n  border: 1.5px solid var(--hh-stroke);\n  background: var(--hh-surface);\n  color: var(--hh-headline);\n  cursor: pointer;\n  white-space: nowrap;\n}\n\n.ashare-hh-root .hh-btn-primary {\n  background: var(--hh-button);\n  color: var(--hh-button-text);\n}\n\n.ashare-hh-root .hh-btn.is-loading .hh-icon-refresh {\n  animation: hh-spin 780ms linear infinite;\n}\n\n/* ==========================================================================\n   Main Container & KPI Stat Strip (Module A)\n   ========================================================================== */\n.ashare-hh-root .hh-main {\n  max-width: 1280px;\n  margin: 0 auto;\n  padding: 20px;\n  display: flex;\n  flex-direction: column;\n  gap: 20px;\n}\n\n.ashare-hh-root .hh-kpi-grid {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));\n  gap: 14px;\n}\n\n.ashare-hh-root .hh-kpi-card {\n  position: relative;\n  background: var(--hh-surface);\n  border: 1.5px solid var(--hh-stroke);\n  border-radius: 12px;\n  padding: 14px 16px 14px 18px;\n  box-shadow: 2px 2px 0 var(--hh-shadow-soft);\n  overflow: hidden;\n  display: flex;\n  flex-direction: column;\n  gap: 6px;\n}\n\n.ashare-hh-root .hh-kpi-card::before {\n  content: \"\";\n  position: absolute;\n  left: 0;\n  top: 0;\n  bottom: 0;\n  width: 4px;\n  background: var(--kpi-accent, var(--hh-button));\n}\n\n.ashare-hh-root .hh-kpi-label {\n  font-size: 12px;\n  font-weight: 600;\n  color: var(--hh-muted);\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 6px;\n}\n\n.ashare-hh-root .hh-kpi-value {\n  font-size: 21px;\n  font-weight: 800;\n  color: var(--hh-headline);\n  line-height: 1.2;\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n\n.ashare-hh-root .hh-kpi-sub {\n  font-size: 12px;\n  font-weight: 600;\n  color: var(--hh-paragraph);\n  display: flex;\n  align-items: center;\n  gap: 6px;\n}\n\n/* Section Headers */\n.ashare-hh-root .hh-section {\n  display: flex;\n  flex-direction: column;\n  gap: 12px;\n}\n\n.ashare-hh-root .hh-section-head {\n  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  justify-content: space-between;\n  gap: 10px;\n}\n\n.ashare-hh-root .hh-section-title {\n  margin: 0;\n  font-size: 15.5px;\n  font-weight: 800;\n  color: var(--hh-headline);\n  display: inline-flex;\n  align-items: center;\n  gap: 8px;\n}\n\n.ashare-hh-root .hh-count-pill {\n  font-size: 11.5px;\n  font-weight: 700;\n  padding: 2px 8px;\n  border-radius: 999px;\n  background: var(--hh-surface-alt);\n  border: 1px solid var(--hh-stroke-soft);\n  color: var(--hh-headline);\n}\n\n/* ==========================================================================\n   Sector 3-Column Bento + Animated Mini Data Bars (Module B)\n   ========================================================================== */\n.ashare-hh-root .hh-sector-grid {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));\n  gap: 16px;\n}\n\n.ashare-hh-root .hh-card {\n  background: var(--hh-surface);\n  border: 1.5px solid var(--hh-stroke);\n  border-radius: 12px;\n  padding: 16px;\n  box-shadow: 2px 2px 0 var(--hh-shadow-soft);\n}\n\n.ashare-hh-root .hh-sector-card-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding-bottom: 10px;\n  margin-bottom: 10px;\n  border-bottom: 1px solid var(--hh-stroke-soft);\n}\n\n.ashare-hh-root .hh-sector-card-title {\n  margin: 0;\n  font-size: 14px;\n  font-weight: 800;\n  color: var(--hh-headline);\n  display: inline-flex;\n  align-items: center;\n  gap: 7px;\n}\n\n.ashare-hh-root .hh-sector-list {\n  display: flex;\n  flex-direction: column;\n  gap: 11px;\n}\n\n.ashare-hh-root .hh-sector-row {\n  display: flex;\n  flex-direction: column;\n  gap: 5px;\n}\n\n.ashare-hh-root .hh-sector-row-top {\n  display: flex;\n  align-items: baseline;\n  justify-content: space-between;\n  gap: 8px;\n}\n\n.ashare-hh-root .hh-sector-name-group {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  min-width: 0;\n}\n\n.ashare-hh-root .hh-rank-num {\n  width: 18px;\n  height: 18px;\n  border-radius: 5px;\n  background: var(--hh-surface-alt);\n  border: 1px solid var(--hh-stroke-soft);\n  color: var(--hh-headline);\n  font-size: 11px;\n  font-weight: 800;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  flex-shrink: 0;\n}\n\n.ashare-hh-root .hh-sector-name {\n  font-weight: 700;\n  color: var(--hh-headline);\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n\n.ashare-hh-root .hh-leader-tag {\n  font-size: 11px;\n  font-weight: 600;\n  color: var(--hh-muted);\n  background: var(--hh-surface-alt);\n  padding: 1px 6px;\n  border-radius: 4px;\n  white-space: nowrap;\n  max-width: 96px;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n\n.ashare-hh-root .hh-sector-val {\n  font-size: 13px;\n  font-weight: 800;\n  white-space: nowrap;\n  flex-shrink: 0;\n}\n\n.ashare-hh-root .hh-val-up {\n  color: var(--hh-up);\n}\n\n.ashare-hh-root .hh-val-down {\n  color: var(--hh-down);\n}\n\n.ashare-hh-root .hh-bar-track {\n  width: 100%;\n  height: 6px;\n  border-radius: 999px;\n  background: var(--hh-surface-alt);\n  overflow: hidden;\n}\n\n.ashare-hh-root .hh-bar-fill {\n  height: 100%;\n  border-radius: 999px;\n  transform-origin: left center;\n  animation: hh-bar-grow var(--hh-dur-slow) var(--hh-ease-out) both;\n}\n\n.ashare-hh-root .hh-bar-fill.is-up {\n  background: var(--hh-up);\n}\n\n.ashare-hh-root .hh-bar-fill.is-down {\n  background: var(--hh-down);\n}\n\n.ashare-hh-root .hh-bar-fill.is-secondary {\n  background: var(--hh-secondary);\n}\n\n/* ==========================================================================\n   Filter & Sort Pill Bar (Module C)\n   ========================================================================== */\n.ashare-hh-root .hh-toolbar {\n  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  justify-content: space-between;\n  gap: 10px;\n  padding: 10px 14px;\n  background: var(--hh-surface);\n  border: 1.5px solid var(--hh-stroke);\n  border-radius: 12px;\n}\n\n.ashare-hh-root .hh-pill-group {\n  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  gap: 6px;\n}\n\n.ashare-hh-root .hh-filter-pill {\n  appearance: none;\n  font-family: inherit;\n  font-size: 12px;\n  font-weight: 700;\n  padding: 4px 11px;\n  border-radius: 999px;\n  border: 1px solid var(--hh-stroke-soft);\n  background: var(--hh-bg);\n  color: var(--hh-paragraph);\n  cursor: pointer;\n  transition: all var(--hh-dur-fast) var(--hh-ease-snappy);\n}\n\n.ashare-hh-root .hh-filter-pill:hover {\n  border-color: var(--hh-stroke);\n  color: var(--hh-headline);\n}\n\n.ashare-hh-root .hh-filter-pill.is-active {\n  background: var(--hh-headline);\n  border-color: var(--hh-headline);\n  color: var(--hh-surface);\n}\n\n.ashare-hh-root .hh-toolbar-right {\n  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  gap: 8px;\n}\n\n.ashare-hh-root .hh-search-input {\n  appearance: none;\n  font-family: inherit;\n  font-size: 12.5px;\n  padding: 5px 10px;\n  border-radius: 8px;\n  border: 1.5px solid var(--hh-stroke-soft);\n  background: var(--hh-bg);\n  color: var(--hh-headline);\n  width: 150px;\n  outline: none;\n  transition: border-color var(--hh-dur-fast) ease, width var(--hh-dur-base) var(--hh-ease-out);\n}\n\n.ashare-hh-root .hh-search-input:focus {\n  border-color: var(--hh-stroke);\n  background: var(--hh-surface);\n  width: 185px;\n}\n\n.ashare-hh-root .hh-sort-select {\n  font-family: inherit;\n  font-size: 12px;\n  font-weight: 700;\n  padding: 5px 8px;\n  border-radius: 8px;\n  border: 1.5px solid var(--hh-stroke-soft);\n  background: var(--hh-bg);\n  color: var(--hh-headline);\n  cursor: pointer;\n  outline: none;\n}\n\n/* ==========================================================================\n   Top 10 Quantitative Stock Cards + Accordion (Module D)\n   ========================================================================== */\n.ashare-hh-root .hh-stock-grid {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(330px, 1fr));\n  gap: 16px;\n}\n\n.ashare-hh-root .hh-stock-card {\n  background: var(--hh-surface);\n  border: 1.5px solid var(--hh-stroke);\n  border-radius: 12px;\n  padding: 16px;\n  box-shadow: 2px 2px 0 var(--hh-shadow-soft);\n  display: flex;\n  flex-direction: column;\n  gap: 12px;\n}\n\n.ashare-hh-root .hh-stock-head {\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  gap: 10px;\n}\n\n.ashare-hh-root .hh-stock-ident {\n  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  gap: 8px;\n  min-width: 0;\n}\n\n.ashare-hh-root .hh-stock-name {\n  font-size: 16px;\n  font-weight: 800;\n  color: var(--hh-headline);\n  line-height: 1.2;\n}\n\n.ashare-hh-root .hh-code-copy {\n  appearance: none;\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n  padding: 2px 8px;\n  border-radius: 6px;\n  border: 1px solid var(--hh-stroke-soft);\n  background: var(--hh-surface-alt);\n  color: var(--hh-headline);\n  font-size: 12px;\n  font-weight: 700;\n  cursor: pointer;\n  transition: all var(--hh-dur-fast) ease;\n}\n\n.ashare-hh-root .hh-code-copy:hover {\n  border-color: var(--hh-stroke);\n  background: var(--hh-bg);\n}\n\n.ashare-hh-root .hh-code-copy.is-copied {\n  background: var(--hh-down-bg);\n  border-color: var(--hh-down-border);\n  color: var(--hh-down);\n}\n\n.ashare-hh-root .hh-pattern-pill {\n  display: inline-flex;\n  align-items: center;\n  padding: 2px 9px;\n  border-radius: 999px;\n  font-size: 11.5px;\n  font-weight: 700;\n  border: 1px solid transparent;\n}\n\n.ashare-hh-root .hh-pattern-pill.is-trend {\n  background: var(--hh-up-bg);\n  color: var(--hh-up);\n  border-color: var(--hh-up-border);\n}\n\n.ashare-hh-root .hh-pattern-pill.is-rebound {\n  background: var(--hh-info-bg);\n  color: var(--hh-info);\n  border-color: var(--hh-info-border);\n}\n\n.ashare-hh-root .hh-pattern-pill.is-other {\n  background: var(--hh-surface-alt);\n  color: var(--hh-headline);\n  border-color: var(--hh-stroke-soft);\n}\n\n.ashare-hh-root .hh-score-badge {\n  display: inline-flex;\n  flex-direction: column;\n  align-items: center;\n  justify-content: center;\n  min-width: 46px;\n  padding: 4px 8px;\n  border-radius: 10px;\n  background: var(--hh-button);\n  border: 1.5px solid var(--hh-stroke);\n  color: var(--hh-button-text);\n  line-height: 1.1;\n  flex-shrink: 0;\n}\n\n.ashare-hh-root .hh-score-val {\n  font-size: 15px;\n  font-weight: 800;\n}\n\n.ashare-hh-root .hh-score-lbl {\n  font-size: 9.5px;\n  font-weight: 700;\n  opacity: 0.85;\n}\n\n/* Stock Metrics Strip */\n.ashare-hh-root .hh-metrics-row {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 6px;\n}\n\n.ashare-hh-root .hh-metric-chip {\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n  padding: 3px 9px;\n  border-radius: 7px;\n  background: var(--hh-surface-alt);\n  color: var(--hh-paragraph);\n  font-size: 12px;\n  font-weight: 600;\n  max-width: 100%;\n}\n\n.ashare-hh-root .hh-metric-chip strong {\n  color: var(--hh-headline);\n  font-weight: 700;\n}\n\n.ashare-hh-root .hh-metric-chip.is-warn {\n  background: var(--hh-warn-bg);\n  color: var(--hh-warn);\n  border: 1px solid var(--hh-warn-border);\n}\n\n.ashare-hh-root .hh-metric-chip.is-warn strong {\n  color: var(--hh-warn);\n}\n\n.ashare-hh-root .hh-metric-chip.is-up strong {\n  color: var(--hh-up);\n}\n\n.ashare-hh-root .hh-metric-chip.is-down strong {\n  color: var(--hh-down);\n}\n\n/* AI Reason Reading Box & Smooth Grid Accordion */\n.ashare-hh-root .hh-reason-box {\n  background: var(--hh-surface-alt);\n  border: 1px solid var(--hh-stroke-soft);\n  border-left: 3.5px solid var(--hh-stroke);\n  border-radius: 8px;\n  padding: 10px 12px;\n  display: flex;\n  flex-direction: column;\n  gap: 6px;\n}\n\n.ashare-hh-root .hh-reason-box.has-conflict {\n  border-left-color: var(--hh-warn);\n}\n\n.ashare-hh-root .hh-reason-preview {\n  margin: 0;\n  font-size: 13px;\n  line-height: 1.62;\n  color: var(--hh-paragraph);\n  word-break: break-word;\n}\n\n.ashare-hh-root .hh-reason-preview.is-clamped {\n  display: -webkit-box;\n  -webkit-line-clamp: 2;\n  -webkit-box-orient: vertical;\n  overflow: hidden;\n}\n\n.ashare-hh-root .hh-collapse {\n  display: grid;\n  grid-template-rows: 0fr;\n  transition: grid-template-rows var(--hh-dur-base) var(--hh-ease-out);\n}\n\n.ashare-hh-root .hh-collapse[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n}\n\n.ashare-hh-root .hh-collapse > .hh-collapse-inner {\n  overflow: hidden;\n}\n\n.ashare-hh-root .hh-reason-extra {\n  padding-top: 6px;\n  margin-top: 4px;\n  border-top: 1px dashed var(--hh-stroke-soft);\n  font-size: 12.5px;\n  line-height: 1.65;\n  color: var(--hh-paragraph);\n  white-space: pre-wrap;\n  word-break: break-word;\n}\n\n.ashare-hh-root .hh-accordion-btn {\n  appearance: none;\n  align-self: flex-start;\n  background: transparent;\n  border: none;\n  padding: 2px 0;\n  font-family: inherit;\n  font-size: 12px;\n  font-weight: 700;\n  color: var(--hh-headline);\n  cursor: pointer;\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n}\n\n.ashare-hh-root .hh-accordion-btn:hover {\n  text-decoration: underline;\n}\n\n.ashare-hh-root .hh-chevron {\n  transition: transform var(--hh-dur-fast) var(--hh-ease-out);\n}\n\n.ashare-hh-root .hh-accordion-btn[aria-expanded=\"true\"] .hh-chevron {\n  transform: rotate(180deg);\n}\n\n/* ==========================================================================\n   Tab 1: Intraday Monitor\n   ========================================================================== */\n.ashare-hh-root .hh-table-wrap {\n  background: var(--hh-surface);\n  border: 1.5px solid var(--hh-stroke);\n  border-radius: 12px;\n  overflow-x: auto;\n  box-shadow: 2px 2px 0 var(--hh-shadow-soft);\n}\n\n.ashare-hh-root .hh-table {\n  width: 100%;\n  border-collapse: collapse;\n  font-size: 13px;\n}\n\n.ashare-hh-root .hh-table th {\n  text-align: left;\n  padding: 10px 14px;\n  background: var(--hh-surface-alt);\n  color: var(--hh-headline);\n  font-size: 12px;\n  font-weight: 800;\n  border-bottom: 1.5px solid var(--hh-stroke);\n  white-space: nowrap;\n}\n\n.ashare-hh-root .hh-table td {\n  padding: 10px 14px;\n  border-bottom: 1px solid var(--hh-stroke-soft);\n  color: var(--hh-paragraph);\n  vertical-align: middle;\n}\n\n.ashare-hh-root .hh-table tr:last-child td {\n  border-bottom: none;\n}\n\n.ashare-hh-root .hh-table tbody tr:hover td {\n  background: var(--hh-bg);\n}\n\n.ashare-hh-root .hh-change-badge {\n  display: inline-flex;\n  align-items: center;\n  padding: 2px 8px;\n  border-radius: 6px;\n  font-size: 12px;\n  font-weight: 800;\n}\n\n.ashare-hh-root .hh-change-badge.is-up {\n  background: var(--hh-up-bg);\n  color: var(--hh-up);\n}\n\n.ashare-hh-root .hh-change-badge.is-down {\n  background: var(--hh-down-bg);\n  color: var(--hh-down);\n}\n\n/* ==========================================================================\n   Tab 3: 15-Day Evolution (Heatmap + Date Track)\n   ========================================================================== */\n.ashare-hh-root .hh-evo-grid {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));\n  gap: 16px;\n}\n\n.ashare-hh-root .hh-heat-list {\n  display: flex;\n  flex-direction: column;\n  gap: 12px;\n}\n\n.ashare-hh-root .hh-heat-row {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 10px;\n}\n\n.ashare-hh-root .hh-heat-label {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  min-width: 0;\n  flex: 1;\n}\n\n.ashare-hh-root .hh-heat-name {\n  font-weight: 700;\n  color: var(--hh-headline);\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n\n.ashare-hh-root .hh-heat-squares {\n  display: inline-flex;\n  align-items: center;\n  gap: 3px;\n  flex-shrink: 0;\n}\n\n.ashare-hh-root .hh-heat-sq {\n  width: 11px;\n  height: 11px;\n  border-radius: 3px;\n  background: var(--hh-surface-alt);\n  border: 1px solid var(--hh-stroke-soft);\n  transition: transform var(--hh-dur-fast) ease;\n}\n\n.ashare-hh-root .hh-heat-sq.is-hit {\n  background: var(--hh-up);\n  border-color: var(--hh-stroke);\n}\n\n.ashare-hh-root .hh-heat-sq.is-hit-top {\n  background: var(--hh-button);\n  border-color: var(--hh-stroke);\n}\n\n.ashare-hh-root .hh-heat-sq:hover {\n  transform: scale(1.28);\n}\n\n.ashare-hh-root .hh-repeat-list {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 8px;\n}\n\n.ashare-hh-root .hh-repeat-chip {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  padding: 6px 10px;\n  border-radius: 10px;\n  background: var(--hh-bg);\n  border: 1.5px solid var(--hh-stroke);\n  cursor: pointer;\n}\n\n.ashare-hh-root .hh-repeat-count {\n  padding: 1px 6px;\n  border-radius: 999px;\n  background: var(--hh-secondary);\n  border: 1px solid var(--hh-stroke);\n  color: var(--hh-headline);\n  font-size: 11px;\n  font-weight: 800;\n}\n\n/* Horizontal Date Capsule Track */\n.ashare-hh-root .hh-date-track {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  overflow-x: auto;\n  padding: 4px 2px 8px;\n  scrollbar-width: thin;\n}\n\n.ashare-hh-root .hh-date-pill {\n  appearance: none;\n  flex-shrink: 0;\n  font-family: var(--hh-font-mono);\n  font-variant-numeric: tabular-nums;\n  font-size: 12.5px;\n  font-weight: 700;\n  padding: 7px 14px;\n  border-radius: 999px;\n  border: 1.5px solid var(--hh-stroke);\n  background: var(--hh-surface);\n  color: var(--hh-headline);\n  cursor: pointer;\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n}\n\n.ashare-hh-root .hh-date-pill.is-active {\n  background: var(--hh-button);\n  color: var(--hh-button-text);\n  box-shadow: 2.5px 2.5px 0 var(--hh-stroke);\n}\n\n/* ==========================================================================\n   Empty State & Loading Skeleton (Module F)\n   ========================================================================== */\n.ashare-hh-root .hh-empty {\n  background: var(--hh-surface);\n  border: 1.5px dashed var(--hh-stroke-soft);\n  border-radius: 14px;\n  padding: 36px 20px;\n  text-align: center;\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  gap: 10px;\n}\n\n.ashare-hh-root .hh-empty-icon {\n  width: 44px;\n  height: 44px;\n  border-radius: 12px;\n  background: var(--hh-surface-alt);\n  border: 1.5px solid var(--hh-stroke);\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  color: var(--hh-headline);\n}\n\n.ashare-hh-root .hh-empty-title {\n  margin: 0;\n  font-size: 15px;\n  font-weight: 800;\n  color: var(--hh-headline);\n}\n\n.ashare-hh-root .hh-empty-desc {\n  margin: 0;\n  max-width: 420px;\n  font-size: 13px;\n  color: var(--hh-muted);\n}\n\n.ashare-hh-root .hh-skeleton-grid {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));\n  gap: 16px;\n}\n\n.ashare-hh-root .hh-skeleton-card {\n  background: var(--hh-surface);\n  border: 1.5px solid var(--hh-stroke-soft);\n  border-radius: 12px;\n  padding: 16px;\n  display: flex;\n  flex-direction: column;\n  gap: 10px;\n}\n\n.ashare-hh-root .hh-skeleton-line {\n  height: 12px;\n  border-radius: 6px;\n  background: var(--hh-surface-alt);\n  animation: hh-shimmer 1.35s ease-in-out infinite;\n}\n\n/* ==========================================================================\n   Non-blocking Toast Notification (Module E)\n   ========================================================================== */\n.ashare-hh-root .hh-toast-stack {\n  position: fixed;\n  right: 20px;\n  bottom: 20px;\n  z-index: 9999;\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n  pointer-events: none;\n}\n\n.ashare-hh-root .hh-toast {\n  pointer-events: auto;\n  display: inline-flex;\n  align-items: center;\n  gap: 8px;\n  padding: 10px 14px;\n  border-radius: 10px;\n  background: var(--hh-surface);\n  border: 1.5px solid var(--hh-stroke);\n  box-shadow: 3px 3px 0 var(--hh-stroke);\n  color: var(--hh-headline);\n  font-size: 12.5px;\n  font-weight: 700;\n  animation: hh-toast-in 200ms var(--hh-ease-out) both;\n}\n\n.ashare-hh-root .hh-toast-dot {\n  width: 8px;\n  height: 8px;\n  border-radius: 50%;\n  border: 1px solid var(--hh-stroke);\n  background: var(--hh-down);\n  flex-shrink: 0;\n}\n\n.ashare-hh-root .hh-toast.is-warn .hh-toast-dot {\n  background: var(--hh-button);\n}\n\n.ashare-hh-root .hh-toast.is-error .hh-toast-dot {\n  background: var(--hh-up);\n}\n\n/* ==========================================================================\n   Responsive & Reduced Motion Fallback\n   ========================================================================== */\n@media (max-width: 680px) {\n  .ashare-hh-root .hh-header {\n    padding: 10px 14px;\n  }\n  .ashare-hh-root .hh-main {\n    padding: 14px;\n  }\n  .ashare-hh-root .hh-stock-grid {\n    grid-template-columns: 1fr;\n  }\n}\n\n@media (prefers-reduced-motion: reduce) {\n  .ashare-hh-root *,\n  .ashare-hh-root *::before,\n  .ashare-hh-root *::after {\n    animation-duration: 0.01ms !important;\n    animation-iteration-count: 1 !important;\n    transition-duration: 0.01ms !important;\n  }\n}\n"

    // ---------------- Happy Hues V2.0 UI 模块（内联，源：src/ashare-happyhues-ui.js） ----------------
    /**
     * DSH A-Share Review Plugin — Happy Hues Editorial UI Renderer (V2.0)
     * Zero external dependencies. Drop-in ES Module for DSH client.js.
     *
     * Usage inside DSH client.js:
     *   import { mountAsharePanel } from './ashare-happyhues-ui.js';
     *   const instance = mountAsharePanel(containerEl, {
     *     apiBase: '/ashare/api',
     *     endpoints: {
     *       health: '/ashare/api/health',
     *       intraday: '/ashare/api/intraday',
     *       sectors: '/ashare/api/postmarket/sectors',
     *       top10: '/ashare/api/postmarket/top10',
     *       history: '/ashare/api/history',
     *     },
     *     // Optional: override fetchers directly if your host uses custom RPC
     *     fetchers: { ... }
     *   });
     *   // On unmount/hot-reload: instance.destroy();
     */

    const THEMES = [
      { id: 'warm-paper', label: '暖纸蓝墨', dot: '#fef6e4', accent: '#ff8e3c' },
      { id: 'pure-coral', label: '纯净珊瑚', dot: '#f4effc', accent: '#ff6e6c' },
      { id: 'soft-gray',  label: '柔灰暖橙', dot: '#eff0f3', accent: '#0d0d0d' },
    ];

    const ICONS = {
      chart: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="m7 14 4-4 4 3 5-6"/></svg>`,
      refresh: `<svg class="hh-icon-refresh" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/></svg>`,
      copy: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
      check: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`,
      chevron: `<svg class="hh-chevron" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>`,
      empty: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18"/><path d="M8 15h4"/></svg>`,
      inflow: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>`,
      outflow: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14"/><path d="m19 12-7 7-7-7"/></svg>`,
      flame: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4"/></svg>`,
    };

    function escapeHtml(val) {
      return String(val ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    function toNum(v, fallback = 0) {
      if (typeof v === 'number' && !Number.isNaN(v)) return v;
      if (typeof v === 'string') {
        const cleaned = v.replace(/[%,亿万元+\s]/g, '');
        const n = parseFloat(cleaned);
        return Number.isNaN(n) ? fallback : n;
      }
      return fallback;
    }

    function formatSignedPct(val) {
      const n = toNum(val, null);
      if (n === null) return String(val || '--');
      const sign = n > 0 ? '+' : '';
      return `${sign}${n.toFixed(2)}%`;
    }

    function formatFlow(val) {
      if (typeof val === 'string' && /[亿万]/.test(val)) return val;
      const n = toNum(val, null);
      if (n === null) return '--';
      const sign = n > 0 ? '+' : '';
      if (Math.abs(n) >= 1e8) return `${sign}${(n / 1e8).toFixed(2)}亿`;
      if (Math.abs(n) >= 1e4) return `${sign}${(n / 1e4).toFixed(0)}万`;
      return `${sign}${n.toFixed(2)}亿`;
    }

    /* ==========================================================================
       Data Normalizers (Tolerant to common backend field variants)
       ========================================================================== */
    function normalizeSectorItem(raw) {
      if (!raw || typeof raw !== 'object') return null;
      const name = raw.name || raw.sector || raw.sector_name || raw.board_name || raw['板块名称'] || '未知板块';
      const leader = raw.leader || raw.leader_stock || raw.top_stock || raw['领涨股'] || '';
      const flow = raw.net_inflow ?? raw.net_flow ?? raw.fund_flow ?? raw.flow ?? raw['净流入'] ?? null;
      const pct = raw.change_pct ?? raw.pct_chg ?? raw.gain ?? raw['涨跌幅'] ?? null;
      return { name, leader, flow, pct, raw };
    }

    function normalizeSectorsPayload(payload) {
      if (!payload || typeof payload !== 'object') {
        return { inflow: [], outflow: [], gainers: [], tradeDate: '' };
      }
      const src = payload.data || payload.sectors || payload;
      const inflow = (src.inflow || src.net_inflow_top5 || src.inflow_top5 || src.top_inflow || []).map(normalizeSectorItem).filter(Boolean);
      const outflow = (src.outflow || src.net_outflow_top5 || src.outflow_top5 || src.top_outflow || []).map(normalizeSectorItem).filter(Boolean);
      const gainers = (src.gainers || src.gain_top5 || src.pct_top5 || src.top_gainers || src.rise_top5 || []).map(normalizeSectorItem).filter(Boolean);
      const tradeDate = payload.trade_date || src.trade_date || '';
      return { inflow, outflow, gainers, tradeDate };
    }

    function normalizeStockItem(raw) {
      if (!raw || typeof raw !== 'object') return null;
      const code = String(raw.code || raw.symbol || raw.ts_code || raw.stock_code || '').replace(/\.(SZ|SH|BJ)$/i, '');
      const name = raw.name || raw.stock_name || '未命名';
      const pattern = raw.pattern || raw.pattern_type || raw.setup || raw.category || raw.tag || '入选标的';
      const score = toNum(raw.score ?? raw.total_score ?? raw.rating ?? 0, 0);
      const business = raw.main_business || raw.business_share || raw.zygc || raw.industry || '';
      const pct20d = raw.pct_20d ?? raw.change_20d ?? raw.gain_20d ?? raw.ret_20d ?? null;
      const turnover = raw.turnover ?? raw.turnover_rate ?? raw.hsl ?? null;
      const price = raw.price ?? raw.close ?? null;
      const changePct = raw.change_pct ?? raw.pct_chg ?? null;
      const reason = raw.ai_reason || raw.reason || raw.summary || raw.analysis || '';
      const tradeDate = raw.trade_date || '';
      return { code, name, pattern, score, business, pct20d, turnover, price, changePct, reason, tradeDate, raw };
    }

    function normalizeHistoryPayload(payload) {
      const rawList = Array.isArray(payload)
        ? payload
        : (payload?.days || payload?.history || payload?.records || payload?.data || []);
      return rawList
        .map((day) => {
          const tradeDate = day.trade_date || day.date || '';
          const sectors = normalizeSectorsPayload(day.sectors || day);
          const stocks = (day.top10 || day.stocks || day.picks || []).map(normalizeStockItem).filter(Boolean);
          return { tradeDate, sectors, stocks };
        })
        .filter((d) => d.tradeDate)
        .sort((a, b) => b.tradeDate.localeCompare(a.tradeDate));
    }

    function getPatternClass(pattern) {
      if (/主升|趋势|突破/.test(pattern)) return 'is-trend';
      if (/反抽|低吸|修复|回踩/.test(pattern)) return 'is-rebound';
      return 'is-other';
    }

    function hasRiskWarning(reason) {
      return /(流出前五|流出第一|冲突|止损|失效|偏热|警惕|风险)/.test(reason || '');
    }

    async function copyText(text) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return;
      }
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }

    /* ==========================================================================
       Main Mount Function
       ========================================================================== */
    function mountAsharePanel(container, options = {}) {
      if (!container) throw new Error('mountAsharePanel requires a valid DOM container');

      const apiBase = (options.apiBase || '/ashare/api').replace(/\/$/, '');
      const endpoints = {
        health: `${apiBase}/health`,
        intraday: `${apiBase}/intraday`,
        sectors: `${apiBase}/postmarket/sectors`,
        top10: `${apiBase}/postmarket/top10`,
        history: `${apiBase}/history?days=15`,
        ...(options.endpoints || {}),
      };

      const fetchJson = async (url) => {
        const res = await fetch(url, { headers: { Accept: 'application/json' } });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      };

      const fetchers = {
        health: () => fetchJson(endpoints.health),
        intraday: () => fetchJson(endpoints.intraday),
        sectors: () => fetchJson(endpoints.sectors),
        top10: () => fetchJson(endpoints.top10),
        history: () => fetchJson(endpoints.history),
        ...(options.fetchers || {}),
      };

      const savedTheme = (() => {
        try { return localStorage.getItem('ashare_hh_theme') || 'warm-paper'; }
        catch { return 'warm-paper'; }
      })();

      const state = {
        activeTab: options.initialTab || 'postmarket',
        theme: options.theme || savedTheme,
        loading: false,
        reviewing: false,
        health: { ok: false, ready: false, status: 'checking' },
        tradeDate: '',
        intraday: [],
        intradayUpdatedAt: '',
        sectors: { inflow: [], outflow: [], gainers: [] },
        stocks: [],
        history: [],
        selectedHistoryDate: '',
        filterPattern: '全部',
        sortBy: 'score',
        searchQuery: '',
        expandedCodes: new Set(),
      };

      // Root scaffold
      const root = document.createElement('div');
      root.className = 'ashare-hh-root';
      root.dataset.theme = state.theme;

      root.innerHTML = `
        <header class="hh-header">
          <div class="hh-brand">
            <span class="hh-logo-badge">${ICONS.chart}</span>
            <div class="hh-title-wrap">
              <h1 class="hh-title">A股量化复盘台</h1>
              <span class="hh-engine-status" data-ref="engine-status">
                <span class="hh-status-dot-wrap"><span class="hh-status-dot is-warn"></span></span>
                <span>引擎检测中...</span>
              </span>
            </div>
          </div>

          <nav class="hh-tabs" role="tablist" data-ref="tablist">
            <span class="hh-tab-glider" data-ref="glider"></span>
            <button class="hh-tab-btn" role="tab" data-tab="intraday" aria-selected="false">盘中监控</button>
            <button class="hh-tab-btn" role="tab" data-tab="postmarket" aria-selected="true">盘后复盘</button>
            <button class="hh-tab-btn" role="tab" data-tab="history" aria-selected="false">15日演变</button>
          </nav>

          <div class="hh-header-actions">
            <span class="hh-date-badge hh-mono" data-ref="trade-date">交易日 --</span>
            <div class="hh-theme-group" title="切换 Happy Hues 主题色板">
              ${THEMES.map(
                (t) => `<button type="button" class="hh-theme-dot ${t.id === state.theme ? 'is-active' : ''}" data-theme-pick="${t.id}" title="${t.label}" style="background: linear-gradient(135deg, ${t.dot} 50%, ${t.accent} 50%);"></button>`
              ).join('')}
            </div>
            <span class="hh-review-actions" data-ref="review-actions" style="display:inline-flex;gap:8px;align-items:center;">
              <button type="button" class="hh-btn hh-tactile" data-action="review" data-pool="300" title="扫描人气活跃池前 300 只并入库（约 20~40 秒）">人气股复盘</button>
              <button type="button" class="hh-btn hh-tactile" data-action="review" data-pool="1000" title="扫描人气活跃池前 1000 只并入库（约 3~6 分钟）">全量复盘</button>
            </span>
            <button type="button" class="hh-btn hh-btn-primary hh-tactile" data-action="refresh">
              ${ICONS.refresh}
              <span>刷新</span>
            </button>
          </div>
        </header>

        <main class="hh-main" data-ref="main"></main>
        <div class="hh-toast-stack" data-ref="toasts" aria-live="polite"></div>
      `;

      container.innerHTML = '';
      container.appendChild(root);

      const refs = {
        engineStatus: root.querySelector('[data-ref="engine-status"]'),
        tablist: root.querySelector('[data-ref="tablist"]'),
        glider: root.querySelector('[data-ref="glider"]'),
        tradeDate: root.querySelector('[data-ref="trade-date"]'),
        main: root.querySelector('[data-ref="main"]'),
        toasts: root.querySelector('[data-ref="toasts"]'),
        refreshBtn: root.querySelector('[data-action="refresh"]'),
        reviewActions: root.querySelector('[data-ref="review-actions"]'),
      };

      /* ------------------------------------------------------------------------
         Toast Notification (Module E)
         ------------------------------------------------------------------------ */
      function showToast(message, type = 'success') {
        const el = document.createElement('div');
        el.className = `hh-toast ${type === 'warn' ? 'is-warn' : type === 'error' ? 'is-error' : ''}`;
        el.innerHTML = `<span class="hh-toast-dot"></span><span>${escapeHtml(message)}</span>`;
        refs.toasts.appendChild(el);
        setTimeout(() => {
          el.style.opacity = '0';
          el.style.transform = 'translateY(6px)';
          el.style.transition = 'opacity 180ms ease, transform 180ms ease';
          setTimeout(() => el.remove(), 200);
        }, 2200);
      }

      /* ------------------------------------------------------------------------
         Sliding Pill Glider Position
         ------------------------------------------------------------------------ */
      function updateGlider() {
        const activeBtn = refs.tablist.querySelector(`.hh-tab-btn[data-tab="${state.activeTab}"]`);
        if (!activeBtn) return;
        refs.tablist.querySelectorAll('.hh-tab-btn').forEach((btn) => {
          btn.setAttribute('aria-selected', btn === activeBtn ? 'true' : 'false');
        });
        refs.glider.style.width = `${activeBtn.offsetWidth}px`;
        refs.glider.style.transform = `translateX(${activeBtn.offsetLeft}px)`;
      }

      const resizeObserver = typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => updateGlider())
        : null;
      if (resizeObserver) resizeObserver.observe(refs.tablist);

      /* ------------------------------------------------------------------------
         Header Status Renderer
         ------------------------------------------------------------------------ */
      function renderHeaderMeta() {
        const { ok, ready, status } = state.health;
        let dotCls = 'is-offline';
        let text = '引擎离线';
        if (ok && ready) {
          dotCls = 'is-online';
          text = '18910 引擎在线';
        } else if (ok) {
          dotCls = 'is-warn';
          text = `引擎状态: ${status || '启动中'}`;
        }
        refs.engineStatus.innerHTML = `
          <span class="hh-status-dot-wrap"><span class="hh-status-dot ${dotCls}"></span></span>
          <span>${escapeHtml(text)}</span>
        `;
        refs.tradeDate.textContent = `交易日 ${state.tradeDate || '--'}`;
        refs.refreshBtn.classList.toggle('is-loading', state.loading);
        // 复盘触发按钮只在「盘后复盘」Tab 显示
        if (refs.reviewActions) refs.reviewActions.style.display = state.activeTab === 'postmarket' ? '' : 'none';
      }

      /* ------------------------------------------------------------------------
         Reusable Render Blocks
         ------------------------------------------------------------------------ */
      function renderSkeleton() {
        return `
          <div class="hh-skeleton-grid">
            ${[0, 1, 2].map(() => `
              <div class="hh-skeleton-card">
                <div class="hh-skeleton-line" style="width: 45%; height: 15px;"></div>
                <div class="hh-skeleton-line" style="width: 90%;"></div>
                <div class="hh-skeleton-line" style="width: 75%;"></div>
                <div class="hh-skeleton-line" style="width: 60%;"></div>
              </div>
            `).join('')}
          </div>
        `;
      }

      function renderKpiStrip(sectors, stocks, dateStr) {
        const topInflow = sectors.inflow[0];
        const avgScore = stocks.length
          ? (stocks.reduce((acc, s) => acc + (s.score || 0), 0) / stocks.length).toFixed(1)
          : '--';
        const hotCount = stocks.filter((s) => toNum(s.turnover, 0) > 18).length;
        const trendCount = stocks.filter((s) => /主升|趋势/.test(s.pattern)).length;

        return `
          <section class="hh-kpi-grid">
            <article class="hh-kpi-card hh-stagger" style="--i:0; --kpi-accent: var(--hh-button);">
              <div class="hh-kpi-label"><span>当前复盘交易日</span><span>📅</span></div>
              <div class="hh-kpi-value hh-mono">${escapeHtml(dateStr || '--')}</div>
              <div class="hh-kpi-sub"><span>${state.history.length ? `已存档 ${state.history.length} 个交易日` : '最新收盘数据'}</span></div>
            </article>

            <article class="hh-kpi-card hh-stagger" style="--i:1; --kpi-accent: var(--hh-up);">
              <div class="hh-kpi-label"><span>精选入选标的</span><span>🎯</span></div>
              <div class="hh-kpi-value hh-mono">${stocks.length} <span style="font-size:13px;font-weight:700;color:var(--hh-muted);">/ 10</span></div>
              <div class="hh-kpi-sub"><span>主升趋势 ${trendCount} 只${hotCount ? ` · 偏热提醒 ${hotCount}` : ''}</span></div>
            </article>

            <article class="hh-kpi-card hh-stagger" style="--i:2; --kpi-accent: var(--hh-secondary);">
              <div class="hh-kpi-label"><span>资金净流入第一</span><span>🔥</span></div>
              <div class="hh-kpi-value">${escapeHtml(topInflow ? topInflow.name : '--')}</div>
              <div class="hh-kpi-sub hh-mono ${topInflow ? 'hh-val-up' : ''}">
                ${topInflow ? `${escapeHtml(formatFlow(topInflow.flow))}${topInflow.leader ? ` · ${escapeHtml(topInflow.leader)}` : ''}` : '暂无板块数据'}
              </div>
            </article>

            <article class="hh-kpi-card hh-stagger" style="--i:3; --kpi-accent: var(--hh-tertiary);">
              <div class="hh-kpi-label"><span>标的池综合均分</span><span>⚡</span></div>
              <div class="hh-kpi-value hh-mono">${avgScore}</div>
              <div class="hh-kpi-sub"><span>${stocks.length ? `最高 ${Math.max(...stocks.map((s) => s.score || 0)).toFixed(1)} 分` : '等待复盘入库'}</span></div>
            </article>
          </section>
        `;
      }

      function renderSectorCard(title, iconHtml, list, mode, staggerIdx) {
        const isDown = mode === 'outflow';
        const isGain = mode === 'gainers';
        const values = list.map((item) => Math.abs(toNum(isGain ? item.pct : item.flow, 0)));
        const maxVal = Math.max(...values, 1);

        const rowsHtml = list.length
          ? list.slice(0, 5).map((item, idx) => {
              const rawVal = isGain ? item.pct : item.flow;
              const pctWidth = Math.max(8, Math.round((Math.abs(toNum(rawVal, 0)) / maxVal) * 100));
              const valText = isGain ? formatSignedPct(rawVal) : formatFlow(rawVal);
              const colorCls = isDown ? 'hh-val-down' : 'hh-val-up';
              const barCls = isDown ? 'is-down' : 'is-up';
              return `
                <div class="hh-sector-row">
                  <div class="hh-sector-row-top">
                    <div class="hh-sector-name-group">
                      <span class="hh-rank-num hh-mono">${idx + 1}</span>
                      <span class="hh-sector-name" title="${escapeHtml(item.name)}">${escapeHtml(item.name)}</span>
                      ${item.leader ? `<span class="hh-leader-tag" title="领涨股: ${escapeHtml(item.leader)}">${escapeHtml(item.leader)}</span>` : ''}
                    </div>
                    <span class="hh-sector-val hh-mono ${colorCls}">${escapeHtml(valText)}</span>
                  </div>
                  <div class="hh-bar-track">
                    <div class="hh-bar-fill ${barCls}" style="width: ${pctWidth}%;"></div>
                  </div>
                </div>
              `;
            }).join('')
          : `<div style="padding:18px 0;text-align:center;color:var(--hh-muted);font-size:12.5px;">暂无数据</div>`;

        return `
          <article class="hh-card hh-stagger" style="--i:${staggerIdx};">
            <div class="hh-sector-card-head">
              <h3 class="hh-sector-card-title">${iconHtml}<span>${escapeHtml(title)}</span></h3>
              <span class="hh-count-pill hh-mono">TOP ${Math.min(list.length, 5)}</span>
            </div>
            <div class="hh-sector-list">${rowsHtml}</div>
          </article>
        `;
      }

      function renderStockCards(stocks, withToolbar = true) {
        const patterns = ['全部', ...Array.from(new Set(stocks.map((s) => s.pattern).filter(Boolean)))];
        if (!patterns.includes(state.filterPattern)) state.filterPattern = '全部';

        let filtered = stocks.slice();
        if (withToolbar) {
          if (state.filterPattern !== '全部') {
            filtered = filtered.filter((s) => s.pattern === state.filterPattern);
          }
          if (state.searchQuery.trim()) {
            const q = state.searchQuery.trim().toLowerCase();
            filtered = filtered.filter((s) =>
              (s.name || '').toLowerCase().includes(q) ||
              (s.code || '').toLowerCase().includes(q) ||
              (s.business || '').toLowerCase().includes(q) ||
              (s.reason || '').toLowerCase().includes(q)
            );
          }
          filtered.sort((a, b) => {
            if (state.sortBy === 'pct20d') return toNum(b.pct20d, -999) - toNum(a.pct20d, -999);
            if (state.sortBy === 'turnover') return toNum(b.turnover, -1) - toNum(a.turnover, -1);
            return (b.score || 0) - (a.score || 0);
          });
        }

        const toolbarHtml = withToolbar ? `
          <div class="hh-toolbar">
            <div class="hh-pill-group" role="group" aria-label="形态筛选">
              ${patterns.map((p) => `
                <button type="button" class="hh-filter-pill ${state.filterPattern === p ? 'is-active' : ''}" data-filter-pattern="${escapeHtml(p)}">
                  ${escapeHtml(p)}
                </button>
              `).join('')}
            </div>
            <div class="hh-toolbar-right">
              <input type="search" class="hh-search-input" data-ref="stock-search" value="${escapeHtml(state.searchQuery)}" placeholder="搜索代码 / 主营 / 关键词" />
              <select class="hh-sort-select" data-ref="stock-sort" aria-label="排序方式">
                <option value="score" ${state.sortBy === 'score' ? 'selected' : ''}>按综合评分</option>
                <option value="pct20d" ${state.sortBy === 'pct20d' ? 'selected' : ''}>按 20日涨幅</option>
                <option value="turnover" ${state.sortBy === 'turnover' ? 'selected' : ''}>按换手率</option>
              </select>
            </div>
          </div>
        ` : '';

        if (!filtered.length) {
          return `
            ${toolbarHtml}
            <div class="hh-empty">
              <span class="hh-empty-icon">${ICONS.empty}</span>
              <h4 class="hh-empty-title">${stocks.length ? '当前筛选条件下无匹配标的' : '暂无当日精选标的存档'}</h4>
              <p class="hh-empty-desc">${stocks.length ? '尝试切换形态胶囊或清空搜索关键词。' : '可在 DSH 对话框调用 ashare_postmarket_review 并保存 Top 10 后点击右上角刷新。'}</p>
            </div>
          `;
        }

        const cardsHtml = filtered.map((s, idx) => {
          const turnoverVal = toNum(s.turnover, null);
          const isHotTurnover = turnoverVal !== null && turnoverVal > 18;
          const pct20Val = toNum(s.pct20d, null);
          const conflict = hasRiskWarning(s.reason);
          const isLongReason = (s.reason || '').length > 68;
          const isOpen = state.expandedCodes.has(s.code);

          return `
            <article class="hh-stock-card hh-tactile hh-stagger" style="--i:${idx};">
              <div class="hh-stock-head">
                <div class="hh-stock-ident">
                  <span class="hh-stock-name">${escapeHtml(s.name)}</span>
                  <button type="button" class="hh-code-copy hh-mono" data-copy-code="${escapeHtml(s.code)}" title="点击复制股票代码">
                    <span>${escapeHtml(s.code)}</span>
                    <span data-copy-icon>${ICONS.copy}</span>
                  </button>
                  <span class="hh-pattern-pill ${getPatternClass(s.pattern)}">${escapeHtml(s.pattern)}</span>
                </div>
                <div class="hh-score-badge hh-mono" title="综合形态评分">
                  <span class="hh-score-val">${s.score ? Number(s.score).toFixed(s.score % 1 === 0 ? 0 : 1) : '--'}</span>
                  <span class="hh-score-lbl">SCORE</span>
                </div>
              </div>

              <div class="hh-metrics-row">
                ${s.business ? `<span class="hh-metric-chip"><span>主营</span><strong>${escapeHtml(s.business)}</strong></span>` : ''}
                ${pct20Val !== null ? `<span class="hh-metric-chip ${pct20Val >= 0 ? 'is-up' : 'is-down'}"><span>20日</span><strong class="hh-mono">${escapeHtml(formatSignedPct(pct20Val))}</strong></span>` : ''}
                ${turnoverVal !== null ? `<span class="hh-metric-chip ${isHotTurnover ? 'is-warn' : ''}"><span>换手</span><strong class="hh-mono">${turnoverVal.toFixed(1)}%${isHotTurnover ? ' 偏热' : ''}</strong></span>` : ''}
                ${s.price !== null ? `<span class="hh-metric-chip"><span>收盘</span><strong class="hh-mono">${Number(s.price).toFixed(2)}</strong></span>` : ''}
              </div>

              <div class="hh-reason-box ${conflict ? 'has-conflict' : ''}">
                <p class="hh-reason-preview ${isLongReason && !isOpen ? 'is-clamped' : ''}">
                  ${escapeHtml(s.reason || '暂无策略观察记录')}
                </p>
                ${isLongReason ? `
                  <div class="hh-collapse" data-open="${isOpen ? 'true' : 'false'}" data-collapse-for="${escapeHtml(s.code)}">
                    <div class="hh-collapse-inner">
                      <div class="hh-reason-extra">${escapeHtml(s.reason)}</div>
                    </div>
                  </div>
                  <button type="button" class="hh-accordion-btn" data-toggle-reason="${escapeHtml(s.code)}" aria-expanded="${isOpen ? 'true' : 'false'}">
                    <span>${isOpen ? '收起完整策略' : '展开完整观察位与理由'}</span>
                    ${ICONS.chevron}
                  </button>
                ` : ''}
              </div>
            </article>
          `;
        }).join('');

        return `${toolbarHtml}<div class="hh-stock-grid">${cardsHtml}</div>`;
      }

      /* ------------------------------------------------------------------------
         Tab Views
         ------------------------------------------------------------------------ */
      function renderIntradayTab() {
        const items = state.intraday;
        if (!items.length) {
          return `
            <section class="hh-section hh-stagger" style="--i:0;">
              <div class="hh-section-head">
                <h2 class="hh-section-title">盘中实时监控</h2>
                <span class="hh-count-pill hh-mono">${state.intradayUpdatedAt ? `更新于 ${state.intradayUpdatedAt}` : '非交易时段 / 待触发'}</span>
              </div>
              <div class="hh-empty">
                <span class="hh-empty-icon">${ICONS.empty}</span>
                <h4 class="hh-empty-title">当前暂无盘中异动数据</h4>
                <p class="hh-empty-desc">A 股交易时段（09:30–11:30 / 13:00–15:00）点击下方刷新或通过 DSH 触发盘中监控，将自动展示实时强弱与换手预警。</p>
                <button type="button" class="hh-btn hh-btn-primary hh-tactile" data-action="refresh">立即拉取盘中快照</button>
              </div>
            </section>
          `;
        }

        return `
          <section class="hh-section hh-stagger" style="--i:0;">
            <div class="hh-section-head">
              <h2 class="hh-section-title">盘中监控快照 <span class="hh-count-pill hh-mono">${items.length} 只</span></h2>
              <span class="hh-count-pill hh-mono">更新于 ${escapeHtml(state.intradayUpdatedAt || '--')}</span>
            </div>
            <div class="hh-table-wrap">
              <table class="hh-table">
                <thead>
                  <tr>
                    <th>标的</th>
                    <th>最新价</th>
                    <th>涨跌幅</th>
                    <th>换手率</th>
                    <th>信号 / 备注</th>
                  </tr>
                </thead>
                <tbody>
                  ${items.map((item) => {
                    const s = normalizeStockItem(item);
                    const chg = toNum(s.changePct, 0);
                    const turn = toNum(s.turnover, null);
                    return `
                      <tr>
                        <td>
                          <strong style="color:var(--hh-headline);margin-right:6px;">${escapeHtml(s.name)}</strong>
                          <button type="button" class="hh-code-copy hh-mono" data-copy-code="${escapeHtml(s.code)}">${escapeHtml(s.code)}</button>
                        </td>
                        <td class="hh-mono"><strong>${s.price !== null ? Number(s.price).toFixed(2) : '--'}</strong></td>
                        <td><span class="hh-change-badge hh-mono ${chg >= 0 ? 'is-up' : 'is-down'}">${escapeHtml(formatSignedPct(chg))}</span></td>
                        <td class="hh-mono">${turn !== null ? `${turn.toFixed(1)}%` : '--'}</td>
                        <td>${escapeHtml(s.reason || s.pattern || '--')}</td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          </section>
        `;
      }

      function renderPostmarketTab() {
        if (state.loading && !state.stocks.length && !state.sectors.inflow.length) {
          return renderSkeleton();
        }
        return `
          ${renderKpiStrip(state.sectors, state.stocks, state.tradeDate)}

          <section class="hh-section">
            <div class="hh-section-head">
              <h2 class="hh-section-title">板块资金与涨幅透视</h2>
              <span class="hh-count-pill">已自动过滤宽基噪音与 ST</span>
            </div>
            <div class="hh-sector-grid">
              ${renderSectorCard('主力净流入前五', ICONS.inflow, state.sectors.inflow, 'inflow', 0)}
              ${renderSectorCard('主力净流出前五', ICONS.outflow, state.sectors.outflow, 'outflow', 1)}
              ${renderSectorCard('板块涨幅前五', ICONS.flame, state.sectors.gainers, 'gainers', 2)}
            </div>
          </section>

          <section class="hh-section">
            <div class="hh-section-head">
              <h2 class="hh-section-title">当日精选标的 <span class="hh-count-pill hh-mono">${state.stocks.length} 只</span></h2>
            </div>
            ${renderStockCards(state.stocks, true)}
          </section>
        `;
      }

      function renderHistoryTab() {
        if (state.loading && !state.history.length) return renderSkeleton();

        if (!state.history.length) {
          return `
            <div class="hh-empty hh-stagger" style="--i:0;">
              <span class="hh-empty-icon">${ICONS.empty}</span>
              <h4 class="hh-empty-title">暂无 15 日复盘存档</h4>
              <p class="hh-empty-desc">完成首次盘后复盘并写入本地 SQLite 数据库后，这里会自动统计高频净流入主线板块与反复入选个股。</p>
              <button type="button" class="hh-btn hh-btn-primary hh-tactile" data-action="refresh">刷新历史存档</button>
            </div>
          `;
        }

        const daysAsc = state.history.slice(0, 15).reverse();
        const sectorFreq = new Map();
        const stockFreq = new Map();

        daysAsc.forEach((day) => {
          day.sectors.inflow.slice(0, 5).forEach((sec, rankIdx) => {
            if (!sectorFreq.has(sec.name)) sectorFreq.set(sec.name, { name: sec.name, count: 0, hits: {} });
            const rec = sectorFreq.get(sec.name);
            rec.count += 1;
            rec.hits[day.tradeDate] = rankIdx + 1;
          });
          day.stocks.forEach((st) => {
            if (!stockFreq.has(st.code)) {
              stockFreq.set(st.code, { code: st.code, name: st.name, count: 0, dates: [] });
            }
            const rec = stockFreq.get(st.code);
            rec.count += 1;
            rec.dates.push(day.tradeDate);
          });
        });

        const topSectors = Array.from(sectorFreq.values())
          .sort((a, b) => b.count - a.count)
          .slice(0, 5);

        const repeatStocks = Array.from(stockFreq.values())
          .sort((a, b) => b.count - a.count)
          .slice(0, 10);

        if (!state.selectedHistoryDate || !state.history.some((d) => d.tradeDate === state.selectedHistoryDate)) {
          state.selectedHistoryDate = state.history[0].tradeDate;
        }
        const activeDay = state.history.find((d) => d.tradeDate === state.selectedHistoryDate) || state.history[0];

        return `
          <section class="hh-evo-grid">
            <article class="hh-card hh-stagger" style="--i:0;">
              <div class="hh-sector-card-head">
                <h3 class="hh-sector-card-title">${ICONS.flame}<span>近 ${daysAsc.length} 日高频净流入主线</span></h3>
                <span class="hh-count-pill">左旧 → 右新</span>
              </div>
              <div class="hh-heat-list">
                ${topSectors.length ? topSectors.map((sec) => `
                  <div class="hh-heat-row">
                    <div class="hh-heat-label">
                      <span class="hh-heat-name" title="${escapeHtml(sec.name)}">${escapeHtml(sec.name)}</span>
                      <span class="hh-count-pill hh-mono">${sec.count}天</span>
                    </div>
                    <div class="hh-heat-squares">
                      ${daysAsc.map((d) => {
                        const rank = sec.hits[d.tradeDate];
                        const cls = rank === 1 ? 'is-hit-top' : rank ? 'is-hit' : '';
                        const tip = rank ? `${d.tradeDate}: 净流入第 ${rank}` : `${d.tradeDate}: 未进前五`;
                        return `<span class="hh-heat-sq ${cls}" title="${escapeHtml(tip)}"></span>`;
                      }).join('')}
                    </div>
                  </div>
                `).join('') : '<div style="color:var(--hh-muted);font-size:12.5px;">等待更多交易日积累</div>'}
              </div>
            </article>

            <article class="hh-card hh-stagger" style="--i:1;">
              <div class="hh-sector-card-head">
                <h3 class="hh-sector-card-title">${ICONS.chart}<span>高频入选标的追踪</span></h3>
                <span class="hh-count-pill hh-mono">共 ${stockFreq.size} 只去重</span>
              </div>
              <div class="hh-repeat-list">
                ${repeatStocks.length ? repeatStocks.map((st) => `
                  <button type="button" class="hh-repeat-chip hh-tactile" data-copy-code="${escapeHtml(st.code)}" title="入选日期: ${escapeHtml(st.dates.join(', '))}（点击复制代码）">
                    <strong style="color:var(--hh-headline);">${escapeHtml(st.name)}</strong>
                    <span class="hh-mono" style="font-size:11.5px;color:var(--hh-muted);">${escapeHtml(st.code)}</span>
                    <span class="hh-repeat-count hh-mono">${st.count}次</span>
                  </button>
                `).join('') : '<div style="color:var(--hh-muted);font-size:12.5px;">暂无入选标的记录</div>'}
              </div>
            </article>
          </section>

          <section class="hh-section">
            <div class="hh-section-head">
              <h2 class="hh-section-title">按交易日回溯快照</h2>
              <span class="hh-count-pill hh-mono">当前查看 ${escapeHtml(activeDay.tradeDate)}</span>
            </div>
            <div class="hh-date-track" role="listbox" aria-label="交易日选择">
              ${state.history.slice(0, 15).map((d) => `
                <button type="button" class="hh-date-pill hh-tactile ${d.tradeDate === activeDay.tradeDate ? 'is-active' : ''}" data-pick-date="${escapeHtml(d.tradeDate)}">
                  <span>${escapeHtml(d.tradeDate.slice(5))}</span>
                  <span style="opacity:0.7;font-size:11px;">(${d.stocks.length})</span>
                </button>
              `).join('')}
            </div>
          </section>

          <section class="hh-section">
            <div class="hh-sector-grid">
              ${renderSectorCard(`${activeDay.tradeDate.slice(5)} 净流入前五`, ICONS.inflow, activeDay.sectors.inflow, 'inflow', 0)}
              ${renderSectorCard(`${activeDay.tradeDate.slice(5)} 净流出前五`, ICONS.outflow, activeDay.sectors.outflow, 'outflow', 1)}
              ${renderSectorCard(`${activeDay.tradeDate.slice(5)} 涨幅前五`, ICONS.flame, activeDay.sectors.gainers, 'gainers', 2)}
            </div>
          </section>

          <section class="hh-section">
            <div class="hh-section-head">
              <h2 class="hh-section-title">${escapeHtml(activeDay.tradeDate)} 入选标的 <span class="hh-count-pill hh-mono">${activeDay.stocks.length} 只</span></h2>
            </div>
            ${renderStockCards(activeDay.stocks, false)}
          </section>
        `;
      }

      function renderMain() {
        renderHeaderMeta();
        if (state.activeTab === 'intraday') {
          refs.main.innerHTML = renderIntradayTab();
        } else if (state.activeTab === 'history') {
          refs.main.innerHTML = renderHistoryTab();
        } else {
          refs.main.innerHTML = renderPostmarketTab();
        }
        requestAnimationFrame(() => updateGlider());
      }

      /* ------------------------------------------------------------------------
         Data Loading Pipeline
         ------------------------------------------------------------------------ */
      async function loadAll(silent = false) {
        state.loading = true;
        renderHeaderMeta();

        const [healthRes, sectorsRes, top10Res, historyRes, intradayRes] = await Promise.allSettled([
          fetchers.health(),
          fetchers.sectors(),
          fetchers.top10(),
          fetchers.history(),
          state.activeTab === 'intraday' ? fetchers.intraday() : Promise.resolve(null),
        ]);

        if (healthRes.status === 'fulfilled' && healthRes.value) {
          state.health = {
            ok: Boolean(healthRes.value.ok ?? true),
            ready: Boolean(healthRes.value.ready ?? (healthRes.value.status === 'ready' || healthRes.value.status === 'ok')),
            status: healthRes.value.status || 'ok',
          };
        } else {
          state.health = { ok: false, ready: false, status: 'offline' };
        }

        if (sectorsRes.status === 'fulfilled' && sectorsRes.value) {
          const parsed = normalizeSectorsPayload(sectorsRes.value);
          state.sectors = parsed;
          if (parsed.tradeDate) state.tradeDate = parsed.tradeDate;
        }

        if (top10Res.status === 'fulfilled' && top10Res.value) {
          const rawArr = Array.isArray(top10Res.value)
            ? top10Res.value
            : (top10Res.value.stocks || top10Res.value.top10 || top10Res.value.data || []);
          state.stocks = rawArr.map(normalizeStockItem).filter(Boolean);
          const td = top10Res.value.trade_date || state.stocks[0]?.tradeDate;
          if (td) state.tradeDate = td;
        }

        if (historyRes.status === 'fulfilled' && historyRes.value) {
          state.history = normalizeHistoryPayload(historyRes.value);
          if (!state.tradeDate && state.history[0]?.tradeDate) {
            state.tradeDate = state.history[0].tradeDate;
          }
          // Fallback: if postmarket endpoint was empty, populate from latest archived day
          if (!state.stocks.length && state.history[0]?.stocks?.length) {
            state.stocks = state.history[0].stocks;
          }
          if (!state.sectors.inflow.length && state.history[0]?.sectors?.inflow?.length) {
            state.sectors = state.history[0].sectors;
          }
        }

        if (intradayRes.status === 'fulfilled' && intradayRes.value) {
          const arr = Array.isArray(intradayRes.value)
            ? intradayRes.value
            : (intradayRes.value.items || intradayRes.value.stocks || intradayRes.value.data || []);
          state.intraday = arr;
          state.intradayUpdatedAt = new Date().toLocaleTimeString('zh-CN', { hour12: false });
        }

        state.loading = false;
        renderMain();
        if (!silent) {
          showToast(state.health.ok ? '数据已刷新至最新状态' : '引擎暂未就绪，已展示缓存/存档数据', state.health.ok ? 'success' : 'warn');
        }
      }

      /* ------------------------------------------------------------------------
         Event Delegation
         ------------------------------------------------------------------------ */
      function handleClick(e) {
        const tabBtn = e.target.closest('[data-tab]');
        if (tabBtn) {
          const next = tabBtn.dataset.tab;
          if (next !== state.activeTab) {
            state.activeTab = next;
            renderMain();
            if (next === 'intraday' && !state.intraday.length) {
              loadAll(true);
            }
          }
          return;
        }

        const themeBtn = e.target.closest('[data-theme-pick]');
        if (themeBtn) {
          const nextTheme = themeBtn.dataset.themePick;
          state.theme = nextTheme;
          root.dataset.theme = nextTheme;
          root.querySelectorAll('[data-theme-pick]').forEach((b) => {
            b.classList.toggle('is-active', b.dataset.themePick === nextTheme);
          });
          try { localStorage.setItem('ashare_hh_theme', nextTheme); } catch {}
          const label = THEMES.find((t) => t.id === nextTheme)?.label || nextTheme;
          showToast(`已切换主题：${label}`);
          return;
        }

        if (e.target.closest('[data-action="refresh"]')) {
          loadAll(false);
          return;
        }

        const reviewBtn = e.target.closest('[data-action="review"]');
        if (reviewBtn) {
          if (state.reviewing) {
            showToast('上一次复盘还在跑，稍等一下', 'warn');
            return;
          }
          const runReview = fetchers.review;
          if (typeof runReview !== 'function') {
            showToast('当前宿主未提供复盘触发接口', 'warn');
            return;
          }
          const pool = Number(reviewBtn.dataset.pool || 300);
          const label = pool >= 1000 ? '全量复盘(人气1000)' : `人气股复盘(前${pool})`;
          state.reviewing = true;
          reviewBtn.classList.add('is-loading');
          reviewBtn.setAttribute('disabled', 'disabled');
          showToast(`${label}进行中，请稍候…`, 'warn');
          Promise.resolve()
            .then(() => runReview(pool))
            .then(() => loadAll(true))
            .then(() => showToast(`${label}完成，数据已刷新`, 'success'))
            .catch((err) => showToast(`${label}失败：${err && err.message ? err.message : err}`, 'error'))
            .finally(() => {
              state.reviewing = false;
              reviewBtn.classList.remove('is-loading');
              reviewBtn.removeAttribute('disabled');
            });
          return;
        }

        const filterBtn = e.target.closest('[data-filter-pattern]');
        if (filterBtn) {
          state.filterPattern = filterBtn.dataset.filterPattern;
          renderMain();
          return;
        }

        const dateBtn = e.target.closest('[data-pick-date]');
        if (dateBtn) {
          state.selectedHistoryDate = dateBtn.dataset.pickDate;
          renderMain();
          return;
        }

        const copyBtn = e.target.closest('[data-copy-code]');
        if (copyBtn) {
          const code = copyBtn.dataset.copyCode;
          copyText(code).then(() => {
            copyBtn.classList.add('is-copied');
            const iconSlot = copyBtn.querySelector('[data-copy-icon]');
            if (iconSlot) iconSlot.innerHTML = ICONS.check;
            showToast(`已复制代码 ${code}`);
            setTimeout(() => {
              copyBtn.classList.remove('is-copied');
              if (iconSlot) iconSlot.innerHTML = ICONS.copy;
            }, 1200);
          }).catch(() => {
            showToast('复制失败，请手动选中复制', 'error');
          });
          return;
        }

        const toggleBtn = e.target.closest('[data-toggle-reason]');
        if (toggleBtn) {
          const code = toggleBtn.dataset.toggleReason;
          const isOpen = state.expandedCodes.has(code);
          if (isOpen) state.expandedCodes.delete(code);
          else state.expandedCodes.add(code);

          const collapseEl = root.querySelector(`[data-collapse-for="${CSS.escape(code)}"]`);
          const previewEl = toggleBtn.parentElement?.querySelector('.hh-reason-preview');
          if (collapseEl) {
            collapseEl.dataset.open = isOpen ? 'false' : 'true';
            toggleBtn.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
            const span = toggleBtn.querySelector('span');
            if (span) span.textContent = isOpen ? '展开完整观察位与理由' : '收起完整策略';
            if (previewEl) previewEl.style.display = isOpen ? '' : 'none';
          }
          return;
        }
      }

      function handleInput(e) {
        if (e.target.matches('[data-ref="stock-search"]')) {
          state.searchQuery = e.target.value;
          const caret = e.target.selectionStart;
          renderMain();
          const inputEl = root.querySelector('[data-ref="stock-search"]');
          if (inputEl) {
            inputEl.focus();
            inputEl.setSelectionRange(caret, caret);
          }
        }
      }

      function handleChange(e) {
        if (e.target.matches('[data-ref="stock-sort"]')) {
          state.sortBy = e.target.value;
          renderMain();
        }
      }

      root.addEventListener('click', handleClick);
      root.addEventListener('input', handleInput);
      root.addEventListener('change', handleChange);

      // Initial render & load
      renderMain();
      loadAll(true);

      return {
        reload: () => loadAll(false),
        setTheme: (themeId) => {
          state.theme = themeId;
          root.dataset.theme = themeId;
        },
        destroy: () => {
          if (resizeObserver) resizeObserver.disconnect();
          root.removeEventListener('click', handleClick);
          root.removeEventListener('input', handleInput);
          root.removeEventListener('change', handleChange);
          root.remove();
        },
      };
    }

    // ---------------- 接口适配（把本插件真实接口映射到 mountAsharePanel 的 fetchers） ----------------
    const getJson = (url) =>
      fetch(url, { cache: 'no-store', headers: { Accept: 'application/json' } }).then((r) => {
        if (!r.ok) throw new Error('HTTP ' + r.status)
        return r.json()
      })

    const postJson = (path, body) =>
      fetch(API + path, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body || {}),
      }).then((r) => r.json())

    // 我们的字段 → UI normalize 期望的字段
    const mapSector = (s) => ({
      name: s.sector_name,
      leader: s.leader_name || '',
      net_inflow: s.net_inflow_yi,
      change_pct: s.change_pct,
      rank: s.rank,
    })
    const mapPick = (x) => ({
      code: x.stock_code,
      name: x.stock_name,
      pattern: x.pattern_type,
      reason: x.ai_reason || '',
      trade_date: x.trade_date,
    })

    // POST /ashare/api/postmarket/sectors → { inflow_top5, outflow_top5, gain_top5 }
    const fetchSectors = async () => {
      const r = await postJson('/postmarket/sectors')
      if (r.ok === false) throw new Error(r.message || 'sectors failed')
      return {
        trade_date: r.trade_date || '',
        inflow_top5: (r.inflow_top5 || []).map(mapSector),
        outflow_top5: (r.outflow_top5 || []).map(mapSector),
        gain_top5: (r.gain_top5 || []).map(mapSector),
      }
    }

    // 后端没有单独的 /postmarket/top10：从 GET /ashare/api/history/15d 的 top10_history 里拆出最新交易日
    const fetchHistoryRaw = async () => {
      const r = await getJson(API + '/history/15d?days=15')
      if (r.ok === false) throw new Error(r.message || 'history failed')
      return r
    }

    const fetchTop10 = async () => {
      const r = await fetchHistoryRaw()
      const dates = (r.dates || []).slice().sort().reverse()
      const latest = dates[0] || ''
      const rows = (r.top10_history || []).filter((x) => !latest || x.trade_date === latest)
      return { trade_date: latest, stocks: rows.map(mapPick) }
    }

    // 15 日演变：用 /history/15d 按 trade_date 分组；板块快照只有最新一日（/postmarket/sectors）可附，
    // 其余日期 sectors 留空（后端暂未提供逐日板块历史）。
    const fetchHistory = async () => {
      const r = await fetchHistoryRaw()
      const dates = (r.dates || []).slice().sort().reverse()
      const byDate = {}
      for (const x of r.top10_history || []) {
        if (!byDate[x.trade_date]) byDate[x.trade_date] = []
        byDate[x.trade_date].push(mapPick(x))
      }
      let latestSectors = { inflow: [], outflow: [], gainers: [] }
      try {
        const s = await fetchSectors()
        latestSectors = { inflow: s.inflow_top5, outflow: s.outflow_top5, gainers: s.gain_top5 }
      } catch (e) {}
      return {
        days: dates.map((d, i) => ({
          trade_date: d,
          sectors: i === 0 ? latestSectors : { inflow: [], outflow: [], gainers: [] },
          top10: byDate[d] || [],
        })),
      }
    }

    // POST /ashare/api/intraday/scan → 候选股映射成盘中监控表（最新价/涨跌幅/换手率/信号）
    const fetchIntraday = async () => {
      const r = await postJson('/intraday/scan?pool_size=300&deep_limit=8&allow_kc=false')
      if (r.ok === false) throw new Error(r.message || 'intraday scan failed')
      const items = (r.candidates || []).map((c) => {
        const tags = (c.tick_tags || []).slice()
        const signal = (tags.length ? tags.join(' / ') : '无异常标签') + ' · 分笔' + (c.tick_score ?? '-') + (c.risk_veto ? ' · 风控预警(禁止追高)' : '')
        return {
          code: c.code,
          name: c.name,
          price: c.price,
          change_pct: c.change_pct,
          turnover: c.turnover_rate,
          pattern: signal,
          reason: signal,
        }
      })
      return { items, scan_time: r.scan_time }
    }

    // POST /ashare/api/postmarket/review?pool_size=N → 触发一轮盘后复盘并入库（前300 约 20~40 秒，全量1000 约 3~6 分钟）
    const runReview = async (poolSize) => {
      const r = await postJson('/postmarket/review?pool_size=' + encodeURIComponent(Number(poolSize) || 300) + '&allow_kc=false')
      if (r.ok === false) throw new Error(r.message || 'review failed')
      return r
    }

    // ---------------- 样式注入 ----------------
    function ensureCss() {
      if (typeof document === 'undefined' || document.getElementById(CSS_ID)) return
      const el = document.createElement('style')
      el.id = CSS_ID
      el.textContent = HH_CSS
      document.head.appendChild(el)
    }

    // ---------------- React 挂载钩子 ----------------
    function AsharePage() {
      const containerRef = React.useRef(null)
      React.useEffect(() => {
        ensureCss()
        const el = containerRef.current
        if (!el) return undefined
        let instance = null
        try {
          instance = mountAsharePanel(el, {
            apiBase: API,
            initialTab: 'postmarket',
            endpoints: {
              health: API + '/health',
              intraday: API + '/intraday/scan',
              sectors: API + '/postmarket/sectors',
              top10: API + '/history/15d?days=15',
              history: API + '/history/15d?days=15',
            },
            fetchers: {
              sectors: fetchSectors,
              top10: fetchTop10,
              history: fetchHistory,
              intraday: fetchIntraday,
              review: runReview,
            },
          })
        } catch (e) {
          console.error('[ashare-review] Happy Hues 面板挂载失败', e)
        }
        return () => {
          try {
            if (instance && typeof instance.destroy === 'function') instance.destroy()
          } catch (e) {}
        }
      }, [])
      return h('div', { ref: containerRef, style: { height: '100%', minHeight: '100vh', overflow: 'auto' } })
    }

    function AshareIcon() {
      const props = arguments[0] || {}
      const size = props.size || 18
      return h(
        'svg',
        { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' },
        h('polyline', { points: '3 17 9 11 13 15 21 7' }),
        h('polyline', { points: '15 7 21 7 21 13' }),
      )
    }

    function apply(ctx) {
      const slots = ctx.get('slots')
      if (slots === undefined) return
      slots.inject('main', () => slots.register({ name: 'main', key: PANEL_ID }, AsharePage))
      slots.inject('sidebar.panellist', () => slots.register({ name: 'sidebar.panellist', id: PANEL_ID, order: 21, label: () => 'A股复盘' }, AshareIcon))
    }

    exports.apply = apply
    exports.inject = inject
    exports.AsharePage = AsharePage
    exports.AshareIcon = AshareIcon
    return module.exports
  },
})
