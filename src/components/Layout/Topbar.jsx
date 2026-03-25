import { useAuth } from '../../contexts/AuthContext';
import { Bell, Clock } from 'lucide-react';
import { useState, useEffect } from 'react';
import { getAlerts } from '../../services/healthService';

export default function Topbar() {
    const { user } = useAuth();
    const [time, setTime] = useState(new Date());
    const [unread, setUnread] = useState(0);

    useEffect(() => {
        const tick = setInterval(() => setTime(new Date()), 60000);
        return () => clearInterval(tick);
    }, []);

    useEffect(() => {
        setUnread(getAlerts().filter(a => !a.read).length);
    }, []);

    const hour = time.getHours();
    const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
    const dateStr = time.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

    return (
        <header className="topbar">
            <div>
                <p className="topbar-greeting">{greeting}, {user?.name?.split(' ')[0]}! 👋</p>
                <p className="text-xs" style={{ color: 'var(--text-muted)', marginTop: 2, display: 'flex', alignItems: 'center', gap: 5 }}>
                    <Clock size={12} /> {dateStr}
                </p>
            </div>
            <div className="topbar-right">
                <div className="notif-btn">
                    <Bell size={18} />
                    {unread > 0 && <span className="notif-badge">{unread}</span>}
                </div>
                <div className="avatar" style={{ cursor: 'default' }}>{user?.avatar || 'U'}</div>
            </div>
        </header>
    );
}
