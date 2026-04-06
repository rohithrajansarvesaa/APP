import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';
import {
    Footprints, Flame, Droplets, Brain,
    TrendingUp, Calendar, Bell, ArrowRight, Heart
} from 'lucide-react';
import { getActivityHistory, getMoodHistory, getGoals, getAlerts } from '../services/healthService';

const MOOD_LABELS = ['', '😞 Low', '😕 Okay', '😐 Fine', '😊 Good', '😄 Great'];
const MOOD_COLORS = ['', '#fb7185', '#fbbf24', '#94a3b8', '#34d399', '#38bdf8'];

const StatCard = ({ icon: Icon, label, value, unit, color, delta, delay }) => (
    <motion.div
        className="glass-card stat-card"
        initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay, duration: .4, ease: 'easeOut' }}
    >
        <div className="stat-icon" style={{ background: `${color}18` }}>
            <Icon size={20} color={color} />
        </div>
        <p className="stat-value" style={{ color }}>{value}</p>
        <p className="stat-label">{label}</p>
        {unit && <p className="text-xs" style={{ color: 'var(--text-muted)', marginTop: 4 }}>{unit}</p>}
        {delta && <p className={`stat-delta ${delta.up ? 'delta-up' : 'delta-down'}`}>
            {delta.up ? '▲' : '▼'} {delta.text}
        </p>}
    </motion.div>
);

export default function Dashboard() {
    const [activity, setActivity] = useState([]);
    const [goals, setGoals] = useState([]);
    const [alerts, setAlerts] = useState([]);
    const [mood, setMood] = useState(null);
    const [todayData, setTodayData] = useState(null);
    const [yesterdayData, setYesterdayData] = useState(null);

    useEffect(() => {
        const hist = getActivityHistory();
        setActivity(hist.slice(-7));
        setTodayData(hist[hist.length - 1]);
        if (hist.length > 1) {
            setYesterdayData(hist[hist.length - 2]);
        }
        setGoals(getGoals());
        setAlerts(getAlerts().filter(a => !a.read).slice(0, 3));
        const moodHist = getMoodHistory();
        setMood(moodHist[moodHist.length - 1]);
    }, []);

    const getDelta = (todayVal, yesterdayVal) => {
        if (typeof todayVal === 'number' && typeof yesterdayVal === 'number' && yesterdayVal > 0) {
            if (todayVal > yesterdayVal) {
                const pct = Math.round(((todayVal - yesterdayVal) / yesterdayVal) * 100);
                return { up: true, text: `${pct}% vs yesterday` };
            }
        }
        return undefined;
    };

    const chartData = activity.map(a => ({
        day: new Date(a.date).toLocaleDateString('en', { weekday: 'short' }),
        steps: a.steps, calories: a.calories
    }));

    return (
        <div>
            <h1 className="page-title gradient-text">Dashboard Overview</h1>
            <p className="page-subtitle">Your health at a glance — all private & encrypted 🔒</p>

            {/* Stat Cards */}
            <div className="stat-grid">
                <StatCard icon={Footprints} label="Steps Today" value={todayData?.steps?.toLocaleString() ?? '–'} unit="Goal: 10,000 steps" color="var(--cyan)" delta={getDelta(todayData?.steps, yesterdayData?.steps)} delay={0} />
                <StatCard icon={Flame} label="Calories Burned" value={todayData?.calories?.toLocaleString() ?? '–'} unit="kcal" color="var(--rose)" delta={getDelta(todayData?.calories, yesterdayData?.calories)} delay={.05} />
                <StatCard icon={Heart} label="Heart Rate" value={`${todayData?.heartRate ?? '–'}`} unit="bpm — Normal range" color="var(--violet)" delay={.1} />
                <StatCard icon={Droplets} label="Water Intake" value="1.8" unit="L — Target: 2.5 L" color="var(--sky)" delay={.15} />
                <StatCard icon={Brain} label="Today's Mood" value={mood ? MOOD_LABELS[mood.mood] : '–'} unit={mood?.date} color={mood ? MOOD_COLORS[mood.mood] : 'var(--text-muted)'} delay={.2} />
                <StatCard icon={TrendingUp} label="Active Goals" value={goals.length} unit="being tracked" color="var(--emerald)" delay={.25} />
            </div>

            {/* Charts Row */}
            <div className="chart-grid">
                <motion.div className="glass-card chart-card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .3, duration: .4 }}>
                    <p className="chart-card-title">📊 7-Day Step Count</p>
                    <ResponsiveContainer width="100%" height={200}>
                        <BarChart data={chartData} barSize={28}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="day" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                            <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} width={40} />
                            <Tooltip contentStyle={{ background: '#0c1a2e', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
                            <Bar dataKey="steps" radius={[6, 6, 0, 0]}>
                                {chartData.map((_, i) => <Cell key={i} fill={i === chartData.length - 1 ? 'var(--cyan)' : 'rgba(56,189,248,.35)'} />)}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </motion.div>

                <motion.div className="glass-card chart-card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .35, duration: .4 }}>
                    <p className="chart-card-title">🔥 7-Day Calories Burned</p>
                    <ResponsiveContainer width="100%" height={200}>
                        <BarChart data={chartData} barSize={28}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="day" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                            <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} width={40} />
                            <Tooltip contentStyle={{ background: '#0c1a2e', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
                            <Bar dataKey="calories" radius={[6, 6, 0, 0]}>
                                {chartData.map((_, i) => <Cell key={i} fill={i === chartData.length - 1 ? 'var(--rose)' : 'rgba(251,113,133,.35)'} />)}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </motion.div>
            </div>

            {/* Goals progress + alerts row */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                {/* Active Goals */}
                <motion.div className="glass-card p-6" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .4, duration: .4 }}>
                    <div className="flex items-center justify-between mb-4">
                        <p className="chart-card-title" style={{ marginBottom: 0 }}>🎯 Active Goals</p>
                        <Link to="/dashboard/profile" className="btn-ghost" style={{ padding: '5px 12px', fontSize: '.78rem' }}>View All <ArrowRight size={13} /></Link>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        {goals.slice(0, 3).map(g => {
                            const pct = Math.min(100, Math.round((g.current / g.target) * 100));
                            return (
                                <div key={g.id}>
                                    <div className="flex items-center justify-between mb-1">
                                        <span style={{ fontSize: '.85rem', fontWeight: 600 }}>{g.name}</span>
                                        <span style={{ fontSize: '.78rem', color: 'var(--text-muted)' }}>{g.current}/{g.target} {g.unit}</span>
                                    </div>
                                    <div className="progress-track">
                                        <div className="progress-fill" style={{ width: `${pct}%` }} />
                                    </div>
                                    <p style={{ fontSize: '.72rem', color: 'var(--text-muted)', marginTop: 4 }}>{pct}% complete</p>
                                </div>
                            );
                        })}
                    </div>
                </motion.div>

                {/* Alerts */}
                <motion.div className="glass-card p-6" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .45, duration: .4 }}>
                    <div className="flex items-center justify-between mb-4">
                        <p className="chart-card-title" style={{ marginBottom: 0 }}>🔔 Recent Alerts</p>
                        <Link to="/dashboard/alerts" className="btn-ghost" style={{ padding: '5px 12px', fontSize: '.78rem' }}>All Alerts <ArrowRight size={13} /></Link>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        {alerts.length === 0 && <p className="text-muted">No unread alerts 🎉</p>}
                        {alerts.map(a => (
                            <div key={a.id} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                                <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--cyan)', marginTop: 5, flexShrink: 0 }} />
                                <div>
                                    <p style={{ fontSize: '.85rem', fontWeight: 600 }}>{a.title}</p>
                                    <p className="text-xs" style={{ color: 'var(--text-muted)', marginTop: 2 }}>{a.body}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </motion.div>
            </div>

            {/* Quick Actions */}
            <motion.div className="glass-card p-6" style={{ marginTop: 20 }} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .5, duration: .4 }}>
                <p className="chart-card-title">⚡ Quick Actions</p>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                    <Link to="/dashboard/activity" className="btn-primary"><Footprints size={15} />Log Activity</Link>
                    <Link to="/dashboard/nutrition" className="btn-primary" style={{ background: 'linear-gradient(135deg,var(--teal),var(--emerald))' }}><Flame size={15} />Log Meal</Link>
                    <Link to="/dashboard/mental" className="btn-primary" style={{ background: 'linear-gradient(135deg,var(--violet),#a78bfa)' }}><Brain size={15} />Meditate</Link>
                    <Link to="/dashboard/alerts" className="btn-ghost"><Bell size={15} />View Alerts</Link>
                    <Link to="/dashboard/profile" className="btn-ghost"><Calendar size={15} />Set Goals</Link>
                </div>
            </motion.div>
        </div>
    );
}
