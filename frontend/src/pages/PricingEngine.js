import React, { useState, useEffect } from 'react';
import { pricingAPI, marketAPI } from '../services/api';
import { Calculator, Zap, Info, TrendingUp, BarChart2, ShieldCheck, Activity, Target, Search, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const PricingEngine = () => {
    const navigate = useNavigate();
    const [symbol, setSymbol] = useState('AAPL');
    const [inputs, setInputs] = useState({
        spot_price: 185.92,
        strike_price: 190.00,
        volatility: 24.5,
        expiry_days: 45,
        risk_free_rate: 4.5
    });

    const [results, setResults] = useState({
        price: 0,
        greeks: { delta: 0, gamma: 0, theta: 0, vega: 0, rho: 0 },
        model: "Black-Scholes (C++)"
    });

    const [fetchingData, setFetchingData] = useState(false);

    const fetchStockData = async (ticker) => {
        try {
            setFetchingData(true);
            const response = await marketAPI.getStockData(ticker);
            if (response.data) {
                setInputs(prev => ({ ...prev, spot_price: response.data.current_price }));
                setSymbol(ticker.toUpperCase());
            }
        } catch (error) {
            console.error("Error fetching stock data:", error);
        } finally {
            setFetchingData(false);
        }
    };

    useEffect(() => {
        const calculatePrice = async () => {
            try {
                const payload = {
                    S: parseFloat(inputs.spot_price),
                    K: parseFloat(inputs.strike_price),
                    T: parseFloat(inputs.expiry_days) / 365.0,
                    r: parseFloat(inputs.risk_free_rate) / 100.0,
                    sigma: parseFloat(inputs.volatility) / 100.0,
                    option_type: "call"
                };

                const response = await pricingAPI.blackScholes(payload);
                if (response.data) {
                    setResults(response.data);
                }
            } catch (error) {
                console.error("Error calculating price:", error);
            }
        };

        const timer = setTimeout(calculatePrice, 300);
        return () => clearTimeout(timer);
    }, [inputs]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setInputs(prev => ({ ...prev, [name]: parseFloat(value) || 0 }));
    };

    return (
        <div className="space-y-8 animate-in">
            {/* Context Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-white/5">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-[#00e5ff]/10 flex items-center justify-center border border-[#00e5ff]/20">
                        <Calculator className="text-[#00e5ff] w-7 h-7" />
                    </div>
                    <div>
                        <h2 className="text-3xl font-extrabold tracking-tight">Option Lab</h2>
                        <p className="text-[#8892b0] text-sm font-medium mt-1">High-Precision Pricing & Multi-Greek Analysis</p>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div className="relative group">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8892b0]" />
                        <input
                            type="text"
                            placeholder="Fetch Underlying..."
                            className="bg-[#112240] border-white/10 pl-10 pr-4 py-2 rounded-xl text-sm w-48 focus:w-64 focus:border-[#00e5ff]/50 transition-all font-medium"
                            onKeyDown={(e) => e.key === 'Enter' && fetchStockData(e.target.value)}
                        />
                        {fetchingData && (
                            <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                <Activity className="w-3 h-3 text-[#00e5ff] animate-pulse" />
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                {/* Inputs Column */}
                <div className="lg:col-span-4 space-y-6">
                    <div className="premium-card bg-[#112240]/50 backdrop-blur-md space-y-8">
                        <div className="flex items-center justify-between border-b border-white/5 pb-4">
                            <span className="text-xs font-bold text-[#8892b0] uppercase tracking-widest flex items-center gap-2">
                                <Target className="w-4 h-4 text-[#00e5ff]" />
                                Parameters
                            </span>
                            <span className="px-2 py-0.5 rounded bg-[#00ff88]/10 text-[#00ff88] text-[10px] font-bold">CALL OPTION</span>
                        </div>

                        <div className="space-y-5">
                            <div className="flex flex-col gap-2">
                                <label className="text-[11px] font-bold text-[#8892b0] uppercase">Spot Price (S)</label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8892b0] font-mono">$</span>
                                    <input name="spot_price" type="number" step="0.01" value={inputs.spot_price} onChange={handleInputChange} className="w-full pl-8" />
                                </div>
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="text-[11px] font-bold text-[#8892b0] uppercase">Strike Price (K)</label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8892b0] font-mono">$</span>
                                    <input name="strike_price" type="number" step="0.01" value={inputs.strike_price} onChange={handleInputChange} className="w-full pl-8" />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="flex flex-col gap-2">
                                    <label className="text-[11px] font-bold text-[#8892b0] uppercase">Vol (% σ)</label>
                                    <input name="volatility" type="number" value={inputs.volatility} onChange={handleInputChange} className="w-full" />
                                </div>
                                <div className="flex flex-col gap-2">
                                    <label className="text-[11px] font-bold text-[#8892b0] uppercase">Expiry (Days)</label>
                                    <input name="expiry_days" type="number" value={inputs.expiry_days} onChange={handleInputChange} className="w-full" />
                                </div>
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="text-[11px] font-bold text-[#8892b0] uppercase">Risk-Free Rate (%)</label>
                                <input name="risk_free_rate" type="number" step="0.01" value={inputs.risk_free_rate} onChange={handleInputChange} className="w-full" />
                            </div>
                        </div>

                        <div className="pt-6 border-t border-white/5 mt-8">
                            <div className="flex justify-between items-end">
                                <div>
                                    <p className="text-[10px] font-bold text-[#8892b0] uppercase mb-1">Theoretical Value</p>
                                    <h3 className="text-4xl font-bold text-[#e6f1ff] mono">${results.price?.toFixed(4)}</h3>
                                </div>
                                <div className="text-right">
                                    <span className="px-2 py-1 bg-[#00e5ff]/10 text-[#00e5ff] text-[9px] font-bold rounded uppercase border border-[#00e5ff]/20">
                                        {results.model}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="premium-card bg-[#00e5ff]/5 border-[#00e5ff]/10">
                        <div className="flex gap-4">
                            <Zap className="text-[#00e5ff] w-5 h-5 shrink-0" />
                            <div>
                                <p className="text-xs font-bold text-[#e6f1ff]">C++ Engine Active</p>
                                <p className="text-[10px] text-[#8892b0] mt-1 leading-relaxed">Numerical methods are being processed via shared memory binaries for sub-nanosecond precision.</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Greeks & Visualization */}
                <div className="lg:col-span-8 space-y-8">
                    {/* Greeks Board */}
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                        {Object.entries(results.greeks).map(([key, val]) => (
                            <div key={key} className="premium-card bg-[#112240]/30 text-center group hover:bg-[#112240] hover:border-[#00e5ff]/30 transition-all">
                                <p className="text-[10px] font-bold text-[#8892b0] uppercase tracking-widest mb-2 group-hover:text-[#00e5ff] transition-colors">{key}</p>
                                <p className="text-xl font-bold mono text-[#e6f1ff]">{val?.toFixed(4)}</p>
                                <div className={`h-1 w-8 mx-auto mt-4 rounded-full transition-all duration-500 ${Math.abs(val) > 0.1 ? 'bg-[#00e5ff] shadow-[0_0_8px_#00e5ff]' : 'bg-white/10'}`}></div>
                            </div>
                        ))}
                    </div>

                    {/* Chart Area */}
                    <div className="premium-card bg-[#0a192f] !p-0 overflow-hidden flex flex-col border border-white/10 min-h-[450px]">
                        <div className="p-6 border-b border-white/5 flex items-center justify-between">
                            <h3 className="text-sm font-bold flex items-center gap-2">
                                <BarChart2 className="w-4 h-4 text-[#00e5ff]" />
                                Delta Sensitivity Mapping
                            </h3>
                            <div className="flex items-center gap-6">
                                <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-[#00e5ff]"></div>
                                    <span className="text-[10px] font-bold text-[#8892b0] uppercase">PnL Curve</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-[#ff3d71]"></div>
                                    <span className="text-[10px] font-bold text-[#8892b0] uppercase">Breakeven</span>
                                </div>
                            </div>
                        </div>

                        <div className="flex-1 relative flex items-center justify-center bg-[#050a14]/50">
                            {/* SVG Graph Placeholder */}
                            <svg width="100%" height="100%" viewBox="0 0 1000 400" preserveAspectRatio="none" className="opacity-90">
                                <defs>
                                    <linearGradient id="grad1" x1="0%" y1="0%" x2="0%" y2="100%">
                                        <stop offset="0%" style={{ stopColor: '#00e5ff', stopOpacity: 0.2 }} />
                                        <stop offset="100%" style={{ stopColor: '#00e5ff', stopOpacity: 0 }} />
                                    </linearGradient>
                                </defs>
                                <path d="M0,350 Q250,350 500,200 T1000,50" fill="url(#grad1)" />
                                <path d="M0,350 Q250,350 500,200 T1000,50" fill="none" stroke="#00e5ff" strokeWidth="4" />
                                <line x1="0" y1="300" x2="1000" y2="300" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
                                <line x1="500" y1="0" x2="500" y2="400" stroke="rgba(255,100,100,0.3)" strokeDasharray="8,8" />
                                <text x="510" y="380" fill="#ff3d71" fontSize="12" fontWeight="bold">Strike: ${inputs.strike_price}</text>
                                <circle cx="500" cy="200" r="6" fill="#0a192f" stroke="#00e5ff" strokeWidth="3" />
                            </svg>

                            <div className="absolute inset-0 pointer-events-none opacity-[0.03]" style={{ backgroundImage: "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)", backgroundSize: "40px 40px" }}></div>
                        </div>

                        <div className="p-6 bg-[#112240] flex items-center gap-6">
                            <div className="p-2 bg-[#00e5ff]/10 rounded-lg">
                                <Info className="text-[#00e5ff] w-5 h-5" />
                            </div>
                            <p className="text-xs text-[#8892b0] leading-relaxed">
                                The current delta is <span className="text-[#e6f1ff] font-bold mono">{results.greeks.delta?.toFixed(4)}</span>, indicating the option price will fluctuate by <span className="text-[#00ff88] font-bold">${results.greeks.delta?.toFixed(2)}</span> for every $1.00 move in the underlying <span className="text-[#00e5ff] font-bold">{symbol}</span>.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PricingEngine;
