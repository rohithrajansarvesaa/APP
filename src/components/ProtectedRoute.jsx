import { useAuth } from '../contexts/AuthContext';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { isProfileSetup } from '../services/healthService';

export default function ProtectedRoute() {
    const { user, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
                <div style={{ textAlign: 'center' }}>
                    <div style={{ width: 48, height: 48, borderRadius: '50%', border: '3px solid rgba(56,189,248,.2)', borderTopColor: '#38bdf8', animation: 'spin 0.8s linear infinite', margin: '0 auto 16px' }} />
                    <p style={{ color: 'var(--text-muted)', fontSize: '.9rem' }}>Loading Healthy Horizon…</p>
                </div>
                <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
            </div>
        );
    }

    // Not logged in → go to login
    if (!user || user.role !== 'user') {
        return <Navigate to="/login" replace />;
    }

    // Logged in but profile not set up → go to setup
    // (unless they're already on the setup page)
    if (!isProfileSetup() && location.pathname !== '/setup') {
        return <Navigate to="/setup" replace />;
    }

    // Profile is done but they navigate to /setup → send to dashboard
    if (isProfileSetup() && location.pathname === '/setup') {
        return <Navigate to="/dashboard" replace />;
    }

    return <Outlet />;
}
