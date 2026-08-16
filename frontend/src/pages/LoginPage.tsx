/** ARES-X IDPS — Next-Gen High-Tech Cyber SOC Login Terminal */
import { useState } from 'react';
import { Shield, Eye, EyeOff, Lock, User as UserIcon, ShieldAlert, KeyRound, Sparkles, UserCheck } from 'lucide-react';
import { authAPI } from '../services/api';
import type { User } from '../types';
import soundEngine from '../utils/soundEngine';

interface LoginPageProps {
  onLogin: (user: User, token: string, refreshToken: string) => void;
}

interface QuickProfile {
  id: string;
  role: 'ADMIN' | 'ANALYST' | 'VIEWER';
  title: string;
  username: string;
  pass: string;
  color: string;
  tag: string;
}

export default function LoginPage({ onLogin }: LoginPageProps) {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('AresX@2024!Secure');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeProfile, setActiveProfile] = useState<string>('admin-1');

  const quickProfiles: QuickProfile[] = [
    {
      id: 'admin-1',
      role: 'ADMIN',
      title: 'Admin (Root SOC)',
      username: 'admin',
      pass: 'AresX@2024!Secure',
      color: '#00f0ff',
      tag: 'FULL PRIVILEGE',
    },
    {
      id: 'analyst-1',
      role: 'ANALYST',
      title: 'Analyst Alpha',
      username: 'analyst',
      pass: 'Analyst@2024!',
      color: '#c084fc',
      tag: 'THREAT HUNTER',
    },
    {
      id: 'analyst-2',
      role: 'ANALYST',
      title: 'Analyst Bravo',
      username: 'analyst',
      pass: 'Analyst@2024!',
      color: '#a855f7',
      tag: 'INCIDENT LEAD',
    },
    {
      id: 'viewer-1',
      role: 'VIEWER',
      title: 'Viewer (Oversight)',
      username: 'viewer',
      pass: 'Viewer@2024!',
      color: '#34d399',
      tag: 'READ ONLY',
    },
    {
      id: 'viewer-2',
      role: 'VIEWER',
      title: 'Viewer (Auditor)',
      username: 'viewer',
      pass: 'Viewer@2024!',
      color: '#10b981',
      tag: 'COMPLIANCE',
    },
  ];

  const handleSelectProfile = (p: QuickProfile) => {
    soundEngine.playClick();
    setActiveProfile(p.id);
    setUsername(p.username);
    setPassword(p.pass);
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    soundEngine.playClick();
    setError('');
    setLoading(true);

    try {
      const result = await authAPI.login(username, password);
      soundEngine.playSuccess();
      onLogin(result.user, result.access_token, result.refresh_token);
    } catch (err: any) {
      soundEngine.playAlert();
      setError(err.response?.data?.detail || 'Authentication rejected. Verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card animate-in" style={{ width: '480px', padding: '36px' }}>
        {/* Holographic Logo Header */}
        <div className="login-logo" style={{ marginBottom: '24px' }}>
          <div
            className="logo-icon"
            style={{
              width: '64px',
              height: '64px',
              margin: '0 auto 12px',
              background: 'linear-gradient(135deg, #00f0ff 0%, #3b82f6 100%)',
              boxShadow: '0 0 30px rgba(0, 240, 255, 0.4)',
              borderRadius: '16px',
            }}
          >
            <Shield size={32} style={{ color: '#020307' }} />
          </div>
          <h1 style={{ fontSize: '28px', fontWeight: 900, letterSpacing: '2px' }}>ARES-X</h1>
          <p style={{ fontSize: '10px', letterSpacing: '3px', color: 'var(--text-muted)' }}>
            AUTONOMOUS INTRUSION DEFENSE & SOC PLATFORM
          </p>
        </div>

        {/* Quick Role & Isolated Profile Switcher */}
        <div style={{ marginBottom: '20px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '8px',
            }}
          >
            <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '5px' }}>
              <UserCheck size={13} style={{ color: 'var(--role-accent)' }} /> ISOLATED OPERATOR PROFILES
            </span>
            <span style={{ fontSize: '10px', color: 'var(--accent-green)', fontFamily: 'var(--font-mono)' }}>
              1-CLICK LOGIN
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px' }}>
            {quickProfiles.slice(0, 3).map((p) => {
              const isSelected = activeProfile === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleSelectProfile(p)}
                  style={{
                    padding: '7px 8px',
                    borderRadius: '8px',
                    background: isSelected ? 'rgba(255,255,255,0.08)' : 'var(--bg-elevated)',
                    border: `1px solid ${isSelected ? p.color : 'var(--border-primary)'}`,
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '2px',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <span style={{ fontSize: '11px', fontWeight: 700, color: isSelected ? p.color : 'var(--text-primary)' }}>
                    {p.title}
                  </span>
                  <span style={{ fontSize: '9px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                    {p.tag}
                  </span>
                </button>
              );
            })}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '6px', marginTop: '6px' }}>
            {quickProfiles.slice(3).map((p) => {
              const isSelected = activeProfile === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleSelectProfile(p)}
                  style={{
                    padding: '7px 8px',
                    borderRadius: '8px',
                    background: isSelected ? 'rgba(255,255,255,0.08)' : 'var(--bg-elevated)',
                    border: `1px solid ${isSelected ? p.color : 'var(--border-primary)'}`,
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '2px',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <span style={{ fontSize: '11px', fontWeight: 700, color: isSelected ? p.color : 'var(--text-primary)' }}>
                    {p.title}
                  </span>
                  <span style={{ fontSize: '9px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                    {p.tag}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {error && (
          <div
            className="login-error"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '16px',
              animation: 'slide-in 0.2s ease-out',
            }}
          >
            <ShieldAlert size={16} />
            <span>{error}</span>
          </div>
        )}

        {/* Credentials Form */}
        <form className="login-form" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="username">Operator Identification (Username)</label>
            <div style={{ position: 'relative' }}>
              <UserIcon
                size={16}
                style={{
                  position: 'absolute',
                  left: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                }}
              />
              <input
                id="username"
                type="text"
                className="input"
                style={{ paddingLeft: '38px' }}
                placeholder="Enter operator username"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  setActiveProfile('');
                }}
                required
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="password">Security Passkey</label>
            <div style={{ position: 'relative' }}>
              <Lock
                size={16}
                style={{
                  position: 'absolute',
                  left: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                }}
              />
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                className="input"
                style={{ paddingLeft: '38px', paddingRight: '38px', fontFamily: 'var(--font-mono)' }}
                placeholder="Enter password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setActiveProfile('');
                }}
                required
              />
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setShowPassword(!showPassword);
                }}
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--text-muted)',
                  padding: 0,
                }}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-lg"
            style={{ width: '100%', justifyContent: 'center', marginTop: '10px' }}
            disabled={loading}
          >
            {loading ? (
              <div className="loading-spinner" style={{ width: '22px', height: '22px', margin: 0, borderWidth: '2px' }} />
            ) : (
              <>
                <KeyRound size={16} />
                <span>Establish Encrypted Session</span>
              </>
            )}
          </button>
        </form>

        {/* Security Compliance Footer */}
        <div
          style={{
            marginTop: '22px',
            paddingTop: '16px',
            borderTop: '1px solid var(--border-primary)',
            textAlign: 'center',
            fontSize: '11px',
            color: 'var(--text-muted)',
            display: 'flex',
            flexDirection: 'column',
            gap: '4px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', color: 'var(--accent-green)' }}>
            <Sparkles size={12} />
            <span>Argon2id + HMAC-SHA256 Multi-Tenant Isolation</span>
          </div>
          <span>ARES-X IDPS & DevSecOps Platform v1.0.0</span>
        </div>
      </div>
    </div>
  );
}
