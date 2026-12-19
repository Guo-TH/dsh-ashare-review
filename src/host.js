// dsh-ashare-review · 宿主半边：初始化 Python sidecar、挂 /ashare/api/* 路由、注册 Agent 工具。
import { PyBridge } from './local/py-bridge.js'
import { registerAshareTools } from './tools/ashare-tools.js'

export const name = 'ashare-review'
export const inject = ['webServer', 'tools']

const PREFIX = '/ashare/api'
const send = (res, code, body) => {
  try {
    res.statusCode = code
    res.setHeader?.('content-type', 'application/json; charset=utf-8')
    res.setHeader?.('cache-control', 'no-store')
    res.end?.(JSON.stringify(body))
  } catch {}
}

const readBody = async (req) => {
  let s = ''
  try {
    for await (const c of req) s += c
  } catch {}
  if (!s) return {}
  try {
    return JSON.parse(s)
  } catch {
    return {}
  }
}

const toQuery = (obj) => {
  const out = {}
  for (const [k, v] of Object.entries(obj || {})) {
    if (v !== undefined && v !== null && v !== '') out[k] = String(v)
  }
  return out
}

export function apply(ctx) {
  const bridge = new PyBridge()

  ctx.effect(() => {
    bridge.start().catch((e) => console.warn('[ashare-review] Python 引擎预启动失败（首次请求时会重试）:', e?.message || e))
    return () => bridge.stop()
  }, 'ashare-review: py bridge')

  const route = (method, path, handler) =>
    ctx.effect(
      () =>
        ctx.webServer.register({
          kind: 'exact',
          path: PREFIX + path,
          handler: async (req, res) => {
            if (String(req.method || '').toUpperCase() !== method) {
              return send(res, 405, { ok: false, message: 'method not allowed' })
            }
            try {
              const r = await handler(req, res)
              if (r !== undefined) send(res, 200, { ok: true, ...r })
            } catch (error) {
              send(res, 200, { ok: false, message: String(error?.message || error) })
            }
          },
        }),
      `ashare-review: 路由 ${method} ${path}`,
    )

  route('GET', '/health', async () => {
    const alive = await bridge.checkHealth()
    return { status: alive ? 'ok' : 'starting', ready: alive, baseUrl: bridge.baseUrl }
  })

  route('POST', '/intraday/scan', async (req) => {
    const url = new URL(req.url, 'http://x')
    const body = await readBody(req)
    const q = { ...Object.fromEntries(url.searchParams), ...body }
    return bridge.scanIntraday(toQuery(q))
  })

  route('POST', '/postmarket/sectors', async () => bridge.postmarketSectors())

  route('POST', '/postmarket/review', async (req) => {
    const url = new URL(req.url, 'http://x')
    const body = await readBody(req)
    const q = { ...Object.fromEntries(url.searchParams), ...body }
    return bridge.runPostmarketReview(toQuery(q))
  })

  route('POST', '/postmarket/save_top10', async (req) => {
    const body = await readBody(req)
    return bridge.saveTop10(body)
  })

  route('GET', '/history/15d', async (req) => {
    const url = new URL(req.url, 'http://x')
    const days = Number(url.searchParams.get('days') || 15)
    return bridge.getHistory15d(Number.isFinite(days) ? days : 15)
  })

  registerAshareTools(ctx, bridge)
}

export default { name, inject, apply }
