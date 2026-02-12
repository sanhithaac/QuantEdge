import axios from 'axios';

const API_BASE_URL = '/api';

// Create axios instance
const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Auth API
export const authAPI = {
    register: (data) => api.post('/register', data),
    login: (username, password) => {
        const formData = new FormData();
        formData.append('username', username);
        formData.append('password', password);
        return api.post('/token', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
    },
    getCurrentUser: () => api.get('/users/me'),
};

// Portfolio API
export const portfolioAPI = {
    getPortfolio: () => api.get('/portfolio'),
    getPerformance: () => api.get('/portfolio/performance'),
    getHistory: (days = 30) => api.get(`/portfolio/history?days=${days}`),
};

// Trading API
export const tradingAPI = {
    executeTrade: (trade) => api.post('/trade', trade),
    getTransactions: (limit = 50) => api.get(`/transactions?limit=${limit}`),
};

// Market Data API
export const marketAPI = {
    getStockData: (symbol) => api.get(`/market/${symbol}`),
    getOptionChain: (symbol, expiry) => api.get(`/option-chain/${symbol}/${expiry}`),
    getHistoricalData: (symbol, period = '1mo') => api.get(`/historical/${symbol}?period=${period}`),
    searchStock: (query) => api.get(`/search/${query}`),
};

// Watchlist API
export const watchlistAPI = {
    getWatchlist: () => api.get('/watchlist'),
    addToWatchlist: (symbol, notes) => api.post('/watchlist', { symbol, notes }),
    removeFromWatchlist: (id) => api.delete(`/watchlist/${id}`),
};

// Alerts API
export const alertsAPI = {
    getAlerts: () => api.get('/alerts'),
    createAlert: (alert) => api.post('/alerts', alert),
    deleteAlert: (id) => api.delete(`/alerts/${id}`),
};

// Pricing API
export const pricingAPI = {
    blackScholes: (params) => api.post('/price/black-scholes', params),
    binomial: (params) => api.post('/price/binomial', params),
    monteCarlo: (params) => api.post('/price/monte-carlo', params),
};

// Risk API
export const riskAPI = {
    calculateVaR: (params) => api.post('/risk/var', params),
    stressTest: (params) => api.post('/risk/stress', params),
    getHorizonProjection: (params) => api.post('/analytics/horizon-projection', params),
};

export default api;
