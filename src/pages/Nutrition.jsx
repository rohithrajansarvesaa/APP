import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Utensils, Plus, Trash2, X, Dumbbell, ExternalLink, Loader2 } from 'lucide-react';
import { getMeals, addMeal, deleteMeal, getProfile } from '../services/healthService';
import { calculateNutrition } from '../services/aiService';

const MEAL_TYPES = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];
const MACRO_COLORS = ['var(--cyan)', 'var(--teal)', 'var(--rose)'];

const MEAL_PLANS = {
    'Balanced': [{ name: 'Overnight Oats + Banana', cal: 380, meal: 'Breakfast' }, { name: 'Quinoa Chicken Bowl', cal: 520, meal: 'Lunch' }, { name: 'Grilled Salmon + Greens', cal: 480, meal: 'Dinner' }],
    'Vegetarian': [{ name: 'Greek Yogurt Parfait', cal: 290, meal: 'Breakfast' }, { name: 'Lentil Soup + Whole Grain Bread', cal: 450, meal: 'Lunch' }, { name: 'Chickpea Curry + Brown Rice', cal: 510, meal: 'Dinner' }],
    'Vegan': [{ name: 'Smoothie Bowl', cal: 320, meal: 'Breakfast' }, { name: 'Buddha Bowl', cal: 490, meal: 'Lunch' }, { name: 'Tofu Stir-Fry', cal: 430, meal: 'Dinner' }],
    'Keto': [{ name: 'Bacon & Eggs', cal: 420, meal: 'Breakfast' }, { name: 'Avocado Tuna Salad', cal: 510, meal: 'Lunch' }, { name: 'Ribeye + Asparagus', cal: 620, meal: 'Dinner' }],
    'Paleo': [{ name: 'Sweet Potato Hash', cal: 350, meal: 'Breakfast' }, { name: 'Grilled Chicken + Veggies', cal: 480, meal: 'Lunch' }, { name: 'Lamb Chops + Salad', cal: 550, meal: 'Dinner' }],
    'Mediterranean': [{ name: 'Greek Omelette', cal: 370, meal: 'Breakfast' }, { name: 'Hummus & Pita + Salad', cal: 420, meal: 'Lunch' }, { name: 'Sea Bass + Roasted Vegetables', cal: 490, meal: 'Dinner' }],
};

const WORKOUTS = [
    { name: 'Full Body HIIT', level: 'Intermediate', duration: '30 min', calories: 320, url: 'https://www.youtube.com/watch?v=ml6cT4AZdqI', tags: ['cardio', 'strength'] },
    { name: 'Yoga Flow', level: 'Beginner', duration: '25 min', calories: 140, url: 'https://www.youtube.com/watch?v=v7AYKMP6rOE', tags: ['flexibility', 'mindfulness'] },
    { name: 'Strength Training', level: 'Advanced', duration: '45 min', calories: 400, url: 'https://www.youtube.com/watch?v=2tM1LFFxeKg', tags: ['strength', 'muscle'] },
    { name: 'Morning Stretch', level: 'Beginner', duration: '15 min', calories: 80, url: 'https://www.youtube.com/watch?v=g_tea8ZNk5A', tags: ['flexibility'] },
    { name: 'Cycling Cardio', level: 'Intermediate', duration: '40 min', calories: 380, url: 'https://www.youtube.com/watch?v=9L2b2khySLE', tags: ['cardio'] },
    { name: 'Core Blast', level: 'Intermediate', duration: '20 min', calories: 220, url: 'https://www.youtube.com/watch?v=DHD1-2P94DI', tags: ['core', 'strength'] },
];

const LEVEL_BADGE = { Beginner: 'badge-emerald', Intermediate: 'badge-cyan', Advanced: 'badge-rose' };

export default function Nutrition() {
    const [meals, setMeals] = useState(getMeals());
    const [profile] = useState(getProfile());
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState({ type: 'Breakfast', name: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const todayStr = new Date().toISOString().slice(0, 10);
    const todayMeals = meals.filter(m => m.date === todayStr);

    const totalCal = todayMeals.reduce((s, m) => s + Number(m.calories), 0);
    const totalProt = todayMeals.reduce((s, m) => s + Number(m.protein || 0), 0);
    const totalCarbs = todayMeals.reduce((s, m) => s + Number(m.carbs || 0), 0);
    const totalFat = todayMeals.reduce((s, m) => s + Number(m.fat || 0), 0);

    const macroData = [
        { name: 'Protein', value: totalProt },
        { name: 'Carbs', value: totalCarbs },
        { name: 'Fat', value: totalFat },
    ].filter(d => d.value > 0);

    const handleAdd = async () => {
        if (!form.name) return;
        setLoading(true);
        setError(null);
        try {
            const macros = await calculateNutrition(form.name);
            const mealData = { type: form.type, name: form.name, ...macros };
            addMeal(mealData);
            setMeals(getMeals());
            setShowModal(false);
            setForm({ type: 'Breakfast', name: '' });
        } catch (err) {
            console.error(err);
            setError(err.message || 'Failed to fetch nutrition from AI.');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = (id) => {
        deleteMeal(id);
        setMeals(getMeals());
    };

    const plan = MEAL_PLANS[profile.dietPref] || MEAL_PLANS['Balanced'];

    return (
        <div>
            <h1 className="page-title gradient-text">Nutrition & Fitness</h1>
            <p className="page-subtitle">Track your meals, follow personalized plans, and crush your workout goals</p>

            {/* Summary Row */}
            <div className="stat-grid" style={{ marginBottom: 24 }}>
                {[
                    { label: 'Calories Today', value: totalCal, unit: 'kcal', color: 'var(--amber)' },
                    { label: 'Protein', value: `${totalProt}g`, unit: 'today', color: 'var(--cyan)' },
                    { label: 'Carbohydrates', value: `${totalCarbs}g`, unit: 'today', color: 'var(--teal)' },
                    { label: 'Fat', value: `${totalFat}g`, unit: 'today', color: 'var(--rose)' },
                ].map((s, i) => (
                    <motion.div key={s.label} className="glass-card stat-card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .06 }}>
                        <div className="stat-icon" style={{ background: `${s.color}18` }}>
                            <Utensils size={20} color={s.color} />
                        </div>
                        <p className="stat-value" style={{ color: s.color, fontSize: '1.5rem' }}>{s.value}</p>
                        <p className="stat-label">{s.label}</p>
                        <p className="text-xs" style={{ color: 'var(--text-muted)', marginTop: 4 }}>{s.unit}</p>
                    </motion.div>
                ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: 24, marginBottom: 24 }}>
                {/* Meal Log */}
                <motion.div className="glass-card p-6" initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: .2 }}>
                    <div className="flex items-center justify-between mb-4">
                        <p className="chart-card-title" style={{ marginBottom: 0 }}>🍽️ Today's Meal Log</p>
                        <button className="btn-primary" onClick={() => setShowModal(true)} style={{ padding: '6px 14px' }}>
                            <Plus size={14} />Log Meal
                        </button>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        {MEAL_TYPES.map(type => {
                            const typeMeals = todayMeals.filter(m => m.type === type);
                            return (
                                <div key={type}>
                                    <p style={{ fontSize: '.75rem', fontWeight: 700, letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 6 }}>{type}</p>
                                    {typeMeals.length === 0 ? (
                                        <p style={{ fontSize: '.82rem', color: 'var(--text-muted)', marginBottom: 8, paddingLeft: 4 }}>No meals logged</p>
                                    ) : typeMeals.map(m => (
                                        <div key={m.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 10px', background: 'rgba(255,255,255,.03)', borderRadius: 8, marginBottom: 6, border: '1px solid var(--border)' }}>
                                            <div>
                                                <p style={{ fontSize: '.875rem', fontWeight: 600 }}>{m.name}</p>
                                                <p className="text-xs" style={{ color: 'var(--text-muted)', marginTop: 2 }}>
                                                    {m.calories} kcal {m.protein ? `• P:${m.protein}g` : ''} {m.carbs ? `• C:${m.carbs}g` : ''} {m.fat ? `• F:${m.fat}g` : ''}
                                                </p>
                                            </div>
                                            <button onClick={() => handleDelete(m.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 4 }}>
                                                <Trash2 size={13} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            );
                        })}
                    </div>
                </motion.div>

                {/* Macro Pie */}
                <motion.div className="glass-card p-6" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: .25 }}>
                    <p className="chart-card-title">🥧 Macro Breakdown</p>
                    {macroData.length > 0 ? (
                        <ResponsiveContainer width="100%" height={240}>
                            <PieChart>
                                <Pie data={macroData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={4} dataKey="value">
                                    {macroData.map((_, i) => <Cell key={i} fill={MACRO_COLORS[i % MACRO_COLORS.length]} />)}
                                </Pie>
                                <Tooltip contentStyle={{ background: '#0c1a2e', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }}
                                    formatter={(v, n) => [`${v}g`, n]} />
                                <Legend iconType="circle" iconSize={8} formatter={v => <span style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{v}</span>} />
                            </PieChart>
                        </ResponsiveContainer>
                    ) : (
                        <div style={{ height: 240, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '.88rem' }}>
                            Log a meal to see macros
                        </div>
                    )}
                    <div style={{ background: 'rgba(56,189,248,.07)', border: '1px solid rgba(56,189,248,.15)', borderRadius: 8, padding: '10px 14px', marginTop: 8 }}>
                        <p style={{ fontSize: '.78rem', color: 'var(--text-secondary)' }}>
                            Diet plan: <strong style={{ color: 'var(--cyan)' }}>{profile.dietPref}</strong>
                        </p>
                    </div>
                </motion.div>
            </div>

            {/* Meal Plan */}
            <motion.div className="glass-card p-6" style={{ marginBottom: 24 }} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .3 }}>
                <p className="chart-card-title">📋 Personalized Meal Plan — {profile.dietPref}</p>
                <div className="card-grid">
                    {plan.map((item, i) => (
                        <div key={i} style={{ background: 'rgba(255,255,255,.04)', border: '1px solid var(--border)', borderRadius: 10, padding: '14px 16px' }}>
                            <p style={{ fontSize: '.72rem', fontWeight: 700, letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--teal)', marginBottom: 4 }}>{item.meal}</p>
                            <p style={{ fontWeight: 600, fontSize: '.9rem', marginBottom: 4 }}>{item.name}</p>
                            <span className="badge badge-amber">~{item.cal} kcal</span>
                        </div>
                    ))}
                </div>
            </motion.div>

            {/* Workouts */}
            <motion.div className="glass-card p-6" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .35 }}>
                <p className="chart-card-title">🏋️ Workout Routines</p>
                <div className="card-grid">
                    {WORKOUTS.map((w, i) => (
                        <motion.div key={i} className="glass-card p-4" style={{ cursor: 'default' }}
                            whileHover={{ scale: 1.01 }} transition={{ type: 'spring', stiffness: 300 }}>
                            <div className="flex items-center justify-between mb-2">
                                <p style={{ fontWeight: 700, fontSize: '.9rem' }}>{w.name}</p>
                                <span className={`badge ${LEVEL_BADGE[w.level]}`}>{w.level}</span>
                            </div>
                            <p className="text-xs" style={{ color: 'var(--text-muted)', marginBottom: 8 }}>
                                ⏱ {w.duration} &nbsp;|&nbsp; 🔥 ~{w.calories} kcal
                            </p>
                            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
                                {w.tags.map(t => <span key={t} className="badge badge-violet">{t}</span>)}
                            </div>
                            <a href={w.url} target="_blank" rel="noopener noreferrer" className="btn-primary"
                                style={{ fontSize: '.78rem', padding: '6px 14px', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                                <ExternalLink size={13} />Watch Tutorial
                            </a>
                        </motion.div>
                    ))}
                </div>
            </motion.div>

            {/* Add Meal Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
                    <motion.div className="modal-box" initial={{ scale: .95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                        <div className="flex items-center justify-between mb-1">
                            <p className="modal-title">Log a Meal</p>
                            <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><X size={18} /></button>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                            <div><label>Meal Type</label>
                                <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} disabled={loading}>
                                    {MEAL_TYPES.map(t => <option key={t}>{t}</option>)}
                                </select></div>
                            <div><label>Food Name</label>
                                <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Greek Salad" disabled={loading} /></div>
                            
                            {error && <p style={{ color: 'var(--rose)', fontSize: '.8rem', margin: 0 }}>{error}</p>}
                        </div>
                        <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
                            <button className="btn-primary" onClick={handleAdd} disabled={loading || !form.name}>
                                {loading ? <Loader2 size={14} style={{ animation: 'spin 1.5s linear infinite' }} /> : <Plus size={14} />}
                                {loading ? 'Calculating AI...' : 'Add Meal'}
                            </button>
                            <button className="btn-ghost" onClick={() => setShowModal(false)} disabled={loading}>Cancel</button>
                        </div>
                        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
                    </motion.div>
                </div>
            )}
        </div>
    );
}
