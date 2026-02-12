import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import {
    LayoutDashboard, TrendingUp, Wallet, Calculator,
    ShieldAlert, Star, LogOut, Bell, Search, Settings, Activity
} from 'lucide-react';
import React from 'react';
import './Layout.css';

function Layout({ user, onLogout }) {
    const location = useLocation();

    const navItems = [
        { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
        { path: '/trading', icon: TrendingUp, label: 'Trading' },
        { path: '/portfolio', icon: Wallet, label: 'Portfolio' },
        { path: '/watchlist', icon: Star, label: 'Watchlist' },
        { path: '/pricing-engine', icon: Calculator, label: 'Pricing' },
        { path: '/risk-analytics', icon: ShieldAlert, label: 'Risk' },
        { path: '/strategy-builder', icon: Activity, label: 'Strategy' },
    ];

    return (
        <div className="layout-container">
            {/* Sidebar */}
            <aside className="sidebar">
                {/* Logo */}
                <div className="sidebar-header">
                    <div className="logo-container">
                        <div className="logo-icon">
                            <Activity size={28} />
                        </div>
                        <div className="logo-text">
                            <h1>QuantEdge</h1>
                            <span>Pro Terminal</span>
                        </div>
                    </div>
                </div>

                {/* Navigation */}
                <nav className="sidebar-nav">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = location.pathname === item.path;
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={`nav-link ${isActive ? 'active' : ''}`}
                            >
                                <Icon size={20} />
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>

                {/* User Section */}
                <div className="sidebar-footer">
                    <div className="user-card">
                        <div className="user-avatar">
                            {user?.username?.charAt(0).toUpperCase() || 'U'}
                        </div>
                        <div className="user-info">
                            <div className="user-name">{user?.username || 'User'}</div>
                            <div className="user-role">Trader</div>
                        </div>
                    </div>
                    <button onClick={onLogout} className="logout-btn">
                        <LogOut size={18} />
                        <span>Sign Out</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="main-content">
                {/* Header */}
                <header className="header">
                    <div className="header-left">
                        <h2 className="page-title">
                            {navItems.find(i => i.path === location.pathname)?.label || 'Dashboard'}
                        </h2>
                        <div className="badge badge-success">
                            <div className="pulse-dot"></div>
                            Live
                        </div>
                    </div>

                    <div className="header-center">
                        <div className="search-container">
                            <Search size={18} className="search-icon" />
                            <input
                                type="text"
                                placeholder="Search stocks, options, analytics..."
                                className="search-input"
                            />
                        </div>
                    </div>

                    <div className="header-right">
                        <button className="icon-btn">
                            <Bell size={20} />
                            <span className="notification-dot"></span>
                        </button>
                        <button className="icon-btn">
                            <Settings size={20} />
                        </button>
                    </div>
                </header>

                {/* Content Area */}
                <div className="content-area">
                    <Outlet />
                </div>
            </main>
        </div>
    );
}

export default Layout;
