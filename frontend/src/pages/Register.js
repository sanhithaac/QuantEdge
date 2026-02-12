import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import { TrendingUp, UserPlus, Mail, Lock, User, ShieldCheck, ArrowRight, Sparkles } from 'lucide-react';

function Register({ onLogin }) {
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
        full_name: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        if (formData.password.length < 6) {
            setError('Password must be at least 6 characters');
            return;
        }

        setLoading(true);

        try {
            await authAPI.register({
                username: formData.username,
                email: formData.email,
                password: formData.password,
                full_name: formData.full_name
            });

            const loginResponse = await authAPI.login(formData.username, formData.password);
            const token = loginResponse.data.access_token;

            localStorage.setItem('token', token);
            const userResponse = await authAPI.getCurrentUser();

            onLogin(token, userResponse.data);
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.detail || 'Onboarding failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-bg-dark relative overflow-hidden p-6">
            {/* Background Orbs */}
            <div className="absolute top-[-20%] right-[-10%] w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px] pointer-events-none"></div>
            <div className="absolute bottom-[-10%] left-[-5%] w-[400px] h-[400px] bg-primary/5 rounded-full blur-[100px] pointer-events-none"></div>

            <div className="w-full max-w-lg z-10 animate-slide-up">
                <div className="text-center mb-10">
                    <div className="flex items-center justify-center mb-4">
                        <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                            <TrendingUp className="w-8 h-8 text-primary" />
                        </div>
                    </div>
                    <h1 className="text-4xl font-black text-white tracking-tighter mb-2">QuantEdge Terminal</h1>
                    <p className="text-text-secondary font-bold uppercase tracking-widest text-[9px]">Initialization of New Trading Account</p>
                </div>

                <div className="card glass-morphism p-8 border-white/5 bg-white/2">
                    <div className="flex items-center gap-3 mb-8 pb-4 border-b border-white/5">
                        <UserPlus className="w-5 h-5 text-primary" />
                        <h2 className="text-xl font-black text-white uppercase tracking-tight">Account Parameters</h2>
                    </div>

                    {error && (
                        <div className="bg-danger/10 border border-danger/20 text-danger text-[10px] font-black uppercase tracking-widest px-4 py-3 rounded-xl mb-6">
                            Operational Error: {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2 md:col-span-2">
                            <label className="flex items-center gap-2 text-[9px] font-black text-text-secondary uppercase tracking-widest ml-1">
                                <User className="w-3 h-3 text-primary" />
                                Legal Name
                            </label>
                            <input
                                type="text"
                                name="full_name"
                                value={formData.full_name}
                                onChange={handleChange}
                                required
                                placeholder="Full Identity"
                                className="w-full bg-white/2 border border-border rounded-xl px-4 py-3 text-white font-bold focus:border-primary outline-none transition-all placeholder:text-text-secondary/30"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="flex items-center gap-2 text-[9px] font-black text-text-secondary uppercase tracking-widest ml-1">
                                <ShieldCheck className="w-3 h-3 text-primary" />
                                Handle
                            </label>
                            <input
                                type="text"
                                name="username"
                                value={formData.username}
                                onChange={handleChange}
                                required
                                placeholder="Username"
                                className="w-full bg-white/2 border border-border rounded-xl px-4 py-3 text-white font-bold focus:border-primary outline-none transition-all placeholder:text-text-secondary/30"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="flex items-center gap-2 text-[9px] font-black text-text-secondary uppercase tracking-widest ml-1">
                                <Mail className="w-3 h-3 text-primary" />
                                Signal Node
                            </label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                required
                                placeholder="Email Address"
                                className="w-full bg-white/2 border border-border rounded-xl px-4 py-3 text-white font-bold focus:border-primary outline-none transition-all placeholder:text-text-secondary/30"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="flex items-center gap-2 text-[9px] font-black text-text-secondary uppercase tracking-widest ml-1">
                                <Lock className="w-3 h-3 text-primary" />
                                Access Key
                            </label>
                            <input
                                type="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                required
                                placeholder="Secret Code"
                                className="w-full bg-white/2 border border-border rounded-xl px-4 py-3 text-white font-bold focus:border-primary outline-none transition-all placeholder:text-text-secondary/30"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="flex items-center gap-2 text-[9px] font-black text-text-secondary uppercase tracking-widest ml-1">
                                <ShieldCheck className="w-3 h-3 text-primary" />
                                Confirmation
                            </label>
                            <input
                                type="password"
                                name="confirmPassword"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                required
                                placeholder="Verify Key"
                                className="w-full bg-white/2 border border-border rounded-xl px-4 py-3 text-white font-bold focus:border-primary outline-none transition-all placeholder:text-text-secondary/30"
                            />
                        </div>

                        <div className="md:col-span-2 pt-4">
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-4 bg-primary text-black font-black uppercase text-xs tracking-widest rounded-xl shadow-lg shadow-primary/10 hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2"
                            >
                                {loading ? (
                                    <div className="spinner w-4 h-4 !border-black"></div>
                                ) : (
                                    <>
                                        Initialize Terminal
                                        <ArrowRight className="w-4 h-4" />
                                    </>
                                )}
                            </button>
                        </div>
                    </form>

                    <div className="mt-8 pt-6 border-t border-white/5 text-center">
                        <p className="text-text-secondary text-[10px] font-bold uppercase tracking-wide">
                            Already established?{' '}
                            <Link to="/login" className="text-primary hover:text-white font-black transition-colors ml-1">
                                Access Existing Node
                            </Link>
                        </p>
                    </div>
                </div>

                <div className="mt-8 flex flex-col items-center gap-4">
                    <div className="flex items-center gap-3 bg-primary/5 border border-primary/20 px-6 py-3 rounded-2xl">
                        <Sparkles className="w-4 h-4 text-primary" />
                        <p className="text-[10px] font-black text-white uppercase tracking-widest">Initialization Bonus: $100,000.00 V-USD Credit</p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Register;
