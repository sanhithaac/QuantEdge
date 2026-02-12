import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Dashboard from './pages/Dashboard';
import Trading from './pages/Trading';
import Portfolio from './pages/Portfolio';
import Analytics from './pages/Analytics';
import History from './pages/History';
import Watchlist from './pages/Watchlist';
import PricingEngine from './pages/PricingEngine';
import RiskAnalytics from './pages/RiskAnalytics';
import StrategyBuilder from './pages/StrategyBuilder';
import Layout from './components/Layout';
import MarketTicker from './components/MarketTicker';
import { authAPI } from './services/api';

import './App.css';

// Dark/Light mode toggle
function useDarkMode() {
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);
  return [theme, setTheme];
}


function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useDarkMode();

  useEffect(() => {
    initApp();
  }, []);

  const initApp = async () => {
    // Try to restore session first
    const token = localStorage.getItem('token');

    if (token) {
      try {
        const response = await authAPI.getCurrentUser();
        setUser(response.data);
        setIsAuthenticated(true);
        setLoading(false);
        return;
      } catch (e) {
        // Token invalid, proceed to auto-login
      }
    }

    // Auto-login as guest if no valid session
    try {
      // Try to login as demo_trader first
      let response;
      try {
        response = await authAPI.login('demo_trader', 'demo123');
      } catch (e) {
        // If demo doesn't exist, we register it on the fly
        try {
          await authAPI.register({
            username: 'demo_trader',
            email: 'demo@quantedge.com',
            password: 'demo123',
            full_name: 'Demo Trader'
          });
          response = await authAPI.login('demo_trader', 'demo123');
        } catch (regError) {
          console.error("Auto-registration failed", regError);
        }
      }

      if (response && response.data) {
        localStorage.setItem('token', response.data.access_token);
        const userRes = await authAPI.getCurrentUser();
        setUser(userRes.data);
        setIsAuthenticated(true);
      }
    } catch (error) {
      console.error('Auto-login failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    // For this "no-login" mode, logout just reloads the user (effectively resetting the demo session)
    window.location.reload();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#050a14]">
        <div className="w-16 h-16 border-4 border-[#00e5ff]/20 border-t-[#00e5ff] rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <Router>
      <div className="flex flex-col h-screen overflow-hidden bg-bg-dark">
        <div style={{ position: 'absolute', top: 16, right: 24, zIndex: 1000 }}>
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            style={{
              background: 'var(--bg-secondary)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-color)',
              borderRadius: 8,
              padding: '8px 16px',
              cursor: 'pointer',
              fontWeight: 600
            }}
            aria-label="Toggle dark/light mode"
          >
            {theme === 'dark' ? '🌙 Dark' : '☀️ Light'}
          </button>
        </div>
        <MarketTicker />
        <div className="flex-1 overflow-hidden relative">
          <Routes>
            {/* Main Application Layout */}
            <Route path="/" element={<Layout user={user} onLogout={handleLogout} />}>
              <Route index element={<Navigate to="/dashboard" />} />
              <Route path="dashboard" element={<Dashboard user={user} />} />
              <Route path="trading" element={<Trading />} />
              <Route path="portfolio" element={<Portfolio />} />
              <Route path="analytics" element={<Analytics />} />
              <Route path="history" element={<History />} />
              <Route path="watchlist" element={<Watchlist />} />
              <Route path="pricing-engine" element={<PricingEngine />} />
              <Route path="risk-analytics" element={<RiskAnalytics />} />
              <Route path="strategy-builder" element={<StrategyBuilder />} />
              <Route path="*" element={<Navigate to="/dashboard" />} />
            </Route>
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;
