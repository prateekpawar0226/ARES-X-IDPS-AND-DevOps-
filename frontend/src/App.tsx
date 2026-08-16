/** ARES-X IDPS — App Component with Dynamic Role Themes, 3D Canvas, & High-Tech HUD Layout */
import { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate, useLocation, Link } from 'react-router-dom';
import {
  LayoutDashboard, Shield, AlertTriangle, FileWarning, Activity,
  Target, FlaskConical, BookOpen, Cpu, ScrollText,
  Settings, LogOut, Zap, Search
} from 'lucide-react';
import type { User } from './types';

import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import AlertsPage from './pages/AlertsPage';
import IncidentsPage from './pages/IncidentsPage';
import EventsPage from './pages/EventsPage';
import MitrePage from './pages/MitrePage';
import PcapPage from './pages/PcapPage';
import RulesPage from './pages/RulesPage';
import HealthPage from './pages/HealthPage';
import AuditPage from './pages/AuditPage';
import SettingsPage from './pages/SettingsPage';

// High-Tech Isolated Components
import ParticleBackground from './components/ParticleBackground';
import CommandPalette from './components/CommandPalette';
import NotificationToast from './components/NotificationToast';
import ThreatPulse from './components/ThreatPulse';
import SessionTimer from './components/SessionTimer';
import ActivityStream from './components/ActivityStream';
import SoundToggle from './components/SoundToggle';
import ThemeCustomizer from './components/ThemeCustomizer';
import SystemHUDBar from './components/SystemHUDBar';
import useScrollAnimation from './hooks/useScrollAnimation';
import useWebSocketStream from './hooks/useWebSocketStream';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();

  // Initialize IntersectionObserver 3D scroll animations
  useScrollAnimation();

  // Initialize live WebSocket stream listeners
  useWebSocketStream();

  useEffect(() => {
    const stored = localStorage.getItem('ares_user');
    const token = localStorage.getItem('ares_token');
    if (stored && token) {
      try {
        setUser(JSON.parse(stored));
      } catch {
        localStorage.removeItem('ares_user');
        localStorage.removeItem('ares_token');
      }
    }
    setLoading(false);
  }, []);

  const handleLogin = (userData: User, token: string, refreshToken: string) => {
    localStorage.setItem('ares_token', token);
    localStorage.setItem('ares_refresh_token', refreshToken);
    localStorage.setItem('ares_user', JSON.stringify(userData));
    setUser(userData);
    navigate('/');
  };

  const handleLogout = () => {
    localStorage.removeItem('ares_token');
    localStorage.removeItem('ares_refresh_token');
    localStorage.removeItem('ares_user');
    setUser(null);
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="loading-center" style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
        <div className="loading-spinner" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="theme-ADMIN">
        <ParticleBackground role="ADMIN" />
        <Routes>
          <Route path="/login" element={<LoginPage onLogin={handleLogin} />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </div>
    );
  }

  return (
    <div className={`app-layout theme-${user.role}`}>
      {/* 3D Animated Interactive Particle Constellation */}
      <ParticleBackground role={user.role} />

      {/* Global Quick Actions Palette (Ctrl+K) */}
      <CommandPalette />

      {/* Real-time Threat & System Notification Toasts */}
      <NotificationToast />

      {/* Sidebar Navigation */}
      <Sidebar user={user} onLogout={handleLogout} currentPath={location.pathname} />

      {/* Main Content Area */}
      <div className="app-main">
        <Header user={user} />
        <div className="app-content">
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/alerts" element={<AlertsPage />} />
            <Route path="/incidents" element={<IncidentsPage />} />
            <Route path="/events" element={<EventsPage />} />
            <Route path="/mitre" element={<MitrePage />} />
            <Route path="/pcap" element={<PcapPage />} />
            <Route path="/rules" element={<RulesPage />} />
            <Route path="/health" element={<HealthPage />} />
            <Route path="/audit" element={<AuditPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>

          {/* Real-time System Telemetry HUD Status Footer */}
          <SystemHUDBar />
        </div>
      </div>
    </div>
  );
}

// ─── Sidebar Component ───
interface SidebarProps {
  user: User;
  onLogout: () => void;
  currentPath: string;
}

function Sidebar({ user, onLogout, currentPath }: SidebarProps) {
  const navItems = [
    {
      label: 'MONITORING',
      items: [
        { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
        { path: '/alerts', icon: AlertTriangle, label: 'Alerts', badge: true },
        { path: '/incidents', icon: FileWarning, label: 'Incidents' },
        { path: '/events', icon: Activity, label: 'Events' },
      ],
    },
    {
      label: 'ANALYSIS',
      items: [
        { path: '/mitre', icon: Target, label: 'MITRE ATT&CK' },
        { path: '/pcap', icon: FlaskConical, label: 'Datasets & PCAP' },
        { path: '/rules', icon: BookOpen, label: 'Detection Rules' },
      ],
    },
    {
      label: 'SYSTEM',
      items: [
        { path: '/health', icon: Cpu, label: 'System Health' },
        { path: '/audit', icon: ScrollText, label: 'Audit Log' },
        { path: '/settings', icon: Settings, label: 'Settings' },
      ],
    },
  ];

  return (
    <aside className="app-sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">
          <Shield size={20} />
        </div>
        <div className="sidebar-logo-text">
          <h1>ARES-X</h1>
          <span>IDPS Platform</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((section) => (
          <div key={section.label}>
            <div className="sidebar-section-label">{section.label}</div>
            {section.items.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`sidebar-link ${currentPath === item.path ? 'active' : ''}`}
              >
                <item.icon size={18} />
                <span>{item.label}</span>
              </Link>
            ))}
          </div>
        ))}
      </nav>

      {/* User Profile Footer */}
      <div style={{ padding: '16px', borderTop: '1px solid var(--border-primary)', background: 'rgba(10, 15, 29, 0.4)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
          <div
            style={{
              width: '34px',
              height: '34px',
              borderRadius: '10px',
              background: 'var(--role-gradient)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '14px',
              fontWeight: 800,
              color: 'var(--bg-primary)',
              boxShadow: '0 0 12px var(--role-accent-glow)',
            }}
          >
            {user.username[0].toUpperCase()}
          </div>
          <div>
            <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>{user.username}</div>
            <div
              style={{
                fontSize: '10px',
                fontWeight: 700,
                color: 'var(--role-accent)',
                textTransform: 'uppercase',
                letterSpacing: '1px',
              }}
            >
              ROLE: {user.role}
            </div>
          </div>
        </div>
        <button onClick={onLogout} className="btn btn-secondary btn-sm" style={{ width: '100%' }}>
          <LogOut size={14} /> Disconnect Session
        </button>
      </div>
    </aside>
  );
}

// ─── Header Component ───
interface HeaderProps {
  user: User;
}

function Header({ user: _user }: HeaderProps) {
  return (
    <header className="app-header">
      {/* Left section: Status & Activity Ticker */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Zap size={16} style={{ color: 'var(--accent-green)' }} />
          <span style={{ fontSize: '12px', color: 'var(--accent-green)', fontWeight: 700, letterSpacing: '0.5px' }}>
            OPERATIONAL
          </span>
        </div>

        {/* Live Network Activity Ticker */}
        <ActivityStream />
      </div>

      {/* Right section: Quick actions, Live Threat Defcon, Token Timer, & Clock */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
        {/* Quick Command Launcher button */}
        <button
          onClick={() => {
            window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }));
          }}
          className="btn btn-secondary btn-sm"
          style={{ padding: '4px 10px', fontSize: '11px', display: 'flex', gap: '6px' }}
          title="Open Command Palette (Ctrl+K)"
        >
          <Search size={12} />
          <span>Quick Actions</span>
          <kbd style={{ background: 'var(--bg-card)', padding: '1px 5px', borderRadius: '4px', fontSize: '10px' }}>Ctrl+K</kbd>
        </button>

        {/* Live Threat DEFCON Badge */}
        <ThreatPulse />

        {/* Tactical Audio Sound Toggle */}
        <SoundToggle />

        {/* HUD FX & Pure Black Theme Customizer */}
        <ThemeCustomizer />

        {/* JWT Session Countdown */}
        <SessionTimer />

        {/* Clock */}
        <span
          style={{
            fontSize: '12px',
            color: 'var(--text-muted)',
            fontFamily: 'var(--font-mono)',
            padding: '4px 8px',
            borderRadius: '6px',
            background: 'var(--bg-elevated)',
            border: '1px solid var(--border-primary)',
          }}
        >
          {new Date().toLocaleTimeString()}
        </span>
      </div>
    </header>
  );
}

export default App;
