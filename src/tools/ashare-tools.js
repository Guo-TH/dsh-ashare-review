// dsh-ashare-review · Agent 工具：盘中聚焦 / 盘后复盘 / Top10 入库 / 15日演变。
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PROMPTS_DIR = path.resolve(__dirname, '../../prompts')

function readPrompt(name) {
  try {
    return readFileSync(path.join(PROMPTS_DIR, name), 'utf-8').trim()
  } catch {
    return ''
  }
}

function tool({ name, description, properties = {}, required = [], execute, timeoutMs }) {
  const parameters = { type: 'object', properties, required, additionalProperties: false }
  return {
    name,
    description,
    parameters,
    ...(timeoutMs ? { timeoutMs } : {}),
    output: {
      schema: { type: 'object', additionalProperties: true, properties: {} },
      render: (_args, value) => [
        { type: 'text', text: value && value.ok === false ? '✗ ' + (value.message || '没成功') : value?.message || '✓' },
      ],
    },
    async execute(args, exec) {
      try {
        const r = await execute(args || {}, exec)
        return JSON.parse(JSON.stringify(r ?? { ok: true }))
      } catch (error) {
        return { ok: false, message: String(error?.message || error) }
      }
    },
  }
}

export function registerAshareTools(ctx, bridge) {
  const tools = ctx.tools
  if (!tools || typeof tools.register !== 'function') {
    console.warn('[ashare-review] ctx.tools 不可用，跳过 Agent 工具注册')
    return
  }

  const register = (def) => ctx.effect(() => tools.register(def), `ashare-review: 工具 ${def.name}`)

  register(
    tool({
      name: 'ashare_intraday_scan',
      description:
        'A股盘中聚焦扫描：同花顺概念资金流（净流入/涨幅前3板块）+ 活跃池（东财人气榜100 + 新浪成交额活跃榜）腾讯批量快照初筛 + Top候选深度分笔（新浪分笔）防诱多评分 + 主营业务占比。返回后请按 prompts/intraday-brief.md 的口径，用 200 字以内给出极简盘中结论。',
      properties: {
        pool_size: { type: 'integer', description: '活跃池股票数量，默认 300' },
        deep_limit: { type: 'integer', description: '进入深度分笔分析的候选股数量，默认 8' },
        allow_kc: { type: 'boolean', description: '是否包含科创板（688）股票，默认 false' },
      },
      timeoutMs: 180000,
      async execute(args) {
        const data = await bridge.scanIntraday({
          pool_size: args.pool_size ?? 300,
          deep_limit: args.deep_limit ?? 8,
          allow_kc: args.allow_kc ?? false,
        })
        const brief = readPrompt('intraday-brief.md')
        return {
          ok: true,
          ...data,
          message:
            `盘中扫描完成：活跃池 ${data.pool_count} 只，深度分笔候选 ${data.candidates?.length ?? 0} 只。` +
            (brief ? `\n请按以下口径输出极简盘中结论：\n${brief}` : ''),
        }
      },
    }),
  )

  register(
    tool({
      name: 'ashare_postmarket_review',
      description:
        'A股盘后全量复盘：全板块资金正负前五/涨幅前五（宽基概念已过滤）并入库 + 人气前1000只 K 线形态量化初筛（吸筹待涨/大概率反抽/准备突破/主升趋势，每类最多10只，合计≤40只，附主营占比）。返回后请按 prompts/top10-selector.md 选出 Top 10，再调用 ashare_save_top10 写入本地 SQLite。',
      properties: {
        pool_size: { type: 'integer', description: '扫描的活跃池股票数量，默认 1000' },
        allow_kc: { type: 'boolean', description: '是否包含科创板（688）股票，默认 false' },
      },
      timeoutMs: 660000,
      async execute(args) {
        const data = await bridge.runPostmarketReview({ pool_size: args.pool_size ?? 1000, allow_kc: args.allow_kc ?? false })
        const guide = readPrompt('top10-selector.md')
        return {
          ok: true,
          ...data,
          message:
            `盘后复盘完成：初筛候选 ${data.kline_scan?.candidates?.length ?? 0} 只（扫描 ${data.kline_scan?.scanned_count ?? 0} 只）。` +
            (guide ? `\n请按以下口径选出 Top 10，然后调用 ashare_save_top10：\n${guide}` : ''),
        }
      },
    }),
  )

  register(
    tool({
      name: 'ashare_save_top10',
      description: '把当日终选出的 Top 10 形态股（含入选理由 ai_reason）写入本地 SQLite（daily_top10_picks），覆盖当日旧记录。',
      properties: {
        trade_date: { type: 'string', description: '交易日 YYYY-MM-DD，缺省为今天' },
        picks: {
          type: 'array',
          description: 'Top 10 列表',
          items: {
            type: 'object',
            properties: {
              stock_code: { type: 'string' },
              stock_name: { type: 'string' },
              pattern_type: { type: 'string' },
              hot_rank: { type: 'integer' },
              ai_reason: { type: 'string' },
            },
            required: ['stock_code', 'stock_name', 'pattern_type'],
          },
        },
      },
      required: ['picks'],
      timeoutMs: 30000,
      async execute(args) {
        const r = await bridge.saveTop10({ trade_date: args.trade_date ?? null, picks: args.picks || [] })
        return { ok: true, ...r, message: `已保存 ${r.count} 只 Top 10（${r.trade_date}）` }
      },
    }),
  )

  register(
    tool({
      name: 'ashare_history_15d',
      description: '查询近 15 个交易日：持续净流入/净流出 Top 10 板块（上榜天数+累计净额）与历史 Top 10 选股归档。',
      properties: {
        days: { type: 'integer', description: '回溯的存档交易日数，默认 15' },
      },
      timeoutMs: 30000,
      async execute(args) {
        const data = await bridge.getHistory15d(args.days ?? 15)
        return {
          ok: true,
          ...data,
          message: `近 ${data.dates?.length ?? 0} 个存档交易日：持续流入 ${data.persistent_inflow_sectors?.length ?? 0} 个板块，历史 Top10 ${data.top10_history?.length ?? 0} 条。`,
        }
      },
    }),
  )
}
