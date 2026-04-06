import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Bell, Droplets, Target, Plus, Trash2, Clock, Settings } from 'lucide-react';
import { getAlertSettings, saveAlertSettings } from '../services/healthService';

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
    const [settings, setSettings] = useState(getAlertSettings());
    const [newMeal, setNewMeal] = useState({ type: 'Lunch', time: '13:00' });

    // Auto-save whenever settings change
    useEffect(() => {
        saveAlertSettings(settings);
    }, [settings]);

    const updateWater = (updates) => setSettings(s => ({ ...s, water: { ...s.water, ...updates } }));
    const toggleGoals = () => setSettings(s => ({ ...s, goals: { ...s.goals, enabled: !s.goals.enabled } }));
    
    const addMealAlert = () => {
        if (!newMeal.type || !newMeal.time) return;
        setSettings(s => ({
            ...s,
            meals: [...s.meals, { id: Date.now().toString(), ...newMeal }].sort((a, b) => a.time.localeCompare(b.time))
        }));
        setNewMeal({ type: '', time: '12:00' });
    };

    const deleteMealAlert = (id) => {
        setSettings(s => ({
            ...s,
            meals: s.meals.filter(m => m.id !== id)
        }));
    };

    return (
        <div>
            <h1 className="page-title gradient-text">Notification Settings</h1>
            <p className="page-subtitle">Configure your personal daily reminders and active alerts</p>

            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.2fr)', gap: 24, marginTop: 24 }}>
                
                {/* Left Column: General Reminders */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                    
                    {/* Hourly Water Break */}
                    <motion.div className="glass-card p-6" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                <div style={{ background: 'var(--sky)18', padding: 8, borderRadius: 10, color: 'var(--sky)' }}>
                                    <Droplets size={20} />
                                </div>
                                <div>
                                    <p style={{ fontWeight: 600, fontSize: '.95rem' }}>Hourly Water Break</p>
                                    <p className="text-xs" style={{ color: 'var(--text-muted)', marginTop: 2 }}>Reminds you to drink water every hour</p>
                                </div>
                            </div>
                            <Toggle on={settings.water.enabled} toggle={() => updateWater({ enabled: !settings.water.enabled })} />
                        </div>

                        {settings.water.enabled && (
                            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} style={{ overflow: 'hidden' }}>
                                <div style={{ borderTop: '1px solid var(--border)', paddingTop: 16, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                                    <div>
                                        <label style={{ fontSize: '.75rem', color: 'var(--text-muted)' }}>Active From</label>
                                        <input type="time" value={settings.water.start} onChange={e => updateWater({ start: e.target.value })} style={{ width: '100%', marginTop: 4 }} />
                                    </div>
                                    <div>
                                        <label style={{ fontSize: '.75rem', color: 'var(--text-muted)' }}>Active Until</label>
                                        <input type="time" value={settings.water.end} onChange={e => updateWater({ end: e.target.value })} style={{ width: '100%', marginTop: 4 }} />
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </motion.div>

                    {/* Goal Notifications */}
                    <motion.div className="glass-card p-6" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                <div style={{ background: 'var(--emerald)18', padding: 8, borderRadius: 10, color: 'var(--emerald)' }}>
                                    <Target size={20} />
                                </div>
                                <div>
                                    <p style={{ fontWeight: 600, fontSize: '.95rem' }}>Daily Goals Report</p>
                                    <p className="text-xs" style={{ color: 'var(--text-muted)', marginTop: 2 }}>Get evening status updates on your progress</p>
                                </div>
                            </div>
                            <Toggle on={settings.goals.enabled} toggle={toggleGoals} />
                        </div>
                    </motion.div>
                </div>

                {/* Right Column: Meal Schedule */}
                <motion.div className="glass-card p-6" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: .2 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                        <div style={{ background: 'var(--amber)18', padding: 8, borderRadius: 10, color: 'var(--amber)' }}>
                            <Bell size={20} />
                        </div>
                        <div>
                            <p style={{ fontWeight: 600, fontSize: '.95rem' }}>Meal Time Alerts</p>
                            <p className="text-xs" style={{ color: 'var(--text-muted)', marginTop: 2 }}>Custom reminders for your scheduled meals</p>
                        </div>
                    </div>

                    <div style={{ background: 'rgba(255,255,255,.02)', border: '1px solid var(--border)', borderRadius: 12, padding: 16, marginBottom: 20 }}>
                        <p style={{ fontSize: '.8rem', fontWeight: 600, marginBottom: 10 }}>Add New Alert</p>
                        <div style={{ display: 'flex', gap: 10 }}>
                            <input type="text" placeholder="Meal Name (e.g. Breakfast)" value={newMeal.type} onChange={e => setNewMeal(n => ({...n, type: e.target.value}))} style={{ flex: 1 }} />
                            <input type="time" value={newMeal.time} onChange={e => setNewMeal(n => ({...n, time: e.target.value}))} style={{ width: 120 }} />
                            <button className="btn-primary" onClick={addMealAlert} disabled={!newMeal.type || !newMeal.time} style={{ padding: '0 14px' }}>
                                <Plus size={16} />
                            </button>
                        </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        <p style={{ fontSize: '.75rem', fontWeight: 700, letterSpacing: '.05em', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Configured Schedule</p>
                        {settings.meals.length === 0 ? (
                            <div style={{ padding: '24px 0', textAlign: 'center', color: 'var(--text-muted)' }}>
                                <Settings size={28} style={{ opacity: 0.3, marginBottom: 8 }} />
                                <p style={{ fontSize: '.85rem' }}>No meal alerts configured.</p>
                            </div>
                        ) : (
                            settings.meals.map(m => (
                                <div key={m.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', background: 'rgba(255,255,255,.03)', border: '1px solid var(--border)', borderRadius: 10 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                        <div style={{ color: 'var(--cyan)' }}><Clock size={16} /></div>
                                        <div>
                                            <p style={{ fontSize: '.9rem', fontWeight: 600 }}>{m.type}</p>
                                            <p className="text-xs" style={{ color: 'var(--cyan)', marginTop: 2 }}>{m.time}</p>
                                        </div>
                                    </div>
                                    <button onClick={() => deleteMealAlert(m.id)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 4 }}>
                                        <Trash2 size={15} />
                                    </button>
                                </div>
                            ))
                        )}
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
