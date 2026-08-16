import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

export const SessionTimer: React.FC = () => {
  const [timeLeft, setTimeLeft] = useState<string>('--:--');
  const [isWarning, setIsWarning] = useState<boolean>(false);

  useEffect(() => {
    const updateCountdown = () => {
      const token = localStorage.getItem('ares_token');
      if (!token) {
        setTimeLeft('--:--');
        return;
      }

      try {
        const payloadBase64 = token.split('.')[1];
        if (!payloadBase64) return;
        const payloadJson = JSON.parse(atob(payloadBase64));
        const expSeconds = payloadJson.exp;

        if (!expSeconds) return;

        const nowSeconds = Math.floor(Date.now() / 1000);
        const remaining = expSeconds - nowSeconds;

        if (remaining <= 0) {
          setTimeLeft('EXPIRED');
          setIsWarning(true);
        } else {
          const minutes = Math.floor(remaining / 60);
          const seconds = remaining % 60;
          setTimeLeft(`${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
          setIsWarning(remaining < 300); // under 5 minutes
        }
      } catch {
        setTimeLeft('--:--');
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      className="session-timer-badge"
      title="Active Session Token Lifetime"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        padding: '4px 10px',
        borderRadius: '8px',
        background: isWarning ? 'rgba(255, 23, 68, 0.15)' : 'var(--bg-elevated)',
        border: `1px solid ${isWarning ? 'var(--severity-critical)' : 'var(--border-primary)'}`,
        fontSize: '11px',
        fontFamily: 'var(--font-mono)',
        color: isWarning ? 'var(--severity-critical)' : 'var(--text-secondary)',
        transition: 'all var(--transition-fast)',
      }}
    >
      <Clock size={12} style={{ color: isWarning ? 'var(--severity-critical)' : 'var(--accent-cyan)' }} />
      <span>SES: {timeLeft}</span>
    </div>
  );
};

export default SessionTimer;
