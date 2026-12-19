// dsh-ashare-review · 网页半边：侧栏「A股复盘」入口 + 三 Tab 面板（盘中聚焦 / 盘后复盘 / 15日演变）。
// 只读写宿主半边的 /ashare/api/* 接口，样式用内联样式，不依赖额外 UI 库。
window.__ModuleLoader__.load({
  id: 'dsh-ashare-review',
  factory: (require) => {
    var module = { exports: {} }
    var exports = module.exports
    const React = require('react')
    const { useState, useEffect } = React
    const h = React.createElement
    const inject = ['slots']
    const PANEL_ID = 'ashare-review'
    const API = '/ashare/api'

    // ---------------- 请求 ----------------
    const get = (p) =>
      fetch(API + p, { cache: 'no-store' })
        .then((r) => r.json())
        .catch((e) => ({ ok: false, message: '连不上插件：' + e.message }))
    const post = (p, body) =>
      fetch(API + p, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body || {}),
      })
        .then((r) => r.json())
        .catch((e) => ({ ok: false, message: '连不上插件：' + e.message }))

    // ---------------- 样式 ----------------
    const S = {
      page: { padding: 20, color: 'var(--dsw-alias-label-primary, #1b1f2a)', fontSize: 13, lineHeight: 1.6 },
      title: { fontSize: 18, fontWeight: 600, marginBottom: 4 },
      sub: { fontSize: 12, color: 'var(--dsw-alias-label-tertiary, #6b7280)', marginBottom: 14 },
      tabs: { display: 'flex', gap: 8, marginBottom: 16, borderBottom: '1px solid var(--dsw-alias-border-subtle, #e5e7eb)', paddingBottom: 8 },
      tab: (on) => ({
        padding: '6px 16px',
        borderRadius: 8,
        cursor: 'pointer',
        border: '1px solid ' + (on ? '#2563eb' : 'var(--dsw-alias-border-subtle, #e5e7eb)'),
        background: on ? 'rgba(37,99,235,0.12)' : 'transparent',
        color: on ? '#2563eb' : 'inherit',
        fontWeight: on ? 600 : 400,
      }),
      btn: (disabled) => ({
        padding: '7px 16px',
        borderRadius: 8,
        border: '1px solid #2563eb',
        background: disabled ? '#9ca3af' : '#2563eb',
        color: '#fff',
        cursor: disabled ? 'default' : 'pointer',
        fontSize: 13,
        marginRight: 10,
        marginBottom: 8,
      }),
      btnGhost: { padding: '7px 16px', borderRadius: 8, border: '1px solid #2563eb', background: 'transparent', color: '#2563eb', cursor: 'pointer', fontSize: 13, marginRight: 10, marginBottom: 8 },
      row3: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 14 },
      col: { border: '1px solid var(--dsw-alias-border-subtle, #e5e7eb)', borderRadius: 10, padding: 12, background: 'var(--dsw-alias-bg-elevated, transparent)' },
      colTitle: { fontWeight: 600, marginBottom: 8, fontSize: 13 },
      sectorRow: { display: 'flex', justifyContent: 'space-between', gap: 8, padding: '4px 0', borderBottom: '1px dashed var(--dsw-alias-border-subtle, #e5e7eb)' },
      card: (danger) => ({
        border: '1px solid ' + (danger ? '#dc2626' : 'var(--dsw-alias-border-subtle, #e5e7eb)'),
        background: danger ? 'rgba(220,38,38,0.08)' : 'var(--dsw-alias-bg-elevated, transparent)',
        borderRadius: 10,
        padding: '10px 12px',
        marginBottom: 10,
      }),
      code: { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontWeight: 600 },
      metric: { fontSize: 12, color: 'var(--dsw-alias-label-secondary, #4b5563)' },
      tag: (danger) => ({ display: 'inline-block', padding: '1px 8px', borderRadius: 6, fontSize: 12, marginRight: 6, marginTop: 4, background: danger ? '#dc2626' : 'rgba(37,99,235,0.15)', color: danger ? '#fff' : '#2563eb' }),
      tagOk: { display: 'inline-block', padding: '1px 8px', borderRadius: 6, fontSize: 12, marginRight: 6, marginTop: 4, background: 'rgba(16,185,129,0.15)', color: '#059669' },
      table: { width: '100%', borderCollapse: 'collapse', fontSize: 12 },
      th: { textAlign: 'left', padding: '6px 8px', borderBottom: '1px solid var(--dsw-alias-border-subtle, #e5e7eb)', fontWeight: 600 },
      td: { padding: '6px 8px', borderBottom: '1px solid var(--dsw-alias-border-subtle, #e5e7eb)' },
      err: { color: '#dc2626', marginBottom: 10 },
      muted: { color: 'var(--dsw-alias-label-tertiary, #6b7280)', fontSize: 12 },
    }

    const pct = (v) => (v === undefined || v === null || Number.isNaN(Number(v)) ? '-' : (Number(v) >= 0 ? '+' : '') + Number(v).toFixed(2) + '%')
    const col = (v) => (Number(v) > 0 ? '#dc2626' : Number(v) < 0 ? '#059669' : 'inherit')
    const money = (v) => (v === undefined || v === null ? '-' : Number(v).toFixed(2) + '亿')

    // ---------------- 通用小组件 ----------------
    function SectorBox({ title, items, flow }) {
      return h(
        'div',
        { style: S.col },
        h('div', { style: S.colTitle }, title),
        !items || items.length === 0
          ? h('div', { style: S.muted }, '暂无数据')
          : items.map((s, i) =>
              h(
                'div',
                { key: i, style: S.sectorRow },
                h(
                  'div',
                  null,
                  h('span', { style: { marginRight: 6, color: '#6b7280' } }, s.rank ?? i + 1),
                  h('span', { style: { fontWeight: 600 } }, s.sector_name),
                ),
                h(
                  'div',
                  { style: { textAlign: 'right' } },
                  h('div', { style: { color: col(s.change_pct), fontWeight: 600 } }, pct(s.change_pct)),
                  h('div', { style: S.metric }, flow ? money(s.net_inflow_yi) : '' + (s.leader_name ? '领涨 ' + s.leader_name + ' ' + pct(s.leader_pct) : '领涨股已过滤')),
                ),
              ),
            ),
      )
    }

    function BusinessList({ items }) {
      if (!items || !items.length) return null
      return h(
        'div',
        { style: { ...S.metric, marginTop: 4 } },
        '主营：' +
          items
            .slice(0, 2)
            .map((b) => `${b.product} ${b.ratio != null ? Number(b.ratio).toFixed(1) + '%' : ''}`)
            .join(' / '),
      )
    }

    // ---------------- Tab 1：盘中聚焦 ----------------
    function IntradayTab() {
      const [loading, setLoading] = useState(false)
      const [data, setData] = useState(null)
      const [err, setErr] = useState('')

      const scan = () => {
        setLoading(true)
        setErr('')
        post('/intraday/scan', { pool_size: 300, deep_limit: 8, allow_kc: false }).then((r) => {
          setLoading(false)
          if (r.ok === false) return setErr(r.message || '扫描失败')
          setData(r)
        })
      }

      const candidates = data?.candidates || []
      return h(
        'div',
        null,
        h(
          'div',
          { style: { marginBottom: 12 } },
          h('button', { style: S.btn(loading), onClick: loading ? undefined : scan, disabled: loading }, loading ? '扫描中…请稍等' : '立即扫描'),
          data?.scan_time && h('span', { style: S.muted }, '扫描时间：' + data.scan_time + ' · 活跃池 ' + data.pool_count + ' 只'),
        ),
        err && h('div', { style: S.err }, err),
        !data
          ? h('div', { style: S.muted }, '点击「立即扫描」触发盘中聚焦：资金前三板块 + 深度分笔防诱多候选。')
          : h(
              'div',
              null,
              h(
                'div',
                { style: S.row3 },
                h(SectorBox, { title: '净流入前 3', items: data.top3_inflow_sectors, flow: true }),
                h(SectorBox, { title: '涨幅前 3', items: data.top3_gain_sectors, flow: true }),
                h(SectorBox, { title: '候选概览', items: [] }),
              ),
              h('div', { style: { ...S.colTitle, marginTop: 6 } }, `深度分笔候选（${candidates.length} 只）`),
              candidates.length === 0
                ? h('div', { style: S.muted }, '当前没有符合条件的候选股')
                : candidates.map((c) => {
                    const danger = Boolean(c.risk_veto)
                    const buyRatio = c.buy_ratio != null ? (Number(c.buy_ratio) * 100).toFixed(1) + '%' : '-'
                    return h(
                      'div',
                      { key: c.code, style: S.card(danger) },
                      h(
                        'div',
                        { style: { display: 'flex', justifyContent: 'space-between', gap: 12 } },
                        h(
                          'div',
                          null,
                          h('span', { style: S.code }, c.code),
                          ' ',
                          h('span', { style: { fontWeight: 600 } }, c.name),
                          h('span', { style: { marginLeft: 10, color: col(c.change_pct), fontWeight: 600 } }, pct(c.change_pct)),
                          c.price != null && h('span', { style: { marginLeft: 8, ...S.metric } }, '价 ' + Number(c.price).toFixed(2)),
                        ),
                        h(
                          'div',
                          { style: { textAlign: 'right' } },
                          h('span', { style: { fontWeight: 700, color: danger ? '#dc2626' : '#2563eb' } }, '分笔分 ' + (c.tick_score ?? '-')),
                          h('div', { style: S.metric }, '主动买盘 ' + buyRatio + ' · 成交额 ' + (c.amount_wan != null ? (Number(c.amount_wan) / 10000).toFixed(2) + '亿' : '-')),
                        ),
                      ),
                      h(
                        'div',
                        null,
                        danger && h('span', { style: S.tag(true) }, '风控预警 · 禁止追高'),
                        (c.tick_tags || []).map((t, i) => h('span', { key: i, style: danger ? S.tag(false) : S.tagOk }, t)),
                      ),
                      h(BusinessList, { items: c.main_business }),
                    )
                  }),
            ),
      )
    }

    // ---------------- Tab 2：盘后复盘 ----------------
    function PatternGroup({ name, items }) {
      if (!items || items.length === 0) return null
      return h(
        'div',
        { style: { marginBottom: 14 } },
        h('div', { style: { ...S.colTitle, marginBottom: 6 } }, `${name}（${items.length} 只）`),
        h(
          'table',
          { style: S.table },
          h(
            'tbody',
            null,
            h(
              'tr',
              null,
              ['代码', '名称', '评分', '最新价', '当日涨跌', '形态说明', '主营前2'].map((t) => h('th', { key: t, style: S.th }, t)),
            ),
            items.map((c) =>
              h(
                'tr',
                { key: c.code + c.pattern_type },
                h('td', { style: S.code }, c.code),
                h('td', { style: S.td }, c.name),
                h('td', { style: { ...S.td, fontWeight: 600, color: '#2563eb' } }, c.score),
                h('td', { style: S.td }, c.latest_close != null ? Number(c.latest_close).toFixed(2) : '-'),
                h('td', { style: { ...S.td, color: col(c.latest_pct) } }, pct(c.latest_pct)),
                h('td', { style: S.td }, c.detail || ''),
                h(
                  'td',
                  { style: S.td },
                  (c.main_business || [])
                    .slice(0, 2)
                    .map((b) => `${b.product} ${b.ratio != null ? Number(b.ratio).toFixed(1) + '%' : ''}`)
                    .join(' / ') || '-',
                ),
              ),
            ),
          ),
        ),
      )
    }

    function PostmarketTab() {
      const [loading, setLoading] = useState('')
      const [err, setErr] = useState('')
      const [sectors, setSectors] = useState(null)
      const [review, setReview] = useState(null)
      const [savedTop10, setSavedTop10] = useState([])

      const loadTop10 = () =>
        get('/history/15d?days=15').then((r) => {
          if (r.ok === false) return
          const today = new Date().toISOString().slice(0, 10)
          const all = r.top10_history || []
          const latestDate = all.length ? all[0].trade_date : ''
          setSavedTop10(all.filter((x) => x.trade_date === (latestDate || today)).slice(0, 10))
        })

      useEffect(() => {
        loadTop10()
      }, [])

      const fetchSectors = () => {
        setLoading('sectors')
        setErr('')
        post('/postmarket/sectors').then((r) => {
          setLoading('')
          if (r.ok === false) return setErr(r.message || '获取失败')
          setSectors(r)
        })
      }

      const runReview = () => {
        setLoading('review')
        setErr('')
        post('/postmarket/review', { pool_size: 1000, allow_kc: false }).then((r) => {
          setLoading('')
          if (r.ok === false) return setErr(r.message || '复盘失败')
          setReview(r)
          setSectors(r.sectors)
          loadTop10()
        })
      }

      const groups = {}
      for (const c of review?.kline_scan?.candidates || []) {
        ;(groups[c.pattern_type] ||= []).push(c)
      }

      return h(
        'div',
        null,
        h(
          'div',
          null,
          h('button', { style: S.btn(loading === 'sectors'), onClick: loading ? undefined : fetchSectors, disabled: !!loading }, loading === 'sectors' ? '加载中…' : '板块正负前五'),
          h('button', { style: S.btnGhost, onClick: loading ? undefined : runReview, disabled: !!loading }, loading === 'review' ? '全量复盘中…(约1-3分钟)' : '全量复盘（人气1000）'),
        ),
        err && h('div', { style: S.err }, err),
        sectors &&
          h(
            'div',
            { style: S.row3 },
            h(SectorBox, { title: '净流入前 5', items: sectors.inflow_top5, flow: true }),
            h(SectorBox, { title: '净流出前 5', items: sectors.outflow_top5, flow: true }),
            h(SectorBox, { title: '涨幅前 5', items: sectors.gain_top5, flow: true }),
          ),
        review &&
          h(
            'div',
            { style: { marginTop: 8 } },
            h('div', { style: { ...S.colTitle, marginBottom: 6 } }, `量化初筛池（${review.kline_scan?.candidates?.length ?? 0} 只 · 扫描 ${review.kline_scan?.scanned_count ?? 0} 只）`),
            ['主升趋势', '准备突破', '大概率反抽', '吸筹待涨'].map((p) => h(PatternGroup, { key: p, name: p, items: groups[p] || [] })),
          ),
        h(
          'div',
          { style: { marginTop: 14 } },
          h('div', { style: { ...S.colTitle, marginBottom: 6 } }, '当日已入库 Top 10'),
          savedTop10.length === 0
            ? h('div', { style: S.muted }, '暂无存档')
            : h(
                'table',
                { style: S.table },
                h(
                  'tbody',
                  null,
                  h(
                    'tr',
                    null,
                    ['交易日', '代码', '名称', '形态', '人气排名', '入选理由'].map((t) => h('th', { key: t, style: S.th }, t)),
                  ),
                  savedTop10.map((x, i) =>
                    h(
                      'tr',
                      { key: i },
                      h('td', { style: S.td }, x.trade_date),
                      h('td', { style: S.code }, x.stock_code),
                      h('td', { style: S.td }, x.stock_name),
                      h('td', { style: S.td }, x.pattern_type),
                      h('td', { style: S.td }, x.hot_rank ?? '-'),
                      h('td', { style: S.td }, x.ai_reason || ''),
                    ),
                  ),
                ),
              ),
        ),
      )
    }

    // ---------------- Tab 3：15日演变 ----------------
    function HistoryTab() {
      const [data, setData] = useState(null)
      const [err, setErr] = useState('')

      useEffect(() => {
        get('/history/15d?days=15').then((r) => {
          if (r.ok === false) return setErr(r.message || '加载失败')
          setData(r)
        })
      }, [])

      if (err) return h('div', { style: S.err }, err)
      if (!data) return h('div', { style: S.muted }, '加载中…')
      if (!data.dates || data.dates.length === 0) return h('div', { style: S.muted }, '还没有历史存档（先跑一次盘后复盘）')

      const sectorRows = (rows, valKey) =>
        rows.length === 0
          ? h('div', { style: S.muted }, '暂无数据')
          : h(
              'table',
              { style: S.table },
              h(
                'tbody',
                null,
                h('tr', null, ['板块', '上榜天数', '累计净额(亿)'].map((t) => h('th', { key: t, style: S.th }, t))),
                rows.map((r, i) =>
                  h(
                    'tr',
                    { key: i },
                    h('td', { style: { ...S.td, fontWeight: 600 } }, r.sector_name),
                    h('td', { style: S.td }, r.hit_days + ' 天'),
                    h('td', { style: { ...S.td, color: col(r[valKey]) } }, money(r[valKey])),
                  ),
                ),
              ),
            )

      return h(
        'div',
        null,
        h('div', { style: S.sub }, `含 ${data.dates.length} 个存档交易日：${data.dates[data.dates.length - 1]} ~ ${data.dates[0]}`),
        h(
          'div',
          { style: S.row3 },
          h('div', { style: S.col }, h('div', { style: S.colTitle }, '持续净流入 Top 10'), sectorRows(data.persistent_inflow_sectors || [], 'total_inflow_yi')),
          h('div', { style: S.col }, h('div', { style: S.colTitle }, '持续净流出 Top 10'), sectorRows(data.persistent_outflow_sectors || [], 'total_outflow_yi')),
        ),
        h(
          'div',
          { style: { marginTop: 14 } },
          h('div', { style: { ...S.colTitle, marginBottom: 6 } }, '近 15 日 Top 10 历史选股归档'),
          (data.top10_history || []).length === 0
            ? h('div', { style: S.muted }, '暂无存档')
            : h(
                'table',
                { style: S.table },
                h(
                  'tbody',
                  null,
                  h('tr', null, ['交易日', '代码', '名称', '形态', '入选理由', '次日开盘', '次日收盘'].map((t) => h('th', { key: t, style: S.th }, t))),
                  data.top10_history.map((x, i) =>
                    h(
                      'tr',
                      { key: i },
                      h('td', { style: S.td }, x.trade_date),
                      h('td', { style: S.code }, x.stock_code),
                      h('td', { style: S.td }, x.stock_name),
                      h('td', { style: S.td }, x.pattern_type),
                      h('td', { style: S.td }, x.ai_reason || ''),
                      h('td', { style: S.td }, x.next_day_open_pct != null ? pct(x.next_day_open_pct) : '-'),
                      h('td', { style: S.td }, x.next_day_close_pct != null ? pct(x.next_day_close_pct) : '-'),
                    ),
                  ),
                ),
              ),
        ),
      )
    }

    // ---------------- 主面板 ----------------
    function AsharePage() {
      const [tab, setTab] = useState(() => {
        try {
          return localStorage.getItem('ashare.tab') || 'intraday'
        } catch {
          return 'intraday'
        }
      })
      const switchTab = (t) => {
        setTab(t)
        try {
          localStorage.setItem('ashare.tab', t)
        } catch {}
      }
      const TABS = [
        ['intraday', '盘中聚焦'],
        ['postmarket', '盘后复盘'],
        ['history', '15日演变'],
      ]
      return h(
        'div',
        { style: S.page },
        h('div', { style: S.title }, 'A股复盘'),
        h('div', { style: S.sub }, 'A股超短线盘中聚焦与盘后15日复盘 · dsh-ashare-review'),
        h('div', { style: S.tabs }, TABS.map(([k, label]) => h('div', { key: k, style: S.tab(tab === k), onClick: () => switchTab(k) }, label))),
        tab === 'intraday' && h(IntradayTab),
        tab === 'postmarket' && h(PostmarketTab),
        tab === 'history' && h(HistoryTab),
      )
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
