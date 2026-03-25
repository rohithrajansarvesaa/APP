import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Bell, Pill, Activity, Calendar, Trophy, Check, CheckCheck, Settings } from 'lucide-react';
import { getAlerts, markAlertRead, markAllRead } from '../services/healthService';

const ICON_MAP = { medication: <Pill size={16} />, exercise: <Activity size={16} />, appointment: <Calendar size={16} />, achievement: <Trophy size={16} /> };
const COLOR_MAP = { medication: 'var(--cyan)', exercise: 'var(--emerald)', appointment: 'var(--violet)', achievement: 'var(--amber)' };

const NOTIF_SETTINGS = [
    { id: 'medication', label: 'Medication Reminders', desc: 'Daily alerts for doses and supplements' },
    { id: 'exercise', label: 'Exercise Reminders', desc: 'Reminders for scheduled workouts' },
    { id: 'appointment', label: 'Appointment Alerts', desc: 'Upcoming sessions and health screenings' },
    { id: 'achievement', label: 'Achievement Updates', desc: 'Celebration of personal milestones' },
];

const ACHIEVEMENTS = [
    { icon: '🏆', title: '10K Steps Champion', desc: 'Hit 10,000 steps in a single day', earned: true },
    { icon: '🥗', title: 'Nutrition Tracker', desc: 'Logged meals for 7 consecutive days', earned: true },
    { icon: '🧘', title: 'Mindfulness Streak', desc: 'Meditated for 5 days in a row', earned: false },
    { icon: '💧', title: 'Hydration Hero', desc: 'Hit water goal for 3 days', earned: true },
    { icon: '📉', title: 'Weight Warrior', desc: 'Lost 2 kg toward your target', earned: false },
    { icon: '❤️', title: 'Heart Health Star', desc: 'Maintained healthy HR for 14 days', earned: false },
];

function Toggle({ on, toggle }) {
    return (
        <div className="toggle-wrap" onClick={toggle}>
            <div className={`toggle-track ${on ? 'on' : ''}`}>
                <div className="toggle-thumb" />
            </div>
        </div>
    );
}

export default function Alerts() {
    const [alerts, setAlerts] = useState(getAlerts());
    const [toggles, setToggles] = useState({ medication: true, exercise: true, appointment: true, achievement: true });

    const unread = alerts.filter(a => !a.read).length;

    const handleRead = (id) => { markAlertRead(id); setAlerts(getAlerts()); };
    const handleReadAll = () => { markAllRead(); setAlerts(getAlerts()); };

    const timeAgo = (ts) => {
        const diff = Date.now() - ts;
        if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
        if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
        return `${Math.floor(diff / 86400000)}d ago`;
    };

    return (
        <div>
            <h1 className="page-title gradient-text">Personalized Alerts</h1>
            <p className="page-subtitle">Stay on top of medications, workouts, appointments, and health milestones</p>

            <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 24, marginBottom: 24 }}>
                {/* Notification Feed */}
                <motion.div className="glass-card p-6" initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .4 }}>
                    <div className="flex items-center justify-between mb-4">
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <p className="chart-card-title" style={{ marginBottom: 0 }}>🔔 Notifications</p>
                            {unread > 0 && <span className="badge badge-rose">{unread} unread</span>}
                        </div>
                        <button className="btn-ghost" onClick={handleReadAll} style={{ padding: '6px 12px', fontSize: '.78rem' }}>
                            <CheckCheck size={13} />Mark all read
                        </button>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {alerts.map((a, i) => {
                            const color = COLOR_MAP[a.type] || 'var(--cyan)';
                            return (
                                <motion.div key={a.id}
                                    initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * .04 }}
                                    style={{
                                        display: 'flex', alignItems: 'flex-start', gap: 12,
                                        padding: '12px 14px', borderRadius: 10,
                                        background: a.read ? 'rgba(255,255,255,.02)' : `${color}0f`,
                                        border: `1px solid ${a.read ? 'var(--border)' : `${color}25`}`,
                                        opacity: a.read ? 0.55 : 1,
                                        transition: 'all .2s',
                                    }}>
                                    <div style={{ width: 32, height: 32, borderRadius: 8, background: `${color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', color, flexShrink: 0 }}>
                                        {ICON_MAP[a.type]}
                                    </div>
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <p style={{ fontWeight: 600, fontSize: '.875rem' }}>{a.title}</p>
                                        <p className="text-xs" style={{ color: 'var(--text-muted)', marginTop: 2 }}>{a.body}</p>
                                        <p className="text-xs" style={{ color: 'var(--text-muted)', marginTop: 4 }}>{timeAgo(a.ts)}</p>
                                    </div>
                                    {!a.read && (
                                        <button onClick={() => handleRead(a.id)}
                                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 4, flexShrink: 0 }}
                                            title="Mark as read">
                                            <Check size={14} />
                                        </button>
                                    )}
                                </motion.div>
                            );
                        })}
                    </div>
                </motion.div>

                {/* Notification Settings */}
                <motion.div className="glass-card p-6" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .4 }}>
                    <p className="chart-card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Settings size={16} />Notification Settings</p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        {NOTIF_SETTINGS.map(n => (
                            <div key={n.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
                                <div>
                                    <p style={{ fontWeight: 600, fontSize: '.875rem' }}>{n.label}</p>
                                    <p className="text-xs" style={{ color: 'var(--text-muted)', marginTop: 2 }}>{n.desc}</p>
                                </div>
                                <Toggle on={toggles[n.id]} toggle={() => setToggles({ ...toggles, [n.id]: !toggles[n.id] })} />
                            </div>
                        ))}
                    </div>
                </motion.div>
            </div>

            {/* Achievements */}
            <motion.div className="glass-card p-6" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .3 }}>
                <p className="chart-card-title">🏆 Achievements & Milestones</p>
                <div className="card-grid">
                    {ACHIEVEMENTS.map((a, i) => (
                        <motion.div key={i}
                            initial={{ opacity: 0, scale: .95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * .07 }}
                            className="glass-card p-4"
                            style={{ opacity: a.earned ? 1 : 0.45, position: 'relative', overflow: 'hidden' }}>
                            {a.earned && (
                                <div style={{ position: 'absolute', top: 10, right: 10 }}>
                                    <span className="badge badge-emerald">Earned</span>
                                </div>
                            )}
                            <div style={{ fontSize: '2rem', marginBottom: 8 }}>{a.icon}</div>
                            <p style={{ fontWeight: 700, fontSize: '.9rem', marginBottom: 4 }}>{a.title}</p>
                            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{a.desc}</p>
                            {!a.earned && <p className="text-xs" style={{ color: 'var(--violet)', marginTop: 8 }}>🔒 Not yet earned</p>}
                            {a.earned && (
                                <div style={{ height: 3, background: 'linear-gradient(90deg,var(--emerald),var(--teal))', borderRadius: 99, marginTop: 12 }} />
                            )}
                        </motion.div>
                    ))}
                </div>
            </motion.div>
        </div>
    );
}
