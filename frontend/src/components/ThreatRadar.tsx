import React, { useEffect, useState } from 'react';
import { dashboardAPI } from '../services/api';

export const ThreatRadar: React.FC = () => {
  const [threatCount, setThreatCount] = useState(4);

  useEffect(() => {
    const fetchThreats = async () => {
      try {
        const threats = await dashboardAPI.getTopThreats();
        if (Array.isArray(threats)) {
          setThreatCount(Math.min(threats.length, 6));
        }
      } catch {
        // Fallback
      }
    };
    fetchThreats();
  }, []);

  return (
    <div
      className="threat-radar-container"
      style={{
        position: 'relative',
        width: '100%',
        maxWidth: '240px',
        aspectRatio: '1 / 1',
        margin: '0 auto',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(0, 240, 255, 0.05) 0%, rgba(10, 14, 23, 0.95) 75%)',
        border: '1px solid rgba(0, 240, 255, 0.3)',
        boxShadow: 'inset 0 0 20px rgba(0, 240, 255, 0.1), 0 0 25px rgba(0, 240, 255, 0.1)',
        overflow: 'hidden',
      }}
    >
      {/* Concentric rings */}
      <div style={{ position: 'absolute', inset: '20%', border: '1px dashed rgba(0, 240, 255, 0.25)', borderRadius: '50%' }} />
      <div style={{ position: 'absolute', inset: '45%', border: '1px solid rgba(0, 240, 255, 0.2)', borderRadius: '50%' }} />
      <div style={{ position: 'absolute', inset: '70%', border: '1px dotted rgba(0, 240, 255, 0.15)', borderRadius: '50%' }} />

      {/* Axis crosshairs */}
      <div style={{ position: 'absolute', top: '50%', left: 0, right: 0, height: '1px', background: 'rgba(0, 240, 255, 0.2)' }} />
      <div style={{ position: 'absolute', left: '50%', top: 0, bottom: 0, width: '1px', background: 'rgba(0, 240, 255, 0.2)' }} />

      {/* Rotating radar sweep */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: 'conic-gradient(from 0deg, rgba(0, 240, 255, 0.4) 0deg, transparent 60deg, transparent 360deg)',
          borderRadius: '50%',
          animation: 'spin 4s linear infinite',
        }}
      />

      {/* Threat blips */}
      {Array.from({ length: threatCount }).map((_, i) => {
        const angles = [45, 120, 210, 305, 160, 270];
        const radii = [30, 40, 25, 35, 20, 42];
        const angle = (angles[i] * Math.PI) / 180;
        const radius = radii[i];
        const x = 50 + radius * Math.cos(angle);
        const y = 50 + radius * Math.sin(angle);

        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              top: `${y}%`,
              left: `${x}%`,
              width: '6px',
              height: '6px',
              borderRadius: '50%',
              background: i === 0 ? 'var(--severity-critical)' : 'var(--severity-high)',
              boxShadow: `0 0 8px ${i === 0 ? 'var(--severity-critical)' : 'var(--severity-high)'}`,
              transform: 'translate(-50%, -50%)',
              animation: 'pulse-glow 1.8s ease-in-out infinite',
              animationDelay: `${i * 0.3}s`,
            }}
          />
        );
      })}

      <div
        style={{
          position: 'absolute',
          bottom: '8px',
          left: 0,
          right: 0,
          textAlign: 'center',
          fontSize: '9px',
          fontFamily: 'var(--font-mono)',
          color: 'var(--accent-cyan)',
          letterSpacing: '1px',
          textShadow: '0 0 4px rgba(0,240,255,0.6)',
        }}
      >
        ACTIVE RADAR SWEEP
      </div>
    </div>
  );
};

export default ThreatRadar;
