# dsh-ashare-review

A 股超短线 **盘中聚焦** 与 **盘后 15 日复盘** 插件（DeepSeek Harness / DSH 插件）。

由一个本地 Python 数据引擎（FastAPI + SQLite）和一个 DSH 插件（宿主路由 + Agent 工具 + 网页面板）组成：
对话里可以让 Agent 直接调用工具跑扫描、选 Top 10 并入库，也可以在侧栏「A股复盘」面板里点按钮查看。

## 三大功能模块

### 1. 盘中聚焦（intraday）
- **资金前三板块**：同花顺概念资金流（净流入 / 涨幅分别排序，宽基与伪概念已过滤：`融资融券`、`深股通`、`证金持股` 等）。
- **合成活跃池**：东财人气榜（前 100）+ 新浪成交额活跃榜，自动去重与硬过滤（剔除 ETF / 债 / ST / 退市 / 新股 / 北交所；科创板默认不包含，可用 `allow_kc=true` 打开）。
- **批量快照初筛**：腾讯批量行情（每批 80 只），按主动买盘比、涨跌幅、成交额筛出候选。
- **深度分笔防诱多**：新浪分笔明细（不依赖东财 push2），量化识别
  - 无量拉升 / 防爆头（跳过开盘 09:30–09:33，避免集合竞价误触发）
  - 冲高回落 / 诱多嫌疑（涨幅 > 4.5% 后回撤超过 45% 才触发）
  - 隐蔽吸筹、缩量良性洗盘、主动买盘占优 / 主动抛压偏重
- 附带主营业务占比（东财主营构成，带 SQLite 缓存）。

### 2. 盘后复盘（postmarket）
- 全板块 **净流入前 5 / 净流出前 5 / 涨幅前 5**，并写入本地 SQLite（`daily_sector_flow`）。
- 人气前 1000 只活跃池 → baostock 近 60 日 K 线 → 4 类形态量化初筛（每类最多 10 只，合计 ≤ 40 只）：
  `主升趋势` / `准备突破` / `大概率反抽` / `吸筹待涨`。
- Agent 按 `prompts/top10-selector.md` 的口径从初筛池终选 **Top 10**，用 `ashare_save_top10` 入库（`daily_top10_picks`），之后回填次日表现。

### 3. 15 日演变（history）
- 近 15 个存档交易日：持续净流入 / 净流出 Top 10 板块（上榜天数 + 累计净额）。
- 历史 Top 10 选股归档与次日开盘 / 收盘表现。

## 目录结构

```text
dsh-ashare-review/
├── package.json            # DSH 插件清单（bundle patch / client / files / scripts）
├── cordis.patch.yml        # 插件挂载声明
├── client/client.js        # 侧栏「A股复盘」React 面板（3 个 Tab）
├── prompts/                # top10-selector.md / intraday-brief.md
├── src/
│   ├── host.js             # 宿主入口：/ashare/api/* 路由 + 工具注册
│   ├── local/py-bridge.js  # Python sidecar 进程管理与 HTTP 桥（挑解释器、拉起 uvicorn、超时）
│   ├── tools/ashare-tools.js # 4 个 Agent 工具
│   └── modules/            # 预留模块目录
└── py_engine/
    ├── server.py           # FastAPI（/health、/api/intraday/scan、/api/postmarket/*、/api/history/15d）
    ├── fetcher.py          # 数据源：同花顺资金流 / 东财人气榜 / 新浪活跃榜 / 腾讯快照 / 新浪分笔 / 主营构成
    ├── indicators.py       # 盘中分笔评分 + 盘后 4 类 K 线形态
    ├── requirements.txt
    └── storage/schema.sql  # SQLite 表结构（.db 运行时生成，不入库）
```

## 环境依赖

- **Node.js >= 22.13.0**（DSH 侧）
- **Python 3.11+**（数据引擎；需要能装 modern `akshare` 的环境）

Python 依赖：

```bash
pip install -r py_engine/requirements.txt
# 或 npm run setup:py
```

## 安装到 DeepSeek Harness

通过 GitHub 链接安装（推荐先在 py_engine 下建好虚拟环境）：

```bash
# 1) 准备 Python 环境（推荐放 py_engine/.venv，插件会自动优先使用它）
cd py_engine && python3.11 -m venv .venv && .venv/bin/pip install -r requirements.txt && cd ..

# 2) 安装插件到 web profile
dsh plugin --profile web add "github:Guo-TH/dsh-ashare-review"

# 3) 重启 DSH Web，侧栏出现「A股复盘」入口
```

也可以本地目录方式安装：

```bash
dsh plugin --profile web add /path/to/dsh-ashare-review
```

## 环境变量

| 变量 | 说明 |
| --- | --- |
| `ASHARE_PYTHON` | 指定 Python 解释器路径（优先级最高），例如 `/opt/homebrew/bin/python3.11` |

Python 解释器探测顺序：
1. `ASHARE_PYTHON`
2. `py_engine/.venv/bin/python`（Windows：`py_engine/.venv/Scripts/python.exe`）
3. 系统 `python3`（Windows 为 `python`）

## 独立启动 py_engine（给其他工具复用）

数据引擎是一个普通的 FastAPI 服务，可以脱离 DSH 单独跑：

```bash
cd py_engine
pip install -r requirements.txt
uvicorn server:app --host 127.0.0.1 --port 18910
```

然后用 curl / 脚本调用：

```bash
curl http://127.0.0.1:18910/health

# 盘中聚焦（默认 deep_limit=8，allow_kc=false）
curl -X POST "http://127.0.0.1:18910/api/intraday/scan?pool_size=300&deep_limit=8"

# 盘后板块正负前五
curl -X POST http://127.0.0.1:18910/api/postmarket/sectors

# 盘后全量复盘（1000 只 K 线扫描，较慢）
curl -X POST "http://127.0.0.1:18910/api/postmarket/review?pool_size=1000"

# 保存 Top 10
curl -X POST http://127.0.0.1:18910/api/postmarket/save_top10 \
  -H 'content-type: application/json' \
  -d '{"picks":[{"stock_code":"000001","stock_name":"平安银行","pattern_type":"主升趋势","ai_reason":"示例"}]}'

# 近 15 日演变
curl "http://127.0.0.1:18910/api/history/15d?days=15"
```

## Agent 工具

| 工具 | 作用 |
| --- | --- |
| `ashare_intraday_scan` | 盘中聚焦：前三板块 + 深度分笔候选（默认 `pool_size=300`、`deep_limit=8`、`allow_kc=false`） |
| `ashare_postmarket_review` | 盘后复盘：板块正负前五 + 4 类 K 线初筛池（默认 `pool_size=1000`、`allow_kc=false`） |
| `ashare_save_top10` | 写入当日 Top 10 到 SQLite |
| `ashare_history_15d` | 近 15 日板块持续性与 Top 10 归档 |

> 数据仅用于研究，不构成投资建议。接口数据来自公开渠道，可能延迟或偶发失败；内置熔断器会在报错后冷却 6 分钟，请勿高频重复调用。

## License

MIT
