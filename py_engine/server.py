import sys
import sqlite3
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime
from pathlib import Path
from typing import List, Dict, Any
from fastapi import FastAPI
from pydantic import BaseModel

sys.path.insert(0, str(Path(__file__).parent))
from fetcher import AShareFetcher
from indicators import analyze_intraday_ticks, get_latest_trade_date, scan_kline_patterns

app = FastAPI(title="DSH A-Share Review Engine")

DB_PATH = Path(__file__).parent / "storage" / "ashare.db"
SCHEMA_PATH = Path(__file__).parent / "storage" / "schema.sql"


def get_conn():
    return sqlite3.connect(DB_PATH)


def init_db():
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    conn = get_conn()
    if SCHEMA_PATH.exists():
        conn.executescript(SCHEMA_PATH.read_text(encoding="utf-8"))
    conn.close()


init_db()
fetcher = AShareFetcher(db_path=str(DB_PATH))


class Top10Pick(BaseModel):
    stock_code: str
    stock_name: str
    pattern_type: str
    hot_rank: int | None = None
    ai_reason: str = ""


class SaveTop10Request(BaseModel):
    trade_date: str | None = None
    picks: List[Top10Pick]


@app.get("/health")
def health():
    return {"status": "ok", "db": str(DB_PATH)}


@app.post("/api/intraday/scan")
def scan_intraday(
    pool_size: int = 300,
    deep_limit: int = 8,
    allow_kc: bool = False,
    allow_bj: bool = False,
):
    """盘中聚焦：资金前三板块 + 300池快照初筛 + Top15 深度分笔防诱多 + 主营占比"""
    sectors = fetcher.get_sector_fund_flow()
    pool = fetcher.get_active_pool(target_size=pool_size, allow_kc=allow_kc, allow_bj=allow_bj)
    codes = [x["code"] for x in pool]
    snap_df = fetcher.get_batch_snapshots(codes)

    candidates = []
    if not snap_df.empty:
        sub = snap_df[
            (snap_df["buy_ratio"] >= 0.52)
            & (snap_df["change_pct"] >= 0.5)
            & (snap_df["change_pct"] <= 9.0)
        ]
        top_sub = sub.sort_values("amount_wan", ascending=False).head(deep_limit)

        rows = [row for _, row in top_sub.iterrows()]

        def deep_one(row):
            code = row["code"]
            tick_df = fetcher.get_intraday_ticks(code)
            tick_info = analyze_intraday_ticks(tick_df)
            biz = fetcher.get_business_ratio(code)[:3]
            item = row.to_dict()
            item["tick_score"] = tick_info["score"]
            item["risk_veto"] = tick_info["risk_veto"]
            item["tick_tags"] = tick_info["tags"]
            item["tick_metrics"] = tick_info["metrics"]
            item["main_business"] = biz
            return item

        if rows:
            # 第 1 只串行：先让 _resolved_trade_date 日期缓存就绪，避免并发重复探测
            candidates.append(deep_one(rows[0]))
            rest = rows[1:]
            if rest:
                with ThreadPoolExecutor(max_workers=2) as ex:
                    candidates.extend(ex.map(deep_one, rest))

        # 未触发一票否决的排前面，再按分笔综合分降序
        candidates.sort(key=lambda x: (not x["risk_veto"], x["tick_score"]), reverse=True)

    return {
        "scan_time": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        "top3_inflow_sectors": sectors["inflow_top5"][:3],
        "top3_gain_sectors": sectors["gain_top5"][:3],
        "pool_count": len(pool),
        "candidates": candidates,
    }


@app.post("/api/postmarket/sectors")
def postmarket_sectors():
    return fetcher.get_sector_fund_flow()


@app.post("/api/postmarket/review")
def run_postmarket_review(
    pool_size: int = 1000,
    allow_kc: bool = False,
    allow_bj: bool = False,
    save_db: bool = True,
):
    """盘后全量复盘：全板块正负前5入库 + 人气前1000量化初筛(->40)供 DeepSeek 终选 Top10"""
    pool = fetcher.get_active_pool(target_size=pool_size, allow_kc=allow_kc, allow_bj=allow_bj)
    pattern_res = scan_kline_patterns(pool, max_per_pattern=10)
    # 交易日取实际最新 K 线日期（周末/节假日跑也不会写成系统当天）
    trade_date = pattern_res.get("latest_trade_date") or get_latest_trade_date() or datetime.now().strftime("%Y-%m-%d")
    sectors = fetcher.get_sector_fund_flow()

    if save_db:
        conn = get_conn()
        cur = conn.cursor()
        cur.execute("DELETE FROM daily_sector_flow WHERE trade_date = ?", (trade_date,))
        for r_type in ("inflow_top5", "outflow_top5", "gain_top5"):
            for s in sectors.get(r_type, []):
                cur.execute(
                    """INSERT INTO daily_sector_flow
                       (trade_date, rank_type, sector_name, change_pct, net_inflow, rank_num)
                       VALUES (?, ?, ?, ?, ?, ?)""",
                    (trade_date, r_type, s["sector_name"], s["change_pct"], s["net_inflow_yi"], s["rank"]),
                )
        conn.commit()
        conn.close()

    # 给初筛出的 <=40 只附加上主营业务前 2 项（命中缓存零耗时）
    for c in pattern_res.get("candidates", []):
        c["main_business"] = fetcher.get_business_ratio(c["code"])[:2]

    return {
        "trade_date": trade_date,
        "sectors": sectors,
        "kline_scan": pattern_res,
    }


@app.post("/api/postmarket/save_top10")
def save_top10(req: SaveTop10Request):
    """保存 DeepSeek 终选出的当日 Top 10 形态股到 SQLite"""
    conn = get_conn()
    cur = conn.cursor()
    trade_date = req.trade_date
    if not trade_date:
        # 缺省取本地最新已入库的交易日，没有存档再查大盘最新 K 线
        cur.execute("SELECT MAX(trade_date) FROM daily_sector_flow")
        row = cur.fetchone()
        trade_date = (row[0] if row else None) or get_latest_trade_date() or datetime.now().strftime("%Y-%m-%d")
    cur.execute("DELETE FROM daily_top10_picks WHERE trade_date = ?", (trade_date,))
    for p in req.picks:
        cur.execute(
            """INSERT INTO daily_top10_picks
               (trade_date, stock_code, stock_name, pattern_type, hot_rank, ai_reason)
               VALUES (?, ?, ?, ?, ?, ?)""",
            (trade_date, p.stock_code, p.stock_name, p.pattern_type, p.hot_rank, p.ai_reason),
        )
    conn.commit()
    conn.close()
    return {"status": "saved", "trade_date": trade_date, "count": len(req.picks)}


@app.get("/api/history/15d")
def query_15d_history(days: int = 15):
    """查询近 15 个交易日板块资金持续性演变 + 历史 Top 10 存档"""
    conn = get_conn()
    conn.row_factory = sqlite3.Row
    cur = conn.cursor()

    cur.execute(
        "SELECT DISTINCT trade_date FROM daily_sector_flow ORDER BY trade_date DESC LIMIT ?",
        (days,),
    )
    dates = [r["trade_date"] for r in cur.fetchall()]
    if not dates:
        conn.close()
        return {"dates": [], "persistent_inflow_sectors": [], "persistent_outflow_sectors": [], "top10_history": []}

    placeholders = ",".join("?" * len(dates))

    cur.execute(
        f"""SELECT sector_name, COUNT(*) AS hit_days, ROUND(SUM(net_inflow), 2) AS total_inflow_yi
            FROM daily_sector_flow
            WHERE rank_type = 'inflow_top5' AND trade_date IN ({placeholders})
            GROUP BY sector_name
            ORDER BY hit_days DESC, total_inflow_yi DESC LIMIT 10""",
        dates,
    )
    inflow_summary = [dict(r) for r in cur.fetchall()]

    cur.execute(
        f"""SELECT sector_name, COUNT(*) AS hit_days, ROUND(SUM(net_inflow), 2) AS total_outflow_yi
            FROM daily_sector_flow
            WHERE rank_type = 'outflow_top5' AND trade_date IN ({placeholders})
            GROUP BY sector_name
            ORDER BY hit_days DESC, total_outflow_yi ASC LIMIT 10""",
        dates,
    )
    outflow_summary = [dict(r) for r in cur.fetchall()]

    cur.execute(
        f"""SELECT trade_date, stock_code, stock_name, pattern_type, ai_reason, next_day_open_pct, next_day_close_pct
            FROM daily_top10_picks
            WHERE trade_date IN ({placeholders})
            ORDER BY trade_date DESC, id ASC""",
        dates,
    )
    top10_history = [dict(r) for r in cur.fetchall()]

    conn.close()
    return {
        "dates": dates,
        "persistent_inflow_sectors": inflow_summary,
        "persistent_outflow_sectors": outflow_summary,
        "top10_history": top10_history,
    }
