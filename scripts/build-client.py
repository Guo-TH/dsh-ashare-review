#!/usr/bin/env python3
"""把 src/ashare-happyhues.css + src/ashare-happyhues-ui.js 内联进 client/client.js。
改了 src 下的样式或 UI 模块后，运行：python3 scripts/build-client.py
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
css = (ROOT / "src" / "ashare-happyhues.css").read_text(encoding="utf-8")
js = (ROOT / "src" / "ashare-happyhues-ui.js").read_text(encoding="utf-8")

# ES module -> 普通函数（内联进 DSH 的 factory 作用域）
mod = js.replace("export function mountAsharePanel", "function mountAsharePanel")
mod = mod.replace("\nexport default mountAsharePanel;", "")
assert "export " not in mod, "还有 export 残留"
assert not mod.lstrip().startswith("import "), "模块里不应有 import"

TEMPLATE = r'''// dsh-ashare-review · 网页半边：侧栏「A股复盘」入口 + Happy Hues V2.0 面板。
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
    const HH_CSS = __CSS_JSON__

    // ---------------- Happy Hues V2.0 UI 模块（内联，源：src/ashare-happyhues-ui.js） ----------------
__MODULE__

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
'''

indented = "\n".join(("    " + ln) if ln.strip() else ln for ln in mod.rstrip().split("\n"))
out = TEMPLATE.replace("__CSS_JSON__", json.dumps(css, ensure_ascii=False)).replace("__MODULE__", indented)
(ROOT / "client" / "client.js").write_text(out, encoding="utf-8")
print(f"client/client.js rebuilt: {len(out.encode('utf-8')):,} bytes")
