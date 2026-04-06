import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { saveProfile, markProfileSetup, addGoal } from '../services/healthService';
import { Heart, User, ChevronRight } from 'lucide-react';

const STEPS = ['Basic Info', 'Body Metrics', 'Health Preferences', 'Fitness Goals'];

export default function Setup() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [step, setStep] = useState(0);
    const [form, setForm] = useState({
        name: user?.name || '',
        dob: '',
        gender: 'Prefer not to say',
        phone: '',
        emergencyContact: '',
        height: '',
        weight: '',
        bloodType: 'O+',
        dietPref: 'Balanced',
        fitnessLevel: 'Beginner',
        dailySteps: 10000,
        dailyCalorieIntake: 2000,
        dailyCaloriesBurnt: 500,
        waterIntake: 2.5,
    });

    const set = (field, value) => setForm(f => ({ ...f, [field]: value }));

    const handleFinish = () => {
        saveProfile({
            ...form,
            height: Number(form.height),
            weight: Number(form.weight),
        });
        
        addGoal({ name: 'Daily Steps', current: 0, target: Number(form.dailySteps), unit: 'steps', type: 'daily' });
        addGoal({ name: 'Calorie Intake', current: 0, target: Number(form.dailyCalorieIntake), unit: 'kcal', type: 'daily' });
        addGoal({ name: 'Calories Burnt', current: 0, target: Number(form.dailyCaloriesBurnt), unit: 'kcal', type: 'daily' });
        addGoal({ name: 'Water Intake', current: 0, target: Number(form.waterIntake), unit: 'L', type: 'daily' });

        markProfileSetup();
        navigate('/dashboard', { replace: true });
    };

    const canNext = () => {
        if (step === 0) return form.name.trim() && form.dob;
        if (step === 1) return form.height && form.weight;
        if (step === 3) return form.dailySteps && form.dailyCalorieIntake && form.dailyCaloriesBurnt && form.waterIntake;
        return true;
    };

    return (
        <div style={{
            minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: `radial-gradient(ellipse at 30% 20%, rgba(56,189,248,.08) 0%, transparent 55%),
                   radial-gradient(ellipse at 70% 80%, rgba(129,140,248,.08) 0%, transparent 55%),
                   var(--bg-primary)`,
            padding: 20,
        }}>
            <motion.div
                style={{ width: '100%', maxWidth: 520 }}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: .45 }}
            >
                {/* Header */}
                <div style={{ textAlign: 'center', marginBottom: 32 }}>
                    <div style={{ width: 52, height: 52, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' }}>
                        <img src="/logo.png" alt="Healthy Horizon Logo" style={{ width: 52, height: 52, objectFit: 'contain', borderRadius: 16 }} />
                    </div>
                    <h1 style={{ fontFamily: 'Outfit,sans-serif', fontWeight: 800, fontSize: '1.8rem' }}>
                        Welcome to <span className="gradient-text">Healthy Horizon</span>
                    </h1>
                    <p style={{ color: 'var(--text-secondary)', marginTop: 8, fontSize: '.9rem' }}>
                        Let's set up your profile — takes about 60 seconds
                    </p>
                </div>

                {/* Step indicator */}
                <div style={{ display: 'flex', gap: 8, marginBottom: 28, justifyContent: 'center' }}>
                    {STEPS.map((s, i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <div style={{
                                width: 28, height: 28, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontWeight: 700, fontSize: '.78rem',
                                background: i <= step ? 'linear-gradient(135deg,var(--cyan),var(--teal))' : 'rgba(255,255,255,.06)',
                                color: i <= step ? '#021020' : 'var(--text-muted)',
                                border: i <= step ? 'none' : '1px solid var(--border)',
                                transition: 'all .25s',
                            }}>{i + 1}</div>
                            <span style={{ fontSize: '.78rem', color: i === step ? 'var(--cyan)' : 'var(--text-muted)', fontWeight: i === step ? 600 : 400 }}>{s}</span>
                            {i < STEPS.length - 1 && <div style={{ width: 24, height: 1, background: 'var(--border)' }} />}
                        </div>
                    ))}
                </div>

                {/* Card */}
                <div className="glass-card p-6">
                    {/* Step 0 — Basic Info */}
                    {step === 0 && (
                        <motion.div key="step0" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                            <p style={{ fontFamily: 'Outfit,sans-serif', fontWeight: 700, fontSize: '1.1rem', marginBottom: 20 }}>👤 Basic Information</p>
                            <div className="mb-4">
                                <label>Full Name *</label>
                                <input value={form.name} onChange={e => set('name', e.target.value)} placeholder="Your full name" />
                            </div>
                            <div className="mb-4">
                                <label>Date of Birth *</label>
                                <input type="date" value={form.dob} onChange={e => set('dob', e.target.value)} />
                            </div>
                            <div className="mb-4">
                                <label>Gender</label>
                                <select value={form.gender} onChange={e => set('gender', e.target.value)}>
                                    {['Male', 'Female', 'Non-binary', 'Prefer not to say'].map(o => <option key={o}>{o}</option>)}
                                </select>
                            </div>
                            <div className="mb-4">
                                <label>Phone Number</label>
                                <input value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="+1 555-0000" />
                            </div>
                            <div>
                                <label>Emergency Contact</label>
                                <input value={form.emergencyContact} onChange={e => set('emergencyContact', e.target.value)} placeholder="Name of emergency contact" />
                            </div>
                        </motion.div>
                    )}

                    {/* Step 1 — Body Metrics */}
                    {step === 1 && (
                        <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                            <p style={{ fontFamily: 'Outfit,sans-serif', fontWeight: 700, fontSize: '1.1rem', marginBottom: 20 }}>⚖️ Body Metrics</p>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                                <div className="mb-4">
                                    <label>Height (cm) *</label>
                                    <input type="number" value={form.height} onChange={e => set('height', e.target.value)} placeholder="175" min="100" max="250" />
                                </div>
                                <div className="mb-4">
                                    <label>Weight (kg) *</label>
                                    <input type="number" value={form.weight} onChange={e => set('weight', e.target.value)} placeholder="70" min="20" max="300" />
                                </div>
                            </div>
                            <div className="mb-4">
                                <label>Blood Type</label>
                                <select value={form.bloodType} onChange={e => set('bloodType', e.target.value)}>
                                    {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-', 'Unknown'].map(o => <option key={o}>{o}</option>)}
                                </select>
                            </div>
                            {/* BMI preview */}
                            {form.height && form.weight && (() => {
                                const bmi = (form.weight / ((form.height / 100) ** 2)).toFixed(1);
                                const cat = bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal' : bmi < 30 ? 'Overweight' : 'Obese';
                                const col = bmi < 18.5 ? 'var(--sky)' : bmi < 25 ? 'var(--emerald)' : bmi < 30 ? 'var(--amber)' : 'var(--rose)';
                                return (
                                    <div style={{ background: `${col}10`, border: `1px solid ${col}30`, borderRadius: 8, padding: '10px 14px', marginTop: 4 }}>
                                        <p style={{ fontSize: '.82rem', color: col, fontWeight: 600 }}>BMI: {bmi} — {cat}</p>
                                        <p className="text-xs" style={{ color: 'var(--text-muted)', marginTop: 2 }}>Calculated from your height and weight</p>
                                    </div>
                                );
                            })()}
                        </motion.div>
                    )}

                    {/* Step 2 — Health Preferences */}
                    {step === 2 && (
                        <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                            <p style={{ fontFamily: 'Outfit,sans-serif', fontWeight: 700, fontSize: '1.1rem', marginBottom: 20 }}>🥗 Health Preferences</p>
                            <div className="mb-4">
                                <label>Dietary Preference</label>
                                <select value={form.dietPref} onChange={e => set('dietPref', e.target.value)}>
                                    {['Balanced', 'Vegetarian', 'Vegan', 'Keto', 'Paleo', 'Mediterranean'].map(o => <option key={o}>{o}</option>)}
                                </select>
                            </div>
                            <div className="mb-6">
                                <label>Current Fitness Level</label>
                                <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                                    {['Beginner', 'Intermediate', 'Advanced'].map(lvl => (
                                        <button key={lvl} type="button"
                                            onClick={() => set('fitnessLevel', lvl)}
                                            style={{
                                                flex: 1, padding: '10px', borderRadius: 8, cursor: 'pointer', fontWeight: 600, fontSize: '.85rem',
                                                background: form.fitnessLevel === lvl ? 'linear-gradient(135deg,var(--cyan),var(--teal))' : 'rgba(255,255,255,.04)',
                                                color: form.fitnessLevel === lvl ? '#021020' : 'var(--text-secondary)',
                                                border: form.fitnessLevel === lvl ? 'none' : '1px solid var(--border)',
                                                transition: 'all .2s',
                                            }}>
                                            {lvl}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {/* Step 3 — Fitness Goals */}
                    {step === 3 && (
                        <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                            <p style={{ fontFamily: 'Outfit,sans-serif', fontWeight: 700, fontSize: '1.1rem', marginBottom: 20 }}>🎯 Fitness Goals</p>
                            
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                                <div className="mb-4">
                                    <label>Daily Steps Target</label>
                                    <input type="number" value={form.dailySteps} onChange={e => set('dailySteps', e.target.value)} placeholder="10000" />
                                </div>
                                <div className="mb-4">
                                    <label>Water Intake (L)</label>
                                    <input type="number" step="0.1" value={form.waterIntake} onChange={e => set('waterIntake', e.target.value)} placeholder="2.5" />
                                </div>
                            </div>
                            
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                                <div className="mb-4">
                                    <label>Daily Calorie Intake (kcal)</label>
                                    <input type="number" value={form.dailyCalorieIntake} onChange={e => set('dailyCalorieIntake', e.target.value)} placeholder="2000" />
                                </div>
                                <div className="mb-4">
                                    <label>Calories Burnt (kcal)</label>
                                    <input type="number" value={form.dailyCaloriesBurnt} onChange={e => set('dailyCaloriesBurnt', e.target.value)} placeholder="500" />
                                </div>
                            </div>

                            {/* Summary */}
                            <div style={{ background: 'rgba(56,189,248,.05)', border: '1px solid rgba(56,189,248,.15)', borderRadius: 8, padding: '14px 16px', marginTop: 8 }}>
                                <p style={{ fontWeight: 600, fontSize: '.875rem', marginBottom: 8, color: 'var(--cyan)' }}>Profile Summary</p>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                                    {[
                                        ['Name', form.name],
                                        ['DOB', form.dob],
                                        ['Height / Weight', `${form.height} cm / ${form.weight} kg`],
                                        ['Diet', form.dietPref],
                                        ['Fitness Level', form.fitnessLevel],
                                    ].map(([k, v]) => (
                                        <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.82rem' }}>
                                            <span style={{ color: 'var(--text-muted)' }}>{k}</span>
                                            <span style={{ fontWeight: 500 }}>{v}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {/* Navigation */}
                    <div style={{ display: 'flex', gap: 10, marginTop: 24, justifyContent: 'flex-end' }}>
                        {step > 0 && (
                            <button className="btn-ghost" onClick={() => setStep(s => s - 1)}>← Back</button>
                        )}
                        {step < STEPS.length - 1 ? (
                            <button className="btn-primary" onClick={() => setStep(s => s + 1)} disabled={!canNext()}>
                                Continue <ChevronRight size={15} />
                            </button>
                        ) : (
                            <button className="btn-primary" onClick={handleFinish} style={{ padding: '10px 28px' }}>
                                🚀 Go to Dashboard
                            </button>
                        )}
                    </div>
                </div>

                <p className="text-xs" style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: 16 }}>
                    🔒 Your data is stored privately and securely — only you can see it
                </p>
            </motion.div>
        </div>
    );
}
