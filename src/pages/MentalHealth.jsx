import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Brain, Wind, Sun, Calendar, Clock, X, Plus, Heart } from 'lucide-react';
import { getMoodHistory, logMood, getBookings, addBooking } from '../services/healthService';
import { analyzeSentiment } from '../services/aiService';

const MOOD_EMOJIS = ['', '😞', '😕', '😐', '😊', '😄'];
const MOOD_LABELS = ['', 'Low', 'Okay', 'Fine', 'Good', 'Great'];
const MOOD_COLORS = ['', '#fb7185', '#fbbf24', '#94a3b8', '#34d399', '#38bdf8'];

const MEDITATIONS = [
    { title: 'Morning Calm', duration: 5, desc: 'Start your day with a gentle 5-min guided breathing session.', icon: '🌅', color: 'var(--amber)' },
    { title: 'Stress Relief', duration: 10, desc: 'A 10-min body scan to release tension and restore calm.', icon: '🌿', color: 'var(--emerald)' },
    { title: 'Deep Focus', duration: 15, desc: '15-min mindfulness meditation to sharpen concentration.', icon: '🧘', color: 'var(--violet)' },
    { title: 'Sleep Prep', duration: 20, desc: 'Wind down with a 20-min guided relaxation before sleep.', icon: '🌙', color: 'var(--sky)' },
];

function BreathingCircle({ active, phase }) {
    const scale = active ? (phase === 'in' ? 1.6 : 0.9) : 1;
    return (
        <motion.div
            animate={{ scale }}
            transition={{ duration: phase === 'in' ? 4 : 6, ease: 'easeInOut' }}
            style={{
                width: 100, height: 100, borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(56,189,248,.35), rgba(56,189,248,.08))',
                border: '2px solid rgba(56,189,248,.4)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '24px auto', cursor: 'pointer',
            }}
        >
            <Wind size={28} color="var(--cyan)" />
        </motion.div>
    );
}

export default function MentalHealth() {
    const [moodHistory, setMoodHistory] = useState(getMoodHistory());
    const [todayMood, setTodayMood] = useState(null);
    const [bookings, setBookings] = useState(getBookings());
    const [showBookModal, setShowBookModal] = useState(false);
    const [bookForm, setBookForm] = useState({ type: 'Counseling', provider: '', date: '', time: '' });
    const [activeMed, setActiveMed] = useState(null);
    const [medTimer, setMedTimer] = useState(0);
    const [medRunning, setMedRunning] = useState(false);
    const [breathPhase, setBreathPhase] = useState('in');
    const [moodNote, setMoodNote] = useState('');
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [aiAnalysis, setAiAnalysis] = useState(null);
    const timerRef = useRef(null);
    const breathRef = useRef(null);

    const handleAnalyzeJournal = async () => {
        if (!moodNote.trim()) return;
        setIsAnalyzing(true);
        setAiAnalysis(null);
        try {
            const result = await analyzeSentiment(moodNote);
            setAiAnalysis(result);
        } catch (err) {
            console.error('Failed to analyze', err);
        } finally {
            setIsAnalyzing(false);
        }
    };

    useEffect(() => {
        const today = new Date().toISOString().slice(0, 10);
        const t = moodHistory.find(m => m.date === today);
        if (t) setTodayMood(t.mood);
    }, [moodHistory]);

    const handleMoodLog = (val) => {
        const today = new Date().toISOString().slice(0, 10);
        logMood({ mood: val, note: moodNote, date: today });
        setTodayMood(val);
        setMoodHistory(getMoodHistory());
    };

    const startMeditation = (med) => {
        setActiveMed(med);
        setMedTimer(med.duration * 60);
        setMedRunning(false);
        setBreathPhase('in');
    };

    const toggleTimer = () => {
        if (medRunning) {
            clearInterval(timerRef.current);
            clearInterval(breathRef.current);
            setMedRunning(false);
        } else {
            setMedRunning(true);
            timerRef.current = setInterval(() => {
                setMedTimer(t => {
                    if (t <= 1) { clearInterval(timerRef.current); clearInterval(breathRef.current); setMedRunning(false); return 0; }
                    return t - 1;
                });
            }, 1000);
            let elapsed = 0;
            breathRef.current = setInterval(() => {
                elapsed++;
                setBreathPhase(elapsed % 10 < 5 ? 'in' : 'out');
            }, 1000);
        }
    };

    useEffect(() => () => { clearInterval(timerRef.current); clearInterval(breathRef.current); }, []);

    const fmtTime = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

    const chartData = moodHistory.map(m => ({
        date: new Date(m.date).toLocaleDateString('en', { weekday: 'short' }),
        mood: m.mood,
    }));

    const handleBook = () => {
        if (!bookForm.provider || !bookForm.date || !bookForm.time) return;
        addBooking(bookForm);
        setBookings(getBookings());
        setShowBookModal(false);
        setBookForm({ type: 'Counseling', provider: '', date: '', time: '' });
    };

    return (
        <div>
            <h1 className="page-title gradient-text">Mental Health & Support</h1>
            <p className="page-subtitle">Tools for mindfulness, mood tracking, and professional support</p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 24 }}>
                {/* Mood Tracker */}
                <motion.div className="glass-card p-6" initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .4 }}>
                    <p className="chart-card-title">😊 Daily Mood Check-In</p>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '.875rem', marginBottom: 16 }}>How are you feeling today?</p>
                    <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginBottom: 20 }}>
                        {[1, 2, 3, 4, 5].map(v => (
                            <motion.button key={v}
                                whileHover={{ scale: 1.2 }} whileTap={{ scale: .9 }}
                                onClick={() => handleMoodLog(v)}
                                style={{
                                    fontSize: '1.8rem', background: 'none', border: 'none', cursor: 'pointer',
                                    filter: todayMood === v ? 'none' : 'grayscale(0.7) opacity(0.5)',
                                    transform: todayMood === v ? 'scale(1.3)' : 'scale(1)',
                                    transition: 'all .2s',
                                }}>
                                {MOOD_EMOJIS[v]}
                            </motion.button>
                        ))}
                    </div>
                    {todayMood && (
                        <div style={{ background: `${MOOD_COLORS[todayMood]}18`, border: `1px solid ${MOOD_COLORS[todayMood]}30`, borderRadius: 8, padding: '10px 14px', marginBottom: 16, textAlign: 'center' }}>
                            <p style={{ fontWeight: 600, color: MOOD_COLORS[todayMood] }}>Today: {MOOD_LABELS[todayMood]}</p>
                        </div>
                    )}
                    <div className="mb-3">
                        <label>Add a note (optional)</label>
                        <textarea rows={2} value={moodNote} onChange={e => setMoodNote(e.target.value)} placeholder="What's on your mind?" style={{ resize: 'none' }} />
                        <button className="btn-ghost" style={{ width: '100%', marginTop: 8, padding: 8, opacity: !moodNote.trim() ? 0.5 : 1 }} onClick={handleAnalyzeJournal} disabled={isAnalyzing || !moodNote.trim()}>
                            {isAnalyzing ? '✨ Analyzing...' : '✨ Analyze Journal with AI'}
                        </button>
                    </div>

                    {aiAnalysis && (
                        <AnimatePresence>
                            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} style={{ background: 'rgba(56,189,248,.08)', border: '1px solid rgba(56,189,248,.2)', borderRadius: 8, padding: 16, marginBottom: 16, overflow: 'hidden' }}>
                                <p style={{ fontSize: '.75rem', fontWeight: 600, color: 'var(--cyan)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>AI Insight • {aiAnalysis.sentiment}</p>
                                <p style={{ fontSize: '.9rem', fontStyle: 'italic', marginBottom: 12 }}>"{aiAnalysis.quote}"</p>
                                <button className="btn-primary" style={{ padding: '6px 12px', fontSize: '.8rem' }} onClick={() => {
                                    const med = MEDITATIONS.find(m => m.title === aiAnalysis.meditationSuggestion) || MEDITATIONS[0];
                                    startMeditation(med);
                                }}>
                                    Try {aiAnalysis.meditationSuggestion}
                                </button>
                            </motion.div>
                        </AnimatePresence>
                    )}

                    <p className="chart-card-title" style={{ marginTop: 20 }}>📈 7-Day Mood Trend</p>
                    <ResponsiveContainer width="100%" height={140}>
                        <LineChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} />
                            <YAxis domain={[0, 5]} ticks={[1, 2, 3, 4, 5]} tick={{ fontSize: 10, fill: 'var(--text-muted)' }} width={24}
                                tickFormatter={v => MOOD_EMOJIS[v] || ''} />
                            <Tooltip contentStyle={{ background: '#0c1a2e', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }}
                                formatter={v => [MOOD_LABELS[v], 'Mood']} />
                            <Line type="monotone" dataKey="mood" stroke="var(--cyan)" strokeWidth={2.5} dot={{ r: 4, fill: 'var(--cyan)' }} activeDot={{ r: 6 }} />
                        </LineChart>
                    </ResponsiveContainer>
                </motion.div>

                {/* Appointments */}
                <motion.div className="glass-card p-6" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .4 }}>
                    <div className="flex items-center justify-between mb-4">
                        <p className="chart-card-title" style={{ marginBottom: 0 }}>📅 Upcoming Sessions</p>
                        <button className="btn-primary" onClick={() => setShowBookModal(true)} style={{ padding: '6px 14px' }}><Plus size={14} />Book</button>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        {bookings.map((b, i) => (
                            <motion.div key={b.id} className="glass-card p-4" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .06 }}>
                                <div className="flex items-center justify-between mb-1">
                                    <span className={`badge ${b.type === 'Counseling' ? 'badge-violet' : 'badge-cyan'}`}>{b.type}</span>
                                    <span className={`badge ${b.status === 'Confirmed' ? 'badge-emerald' : 'badge-amber'}`}>{b.status}</span>
                                </div>
                                <p style={{ fontWeight: 600, fontSize: '.88rem', marginTop: 8 }}>{b.provider}</p>
                                <p className="text-xs" style={{ color: 'var(--text-muted)', marginTop: 4 }}>
                                    <Calendar size={11} style={{ display: 'inline', marginRight: 4 }} />{b.date} &nbsp;
                                    <Clock size={11} style={{ display: 'inline', marginRight: 4 }} />{b.time}
                                </p>
                            </motion.div>
                        ))}
                    </div>
                    {/* Crisis line */}
                    <div style={{ background: 'rgba(251,113,133,.07)', border: '1px solid rgba(251,113,133,.2)', borderRadius: 8, padding: '12px 14px', marginTop: 16 }}>
                        <p style={{ fontWeight: 700, fontSize: '.82rem', color: 'var(--rose)', display: 'flex', alignItems: 'center', gap: 6 }}><Heart size={13} />Need immediate help?</p>
                        <p style={{ fontSize: '.78rem', color: 'var(--text-secondary)', marginTop: 4 }}>National Crisis Line: <strong>988</strong> (call or text) &nbsp;|&nbsp; Crisis Chat: crisis text line</p>
                    </div>
                </motion.div>
            </div>

            {/* Meditation */}
            <motion.div className="glass-card p-6" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .3 }}>
                <p className="chart-card-title">🧘 Guided Meditation & Mindfulness</p>
                <div className="card-grid" style={{ marginBottom: activeMed ? 24 : 0 }}>
                    {MEDITATIONS.map((m, i) => (
                        <motion.div key={i} className="glass-card p-4"
                            whileHover={{ scale: 1.01 }} transition={{ type: 'spring', stiffness: 300 }}
                            onClick={() => startMeditation(m)}
                            style={{ cursor: 'pointer', borderColor: activeMed?.title === m.title ? 'var(--cyan)' : 'var(--border)' }}>
                            <div style={{ fontSize: '1.8rem', marginBottom: 8 }}>{m.icon}</div>
                            <p style={{ fontWeight: 700, fontSize: '.9rem', marginBottom: 4 }}>{m.title}</p>
                            <p className="text-xs" style={{ color: 'var(--text-muted)', marginBottom: 8 }}>{m.desc}</p>
                            <span className="badge badge-cyan">{m.duration} min</span>
                        </motion.div>
                    ))}
                </div>

                {/* Active Meditation Timer */}
                <AnimatePresence>
                    {activeMed && (
                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                            style={{ background: 'rgba(56,189,248,.05)', border: '1px solid rgba(56,189,248,.15)', borderRadius: 12, padding: 24, textAlign: 'center' }}>
                            <p style={{ fontFamily: 'Outfit,sans-serif', fontWeight: 700, fontSize: '1.1rem', marginBottom: 4 }}>{activeMed.title}</p>
                            <p style={{ fontSize: '3rem', fontWeight: 800, fontFamily: 'Outfit,sans-serif', color: 'var(--cyan)', lineHeight: 1 }}>{fmtTime(medTimer)}</p>
                            <p style={{ color: 'var(--text-muted)', fontSize: '.82rem', marginTop: 4 }}>{medRunning ? (breathPhase === 'in' ? 'Breathe in…' : 'Breathe out…') : 'Click to start'}</p>
                            <BreathingCircle active={medRunning} phase={breathPhase} />
                            <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
                                <button className="btn-primary" onClick={toggleTimer} style={{ padding: '10px 28px' }}>
                                    {medRunning ? '⏸ Pause' : '▶ Start'}
                                </button>
                                <button className="btn-ghost" onClick={() => { setActiveMed(null); setMedRunning(false); clearInterval(timerRef.current); }}>
                                    <X size={14} />End Session
                                </button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.div>

            {/* Booking Modal */}
            {showBookModal && (
                <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowBookModal(false)}>
                    <motion.div className="modal-box" initial={{ scale: .95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                        <div className="flex items-center justify-between mb-1">
                            <p className="modal-title">Book a Session</p>
                            <button onClick={() => setShowBookModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><X size={18} /></button>
                        </div>
                        <div style={{ display: 'grid', gap: 14 }}>
                            <div><label>Session Type</label>
                                <select value={bookForm.type} onChange={e => setBookForm({ ...bookForm, type: e.target.value })}>
                                    <option>Counseling</option><option>Health Screening</option><option>Nutrition Consult</option>
                                </select></div>
                            <div><label>Provider / Clinic</label>
                                <input value={bookForm.provider} onChange={e => setBookForm({ ...bookForm, provider: e.target.value })} placeholder="Dr. Name or Clinic" /></div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                                <div><label>Date</label><input type="date" value={bookForm.date} onChange={e => setBookForm({ ...bookForm, date: e.target.value })} /></div>
                                <div><label>Time</label><input type="time" value={bookForm.time} onChange={e => setBookForm({ ...bookForm, time: e.target.value })} /></div>
                            </div>
                        </div>
                        <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
                            <button className="btn-primary" onClick={handleBook}><Calendar size={14} />Book Appointment</button>
                            <button className="btn-ghost" onClick={() => setShowBookModal(false)}>Cancel</button>
                        </div>
                    </motion.div>
                </div>
            )}
        </div>
    );
}
