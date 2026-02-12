import React, { useState, useEffect } from 'react';
import { portfolioAPI } from '../services/api';
import {
    TrendingUp, TrendingDown, Wallet, Activity, DollarSign,
    ArrowUpRight, ArrowDownRight, Zap, BarChart3, PieChart
} from 'lucide-react';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import './Dashboard.css';

function Dashboard({ user }) {
    const [performance, setPerformance] = useState(null);
    const [portfolio, setPortfolio] = useState([]);
    const [loading, setLoading] = useState(true);
    const [historyData, setHistoryData] = useState([]);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [perfRes, portRes, histRes] = await Promise.all([
                portfolioAPI.getPerformance(),
                portfolioAPI.getPortfolio(),
                portfolioAPI.getHistory(30)
            ]);
            setPerformance(perfRes.data);
            setPortfolio(portRes.data);
            setHistoryData(histRes.data);
        } catch (error) {
            console.error('Error loading dashboard:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="loading-spinner"></div>
                <p className="loading-text">Loading your portfolio...</p>
            </div>
        );
    }

    const isPositive = (performance?.total_pnl || 0) >= 0;
    const totalValue = performance?.total_value || 0;
    const totalPnL = performance?.total_pnl || 0;
    const pnlPercent = performance?.pnl_percent || 0;

    return (
        <div className="dashboard fade-in">
            {/* Stats Grid */}
            <div className="stats-grid">
                {/* Portfolio Value */}
                <div className="stat-card">
                    <div className="stat-header">
                        <div className="stat-icon primary">
                            <Wallet size={24} />
                        </div>
                        <div className={`badge ${isPositive ? 'badge-success' : 'badge-danger'}`}>
                            {isPositive ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                            {pnlPercent.toFixed(2)}%
                        </div>
                    </div>
                    <div className="stat-label">Portfolio Value</div>
                    <div className="stat-value mono">${totalValue.toLocaleString()}</div>
                    <div className={`stat-change ${isPositive ? 'positive' : 'negative'}`}>
                        {isPositive ? '+' : ''}${Math.abs(totalPnL).toFixed(2)} today
                    </div>
                </div>

                {/* Buying Power */}
                <div className="stat-card">
                    <div className="stat-header">
                        <div className="stat-icon success">
                            <DollarSign size={24} />
                        </div>
                        <div className="badge badge-info">Available</div>
                    </div>
                    <div className="stat-label">Buying Power</div>
                    <div className="stat-value mono">${user?.cash_balance?.toLocaleString() || '0'}</div>
                    <div className="stat-change text-muted">Ready to trade</div>
                </div>

                {/* Total P&L */}
                <div className="stat-card">
                    <div className="stat-header">
                        <div className={`stat-icon ${isPositive ? 'success' : 'danger'}`}>
                            {isPositive ? <TrendingUp size={24} /> : <TrendingDown size={24} />}
                        </div>
                        <div className="badge badge-warning">30D</div>
                    </div>
                    <div className="stat-label">Total P&L</div>
                    <div className={`stat-value mono ${isPositive ? 'text-success' : 'text-danger'}`}>
                        {isPositive ? '+' : ''}${Math.abs(totalPnL).toLocaleString()}
                    </div>
                    <div className="stat-change text-muted">Last 30 days</div>
                </div>

                {/* Active Positions */}
                <div className="stat-card">
                    <div className="stat-header">
                        <div className="stat-icon warning">
                            <Activity size={24} />
                        </div>
                        <div className="badge badge-success">
                            <div className="pulse-dot"></div>
                            Live
                        </div>
                    </div>
                    <div className="stat-label">Open Positions</div>
                    <div className="stat-value">{portfolio.length}</div>
                    <div className="stat-change text-muted">Active trades</div>
                </div>
            </div>

            {/* Charts Section */}
            <div className="charts-grid">
                {/* Performance Chart */}
                <div className="chart-card">
                    <div className="chart-header">
                        <div>
                            <h3>Portfolio Performance</h3>
                            <p className="chart-subtitle">Historical value over time</p>
                        </div>
                        <div className="time-selector">
                            {['1D', '1W', '1M', '3M', '1Y'].map(period => (
                                <button key={period} className="time-btn">
                                    {period}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="chart-container">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={historyData}>
                                <defs>
                                    <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                                <XAxis
                                    dataKey="timestamp"
                                    stroke="#94a3b8"
                                    tick={{ fill: '#94a3b8', fontSize: 12 }}
                                />
                                <YAxis
                                    stroke="#94a3b8"
                                    tick={{ fill: '#94a3b8', fontSize: 12 }}
                                    tickFormatter={(value) => `$${value.toLocaleString()}`}
                                />
                                <Tooltip
                                    contentStyle={{
                                        background: '#1e293b',
                                        border: '1px solid #334155',
                                        borderRadius: '12px',
                                        boxShadow: '0 10px 30px rgba(0,0,0,0.5)'
                                    }}
                                    labelStyle={{ fontWeight: 600, color: '#f1f5f9' }}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="total_value"
                                    stroke="#6366f1"
                                    strokeWidth={3}
                                    fill="url(#colorValue)"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Holdings */}
                <div className="holdings-card">
                    <div className="holdings-header">
                        <h3>Top Holdings</h3>
                        <button className="view-all-btn">View All →</button>
                    </div>
                    <div className="holdings-list">
                        {portfolio.length > 0 ? portfolio.slice(0, 6).map((item) => {
                            const itemPnl = item.pnl || 0;
                            const isPos = itemPnl >= 0;

                            return (
                                <div
                                    key={item.id}
                                    className="holding-item cursor-pointer hover:bg-white/5 transition-colors"
                                    onClick={() => window.location.href = `/trading?symbol=${item.symbol}`}
                                >
                                    <div className="holding-left">
                                        <div className={`holding-icon ${isPos ? 'success' : 'danger'}`}>
                                            {item.symbol.substring(0, 2)}
                                        </div>
                                        <div className="holding-info">
                                            <div className="holding-symbol">{item.symbol}</div>
                                            <div className="holding-quantity">{item.quantity} shares</div>
                                        </div>
                                    </div>
                                    <div className="holding-right">
                                        <div className="holding-price mono">${item.current_price?.toFixed(2)}</div>
                                        <div className={`holding-pnl ${isPos ? 'positive' : 'negative'}`}>
                                            {isPos ? '+' : ''}{itemPnl.toFixed(2)}
                                        </div>
                                    </div>
                                </div>
                            );
                        }) : (
                            <div className="empty-state">
                                <BarChart3 size={48} className="empty-icon" />
                                <p className="empty-title">No positions yet</p>
                                <p className="empty-subtitle">Start trading to see your holdings</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Activity Feed */}
            <div className="activity-card card">
                <div className="activity-header">
                    <div className="activity-title">
                        <Zap size={20} className="text-warning" />
                        <h3>Recent Activity</h3>
                    </div>
                    <div className="badge badge-success">
                        <div className="pulse-dot"></div>
                        Real-time
                    </div>
                </div>
                <div className="activity-list">
                    <div className="activity-item">
                        <div className="activity-dot primary"></div>
                        <div className="activity-content">
                            <div className="activity-text">System initialized and ready</div>
                            <div className="activity-time">Just now</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;
