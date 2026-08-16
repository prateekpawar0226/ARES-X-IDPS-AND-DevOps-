import React, { useEffect, useRef, useState } from 'react';
import { Globe, ShieldCheck } from 'lucide-react';

interface Arc {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  progress: number;
  speed: number;
  color: string;
}

export const AttackGlobe: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [activeAttacks, setActiveAttacks] = useState<number>(14);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    const width = (canvas.width = 440);
    const height = (canvas.height = 280);
    const centerX = width / 2;
    const centerY = height / 2 + 10;
    const radius = 95;

    let rotationAngle = 0;

    // Simulated attack origins on the sphere
    const origins = [
      { lat: 0.6, lon: 1.2, name: 'AP-EAST-1', color: '#ff1744' },
      { lat: -0.4, lon: 2.5, name: 'EU-WEST-2', color: '#ff6d00' },
      { lat: 0.2, lon: -1.8, name: 'US-EAST', color: '#ff1744' },
      { lat: -0.7, lon: -0.9, name: 'SA-BRAZIL', color: '#ffc400' },
      { lat: 0.8, lon: 3.1, name: 'RU-NORTH', color: '#ff1744' },
    ];

    // Enterprise HQ target on the globe
    const target = { lat: 0.35, lon: -1.3 };

    const arcs: Arc[] = [];

    const spawnArc = () => {
      const origin = origins[Math.floor(Math.random() * origins.length)];
      arcs.push({
        startX: 0,
        startY: 0,
        endX: 0,
        endY: 0,
        progress: 0,
        speed: 0.015 + Math.random() * 0.02,
        color: origin.color,
      });
      if (arcs.length > 8) arcs.shift();
    };

    const spawnInterval = setInterval(spawnArc, 1400);

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      rotationAngle += 0.006;

      // Draw Globe Base Atmosphere Glow
      const glow = ctx.createRadialGradient(centerX, centerY, radius * 0.3, centerX, centerY, radius * 1.2);
      glow.addColorStop(0, 'rgba(0, 240, 255, 0.08)');
      glow.addColorStop(0.8, 'rgba(0, 240, 255, 0.02)');
      glow.addColorStop(1, 'transparent');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      // Draw Globe Outer Ring
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Draw Latitude Rings
      for (let lat = -60; lat <= 60; lat += 30) {
        const rLat = (lat * Math.PI) / 180;
        const y = centerY - Math.sin(rLat) * radius;
        const radX = Math.cos(rLat) * radius;

        ctx.beginPath();
        ctx.ellipse(centerX, y, radX, radX * 0.28, 0, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.12)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Draw Longitude Rings with 3D Rotation
      for (let i = 0; i < 6; i++) {
        const angle = rotationAngle + (i * Math.PI) / 3;
        const radX = Math.abs(Math.sin(angle)) * radius;

        ctx.beginPath();
        ctx.ellipse(centerX, centerY, radX, radius, 0, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.14)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Project target coordinates (Protected SOC HQ)
      const targetScreenX = centerX + Math.sin(target.lon + rotationAngle) * Math.cos(target.lat) * radius;
      const targetScreenY = centerY - Math.sin(target.lat) * radius;

      // Draw HQ Protected Node
      ctx.beginPath();
      ctx.arc(targetScreenX, targetScreenY, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#00ff88';
      ctx.shadowColor = '#00ff88';
      ctx.shadowBlur = 10;
      ctx.fill();
      ctx.shadowBlur = 0;

      // Draw Origins and Laser Attack Trajectories
      origins.forEach((origin) => {
        const ox = centerX + Math.sin(origin.lon + rotationAngle) * Math.cos(origin.lat) * radius;
        const oy = centerY - Math.sin(origin.lat) * radius;

        // Is node on the visible hemisphere?
        const isVisible = Math.cos(origin.lon + rotationAngle) > -0.2;
        if (!isVisible) return;

        // Draw Adversary Node
        ctx.beginPath();
        ctx.arc(ox, oy, 3.5, 0, Math.PI * 2);
        ctx.fillStyle = origin.color;
        ctx.shadowColor = origin.color;
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      // Render Trajectory Arcs
      for (let i = arcs.length - 1; i >= 0; i--) {
        const arc = arcs[i];
        arc.progress += arc.speed;

        if (arc.progress >= 1) {
          arcs.splice(i, 1);
          continue;
        }

        // Draw curved bezier arc between sample origin and target
        const origX = centerX - radius * 0.7;
        const origY = centerY + (i % 2 === 0 ? -30 : 40);

        const currentX = origX + (targetScreenX - origX) * arc.progress;
        const currentY = origY + (targetScreenY - origY) * arc.progress - Math.sin(arc.progress * Math.PI) * 40;

        ctx.beginPath();
        ctx.arc(currentX, currentY, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = arc.color;
        ctx.shadowColor = arc.color;
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.shadowBlur = 0;

        // Trail line
        ctx.beginPath();
        ctx.moveTo(origX, origY);
        ctx.quadraticCurveTo(
          (origX + targetScreenX) / 2,
          (origY + targetScreenY) / 2 - 50,
          currentX,
          currentY
        );
        ctx.strokeStyle = arc.color + '44';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }

      animId = requestAnimationFrame(render);
    };

    render();

    const attackInterval = setInterval(() => {
      setActiveAttacks(12 + Math.floor(Math.random() * 8));
    }, 3500);

    return () => {
      cancelAnimationFrame(animId);
      clearInterval(spawnInterval);
      clearInterval(attackInterval);
    };
  }, []);

  return (
    <div
      className="attack-globe-widget card"
      style={{
        padding: '18px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Globe size={16} style={{ color: 'var(--accent-cyan)' }} />
          <h3 style={{ fontSize: '13px', fontWeight: 700, letterSpacing: '0.4px' }}>Global Threat Trajectories</h3>
        </div>
        <span
          style={{
            fontSize: '11px',
            fontFamily: 'var(--font-mono)',
            color: 'var(--severity-critical)',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            background: 'var(--severity-critical-bg)',
            padding: '2px 8px',
            borderRadius: '6px',
            border: '1px solid rgba(255, 23, 68, 0.3)',
          }}
        >
          <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--severity-critical)', animation: 'ping 1.2s infinite' }} />
          {activeAttacks} ATTACK ARCS
        </span>
      </div>

      <canvas ref={canvasRef} style={{ width: '100%', maxWidth: '440px', height: 'auto', display: 'block' }} />

      <div
        style={{
          width: '100%',
          display: 'flex',
          justifyContent: 'space-around',
          marginTop: '10px',
          paddingTop: '10px',
          borderTop: '1px solid var(--border-primary)',
          fontSize: '11px',
          color: 'var(--text-muted)',
          fontFamily: 'var(--font-mono)',
        }}
      >
        <span style={{ color: '#00ff88', display: 'flex', alignItems: 'center', gap: '4px' }}>
          <ShieldCheck size={12} /> SHIELD: ACTIVE
        </span>
        <span>GATEWAY: 192.168.1.1</span>
        <span style={{ color: 'var(--role-accent)' }}>ROTATION: 3D SYNC</span>
      </div>
    </div>
  );
};

export default AttackGlobe;
