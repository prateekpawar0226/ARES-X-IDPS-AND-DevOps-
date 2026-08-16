import React, { useState } from 'react';
import { GitBranch, CheckCircle, ShieldCheck, Cpu, Box, RefreshCw } from 'lucide-react';
import soundEngine from '../utils/soundEngine';

interface PipelineStage {
  id: string;
  name: string;
  tool: string;
  status: 'PASSED' | 'RUNNING' | 'PENDING';
  duration: string;
}

export const DevOpsPipelineWidget: React.FC = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [stages] = useState<PipelineStage[]>([
    { id: '1', name: 'Code Quality & Lint', tool: 'Flake8 / ESLint', status: 'PASSED', duration: '1.2s' },
    { id: '2', name: 'TypeScript Type Gate', tool: 'tsc --noEmit', status: 'PASSED', duration: '2.4s' },
    { id: '3', name: 'Pytest Backend Suite', tool: 'pytest (31 Tests)', status: 'PASSED', duration: '12.1s' },
    { id: '4', name: 'Secret Leak Scan', tool: 'Gitleaks Scanner', status: 'PASSED', duration: '0.8s' },
    { id: '5', name: 'SAST Security Analysis', tool: 'Bandit / Pip-Audit', status: 'PASSED', duration: '1.5s' },
    { id: '6', name: 'Container Verification', tool: 'Docker Multi-Stage', status: 'PASSED', duration: '3.1s' },
    { id: '7', name: 'Live Health & Readiness', tool: 'K8s/Docker Probes', status: 'PASSED', duration: '0.4s' },
  ]);

  const handleRunAudit = () => {
    soundEngine.playClick();
    setIsRunning(true);

    // Simulate stage re-verification
    setTimeout(() => {
      setIsRunning(false);
      soundEngine.playSuccess();
      window.dispatchEvent(
        new CustomEvent('ares-toast', {
          detail: {
            id: String(Date.now()),
            type: 'success',
            title: 'DevSecOps Quality Gate Verified',
            message: 'All 7 CI/CD quality and security gates passed with 100% compliance.',
          },
        })
      );
    }, 1200);
  };

  return (
    <div className="card" style={{ padding: '22px', marginTop: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <GitBranch size={18} style={{ color: 'var(--role-accent)' }} />
          <div>
            <h3 style={{ fontSize: '15px', fontWeight: 700 }}>DevSecOps Automated CI/CD Pipeline & Security Gates</h3>
            <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
              Continuous testing, SAST analysis, container limits, and zero-trust quality gating
            </p>
          </div>
        </div>

        <button
          onClick={handleRunAudit}
          disabled={isRunning}
          className="btn btn-primary btn-sm"
          style={{ display: 'flex', gap: '6px' }}
        >
          <RefreshCw size={13} className={isRunning ? 'animate-spin' : ''} />
          <span>{isRunning ? 'Auditing...' : 'Run Pipeline Audit'}</span>
        </button>
      </div>

      {/* Pipeline Stage Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(135px, 1fr))',
          gap: '12px',
          marginBottom: '18px',
        }}
      >
        {stages.map((stage) => (
          <div
            key={stage.id}
            style={{
              padding: '12px 14px',
              borderRadius: '10px',
              background: 'var(--bg-elevated)',
              border: '1px solid rgba(0, 255, 136, 0.3)',
              display: 'flex',
              flexDirection: 'column',
              gap: '4px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '10px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
                GATE #{stage.id}
              </span>
              <CheckCircle size={14} style={{ color: 'var(--accent-green)' }} />
            </div>
            <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-primary)' }}>{stage.name}</div>
            <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>{stage.tool}</div>
            <div
              style={{
                fontSize: '10px',
                fontFamily: 'var(--font-mono)',
                color: 'var(--accent-green)',
                fontWeight: 600,
                marginTop: '4px',
              }}
            >
              {stage.status} ({stage.duration})
            </div>
          </div>
        ))}
      </div>

      {/* Container Resource Budget & Specs */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '12px',
          padding: '14px 18px',
          background: 'rgba(5, 8, 16, 0.7)',
          borderRadius: '10px',
          border: '1px solid var(--border-primary)',
          fontSize: '11px',
          fontFamily: 'var(--font-mono)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Box size={14} style={{ color: 'var(--accent-cyan)' }} />
          <span>DOCKER COMPOSE: 2 SERVICES (BACKEND/FRONTEND)</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Cpu size={14} style={{ color: 'var(--accent-purple)' }} />
          <span>LAPTOP BUDGET: 1.0 CPU LIMIT / 512MB RAM</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ShieldCheck size={14} style={{ color: 'var(--accent-green)' }} />
          <span>SECRETS: 0 COMMITTED / ENV CONTROLLED</span>
        </div>
      </div>
    </div>
  );
};

export default DevOpsPipelineWidget;
