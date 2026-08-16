import { useEffect } from 'react';
import soundEngine from '../utils/soundEngine';

/**
 * useWebSocketStream
 * Connects to the backend real-time WebSockets (/ws/alerts and /ws/events)
 * and dispatches live notification toasts and telemetry audio signals.
 */
export function useWebSocketStream() {
  useEffect(() => {
    let alertWs: WebSocket | null = null;
    let eventWs: WebSocket | null = null;
    let reconnectTimeout: number;

    const connectAlerts = () => {
      try {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const wsUrl = `${protocol}//127.0.0.1:8000/ws/alerts`;
        alertWs = new WebSocket(wsUrl);

        alertWs.onmessage = (e) => {
          try {
            const data = JSON.parse(e.data);
            if (data && data.title) {
              const isHigh = data.severity === 'CRITICAL' || data.severity === 'HIGH';
              if (isHigh) {
                soundEngine.playAlert();
              }

              // Dispatch toast
              window.dispatchEvent(
                new CustomEvent('ares-toast', {
                  detail: {
                    id: String(Date.now()),
                    type: isHigh ? 'critical' : 'warning',
                    title: `[LIVE ALERT] ${data.title}`,
                    message: `Source IP: ${data.source_ip || 'Unknown'} • Risk: ${data.risk_score || 0}/100`,
                  },
                })
              );
            }
          } catch {
            // Safe ignore
          }
        };

        alertWs.onclose = () => {
          reconnectTimeout = window.setTimeout(connectAlerts, 5000);
        };
      } catch {
        // Safe ignore
      }
    };

    const connectEvents = () => {
      try {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const wsUrl = `${protocol}//127.0.0.1:8000/ws/events`;
        eventWs = new WebSocket(wsUrl);

        eventWs.onclose = () => {
          window.setTimeout(connectEvents, 5000);
        };
      } catch {
        // Safe ignore
      }
    };

    connectAlerts();
    connectEvents();

    return () => {
      clearTimeout(reconnectTimeout);
      if (alertWs) alertWs.close();
      if (eventWs) eventWs.close();
    };
  }, []);
}

export default useWebSocketStream;
