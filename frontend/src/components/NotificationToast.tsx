import React, { useState, useEffect } from 'react';
import { ShieldAlert, Info, AlertTriangle, CheckCircle, X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  type: 'info' | 'success' | 'warning' | 'critical';
  title: string;
  message: string;
}

export const NotificationToast: React.FC = () => {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    // Listen for custom dispatch events
    const handleAddToast = (event: CustomEvent<ToastMessage>) => {
      setToasts((prev) => [event.detail, ...prev.slice(0, 4)]);
      // Auto-remove after 5s
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== event.detail.id));
      }, 5000);
    };

    window.addEventListener('ares-toast' as any, handleAddToast);
    return () => window.removeEventListener('ares-toast' as any, handleAddToast);
  }, []);

  if (toasts.length === 0) return null;

  const typeConfig = {
    info: { icon: Info, color: 'var(--accent-cyan)', border: 'rgba(0, 240, 255, 0.3)' },
    success: { icon: CheckCircle, color: 'var(--accent-green)', border: 'rgba(0, 255, 136, 0.3)' },
    warning: { icon: AlertTriangle, color: 'var(--severity-medium)', border: 'rgba(255, 196, 0, 0.3)' },
    critical: { icon: ShieldAlert, color: 'var(--severity-critical)', border: 'rgba(255, 23, 68, 0.3)' },
  };

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        zIndex: 9998,
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        maxWidth: '380px',
      }}
    >
      {toasts.map((toast) => {
        const config = typeConfig[toast.type] || typeConfig.info;
        const Icon = config.icon;

        return (
          <div
            key={toast.id}
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '12px',
              padding: '14px 16px',
              borderRadius: '12px',
              background: 'var(--glass-bg)',
              border: `1px solid ${config.border}`,
              backdropFilter: 'blur(16px)',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.6)',
              animation: 'slide-in 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <Icon size={20} style={{ color: config.color, flexShrink: 0, marginTop: '2px' }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '13px', fontWeight: 700, color: config.color, marginBottom: '2px' }}>
                {toast.title}
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                {toast.message}
              </div>
            </div>
            <button
              onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                padding: '2px',
              }}
            >
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
};

export default NotificationToast;
