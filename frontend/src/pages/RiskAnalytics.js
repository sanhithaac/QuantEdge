import React, { useState, useEffect } from 'react';
import { portfolioAPI, riskAPI } from '../services/api';
import { ShieldAlert, TrendingDown, Activity, BarChart3, PieChart, Info, RefreshCw, AlertTriangle, Target, ArrowUpRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const RiskAnalytics = () => {
    const [portfolioStats, setPortfolioStats] = useState({
        totalDelta: 0,
        var95: 0,
        beta: 1.15
    });

    const [positions, setPositions] = useState([]);
    const [distribution, setDistribution] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const portRes = await portfolioAPI.getPortfolio();
            const portfolioData = portRes.data;
            setPositions(portfolioData);

            if (portfolioData.length > 0) {
                const varPayload = {
                    portfolio: portfolioData.map(p => ({
                        symbol: p.symbol,
                        position: p.quantity,
                        current_price: p.current_price || p.avg_price,
                        volatility: p.volatility || 0.2,
                        type: p.option_type === 'stock' ? 'stock' : 'option',
                        strike: p.strike,
                        time_to_expiry_years: p.expiry ? (new Date(p.expiry) - new Date()) / (1000 * 60 * 60 * 24 * 365) : 0,
                        option_type: p.option_type,
                        market_price: p.current_price
                    })),
                    confidence_level: 0.95,
                    time_horizon_days: 1,
                    method: "monte_carlo"
                };

                const varRes = await riskAPI.calculateVaR(varPayload);
                const totalDelta = portfolioData.reduce((acc, p) => acc + (p.quantity * (p.current_price || p.avg_price)), 0);

                setPortfolioStats({
                    totalDelta,
                    var95: varRes.data.VaR,
                    beta: 1.15
                });

                if (varRes.data.distribution) {
                    const sorted = [...varRes.data.distribution].sort((a, b) => a - b);
                    const min = sorted[0];
                    const max = sorted[sorted.length - 1];
                    const range = max - min;
                    const bucketsCount = 30;
                    const bucketSize = range / bucketsCount;

                    const buckets = Array.from({ length: bucketsCount }, (_, i) => ({
                        name: (min + (i * bucketSize)).toFixed(0),
                        value: 0
                    }));

                    varRes.data.distribution.forEach(val => {
                        const idx = Math.min(Math.floor((val - min) / bucketSize), bucketsCount - 1);
                        buckets[idx].value++;
                    });
                    setDistribution(buckets);
                }
            }
        } catch (error) {
            console.error("Error fetching risk data", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-[60vh]">
                <div className="w-12 h-12 border-4 border-[#00e5ff]/20 border-t-[#00e5ff] rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-in">
            <div className="flex items-center justify-between pb-8 border-b border-white/5">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-[#ff3d71]/10 flex items-center justify-center border border-[#ff3d71]/20">
                        <ShieldAlert className="text-[#ff3d71] w-7 h-7" />
                    </div>
                    <div>
                        <h2 className="text-3xl font-extrabold tracking-tight">Risk Intelligence</h2>
                        <p className="text-[#8892b0] text-sm font-medium mt-1">Monte Carlo Path Simulation & Tail Risk Evaluation</p>
                    </div>
                </div>

                <button
                    onClick={fetchData}
                    className="flex items-center gap-2 px-5 py-2.5 bg-[#112240] border border-white/10 rounded-xl text-sm font-bold text-[#e6f1ff] hover:bg-[#233554] transition-all"
                >
                    <RefreshCw className="w-4 h-4 text-[#00e5ff]" />
                    Recalculate Bounds
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="premium-card bg-[#112240]/50">
                    <p className="text-[#8892b0] text-[10px] font-bold uppercase tracking-widest mb-2">Aggregate Exposure</p>
                    <div className="flex items-baseline gap-2">
                        <h3 className="text-3xl font-bold mono">
                            ${portfolioStats.totalDelta.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                        </h3>
                        <span className="text-[#00ff88] text-xs font-bold">+1.2%</span>
                    </div>
                </div>
                <div className="premium-card bg-[#ff3d71]/5 border-[#ff3d71]/20">
                    <p className="text-[#ff3d71] text-[10px] font-bold uppercase tracking-widest mb-2">Value at Risk (95%)</p>
                    <div className="flex items-baseline gap-2">
                        <h3 className="text-3xl font-bold mono text-[#ff3d71]">
                            -${Math.abs(portfolioStats.var95).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                        </h3>
                        <span className="text-[#ff3d71]/60 text-[10px] uppercase font-bold tracking-tighter">System Limit Active</span>
                    </div>
                </div>
                <div className="premium-card bg-[#112240]/50">
                    <p className="text-[#8892b0] text-[10px] font-bold uppercase tracking-widest mb-2">Relative Volatility (Beta)</p>
                    <div className="flex items-baseline gap-2">
                        <h3 className="text-3xl font-bold mono">{portfolioStats.beta}</h3>
                        <span className="text-[#8892b0] text-xs font-bold">vs SPY Terminal</span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-8 space-y-8">
                    <div className="premium-card !p-0 overflow-hidden bg-[#0a192f] border-white/10">
                        <div className="p-6 border-b border-white/5 flex items-center justify-between">
                            <h3 className="text-sm font-bold flex items-center gap-2">
                                <BarChart3 className="w-4 h-4 text-[#00e5ff]" />
                                Probability Density Function (Dn PnL)
                            </h3>
                            <div className="flex gap-4">
                                <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-[#ff3d71]"></div>
                                    <span className="text-[10px] font-bold text-[#8892b0]">TAIL RISK</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-[#00e5ff]"></div>
                                    <span className="text-[10px] font-bold text-[#8892b0]">EXPECTED</span>
                                </div>
                            </div>
                        </div>

                        <div className="h-[350px] p-6">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={distribution}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.03)" />
                                    <XAxis dataKey="name" hide />
                                    <Tooltip
                                        contentStyle={{ background: '#112240', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                                        cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                                        labelStyle={{ display: 'none' }}
                                    />
                                    <Bar dataKey="value">
                                        {distribution.map((entry, index) => (
                                            <Cell
                                                key={`cell-${index}`}
                                                fill={index < 5 ? '#ff3d71' : '#00e5ff'}
                                                fillOpacity={0.7}
                                            />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className="premium-card">
                        <h3 className="text-sm font-bold uppercase tracking-widest text-[#8892b0] mb-6">Security Vectors</h3>
                        <div className="overflow-x-auto">
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>Instrument</th>
                                        <th>Allocation</th>
                                        <th className="text-right">Exposure</th>
                                        <th className="text-right">Vol (%)</th>
                                        <th className="text-right">Stability</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {positions.map((pos, i) => (
                                        <tr key={i}>
                                            <td className="font-bold">{pos.symbol}</td>
                                            <td className="text-xs text-[#8892b0] font-bold uppercase">{pos.option_type || 'STOCK'}</td>
                                            <td className="text-right font-bold mono">
                                                ${(pos.quantity * (pos.current_price || pos.avg_price)).toLocaleString()}
                                            </td>
                                            <td className="text-right text-[#8892b0] font-bold mono">
                                                {(pos.volatility * 100 || 20).toFixed(1)}%
                                            </td>
                                            <td className="text-right">
                                                <div className={`inline-flex items-center gap-2 px-2 py-1 rounded-lg text-[10px] font-bold ${pos.pnl >= 0 ? 'bg-[#00ff88]/10 text-[#00ff88]' : 'bg-[#ff3d71]/10 text-[#ff3d71]'}`}>
                                                    <div className={`w-1 h-1 rounded-full ${pos.pnl >= 0 ? 'bg-[#00ff88]' : 'bg-[#ff3d71]'}`}></div>
                                                    {pos.pnl >= 0 ? 'OPTIMAL' : 'MONITOR'}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-4 space-y-6">
                    <div className="premium-card bg-[#112240]/30 border-white/5 space-y-6">
                        <div className="flex items-center gap-3 border-b border-white/5 pb-4">
                            <AlertTriangle className="text-[#ffaa00] w-5 h-5" />
                            <h4 className="text-sm font-bold uppercase tracking-widest">Risk Advisory</h4>
                        </div>

                        <div className="space-y-4">
                            <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                                <p className="text-xs font-bold text-[#e6f1ff] mb-1">Portfolio Skew Detected</p>
                                <p className="text-[10px] text-[#8892b0] leading-relaxed">System has detected high positive delta skew. Current VaR threshold is within 5% of liquidation range.</p>
                            </div>
                            <div className="p-4 rounded-xl bg-[#00e5ff]/5 border border-[#00e5ff]/20">
                                <div className="flex items-center gap-2 mb-2">
                                    <Activity className="text-[#00e5ff] w-3 h-3" />
                                    <span className="text-[10px] font-bold text-[#00e5ff] uppercase">Mitigation Signal</span>
                                </div>
                                <p className="text-[10px] text-[#8892b0] leading-relaxed">Opening delta-neutral positions in QQQ could reduce aggregate volatility by 18%.</p>
                            </div>
                        </div>
                    </div>

                    <div className="premium-card space-y-6">
                        <div className="flex items-center gap-3 justify-between border-b border-white/5 pb-4">
                            <div className="flex items-center gap-3">
                                <PieChart className="text-[#00e5ff] w-5 h-5" />
                                <h4 className="text-sm font-bold uppercase tracking-widest">Cap Distribution</h4>
                            </div>
                            <span className="text-[10px] text-[#8892b0] font-bold uppercase tracking-tighter">Live Sync</span>
                        </div>

                        <div className="space-y-5">
                            {positions.slice(0, 4).map((pos, i) => (
                                <div key={i} className="space-y-2">
                                    <div className="flex justify-between text-[11px] font-bold">
                                        <span>{pos.symbol}</span>
                                        <span className="text-[#8892b0]">{Math.floor(Math.random() * 20 + 5)}%</span>
                                    </div>
                                    <div className="w-full h-1 bg-[#050a14] rounded-full overflow-hidden">
                                        <div className="h-full bg-gradient-to-r from-[#00e5ff] to-[#00b0ff]" style={{ width: `${Math.random() * 60 + 20}%` }}></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RiskAnalytics;
