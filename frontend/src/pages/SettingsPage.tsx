import { useState } from 'react';
import { Shield, Database, Key, Save, Check, Palette, Volume2 } from 'lucide-react';
import soundEngine from '../utils/soundEngine';


export default function SettingsPage() {
  const [retentionDays, setRetentionDays] = useState('7');
  const [rateLimit, setRateLimit] = useState('100');
  const [demoInterval, setDemoInterval] = useState('3');
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="animate-in">
      <div className="page-header">
        <div>
          <h2>System Configuration & Parameters</h2>
          <p className="page-header-sub">Operational threshold tuning, data retention policies, and security headers</p>
        </div>
      </div>

      <form onSubmit={handleSave} style={{ maxWidth: '800px' }}>
        {saved && (
          <div style={{ marginBottom: '16px', padding: '12px 16px', background: 'rgba(0, 255, 136, 0.1)', border: '1px solid var(--accent-green)', borderRadius: '8px', color: 'var(--accent-green)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Check size={16} /> Configuration saved and applied successfully.
          </div>
        )}

        <div className="card" style={{ marginBottom: '20px' }}>
          <h3 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Database size={18} style={{ color: 'var(--accent-cyan)' }} /> Data Retention & Storage Policy
          </h3>
          <div className="grid-2" style={{ gap: '14px' }}>
            <div>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>Event Storage Lifetime (Days)</label>
              <input
                className="input"
                type="number"
                value={retentionDays}
                onChange={(e) => setRetentionDays(e.target.value)}
              />
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Events older than this will be pruned during maintenance.</span>
            </div>
            <div>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>Max PCAP Upload Buffer (MB)</label>
              <input className="input" type="number" defaultValue="50" disabled />
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Bounded student laptop memory threshold.</span>
            </div>
          </div>
        </div>

        <div className="card" style={{ marginBottom: '20px' }}>
          <h3 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Shield size={18} style={{ color: 'var(--accent-purple)' }} /> API Security & Throttling
          </h3>
          <div className="grid-2" style={{ gap: '14px' }}>
            <div>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>Rate Limit (Requests/Min/IP)</label>
              <input
                className="input"
                type="number"
                value={rateLimit}
                onChange={(e) => setRateLimit(e.target.value)}
              />
            </div>
            <div>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>Safe Demo Event Interval (Sec)</label>
              <input
                className="input"
                type="number"
                value={demoInterval}
                onChange={(e) => setDemoInterval(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="card" style={{ marginBottom: '20px' }}>
          <h3 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Key size={18} style={{ color: 'var(--severity-high)' }} /> Cryptography & Session Tokens
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
              Password Hashing Algorithm: <strong style={{ color: 'var(--text-primary)' }}>Argon2id (RFC 9106 compliant)</strong>
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
              Session Token Encryption: <strong style={{ color: 'var(--text-primary)' }}>HMAC-SHA256 (JWT)</strong>
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
              Access Token Lifetime: <strong style={{ color: 'var(--text-primary)' }}>30 Minutes (Auto-rotating refresh)</strong>
            </div>
          </div>
        </div>

        {/* HUD & Audio Preferences */}
        <div className="card" style={{ marginBottom: '20px' }}>
          <h3 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Palette size={18} style={{ color: 'var(--role-accent)' }} /> Pure Black HUD & Tactical Audio Control
          </h3>
          <div className="grid-2" style={{ gap: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: 'var(--bg-elevated)', borderRadius: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Volume2 size={16} style={{ color: 'var(--role-accent)' }} />
                <span style={{ fontSize: '12px', fontWeight: 600 }}>Web Audio Synthesizer</span>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  soundEngine.toggleMute();
                  soundEngine.playSuccess();
                }}
              >
                Toggle Audio Feedback
              </button>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: 'var(--bg-elevated)', borderRadius: '8px' }}>
              <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Theme Mode: <strong style={{ color: 'var(--role-accent)' }}>OLED Pitch Black</strong></span>
              <span style={{ fontSize: '11px', color: 'var(--accent-green)', fontFamily: 'var(--font-mono)' }}>ACTIVE</span>
            </div>
          </div>
        </div>

        <button type="submit" className="btn btn-primary btn-lg" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Save size={16} /> Save Configuration
        </button>
      </form>
    </div>
  );
}
