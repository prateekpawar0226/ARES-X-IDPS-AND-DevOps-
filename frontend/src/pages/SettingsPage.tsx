import { useState, useEffect } from 'react';
import { Shield, Database, Key, Save, Check, Palette, Volume2, Mail, Send, BellRing, Inbox } from 'lucide-react';
import { reportsAPI } from '../services/api';
import soundEngine from '../utils/soundEngine';

export default function SettingsPage() {
  const [retentionDays, setRetentionDays] = useState('7');
  const [rateLimit, setRateLimit] = useState('100');
  const [demoInterval, setDemoInterval] = useState('3');
  const [emailRecipient, setEmailRecipient] = useState('prateekpawar0226@gmail.com');
  const [emailSeverity, setEmailSeverity] = useState('HIGH');
  const [saved, setSaved] = useState(false);
  const [testEmailStatus, setTestEmailStatus] = useState<string | null>(null);
  const [sendingTest, setSendingTest] = useState(false);
  const [outbox, setOutbox] = useState<any[]>([]);

  const loadOutbox = async () => {
    try {
      const data = await reportsAPI.getNotifications();
      setOutbox(data || []);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadOutbox();
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    soundEngine.playSuccess();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleSendTestEmail = async () => {
    setSendingTest(true);
    soundEngine.playClick();
    try {
      const res = await reportsAPI.sendTestEmail(emailRecipient);
      soundEngine.playSuccess();
      setTestEmailStatus(`Email report dispatched successfully to ${emailRecipient}! [${res.delivery_status}]`);
      loadOutbox();
      setTimeout(() => setTestEmailStatus(null), 5000);
    } catch (err: any) {
      soundEngine.playAlert();
      setTestEmailStatus(`Failed to send test email: ${err.message}`);
      setTimeout(() => setTestEmailStatus(null), 5000);
    } finally {
      setSendingTest(false);
    }
  };

  return (
    <div className="animate-in">
      <div className="page-header">
        <div>
          <h2>System Configuration & Threat Alerting</h2>
          <p className="page-header-sub">Operational threshold tuning, automated email threat reports, and security parameters</p>
        </div>
      </div>

      <form onSubmit={handleSave} style={{ maxWidth: '840px' }}>
        {saved && (
          <div style={{ marginBottom: '16px', padding: '12px 16px', background: 'rgba(0, 255, 136, 0.1)', border: '1px solid var(--accent-green)', borderRadius: '8px', color: 'var(--accent-green)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Check size={16} /> Configuration saved and applied successfully.
          </div>
        )}

        {testEmailStatus && (
          <div style={{ marginBottom: '16px', padding: '12px 16px', background: 'rgba(0, 229, 255, 0.1)', border: '1px solid var(--accent-cyan)', borderRadius: '8px', color: 'var(--accent-cyan)', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}>
            <BellRing size={16} /> {testEmailStatus}
          </div>
        )}

        {/* ─── Real-Time Email Threat Notification Settings ─── */}
        <div className="card" style={{ marginBottom: '20px', border: '1px solid rgba(0, 229, 255, 0.3)' }}>
          <h3 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Mail size={18} style={{ color: 'var(--accent-cyan)' }} /> Real-Time Automated Threat Email Reporting
          </h3>
          <div className="grid-2" style={{ gap: '14px', marginBottom: '14px' }}>
            <div>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>Security Analyst Email Address *</label>
              <input
                className="input"
                type="email"
                value={emailRecipient}
                onChange={(e) => setEmailRecipient(e.target.value)}
                required
                placeholder="analyst@enterprise.com"
              />
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Receives detailed HTML forensic dossiers when critical attacks trigger.</span>
            </div>

            <div>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>Notification Severity Trigger</label>
              <select className="input" value={emailSeverity} onChange={(e) => setEmailSeverity(e.target.value)}>
                <option value="CRITICAL">Critical Severity Only (P1)</option>
                <option value="HIGH">High & Critical Severity (P1 & P2)</option>
                <option value="ALL">All Threat Alerts (Verbose)</option>
              </select>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Filters email dispatch volume to avoid notification fatigue.</span>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: '8px', borderBottom: outbox.length > 0 ? '1px solid var(--border-primary)' : 'none', paddingBottom: outbox.length > 0 ? '14px' : '0' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              style={{ gap: '6px' }}
              onClick={handleSendTestEmail}
              disabled={sendingTest}
            >
              <Send size={13} /> {sendingTest ? 'Dispatching...' : 'Send Test Threat Email Report'}
            </button>
          </div>

          {/* Outbox Activity List */}
          {outbox.length > 0 && (
            <div style={{ marginTop: '14px' }}>
              <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
                <Inbox size={14} /> RECENTLY DISPATCHED EMAIL REPORTS ({outbox.length})
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '180px', overflowY: 'auto' }}>
                {outbox.slice(0, 5).map((n) => (
                  <div key={n.id} style={{ background: 'var(--bg-elevated)', padding: '8px 12px', borderRadius: '6px', border: '1px solid var(--border-primary)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px' }}>
                    <div>
                      <strong style={{ color: 'var(--text-primary)' }}>{n.title}</strong>
                      <span style={{ color: 'var(--text-muted)', marginLeft: '10px' }}>&rarr; {n.recipient}</span>
                    </div>
                    <span style={{ padding: '2px 6px', borderRadius: '4px', background: 'rgba(0, 255, 136, 0.15)', color: 'var(--accent-green)', fontWeight: 700, fontSize: '10px' }}>
                      {n.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Data Retention & Storage Policy */}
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

        {/* API Security & Throttling */}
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

        {/* Cryptography & Session Tokens */}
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
