import React, { useState } from 'react';
import { Play, Check, ShieldAlert, Sparkles } from 'lucide-react';
import soundEngine from '../utils/soundEngine';

export const RuleSandbox: React.FC = () => {
  const [pattern, setPattern] = useState<string>('(?i)(union\\s+select|select\\s+.*\\s+from)');
  const [testPayload, setTestPayload] = useState<string>("GET /api/users?id=1' UNION SELECT username, password FROM users--");
  const [matchResult, setMatchResult] = useState<{ matched: boolean; matchStr?: string } | null>(null);

  const handleRunTest = () => {
    soundEngine.playClick();
    try {
      const regex = new RegExp(pattern, 'i');
      const match = testPayload.match(regex);
      if (match) {
        setMatchResult({ matched: true, matchStr: match[0] });
        soundEngine.playAlert();
      } else {
        setMatchResult({ matched: false });
        soundEngine.playSuccess();
      }
    } catch {
      setMatchResult({ matched: false, matchStr: 'Invalid Regular Expression Syntax' });
    }
  };

  return (
    <div className="card" style={{ padding: '22px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Sparkles size={18} style={{ color: 'var(--role-accent)' }} />
          <div>
            <h3 style={{ fontSize: '14px', fontWeight: 700 }}>Interactive Rule Simulation & Sandbox</h3>
            <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
              Validate regex heuristics and signature rules before live SOC deployment
            </p>
          </div>
        </div>

        <button onClick={handleRunTest} className="btn btn-primary btn-sm">
          <Play size={13} /> Execute Sandbox Test
        </button>
      </div>

      <div className="grid-2" style={{ gap: '16px', marginBottom: '16px' }}>
        <div>
          <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
            DETECTION REGEX PATTERN
          </label>
          <input
            type="text"
            className="input"
            value={pattern}
            onChange={(e) => setPattern(e.target.value)}
            style={{ fontFamily: 'var(--font-mono)', fontSize: '12px' }}
          />
        </div>

        <div>
          <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
            SIMULATED PAYLOAD / PACKET STREAM
          </label>
          <input
            type="text"
            className="input"
            value={testPayload}
            onChange={(e) => setTestPayload(e.target.value)}
            style={{ fontFamily: 'var(--font-mono)', fontSize: '12px' }}
          />
        </div>
      </div>

      {/* Result feedback */}
      {matchResult && (
        <div
          style={{
            padding: '12px 16px',
            borderRadius: '10px',
            background: matchResult.matched ? 'var(--severity-critical-bg)' : 'rgba(0, 255, 136, 0.12)',
            border: `1px solid ${matchResult.matched ? 'rgba(255, 23, 68, 0.4)' : 'rgba(0, 255, 136, 0.4)'}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            animation: 'slide-in 0.2s ease-out',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {matchResult.matched ? (
              <ShieldAlert size={18} style={{ color: 'var(--severity-critical)' }} />
            ) : (
              <Check size={18} style={{ color: 'var(--accent-green)' }} />
            )}
            <div>
              <div
                style={{
                  fontSize: '13px',
                  fontWeight: 700,
                  color: matchResult.matched ? 'var(--severity-critical)' : 'var(--accent-green)',
                }}
              >
                {matchResult.matched ? 'MATCH TRIGGERED (ALERT WOULD FIRE)' : 'PAYLOAD PASSED (NO DETECTION)'}
              </div>
              {matchResult.matchStr && (
                <div style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--text-primary)', marginTop: '2px' }}>
                  Matched Token: <span style={{ background: 'rgba(255,23,68,0.3)', padding: '1px 5px', borderRadius: '4px' }}>{matchResult.matchStr}</span>
                </div>
              )}
            </div>
          </div>

          <span
            style={{
              fontSize: '12px',
              fontFamily: 'var(--font-mono)',
              fontWeight: 700,
              color: matchResult.matched ? 'var(--severity-critical)' : 'var(--accent-green)',
            }}
          >
            CONFIDENCE: {matchResult.matched ? '96%' : '0%'}
          </span>
        </div>
      )}
    </div>
  );
};

export default RuleSandbox;
