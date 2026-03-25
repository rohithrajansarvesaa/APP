import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Edit3, Save, X, Plus, Trash2, Target } from 'lucide-react';
import { getProfile, saveProfile, getGoals, addGoal, deleteGoal } from '../services/healthService';

export default function Profile() {
    const [profile, setProfile] = useState(getProfile());
    const [editing, setEditing] = useState(false);
    const [form, setForm] = useState(profile);
    const [goals, setGoals] = useState(getGoals());
    const [showGoalModal, setShowGoalModal] = useState(false);
    const [newGoal, setNewGoal] = useState({ name: '', metric: '', current: '', target: '', unit: '', due: '' });

    const handleSave = () => {
        saveProfile(form);
        setProfile(form);
        setEditing(false);
    };

    const handleAddGoal = () => {
        if (!newGoal.name || !newGoal.target) return;
        addGoal({ ...newGoal, current: Number(newGoal.current) || 0, target: Number(newGoal.target) });
        setGoals(getGoals());
        setShowGoalModal(false);
        setNewGoal({ name: '', metric: '', current: '', target: '', unit: '', due: '' });
    };

    const handleDeleteGoal = (id) => {
        deleteGoal(id);
        setGoals(getGoals());
    };

    const Field = ({ label, field, type = 'text', options }) => (
        <div className="mb-4">
            <label>{label}</label>
            {editing ? (
                options ? (
                    <select value={form[field]} onChange={e => setForm({ ...form, [field]: e.target.value })}>
                        {options.map(o => <option key={o}>{o}</option>)}
                    </select>
                ) : (
                    <input type={type} value={form[field]} onChange={e => setForm({ ...form, [field]: e.target.value })} />
                )
            ) : (
                <p style={{ padding: '10px 0', color: 'var(--text-primary)', fontSize: '.9rem', borderBottom: '1px solid var(--border)' }}>{profile[field]}</p>
            )}
        </div>
    );

    return (
        <div>
            <h1 className="page-title gradient-text">Profile & Goal Setting</h1>
            <p className="page-subtitle">Manage your personal health profile and track progress toward your goals</p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: 24 }}>
                {/* Profile Card */}
                <motion.div className="glass-card p-6" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .4 }}>
                    <div className="flex items-center justify-between mb-6">
                        <h2 style={{ fontFamily: 'Outfit,sans-serif', fontWeight: 700, fontSize: '1.1rem' }}>Personal Details</h2>
                        {!editing ? (
                            <button className="btn-ghost" onClick={() => setEditing(true)} style={{ padding: '6px 14px' }}><Edit3 size={14} />Edit</button>
                        ) : (
                            <div style={{ display: 'flex', gap: 8 }}>
                                <button className="btn-primary" onClick={handleSave} style={{ padding: '6px 14px' }}><Save size={14} />Save</button>
                                <button className="btn-ghost" onClick={() => { setEditing(false); setForm(profile) }} style={{ padding: '6px 14px' }}><X size={14} /></button>
                            </div>
                        )}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
                        <div className="avatar-lg">{profile.name?.split(' ').map(n => n[0]).join('')}</div>
                        <div>
                            <p style={{ fontFamily: 'Outfit,sans-serif', fontWeight: 700, fontSize: '1.1rem' }}>{profile.name}</p>
                            <p className="text-muted">{profile.dietPref} • {profile.bloodType}</p>
                            <span className="badge badge-cyan" style={{ marginTop: 6 }}>User Account</span>
                        </div>
                    </div>

                    <Field label="Full Name" field="name" />
                    <Field label="Date of Birth" field="dob" type="date" />
                    <Field label="Gender" field="gender" options={['Male', 'Female', 'Non-binary', 'Prefer not to say']} />
                    <Field label="Phone" field="phone" />
                    <Field label="Height (cm)" field="height" type="number" />
                    <Field label="Weight (kg)" field="weight" type="number" />
                    <Field label="Blood Type" field="bloodType" options={['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-']} />
                    <Field label="Dietary Preference" field="dietPref" options={['Balanced', 'Vegetarian', 'Vegan', 'Keto', 'Paleo', 'Mediterranean']} />
                    <Field label="Emergency Contact" field="emergencyContact" />
                </motion.div>

                {/* Goals Card */}
                <motion.div className="glass-card p-6" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .4 }}>
                    <div className="flex items-center justify-between mb-6">
                        <h2 style={{ fontFamily: 'Outfit,sans-serif', fontWeight: 700, fontSize: '1.1rem' }}>Health & Fitness Goals</h2>
                        <button className="btn-primary" onClick={() => setShowGoalModal(true)} style={{ padding: '6px 14px' }}>
                            <Plus size={14} />Add Goal
                        </button>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        {goals.map((g, i) => {
                            const pct = Math.min(100, Math.round((g.current / g.target) * 100));
                            const colors = ['var(--cyan)', 'var(--teal)', 'var(--violet)', 'var(--emerald)', 'var(--rose)'];
                            const c = colors[i % colors.length];
                            return (
                                <motion.div key={g.id} className="glass-card p-4"
                                    initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .05 }}>
                                    <div className="flex items-center justify-between mb-2">
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                            <Target size={15} color={c} />
                                            <span style={{ fontWeight: 600, fontSize: '.9rem' }}>{g.name}</span>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                            <span className={`badge ${pct >= 100 ? 'badge-emerald' : pct >= 60 ? 'badge-cyan' : 'badge-amber'}`}>{pct}%</span>
                                            <button onClick={() => handleDeleteGoal(g.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 2 }}>
                                                <Trash2 size={13} />
                                            </button>
                                        </div>
                                    </div>
                                    <div className="progress-track">
                                        <div className="progress-fill" style={{ width: `${pct}%`, background: `linear-gradient(90deg,${c},${c}88)` }} />
                                    </div>
                                    <div className="flex justify-between mt-2">
                                        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Current: {g.current} {g.unit}</span>
                                        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Target: {g.target} {g.unit}</span>
                                    </div>
                                    {g.due && <p className="text-xs" style={{ color: 'var(--text-muted)', marginTop: 4 }}>📅 Due: {g.due}</p>}
                                </motion.div>
                            );
                        })}
                    </div>
                </motion.div>
            </div>

            {/* Add Goal Modal */}
            {showGoalModal && (
                <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowGoalModal(false)}>
                    <motion.div className="modal-box" initial={{ scale: .95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                        <p className="modal-title">Add Health Goal</p>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                            <div className="mb-3"><label>Goal Name</label>
                                <input value={newGoal.name} onChange={e => setNewGoal({ ...newGoal, name: e.target.value })} placeholder="e.g. Step Goal" /></div>
                            <div className="mb-3"><label>Unit</label>
                                <input value={newGoal.unit} onChange={e => setNewGoal({ ...newGoal, unit: e.target.value })} placeholder="e.g. steps/day" /></div>
                            <div className="mb-3"><label>Current Value</label>
                                <input type="number" value={newGoal.current} onChange={e => setNewGoal({ ...newGoal, current: e.target.value })} placeholder="0" /></div>
                            <div className="mb-3"><label>Target Value</label>
                                <input type="number" value={newGoal.target} onChange={e => setNewGoal({ ...newGoal, target: e.target.value })} placeholder="10000" /></div>
                            <div className="mb-3" style={{ gridColumn: '1/-1' }}><label>Target Date</label>
                                <input type="date" value={newGoal.due} onChange={e => setNewGoal({ ...newGoal, due: e.target.value })} /></div>
                        </div>
                        <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                            <button className="btn-primary" onClick={handleAddGoal}><Plus size={14} />Add Goal</button>
                            <button className="btn-ghost" onClick={() => setShowGoalModal(false)}>Cancel</button>
                        </div>
                    </motion.div>
                </div>
            )}
        </div>
    );
}
