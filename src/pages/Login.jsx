import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { GoogleLogin } from '@react-oauth/google';
import { motion } from 'framer-motion';
import { Mail, Lock, AlertCircle, Chrome, Apple } from 'lucide-react';

export default function Login() {
    const { login, loginWithGoogle } = useAuth();
    const navigate = useNavigate();
    const [email, setEmail] = useState('name@example.com');
    const [password, setPassword] = useState('demo1234');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true); setError('');
        const result = await login(email, password);
        if (result.success) navigate('/dashboard');
        else { setError(result.error); setLoading(false); }
    };

    const handleGoogleSuccess = (credentialResponse) => {
        setError('');
        const result = loginWithGoogle(credentialResponse);
        if (result.success) navigate('/dashboard');
        else setError(result.error);
    };

    const handleGoogleError = () => {
        setError('Google sign-in was cancelled or failed. Please try again.');
    };

    return (
        <div className="login-page">
            <motion.div
                className="login-card"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
            >
                {/* Logo */}
                <div className="login-logo" style={{ marginBottom: 20 }}>
                    <img src="/logo.png" alt="Healthy Horizon Logo" style={{ width: 120, height: 'auto', objectFit: 'contain' }} />
                </div>

                <h2 style={{ fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: '2rem', marginBottom: 6, color: '#fff', textAlign: 'center' }}>
                    Welcome Back
                </h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', marginBottom: 32, textAlign: 'center', fontWeight: 400 }}>
                    Ready for your next session?
                </p>

                {/* Error */}
                {error && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(251,113,133,.1)', border: '1px solid rgba(251,113,133,.25)', borderRadius: 8, padding: '10px 14px', marginBottom: 20, color: 'var(--rose)', fontSize: '.85rem', width: '100%' }}>
                        <AlertCircle size={15} />{error}
                    </div>
                )}

                {/* ── Email / Password form ── */}
                <form onSubmit={handleSubmit} style={{ width: '100%' }}>
                    <div className="mb-4">
                        <label style={{ textTransform: 'none', color: '#e0e0e0', fontSize: '0.85rem', fontWeight: 500 }}>Email Address</label>
                        <div style={{ position: 'relative' }}>
                            <Mail size={18} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                            <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                                style={{ paddingLeft: 44, background: '#1c1c1e' }} placeholder="name@example.com" required />
                        </div>
                    </div>
                    <div className="mb-6">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                            <label style={{ textTransform: 'none', color: '#e0e0e0', fontSize: '0.85rem', fontWeight: 500, margin: 0 }}>Password</label>
                            <a href="#" style={{ color: 'var(--cyan)', fontSize: '0.85rem', fontWeight: 600, textDecoration: 'none' }}>Forgot Password?</a>
                        </div>
                        <div style={{ position: 'relative' }}>
                            <Lock size={18} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                            <input type="password" value={password} onChange={e => setPassword(e.target.value)}
                                style={{ paddingLeft: 44, background: '#1c1c1e' }} placeholder="••••••••" required />
                        </div>
                    </div>

                    <button type="submit"
                        style={{
                            width: '100%', padding: '16px', background: 'var(--cyan)', color: '#000',
                            border: 'none', borderRadius: '12px', fontWeight: 700, fontSize: '1rem',
                            letterSpacing: '0.02em', cursor: 'pointer', marginBottom: '32px',
                            boxShadow: 'var(--glow-cyan)'
                        }}
                        disabled={loading}>
                        {loading ? 'SIGNING IN...' : 'START TRAINING'}
                    </button>
                </form>

                {/* Divider */}
                <div style={{ display: 'flex', alignItems: 'center', width: '100%', marginBottom: 24, padding: '0 10px' }}>
                    <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.08)' }} />
                    <span style={{ fontSize: '.75rem', color: 'var(--text-muted)', fontWeight: 700, letterSpacing: '0.05em', padding: '0 12px', background: '#151614' }}>OR CONTINUE WITH</span>
                    <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.08)' }} />
                </div>

                {/* ── Social Login ── */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'stretch', width: '100%', marginBottom: 40 }}>
                    <GoogleLogin
                        onSuccess={handleGoogleSuccess}
                        onError={handleGoogleError}
                        theme="filled_black"
                        size="large"
                        shape="rectangular"
                        text="signin_with"
                        logo_alignment="center"
                        width="100%"
                    />
                </div>

                <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                    Don't have an account? <a href="#" style={{ color: '#4d7cff', fontWeight: 600, textDecoration: 'none' }}>Sign Up</a>
                </div>

                <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
            </motion.div>
        </div>
    );
}
