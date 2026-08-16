import { useQuery } from '@tanstack/react-query';
import { XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area, CartesianGrid } from 'recharts';
import { Shield, AlertTriangle, Activity, FileWarning, Zap, TrendingUp, Radar, FileText } from 'lucide-react';
import { dashboardAPI, demoAPI, reportsAPI } from '../services/api';
import type { DashboardSummary, TimelinePoint } from '../types';
import ThreatRadar from '../components/ThreatRadar';
import AttackGlobe from '../components/AttackGlobe';
import AnomalyInspector from '../components/AnomalyInspector';

const SEVERITY_COLORS: Record<string, string> = {
  CRITICAL: '#ff1744',
  HIGH: '#ff6d00',
  MEDIUM: '#ffc400',
  LOW: '#00e5ff',
  INFO: '#536dfe',
};

export default function DashboardPage() {
  const { data: summary, isLoading } = useQuery<DashboardSummary>({
    queryKey: ['dashboard-summary'],
    queryFn: dashboardAPI.getSummary,
  });

  const { data: timeline } = useQuery<TimelinePoint[]>({
    queryKey: ['dashboard-timeline'],
    queryFn: () => dashboardAPI.getTimeline(24),
  });

  const { data: threats } = useQuery({
    queryKey: ['top-threats'],
    queryFn: dashboardAPI.getTopThreats,
  });

  const handleGenerateEvents = async () => {
    try {
      await demoAPI.generate(10);
      window.dispatchEvent(
        new CustomEvent('ares-toast', {
          detail: {
            id: String(Date.now()),
            type: 'success',
            title: 'Synthetic Ingestion Triggered',
            message: 'Generated 10 simulated threat telemetry packets.',
          },
        })
      );
    } catch {
      console.error('Failed to generate demo events');
    }
  };

  if (isLoading || !summary) {
    return (
      <div className="loading-center">
        <div className="loading-spinner" />
      </div>
    );
  }

  const sevData = Object.entries(summary.severity_distribution)
    .filter(([_, v]) => v > 0)
    .map(([name, value]) => ({ name, value }));

  return (
    <div className="animate-in">
      <div className="page-header" data-scroll>
        <div>
          <h2>Security Operations Center</h2>
          <p className="page-header-sub">Adaptive real-time threat intelligence & autonomous defense telemetry</p>
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <a
            href={reportsAPI.getExecutiveSummaryUrl(true)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary"
            style={{ gap: '6px' }}
          >
            <FileText size={15} /> Export Executive Report (HTML/PDF)
          </a>
          <button className="btn btn-primary" onClick={handleGenerateEvents}>
            <Zap size={15} /> Trigger Synthetic Telemetry
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid" data-scroll>
        <div className="kpi-card cyan">
          <div className="kpi-card-header">
            <span className="kpi-card-label">Total Events</span>
            <div className="kpi-card-icon cyan"><Activity size={18} /></div>
          </div>
          <div className="kpi-card-value cyan">{summary.total_events.toLocaleString()}</div>
          <div className="kpi-card-sub">{summary.events_today} ingested today</div>
        </div>

        <div className="kpi-card red">
          <div className="kpi-card-header">
            <span className="kpi-card-label">Critical Alerts</span>
            <div className="kpi-card-icon red"><AlertTriangle size={18} /></div>
          </div>
          <div className="kpi-card-value red">{summary.critical_alerts}</div>
          <div className="kpi-card-sub">Immediate SOC intervention</div>
        </div>

        <div className="kpi-card orange">
          <div className="kpi-card-header">
            <span className="kpi-card-label">High Alerts</span>
            <div className="kpi-card-icon orange"><Shield size={18} /></div>
          </div>
          <div className="kpi-card-value orange">{summary.high_alerts}</div>
          <div className="kpi-card-sub">{summary.total_alerts} active threats</div>
        </div>

        <div className="kpi-card yellow">
          <div className="kpi-card-header">
            <span className="kpi-card-label">Active Incidents</span>
            <div className="kpi-card-icon yellow"><FileWarning size={18} /></div>
          </div>
          <div className="kpi-card-value yellow">{summary.active_incidents}</div>
          <div className="kpi-card-sub">{summary.resolved_incidents} resolved</div>
        </div>

        <div className="kpi-card green">
          <div className="kpi-card-header">
            <span className="kpi-card-label">Velocity (1h)</span>
            <div className="kpi-card-icon green"><TrendingUp size={18} /></div>
          </div>
          <div className="kpi-card-value green">{summary.new_alerts}</div>
          <div className="kpi-card-sub">New detections</div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid-2" style={{ marginBottom: '24px' }} data-scroll>
        {/* Event Timeline */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: 700, letterSpacing: '0.4px' }}>Live Event Flow (24h)</h3>
            <Activity size={16} style={{ color: 'var(--accent-cyan)' }} />
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={timeline || []}>
              <defs>
                <linearGradient id="colorEvents" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00f0ff" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#00f0ff" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorAlerts" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ff1744" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#ff1744" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis
                dataKey="timestamp"
                tick={{ fill: '#64748b', fontSize: 10 }}
                tickFormatter={(v) => new Date(v).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              />
              <YAxis tick={{ fill: '#64748b', fontSize: 10 }} />
              <Tooltip
                contentStyle={{
                  background: 'rgba(14, 22, 42, 0.95)',
                  border: '1px solid rgba(0, 240, 255, 0.3)',
                  borderRadius: '10px',
                  fontSize: '12px',
                  boxShadow: '0 8px 32px rgba(0,0,0,0.6)',
                }}
                labelFormatter={(v) => (v ? new Date(String(v)).toLocaleString() : '')}
              />
              <Area type="monotone" dataKey="events" stroke="#00f0ff" fill="url(#colorEvents)" strokeWidth={2} />
              <Area type="monotone" dataKey="alerts" stroke="#ff1744" fill="url(#colorAlerts)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Severity Distribution */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: 700, letterSpacing: '0.4px' }}>Threat Severity Vector</h3>
            <Shield size={16} style={{ color: 'var(--accent-purple)' }} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
            <ResponsiveContainer width="50%" height={220}>
              <PieChart>
                <Pie data={sevData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={4} dataKey="value">
                  {sevData.map((entry) => (
                    <Cell key={entry.name} fill={SEVERITY_COLORS[entry.name] || '#536dfe'} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: 'rgba(14, 22, 42, 0.95)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ flex: 1 }}>
              {sevData.map((item) => (
                <div key={item.name} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                  <div style={{ width: '10px', height: '10px', borderRadius: '3px', background: SEVERITY_COLORS[item.name], boxShadow: `0 0 8px ${SEVERITY_COLORS[item.name]}` }} />
                  <span style={{ fontSize: '12px', color: 'var(--text-secondary)', flex: 1, fontWeight: 500 }}>{item.name}</span>
                  <span style={{ fontSize: '13px', fontWeight: 800, fontFamily: 'var(--font-mono)', color: SEVERITY_COLORS[item.name] }}>{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom 3-Column HUD Grid */}
      <div className="grid-3" data-scroll>
        {/* Real-Time Threat Radar */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: 700 }}>Live Threat Radar</h3>
            <Radar size={16} style={{ color: 'var(--accent-cyan)' }} />
          </div>
          <ThreatRadar />
        </div>

        {/* Top Source IPs */}
        <div className="card">
          <h3 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '16px' }}>Top Adversary Nodes</h3>
          <div>
            {(summary.top_source_ips || []).slice(0, 6).map((item, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '9px 0',
                  borderBottom: '1px solid var(--border-primary)',
                }}
              >
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--accent-cyan)', fontWeight: 600 }}>
                  {item.ip}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div
                    style={{
                      width: `${Math.min(90, (item.count / (summary.top_source_ips[0]?.count || 1)) * 90)}px`,
                      height: '5px',
                      background: 'var(--role-gradient)',
                      borderRadius: '3px',
                      boxShadow: '0 0 6px var(--role-accent-glow)',
                    }}
                  />
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', fontWeight: 700 }}>{item.count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Threats */}
        <div className="card">
          <h3 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '16px' }}>Active Attack Signals</h3>
          <div className="live-feed">
            {(threats || []).slice(0, 6).map((threat: any) => (
              <div key={threat.id} className="live-feed-item">
                <span className={`badge badge-${threat.severity?.toLowerCase()}`}>{threat.severity}</span>
                <span style={{ flex: 1, fontSize: '12px', fontWeight: 500 }}>{threat.title}</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-muted)' }}>
                  {threat.source_ip}
                </span>
              </div>
            ))}
            {(!threats || threats.length === 0) && (
              <div className="empty-state" style={{ padding: '30px' }}>
                <Shield size={32} />
                <h3>No active attack vectors</h3>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 3D Global Cyber Attack Telemetry & AI Feature Space */}
      <div className="grid-2" style={{ marginTop: '24px' }} data-scroll>
        <AttackGlobe />
        <AnomalyInspector />
      </div>
    </div>
  );
}
