import { createContext, useContext, useState, useEffect } from 'react';
import { setCurrentUser } from '../services/healthService';

const AuthContext = createContext(null);

const DEMO_USER = {
  id: 'user-001',
  email: 'alex@healthyhorizons.app',
  password: 'demo1234',
  name: 'Alex Johnson',
  role: 'user',
  avatar: 'AJ',
};

function makeMockJWT(user) {
  const payload = { sub: user.id, name: user.name, role: user.role, exp: Date.now() + 86400000 };
  return `mock.${btoa(JSON.stringify(payload))}.sig`;
}

function parseJWT(token) {
  try { return JSON.parse(atob(token.split('.')[1])); }
  catch { return null; }
}

function getInitials(name = '') {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore session on mount
  useEffect(() => {
    const stored = localStorage.getItem('hh_session');
    if (stored) {
      try {
        const session = JSON.parse(stored);
        const payload = parseJWT(session.token);
        if (payload && payload.exp > Date.now()) {
          setCurrentUser(session.user.id);   // ← scope service to this user
          setUser(session.user);
        } else {
          localStorage.removeItem('hh_session');
        }
      } catch {
        localStorage.removeItem('hh_session');
      }
    }
    setLoading(false);
  }, []);

  // ── Email / password ──────────────────────────────────────
  const login = async (email, password) => {
    await new Promise(r => setTimeout(r, 600));
    if (email === DEMO_USER.email && password === DEMO_USER.password) {
      const userData = {
        id: DEMO_USER.id, name: DEMO_USER.name,
        email: DEMO_USER.email, role: DEMO_USER.role,
        avatar: DEMO_USER.avatar, provider: 'email',
      };
      _persist(userData);
      return { success: true };
    }
    return { success: false, error: 'Invalid email or password' };
  };

  // ── Google OAuth ──────────────────────────────────────────
  const loginWithGoogle = (credentialResponse) => {
    try {
      const googlePayload = parseJWT(credentialResponse.credential);
      if (!googlePayload) throw new Error('Invalid token');
      const userData = {
        id: `google-${googlePayload.sub}`,
        name: googlePayload.name,
        email: googlePayload.email,
        role: 'user',
        avatar: getInitials(googlePayload.name),
        picture: googlePayload.picture,
        provider: 'google',
      };
      _persist(userData);
      return { success: true };
    } catch {
      return { success: false, error: 'Google sign-in failed. Please try again.' };
    }
  };

  // ── Shared persist helper ─────────────────────────────────
  function _persist(userData) {
    const token = makeMockJWT(userData);
    localStorage.setItem('hh_session', JSON.stringify({ user: userData, token }));
    setCurrentUser(userData.id);   // ← scope health data to this user
    setUser(userData);
  }

  const logout = () => {
    localStorage.removeItem('hh_session');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, loginWithGoogle, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
