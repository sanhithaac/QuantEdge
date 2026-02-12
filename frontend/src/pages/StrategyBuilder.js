import React, { useState, useEffect } from 'react';
import { marketAPI, riskAPI } from '../services/api';
import { Target, Zap, TrendingUp, TrendingDown, Clock, ShieldAlert, BarChart3, Search, Info, ArrowRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const StrategyBuilder = () => {
    const [inputs, setInputs] = useState({
        symbol: 'NVDA',
        quantity: 10,
        transaction_type: 'buy',
        horizon_days: 30
    });

    const [simulation, setSimulation] = useState(null);
    const [loading, setLoading] = useState(false);
    const [tickerData, setTickerData] = useState(null);

    useEffect(() => {
        fetchTicker();
    }, [inputs.symbol]);

    const fetchTicker = async () => {
        try {
            const res = await marketAPI.getStockData(inputs.symbol);
            setTickerData(res.data);
        } catch (e) {
            console.error("Ticker fetch fail", e);
        }
    };

    const runSimulation = async () => {
        setLoading(true);
        try {
            const res = await riskAPI.getHorizonProjection(inputs);

            // Format distribution for Recharts
            const dist = res.data.distribution;
            const min = Math.min(...dist);
            const max = Math.max(...dist);
            const range = max - min;
            const bucketCount = 25;
            const bucketSize = range / bucketCount;

            const buckets = Array.from({ length: bucketCount }, (_, i) => ({
                name: (min + i * bucketSize).toFixed(0),
                value: 0
            }));

            dist.forEach(val => {
                const idx = Math.min(Math.floor((val - min) / bucketSize), bucketCount - 1);
                buckets[idx].value++;
            });

            setSimulation({
                ...res.data,
                formattedDist: buckets
            });
        } catch (error) {
            console.error("Simulation failed", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-8 animate-in">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-white/5">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-[#00e5ff]/10 flex items-center justify-center border border-[#00e5ff]/20">
                        <Zap className="text-[#00e5ff] w-7 h-7" />
                    </div>
                    <div>
                        <h2 className="text-3xl font-extrabold tracking-tight">Strategy Builder</h2>
                        <p className="text-[#8892b0] text-sm font-medium mt-1">Simulate future trade outcomes using Monte Carlo projections</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Configuration Sidebar */}
                <div className="lg:col-span-4 space-y-6">
                    <div className="premium-card bg-[#112240]/50 backdrop-blur-md space-y-6">
                        <h3 className="text-xs font-bold text-[#e6f1ff] uppercase tracking-widest flex items-center gap-2">
                            <Target className="w-4 h-4 text-[#00e5ff]" />
                            Scenario Config
                        </h3>

                        <div className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-[10px] font-bold text-[#8892b0] uppercase">Ticker Ticker</label>
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8892b0]" />
                                    <input
                                        type="text"
                                        value={inputs.symbol}
                                        onChange={(e) => setInputs({ ...inputs, symbol: e.target.value.toUpperCase() })}
                                        className="w-full pl-10"
                                        placeholder="e.g. TSLA"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold text-[#8892b0] uppercase">Direction</label>
                                    <select
                                        value={inputs.transaction_type}
                                        onChange={(e) => setInputs({ ...inputs, transaction_type: e.target.value })}
                                        className="w-full bg-[#0a192f] border-white/10 rounded-xl px-4 py-2.5 text-sm font-bold text-[#e6f1ff]"
                                    >
                                        <option value="buy">BUY / LONG</option>
                                        <option value="sell">SELL / SHORT</option>
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold text-[#8892b0] uppercase">Vol (Quantity)</label>
                                    <input
                                        type="number"
                                        value={inputs.quantity}
                                        onChange={(e) => setInputs({ ...inputs, quantity: parseInt(e.target.value) })}
                                        className="w-full"
                                    />
                                </div>
                            </div>

                            <div className="space-y-3">
                                <div className="flex justify-between items-center">
                                    <label className="text-[10px] font-bold text-[#8892b0] uppercase">Time Horizon: {inputs.horizon_days} Days</label>
                                    <Clock className="w-3 h-3 text-[#00e5ff]" />
                                </div>
                                <input
                                    type="range" min="1" max="365"
                                    value={inputs.horizon_days}
                                    onChange={(e) => setInputs({ ...inputs, horizon_days: parseInt(e.target.value) })}
                                    className="w-full"
                                />
                                <div className="flex justify-between text-[8px] font-bold text-[#8892b0] uppercase">
                                    <span>T+1 Day</span>
                                    <span>T+1 Year</span>
                                </div>
                            </div>

                            <button
                                onClick={runSimulation}
                                disabled={loading}
                                className="w-full py-4 bg-[#00e5ff] text-[#0a192f] font-black uppercase tracking-widest rounded-xl hover:shadow-[0_0_20px_rgba(0,229,255,0.4)] transition-all flex items-center justify-center gap-2 group"
                            >
                                {loading ? 'Computing Paths...' : 'Execute Simulation'}
                                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                            </button>
                        </div>
                    </div>

                    {tickerData && (
                        <div className="premium-card bg-[#00e5ff]/5 border-[#00e5ff]/20">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h4 className="text-xl font-bold text-[#e6f1ff]">{inputs.symbol}</h4>
                                    <p className="text-[10px] text-[#8892b0] font-bold uppercase">Mark Price</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-xl font-mono font-bold text-[#e6f1ff]">${tickerData.current_price?.toFixed(2)}</p>
                                    <p className={`text-[10px] font-bold ${tickerData.change >= 0 ? 'text-[#00ff88]' : 'text-[#ff3d71]'}`}>
                                        {tickerData.change >= 0 ? '+' : ''}{tickerData.change_percent?.toFixed(2)}%
                                    </p>
                                </div>
                            </div>
                            <div className="space-y-2 pt-4 border-t border-white/5">
                                <div className="flex justify-between text-[10px] font-bold">
                                    <span className="text-[#8892b0]">EXCHANGE VOLATILITY</span>
                                    <span className="text-[#e6f1ff]">24.5% (STABLE)</span>
                                </div>
                                <div className="w-full h-1 bg-white/5 rounded-full">
                                    <div className="w-1/4 h-full bg-[#00e5ff]"></div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Results Area */}
                <div className="lg:col-span-8 space-y-8">
                    {simulation ? (
                        <>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="premium-card">
                                    <p className="text-[10px] font-bold text-[#8892b0] uppercase tracking-widest mb-2 flex items-center gap-2">
                                        <TrendingUp className="w-3 h-3 text-[#00ff88]" />
                                        Expected Profit
                                    </p>
                                    <h3 className={`text-2xl font-bold mono ${simulation.projected_pnl >= 0 ? 'text-[#00ff88]' : 'text-[#ff3d71]'}`}>
                                        {simulation.projected_pnl >= 0 ? '+' : ''}${simulation.projected_pnl.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                                    </h3>
                                    <p className="text-[9px] text-[#8892b0] mt-1">Projected after {inputs.horizon_days} days</p>
                                </div>

                                <div className="premium-card border-[#ff3d71]/30 bg-[#ff3d71]/5">
                                    <p className="text-[10px] font-bold text-[#ff3d71] uppercase tracking-widest mb-2 flex items-center gap-2">
                                        <ShieldAlert className="w-3 h-3" />
                                        Max Potential Loss
                                    </p>
                                    <h3 className="text-2xl font-bold mono text-[#ff3d71]">
                                        -${simulation.risk_var.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                                    </h3>
                                    <p className="text-[9px] text-[#ff3d71]/60 mt-1">95% Confidence VaR</p>
                                </div>

                                <div className="premium-card">
                                    <p className="text-[10px] font-bold text-[#8892b0] uppercase tracking-widest mb-2 flex items-center gap-2">
                                        <BarChart3 className="w-3 h-3 text-[#00e5ff]" />
                                        Win Probability
                                    </p>
                                    <h3 className="text-2xl font-bold mono text-[#e6f1ff]">
                                        {(simulation.win_probability * 100).toFixed(1)}%
                                    </h3>
                                    <div className="w-full h-1.5 bg-white/5 rounded-full mt-2 overflow-hidden">
                                        <div
                                            className={`h-full transition-all duration-1000 ${simulation.win_probability > 0.5 ? 'bg-[#00ff88]' : 'bg-[#ffaa00]'}`}
                                            style={{ width: `${simulation.win_probability * 100}%` }}
                                        ></div>
                                    </div>
                                </div>
                            </div>

                            <div className="premium-card bg-[#0a192f] !p-0 overflow-hidden">
                                <div className="p-6 border-b border-white/5 flex justify-between items-center bg-[#112240]/30">
                                    <h3 className="text-sm font-bold flex items-center gap-2">
                                        <BarChart3 className="w-4 h-4 text-[#00e5ff]" />
                                        PnL Probability Distribution
                                    </h3>
                                    <span className="text-[10px] font-bold text-[#8892b0] uppercase tracking-widest">T+{inputs.horizon_days} Maturity Surface</span>
                                </div>
                                <div className="h-[400px] p-8">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={simulation.formattedDist}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.03)" />
                                            <XAxis dataKey="name" fontSize={10} stroke="#8892b0" tickFormatter={(v) => `$${v}`} />
                                            <YAxis hide />
                                            <Tooltip
                                                contentStyle={{ background: '#112240', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                                                labelFormatter={(v) => `PnL: $${v}`}
                                            />
                                            <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                                                {simulation.formattedDist.map((entry, index) => (
                                                    <Cell
                                                        key={`cell-${index}`}
                                                        fill={parseInt(entry.name) >= 0 ? '#00ff88' : '#ff3d71'}
                                                        fillOpacity={0.6}
                                                    />
                                                ))}
                                            </Bar>
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                                <div className="p-6 bg-[#050a14] flex items-start gap-4">
                                    <Info className="w-5 h-5 text-[#00e5ff] shrink-0" />
                                    <p className="text-xs text-[#8892b0] leading-relaxed">
                                        This simulation ran <span className="text-[#e6f1ff] font-bold">5,000 parallel market paths</span>. The expected price of {inputs.symbol} after {inputs.horizon_days} days is <span className="text-[#00e5ff] font-bold">${simulation.expected_price.toFixed(2)}</span>. This suggests a {simulation.projected_pnl >= 0 ? 'bullish' : 'bearish'} posture for the selected duration.
                                    </p>
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-full py-20 premium-card border-dashed">
                            <Zap className="w-16 h-16 text-[#00e5ff] opacity-10 mb-6" />
                            <h3 className="text-xl font-bold text-[#e6f1ff]">Ready for Computation</h3>
                            <p className="text-[#8892b0] text-sm mt-2 max-w-sm text-center">Configure your trade parameters and click "Execute Simulation" to generate path-dependent risk/reward profiles.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default StrategyBuilder;
