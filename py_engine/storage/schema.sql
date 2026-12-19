-- 1. 每日板块资金与涨幅存档（正负前五）
CREATE TABLE IF NOT EXISTS daily_sector_flow (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    trade_date TEXT NOT NULL,
    rank_type TEXT NOT NULL,           -- 'inflow_top5' | 'outflow_top5' | 'gain_top5'
    sector_name TEXT NOT NULL,
    change_pct REAL,
    net_inflow REAL,                   -- 主力净流入(亿元)
    rank_num INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_sector_date ON daily_sector_flow(trade_date, rank_type);

-- 2. 每日核心股与资金流向存档（带细分与业务占比）
CREATE TABLE IF NOT EXISTS daily_core_stocks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    trade_date TEXT NOT NULL,
    category TEXT NOT NULL,            -- 'sector_core' | 'inflow_top5' | 'outflow_top5'
    sector_name TEXT,
    stock_code TEXT NOT NULL,
    stock_name TEXT NOT NULL,
    change_pct REAL,
    net_inflow REAL,
    sub_segment TEXT,
    business_ratio REAL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_core_date ON daily_core_stocks(trade_date, stock_code);

-- 3. 每日人气前1000筛选出的 Top 10 形态股（含次日表现回填）
CREATE TABLE IF NOT EXISTS daily_top10_picks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    trade_date TEXT NOT NULL,
    stock_code TEXT NOT NULL,
    stock_name TEXT NOT NULL,
    pattern_type TEXT NOT NULL,        -- '吸筹待涨' | '大概率反抽' | '准备突破' | '主升趋势'
    hot_rank INTEGER,
    ai_reason TEXT,
    next_day_open_pct REAL,
    next_day_close_pct REAL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_top10_date ON daily_top10_picks(trade_date);

-- 4. 上市公司主营构成静态缓存
CREATE TABLE IF NOT EXISTS stock_business_cache (
    stock_code TEXT PRIMARY KEY,
    stock_name TEXT,
    report_date TEXT,
    main_business_json TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
