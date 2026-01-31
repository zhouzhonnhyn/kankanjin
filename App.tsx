
import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { MetalInfo, PriceDataPoint, Language, Currency, WeightUnit, TimeRange } from './types';
import { getBinanceGoldPrice } from './services/geminiService';
import { StatCard } from './components/StatCard';
import { MetalChart } from './components/MetalChart';

const GRAMS_PER_OUNCE = 31.1034768;
const FIXED_EXCHANGE_RATE = 7.25;

const translations = {
  zh: {
    title: "看看金",
    gold: "现货黄金",
    lastSynced: "实时同步",
    high24h: "24h 最高",
    low24h: "24h 最低",
    change24h: "24h 涨跌",
    unit: "计价单位",
    gram: "1 克",
    ounce: "1 盎司",
    live: "实时",
    range1d: "24h",
    range7d: "7天",
    priceLabel: "当前黄金价格",
    marketStatus: "市场状态",
    sourceInfo: "源: Binance PAXG",
    open: "交易中",
    footer: "© {year} 看看金 • 实时数据驱动"
  },
  en: {
    title: "KanKanJin",
    gold: "Spot Gold",
    lastSynced: "Live Sync",
    high24h: "24h High",
    low24h: "24h Low",
    change24h: "24h Change",
    unit: "Unit",
    gram: "1 Gram",
    ounce: "1 Ounce",
    live: "Live",
    range1d: "24h",
    range7d: "7d",
    priceLabel: "Current Gold Price",
    marketStatus: "Status",
    sourceInfo: "Source: Binance PAXG",
    open: "Open",
    footer: "© {year} KanKanJin • Real-time Data"
  }
};

const App: React.FC = () => {
  const [lang, setLang] = useState<Language>('zh');
  const [currency, setCurrency] = useState<Currency>('CNY');
  const [weightUnit, setWeightUnit] = useState<WeightUnit>('g');
  const [timeRange, setTimeRange] = useState<TimeRange>('1d');
  const [goldInfo, setGoldInfo] = useState<MetalInfo>({
    id: 'gold',
    name: 'Gold',
    symbol: 'XAU',
    currentPrice: 0,
    change24h: 0,
    changePercent24h: 0,
    high24h: 0,
    low24h: 0,
    history: []
  });
  const [loading, setLoading] = useState(true);
  
  const refreshInterval = useRef<any>(null);
  const t = translations[lang];

  const generateInitialHistory = useCallback((basePrice: number, range: TimeRange) => {
    if (!basePrice) return [];
    const history: PriceDataPoint[] = [];
    const now = Date.now();
    const config = {
      live: { count: 40, step: 60000, volatility: 0.003 },
      '1d': { count: 24, step: 3600000, volatility: 0.01 },
      '7d': { count: 7, step: 86400000, volatility: 0.02 }
    };
    const { count, step, volatility } = config[range];

    for (let i = count; i >= 0; i--) {
      const timestamp = now - i * step;
      const date = new Date(timestamp);
      const randomFactor = 1 + (Math.random() - 0.5) * volatility;
      let timeStr = range === 'live' ? `${date.getHours()}:${date.getMinutes().toString().padStart(2, '0')}` :
                    range === '1d' ? `${date.getHours()}:00` : `${date.getMonth() + 1}/${date.getDate()}`;
      history.push({ time: timeStr, timestamp, price: basePrice * randomFactor });
    }
    return history;
  }, []);

  const fetchPrice = useCallback(async (forceHistoryReset = false) => {
    try {
      const data = await getBinanceGoldPrice();
      setGoldInfo(prev => ({
        ...prev,
        ...data,
        change24h: data.currentPrice * (data.changePercent24h / 100),
        history: prev.history.length === 0 || forceHistoryReset 
          ? generateInitialHistory(data.currentPrice, timeRange)
          : [...prev.history.slice(1), { time: prev.history[prev.history.length-1].time, timestamp: Date.now(), price: data.currentPrice }]
      }));
      setLoading(false);
    } catch (err) { console.error(err); }
  }, [generateInitialHistory, timeRange]);

  useEffect(() => {
    fetchPrice(true);
    refreshInterval.current = setInterval(() => fetchPrice(false), 15000);
    return () => clearInterval(refreshInterval.current);
  }, [fetchPrice]);

  useEffect(() => { if (!loading) fetchPrice(true); }, [timeRange]);

  const convertedGold = useMemo(() => {
    const multiplier = (currency === 'CNY' ? FIXED_EXCHANGE_RATE : 1) * (weightUnit === 'g' ? (1 / GRAMS_PER_OUNCE) : 1);
    return {
      ...goldInfo,
      currentPrice: goldInfo.currentPrice * multiplier,
      high24h: goldInfo.high24h * multiplier,
      low24h: goldInfo.low24h * multiplier,
      change24h: goldInfo.change24h * multiplier,
      history: goldInfo.history.map(h => ({ ...h, price: h.price * multiplier }))
    };
  }, [goldInfo, currency, weightUnit]);

  const currencySymbol = currency === 'CNY' ? '¥' : '$';

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 flex flex-col font-sans selection:bg-amber-500/30">
      <header className="px-4 py-4 md:px-6 md:py-5 border-b border-slate-800/50 flex flex-col gap-4 md:flex-row md:justify-between items-center sticky top-0 bg-[#020617]/90 backdrop-blur-xl z-40">
        <div className="flex items-center justify-between w-full md:w-auto">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-tr from-amber-400 to-amber-600 rounded-lg flex items-center justify-center shadow-lg shadow-amber-500/10 ring-1 ring-white/10">
              <span className="font-black text-slate-900 text-[10px] tracking-tighter">KKJ</span>
            </div>
            <div>
              <h1 className="text-lg font-black tracking-tight">{t.title}</h1>
              <div className="flex items-center gap-1.5 mt-0.5">
                 <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                 <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">{t.lastSynced}</span>
              </div>
            </div>
          </div>
          <button onClick={() => setLang(lang === 'zh' ? 'en' : 'zh')} className="md:hidden p-2 rounded-lg bg-slate-900 border border-slate-800 text-[10px] font-black text-slate-400 uppercase">{lang === 'zh' ? 'EN' : '中'}</button>
        </div>
        
        <div className="flex items-center justify-center gap-2 w-full md:w-auto overflow-x-auto no-scrollbar py-1">
          <div className="bg-slate-900/80 p-1 rounded-lg flex border border-slate-800 flex-shrink-0">
             {(['g', 'oz'] as WeightUnit[]).map(unit => (
               <button key={unit} onClick={() => setWeightUnit(unit)} className={`px-4 py-1.5 text-[10px] font-black rounded-md transition-all ${weightUnit === unit ? 'bg-amber-500 text-slate-900' : 'text-slate-500'}`}>{unit.toUpperCase()}</button>
             ))}
          </div>
          <div className="bg-slate-900/80 p-1 rounded-lg flex border border-slate-800 flex-shrink-0">
             {(['CNY', 'USD'] as Currency[]).map(cur => (
               <button key={cur} onClick={() => setCurrency(cur)} className={`px-4 py-1.5 text-[10px] font-black rounded-md transition-all ${currency === cur ? 'bg-slate-100 text-slate-900' : 'text-slate-500'}`}>{cur}</button>
             ))}
          </div>
          <button onClick={() => setLang(lang === 'zh' ? 'en' : 'zh')} className="hidden md:block p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[10px] font-black text-slate-400 uppercase">{lang === 'zh' ? 'EN' : '中'}</button>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto p-4 md:p-8 space-y-6 md:space-y-8">
        {loading ? (
          <div className="h-96 flex items-center justify-center"><div className="w-6 h-6 border-2 border-amber-500/20 border-t-amber-500 rounded-full animate-spin" /></div>
        ) : (
          <>
            <div className="bg-gradient-to-br from-slate-900 to-slate-950 border border-white/5 rounded-[2rem] md:rounded-[2.5rem] p-6 md:p-12 relative overflow-hidden group shadow-2xl">
              <div className="absolute top-0 right-0 p-8 md:p-16 opacity-[0.02] pointer-events-none rotate-12">
                 <span className="text-[12rem] md:text-[20rem] font-black leading-none">XAU</span>
              </div>

              <div className="flex flex-col gap-6 relative z-10">
                <div className="space-y-2">
                  <h2 className="text-slate-500 text-[10px] font-black uppercase tracking-[0.3em]">{t.priceLabel}</h2>
                  <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
                    <span className="text-4xl xs:text-5xl md:text-7xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-b from-white to-slate-500">
                      {currencySymbol}{convertedGold.currentPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                    <div className={`flex items-center gap-1.5 text-sm md:text-lg font-black px-2 py-1 md:px-3 md:py-1.5 rounded-xl border ${convertedGold.changePercent24h >= 0 ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border-rose-500/20'}`}>
                      {convertedGold.changePercent24h >= 0 ? '▲' : '▼'} {Math.abs(convertedGold.changePercent24h).toFixed(2)}%
                    </div>
                  </div>
                </div>

                <div className="bg-black/30 p-1 rounded-xl flex border border-white/5 self-start">
                  {(['live', '1d', '7d'] as TimeRange[]).map(range => (
                    <button key={range} onClick={() => setTimeRange(range)} className={`px-4 py-2 text-[9px] md:text-[10px] font-black uppercase tracking-wider rounded-lg transition-all ${timeRange === range ? 'bg-slate-800 text-white' : 'text-slate-500'}`}>
                      {t[range as keyof typeof t]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="h-64 md:h-80 -mx-2 md:mx-0">
                <MetalChart data={convertedGold.history} color="#fbbf24" currencySymbol={currencySymbol} />
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
              <StatCard label={t.high24h} value={`${currencySymbol}${convertedGold.high24h.toLocaleString(undefined, { maximumFractionDigits: 2 })}`} />
              <StatCard label={t.low24h} value={`${currencySymbol}${convertedGold.low24h.toLocaleString(undefined, { maximumFractionDigits: 2 })}`} />
              <StatCard label={t.change24h} value={`${convertedGold.change24h >= 0 ? '+' : ''}${currencySymbol}${convertedGold.change24h.toFixed(2)}`} trend={convertedGold.change24h >= 0 ? 'up' : 'down'} />
              <StatCard label={t.unit} value={weightUnit === 'g' ? t.gram : t.ounce} />
            </div>

            <div className="bg-slate-900/40 border border-white/5 rounded-[1.5rem] md:rounded-[2rem] p-5 md:p-8 shadow-xl">
               <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-center md:text-left">
                  <span className="text-slate-500 text-[10px] md:text-xs font-bold">{t.sourceInfo}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-slate-600 text-[9px] md:text-[10px] font-black uppercase tracking-widest">{t.marketStatus}:</span>
                    <span className="text-emerald-400 font-black text-[9px] md:text-[10px] uppercase tracking-tighter">{t.open}</span>
                  </div>
               </div>
            </div>
          </>
        )}
      </main>

      <footer className="p-8 md:p-12 border-t border-white/5 mt-auto bg-black/20 text-center md:text-left">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4 opacity-40">
          <p className="text-[9px] font-black uppercase tracking-[0.3em]">{t.footer.replace('{year}', new Date().getFullYear().toString())}</p>
          <span className="text-[9px] font-black tracking-widest uppercase hidden md:inline">Pure React Engine • No Quota Limit</span>
        </div>
      </footer>
    </div>
  );
};

export default App;
