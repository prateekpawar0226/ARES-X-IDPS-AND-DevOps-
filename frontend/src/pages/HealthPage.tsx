import { useQuery } from '@tanstack/react-query';
import { Cpu, HardDrive, Activity, RefreshCw, ShieldCheck } from 'lucide-react';
import { healthAPI } from '../services/api';
import DevOpsPipelineWidget from '../components/DevOpsPipelineWidget';


export default function HealthPage() {
  const { data: health, isLoading, refetch, isFetching } = useQuery({
    queryKey: ['system-health'],
    queryFn: healthAPI.getHealth,
    refetchInterval: 5000,
  });

  const { data: sensorData } = useQuery({
    queryKey: ['sensor-health'],
    queryFn: healthAPI.getSensors,
    refetchInterval: 5000,
  });

  if (isLoading || !health) {
    return <div className="loading-center"><div className="loading-spinner" /></div>;
  }

  const formatUptime = (secs: number) => {
    const hours = Math.floor(secs / 3600);
    const mins = Math.floor((secs % 3600) / 60);
    const s = Math.floor(secs % 60);
    return `${hours}h ${mins}m ${s}s`;
  };

  return (
    <div className="animate-in">
      <div className="page-header">
        <div>
          <h2>System Health & Sensor Fleet</h2>
          <p className="page-header-sub">Hardware resource metrics and telemetry engine status</p>
        </div>
        <button className="btn btn-secondary" onClick={() => refetch()}>
          <RefreshCw size={14} className={isFetching ? 'animate-spin' : ''} /> Refresh Status
        </button>
      </div>

      {/* Primary Status Banner */}
      <div className="card" style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{
            width: '48px', height: '48px', borderRadius: '12px',
            background: 'rgba(0, 255, 136, 0.1)', color: 'var(--accent-green)',
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <ShieldCheck size={28} />
          </div>
          <div>
            <h3 style={{ fontSize: '18px', fontWeight: 700 }}>ARES-X Core Node: OPERATIONAL</h3>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              Uptime: {formatUptime(health.uptime_seconds)} • Database: {health.database_status.toUpperCase()} • Architecture: x86_64 Local-First
            </p>
          </div>
        </div>
        <span className="badge badge-resolved" style={{ fontSize: '12px', padding: '6px 14px' }}>
          LITE MODE ACTIVE
        </span>
      </div>

      {/* Hardware Resource KPIs */}
      <div className="kpi-grid">
        <div className="kpi-card cyan">
          <div className="kpi-card-header">
            <span className="kpi-card-label">CPU Utilization</span>
            <Cpu size={18} className="kpi-card-icon cyan" />
          </div>
          <div className="kpi-card-value cyan">{health.cpu_percent}%</div>
          <div className="risk-bar" style={{ width: '100%', marginTop: '8px' }}>
            <div className="risk-bar-fill" style={{ width: `${health.cpu_percent}%`, background: 'var(--accent-cyan)' }} />
          </div>
        </div>

        <div className="kpi-card green">
          <div className="kpi-card-header">
            <span className="kpi-card-label">Memory Usage</span>
            <Activity size={18} className="kpi-card-icon green" />
          </div>
          <div className="kpi-card-value green">{health.memory_percent}%</div>
          <div className="kpi-card-sub">{health.memory_used_mb} MB / {health.memory_total_mb} MB</div>
          <div className="risk-bar" style={{ width: '100%', marginTop: '8px' }}>
            <div className="risk-bar-fill" style={{ width: `${health.memory_percent}%`, background: 'var(--accent-green)' }} />
          </div>
        </div>

        <div className="kpi-card purple">
          <div className="kpi-card-header">
            <span className="kpi-card-label">Disk Storage</span>
            <HardDrive size={18} className="kpi-card-icon purple" />
          </div>
          <div className="kpi-card-value purple">{health.disk_percent}%</div>
          <div className="kpi-card-sub">{health.disk_used_gb} GB Utilized</div>
          <div className="risk-bar" style={{ width: '100%', marginTop: '8px' }}>
            <div className="risk-bar-fill" style={{ width: `${health.disk_percent}%`, background: 'var(--accent-purple)' }} />
          </div>
        </div>
      </div>

      {/* Sensor Engines Grid */}
      <div className="card">
        <h3 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '16px' }}>Sensor Engines & Detectors</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {(sensorData?.sensors || []).map((sensor: any) => (
            <div
              key={sensor.name}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '14px 18px', background: 'var(--bg-secondary)', borderRadius: '8px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <span className={`status-dot ${sensor.status}`} />
                <div>
                  <div style={{ fontWeight: 600, fontSize: '14px' }}>{sensor.name}</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{sensor.description}</div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <span className="mono" style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                  Version: {sensor.version}
                </span>
                <span className={`badge badge-${sensor.status === 'active' ? 'resolved' : 'info'}`}>
                  {sensor.status.toUpperCase()}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* DevSecOps Automated CI/CD Pipeline & Quality Gate Status */}
      <DevOpsPipelineWidget />
    </div>
  );
}
