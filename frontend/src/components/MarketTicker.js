import React, { useState, useEffect } from 'react';
import { marketAPI } from '../services/api';
import { TrendingUp, TrendingDown, Activity } from 'lucide-react';

const MarketTicker = () => {
    const [stocks, setStocks] = useState([
        { symbol: 'AAPL', price: 0, change: 0 },
        { symbol: 'TSLA', price: 0, change: 0 },
        { symbol: 'NVDA', price: 0, change: 0 },
        { symbol: 'SPY', price: 0, change: 0 },
        { symbol: 'QQQ', price: 0, change: 0 },
        { symbol: 'BTC-USD', price: 0, change: 0 }
    ]);

    useEffect(() => {
        const fetchPrices = async () => {
            const updatedStocks = await Promise.all(stocks.map(async (s) => {
                try {
                    const res = await marketAPI.getStockData(s.symbol);
                    return {
                        symbol: s.symbol,
                        price: res.data.current_price,
                        change: res.data.change_percent
                    };
                } catch (e) {
                    return s;
                }
            }));
            setStocks(updatedStocks);
        };

        fetchPrices();
        const interval = setInterval(fetchPrices, 30000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="bg-[#0a192f] border-b border-white/5 py-2.5 overflow-hidden whitespace-nowrap sticky top-0 z-50 backdrop-blur-md bg-opacity-90">
            <div className="flex animate-marquee hover:pause gap-12 items-center">
                {[...stocks, ...stocks, ...stocks].map((s, i) => (
                    <div
                        key={i}
                        className="flex items-center gap-4 px-4 border-r border-white/5 last:border-none group cursor-pointer hover:bg-white/5 transition-colors"
                        onClick={() => window.location.href = `/trading?symbol=${s.symbol}`}
                    >
                        <div className="flex flex-col">
                            <span className="text-[#8892b0] font-bold text-[10px] uppercase tracking-widest group-hover:text-[#00e5ff] transition-colors">{s.symbol}</span>
                            <div className="flex items-baseline gap-2 mt-0.5">
                                <span className="text-[#e6f1ff] text-xs font-bold mono">
                                    ${s.price?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </span>
                                <span className={`text-[10px] font-bold flex items-center ${s.change >= 0 ? 'text-[#00ff88]' : 'text-[#ff3d71]'}`}>
                                    {s.change >= 0 ? <TrendingUp className="w-2.5 h-2.5 mr-0.5" /> : <TrendingDown className="w-2.5 h-2.5 mr-0.5" />}
                                    {Math.abs(s.change)?.toFixed(2)}%
                                </span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default MarketTicker;
