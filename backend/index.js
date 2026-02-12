const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const yahooFinance = require('yahoo-finance2').default;
const db = require('./db');
const pricing = require('./pricing');

const app = express();
const PORT = process.env.PORT || 8000;
const SECRET_KEY = 'quantedge_secret_key_change_in_production';

app.use(cors());
app.use(express.json());

// Middleware to verify JWT
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.status(401).json({ detail: 'No token provided' });

    jwt.verify(token, SECRET_KEY, (err, user) => {
        if (err) return res.status(403).json({ detail: 'Invalid token' });
        req.user = user;
        next();
    });
};

app.get('/', (req, res) => {
    res.json({
        message: "QuantEdge Trading Platform API (Node.js)",
        version: "2.1",
        engine: "JavaScript/V8"
    });
});

// ==================== AUTHENTICATION ====================

app.post('/register', async (req, res) => {
    const { username, email, password, full_name } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);

    try {
        const stmt = db.prepare('INSERT INTO users (username, email, hashed_password, full_name) VALUES (?, ?, ?, ?)');
        const result = stmt.run(username, email, hashedPassword, full_name);
        res.status(201).json({ id: result.lastInsertRowid, username, email, full_name });
    } catch (err) {
        res.status(400).json({ detail: "Username already registered" });
    }
});

app.post('/token', async (req, res) => {
    // Handling both JSON and Multipart (FormData)
    const username = req.body.username;
    const password = req.body.password;

    const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
    if (!user || !(await bcrypt.compare(password, user.hashed_password))) {
        return res.status(401).json({ detail: "Incorrect username or password" });
    }

    const token = jwt.sign({ id: user.id, username: user.username }, SECRET_KEY, { expiresIn: '24h' });
    res.json({ access_token: token, token_type: "bearer" });
});

app.get('/users/me', authenticateToken, (req, res) => {
    const user = db.prepare('SELECT id, username, email, full_name, cash_balance FROM users WHERE id = ?').get(req.user.id);
    res.json(user);
});

// ==================== PORTFOLIO ====================

app.get('/portfolio', authenticateToken, async (req, res) => {
    const portfolio = db.prepare('SELECT * FROM portfolio WHERE user_id = ?').all(req.user.id);

    // Enrich with current market data
    const enriched = await Promise.all(portfolio.map(async (item) => {
        try {
            const quote = await yahooFinance.quote(item.symbol);
            const currentPrice = quote.regularMarketPrice;
            const pnl = (currentPrice - item.avg_price) * item.quantity;
            return {
                ...item,
                current_price: currentPrice,
                pnl: pnl,
                volatility: 0.25 // Placeholder
            };
        } catch (e) {
            return { ...item, current_price: item.avg_price, pnl: 0, volatility: 0.25 };
        }
    }));

    res.json(enriched);
});

app.get('/portfolio/performance', authenticateToken, async (req, res) => {
    const user = db.prepare('SELECT cash_balance FROM users WHERE id = ?').get(req.user.id);
    const portfolio = db.prepare('SELECT * FROM portfolio WHERE user_id = ?').all(req.user.id);

    let totalValue = 0;
    let totalCost = 0;

    for (const item of portfolio) {
        try {
            const quote = await yahooFinance.quote(item.symbol);
            const price = quote.regularMarketPrice;
            totalValue += price * item.quantity;
            totalCost += item.avg_price * item.quantity;
        } catch (e) {
            totalValue += item.avg_price * item.quantity;
            totalCost += item.avg_price * item.quantity;
        }
    }

    const totalPnl = totalValue - totalCost;
    const pnlPercent = totalCost > 0 ? (totalPnl / totalCost) * 100 : 0;

    res.json({
        total_value: totalValue + user.cash_balance,
        cash_balance: user.cash_balance,
        invested_value: totalValue,
        total_pnl: totalPnl,
        pnl_percent: pnlPercent,
        positions_count: portfolio.length
    });
});

app.get('/portfolio/history', authenticateToken, (req, res) => {
    const snapshots = db.prepare('SELECT * FROM portfolio_snapshots WHERE user_id = ? ORDER BY timestamp DESC LIMIT 30').all(req.user.id);
    res.json(snapshots.reverse());
});

// ==================== MARKET DATA ====================

app.get('/market/:symbol', async (req, res) => {
    try {
        const quote = await yahooFinance.quote(req.params.symbol);
        res.json({
            symbol: req.params.symbol,
            current_price: quote.regularMarketPrice,
            change: quote.regularMarketChange,
            change_percent: quote.regularMarketChangePercent,
            volume: quote.regularMarketVolume
        });
    } catch (e) {
        res.status(404).json({ detail: "Symbol not found" });
    }
});

app.get('/historical/:symbol', async (req, res) => {
    const { period = '1mo' } = req.query;
    try {
        // Yahoo Finance API period mapping or just use quoteSummary
        const results = await yahooFinance.historical(req.params.symbol, { period1: '2023-01-01' });
        const formatted = results.map(r => ({
            timestamp: r.date.toISOString(),
            open: r.open,
            high: r.high,
            low: r.low,
            close: r.close,
            volume: r.volume
        }));
        res.json({ symbol: req.params.symbol, data: formatted });
    } catch (e) {
        res.status(400).json({ detail: e.message });
    }
});

// ==================== PRICING ====================

app.post('/price/black-scholes', (req, res) => {
    const { S, K, T, r, sigma, option_type } = req.body;
    const price = pricing.blackScholes(S, K, T, r, sigma, option_type);
    const greeks = pricing.calculateGreeks(S, K, T, r, sigma, option_type);
    res.json({ price, greeks, model: "Black-Scholes (JS)" });
});

app.post('/price/binomial', (req, res) => {
    const { S, K, T, r, sigma, option_type, steps = 100 } = req.body;
    const price = pricing.binomialTree(S, K, T, r, sigma, option_type, steps);
    res.json({ price, steps, model: "Binomial Tree CRR (JS)" });
});

app.post('/price/monte-carlo', (req, res) => {
    const { S, K, T, r, sigma, option_type, simulations = 100000 } = req.body;
    const price = pricing.monteCarlo(S, K, T, r, sigma, option_type, simulations);
    res.json({ price, simulations, model: "Monte Carlo (JS)" });
});

app.listen(PORT, () => {
    console.log(`Node.js Backend running on http://localhost:${PORT}`);
});
