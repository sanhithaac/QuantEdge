import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import { TrendingUp, ShieldCheck, Lock, User, Sparkles, ArrowRight } from 'lucide-react';

function Login({ onLogin }) {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const response = await authAPI.login(username, password);
            const token = response.data.access_token;

            localStorage.setItem('token', token);
            const userResponse = await authAPI.getCurrentUser();

            onLogin(token, userResponse.data);
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.detail || 'Authentication failed. Please check your credentials.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-bg-dark relative overflow-hidden p-6">
            {/* Background Orbs */}
            <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px] pointer-events-none"></div>
            <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px] pointer-events-none"></div>

            <div className="w-full max-w-md z-10 animate-slide-up">
                <div className="text-center mb-10">
                    <div className="flex items-center justify-center mb-6">
                        <div className="w-20 h-20 rounded-3xl bg-primary/10 border border-primary/20 flex items-center justify-center shadow-2xl shadow-primary/20">
                            <TrendingUp className="w-10 h-10 text-primary" />
                        </div>
                    </div>
                    <h1 className="text-5xl font-black text-white tracking-tighter mb-2">QuantEdge</h1>
                    <div className="flex items-center justify-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-primary" />
                        <p className="text-text-secondary font-bold uppercase tracking-widest text-[10px]">Institutional Grade Terminal</p>
                    </div>
                </div>

                <div className="card glass-morphism p-10 border-white/5 bg-white/2">
                    <div className="mb-8">
                        <h2 className="text-2xl font-black text-white uppercase tracking-tight flex items-center gap-2">
                            <Lock className="w-5 h-5 text-primary" />
                            Secure Access
                        </h2>
                        <p className="text-text-secondary text-sm font-medium mt-1">Authenticate to synchronize your portfolios.</p>
                    </div>

                    {error && (
                        <div className="bg-danger/10 border border-danger/20 text-danger text-[11px] font-black uppercase tracking-widest px-4 py-3 rounded-xl mb-6">
                            Error: {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <label className="flex items-center gap-2 text-[10px] font-black text-text-secondary uppercase tracking-[0.2em] ml-1">
                                <User className="w-3 h-3" />
                                Identifier
                            </label>
                            <input
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                                placeholder="Username or Email"
                                className="w-full bg-white/2 border border-border rounded-2xl px-5 py-4 text-white font-bold focus:border-primary outline-none transition-all placeholder:text-text-secondary/30"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="flex items-center gap-2 text-[10px] font-black text-text-secondary uppercase tracking-[0.2em] ml-1">
                                <Lock className="w-3 h-3" />
                                Credentials
                            </label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                placeholder="Enter Access Key"
                                className="w-full bg-white/2 border border-border rounded-2xl px-5 py-4 text-white font-bold focus:border-primary outline-none transition-all placeholder:text-text-secondary/30"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-4 bg-primary text-black font-black uppercase text-sm tracking-widest rounded-2xl shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                        >
                            {loading ? (
                                <div className="spinner w-5 h-5 !border-black"></div>
                            ) : (
                                <>
                                    Establish Link
                                    <ArrowRight className="w-5 h-5" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-10 pt-8 border-t border-white/5 text-center">
                        <p className="text-text-secondary text-xs font-bold uppercase tracking-wide">
                            New observer?{' '}
                            <Link to="/register" className="text-primary hover:text-white font-black transition-colors ml-1">
                                Create Terminal Account
                            </Link>
                        </p>
                    </div>
                </div>

                <div className="mt-8 flex flex-col items-center gap-2">
                    <div className="flex items-center gap-4 text-[10px] font-black text-text-secondary uppercase tracking-widest bg-white/2 px-6 py-3 rounded-full border border-white/5">
                        <span className="opacity-40">Sandbox Access</span>
                        <div className="flex gap-4">
                            <span>User: <span className="text-white">demo_trader</span></span>
                            <span>Key: <span className="text-white">demo123</span></span>
                        </div>
                    </div>
                    <div className="flex items-center gap-1.5 mt-2">
                        <Sparkles className="w-3 h-3 text-primary animate-pulse" />
                        <p className="text-[9px] font-bold text-text-secondary uppercase tracking-tighter">Powered by QuantEdge High-Frequency Core</p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Login;
