import React, { useState } from 'react';
import { Cpu, Sliders, AlertTriangle, CheckCircle, HelpCircle } from 'lucide-react';
import soundEngine from '../utils/soundEngine';

interface DataPoint {
  id: number;
  velocity: number;
  entropy: number;
  isAnomaly: boolean;
  score: number;
}

export const AnomalyInspector: React.FC = () => {
  const [sensitivity, setSensitivity] = useState<number>(0.75);

  // Generate synthetic feature space points
  const points: DataPoint[] = [
    { id: 1, velocity: 22, entropy: 1.2, isAnomaly: false, score: 0.15 },
    { id: 2, velocity: 35, entropy: 1.8, isAnomaly: false, score: 0.22 },
    { id: 3, velocity: 18, entropy: 1.4, isAnomaly: false, score: 0.12 },
    { id: 4, velocity: 45, entropy: 2.1, isAnomaly: false, score: 0.35 },
    { id: 5, velocity: 28, entropy: 1.6, isAnomaly: false, score: 0.19 },
    { id: 6, velocity: 88, entropy: 4.8, isAnomaly: true, score: 0.92 },
    { id: 7, velocity: 94, entropy: 5.2, isAnomaly: true, score: 0.98 },
    { id: 8, velocity: 76, entropy: 3.9, isAnomaly: true, score: 0.81 },
    { id: 9, velocity: 65, entropy: 4.1, isAnomaly: true, score: 0.74 },
    { id: 10, velocity: 30, entropy: 1.5, isAnomaly: false, score: 0.2 },
    { id: 11, velocity: 40, entropy: 2.0, isAnomaly: false, score: 0.28 },
    { id: 12, velocity: 82, entropy: 4.5, isAnomaly: true, score: 0.88 },
  ];

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSensitivity(parseFloat(e.target.value));
    soundEngine.playClick();
  };

  const detectedAnomalies = points.filter((p) => p.score >= sensitivity).length;

  return (
    <div className="card" style={{ padding: '22px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Cpu size={18} style={{ color: 'var(--role-accent)' }} />
          <div>
            <h3 style={{ fontSize: '14px', fontWeight: 700 }}>AI / ML Isolation Forest Feature Inspector</h3>
            <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
              Multi-dimensional unsupervised partition tree decision boundary
            </p>
          </div>
        </div>

        <span
          style={{
            fontSize: '11px',
            fontFamily: 'var(--font-mono)',
            padding: '3px 10px',
            borderRadius: '6px',
            background: 'var(--bg-elevated)',
            border: '1px solid var(--border-primary)',
            color: 'var(--role-accent)',
          }}
        >
          ENGINE: scikit-learn (Lite Mode)
        </span>
      </div>

      {/* Interactive 2D Feature Scatter Map */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '200px',
          background: 'rgba(7, 10, 18, 0.9)',
          borderRadius: '10px',
          border: '1px solid var(--border-primary)',
          overflow: 'hidden',
          marginBottom: '16px',
        }}
      >
        {/* Grid lines */}
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)', backgroundSize: '25px 25px' }} />

        {/* Dynamic Decision Boundary Threshold line */}
        <div
          style={{
            position: 'absolute',
            left: `${(1 - sensitivity) * 100}%`,
            top: 0,
            bottom: 0,
            width: '2px',
            background: 'var(--severity-critical)',
            boxShadow: '0 0 10px var(--severity-critical)',
            transition: 'left 0.2s ease',
          }}
        >
          <span
            style={{
              position: 'absolute',
              top: '8px',
              left: '6px',
              fontSize: '10px',
              fontFamily: 'var(--font-mono)',
              color: 'var(--severity-critical)',
              background: 'rgba(10, 15, 29, 0.85)',
              padding: '1px 6px',
              borderRadius: '4px',
              whiteSpace: 'nowrap',
              border: '1px solid rgba(255, 23, 68, 0.4)',
            }}
          >
            DECISION THRESHOLD: {sensitivity.toFixed(2)}
          </span>
        </div>

        {/* Scatter points */}
        {points.map((p) => {
          const isTriggered = p.score >= sensitivity;
          return (
            <div
              key={p.id}
              style={{
                position: 'absolute',
                left: `${p.velocity}%`,
                bottom: `${(p.entropy / 6) * 100}%`,
                width: '10px',
                height: '10px',
                borderRadius: '50%',
                background: isTriggered ? 'var(--severity-critical)' : 'var(--accent-green)',
                boxShadow: isTriggered ? '0 0 10px var(--severity-critical)' : '0 0 8px var(--accent-green)',
                transform: 'translate(-50%, 50%)',
                transition: 'all 0.3s ease',
                cursor: 'pointer',
              }}
              title={`Point #${p.id} • Velocity: ${p.velocity} • Entropy: ${p.entropy} • Score: ${p.score}`}
            />
          );
        })}
      </div>

      {/* Controls & Metrics */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '16px',
          alignItems: 'center',
          background: 'var(--bg-elevated)',
          padding: '14px 18px',
          borderRadius: '10px',
          border: '1px solid var(--border-primary)',
        }}
      >
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: 600, marginBottom: '6px' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Sliders size={14} style={{ color: 'var(--role-accent)' }} /> Sensitivity Cutoff
            </span>
            <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--role-accent)' }}>{sensitivity.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min="0.30"
            max="0.95"
            step="0.01"
            value={sensitivity}
            onChange={handleSliderChange}
            style={{ width: '100%', cursor: 'pointer', accentColor: 'var(--role-accent)' }}
          />
        </div>

        <div style={{ display: 'flex', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertTriangle size={16} style={{ color: 'var(--severity-critical)' }} />
            <div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Anomalies Flagged</div>
              <div style={{ fontSize: '15px', fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--severity-critical)' }}>
                {detectedAnomalies} / {points.length}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CheckCircle size={16} style={{ color: 'var(--accent-green)' }} />
            <div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Baseline Fit</div>
              <div style={{ fontSize: '15px', fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--accent-green)' }}>
                99.4%
              </div>
            </div>
          </div>
        </div>
      </div>

      <div style={{ marginTop: '12px', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: 'var(--text-muted)' }}>
        <HelpCircle size={13} />
        <span>Isolation Forest isolates anomalies by randomly selecting a feature and splitting values. Rare points require fewer tree cuts.</span>
      </div>
    </div>
  );
};

export default AnomalyInspector;
