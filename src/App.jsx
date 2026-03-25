import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './components/Layout/DashboardLayout';
import Login from './pages/Login';
import Setup from './pages/Setup';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import Activity from './pages/Activity';
import Nutrition from './pages/Nutrition';
import MentalHealth from './pages/MentalHealth';
import Alerts from './pages/Alerts';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          {/* Protected — all dashboard routes require auth + completed profile */}
          <Route element={<ProtectedRoute />}>
            {/* First-time setup (no sidebar/topbar) */}
            <Route path="/setup" element={<Setup />} />

            {/* Main dashboard with layout */}
            <Route element={<DashboardLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/dashboard/profile" element={<Profile />} />
              <Route path="/dashboard/activity" element={<Activity />} />
              <Route path="/dashboard/nutrition" element={<Nutrition />} />
              <Route path="/dashboard/mental" element={<MentalHealth />} />
              <Route path="/dashboard/alerts" element={<Alerts />} />
            </Route>
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
