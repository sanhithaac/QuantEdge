import React, { useState, useEffect } from 'react';
import { marketAPI, tradingAPI } from '../services/api';
import { Search, TrendingUp, TrendingDown, Activity, CheckCircle2, XCircle, Zap, RefreshCw } from 'lucide-react';
import './Trading.css';

function Trading() {
    const [searchQuery, setSearchQuery] = useState('');
    const [stockData, setStockData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [tradeForm, setTradeForm] = useState({
        transaction_type: 'buy',
        quantity: 1,
        price: 0
    });
    const [message, setMessage] = useState(null);

    // Read URL params
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const symbol = params.get('symbol');
        if (symbol) {
            setSearchQuery(symbol);
            handleSearch(null, symbol);
        }
    }, []);

    const handleSearch = async (e, overrideSymbol = null) => {
        if (e) e.preventDefault();
        const symbol = overrideSymbol || searchQuery;

        if (!symbol) return;

        setLoading(true);
        setMessage(null);

        try {
            const response = await marketAPI.getStockData(symbol.toUpperCase());
            // Need to set search query if override was used (e.g. from URL)
            if (overrideSymbol) setSearchQuery(overrideSymbol);

            setStockData(response.data);
            setTradeForm(prev => ({ ...prev, price: response.data.current_price }));
        } catch (error) {
            console.error(error);
            setMessage({ type: 'error', text: 'Stock symbol not found or API error.' });
            setStockData(null);
        } finally {
            setLoading(false);
        }
    };

    const handleTrade = async (e) => {
        e.preventDefault();
        setMessage(null);

        try {
            await tradingAPI.executeTrade({
                symbol: stockData.symbol,
                transaction_type: tradeForm.transaction_type,
                option_type: 'stock',
                quantity: parseInt(tradeForm.quantity),
                price: parseFloat(tradeForm.price)
            });

            setMessage({
                type: 'success',
                text: `Successfully executed ${tradeForm.transaction_type} order for ${tradeForm.quantity} x ${stockData.symbol}`
            });

            setTradeForm(prev => ({ ...prev, quantity: 1 }));
        } catch (error) {
            setMessage({
                type: 'error',
                text: error.response?.data?.detail || 'Trade execution failed.'
            });
        }
    };

    return (
        <div className="trading-page fade-in">
            {/* Header */}
            <div className="trading-header">
                <div>
                    <h2>Market Terminal</h2>
                    <p>Real-time trading and execution</p>
                </div>

                <form onSubmit={(e) => handleSearch(e)} className="search-form">
                    <Search size={18} className="search-icon-input" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search symbol (e.g. AAPL, TSLA)"
                        className="search-input-trading"
                    />
                    {loading && <RefreshCw size={18} className="loading-icon" />}
                </form>
            </div>

            {/* Message */}
            {message && (
                <div className={`message-alert ${message.type}`}>
                    {message.type === 'success' ? <CheckCircle2 size={20} /> : <XCircle size={20} />}
                    <p>{message.text}</p>
                </div>
            )}

            {stockData ? (
                <div className="trading-grid">
                    {/* Stock Info Card */}
                    <div className="stock-info-card card">
                        <div className="stock-header">
                            <div>
                                <div className="stock-symbol-row">
                                    <h1 className="stock-symbol">{stockData.symbol}</h1>
                                    <span className="exchange-badge">NASDAQ</span>
                                </div>
                                <p className="stock-label">Stock</p>
                            </div>
                            <div className="stock-price-section">
                                <div className="stock-price mono">${stockData.current_price?.toFixed(2)}</div>
                                <div className={`stock-change ${stockData.change >= 0 ? 'positive' : 'negative'}`}>
                                    {stockData.change >= 0 ? <TrendingUp size={18} /> : <TrendingDown size={18} />}
                                    <span>{stockData.change >= 0 ? '+' : ''}{stockData.change?.toFixed(2)} ({stockData.change_percent?.toFixed(2)}%)</span>
                                </div>
                            </div>
                        </div>

                        {/* Chart Placeholder */}
                        <div className="chart-placeholder">
                            <Activity size={40} className="chart-icon" />
                            <span>Live Chart</span>
                        </div>

                        {/* Stats Grid */}
                        <div className="stats-row">
                            <div className="stat-item">
                                <div className="stat-item-label">Volume</div>
                                <div className="stat-item-value mono">84.2M</div>
                            </div>
                            <div className="stat-item">
                                <div className="stat-item-label">Prev Close</div>
                                <div className="stat-item-value mono">${(stockData.current_price - stockData.change).toFixed(2)}</div>
                            </div>
                            <div className="stat-item">
                                <div className="stat-item-label">Day High</div>
                                <div className="stat-item-value mono">${(stockData.current_price * 1.01).toFixed(2)}</div>
                            </div>
                            <div className="stat-item">
                                <div className="stat-item-label">Mkt Cap</div>
                                <div className="stat-item-value mono">2.8T</div>
                            </div>
                        </div>
                    </div>

                    {/* Order Entry Card */}
                    <div className="order-card card">
                        <div className="order-tabs">
                            <button
                                onClick={() => setTradeForm(prev => ({ ...prev, transaction_type: 'buy' }))}
                                className={`order-tab ${tradeForm.transaction_type === 'buy' ? 'active buy' : ''}`}
                            >
                                BUY
                            </button>
                            <button
                                onClick={() => setTradeForm(prev => ({ ...prev, transaction_type: 'sell' }))}
                                className={`order-tab ${tradeForm.transaction_type === 'sell' ? 'active sell' : ''}`}
                            >
                                SELL
                            </button>
                        </div>

                        <form onSubmit={handleTrade} className="order-form">
                            <div className="order-field">
                                <label>Asset</label>
                                <div className="order-value">{stockData.symbol}</div>
                            </div>

                            <div className="order-field">
                                <div className="order-field-header">
                                    <label>Quantity</label>
                                    <span className="order-hint">Max: ∞</span>
                                </div>
                                <input
                                    type="number"
                                    min="1"
                                    value={tradeForm.quantity}
                                    onChange={(e) => setTradeForm({ ...tradeForm, quantity: e.target.value })}
                                    className="quantity-input mono"
                                    required
                                />
                            </div>

                            <div className="order-field">
                                <label>Execution Price</label>
                                <div className="order-value mono">${stockData.current_price?.toFixed(2)}</div>
                            </div>

                            <div className="order-total">
                                <span>Total</span>
                                <span className="total-value mono">
                                    ${(tradeForm.quantity * stockData.current_price).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                </span>
                            </div>

                            <button
                                type="submit"
                                className={`order-submit-btn ${tradeForm.transaction_type}`}
                            >
                                EXECUTE {tradeForm.transaction_type.toUpperCase()} ORDER
                            </button>
                        </form>

                        <div className="order-info">
                            <Zap size={20} />
                            <div>
                                <div className="info-label">Instant Execution</div>
                                <div className="info-text">Order processed in real-time</div>
                            </div>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="empty-trading-state card">
                    <div className="empty-icon-container">
                        <Activity size={48} className="pulse" />
                    </div>
                    <h2>Terminal Ready</h2>
                    <p>Enter a ticker symbol to start trading</p>
                    <div className="quick-symbols">
                        {['AAPL', 'NVDA', 'TSLA', 'SPY', 'QQQ', 'BTC-USD'].map(sym => (
                            <button
                                key={sym}
                                onClick={() => {
                                    setSearchQuery(sym);
                                    handleSearch(null, sym);
                                }}
                                className="symbol-btn"
                            >
                                {sym}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

export default Trading;
