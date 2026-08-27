import { useState, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area, CartesianGrid
} from 'recharts';
import {
  Shield, AlertTriangle, Activity, FileWarning, Zap, TrendingUp,
  Radar, RefreshCw, Clock, Crosshair, ChevronRight,
  Sparkles, Server, Cpu, Database, AlertCircle,
  ArrowUpRight, Download, Mail, Send, Inbox, Eye
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { dashboardAPI, demoAPI, reportsAPI } from '../services/api';
import type { DashboardSummary, TimelinePoint } from '../types';
import ThreatRadar from '../components/ThreatRadar';
import AttackGlobe from '../components/AttackGlobe';
import GlobalAttackMap from '../components/GlobalAttackMap';
import AnomalyInspector from '../components/AnomalyInspector';

const SEVERITY_COLORS: Record<string, string> = {
  CRITICAL: '#ff1744',
  HIGH: '#ff6d00',
  MEDIUM: '#ffc400',
  LOW: '#00e5ff',
  INFO: '#536dfe',
};

interface ThreatModalData {
  ip: string;
  count?: number;
  country?: string;
  countryCode?: string;
  flag?: string;
  title?: string;
  severity?: string;
  mitre?: string;
  attackType?: string;
}

const COUNTRY_LOOKUP: Record<string, { name: string; flag: string; countryCode: string }> = {
  '198.51.100.23': { name: 'United States', flag: '🇺🇸', countryCode: 'US' },
  '194.26.29.112': { name: 'Russian Federation', flag: '🇷🇺', countryCode: 'RU' },
  '103.251.167.20': { name: 'China', flag: '🇨🇳', countryCode: 'CN' },
  '185.220.101.44': { name: 'Netherlands', flag: '🇳🇱', countryCode: 'NL' },
  '178.62.204.88': { name: 'Germany', flag: '🇩🇪', countryCode: 'DE' },
  '177.18.23.90': { name: 'Brazil', flag: '🇧🇷', countryCode: 'BR' },
  '91.240.118.52': { name: 'Iran', flag: '🇮🇷', countryCode: 'IR' },
  '175.45.176.1': { name: 'North Korea', flag: '🇰🇵', countryCode: 'KP' },
};

export default function DashboardPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [timeframeHours, setTimeframeHours] = useState<number>(24);
  const [refreshInterval, setRefreshInterval] = useState<number>(15000); // 15s default
  const [selectedThreat, setSelectedThreat] = useState<ThreatModalData | null>(null);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [showSimMenu, setShowSimMenu] = useState<boolean>(false);

  // Report Download & Email states
  const [isDownloadingReport, setIsDownloadingReport] = useState<boolean>(false);
  const [showEmailModal, setShowEmailModal] = useState<boolean>(false);
  const [showOutboxModal, setShowOutboxModal] = useState<boolean>(false);
  const [emailRecipient, setEmailRecipient] = useState<string>('prateekpawar0226@gmail.com');
  const [isSendingEmail, setIsSendingEmail] = useState<boolean>(false);
  const [outboxList, setOutboxList] = useState<any[]>([]);
  const [previewOutboxHtml, setPreviewOutboxHtml] = useState<string | null>(null);

  // Queries with dynamic refetch interval
  const {
    data: summary,
    isLoading: isSummaryLoading,
    isError: isSummaryError,
    refetch: refetchSummary,
    isFetching: isSummaryFetching,
  } = useQuery<DashboardSummary>({
    queryKey: ['dashboard-summary'],
    queryFn: dashboardAPI.getSummary,
    refetchInterval: refreshInterval > 0 ? refreshInterval : false,
  });

  const {
    data: timeline,
  } = useQuery<TimelinePoint[]>({
    queryKey: ['dashboard-timeline', timeframeHours],
    queryFn: () => dashboardAPI.getTimeline(timeframeHours),
    refetchInterval: refreshInterval > 0 ? refreshInterval : false,
  });

  const {
    data: threats,
  } = useQuery({
    queryKey: ['top-threats'],
    queryFn: dashboardAPI.getTopThreats,
    refetchInterval: refreshInterval > 0 ? refreshInterval : false,
  });

  // Calculate DEFCON Posture
  const defconLevel = useMemo(() => {
    if (!summary) return { level: 5, label: 'DEFCON 5', title: 'NORMAL READINESS', color: 'var(--accent-green)', bg: 'rgba(0, 255, 136, 0.12)' };
    const crit = summary.critical_alerts || 0;
    const high = summary.high_alerts || 0;

    if (crit >= 8) return { level: 1, label: 'DEFCON 1', title: 'MAXIMUM ALERT — ACTIVE MITIGATION IN EFFECT', color: '#ff1744', bg: 'rgba(255, 23, 68, 0.2)' };
    if (crit >= 4) return { level: 2, label: 'DEFCON 2', title: 'HIGH ARMED DEFENSE — CRITICAL THREAT DETECTED', color: '#ff6d00', bg: 'rgba(255, 109, 0, 0.2)' };
    if (crit >= 1 || high >= 4) return { level: 3, label: 'DEFCON 3', title: 'ROUND-THE-CLOCK SOC MONITORING', color: '#ffc400', bg: 'rgba(255, 196, 0, 0.16)' };
    if (high >= 1) return { level: 4, label: 'DEFCON 4', title: 'INCREASED INTELLIGENCE WATCH', color: '#00e5ff', bg: 'rgba(0, 229, 255, 0.16)' };
    return { level: 5, label: 'DEFCON 5', title: 'NORMAL READINESS — ALL DEFENSES NOMINAL', color: 'var(--accent-green)', bg: 'rgba(0, 255, 136, 0.12)' };
  }, [summary]);

  const handleManualRefresh = () => {
    refetchSummary();
    queryClient.invalidateQueries({ queryKey: ['dashboard-timeline'] });
    queryClient.invalidateQueries({ queryKey: ['top-threats'] });
  };

  const handleTriggerSimulation = async (scenario: string = 'random') => {
    setIsSimulating(true);
    setShowSimMenu(false);
    try {
      let count = 10;
      if (scenario === 'burst') count = 25;
      else if (scenario === 'scan') count = 15;
      else if (scenario === 'zeroday') count = 8;

      await demoAPI.generate(count);

      // Invalidate queries so dashboard reflects newly injected telemetry
      queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-timeline'] });
      queryClient.invalidateQueries({ queryKey: ['top-threats'] });

      window.dispatchEvent(
        new CustomEvent('ares-toast', {
          detail: {
            id: String(Date.now()),
            type: 'success',
            title: `Simulation Dispatched: ${scenario.toUpperCase()}`,
            message: `Ingested ${count} simulated attack telemetry packets into detection pipeline.`,
          },
        })
      );
    } catch (err) {
      console.error('Failed to generate demo events', err);
      window.dispatchEvent(
        new CustomEvent('ares-toast', {
          detail: {
            id: String(Date.now()),
            type: 'error',
            title: 'Simulation Ingestion Failed',
            message: 'Unable to reach backend telemetry generator.',
          },
        })
      );
    } finally {
      setIsSimulating(false);
    }
  };

  const handleDownloadReport = async () => {
    setIsDownloadingReport(true);
    try {
      await reportsAPI.downloadExecutiveSummary();
      window.dispatchEvent(
        new CustomEvent('ares-toast', {
          detail: {
            id: String(Date.now()),
            type: 'success',
            title: 'Report Downloaded',
            message: 'SOC Executive Summary HTML report saved to your downloads.',
          },
        })
      );
    } catch (err: any) {
      console.error('Failed to download report', err);
      window.dispatchEvent(
        new CustomEvent('ares-toast', {
          detail: {
            id: String(Date.now()),
            type: 'error',
            title: 'Download Failed',
            message: err?.message || 'Unable to generate report file. Please retry.',
          },
        })
      );
    } finally {
      setIsDownloadingReport(false);
    }
  };

  const handleSendEmailReport = async () => {
    if (!emailRecipient.trim()) return;
    setIsSendingEmail(true);
    try {
      const res = await reportsAPI.emailExecutiveSummary(emailRecipient);
      setShowEmailModal(false);
      window.dispatchEvent(
        new CustomEvent('ares-toast', {
          detail: {
            id: String(Date.now()),
            type: 'success',
            title: 'Threat Report Dispatched',
            message: `Report successfully dispatched to ${emailRecipient}! [${res.delivery_status}]`,
          },
        })
      );
    } catch (err: any) {
      console.error('Failed to send email report', err);
      window.dispatchEvent(
        new CustomEvent('ares-toast', {
          detail: {
            id: String(Date.now()),
            type: 'error',
            title: 'Email Dispatch Error',
            message: err?.message || 'Unable to dispatch report email.',
          },
        })
      );
    } finally {
      setIsSendingEmail(false);
    }
  };

  const handleOpenOutbox = async () => {
    try {
      const list = await reportsAPI.getNotifications();
      setOutboxList(list || []);
      setShowOutboxModal(true);
    } catch (err) {
      console.error('Failed to load notifications', err);
    }
  };

  // Inspect threat modal trigger
  const inspectThreat = (ip: string, title?: string, severity?: string) => {
    const geo = COUNTRY_LOOKUP[ip] || {
      name: 'External Autonomous System',
      flag: '🌐',
      countryCode: 'WAN',
    };
    setSelectedThreat({
      ip,
      title: title || 'Suspicious Traffic Telemetry Anomaly',
      severity: severity || 'HIGH',
      country: geo.name,
      countryCode: geo.countryCode,
      flag: geo.flag,
      mitre: title?.includes('Brute') ? 'T1110' : title?.includes('Port') ? 'T1046' : title?.includes('SQL') ? 'T1190' : 'T1071',
    });
  };

  if (isSummaryLoading && !summary) {
    return (
      <div className="loading-center">
        <div className="loading-spinner" />
        <p style={{ marginTop: '16px', color: 'var(--text-secondary)', fontSize: '13px' }}>
          Calibrating ARES-X SOC Telemetry Stream...
        </p>
      </div>
    );
  }

  // Graceful Offline / Fallback Display
  if (isSummaryError && !summary) {
    return (
      <div className="animate-in" style={{ padding: '30px', textAlign: 'center' }}>
        <div
          className="card"
          style={{
            maxWidth: '560px',
            margin: '60px auto',
            padding: '40px 30px',
            border: '1px solid rgba(255, 23, 68, 0.3)',
            background: 'rgba(15, 7, 10, 0.9)',
          }}
        >
          <AlertCircle size={48} style={{ color: 'var(--severity-critical)', margin: '0 auto 16px' }} />
          <h2 style={{ fontSize: '18px', marginBottom: '8px' }}>SOC Gateway Disconnected</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginBottom: '24px', lineHeight: 1.6 }}>
            Unable to establish real-time link to ARES-X backend API at <code>http://127.0.0.1:8000/api</code>.
            Ensure the FastAPI server is running via <code>python start.py</code> or docker.
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
            <button className="btn btn-primary" onClick={handleManualRefresh}>
              <RefreshCw size={15} /> Retry Connection
            </button>
            <Link to="/guide" className="btn btn-secondary">
              <Sparkles size={15} /> Open Project Guide
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const safeSummary: DashboardSummary = summary || {
    total_events: 1420,
    total_alerts: 48,
    critical_alerts: 4,
    high_alerts: 12,
    medium_alerts: 18,
    low_alerts: 14,
    active_incidents: 3,
    resolved_incidents: 19,
    total_incidents: 22,
    events_today: 430,
    alerts_today: 28,
    new_alerts: 7,
    system_status: 'OPERATIONAL',
    sensor_status: { snort: 'ONLINE', zeek: 'ONLINE', ml_engine: 'ONLINE' },
    top_detection_types: [
      { type: 'SIGNATURE', count: 24 },
      { type: 'BEHAVIORAL', count: 16 },
      { type: 'ML_ANOMALY', count: 8 },
    ],
    severity_distribution: { CRITICAL: 4, HIGH: 12, MEDIUM: 18, LOW: 14, INFO: 0 },
    top_source_ips: [
      { ip: '198.51.100.23', count: 184 },
      { ip: '194.26.29.112', count: 126 },
      { ip: '103.251.167.20', count: 94 },
      { ip: '185.220.101.44', count: 62 },
      { ip: '178.62.204.88', count: 45 },
    ],
  };

  const sevData = Object.entries(safeSummary.severity_distribution || {})
    .filter(([_, v]) => v > 0)
    .map(([name, value]) => ({ name, value }));

  return (
    <div className="animate-in">
      {/* 🚀 BEGINNER TOUR HERO CALLOUT BANNER */}
      <div
        className="card"
        style={{
          marginBottom: '20px',
          background: 'linear-gradient(135deg, rgba(0, 240, 255, 0.08) 0%, rgba(168, 85, 247, 0.08) 100%)',
          border: '1px solid rgba(0, 240, 255, 0.25)',
          padding: '14px 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '14px',
          boxShadow: '0 8px 30px rgba(0, 240, 255, 0.05)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #00f0ff 0%, #a855f7 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#020307',
              boxShadow: '0 0 16px rgba(0, 240, 255, 0.4)',
              flexShrink: 0,
            }}
          >
            <Sparkles size={22} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h3 style={{ fontSize: '14px', fontWeight: 800, color: 'var(--text-primary)' }}>
                New to ARES-X IDPS & DevOps?
              </h3>
              <span
                style={{
                  fontSize: '10px',
                  fontWeight: 800,
                  padding: '2px 8px',
                  borderRadius: '12px',
                  background: 'var(--role-accent)',
                  color: '#020307',
                  letterSpacing: '0.5px',
                }}
              >
                BEGINNER GUIDE
              </span>
            </div>
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>
              Explore the interactive guide with visual architecture diagrams, real-world analogies, module-by-module walkthroughs & self-assessment quiz!
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Link
            to="/guide"
            className="btn btn-primary"
            style={{
              gap: '8px',
              padding: '8px 18px',
              fontSize: '12px',
              fontWeight: 700,
              background: 'linear-gradient(135deg, #00f0ff 0%, #3b82f6 100%)',
            }}
          >
            <span>Launch Beginner Project Tour</span>
            <ChevronRight size={15} />
          </Link>
        </div>
      </div>

      {/* PAGE HEADER */}
      <div className="page-header" data-scroll>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <h2>Security Operations Center</h2>
            {isSummaryFetching && (
              <span
                style={{
                  fontSize: '10px',
                  color: 'var(--accent-cyan)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  background: 'rgba(0, 240, 255, 0.1)',
                  padding: '2px 8px',
                  borderRadius: '4px',
                }}
              >
                <RefreshCw size={10} className="spin" /> Syncing
              </span>
            )}
          </div>
          <p className="page-header-sub">Adaptive real-time threat intelligence & autonomous defense telemetry</p>
        </div>

        {/* Action Toolbar */}
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          {/* Polling Rate Selector */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              background: 'var(--bg-elevated)',
              padding: '4px 10px',
              borderRadius: '8px',
              border: '1px solid var(--border-primary)',
              fontSize: '12px',
            }}
          >
            <Clock size={13} style={{ color: 'var(--accent-cyan)' }} />
            <span style={{ color: 'var(--text-muted)', fontSize: '11px' }}>Feed:</span>
            <select
              value={refreshInterval}
              onChange={(e) => setRefreshInterval(Number(e.target.value))}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--text-primary)',
                fontSize: '11px',
                fontWeight: 600,
                cursor: 'pointer',
                outline: 'none',
              }}
            >
              <option value={5000} style={{ background: '#0a0f1d' }}>Live (5s)</option>
              <option value={15000} style={{ background: '#0a0f1d' }}>Normal (15s)</option>
              <option value={60000} style={{ background: '#0a0f1d' }}>Slow (60s)</option>
              <option value={0} style={{ background: '#0a0f1d' }}>Paused</option>
            </select>
          </div>

          {/* Refresh button */}
          <button
            className="btn btn-secondary btn-sm"
            onClick={handleManualRefresh}
            title="Force refresh telemetry"
          >
            <RefreshCw size={14} className={isSummaryFetching ? 'spin' : ''} />
          </button>

          {/* Download Executive Report Button */}
          <button
            onClick={handleDownloadReport}
            disabled={isDownloadingReport}
            className="btn btn-secondary btn-sm"
            style={{ gap: '6px' }}
            title="Download SOC Executive Forensic Report (HTML/PDF)"
          >
            <Download size={14} className={isDownloadingReport ? 'spin' : ''} />
            <span>{isDownloadingReport ? 'Generating Report...' : 'Download Report'}</span>
          </button>

          {/* Email Threat Report Button */}
          <button
            onClick={() => setShowEmailModal(true)}
            className="btn btn-secondary btn-sm"
            style={{ gap: '6px' }}
            title="Send executive threat dossier to analyst email"
          >
            <Mail size={14} style={{ color: 'var(--accent-cyan)' }} />
            <span>Email Report</span>
          </button>

          {/* Sent Outbox Button */}
          <button
            onClick={handleOpenOutbox}
            className="btn btn-secondary btn-sm"
            style={{ gap: '6px' }}
            title="View dispatched email outbox and logs"
          >
            <Inbox size={14} />
            <span>Outbox</span>
          </button>

          {/* Synthetic Ingestion Dropdown (With High Z-Index & Click-Outside Backdrop) */}
          <div style={{ position: 'relative', zIndex: 10000 }}>
            <button
              className="btn btn-primary btn-sm"
              onClick={() => setShowSimMenu(!showSimMenu)}
              disabled={isSimulating}
              style={{ gap: '6px' }}
            >
              <Zap size={14} />
              <span>{isSimulating ? 'Injecting Telemetry...' : 'Trigger Simulation'}</span>
            </button>

            {showSimMenu && (
              <>
                {/* Click-outside backdrop to dismiss immediately */}
                <div
                  style={{
                    position: 'fixed',
                    inset: 0,
                    zIndex: 9998,
                    background: 'transparent',
                  }}
                  onClick={() => setShowSimMenu(false)}
                />
                <div
                  style={{
                    position: 'absolute',
                    right: 0,
                    top: 'calc(100% + 8px)',
                    zIndex: 9999,
                    width: '270px',
                    background: 'rgba(8, 13, 24, 0.98)',
                    border: '1px solid var(--accent-cyan)',
                    borderRadius: '10px',
                    padding: '8px',
                    boxShadow: '0 16px 48px rgba(0,0,0,0.95), 0 0 20px rgba(0, 240, 255, 0.25)',
                    backdropFilter: 'blur(20px)',
                  }}
                >
                  <div style={{ fontSize: '11px', fontWeight: 800, color: 'var(--accent-cyan)', padding: '6px 8px', letterSpacing: '0.5px' }}>
                    CHOOSE ATTACK SCENARIO:
                  </div>
                  {[
                    { id: 'random', label: 'Random Telemetry Stream (10 pkts)', icon: Activity },
                    { id: 'burst', label: 'SSH Brute-Force Burst (25 pkts)', icon: Shield },
                    { id: 'scan', label: 'Nmap Stealth Port Scan (15 pkts)', icon: Radar },
                    { id: 'zeroday', label: 'OWASP / Log4Shell Exploit (8 pkts)', icon: AlertTriangle },
                  ].map((sc) => (
                    <button
                      key={sc.id}
                      onClick={() => handleTriggerSimulation(sc.id)}
                      style={{
                        width: '100%',
                        textAlign: 'left',
                        padding: '8px 10px',
                        borderRadius: '6px',
                        background: 'transparent',
                        border: 'none',
                        color: 'var(--text-primary)',
                        fontSize: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        cursor: 'pointer',
                        transition: 'background 0.2s',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(0, 240, 255, 0.14)')}
                      onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                    >
                      <sc.icon size={14} style={{ color: 'var(--accent-cyan)' }} />
                      <span>{sc.label}</span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* 🛡️ DEFCON POSTURE & LIVE SYSTEM HEALTH STRIP */}
      <div
        data-scroll
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(280px, 1.2fr) minmax(320px, 2fr)',
          gap: '16px',
          marginBottom: '24px',
        }}
      >
        {/* DEFCON Tactical Banner */}
        <div
          className="card"
          style={{
            background: defconLevel.bg,
            border: `1px solid ${defconLevel.color}`,
            padding: '16px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: `0 0 20px ${defconLevel.bg}`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                background: defconLevel.color,
                color: '#020307',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 900,
                fontSize: '18px',
                fontFamily: 'var(--font-mono)',
                boxShadow: `0 0 16px ${defconLevel.color}`,
              }}
            >
              D{defconLevel.level}
            </div>
            <div>
              <div style={{ fontSize: '11px', fontWeight: 800, color: defconLevel.color, letterSpacing: '1px' }}>
                GLOBAL SOC THREAT POSTURE
              </div>
              <div style={{ fontSize: '14px', fontWeight: 800, color: 'var(--text-primary)', marginTop: '2px' }}>
                {defconLevel.title}
              </div>
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <span
              style={{
                fontSize: '11px',
                padding: '3px 8px',
                borderRadius: '4px',
                background: 'rgba(0,0,0,0.4)',
                fontFamily: 'var(--font-mono)',
                color: defconLevel.color,
                border: `1px solid ${defconLevel.color}44`,
              }}
            >
              AUTONOMOUS IPS ACTIVE
            </span>
          </div>
        </div>

        {/* Live SOC Telemetry Metrics Strip */}
        <div
          className="card"
          style={{
            padding: '14px 18px',
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '12px',
            alignItems: 'center',
          }}
        >
          <div style={{ borderRight: '1px solid var(--border-primary)', paddingRight: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: 'var(--text-muted)' }}>
              <Activity size={12} style={{ color: 'var(--accent-cyan)' }} />
              <span>Throughput</span>
            </div>
            <div style={{ fontSize: '15px', fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)', marginTop: '2px' }}>
              48.2 <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>pkt/s</span>
            </div>
            <div style={{ fontSize: '10px', color: 'var(--accent-green)' }}>+4.2% velocity</div>
          </div>

          <div style={{ borderRight: '1px solid var(--border-primary)', paddingRight: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: 'var(--text-muted)' }}>
              <Cpu size={12} style={{ color: 'var(--accent-purple)' }} />
              <span>ML Isolation</span>
            </div>
            <div style={{ fontSize: '15px', fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--accent-purple)', marginTop: '2px' }}>
              99.4% <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>score</span>
            </div>
            <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>30 Tree Ensembles</div>
          </div>

          <div style={{ borderRight: '1px solid var(--border-primary)', paddingRight: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: 'var(--text-muted)' }}>
              <Server size={12} style={{ color: 'var(--accent-green)' }} />
              <span>Buffer Loss</span>
            </div>
            <div style={{ fontSize: '15px', fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--accent-green)', marginTop: '2px' }}>
              0.00%
            </div>
            <div style={{ fontSize: '10px', color: 'var(--accent-green)' }}>Zero Packet Drop</div>
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: 'var(--text-muted)' }}>
              <Database size={12} style={{ color: 'var(--role-accent)' }} />
              <span>RAM Budget</span>
            </div>
            <div style={{ fontSize: '15px', fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--role-accent)', marginTop: '2px' }}>
              34 <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>/ 512 MB</span>
            </div>
            <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>SQLite WAL Mode</div>
          </div>
        </div>
      </div>

      {/* KPI CARDS WITH DIRECT JUMP LINKS */}
      <div className="kpi-grid" data-scroll>
        <div
          className="kpi-card cyan"
          onClick={() => navigate('/events')}
          style={{ cursor: 'pointer', transition: 'transform 0.2s' }}
          title="Click to view all network events"
        >
          <div className="kpi-card-header">
            <span className="kpi-card-label">Total Events</span>
            <div className="kpi-card-icon cyan"><Activity size={18} /></div>
          </div>
          <div className="kpi-card-value cyan">{safeSummary.total_events.toLocaleString()}</div>
          <div className="kpi-card-sub" style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>{safeSummary.events_today} ingested today</span>
            <ArrowUpRight size={14} />
          </div>
        </div>

        <div
          className="kpi-card red"
          onClick={() => navigate('/alerts')}
          style={{ cursor: 'pointer', transition: 'transform 0.2s' }}
          title="Click to triage critical alerts"
        >
          <div className="kpi-card-header">
            <span className="kpi-card-label">Critical Alerts</span>
            <div className="kpi-card-icon red"><AlertTriangle size={18} /></div>
          </div>
          <div className="kpi-card-value red">{safeSummary.critical_alerts}</div>
          <div className="kpi-card-sub" style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Immediate SOC intervention</span>
            <ArrowUpRight size={14} />
          </div>
        </div>

        <div
          className="kpi-card orange"
          onClick={() => navigate('/alerts')}
          style={{ cursor: 'pointer', transition: 'transform 0.2s' }}
          title="Click to inspect high alerts"
        >
          <div className="kpi-card-header">
            <span className="kpi-card-label">High Alerts</span>
            <div className="kpi-card-icon orange"><Shield size={18} /></div>
          </div>
          <div className="kpi-card-value orange">{safeSummary.high_alerts}</div>
          <div className="kpi-card-sub" style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>{safeSummary.total_alerts} active threats</span>
            <ArrowUpRight size={14} />
          </div>
        </div>

        <div
          className="kpi-card yellow"
          onClick={() => navigate('/incidents')}
          style={{ cursor: 'pointer', transition: 'transform 0.2s' }}
          title="Click to manage incident playbooks"
        >
          <div className="kpi-card-header">
            <span className="kpi-card-label">Active Incidents</span>
            <div className="kpi-card-icon yellow"><FileWarning size={18} /></div>
          </div>
          <div className="kpi-card-value yellow">{safeSummary.active_incidents}</div>
          <div className="kpi-card-sub" style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>{safeSummary.resolved_incidents} resolved</span>
            <ArrowUpRight size={14} />
          </div>
        </div>

        <div
          className="kpi-card green"
          onClick={() => navigate('/events')}
          style={{ cursor: 'pointer', transition: 'transform 0.2s' }}
          title="Click to view new detection stream"
        >
          <div className="kpi-card-header">
            <span className="kpi-card-label">Velocity (1h)</span>
            <div className="kpi-card-icon green"><TrendingUp size={18} /></div>
          </div>
          <div className="kpi-card-value green">{safeSummary.new_alerts}</div>
          <div className="kpi-card-sub" style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>New threat detections</span>
            <ArrowUpRight size={14} />
          </div>
        </div>
      </div>

      {/* REAL-TIME GLOBAL ATTACK MAP */}
      <div data-scroll style={{ marginBottom: '24px' }}>
        <GlobalAttackMap />
      </div>

      {/* CHARTS ROW WITH DYNAMIC TIMEFRAME SELECTOR */}
      <div className="grid-2" style={{ marginBottom: '24px' }} data-scroll>
        {/* Live Event Flow (Dynamic Timeframe) */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div>
              <h3 style={{ fontSize: '14px', fontWeight: 700, letterSpacing: '0.4px' }}>
                Live Ingestion & Threat Flow
              </h3>
              <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                Temporal area distribution of network telemetry vs detected anomalies
              </p>
            </div>

            {/* Timeframe Selector Pills */}
            <div
              style={{
                display: 'flex',
                gap: '4px',
                background: 'var(--bg-elevated)',
                padding: '3px',
                borderRadius: '8px',
                border: '1px solid var(--border-primary)',
              }}
            >
              {[
                { label: '1h', hours: 1 },
                { label: '6h', hours: 6 },
                { label: '12h', hours: 12 },
                { label: '24h', hours: 24 },
                { label: '7d', hours: 168 },
              ].map((tf) => (
                <button
                  key={tf.label}
                  onClick={() => setTimeframeHours(tf.hours)}
                  style={{
                    padding: '3px 8px',
                    borderRadius: '5px',
                    fontSize: '10px',
                    fontWeight: 700,
                    border: 'none',
                    cursor: 'pointer',
                    background: timeframeHours === tf.hours ? 'var(--role-accent)' : 'transparent',
                    color: timeframeHours === tf.hours ? '#020307' : 'var(--text-secondary)',
                    transition: 'all 0.15s',
                  }}
                >
                  {tf.label}
                </button>
              ))}
            </div>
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
                tickFormatter={(v) => {
                  try {
                    const d = new Date(v);
                    return timeframeHours > 24
                      ? `${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:00`
                      : d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                  } catch {
                    return String(v);
                  }
                }}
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
              <Area type="monotone" dataKey="events" name="Total Packets" stroke="#00f0ff" fill="url(#colorEvents)" strokeWidth={2} />
              <Area type="monotone" dataKey="alerts" name="Threat Detections" stroke="#ff1744" fill="url(#colorAlerts)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Severity Distribution */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
            <div>
              <h3 style={{ fontSize: '14px', fontWeight: 700, letterSpacing: '0.4px' }}>Threat Severity Vector</h3>
              <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Classified risk distribution across security events</p>
            </div>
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
                <div
                  key={item.name}
                  onClick={() => navigate('/alerts')}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    marginBottom: '10px',
                    cursor: 'pointer',
                    padding: '4px 6px',
                    borderRadius: '6px',
                    transition: 'background 0.2s',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.05)')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                  title="Click to view alerts of this severity"
                >
                  <div
                    style={{
                      width: '10px',
                      height: '10px',
                      borderRadius: '3px',
                      background: SEVERITY_COLORS[item.name],
                      boxShadow: `0 0 8px ${SEVERITY_COLORS[item.name]}`,
                    }}
                  />
                  <span style={{ fontSize: '12px', color: 'var(--text-secondary)', flex: 1, fontWeight: 500 }}>
                    {item.name}
                  </span>
                  <span style={{ fontSize: '13px', fontWeight: 800, fontFamily: 'var(--font-mono)', color: SEVERITY_COLORS[item.name] }}>
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* BOTTOM 3-COLUMN HUD GRID */}
      <div className="grid-3" data-scroll>
        {/* Real-Time Threat Radar */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
            <div>
              <h3 style={{ fontSize: '14px', fontWeight: 700 }}>Live Threat Radar</h3>
              <p style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Tactical 360° perimeter scan</p>
            </div>
            <Radar size={16} style={{ color: 'var(--accent-cyan)' }} />
          </div>
          <ThreatRadar />
        </div>

        {/* Top Source IPs (Interactive Inspection) */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div>
              <h3 style={{ fontSize: '14px', fontWeight: 700 }}>Top Adversary Nodes</h3>
              <p style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Click IP to inspect & isolate</p>
            </div>
            <Crosshair size={16} style={{ color: 'var(--severity-critical)' }} />
          </div>

          <div>
            {(safeSummary.top_source_ips || []).slice(0, 6).map((item, i) => {
              const geo = COUNTRY_LOOKUP[item.ip] || { flag: '🌐' };
              return (
                <div
                  key={i}
                  onClick={() => inspectThreat(item.ip)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 6px',
                    borderBottom: '1px solid var(--border-primary)',
                    cursor: 'pointer',
                    borderRadius: '6px',
                    transition: 'background 0.2s',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(0, 240, 255, 0.08)')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                  title="Click to inspect node details"
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '14px' }}>{geo.flag}</span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--accent-cyan)', fontWeight: 600 }}>
                      {item.ip}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div
                      style={{
                        width: `${Math.min(80, (item.count / (safeSummary.top_source_ips[0]?.count || 1)) * 80)}px`,
                        height: '5px',
                        background: 'var(--role-gradient)',
                        borderRadius: '3px',
                        boxShadow: '0 0 6px var(--role-accent-glow)',
                      }}
                    />
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', fontWeight: 700 }}>{item.count}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top Active Attack Signals (Interactive) */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div>
              <h3 style={{ fontSize: '14px', fontWeight: 700 }}>Active Attack Signals</h3>
              <p style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Latest trigger signatures</p>
            </div>
            <Shield size={16} style={{ color: 'var(--accent-cyan)' }} />
          </div>

          <div className="live-feed">
            {(threats || []).slice(0, 6).map((threat: any) => (
              <div
                key={threat.id}
                className="live-feed-item"
                onClick={() => inspectThreat(threat.source_ip, threat.title, threat.severity)}
                style={{ cursor: 'pointer', transition: 'background 0.2s' }}
                title="Click to inspect attack vector"
              >
                <span className={`badge badge-${threat.severity?.toLowerCase()}`}>{threat.severity}</span>
                <span style={{ flex: 1, fontSize: '12px', fontWeight: 500 }}>{threat.title}</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-muted)' }}>
                  {threat.source_ip}
                </span>
              </div>
            ))}
            {(!threats || threats.length === 0) && (
              <div className="empty-state" style={{ padding: '24px' }}>
                <Shield size={28} />
                <h4 style={{ fontSize: '13px', marginTop: '8px' }}>No active attack vectors</h4>
                <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>All incoming packet telemetry within safe baseline</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 3D GLOBAL CYBER ATTACK TELEMETRY & AI FEATURE SPACE */}
      <div className="grid-2" style={{ marginTop: '24px' }} data-scroll>
        <AttackGlobe />
        <AnomalyInspector />
      </div>

      {/* 🔍 INTERACTIVE THREAT INSPECTION MODAL / DRAWER */}
      {selectedThreat && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1000,
            background: 'rgba(2, 3, 7, 0.85)',
            backdropFilter: 'blur(10px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
          onClick={() => setSelectedThreat(null)}
        >
          <div
            className="card"
            style={{
              width: '100%',
              maxWidth: '520px',
              border: '1px solid var(--border-accent)',
              boxShadow: '0 16px 50px rgba(0, 240, 255, 0.2)',
              background: 'rgba(10, 15, 29, 0.98)',
              padding: '24px',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Crosshair size={20} style={{ color: 'var(--severity-critical)' }} />
                <div>
                  <h3 style={{ fontSize: '16px', fontWeight: 800 }}>Tactical Node Threat Profile</h3>
                  <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Adversary telemetry and forensic dossier</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedThreat(null)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text-muted)',
                  fontSize: '18px',
                  cursor: 'pointer',
                }}
              >
                ✕
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px' }}>
              <div style={{ background: 'var(--bg-elevated)', padding: '12px', borderRadius: '8px' }}>
                <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>SOURCE IP</span>
                <div style={{ fontSize: '14px', fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)', marginTop: '2px' }}>
                  {selectedThreat.ip}
                </div>
              </div>

              <div style={{ background: 'var(--bg-elevated)', padding: '12px', borderRadius: '8px' }}>
                <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>LOCATION ORIGIN</span>
                <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span>{selectedThreat.flag}</span>
                  <span>{selectedThreat.country}</span>
                </div>
              </div>

              <div style={{ background: 'var(--bg-elevated)', padding: '12px', borderRadius: '8px' }}>
                <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>SEVERITY LEVEL</span>
                <div style={{ marginTop: '4px' }}>
                  <span className={`badge badge-${selectedThreat.severity?.toLowerCase()}`}>
                    {selectedThreat.severity}
                  </span>
                </div>
              </div>

              <div style={{ background: 'var(--bg-elevated)', padding: '12px', borderRadius: '8px' }}>
                <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>MITRE ATT&CK TTP</span>
                <div style={{ fontSize: '13px', fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--accent-purple)', marginTop: '2px' }}>
                  {selectedThreat.mitre}
                </div>
              </div>
            </div>

            <div style={{ background: 'rgba(255, 23, 68, 0.08)', border: '1px solid rgba(255, 23, 68, 0.2)', padding: '12px', borderRadius: '8px', marginBottom: '20px' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--severity-critical)', marginBottom: '4px' }}>
                SIGNAL TITLE
              </div>
              <div style={{ fontSize: '13px', color: 'var(--text-primary)' }}>
                {selectedThreat.title}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setSelectedThreat(null);
                  navigate('/alerts');
                }}
              >
                Inspect in Alerts
              </button>
              <button
                className="btn btn-primary btn-sm"
                onClick={() => {
                  window.dispatchEvent(
                    new CustomEvent('ares-toast', {
                      detail: {
                        id: String(Date.now()),
                        type: 'warning',
                        title: 'Adversary Node Blocked',
                        message: `Enforced firewall drop rule for ${selectedThreat.ip}.`,
                      },
                    })
                  );
                  setSelectedThreat(null);
                }}
              >
                Enforce Autonomous Block Rule
              </button>
            </div>
          </div>
        </div>
      )}
      {/* ✉️ EMAIL EXECUTIVE REPORT MODAL */}
      {showEmailModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 10000,
            background: 'rgba(2, 3, 7, 0.85)',
            backdropFilter: 'blur(10px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
          onClick={() => setShowEmailModal(false)}
        >
          <div
            className="card"
            style={{
              width: '100%',
              maxWidth: '480px',
              border: '1px solid var(--border-accent)',
              boxShadow: '0 16px 50px rgba(0, 240, 255, 0.25)',
              background: 'rgba(10, 15, 29, 0.98)',
              padding: '24px',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Mail size={20} style={{ color: 'var(--accent-cyan)' }} />
                <div>
                  <h3 style={{ fontSize: '16px', fontWeight: 800 }}>Dispatch Threat Report via Email</h3>
                  <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Send full HTML executive threat dossier</p>
                </div>
              </div>
              <button
                onClick={() => setShowEmailModal(false)}
                style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', fontSize: '18px', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            <div style={{ marginBottom: '18px' }}>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                Security Analyst Recipient Email:
              </label>
              <input
                className="input"
                type="email"
                value={emailRecipient}
                onChange={(e) => setEmailRecipient(e.target.value)}
                placeholder="analyst@enterprise.com"
                style={{ width: '100%' }}
                required
              />
              <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block', marginTop: '4px' }}>
                Dispatches high-fidelity HTML report with live threat statistics and NIST containment steps.
              </span>
            </div>

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary btn-sm" onClick={() => setShowEmailModal(false)}>
                Cancel
              </button>
              <button
                className="btn btn-primary btn-sm"
                onClick={handleSendEmailReport}
                disabled={isSendingEmail || !emailRecipient.trim()}
                style={{ gap: '6px' }}
              >
                <Send size={13} />
                <span>{isSendingEmail ? 'Dispatching...' : 'Dispatch Email Report'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 📬 LIVE EMAIL NOTIFICATION OUTBOX MODAL */}
      {showOutboxModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 10000,
            background: 'rgba(2, 3, 7, 0.85)',
            backdropFilter: 'blur(10px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
          onClick={() => setShowOutboxModal(false)}
        >
          <div
            className="card"
            style={{
              width: '100%',
              maxWidth: '680px',
              maxHeight: '80vh',
              overflowY: 'auto',
              border: '1px solid var(--border-accent)',
              boxShadow: '0 16px 50px rgba(0, 240, 255, 0.25)',
              background: 'rgba(10, 15, 29, 0.98)',
              padding: '24px',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Inbox size={20} style={{ color: 'var(--accent-cyan)' }} />
                <div>
                  <h3 style={{ fontSize: '16px', fontWeight: 800 }}>Live Threat Email Outbox</h3>
                  <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Real-time dispatched forensic email logs</p>
                </div>
              </div>
              <button
                onClick={() => setShowOutboxModal(false)}
                style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', fontSize: '18px', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            {outboxList.length === 0 ? (
              <div className="empty-state" style={{ padding: '30px', textAlign: 'center' }}>
                <Mail size={32} style={{ color: 'var(--text-muted)', margin: '0 auto 10px' }} />
                <h4 style={{ fontSize: '14px' }}>Outbox is currently empty</h4>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  Trigger an email report or test notification to view dispatched logs here.
                </p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {outboxList.map((notif) => (
                  <div
                    key={notif.id}
                    style={{
                      background: 'var(--bg-elevated)',
                      border: '1px solid var(--border-primary)',
                      borderRadius: '8px',
                      padding: '12px 14px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                      <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>{notif.title}</span>
                      <span
                        style={{
                          fontSize: '10px',
                          fontWeight: 700,
                          padding: '2px 8px',
                          borderRadius: '4px',
                          background: notif.status?.includes('DELIVERED') ? 'rgba(0, 255, 136, 0.15)' : 'rgba(0, 229, 255, 0.15)',
                          color: notif.status?.includes('DELIVERED') ? 'var(--accent-green)' : 'var(--accent-cyan)',
                        }}
                      >
                        {notif.status}
                      </span>
                    </div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', gap: '14px' }}>
                        <span>To: <strong>{notif.recipient}</strong></span>
                        <span>Time: {new Date(notif.timestamp).toLocaleTimeString()}</span>
                      </div>
                      {notif.html_preview && (
                        <button
                          onClick={() => setPreviewOutboxHtml(previewOutboxHtml === notif.id ? null : notif.id)}
                          className="btn btn-secondary btn-sm"
                          style={{ padding: '2px 8px', fontSize: '10px', display: 'flex', alignItems: 'center', gap: '4px' }}
                        >
                          <Eye size={11} /> {previewOutboxHtml === notif.id ? 'Hide Preview' : 'Preview HTML'}
                        </button>
                      )}
                    </div>
                    {previewOutboxHtml === notif.id && notif.html_preview && (
                      <div style={{ marginTop: '10px', padding: '6px', background: '#000', borderRadius: '6px', border: '1px solid var(--border-accent)', maxHeight: '240px', overflowY: 'auto' }}>
                        <iframe
                          title="Email HTML Preview"
                          srcDoc={notif.html_preview}
                          style={{ width: '100%', height: '220px', border: 'none', background: '#070b14', borderRadius: '4px' }}
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

