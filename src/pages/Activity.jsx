import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { Footprints, Flame, Heart, Activity as ActivityIcon, Download } from 'lucide-react';
import {
    getActivityHistory, getMetrics, downloadReport
} from '../services/healthService';
import { useAuth } from '../contexts/AuthContext';

const riskBadge = (type, val) => {
    if (type === 'bp') {
        const s = Number(val); return s > 140 ? 'badge-rose' : s > 120 ? 'badge-amber' : 'badge-emerald';
    }
    if (type === 'glucose') {
        const g = Number(val); return g > 126 ? 'badge-rose' : g > 100 ? 'badge-amber' : 'badge-emerald';
    }
    return 'badge-cyan';
};

export default function Activity() {
    const { user } = useAuth();
    const [history, setHistory] = useState([]);
    const [metrics, setMetrics] = useState([]);
    const [todayData, setTodayData] = useState(null);

    useEffect(() => {
        const h = getActivityHistory();
        setHistory(h);
        setTodayData(h[h.length - 1]);
        setMetrics(getMetrics());
    }, []);



    const weightData = metrics.map(m => ({ date: m.date.slice(5), weight: parseFloat(m.weight) }));
    const bpData = metrics.map(m => ({ date: m.date.slice(5), sys: m.systolic, dia: m.diastolic }));

    return (
        <div>
            <h1 className="page-title gradient-text">Health & Activity Tracking</h1>
            <p className="page-subtitle">Monitor your physical activity, vitals, and health metrics in real time</p>

            {/* Action Bar */}
            <motion.div className="glass-card p-4" style={{ marginBottom: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
                initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <ActivityIcon size={20} color="var(--emerald)" />
                    <div>
                        <p style={{ fontWeight: 600, fontSize: '.9rem' }}>Activity Overview</p>
                        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Keep track to stay healthy!</p>
                    </div>
                </div>
                <div>
                    <button className="btn-ghost" onClick={() => downloadReport(user)}>
                        <Download size={14} />Download Report
                    </button>
                </div>
            </motion.div>

            {/* Today Stats */}
            <div className="stat-grid" style={{ marginBottom: 24 }}>
                {[
                    { icon: Footprints, label: 'Steps Today', value: todayData?.steps?.toLocaleString() ?? '–', color: 'var(--cyan)', unit: 'steps' },
                    { icon: Flame, label: 'Calories Burned', value: todayData?.calories?.toLocaleString() ?? '–', color: 'var(--rose)', unit: 'kcal' },
                    { icon: Heart, label: 'Heart Rate', value: `${todayData?.heartRate ?? '–'} bpm`, color: 'var(--violet)', unit: 'avg today' },
                    { icon: ActivityIcon, label: 'Active Minutes', value: `${todayData?.activeMin ?? '–'} min`, color: 'var(--emerald)', unit: 'today' },
                ].map((s, i) => (
                    <motion.div key={s.label} className="glass-card stat-card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .06 }}>
                        <div className="stat-icon" style={{ background: `${s.color}18` }}><s.icon size={20} color={s.color} /></div>
                        <p className="stat-value" style={{ color: s.color }}>{s.value}</p>
                        <p className="stat-label">{s.label}</p>
                        <p className="text-xs" style={{ color: 'var(--text-muted)', marginTop: 4 }}>{s.unit}</p>
                    </motion.div>
                ))}
            </div>

            {/* Charts */}
            <div className="chart-grid">
                <motion.div className="glass-card chart-card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .25 }}>
                    <p className="chart-card-title">⚖️ 14-Day Weight Trend (kg)</p>
                    <ResponsiveContainer width="100%" height={200}>
                        <LineChart data={weightData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} />
                            <YAxis domain={['auto', 'auto']} tick={{ fontSize: 10, fill: 'var(--text-muted)' }} width={36} />
                            <Tooltip contentStyle={{ background: '#0c1a2e', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
                            <Line type="monotone" dataKey="weight" stroke="var(--teal)" strokeWidth={2.5} dot={false} activeDot={{ r: 5, fill: 'var(--teal)' }} />
                        </LineChart>
                    </ResponsiveContainer>
                </motion.div>

                <motion.div className="glass-card chart-card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .3 }}>
                    <p className="chart-card-title">🩺 Blood Pressure Trend (mmHg)</p>
                    <ResponsiveContainer width="100%" height={200}>
                        <LineChart data={bpData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} />
                            <YAxis domain={[60, 160]} tick={{ fontSize: 10, fill: 'var(--text-muted)' }} width={36} />
                            <Tooltip contentStyle={{ background: '#0c1a2e', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
                            <Line type="monotone" dataKey="sys" name="Systolic" stroke="var(--rose)" strokeWidth={2} dot={false} />
                            <Line type="monotone" dataKey="dia" name="Diastolic" stroke="var(--violet)" strokeWidth={2} dot={false} />
                        </LineChart>
                    </ResponsiveContainer>
                </motion.div>
            </div>

            {/* Metrics Table */}
            <motion.div className="glass-card p-6" style={{ marginTop: 4 }} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .35 }}>
                <p className="chart-card-title">📋 Health Metrics Log</p>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '.85rem' }}>
                        <thead>
                            <tr style={{ textAlign: 'left' }}>
                                {['Date', 'Weight', 'Blood Pressure', 'Glucose (mg/dL)', 'SpO₂ (%)'].map(h => (
                                    <th key={h} style={{ padding: '8px 12px', color: 'var(--text-muted)', fontSize: '.75rem', fontWeight: 600, letterSpacing: '.04em', textTransform: 'uppercase', borderBottom: '1px solid var(--border)' }}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {metrics.slice(-7).reverse().map((m, i) => (
                                <tr key={m.date} style={{ borderBottom: i < 6 ? '1px solid rgba(255,255,255,.04)' : 'none' }}>
                                    <td style={{ padding: '10px 12px', fontWeight: 500 }}>{m.date}</td>
                                    <td style={{ padding: '10px 12px' }}>{m.weight} kg</td>
                                    <td style={{ padding: '10px 12px' }}>
                                        <span className={`badge ${riskBadge('bp', m.systolic)}`}>{m.systolic}/{m.diastolic}</span>
                                    </td>
                                    <td style={{ padding: '10px 12px' }}>
                                        <span className={`badge ${riskBadge('glucose', m.glucose)}`}>{m.glucose}</span>
                                    </td>
                                    <td style={{ padding: '10px 12px' }}>
                                        <span className={`badge ${Number(m.spo2) < 95 ? 'badge-rose' : 'badge-emerald'}`}>{m.spo2}%</span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </motion.div>
        </div>
    );
}
