import React, { useState, useEffect } from 'react';
import { watchlistAPI } from '../services/api';
import { Star, TrendingUp, TrendingDown, Plus, Trash2, Search, ExternalLink, Activity, Info } from 'lucide-react';

function Watchlist() {
    const [watchlist, setWatchlist] = useState([]);
    const [newSymbol, setNewSymbol] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadWatchlist();
    }, []);

    const loadWatchlist = async () => {
        try {
            setLoading(true);
            const res = await watchlistAPI.getWatchlist();
            setWatchlist(res.data);
        } catch (error) {
            console.error('Error loading watchlist:', error);
        } finally {
            setLoading(false);
        }
    };

    const addToWatchlist = async (e) => {
        e.preventDefault();
        if (!newSymbol) return;
        try {
            await watchlistAPI.addToWatchlist(newSymbol);
            setNewSymbol('');
            loadWatchlist();
        } catch (error) {
            console.error('Error adding to watchlist:', error);
        }
    };

    const removeFromWatchlist = async (id) => {
        try {
            await watchlistAPI.removeFromWatchlist(id);
            loadWatchlist();
        } catch (error) {
            console.error('Error removing from watchlist:', error);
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
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-white/5">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-[#00e5ff]/10 flex items-center justify-center border border-[#00e5ff]/20">
                        <Star className="text-[#00e5ff] w-7 h-7 fill-[#00e5ff]/20" />
                    </div>
                    <div>
                        <h2 className="text-3xl font-extrabold tracking-tight">Signal Monitor</h2>
                        <p className="text-[#8892b0] text-sm font-medium mt-1">High-Conviction Watchlist & Alpha Tracking</p>
                    </div>
                </div>

                <form onSubmit={addToWatchlist} className="flex gap-2">
                    <div className="relative">
                        <Plus className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8892b0]" />
                        <input
                            type="text"
                            placeholder="Add Symbol (e.g. NVDA)"
                            value={newSymbol}
                            onChange={(e) => setNewSymbol(e.target.value.toUpperCase())}
                            className="bg-[#112240] border-white/10 pl-10 pr-4 py-2.5 rounded-xl text-sm w-48 focus:w-64 focus:border-[#00e5ff]/50 transition-all font-medium"
                        />
                    </div>
                    <button type="submit" className="px-4 py-2.5 bg-[#00e5ff] text-[#0a192f] font-bold rounded-xl hover:shadow-[0_0_15px_rgba(0,229,255,0.4)] transition-all">
                        Track
                    </button>
                </form>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {watchlist.length > 0 ? watchlist.map((item) => (
                    <div
                        key={item.id}
                        className="premium-card group hover:border-[#00e5ff]/40 transition-all cursor-pointer"
                        onClick={() => window.location.href = `/trading?symbol=${item.symbol}`}
                    >
                        <div className="flex justify-between items-start mb-6">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-lg bg-[#050a14] border border-white/5 flex items-center justify-center font-bold text-[#00e5ff]">
                                    {item.symbol.substring(0, 1)}
                                </div>
                                <div>
                                    <h4 className="font-extrabold text-[#e6f1ff]">{item.symbol}</h4>
                                    <p className="text-[10px] font-bold text-[#8892b0] uppercase tracking-wider">Nasdaq GS</p>
                                </div>
                            </div>
                            <button
                                onClick={(e) => {
                                    e.stopPropagation(); // Prevent card click
                                    removeFromWatchlist(item.id);
                                }}
                                className="p-2 text-[#8892b0] hover:text-[#ff3d71] hover:bg-[#ff3d71]/10 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                            >
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="flex justify-between items-end">
                            <div className="space-y-1">
                                <p className="text-[10px] font-bold text-[#8892b0] uppercase">Last Price</p>
                                <p className="text-xl font-bold mono text-[#e6f1ff]">${item.current_price?.toFixed(2) || '---'}</p>
                            </div>
                            <div className="text-right">
                                <div className="flex items-center justify-end gap-1 text-[#00ff88] font-bold text-sm">
                                    <TrendingUp className="w-3 h-3" />
                                    <span>+{item.change_percent?.toFixed(2) || '0.00'}%</span>
                                </div>
                                <p className="text-[9px] text-[#8892b0] font-bold mt-1 uppercase">24h Change</p>
                            </div>
                        </div>

                        <div className="mt-6 pt-6 border-t border-white/5 flex gap-2">
                            <button className="flex-1 flex items-center justify-center gap-2 py-2 bg-[#233554] text-[#e6f1ff] text-xs font-bold rounded-lg hover:bg-[#00e5ff] hover:text-[#0a192f] transition-all">
                                Terminal <ExternalLink className="w-3 h-3" />
                            </button>
                            <div className="w-10 h-8 flex items-center justify-center bg-white/5 rounded-lg border border-white/5" title="Volatility Alert Active">
                                <Activity className="w-3.5 h-3.5 text-[#00e5ff]" />
                            </div>
                        </div>
                    </div>
                )) : (
                    <div className="col-span-full py-20 premium-card border-dashed flex flex-col items-center justify-center text-[#8892b0] space-y-4">
                        <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center border border-white/5">
                            <Star className="w-8 h-8 opacity-20" />
                        </div>
                        <div className="text-center">
                            <p className="font-bold">No Active Signals</p>
                            <p className="text-xs mt-1">Add a symbol to initiate real-time orbital tracking</p>
                        </div>
                    </div>
                )}
            </div>

            {/* Advisory Section */}
            <div className="premium-card bg-[#00e5ff]/5 border-[#00e5ff]/10 flex items-center gap-6">
                <div className="p-3 bg-[#00e5ff]/10 rounded-xl">
                    <Info className="text-[#00e5ff] w-6 h-6" />
                </div>
                <div>
                    <h5 className="text-sm font-bold text-[#e6f1ff]">Auto-Liquidity Projection</h5>
                    <p className="text-xs text-[#8892b0] mt-1">Watchlist monitors are currently synchronized with the C++ backend for real-time volatility surface recalculation.</p>
                </div>
            </div>
        </div>
    );
}

export default Watchlist;
