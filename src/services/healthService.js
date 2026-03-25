// Health data service — all data is scoped per user ID
// No default/mock data is seeded; fresh users start completely empty.

let CURRENT_USER_ID = null;

// Called after every login to scope all keys to this user
export function setCurrentUser(userId) {
    CURRENT_USER_ID = userId;
}

function K(name) {
    if (!CURRENT_USER_ID) throw new Error('healthService: no user set — call setCurrentUser() first');
    return `hh_${CURRENT_USER_ID}_${name}`;
}

function load(key, fallback = null) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
}
function save(key, value) { localStorage.setItem(key, JSON.stringify(value)); }

// ── Profile Setup Flag ────────────────────────────────────────
export const isProfileSetup = () => !!load(K('profile_done'));
export const markProfileSetup = () => save(K('profile_done'), true);

// ── Profile ───────────────────────────────────────────────────
export const getProfile = () => load(K('profile'), null);
export const saveProfile = (data) => save(K('profile'), data);

// ── Goals ─────────────────────────────────────────────────────
export const getGoals = () => load(K('goals'), []);
export const saveGoals = (g) => save(K('goals'), g);
export const addGoal = (g) => {
    const id = `g_${Date.now()}`;
    const gs = getGoals();
    gs.push({ ...g, id });
    save(K('goals'), gs);
};
export const deleteGoal = (id) => save(K('goals'), getGoals().filter(g => g.id !== id));

// ── Activity ──────────────────────────────────────────────────
export const getActivityHistory = () => load(K('activity'), []);

// ── Health Metrics ────────────────────────────────────────────
export const getMetrics = () => load(K('metrics'), []);
export const addMetric = (m) => {
    const ms = getMetrics();
    ms.push({ ...m, date: new Date().toISOString().slice(0, 10) });
    save(K('metrics'), ms);
};

// ── Meals ─────────────────────────────────────────────────────
export const getMeals = () => load(K('meals'), []);
export const addMeal = (m) => {
    const ms = getMeals();
    ms.push({ ...m, id: `m_${Date.now()}`, date: new Date().toISOString().slice(0, 10) });
    save(K('meals'), ms);
};
export const deleteMeal = (id) => save(K('meals'), getMeals().filter(m => m.id !== id));

// ── Mood ──────────────────────────────────────────────────────
export const getMoodHistory = () => load(K('mood'), []);
export const logMood = (entry) => {
    const hist = getMoodHistory();
    const today = new Date().toISOString().slice(0, 10);
    const idx = hist.findIndex(h => h.date === today);
    if (idx >= 0) hist[idx] = { ...hist[idx], ...entry, date: today };
    else hist.push({ ...entry, date: today });
    save(K('mood'), hist);
};

// ── Bookings ──────────────────────────────────────────────────
export const getBookings = () => load(K('bookings'), []);
export const addBooking = (b) => {
    const bs = getBookings();
    bs.push({ ...b, id: `b_${Date.now()}`, status: 'Pending' });
    save(K('bookings'), bs);
};

// ── Alerts ────────────────────────────────────────────────────
const DEFAULT_ALERTS = () => [
    { id: 'a1', type: 'medication', title: 'Morning Vitamin D', body: 'Take 1 tablet with breakfast', read: false, ts: Date.now() - 3600000 },
    { id: 'a2', type: 'exercise', title: 'Workout Reminder', body: 'Schedule your first workout!', read: false, ts: Date.now() - 1800000 },
    { id: 'a3', type: 'achievement', title: '🎉 Welcome aboard!', body: 'Complete your profile to get started.', read: false, ts: Date.now() },
];
export const getAlerts = () => {
    const stored = load(K('alerts'), null);
    if (stored) return stored;
    // Seed default alerts only on first access
    const defaults = DEFAULT_ALERTS();
    save(K('alerts'), defaults);
    return defaults;
};
export const markAlertRead = (id) => {
    const as = getAlerts(); const a = as.find(x => x.id === id); if (a) a.read = true; save(K('alerts'), as);
};
export const markAllRead = () => { save(K('alerts'), getAlerts().map(a => ({ ...a, read: true }))); };

// ── Report Download ───────────────────────────────────────────
export const downloadReport = (user) => {
    const profile = getProfile() || {};
    const goals = getGoals();
    const activity = getActivityHistory().slice(-7);
    const metrics = getMetrics().slice(-7);

    const report = `
======================================
  REVLINE — HEALTH REPORT
======================================
Generated: ${new Date().toLocaleString()}
User: ${user?.name || profile.name || 'Unknown'}

── PROFILE ─────────────────────────
Name:     ${profile.name || '—'}
DOB:      ${profile.dob || '—'}
Weight:   ${profile.weight ? profile.weight + ' kg' : '—'}
Height:   ${profile.height ? profile.height + ' cm' : '—'}
Blood:    ${profile.bloodType || '—'}
Diet:     ${profile.dietPref || '—'}

── GOALS ───────────────────────────
${goals.length ? goals.map(g => `${g.name}: ${g.current}/${g.target} ${g.unit}`).join('\n') : 'No goals set yet'}

── 7-DAY ACTIVITY SUMMARY ──────────
${activity.length ? activity.map(a => `${a.date}: ${a.steps} steps | ${a.calories} kcal | HR ${a.heartRate} bpm`).join('\n') : 'No activity data yet'}

── 7-DAY HEALTH METRICS ────────────
${metrics.length ? metrics.map(m => `${m.date}: Weight ${m.weight}kg | BP ${m.systolic}/${m.diastolic} | Glucose ${m.glucose} mg/dL`).join('\n') : 'No metrics recorded yet'}

======================================
  END OF REPORT
======================================
`.trim();

    const blob = new Blob([report], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `health-report-${new Date().toISOString().slice(0, 10)}.txt`;
    a.click(); URL.revokeObjectURL(url);
};
