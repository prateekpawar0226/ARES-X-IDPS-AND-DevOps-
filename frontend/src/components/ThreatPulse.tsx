import React, { useState, useEffect } from 'react';
import { ShieldAlert, ShieldCheck } from 'lucide-react';
import { healthAPI } from '../services/api';

export const ThreatPulse: React.FC = () => {
  const [threatLevel, setThreatLevel] = useState<'NOMINAL' | 'ELEVATED' | 'CRITICAL'>('NOMINAL');
  const [pulseCount, setPulseCount] = useState(0);

  useEffect(() => {
    const checkStatus = async () => {
      try {
        const health = await healthAPI.getHealth();
        if (health.cpu_percent > 85 || health.memory_percent > 92) {
          setThreatLevel('ELEVATED');
        } else {
          setThreatLevel('NOMINAL');
        }
      } catch {
        setThreatLevel('NOMINAL');
      }
      setPulseCount((prev) => prev + 1);
    };

    checkStatus();
    const interval = setInterval(checkStatus, 15000);
    return () => clearInterval(interval);
  }, []);

  const colorMap = {
    NOMINAL: 'var(--accent-green)',
    ELEVATED: 'var(--severity-medium)',
    CRITICAL: 'var(--severity-critical)',
  };

  const bgMap = {
    NOMINAL: 'rgba(0, 255, 136, 0.12)',
    ELEVATED: 'rgba(255, 196, 0, 0.12)',
    CRITICAL: 'rgba(255, 23, 68, 0.12)',
  };

  return (
    <div
      className="threat-pulse-badge"
      title={`Live Threat Status: ${threatLevel} (Telemetry sync #${pulseCount})`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        padding: '4px 12px',
        borderRadius: '20px',
        background: bgMap[threatLevel],
        border: `1px solid ${colorMap[threatLevel]}44`,
        backdropFilter: 'blur(8px)',
        position: 'relative',
        cursor: 'default',
        transition: 'all 0.3s ease',
      }}
    >
      <span
        style={{
          position: 'relative',
          display: 'flex',
          height: '8px',
          width: '8px',
        }}
      >
        <span
          style={{
            position: 'absolute',
            display: 'inline-flex',
            height: '100%',
            width: '100%',
            borderRadius: '50%',
            background: colorMap[threatLevel],
            opacity: 0.75,
            animation: 'ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite',
          }}
        />
        <span
          style={{
            position: 'relative',
            display: 'inline-flex',
            borderRadius: '50%',
            height: '8px',
            width: '8px',
            background: colorMap[threatLevel],
          }}
        />
      </span>

      {threatLevel === 'NOMINAL' ? (
        <ShieldCheck size={14} style={{ color: colorMap[threatLevel] }} />
      ) : (
        <ShieldAlert size={14} style={{ color: colorMap[threatLevel] }} />
      )}

      <span
        style={{
          fontSize: '11px',
          fontWeight: 700,
          fontFamily: 'var(--font-mono)',
          color: colorMap[threatLevel],
          letterSpacing: '0.8px',
        }}
      >
        DEFCON: {threatLevel}
      </span>
    </div>
  );
};

export default ThreatPulse;
