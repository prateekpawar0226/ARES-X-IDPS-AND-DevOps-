import React, { useState } from 'react';
import { ShieldCheck, Lock, FileText, CheckCircle2, Play } from 'lucide-react';
import soundEngine from '../utils/soundEngine';

interface PlaybookStep {
  id: number;
  title: string;
  desc: string;
  icon: React.ComponentType<{ size?: number; style?: React.CSSProperties }>;
  completed: boolean;
}

export const PlaybookRunner: React.FC = () => {
  const [steps, setSteps] = useState<PlaybookStep[]>([
    {
      id: 1,
      title: 'Host Quarantine & Perimeter Isolation',
      desc: 'Inject firewall drops (iptables/nftables) on border gateway for adversary IP.',
      icon: Lock,
      completed: false,
    },
    {
      id: 2,
      title: 'Session Revocation & Credential Lock',
      desc: 'Invalidate active JWT bearer tokens and force password reset for affected accounts.',
      icon: Lock,
      completed: false,
    },
    {
      id: 3,
      title: 'Forensic PCAP & Memory Hash Capture',
      desc: 'Calculate SHA-256 digest of captured telemetry frames and seal chain-of-custody evidence.',
      icon: FileText,
      completed: false,
    },
    {
      id: 4,
      title: 'Post-Incident Mitigation & Report Archive',
      desc: 'Generate executive summary, notify incident commander, and transition incident to RESOLVED.',
      icon: ShieldCheck,
      completed: false,
    },
  ]);

  const handleToggleStep = (id: number) => {
    soundEngine.playClick();
    setSteps((prev) =>
      prev.map((s) => {
        if (s.id === id) {
          const next = !s.completed;
          if (next) soundEngine.playSuccess();
          return { ...s, completed: next };
        }
        return s;
      })
    );
  };

  const completedCount = steps.filter((s) => s.completed).length;
  const progressPercent = (completedCount / steps.length) * 100;

  return (
    <div className="card" style={{ padding: '22px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <div>
          <h3 style={{ fontSize: '14px', fontWeight: 700 }}>SOC Automated Containment Playbook</h3>
          <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
            Execute deterministic incident response runbooks to neutralize active intrusions
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '12px', fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--role-accent)' }}>
            {completedCount} / {steps.length} STAGES SEALED
          </span>
        </div>
      </div>

      {/* Progress Bar */}
      <div
        style={{
          width: '100%',
          height: '6px',
          background: 'var(--bg-elevated)',
          borderRadius: '3px',
          overflow: 'hidden',
          marginBottom: '20px',
        }}
      >
        <div
          style={{
            width: `${progressPercent}%`,
            height: '100%',
            background: progressPercent === 100 ? 'var(--accent-green)' : 'var(--role-gradient)',
            boxShadow: '0 0 10px var(--role-accent-glow)',
            transition: 'width 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        />
      </div>

      {/* Step List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {steps.map((step) => {
          const Icon = step.icon;
          return (
            <div
              key={step.id}
              onClick={() => handleToggleStep(step.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '14px 18px',
                borderRadius: '10px',
                background: step.completed ? 'rgba(0, 255, 136, 0.08)' : 'var(--bg-elevated)',
                border: `1px solid ${step.completed ? 'rgba(0, 255, 136, 0.3)' : 'var(--border-primary)'}`,
                cursor: 'pointer',
                transition: 'all var(--transition-fast)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '8px',
                    background: step.completed ? 'rgba(0, 255, 136, 0.2)' : 'var(--bg-card)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: step.completed ? 'var(--accent-green)' : 'var(--text-secondary)',
                  }}
                >
                  <Icon size={16} />
                </div>
                <div>
                  <div
                    style={{
                      fontSize: '13px',
                      fontWeight: 700,
                      color: step.completed ? 'var(--accent-green)' : 'var(--text-primary)',
                      textDecoration: step.completed ? 'line-through' : 'none',
                    }}
                  >
                    Phase {step.id}: {step.title}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{step.desc}</div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {step.completed ? (
                  <CheckCircle2 size={18} style={{ color: 'var(--accent-green)' }} />
                ) : (
                  <button className="btn btn-secondary btn-sm" style={{ padding: '4px 10px', fontSize: '11px' }}>
                    <Play size={10} /> Execute
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default PlaybookRunner;
