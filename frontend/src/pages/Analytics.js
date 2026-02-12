import React, { useState, useEffect } from 'react';
import { marketAPI } from '../services/api';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { Search, TrendingUp, BarChart3, Clock, Globe, Zap, ArrowUpRight, ArrowDownRight, Activity, Target } from 'lucide-react';

function Analytics() {
    const [symbol, setSymbol] = useState('AAPL');
    const [period, setPeriod] = useState('1mo');
    const [chartData, setChartData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [stockInfo, setStockInfo] = useState(null);

    useEffect(() => {
        loadChartData();
    }, [symbol, period]);

    const loadChartData = async () => {
        setLoading(true);
        try {
            const response = await marketAPI.getHistoricalData(symbol, period);
            const formatted = response.data.data.map(item => ({
                date: new Date(item.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
                fullDate: new Date(item.timestamp).toLocaleDateString(),
                price: item.close,
                volume: item.volume
            }));
            setChartData(formatted);

            try {
                const quoteRes = await marketAPI.getStockData(symbol);
                setStockInfo(quoteRes.data);
            } catch (e) {
                console.warn('Could not fetch quote for header');
            }
        } catch (error) {
            console.error('Error loading chart:', error);
        } finally {
            setLoading(false);
        }
    };

    const isPositive = chartData.length > 1 ? chartData[chartData.length - 1].price >= chartData[0].price : true;
    const chartColor = isPositive ? '#00ff88' : '#ff3d71';

    return (
        <div className="space-y-8 animate-in">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-white/5">
                <div>
                    <h2 className="text-3xl font-extrabold tracking-tight">Market Intelligence</h2>
                    <p className="text-[#8892b0] text-sm font-medium mt-1">Cross-Asset Technical Discovery & Historical Analysis</p>
                </div>

                <div className="flex gap-4">
                    <div className="relative group w-full md:w-64">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8892b0]" />
                        <input
                            type="text"
                            value={symbol}
                            onChange={(e) => setSymbol(e.target.value.toUpperCase())}
                            className="w-full bg-[#112240] border-white/10 pl-11 pr-4 py-2.5 rounded-xl text-sm focus:border-[#00e5ff]/50 transition-all font-medium"
                            placeholder="Identify Ticker..."
                        />
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                <div className="lg:col-span-9 space-y-8">
                    <div className="premium-card bg-[#0a192f] p-8 min-h-[550px] flex flex-col relative overflow-hidden">
                        <div className="flex justify-between items-start mb-10 relative z-10">
                            <div>
                                <div className="flex items-center gap-4">
                                    <h2 className="text-4xl font-black text-[#e6f1ff]">{symbol}</h2>
                                    <span className="px-2 py-0.5 rounded bg-[#233554] text-[#8892b0] text-[9px] font-bold uppercase tracking-widest border border-white/5">Interactive Chart</span>
                                </div>
                                {stockInfo && (
                                    <div className="flex items-baseline gap-3 mt-2">
                                        <span className="text-2xl font-bold mono text-[#e6f1ff]">${stockInfo.current_price?.toFixed(2)}</span>
                                        <span className={`text-sm font-bold ${stockInfo.change >= 0 ? 'text-[#00ff88]' : 'text-[#ff3d71]'}`}>
                                            {stockInfo.change >= 0 ? '+' : ''}{stockInfo.change?.toFixed(2)} ({stockInfo.change_percent?.toFixed(2)}%)
                                        </span>
                                    </div>
                                )}
                            </div>

                            <div className="flex bg-[#050a14] p-1 rounded-xl border border-white/5">
                                {['1w', '1mo', '3mo', '6mo', '1y'].map(p => (
                                    <button
                                        key={p}
                                        onClick={() => setPeriod(p)}
                                        className={`px-4 py-1.5 text-[10px] font-bold rounded-lg transition-all uppercase tracking-widest ${period === p ? 'bg-[#00e5ff] text-[#0a192f]' : 'text-[#8892b0] hover:text-[#e6f1ff]'}`}
                                    >
                                        {p}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="flex-1 w-full relative">
                            {loading ? (
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <div className="w-10 h-10 border-2 border-[#00e5ff]/20 border-t-[#00e5ff] rounded-full animate-spin"></div>
                                </div>
                            ) : chartData.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={chartData}>
                                        <defs>
                                            <linearGradient id="analyticsGradient" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor={chartColor} stopOpacity={0.2} />
                                                <stop offset="95%" stopColor={chartColor} stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
                                        <XAxis
                                            dataKey="date"
                                            stroke="#8892b0"
                                            fontSize={10}
                                            fontWeight="700"
                                            tickLine={false}
                                            axisLine={false}
                                            dy={10}
                                        />
                                        <YAxis
                                            stroke="#8892b0"
                                            fontSize={10}
                                            fontWeight="700"
                                            tickLine={false}
                                            axisLine={false}
                                            domain={['auto', 'auto']}
                                            tickFormatter={(val) => `$${val}`}
                                        />
                                        <Tooltip
                                            contentStyle={{ background: '#112240', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                                            itemStyle={{ color: '#e6f1ff' }}
                                            labelStyle={{ color: '#8892b0', fontWeight: 'bold', fontSize: '10px', marginBottom: '4px' }}
                                        />
                                        <Area
                                            type="monotone"
                                            dataKey="price"
                                            stroke={chartColor}
                                            strokeWidth={3}
                                            fillOpacity={1}
                                            fill="url(#analyticsGradient)"
                                            animationDuration={1500}
                                        />
                                    </AreaChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="absolute inset-0 flex flex-col items-center justify-center space-y-4">
                                    <Activity className="w-12 h-12 text-[#8892b0] opacity-20" />
                                    <p className="text-[#8892b0] font-bold uppercase tracking-widest text-xs">Awaiting market signal...</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-3 space-y-8">
                    <div className="premium-card bg-[#112240]/30 space-y-6">
                        <h3 className="text-[11px] font-bold text-[#e6f1ff] uppercase tracking-widest flex items-center gap-2">
                            <Zap className="w-4 h-4 text-[#00e5ff]" />
                            Technical Specs
                        </h3>

                        <div className="space-y-4">
                            <div className="flex justify-between items-center py-2 border-b border-white/5">
                                <span className="text-[10px] font-bold text-[#8892b0] uppercase">Mkt Phase</span>
                                <span className="text-[10px] font-bold text-[#00ff88] uppercase">ACCUMULATION</span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-white/5">
                                <span className="text-[10px] font-bold text-[#8892b0] uppercase">Vol Index</span>
                                <span className="text-[10px] font-bold text-[#e6f1ff] uppercase">1.2% (LOW)</span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-white/5">
                                <span className="text-[10px] font-bold text-[#8892b0] uppercase">RSI (14)</span>
                                <span className="text-[10px] font-bold text-[#ffaa00] ml-auto">64.2</span>
                            </div>
                        </div>

                        <a href={`/trading?symbol=${symbol}`} className="w-full py-4 bg-[#00e5ff] text-[#0a192f] text-[10px] font-bold uppercase tracking-widest rounded-xl flex items-center justify-center gap-2 hover:shadow-[0_0_15px_rgba(0,229,255,0.4)] transition-all">
                            Terminal Execute <ArrowUpRight className="w-4 h-4" />
                        </a>
                    </div>

                    <div className="premium-card bg-[#00e5ff]/5 border-[#00e5ff]/20">
                        <h3 className="text-[11px] font-bold text-[#e6f1ff] uppercase tracking-widest mb-4">Sentiment Bias</h3>
                        <div className="relative pt-1">
                            <div className="overflow-hidden h-1.5 mb-3 rounded-full bg-[#050a14]">
                                <div style={{ width: "74%" }} className="h-full bg-[#00e5ff]"></div>
                            </div>
                            <div className="flex justify-between text-[9px] font-bold uppercase tracking-widest">
                                <span className="text-[#00e5ff]">74% LONG</span>
                                <span className="text-[#8892b0]">26% SHORT</span>
                            </div>
                        </div>
                    </div>

                    <div className="premium-card space-y-5">
                        <div className="flex items-center gap-2 border-b border-white/5 pb-3">
                            <Globe className="w-4 h-4 text-[#00e5ff]" />
                            <h3 className="text-[10px] font-bold text-[#e6f1ff] uppercase tracking-widest">Macro Sync</h3>
                        </div>
                        <ul className="space-y-4">
                            {['NASDAQ QQQ', 'S&P SPY', 'VOL VIX'].map(item => (
                                <li key={item} className="flex justify-between items-center group cursor-pointer">
                                    <span className="text-[11px] font-bold text-[#8892b0] group-hover:text-[#00e5ff] transition-colors uppercase">{item}</span>
                                    <span className="text-[11px] font-bold mono text-[#00ff88]">+0.42%</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Analytics;
