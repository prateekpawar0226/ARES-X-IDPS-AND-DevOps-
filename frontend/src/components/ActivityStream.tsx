import React, { useState, useEffect } from 'react';
import { Radio, AlertCircle } from 'lucide-react';
import { eventsAPI } from '../services/api';
import type { Event } from '../types';

export const ActivityStream: React.FC = () => {
  const [recentEvents, setRecentEvents] = useState<Event[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const fetchRecent = async () => {
      try {
        const res = await eventsAPI.list({ page: 1, page_size: 5 });
        if (res.items && res.items.length > 0) {
          setRecentEvents(res.items);
        }
      } catch {
        // Safe silent fail
      }
    };

    fetchRecent();
    const interval = setInterval(fetchRecent, 8000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (recentEvents.length <= 1) return;
    const cycle = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % recentEvents.length);
    }, 4000);
    return () => clearInterval(cycle);
  }, [recentEvents.length]);

  if (recentEvents.length === 0) return null;

  const current = recentEvents[currentIndex];
  if (!current) return null;

  const isHighSeverity = current.severity === 'CRITICAL' || current.severity === 'HIGH';

  return (
    <div
      className="activity-stream-ticker"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        maxWidth: '420px',
        padding: '3px 12px',
        borderRadius: '20px',
        background: 'rgba(15, 22, 41, 0.7)',
        border: '1px solid var(--border-primary)',
        backdropFilter: 'blur(10px)',
        fontSize: '11px',
        color: 'var(--text-secondary)',
        overflow: 'hidden',
        whiteSpace: 'nowrap',
      }}
    >
      {isHighSeverity ? (
        <AlertCircle size={13} style={{ color: 'var(--severity-critical)', flexShrink: 0 }} />
      ) : (
        <Radio size={13} style={{ color: 'var(--accent-cyan)', flexShrink: 0, animation: 'spin 4s linear infinite' }} />
      )}
      <span style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>LIVE:</span>
      <span
        style={{
          color: isHighSeverity ? 'var(--severity-critical)' : 'var(--text-primary)',
          fontWeight: 600,
          textOverflow: 'ellipsis',
          overflow: 'hidden',
        }}
      >
        {current.event_type || 'TELEMETRY'} &bull; {current.source_ip || '0.0.0.0'} &rarr; {current.destination_ip || '0.0.0.0'}
      </span>
    </div>
  );
};

export default ActivityStream;
