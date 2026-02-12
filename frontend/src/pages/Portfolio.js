import React, { useState, useEffect } from 'react';
import { portfolioAPI } from '../services/api';
import { Wallet, TrendingUp, TrendingDown, Briefcase, FileSearch, PieChart, Activity, ArrowUpRight, ArrowDownRight, RefreshCw, Zap } from 'lucide-react';

function Portfolio() {
    const [portfolio, setPortfolio] = useState([]);
    const [performance, setPerformance] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadPortfolio();
    }, []);

    const loadPortfolio = async () => {
        try {
            setLoading(true);
            const [portRes, perfRes] = await Promise.all([
                portfolioAPI.getPortfolio(),
                portfolioAPI.getPerformance()
            ]);
            setPortfolio(portRes.data);
            setPerformance(perfRes.data);
        } catch (error) {
            console.error('Error loading portfolio:', error);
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
            <div className="flex justify-between items-end pb-8 border-b border-white/5">
                <div>
                    <h2 className="text-3xl font-extrabold tracking-tight">Equity Portfolio</h2>
                    <p className="text-[#8892b0] text-sm font-medium mt-1">Institutional Capital Allocation & Active Position Ledger</p>
                </div>
                <div className="flex gap-4">
                    <button onClick={loadPortfolio} className="px-5 py-2.5 bg-[#112240] border border-white/10 rounded-xl text-sm font-bold text-[#e6f1ff] hover:bg-[#233554] transition-all flex items-center gap-2">
                        <RefreshCw className="w-4 h-4 text-[#00e5ff]" />
                        Sync Data
                    </button>
                    <button className="px-5 py-2.5 bg-[#00e5ff] text-[#0a192f] font-bold rounded-xl text-sm hover:shadow-[0_0_20px_rgba(0,229,255,0.4)] transition-all">
                        Increment Capital
                    </button>
                </div>
            </div>

            {/* Performance Summary Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="premium-card space-y-4">
                    <div className="flex justify-between items-start">
                        <p className="text-[10px] font-bold text-[#8892b0] uppercase tracking-widest">Net Asset Value</p>
                        <Wallet className="w-4 h-4 text-[#00e5ff]" />
                    </div>
                    <h3 className="text-3xl font-bold mono">${performance?.total_value?.toLocaleString(undefined, { minimumFractionDigits: 2 })}</h3>
                    <div className="pt-2">
                        <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-[#00e5ff]/10 text-[#00e5ff] text-[10px] font-bold">
                            <Activity className="w-3 h-3" />
                            REAL-TIME TRACKING
                        </div>
                    </div>
                </div>

                <div className="premium-card space-y-4">
                    <p className="text-[10px] font-bold text-[#8892b0] uppercase tracking-widest">Utilized Capital</p>
                    <h3 className="text-3xl font-bold mono">${performance?.invested_value?.toLocaleString(undefined, { minimumFractionDigits: 2 })}</h3>
                    <div className="w-full bg-[#050a14] h-1.5 rounded-full overflow-hidden mt-4">
                        <div
                            className="bg-gradient-to-r from-[#00e5ff] to-[#00b0ff] h-full"
                            style={{ width: `${(performance?.invested_value / performance?.total_value * 100) || 0}%` }}
                        ></div>
                    </div>
                </div>

                <div className="premium-card space-y-4">
                    <p className="text-[10px] font-bold text-[#8892b0] uppercase tracking-widest">Aggregate P&L</p>
                    <h3 className={`text-3xl font-bold mono ${performance?.total_pnl >= 0 ? 'text-[#00ff88]' : 'text-[#ff3d71]'}`}>
                        {performance?.total_pnl >= 0 ? '+' : ''}${performance?.total_pnl?.toLocaleString(undefined, { minimumFractionDigits: 0 })}
                    </h3>
                    <div className={`flex items-center gap-1 font-bold text-[11px] ${performance?.total_pnl >= 0 ? 'text-[#00ff88]' : 'text-[#ff3d71]'}`}>
                        {performance?.total_pnl >= 0 ? <ArrowUpRight className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                        ALL-TIME PERFORMANCE
                    </div>
                </div>

                <div className="premium-card space-y-4">
                    <p className="text-[10px] font-bold text-[#8892b0] uppercase tracking-widest">Terminal Efficiency</p>
                    <h3 className={`text-3xl font-bold mono ${performance?.pnl_percent >= 0 ? 'text-[#00ff88]' : 'text-[#ff3d71]'}`}>
                        {performance?.pnl_percent >= 0 ? '+' : ''}{performance?.pnl_percent?.toFixed(2)}%
                    </h3>
                    <p className="text-[10px] text-[#8892b0] font-bold uppercase tracking-wider">BMK OFFSET: +1.4%</p>
                </div>
            </div>

            {/* Holdings Section */}
            <div className="premium-card !p-0 overflow-hidden bg-[#0a192f] border-white/10">
                <div className="px-8 py-6 border-b border-white/5 flex justify-between items-center bg-[#112240]/30">
                    <h3 className="text-sm font-bold flex items-center gap-2">
                        <PieChart className="w-4 h-4 text-[#00e5ff]" />
                        ACTIVE HOLDING INVENTORY
                    </h3>
                    <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-[#00ff88] animate-pulse"></span>
                        <span className="text-[10px] font-bold text-[#8892b0] uppercase tracking-widest">LIVE SYNC ACTIVE</span>
                    </div>
                </div>

                {portfolio.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-24 text-center space-y-6">
                        <div className="w-20 h-20 rounded-3xl bg-white/5 flex items-center justify-center border border-white/5">
                            <FileSearch className="w-10 h-10 text-[#8892b0] opacity-30" />
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-[#e6f1ff]">Inventory Void</h3>
                            <p className="text-[#8892b0] mt-2 max-w-sm font-medium">Your portfolio is currently 100% cash. Diversify your capital and start trading today.</p>
                        </div>
                        <a href="/trading" className="px-8 py-3 bg-[#00e5ff] text-[#0a192f] font-bold rounded-xl text-sm transition-all hover:shadow-[0_0_20px_rgba(0,229,255,0.4)]">
                            Explore Markets
                        </a>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="data-table !my-0">
                            <thead className="bg-[#050a14] border-b border-white/5">
                                <tr>
                                    <th className="px-8 py-4">Instrument</th>
                                    <th className="px-4 py-4">Class</th>
                                    <th className="px-4 py-4 text-right">Inventory</th>
                                    <th className="px-4 py-4 text-right">Avg Base</th>
                                    <th className="px-4 py-4 text-right">Execution Price</th>
                                    <th className="px-4 py-4 text-right">Terminal Value</th>
                                    <th className="px-8 py-4 text-right">Delta P&L</th>
                                </tr>
                            </thead>
                            <tbody>
                                {portfolio.map((item) => {
                                    const totalValue = item.current_price * item.quantity;
                                    const isPositive = item.pnl >= 0;

                                    return (
                                        <tr
                                            key={item.id}
                                            className="group hover:bg-[#112240] transition-colors cursor-pointer border-b border-white/5 last:border-none"
                                            onClick={() => window.location.href = `/trading?symbol=${item.symbol}`}
                                        >
                                            <td className="px-8 py-5">
                                                <div className="flex items-center gap-4">
                                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-[10px] font-black tracking-tighter ${isPositive ? 'bg-[#00ff88]/10 text-[#00ff88]' : 'bg-[#ff3d71]/10 text-[#ff3d71]'}`}>
                                                        {item.symbol.substring(0, 2)}
                                                    </div>
                                                    <div>
                                                        <p className="text-[#e6f1ff] font-bold">{item.symbol}</p>
                                                        <p className="text-[#8892b0] text-[9px] font-bold uppercase tracking-widest mt-1">Direct Exchange</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-4 py-5">
                                                <span className="px-2 py-1 bg-white/5 rounded-lg text-[9px] font-bold text-[#8892b0] uppercase tracking-widest border border-white/5 group-hover:text-[#00e5ff] group-hover:border-[#00e5ff]/20 transition-all">
                                                    {item.option_type || 'Equity'}
                                                </span>
                                            </td>
                                            <td className="px-4 py-5 text-right font-bold mono text-[#e6f1ff] underline decoration-[#00e5ff]/20 underline-offset-4">{item.quantity}</td>
                                            <td className="px-4 py-5 text-right text-[#8892b0] font-bold mono">${item.avg_price.toFixed(2)}</td>
                                            <td className="px-4 py-5 text-right text-[#e6f1ff] font-bold mono">${item.current_price?.toFixed(2)}</td>
                                            <td className="px-4 py-5 text-right font-black text-[#e6f1ff] mono underline decoration-[#00ff88]/10 underline-offset-4">${totalValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                                            <td className="px-8 py-5 text-right">
                                                <div className={`flex flex-col items-end ${isPositive ? 'text-[#00ff88]' : 'text-[#ff3d71]'}`}>
                                                    <span className="font-bold mono">
                                                        {isPositive ? '+' : ''}${item.pnl?.toFixed(2)}
                                                    </span>
                                                    <span className="text-[10px] flex items-center gap-0.5 font-bold uppercase tracking-tighter mt-1">
                                                        {isPositive ? <ArrowUpRight className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                                                        {((item.current_price - item.avg_price) / item.avg_price * 100).toFixed(2)}%
                                                    </span>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="premium-card flex items-center gap-6 p-8 group overflow-hidden relative">
                    <Activity className="absolute -right-8 -bottom-8 w-32 h-32 text-[#00e5ff] opacity-5 transform rotate-12" />
                    <div className="w-16 h-16 rounded-3xl bg-[#00e5ff]/10 flex items-center justify-center group-hover:scale-110 transition-transform shrink-0 border border-[#00e5ff]/20">
                        <Activity className="text-[#00e5ff] w-8 h-8" />
                    </div>
                    <div>
                        <h4 className="text-lg font-bold text-[#e6f1ff] tracking-tight">Sharpe Efficiency</h4>
                        <p className="text-[#8892b0] text-sm mt-1 font-medium leading-relaxed">System analysis indicates a 2.85 risk-adjusted return ratio. Current metrics outperform 92% of retail terminal users.</p>
                        <button className="text-[#00e5ff] text-[10px] font-bold uppercase tracking-widest mt-4 flex items-center gap-1 hover:underline">
                            DETAILED ATTRIBUTION <ArrowUpRight className="w-3 h-3" />
                        </button>
                    </div>
                </div>

                <div className="premium-card flex items-center gap-6 p-8 group overflow-hidden relative">
                    <Zap className="absolute -right-8 -bottom-8 w-32 h-32 text-[#00ff88] opacity-5 transform -rotate-12" />
                    <div className="w-16 h-16 rounded-3xl bg-[#00ff88]/10 flex items-center justify-center group-hover:scale-110 transition-transform shrink-0 border border-[#00ff88]/20">
                        <Zap className="text-[#00ff88] w-8 h-8" />
                    </div>
                    <div>
                        <h4 className="text-lg font-bold text-[#e6f1ff] tracking-tight">Liquidity Forecast</h4>
                        <p className="text-[#8892b0] text-sm mt-1 font-medium leading-relaxed">Estimated monthly yield cycle: $1,250.00. Passive distribution optimized via alpha-heavy underlying selection.</p>
                        <button className="text-[#00ff88] text-[10px] font-bold uppercase tracking-widest mt-4 flex items-center gap-1 hover:underline">
                            CALENDAR SYNC <ArrowUpRight className="w-3 h-3" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Portfolio;
