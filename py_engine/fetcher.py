import re
import time
import random
import sqlite3
import json
from datetime import datetime, timedelta
from typing import List, Dict, Any, Optional

import requests
import akshare as ak
import pandas as pd

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
    "Referer": "https://vip.stock.finance.sina.com.cn/moneyflow/",
}

BROAD_SECTOR_BLACKLIST = {
    "融资融券", "转融券标的", "深股通", "沪股通", "标普道琼斯A股",
    "富时罗素概念", "富时罗素概念股", "MSCI概念", "证金持股", "中央汇金持股",
    "同花顺漂亮100", "同花顺中特估100", "同花顺果指数", "高股息精选",
    "破净股", "百元股", "昨日涨停", "昨日连板", "昨日首板",
    "核准制次新股", "注册制次新股", "参股新三板", "股权转让(并购重组)",
}


class CircuitBreaker:
    """防封熔断器：接口报错后强制冷却，绝不硬撞"""
    def __init__(self, cooldown_sec: int = 360):
        self.cooldown_sec = cooldown_sec
        self._blocked_until: Dict[str, float] = {}

    def is_open(self, source: str) -> bool:
        return time.time() < self._blocked_until.get(source, 0)

    def trip(self, source: str, reason: str = ""):
        self._blocked_until[source] = time.time() + self.cooldown_sec
        print(f"[CircuitBreaker] {source} 触发熔断，冷却 {self.cooldown_sec}s。原因: {reason}")


def parse_cn_amount_yi(val: Any) -> float:
    """将 '4.04亿' / '-8500万' / 4.04 等统一转为浮点数（单位：亿元）"""
    if val is None or (isinstance(val, float) and pd.isna(val)):
        return 0.0
    if isinstance(val, (int, float)):
        return float(val)
    s = str(val).strip().replace(",", "").replace("+", "")
    if not s or s in ("-", "--"):
        return 0.0
    try:
        if s.endswith("亿"):
            return float(s[:-1])
        if s.endswith("万"):
            return float(s[:-1]) / 10000.0
        return float(s)
    except ValueError:
        return 0.0


def parse_pct(val: Any) -> float:
    """将 '+4.77%' / '-1.2%' / 4.77 统一转为浮点数"""
    if val is None or (isinstance(val, float) and pd.isna(val)):
        return 0.0
    if isinstance(val, (int, float)):
        return float(val)
    s = str(val).strip().replace("%", "").replace("+", "")
    if not s or s in ("-", "--"):
        return 0.0
    try:
        return float(s)
    except ValueError:
        return 0.0


def is_st_or_delist(name: str) -> bool:
    name = str(name or "").strip().upper()
    return ("ST" in name) or ("退" in name)


def is_valid_a_share(code: str, name: str, allow_kc: bool = False, allow_bj: bool = False) -> bool:
    code = str(code).zfill(6)
    name = str(name or "").strip()

    if code.startswith(("51", "52", "56", "58", "15", "16", "18", "50")):
        return False
    if re.search(r"(ETF|LOF|债|REIT|货币|指数)", name, re.I):
        return False
    if is_st_or_delist(name):
        return False
    if re.match(r"^[NC]\S+", name):
        return False
    if not allow_kc and code.startswith("688"):
        return False
    if not allow_bj and code.startswith(("4", "8", "92")):
        return False
    return True


def format_tencent_code(code: str) -> str:
    code = str(code).zfill(6)
    if code.startswith(("6", "9")):
        return f"sh{code}"
    if code.startswith(("0", "3")):
        return f"sz{code}"
    return f"bj{code}"


class AShareFetcher:
    def __init__(self, db_path: str = "storage/ashare.db"):
        self.db_path = db_path
        self.cb = CircuitBreaker(cooldown_sec=360)
        self._tick_cache: Dict[tuple, Dict[str, Any]] = {}
        self._resolved_trade_date: Optional[str] = None
        self._sector_cache: Optional[Dict[str, Any]] = None

    def get_active_pool(self, target_size: int = 300, allow_kc: bool = False, allow_bj: bool = False) -> List[Dict[str, Any]]:
        """获取合成活跃池（东财人气100 + 新浪成交额活跃榜），自动去重与硬过滤"""
        raw_items = []

        if not self.cb.is_open("em_hot"):
            try:
                em_df = ak.stock_hot_rank_em()
                for idx, row in em_df.iterrows():
                    code = str(row["代码"]).replace("SH", "").replace("SZ", "").replace("BJ", "")
                    name = row.get("股票名称") or row.get("名称") or ""
                    raw_items.append({"code": code, "name": str(name), "hot_rank": idx + 1, "source": "em_hot"})
            except Exception as e:
                self.cb.trip("em_hot", str(e))

        pages_needed = max(4, (target_size // 80) + 1)
        url = "https://vip.stock.finance.sina.com.cn/quotes_service/api/json_v2.php/MoneyFlow.ssl_bkzj_ssggzj"
        for page in range(1, pages_needed + 1):
            if self.cb.is_open("sina_active"):
                break
            try:
                resp = requests.get(
                    f"{url}?page={page}&num=100&sort=turnover&asc=0",
                    headers=HEADERS,
                    timeout=8,
                ).json()
                if not isinstance(resp, list):
                    break
                for item in resp:
                    sym = str(item.get("symbol", "")).replace("sh", "").replace("sz", "").replace("bj", "")
                    raw_items.append({"code": sym, "name": str(item.get("name", "")), "hot_rank": None, "source": "sina"})
            except Exception as e:
                self.cb.trip("sina_active", str(e))
                break
            time.sleep(random.uniform(0.2, 0.35))

        seen = set()
        pool = []
        for item in raw_items:
            code, name = item["code"], item["name"]
            if code in seen:
                continue
            seen.add(code)
            if is_valid_a_share(code, name, allow_kc=allow_kc, allow_bj=allow_bj):
                pool.append(item)
                if len(pool) >= target_size:
                    break
        return pool

    def get_batch_snapshots(self, codes: List[str]) -> pd.DataFrame:
        """腾讯批量快照（每批80只）"""
        results = []
        batch_size = 80
        for i in range(0, len(codes), batch_size):
            batch = [format_tencent_code(c) for c in codes[i : i + batch_size]]
            try:
                resp = requests.get(f"http://qt.gtimg.cn/q={','.join(batch)}", timeout=6)
                for line in resp.text.strip().split("\n"):
                    parts = line.split("~")
                    if len(parts) > 40:
                        outer = float(parts[7] or 0)
                        inner = float(parts[8] or 0)
                        total_vol = outer + inner
                        results.append({
                            "code": parts[2],
                            "name": parts[1],
                            "price": float(parts[3] or 0),
                            "change_pct": float(parts[32] or 0),
                            "amount_wan": float(parts[37] or 0),
                            "outer_vol": outer,
                            "inner_vol": inner,
                            "buy_ratio": round(outer / total_vol, 4) if total_vol > 0 else 0.5,
                            "turnover_rate": float(parts[38] or 0),
                        })
            except Exception as e:
                print(f"[Tencent Snapshot] 批次 {i} 异常: {e}")
            time.sleep(random.uniform(0.1, 0.2))
        return pd.DataFrame(results)

    def get_sector_fund_flow(self, cache_ttl_sec: int = 180, force_refresh: bool = False) -> Dict[str, List[Dict[str, Any]]]:
        """同花顺概念资金流：数值清洗 + 按净额/涨幅分别排序 + 标记领涨ST（180 秒内存缓存）"""
        cached = self._sector_cache
        if (
            not force_refresh
            and cached
            and (time.time() - cached["ts"] < cache_ttl_sec)
            and any(cached["data"].get(k) for k in ("inflow_top5", "outflow_top5", "gain_top5"))
        ):
            return cached["data"]

        if self.cb.is_open("ths_sector"):
            return {"inflow_top5": [], "outflow_top5": [], "gain_top5": []}

        try:
            df = ak.stock_fund_flow_concept_ths()
            df = df.copy()
            df["net_inflow_yi"] = df["净额"].apply(parse_cn_amount_yi)
            df["change_pct"] = df["行业-涨跌幅"].apply(parse_pct)
            df["leader_pct"] = df["领涨股-涨跌幅"].apply(parse_pct)
            df["leader_is_st"] = df["领涨股"].apply(is_st_or_delist)

            # 过滤宽基/伪概念与超大样本概念，避免资金流噪音霸榜
            df = df[~df["行业"].isin(BROAD_SECTOR_BLACKLIST)]
            df = df[pd.to_numeric(df["公司家数"], errors="coerce").fillna(0) <= 800]

            def to_records(sub_df: pd.DataFrame) -> List[Dict[str, Any]]:
                out = []
                for rank, (_, r) in enumerate(sub_df.iterrows(), start=1):
                    leader_name = str(r["领涨股"])
                    out.append({
                        "rank": rank,
                        "sector_name": str(r["行业"]),
                        "change_pct": round(r["change_pct"], 2),
                        "net_inflow_yi": round(r["net_inflow_yi"], 2),
                        "stock_count": int(r["公司家数"]) if pd.notna(r["公司家数"]) else 0,
                        "leader_name": None if r["leader_is_st"] else leader_name,
                        "leader_filtered_st": leader_name if r["leader_is_st"] else None,
                        "leader_pct": round(r["leader_pct"], 2),
                    })
                return out

            inflow_top5 = to_records(df.sort_values("net_inflow_yi", ascending=False).head(5))
            outflow_top5 = to_records(df.sort_values("net_inflow_yi", ascending=True).head(5))
            gain_top5 = to_records(df.sort_values("change_pct", ascending=False).head(5))

            result = {
                "inflow_top5": inflow_top5,
                "outflow_top5": outflow_top5,
                "gain_top5": gain_top5,
            }
            self._sector_cache = {"ts": time.time(), "data": result}
            return result
        except Exception as e:
            self.cb.trip("ths_sector", str(e))
            return {"inflow_top5": [], "outflow_top5": [], "gain_top5": []}

    def get_intraday_ticks(self, code: str, cache_ttl_sec: int = 120) -> Optional[pd.DataFrame]:
        """按需拉取开盘至今分笔（新浪源，彻底不用东财 push2；带缓存与熔断保护）"""
        today = datetime.now().strftime("%Y-%m-%d")
        key = (today, code)
        cached = self._tick_cache.get(key)
        if cached and (time.time() - cached["ts"] < cache_ttl_sec):
            return cached["df"]

        if self.cb.is_open("sina_ticks"):
            return None

        kind_map = {"U": "买盘", "D": "卖盘", "E": "中性盘", "B": "买盘", "S": "卖盘"}
        try:
            symbol = format_tencent_code(code)
            raw = None
            # ① 已有已确认交易日：直接复用，不再逐天探测
            if self._resolved_trade_date:
                time.sleep(random.uniform(0.25, 0.5))
                try:
                    part = ak.stock_intraday_sina(symbol=symbol, date=self._resolved_trade_date)
                except Exception:
                    part = None
                if part is not None and not part.empty:
                    raw = part
            # ② 首次或复用日期返回空：最多往前找 5 个自然日，成功后写入缓存
            if raw is None:
                for back in range(0, 5):
                    day = (datetime.now() - timedelta(days=back)).strftime("%Y%m%d")
                    time.sleep(random.uniform(0.25, 0.5))
                    try:
                        part = ak.stock_intraday_sina(symbol=symbol, date=day)
                    except Exception:
                        part = None
                    if part is not None and not part.empty:
                        raw = part
                        self._resolved_trade_date = day
                        break
            if raw is None or raw.empty:
                return None

            vol = pd.to_numeric(raw["volume"], errors="coerce").fillna(0)
            # 新浪 volume 单位是股（25500 = 255 手）；若整体很小则视为已是手
            if len(vol) and vol.max() >= 1000 and bool((vol % 100 == 0).all()):
                vol = vol / 100.0

            df = pd.DataFrame({
                "时间": raw["ticktime"].astype(str),
                "成交价": pd.to_numeric(raw["price"], errors="coerce"),
                "手数": vol,
                "买卖盘性质": raw["kind"].astype(str).str.upper().map(kind_map).fillna("中性盘"),
            })
            self._tick_cache[key] = {"ts": time.time(), "df": df}
            return df
        except Exception as e:
            self.cb.trip("sina_ticks", str(e))
            return None

    def get_business_ratio(self, code: str) -> List[Dict[str, Any]]:
        """获取主营构成及营收占比（优先读本地 SQLite 缓存，未命中再查东财）"""
        conn = sqlite3.connect(self.db_path)
        cur = conn.cursor()
        cur.execute("SELECT main_business_json FROM stock_business_cache WHERE stock_code = ?", (code,))
        row = cur.fetchone()
        if row:
            conn.close()
            return json.loads(row[0])

        try:
            prefix = "SH" if code.startswith("6") else "SZ"
            df = ak.stock_zygc_em(symbol=f"{prefix}{code}")
            latest_date = str(df["报告日期"].iloc[0])
            latest_df = df[df["报告日期"].astype(str) == latest_date]
            items = []
            for _, r in latest_df.iterrows():
                ratio = parse_pct(r.get("收入比例"))
                if ratio > 0:
                    items.append({
                        "type": str(r.get("分类类型", "")),
                        "product": str(r.get("主营构成", "")),
                        "ratio": round(ratio * 100 if ratio <= 1 else ratio, 2),
                    })
            items.sort(key=lambda x: x["ratio"], reverse=True)
            cur.execute(
                """INSERT OR REPLACE INTO stock_business_cache (stock_code, report_date, main_business_json)
                   VALUES (?, ?, ?)""",
                (code, latest_date, json.dumps(items[:8], ensure_ascii=False)),
            )
            conn.commit()
            conn.close()
            return items[:8]
        except Exception as e:
            conn.close()
            print(f"[BusinessCache] {code} 拉取失败: {e}")
            return []
