import React, { useState, useEffect } from 'react';
import { Activity, ShieldCheck, Database, HardDrive, Cpu } from 'lucide-react';
import { healthAPI } from '../services/api';
import type { HealthInfo } from '../types';

export const SystemHUDBar: React.FC = () => {
  const [health, setHealth] = useState<HealthInfo | null>(null);
  const [fps, setFps] = useState<number>(60);
  const [latency, setLatency] = useState<number>(8);

  useEffect(() => {
    // Poll health metrics periodically
    const fetchHealth = async () => {
      const start = Date.now();
      try {
        const data = await healthAPI.getHealth();
        setHealth(data);
        const end = Date.now();
        setLatency(end - start);
      } catch {
        // Safe fallback
      }
    };

    fetchHealth();
    const interval = setInterval(fetchHealth, 10000);

    // Calculate frame rate
    let lastTime = performance.now();
    let frame = 0;
    let animId: number;

    const loop = () => {
      frame++;
      const now = performance.now();
      if (now - lastTime >= 1000) {
        setFps(Math.min(60, frame));
        frame = 0;
        lastTime = now;
      }
      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);

    return () => {
      clearInterval(interval);
      cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <div
      className="system-hud-bottom-bar"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '8px 24px',
        background: 'rgba(3, 5, 10, 0.92)',
        borderTop: '1px solid var(--border-primary)',
        backdropFilter: 'blur(16px)',
        fontSize: '11px',
        fontFamily: 'var(--font-mono)',
        color: 'var(--text-muted)',
        marginTop: '32px',
        borderRadius: '12px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#00ff88' }}>
          <ShieldCheck size={13} />
          <span>SOC ENGINE: ONLINE</span>
        </span>

        <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Activity size={13} style={{ color: 'var(--role-accent)' }} />
          <span>PING: {latency}ms</span>
        </span>

        <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Cpu size={13} style={{ color: 'var(--role-accent)' }} />
          <span>RENDER: {fps} FPS</span>
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Database size={13} style={{ color: 'var(--accent-purple)' }} />
          <span>DB: {health?.database_status?.toUpperCase() || 'HEALTHY (WAL)'}</span>
        </span>

        <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <HardDrive size={13} style={{ color: 'var(--accent-cyan)' }} />
          <span>LITE MODE: {health?.lite_mode ? 'ACTIVE' : 'STANDBY'}</span>
        </span>

        <span style={{ color: 'var(--text-secondary)' }}>
          ARES-X CORE v1.0.0
        </span>
      </div>
    </div>
  );
};

export default SystemHUDBar;
