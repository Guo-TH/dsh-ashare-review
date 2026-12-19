from datetime import datetime, timedelta
from typing import Dict, Any, List, Optional
import pandas as pd
import numpy as np
import baostock as bs


def analyze_intraday_ticks(tick_df: Optional[pd.DataFrame], open_price: float = 0.0) -> Dict[str, Any]:
    """
    基于开盘至今 3 秒分笔明细，平替 Level-2 识别：
    1. 无量拉升（一票否决防爆头）
    2. 隐蔽吸筹（横盘+主动买盘持续占优）
    3. 良性洗盘（回调缩量）
    4. 冲高回落诱多
    """
    if tick_df is None or tick_df.empty:
        return {"ok": False, "score": 0, "risk_veto": False, "tags": ["无分笔数据"], "metrics": {}}

    df = tick_df.copy()
    # 兼容 AKShare stock_intraday_em 字段: 时间, 成交价, 手数, 买卖盘性质
    time_col = "时间" if "时间" in df.columns else df.columns[0]
    price_col = "成交价" if "成交价" in df.columns else df.columns[1]
    vol_col = "手数" if "手数" in df.columns else df.columns[2]
    side_col = "买卖盘性质" if "买卖盘性质" in df.columns else df.columns[-1]

    df["price"] = pd.to_numeric(df[price_col], errors="coerce")
    df["vol"] = pd.to_numeric(df[vol_col], errors="coerce").fillna(0)
    df = df.dropna(subset=["price"])
    if df.empty:
        return {"ok": False, "score": 0, "risk_veto": False, "tags": ["分笔为空"], "metrics": {}}

    df["minute"] = df[time_col].astype(str).str.slice(0, 5)
    side_str = df[side_col].astype(str)
    is_buy = side_str.str.contains("买|B", case=False, na=False)
    is_sell = side_str.str.contains("卖|S", case=False, na=False)

    buy_lots = float(df.loc[is_buy, "vol"].sum())
    sell_lots = float(df.loc[is_sell, "vol"].sum())
    active_total = buy_lots + sell_lots
    buy_ratio = round(buy_lots / active_total, 4) if active_total > 0 else 0.5
    cum_net_buy_lots = round(buy_lots - sell_lots, 1)

    # 聚合到 1 分钟线用于量价计算
    min_df = df.groupby("minute", sort=True).agg(
        open=("price", "first"),
        high=("price", "max"),
        low=("price", "min"),
        close=("price", "last"),
        vol=("vol", "sum"),
    ).reset_index()

    avg_min_vol = float(min_df["vol"].mean()) if len(min_df) > 0 else 1.0
    tags: List[str] = []
    risk_veto = False
    score = 50

    # 1. 无量拉升检测（一票否决）：任意 3 分钟窗口急拉 >= 2.5% 且该时段量能 < 1.5 倍全天均量
    #    跳过开盘前 4 分钟（09:30–09:33），避免集合竞价后的瞬间跳动误触发
    volumeless_spike = False
    spike_df = min_df[min_df["minute"] >= "09:34"].reset_index(drop=True)
    if len(spike_df) >= 4:
        for i in range(3, len(spike_df)):
            base_p = spike_df.loc[i - 3, "close"]
            cur_p = spike_df.loc[i, "close"]
            if base_p > 0 and (cur_p - base_p) / base_p >= 0.025:
                win_vol = float(spike_df.loc[i - 2 : i, "vol"].mean())
                if win_vol < avg_min_vol * 1.5:
                    volumeless_spike = True
                    break
    if volumeless_spike:
        risk_veto = True
        tags.append("无量拉升/防爆头")
        score -= 35

    # 2. 冲高回落诱多检测
    day_high = float(df["price"].max())
    day_low = float(df["price"].min())
    cur_price = float(df["price"].iloc[-1])
    ref_base = open_price if open_price > 0 else float(df["price"].iloc[0])
    if day_high > ref_base * 1.045:
        drawdown_ratio = (day_high - cur_price) / max(day_high - ref_base, 1e-6)
        if drawdown_ratio > 0.45:
            risk_veto = True
            tags.append("冲高回落/诱多嫌疑")
            score -= 25

    # 3. 隐蔽吸筹检测：最近 15 分钟振幅 < 1.5% 且主动买盘 > 62%
    if len(min_df) >= 15:
        recent_mins = set(min_df["minute"].tail(15))
        r_df = df[df["minute"].isin(recent_mins)]
        r_high, r_low = float(r_df["price"].max()), float(r_df["price"].min())
        r_amp = (r_high - r_low) / max(r_low, 1e-6)
        r_side = r_df[side_col].astype(str)
        r_buy = float(r_df.loc[r_side.str.contains("买|B", case=False, na=False), "vol"].sum())
        r_sell = float(r_df.loc[r_side.str.contains("卖|S", case=False, na=False), "vol"].sum())
        r_ratio = r_buy / max(r_buy + r_sell, 1.0)
        if r_amp < 0.015 and r_ratio >= 0.62:
            tags.append("隐蔽吸筹")
            score += 20

    # 4. 良性洗盘检测：阴线分钟均量 < 阳线分钟均量的 60%
    up_mins = min_df[min_df["close"] >= min_df["open"]]
    down_mins = min_df[min_df["close"] < min_df["open"]]
    if len(up_mins) >= 3 and len(down_mins) >= 3:
        if float(down_mins["vol"].mean()) < float(up_mins["vol"].mean()) * 0.6:
            tags.append("缩量良性洗盘")
            score += 15

    # 5. 全天主动买盘加分
    if buy_ratio >= 0.60 and cum_net_buy_lots > 0:
        tags.append("主动买盘占优")
        score += 15
    elif buy_ratio <= 0.42:
        tags.append("主动抛压偏重")
        score -= 15

    score = max(0, min(100, score))
    return {
        "ok": True,
        "score": score,
        "risk_veto": risk_veto,
        "tags": tags,
        "metrics": {
            "buy_ratio": buy_ratio,
            "cum_net_buy_lots": cum_net_buy_lots,
            "day_high": day_high,
            "day_low": day_low,
            "cur_price": cur_price,
            "tick_count": len(df),
        },
    }


def _to_bs_code(code: str) -> Optional[str]:
    code = str(code).zfill(6)
    if code.startswith(("6", "9")):
        return f"sh.{code}"
    if code.startswith(("0", "3")):
        return f"sz.{code}"
    return None  # baostock 暂不含北交所


def _classify_kline(df: pd.DataFrame) -> Optional[Dict[str, Any]]:
    """对单只股票的近 60 日 K 线做 4 类形态量化判定"""
    if len(df) < 30:
        return None

    close = df["close"].values
    high = df["high"].values
    low = df["low"].values
    open_p = df["open"].values
    vol = df["volume"].values
    pct = df["pctChg"].values
    turn = df["turn"].values

    ma5 = pd.Series(close).rolling(5).mean().values
    ma10 = pd.Series(close).rolling(10).mean().values
    ma20 = pd.Series(close).rolling(20).mean().values

    c0, h0, l0, o0 = close[-1], high[-1], low[-1], open_p[-1]
    v_ma5 = float(np.mean(vol[-5:]))
    v_ma10_prev = float(np.mean(vol[-15:-5])) if len(vol) >= 15 else v_ma5
    vol_ratio_5 = v_ma5 / max(v_ma10_prev, 1.0)
    today_vol_ratio = vol[-1] / max(float(np.mean(vol[-6:-1])), 1.0)

    # 形态 1：正在走主升趋势（多头排列 + 沿5日线稳步推升 + 换手健康无天量滞涨）
    ret_20 = (c0 - close[-20]) / max(close[-20], 1e-6) * 100
    upper_shadow = (h0 - max(c0, o0)) / max(c0, 1e-6)
    if (
        ma5[-1] > ma10[-1] > ma20[-1]
        and c0 >= ma5[-1] * 0.98
        and 10.0 <= ret_20 <= 65.0
        and 3.0 <= turn[-1] <= 20.0
        and not (today_vol_ratio > 2.5 and upper_shadow > 0.03)
    ):
        return {
            "pattern": "主升趋势",
            "score": round(70 + min(ret_20, 30) * 0.6, 1),
            "detail": f"20日涨幅{ret_20:.1f}%, 均线多头, 换手{turn[-1]:.1f}%",
        }

    # 形态 2：准备突破（贴近30~60日箱体上沿 < 3.5% + 均线粘合 + 放量收阳）
    box_high = float(np.max(high[-40:-1]))
    dist_to_high = (box_high - c0) / max(box_high, 1e-6)
    ma_spread = (max(ma5[-1], ma10[-1], ma20[-1]) - min(ma5[-1], ma10[-1], ma20[-1])) / max(c0, 1e-6)
    if -0.01 <= dist_to_high <= 0.035 and ma_spread <= 0.045 and pct[-1] > 0 and today_vol_ratio >= 1.2:
        return {
            "pattern": "准备突破",
            "score": round(75 + min(today_vol_ratio, 3.0) * 6, 1),
            "detail": f"距40日高点{dist_to_high*100:.1f}%, 均线粘合{ma_spread*100:.1f}%, 量比{today_vol_ratio:.2f}",
        }

    # 形态 3：大概率反抽（近15日有强拉基因 + 近3~5日缩量回调至10/20日线 + 当日止跌）
    had_surge = bool(np.any(pct[-15:-3] >= 7.0))
    pullback_vol = float(np.mean(vol[-4:-1])) < float(np.mean(vol[-12:-4])) * 0.75
    near_support = abs(c0 - ma10[-1]) / max(ma10[-1], 1e-6) <= 0.03 or abs(c0 - ma20[-1]) / max(ma20[-1], 1e-6) <= 0.03
    lower_shadow = (min(c0, o0) - l0) / max(c0, 1e-6)
    stabilized = (pct[-1] >= -1.0) or (lower_shadow >= 0.02)
    if had_surge and pullback_vol and near_support and stabilized and c0 < float(np.max(high[-15:-2])) * 0.94:
        return {
            "pattern": "大概率反抽",
            "score": round(72 + (10 if lower_shadow >= 0.02 else 4), 1),
            "detail": f"前期强拉后缩量回踩支撑, 当日涨跌{pct[-1]:.2f}%",
        }

    # 形态 4：吸筹待涨（近15日低位横盘振幅 < 16% + 近5日温和放量 + 红肥绿瘦）
    box_amp = (float(np.max(high[-15:])) - float(np.min(low[-15:]))) / max(float(np.min(low[-15:])), 1e-6)
    up_vol = float(np.mean(vol[-10:][close[-10:] >= open_p[-10:]])) if np.any(close[-10:] >= open_p[-10:]) else 0.0
    dn_vol = float(np.mean(vol[-10:][close[-10:] < open_p[-10:]])) if np.any(close[-10:] < open_p[-10:]) else 1.0
    if box_amp <= 0.16 and 1.15 <= vol_ratio_5 <= 2.3 and up_vol > dn_vol * 1.15:
        return {
            "pattern": "吸筹待涨",
            "score": round(70 + min(vol_ratio_5, 2.2) * 8, 1),
            "detail": f"15日振幅{box_amp*100:.1f}%, 5日量比{vol_ratio_5:.2f}, 阳量/阴量={up_vol/max(dn_vol,1):.2f}",
        }

    return None


def get_latest_trade_date() -> Optional[str]:
    """用上证指数最新一根日 K 的日期作为实际最新交易日（不依赖系统日期，周末/节假日不会错位）"""
    lg = bs.login()
    if lg.error_code != "0":
        return None
    try:
        end_date = datetime.now().strftime("%Y-%m-%d")
        start_date = (datetime.now() - timedelta(days=20)).strftime("%Y-%m-%d")
        rs = bs.query_history_k_data_plus(
            "sh.000001", "date", start_date=start_date, end_date=end_date, frequency="d", adjustflag="3"
        )
        last = None
        while rs.error_code == "0" and rs.next():
            last = rs.get_row_data()[0]
        return last
    finally:
        bs.logout()


def scan_kline_patterns(pool: List[Dict[str, Any]], max_per_pattern: int = 10) -> Dict[str, Any]:
    """
    盘后对活跃池（最多 1000 只）用 Baostock 拉取近 60 个交易日 K 线，
    筛选 4 类形态，每类最多输出 max_per_pattern 只（合计 <= 40 只）供 DeepSeek 终选 Top 10。
    """
    end_date = datetime.now().strftime("%Y-%m-%d")
    start_date = (datetime.now() - timedelta(days=110)).strftime("%Y-%m-%d")

    buckets: Dict[str, List[Dict[str, Any]]] = {
        "吸筹待涨": [],
        "大概率反抽": [],
        "准备突破": [],
        "主升趋势": [],
    }

    lg = bs.login()
    if lg.error_code != "0":
        return {"ok": False, "error": f"baostock login failed: {lg.error_msg}", "candidates": []}

    scanned = 0
    latest_trade_date: Optional[str] = None
    try:
        for item in pool:
            bs_code = _to_bs_code(item["code"])
            if not bs_code:
                continue
            rs = bs.query_history_k_data_plus(
                bs_code,
                "date,open,high,low,close,volume,turn,pctChg",
                start_date=start_date,
                end_date=end_date,
                frequency="d",
                adjustflag="2",  # 前复权
            )
            rows = []
            while rs.error_code == "0" and rs.next():
                rows.append(rs.get_row_data())
            if len(rows) < 30:
                continue

            d = str(rows[-1][0])
            if d and (latest_trade_date is None or d > latest_trade_date):
                latest_trade_date = d

            scanned += 1
            kdf = pd.DataFrame(rows, columns=rs.fields)
            for col in ("open", "high", "low", "close", "volume", "turn", "pctChg"):
                kdf[col] = pd.to_numeric(kdf[col], errors="coerce").fillna(0.0)

            res = _classify_kline(kdf)
            if res:
                buckets[res["pattern"]].append({
                    "code": item["code"],
                    "name": item["name"],
                    "hot_rank": item.get("hot_rank"),
                    "pattern_type": res["pattern"],
                    "score": res["score"],
                    "detail": res["detail"],
                    "latest_close": float(kdf["close"].iloc[-1]),
                    "latest_pct": float(kdf["pctChg"].iloc[-1]),
                })
    finally:
        bs.logout()

    # 每类按得分排序截取前 max_per_pattern 只
    selected: List[Dict[str, Any]] = []
    counts: Dict[str, int] = {}
    for p_name, items in buckets.items():
        items.sort(key=lambda x: x["score"], reverse=True)
        top_items = items[:max_per_pattern]
        counts[p_name] = len(top_items)
        selected.extend(top_items)

    if latest_trade_date is None:
        latest_trade_date = get_latest_trade_date()

    return {
        "ok": True,
        "latest_trade_date": latest_trade_date,
        "scanned_count": scanned,
        "pattern_counts": counts,
        "candidates": selected,
    }
