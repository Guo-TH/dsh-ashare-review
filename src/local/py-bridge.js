import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PY_ENGINE_DIR = path.resolve(__dirname, '../../py_engine')

/** Python 解释器探测：ASHARE_PYTHON → py_engine/.venv → 系统 python3/python */
export function resolvePython() {
  const envBin = process.env.ASHARE_PYTHON
  if (envBin && existsSync(envBin)) return envBin
  const venvBin = process.platform === 'win32'
    ? path.join(PY_ENGINE_DIR, '.venv', 'Scripts', 'python.exe')
    : path.join(PY_ENGINE_DIR, '.venv', 'bin', 'python')
  if (existsSync(venvBin)) return venvBin
  return process.platform === 'win32' ? 'python' : 'python3'
}

export class PyBridge {
  constructor(options = {}) {
    this.host = options.host || '127.0.0.1'
    this.port = options.port || 18910
    this.pythonBin = options.pythonBin || resolvePython()
    this.baseUrl = `http://${this.host}:${this.port}`
    this.proc = null
    this.ready = false
  }

  async start(timeoutMs = 15000) {
    if (await this.checkHealth()) {
      this.ready = true
      return true
    }

    this.proc = spawn(
      this.pythonBin,
      ['-m', 'uvicorn', 'server:app', '--host', this.host, '--port', String(this.port)],
      {
        cwd: PY_ENGINE_DIR,
        stdio: ['ignore', 'pipe', 'pipe'],
        windowsHide: true,
      },
    )

    this.proc.stdout?.on('data', (d) => console.log(`[ashare-py] ${d.toString().trim()}`))
    this.proc.stderr?.on('data', (d) => console.error(`[ashare-py] ${d.toString().trim()}`))
    this.proc.on('exit', (code) => {
      this.ready = false
      this.proc = null
      console.log(`[ashare-py] exited with code ${code}`)
    })

    const deadline = Date.now() + timeoutMs
    while (Date.now() < deadline) {
      if (await this.checkHealth()) {
        this.ready = true
        return true
      }
      await new Promise((r) => setTimeout(r, 400))
    }
    throw new Error(`Python engine failed to start on ${this.baseUrl} within ${timeoutMs}ms`)
  }

  async checkHealth() {
    try {
      const res = await fetch(`${this.baseUrl}/health`, { signal: AbortSignal.timeout(2000) })
      return res.ok
    } catch {
      return false
    }
  }

  async request(endpoint, { method = 'GET', body = null, timeoutMs = 60000 } = {}) {
    if (!this.ready) await this.start()
    const opts = {
      method,
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(timeoutMs),
    }
    if (body !== null) opts.body = JSON.stringify(body)
    const res = await fetch(`${this.baseUrl}${endpoint}`, opts)
    if (!res.ok) {
      const text = await res.text()
      throw new Error(`PyBridge ${method} ${endpoint} failed (${res.status}): ${text}`)
    }
    return res.json()
  }

  // 业务快捷方法（盘后全量 K 线扫描超时设为 10 分钟）
  scanIntraday(params = {}) {
    const q = new URLSearchParams(params).toString()
    return this.request(`/api/intraday/scan${q ? `?${q}` : ''}`, { method: 'POST', timeoutMs: 180000 })
  }

  postmarketSectors() {
    return this.request('/api/postmarket/sectors', { method: 'POST', timeoutMs: 30000 })
  }

  runPostmarketReview(params = {}) {
    const q = new URLSearchParams(params).toString()
    return this.request(`/api/postmarket/review${q ? `?${q}` : ''}`, { method: 'POST', timeoutMs: 600000 })
  }

  saveTop10(payload) {
    return this.request('/api/postmarket/save_top10', { method: 'POST', body: payload, timeoutMs: 15000 })
  }

  getHistory15d(days = 15) {
    return this.request(`/api/history/15d?days=${days}`, { method: 'GET', timeoutMs: 15000 })
  }

  stop() {
    if (this.proc) {
      this.proc.kill()
      this.proc = null
      this.ready = false
    }
  }
}
