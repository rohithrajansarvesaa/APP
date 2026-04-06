import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Droplets, Target, X } from 'lucide-react';
import { getAlertSettings, addAlert, getGoals } from '../services/healthService';

export default function NotificationManager() {
    const [toasts, setToasts] = useState([]);

    const showToast = (type, title, body, icon) => {
        const id = Date.now().toString();
        // Add to active toast UI feed
        setToasts(prev => [...prev, { id, type, title, body, icon }]);
        // Log to history store
        addAlert({ type, title, body });
        
        // Auto remove toast after 6 seconds
        setTimeout(() => {
            setToasts(prev => prev.filter(t => t.id !== id));
        }, 6000);
    };

    useEffect(() => {
        // Run check every 30 seconds to catch exact minutes accurately
        const interval = setInterval(() => {
            const now = new Date();
            const hs = now.getHours().toString().padStart(2, '0');
            const ms = now.getMinutes().toString().padStart(2, '0');
            const currentTime = `${hs}:${ms}`;
            const settings = getAlertSettings();

            // 1. Check Meal Alerts
            settings.meals.forEach(meal => {
                if (meal.time === currentTime) {
                    showToast('meal', 'Meal Reminder', `It is time for your scheduled ${meal.type}!`, <Bell size={18} />);
                }
            });

            // 2. Check Hourly Water Break
            if (settings.water.enabled && ms === '00') {
                const sTime = parseInt(settings.water.start.split(':')[0], 10);
                const eTime = parseInt(settings.water.end.split(':')[0], 10);
                const currentHour = now.getHours();
                if (currentHour >= sTime && currentHour <= eTime) {
                    showToast('water', 'Hydration Reminder', 'Time for a glass of water! Stay hydrated.', <Droplets size={18} />);
                }
            }

            // 3. Goal Notification (Example: remind daily at 20:00 (8 PM))
            if (settings.goals.enabled && currentTime === '20:00') {
                const activeGoals = getGoals();
                showToast('goal', 'Daily Goal Summary', `You have ${activeGoals.length} active goals right now. Remember to check your dashboard updates!`, <Target size={18} />);
            }

        }, 30000);

        return () => clearInterval(interval);
    }, []);

    // For debugging, we can safely expose a global method to test alerts
    useEffect(() => {
        window.__triggerTestAlert = (type = 'meal') => {
            showToast(type, 'Test Alert', 'This is a test notification from the system.', <Bell size={18} />);
        };
    }, []);

    return (
        <div style={{ position: 'fixed', top: 24, right: 24, zIndex: 10000, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <AnimatePresence>
                {toasts.map(t => {
                    const colorMap = {
                        meal: 'var(--amber)',
                        water: 'var(--sky)',
                        goal: 'var(--emerald)'
                    };
                    const color = colorMap[t.type] || 'var(--cyan)';

                    return (
                        <motion.div
                            key={t.id}
                            initial={{ opacity: 0, x: 50, scale: 0.95 }}
                            animate={{ opacity: 1, x: 0, scale: 1 }}
                            exit={{ opacity: 0, x: 50, scale: 0.95 }}
                            style={{
                                width: 320,
                                background: '#0a1424', // deep dark
                                border: `1px solid ${color}40`,
                                borderRadius: 12,
                                boxShadow: '0 10px 40px rgba(0,0,0,0.5)',
                                overflow: 'hidden',
                                display: 'flex'
                            }}
                        >
                            <div style={{ width: 4, background: color, flexShrink: 0 }} />
                            <div style={{ padding: '14px 16px', display: 'flex', gap: 14, flex: 1 }}>
                                <div style={{ color: color, marginTop: 2 }}>{t.icon}</div>
                                <div style={{ flex: 1 }}>
                                    <p style={{ fontWeight: 600, fontSize: '.95rem', color: '#fff', marginBottom: 4 }}>{t.title}</p>
                                    <p style={{ fontSize: '.8rem', color: 'var(--text-muted)' }}>{t.body}</p>
                                </div>
                                <button
                                    onClick={() => setToasts(prev => prev.filter(x => x.id !== t.id))}
                                    style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 4 }}
                                >
                                    <X size={14} />
                                </button>
                            </div>
                        </motion.div>
                    );
                })}
            </AnimatePresence>
        </div>
    );
}
