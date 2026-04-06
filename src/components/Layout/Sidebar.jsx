import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import {
    LayoutDashboard, User, Activity, Utensils,
    Brain, Bell, LogOut, Heart
} from 'lucide-react';

const navItems = [
    { label: 'Overview', to: '/dashboard', icon: LayoutDashboard },
    { label: 'Profile & Goals', to: '/dashboard/profile', icon: User },
    { label: 'Activity Tracking', to: '/dashboard/activity', icon: Activity },
    { label: 'Nutrition & Fitness', to: '/dashboard/nutrition', icon: Utensils },
    { label: 'Mental Health', to: '/dashboard/mental', icon: Brain },
    { label: 'Alerts', to: '/dashboard/alerts', icon: Bell },
];

export default function Sidebar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => { logout(); navigate('/login'); };

    return (
        <aside className="sidebar">
            <div className="sidebar-logo">
                <img src="/logo.png" alt="Healthy Horizon Logo" style={{ width: 38, height: 38, objectFit: 'contain', borderRadius: 10 }} />
                <span>Healthy Horizon</span>
            </div>

            <nav className="sidebar-nav">
                <span className="sidebar-section-label">MAIN MENU</span>
                {navItems.map(({ label, to, icon: Icon }) => (
                    <NavLink
                        key={to}
                        to={to}
                        end={to === '/dashboard'}
                        className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                    >
                        <Icon size={18} />
                        {label}
                    </NavLink>
                ))}
            </nav>

            <div className="sidebar-user">
                <div className="avatar">{user?.avatar || 'U'}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontWeight: 600, fontSize: '.85rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</p>
                    <p className="text-xs" style={{ color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.email}</p>
                </div>
                <button
                    onClick={handleLogout}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 4 }}
                    title="Logout"
                >
                    <LogOut size={16} />
                </button>
            </div>
        </aside>
    );
}
