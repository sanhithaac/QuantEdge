import React, { useState, useEffect } from 'react';
import { tradingAPI } from '../services/api';
import { History as HistoryIcon, Search, Filter, Download, ArrowUpRight, ArrowDownRight, Clock, Hash, RefreshCw, Zap } from 'lucide-react';

function History() {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadTransactions();
    }, []);

    const loadTransactions = async () => {
        try {
            setLoading(true);
            const response = await tradingAPI.getTransactions(100);
            setTransactions(response.data);
        } catch (error) {
            console.error('Error loading transactions:', error);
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
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-white/5">
                <div>
                    <h2 className="text-3xl font-extrabold tracking-tight">Execution Journal</h2>
                    <p className="text-[#8892b0] text-sm font-medium mt-1">Audited record of all market executions and settlement activity.</p>
                </div>
                <div className="flex gap-3">
                    <button className="px-5 py-2.5 bg-[#112240] border border-white/10 rounded-xl text-sm font-bold text-[#e6f1ff] hover:bg-[#233554] transition-all flex items-center gap-2">
                        <Download className="w-4 h-4 text-[#00e5ff]" />
                        Export Audit
                    </button>
                    <button className="px-5 py-2.5 bg-[#00e5ff] text-[#0a192f] font-bold rounded-xl text-sm flex items-center gap-2 hover:shadow-[0_0_20px_rgba(0,229,255,0.4)] transition-all">
                        <Filter className="w-4 h-4" />
                        Refine Query
                    </button>
                </div>
            </div>

            <div className="premium-card !p-0 overflow-hidden bg-[#0a192f] border-white/10">
                <div className="px-8 py-6 border-b border-white/5 flex justify-between items-center bg-[#112240]/30">
                    <div className="relative group w-80">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8892b0] group-focus-within:text-[#00e5ff] transition-colors" />
                        <input
                            type="text"
                            placeholder="Filter execution history..."
                            className="w-full bg-[#050a14] border border-white/10 rounded-xl pl-10 pr-4 py-2 text-xs font-bold text-[#e6f1ff] focus:border-[#00e5ff]/50 outline-none transition-all"
                        />
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                            <Zap className="w-3 h-3 text-[#00e5ff]" />
                            <span className="text-[10px] font-bold text-[#8892b0] uppercase tracking-widest">Audited Stream</span>
                        </div>
                    </div>
                </div>

                {transactions.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-32 text-center space-y-6">
                        <div className="w-20 h-20 rounded-3xl bg-white/5 flex items-center justify-center border border-white/5">
                            <Clock className="w-10 h-10 text-[#8892b0] opacity-30" />
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-[#e6f1ff]">Archive Null</h3>
                            <p className="text-[#8892b0] mt-2 max-w-sm font-medium">Your audited trading activity will be archived here for performance review.</p>
                        </div>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="data-table !my-0">
                            <thead className="bg-[#050a14] border-b border-white/5">
                                <tr>
                                    <th className="px-8 py-4">Timestamp & Trace</th>
                                    <th className="px-4 py-4">Signal</th>
                                    <th className="px-4 py-4">Instrument</th>
                                    <th className="px-4 py-4 text-right">Units</th>
                                    <th className="px-4 py-4 text-right">Fill Price</th>
                                    <th className="px-8 py-4 text-right">Volume (USD)</th>
                                </tr>
                            </thead>
                            <tbody>
                                {transactions.map((txn) => {
                                    const isBuy = txn.transaction_type === 'buy';
                                    const date = new Date(txn.timestamp);

                                    return (
                                        <tr key={txn.id} className="group hover:bg-[#112240] transition-colors cursor-default border-b border-white/5 last:border-none">
                                            <td className="px-8 py-5">
                                                <div className="flex flex-col">
                                                    <span className="text-[#e6f1ff] font-bold">
                                                        {date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                                    </span>
                                                    <span className="text-[10px] text-[#8892b0] font-bold uppercase flex items-center gap-1 mt-1">
                                                        {date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' })} • <Hash className="w-2.5 h-2.5" />{txn.id.toString().padStart(6, '0')}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-5">
                                                <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-widest border ${isBuy ? 'bg-[#00ff88]/5 text-[#00ff88] border-[#00ff88]/20' : 'bg-[#ff3d71]/5 text-[#ff3d71] border-[#ff3d71]/20'}`}>
                                                    {txn.transaction_type}
                                                </span>
                                            </td>
                                            <td className="px-4 py-5 font-bold text-[#e6f1ff] mono">{txn.symbol}</td>
                                            <td className="px-4 py-5 text-right text-[#e6f1ff] font-bold mono underline decoration-white/5 underline-offset-4">{txn.quantity}</td>
                                            <td className="px-4 py-5 text-right text-[#8892b0] font-bold mono">${txn.price.toFixed(2)}</td>
                                            <td className="px-8 py-5 text-right font-black text-[#e6f1ff] mono">
                                                ${txn.total_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

export default History;
