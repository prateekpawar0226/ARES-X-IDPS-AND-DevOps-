import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Laptop, Server, RefreshCw,
  Copy, Check, Download, Send, Globe, Radio,
  Sparkles, Layers, CheckCircle2, Trash2
} from 'lucide-react';
import { sensorAgentsAPI } from '../services/api';
import soundEngine from '../utils/soundEngine';

interface Agent {
  device_id: string;
  device_name: string;
  os_type: string;
  os_version: string;
  ip_address: string;
  agent_version: string;
  mode: string;
  status: string;
  last_heartbeat: string;
  packets_sent: number;
}

export default function ConnectDevicesPage() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'devices' | 'tools' | 'sandbox' | 'registry'>('devices');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Sandbox state
  const [sandboxSrcIp, setSandboxSrcIp] = useState('192.168.1.105');
  const [sandboxDestIp, setSandboxDestIp] = useState('10.0.1.50');
  const [sandboxProto, setSandboxProto] = useState('TCP');
  const [sandboxPort, setSandboxPort] = useState('22');
  const [sandboxPayload, setSandboxPayload] = useState('SSH-2.0-OpenSSH_8.9p1 Ubuntu failed authentication probe');
  const [isSendingSandbox, setIsSendingSandbox] = useState(false);
  const [sandboxResult, setSandboxResult] = useState<any | null>(null);

  // Quick Device Registration state
  const [newDeviceName, setNewDeviceName] = useState('');
  const [newDeviceOs, setNewDeviceOs] = useState('Windows');
  const [isRegistering, setIsRegistering] = useState(false);

  // Fetch Connected Agents
  const { data: agents = [], refetch: refetchAgents, isFetching: isAgentsFetching } = useQuery<Agent[]>({
    queryKey: ['connected-agents'],
    queryFn: sensorAgentsAPI.getAgents,
    refetchInterval: 8000,
  });

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    soundEngine.playSuccess();
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleRegisterDevice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDeviceName.trim()) return;
    setIsRegistering(true);
    soundEngine.playClick();
    try {
      const res = await sensorAgentsAPI.registerAgent({
        device_name: newDeviceName,
        os_type: newDeviceOs,
        ip_address: '192.168.1.' + Math.floor(Math.random() * 200 + 10),
        mode: 'live-sniff',
      });
      soundEngine.playSuccess();
      setNewDeviceName('');
      queryClient.invalidateQueries({ queryKey: ['connected-agents'] });
      window.dispatchEvent(
        new CustomEvent('ares-toast', {
          detail: {
            id: String(Date.now()),
            type: 'success',
            title: 'Device Registered',
            message: `Personal device '${res.device_id}' registered successfully!`,
          },
        })
      );
    } catch (err: any) {
      soundEngine.playAlert();
    } finally {
      setIsRegistering(false);
    }
  };

  const handleSendSandboxTelemetry = async () => {
    setIsSendingSandbox(true);
    soundEngine.playClick();
    try {
      const res = await sensorAgentsAPI.ingestLive({
        source_ip: sandboxSrcIp,
        destination_ip: sandboxDestIp,
        protocol: sandboxProto,
        destination_port: Number(sandboxPort),
        source_port: 54321,
        payload_summary: sandboxPayload,
        length: 128,
        device_id: 'sandbox-probe-tool',
      });
      setSandboxResult(res);
      soundEngine.playSuccess();
      queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] });
      queryClient.invalidateQueries({ queryKey: ['events'] });
      queryClient.invalidateQueries({ queryKey: ['alerts'] });
      window.dispatchEvent(
        new CustomEvent('ares-toast', {
          detail: {
            id: String(Date.now()),
            type: res.alerts_generated > 0 ? 'warning' : 'success',
            title: 'Live Telemetry Ingested',
            message: `Event processed! Alerts triggered: ${res.alerts_generated}`,
          },
        })
      );
    } catch (err: any) {
      soundEngine.playAlert();
      setSandboxResult({ error: err.message || 'Ingestion failed' });
    } finally {
      setIsSendingSandbox(false);
    }
  };

  const handleUnregisterDevice = async (deviceId: string, deviceName: string) => {
    soundEngine.playClick();
    try {
      await sensorAgentsAPI.unregisterAgent(deviceId);
      soundEngine.playSuccess();
      queryClient.invalidateQueries({ queryKey: ['connected-agents'] });
      window.dispatchEvent(
        new CustomEvent('ares-toast', {
          detail: {
            id: String(Date.now()),
            type: 'info',
            title: 'Device Unregistered',
            message: `Device '${deviceName}' (${deviceId}) has been disconnected and removed from registry.`,
          },
        })
      );
    } catch {
      soundEngine.playAlert();
    }
  };

  const currentServerUrl = typeof window !== 'undefined'
    ? (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
        ? 'http://127.0.0.1:8000/api'
        : `${window.location.origin}/api`)
    : 'https://ares-x-idps-and-devops.onrender.com/api';

  return (
    <div className="animate-in">
      {/* ─── Header & Operational Stats ─── */}
      <div className="page-header" style={{ marginBottom: '20px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <h2>Personal IDPS & Device Connectivity Hub</h2>
            <span style={{ fontSize: '10px', background: 'rgba(0, 255, 136, 0.15)', color: 'var(--accent-green)', padding: '2px 8px', borderRadius: '4px', fontWeight: 800 }}>
              100% FREE & SELF-HOSTED
            </span>
          </div>
          <p className="page-header-sub">
            Connect any laptop, server, home router, Raspberry Pi, or security tool into your personal ARES-X IDPS.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <a
            href={sensorAgentsAPI.getAgentDownloadUrl()}
            download="ares_sensor_agent.py"
            className="btn btn-primary btn-sm"
            style={{ gap: '6px' }}
          >
            <Download size={14} /> Download Python Agent
          </a>
          <button
            onClick={() => refetchAgents()}
            className="btn btn-secondary btn-sm"
            title="Refresh connected devices"
          >
            <RefreshCw size={14} className={isAgentsFetching ? 'spin' : ''} />
          </button>
        </div>
      </div>

      {/* ─── Live Hub Metrics Strip ─── */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '12px',
          marginBottom: '24px',
        }}
      >
        <div className="card" style={{ padding: '14px 18px', border: '1px solid var(--border-accent)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700 }}>CONNECTED SENSORS</span>
            <Radio size={16} style={{ color: 'var(--accent-cyan)' }} />
          </div>
          <div style={{ fontSize: '24px', fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)', marginTop: '4px' }}>
            {agents.length} Nodes
          </div>
          <span style={{ fontSize: '11px', color: 'var(--accent-green)' }}>Active Real-World Ingestion</span>
        </div>

        <div className="card" style={{ padding: '14px 18px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700 }}>COST & SUBSCRIPTIONS</span>
            <CheckCircle2 size={16} style={{ color: 'var(--accent-green)' }} />
          </div>
          <div style={{ fontSize: '24px', fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--accent-green)', marginTop: '4px' }}>
            $0.00 / Free
          </div>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>100% Local & Open Source</span>
        </div>

        <div className="card" style={{ padding: '14px 18px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700 }}>SUPPORTED OS</span>
            <Laptop size={16} style={{ color: 'var(--accent-purple)' }} />
          </div>
          <div style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)', marginTop: '8px' }}>
            Win • Linux • Mac • Pi • Docker
          </div>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Python 3 Standard Library</span>
        </div>

        <div className="card" style={{ padding: '14px 18px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700 }}>SUPPORTED TOOLS</span>
            <Layers size={16} style={{ color: 'var(--accent-orange)' }} />
          </div>
          <div style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)', marginTop: '8px' }}>
            Suricata • Zeek • Snort • Tshark
          </div>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Universal EVE & Webhook</span>
        </div>
      </div>

      {/* ─── Navigation Tabs ─── */}
      <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--border-primary)', paddingBottom: '12px', marginBottom: '20px', flexWrap: 'wrap' }}>
        {[
          { id: 'devices', label: '1. Connect Personal Devices', icon: Laptop },
          { id: 'tools', label: '2. Connect Real Security Tools', icon: Server },
          { id: 'sandbox', label: '3. Webhook & REST API Sandbox', icon: Globe },
          { id: 'registry', label: `4. Active Sensors Registry (${agents.length})`, icon: Radio },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              setActiveTab(tab.id as any);
              soundEngine.playClick();
            }}
            className={`btn btn-sm ${activeTab === tab.id ? 'btn-primary' : 'btn-secondary'}`}
            style={{ gap: '6px', fontSize: '11.5px', padding: '6px 12px' }}
          >
            <tab.icon size={13} />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* ─── TAB 1: CONNECT PERSONAL DEVICES ─── */}
      {activeTab === 'devices' && (
        <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="card" style={{ border: '1px solid var(--border-accent)', background: 'linear-gradient(135deg, rgba(10, 15, 29, 0.95), rgba(16, 26, 50, 0.95))' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '14px' }}>
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Sparkles size={18} style={{ color: 'var(--accent-cyan)' }} /> Quick Setup: Run the Free Python Sensor Agent
                </h3>
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px', maxWidth: '680px', lineHeight: 1.5 }}>
                  The agent requires only Python 3. It captures local network packets, analyzes open sockets, and streams threat telemetry to your personal ARES-X IDPS dashboard in real time.
                </p>
              </div>
              <a
                href={sensorAgentsAPI.getAgentDownloadUrl()}
                download="ares_sensor_agent.py"
                className="btn btn-primary"
                style={{ gap: '6px' }}
              >
                <Download size={15} /> Download ares_sensor_agent.py
              </a>
            </div>
          </div>

          {/* OS Quick Commands */}
          <div className="grid-2" style={{ gap: '16px' }}>
            {/* Windows */}
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--accent-cyan)' }}>🪟 Windows (PC / Laptop)</span>
                <button
                  onClick={() => handleCopy(`python scripts\\ares_sensor_agent.py --server ${currentServerUrl} --device-name "My-Windows-PC"`, 'win')}
                  className="btn btn-secondary btn-sm"
                  style={{ padding: '2px 8px', fontSize: '11px', gap: '4px' }}
                >
                  {copiedId === 'win' ? <Check size={12} /> : <Copy size={12} />}
                  <span>{copiedId === 'win' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '8px' }}>
                Open Command Prompt or PowerShell as Administrator and run:
              </p>
              <pre style={{ background: '#020307', padding: '12px', borderRadius: '8px', fontSize: '11px', color: 'var(--accent-green)', fontFamily: 'var(--font-mono)', overflowX: 'auto' }}>
                python scripts\ares_sensor_agent.py --server {currentServerUrl} --device-name "My-Windows-PC"
              </pre>
            </div>

            {/* Linux */}
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--accent-green)' }}>🐧 Linux (Ubuntu / Debian / Raspberry Pi)</span>
                <button
                  onClick={() => handleCopy(`sudo python3 scripts/ares_sensor_agent.py --server ${currentServerUrl} --mode live-sniff`, 'linux')}
                  className="btn btn-secondary btn-sm"
                  style={{ padding: '2px 8px', fontSize: '11px', gap: '4px' }}
                >
                  {copiedId === 'linux' ? <Check size={12} /> : <Copy size={12} />}
                  <span>{copiedId === 'linux' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '8px' }}>
                Run with sudo on your home server, homelab, or Pi:
              </p>
              <pre style={{ background: '#020307', padding: '12px', borderRadius: '8px', fontSize: '11px', color: 'var(--accent-green)', fontFamily: 'var(--font-mono)', overflowX: 'auto' }}>
                sudo python3 scripts/ares_sensor_agent.py --server {currentServerUrl} --mode live-sniff
              </pre>
            </div>

            {/* macOS */}
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--accent-purple)' }}>🍎 macOS (MacBook / Mac Mini)</span>
                <button
                  onClick={() => handleCopy(`sudo python3 scripts/ares_sensor_agent.py --server ${currentServerUrl} --device-name "MacBook-Air"`, 'mac')}
                  className="btn btn-secondary btn-sm"
                  style={{ padding: '2px 8px', fontSize: '11px', gap: '4px' }}
                >
                  {copiedId === 'mac' ? <Check size={12} /> : <Copy size={12} />}
                  <span>{copiedId === 'mac' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '8px' }}>
                Run in macOS Terminal to monitor Wi-Fi or Ethernet:
              </p>
              <pre style={{ background: '#020307', padding: '12px', borderRadius: '8px', fontSize: '11px', color: 'var(--accent-green)', fontFamily: 'var(--font-mono)', overflowX: 'auto' }}>
                sudo python3 scripts/ares_sensor_agent.py --server {currentServerUrl} --device-name "MacBook-Air"
              </pre>
            </div>

            {/* Docker Container */}
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--accent-orange)' }}>🐳 Docker Container (Zero-Install)</span>
                <button
                  onClick={() => handleCopy(`docker run -d --net=host -e SERVER_URL=${currentServerUrl} python:3.11-alpine python ares_sensor_agent.py`, 'docker')}
                  className="btn btn-secondary btn-sm"
                  style={{ padding: '2px 8px', fontSize: '11px', gap: '4px' }}
                >
                  {copiedId === 'docker' ? <Check size={12} /> : <Copy size={12} />}
                  <span>{copiedId === 'docker' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '8px' }}>
                Run sensor in isolated host-networked Docker container:
              </p>
              <pre style={{ background: '#020307', padding: '12px', borderRadius: '8px', fontSize: '11px', color: 'var(--accent-green)', fontFamily: 'var(--font-mono)', overflowX: 'auto' }}>
                docker run -d --net=host python:3.11-alpine python ares_sensor_agent.py --server {currentServerUrl}
              </pre>
            </div>
          </div>

          {/* Quick Register Device Form */}
          <div className="card">
            <h3 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '12px' }}>
              Register a New Personal Device
            </h3>
            <form onSubmit={handleRegisterDevice} style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <input
                className="input"
                style={{ flex: 1, minWidth: '220px' }}
                placeholder="Device Name (e.g. Living-Room-Laptop, Home-Router)"
                value={newDeviceName}
                onChange={(e) => setNewDeviceName(e.target.value)}
                required
              />
              <select
                className="input"
                style={{ width: '160px' }}
                value={newDeviceOs}
                onChange={(e) => setNewDeviceOs(e.target.value)}
              >
                <option value="Windows">Windows</option>
                <option value="Linux">Linux / Ubuntu</option>
                <option value="macOS">macOS</option>
                <option value="RaspberryPi">Raspberry Pi</option>
                <option value="Docker">Docker</option>
              </select>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isRegistering}
                style={{ gap: '6px' }}
              >
                <Laptop size={14} />
                <span>{isRegistering ? 'Registering...' : 'Register Device'}</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ─── TAB 2: CONNECT REAL SECURITY TOOLS ─── */}
      {activeTab === 'tools' && (
        <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Suricata Guide */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <h3 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--accent-cyan)' }}>
                1. Connect Suricata IDS (Free Signature Engine)
              </h3>
              <span className="badge badge-info">Built-in Adapter</span>
            </div>
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '10px' }}>
              Suricata outputs alerts to <code>/var/log/suricata/eve.json</code>. You can pipe alerts directly into ARES-X using the sensor agent:
            </p>
            <pre style={{ background: '#020307', padding: '12px', borderRadius: '8px', fontSize: '11px', color: 'var(--accent-green)', fontFamily: 'var(--font-mono)' }}>
              python scripts/ares_sensor_agent.py --server http://127.0.0.1:8000/api --mode tail-log --file /var/log/suricata/eve.json
            </pre>
          </div>

          {/* Zeek Guide */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <h3 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--accent-green)' }}>
                2. Connect Zeek (Bro) Network Security Monitor
              </h3>
              <span className="badge badge-info">Built-in Adapter</span>
            </div>
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '10px' }}>
              Zeek generates rich connection telemetry in <code>conn.log</code>. Stream it live into ARES-X:
            </p>
            <pre style={{ background: '#020307', padding: '12px', borderRadius: '8px', fontSize: '11px', color: 'var(--accent-green)', fontFamily: 'var(--font-mono)' }}>
              python scripts/ares_sensor_agent.py --server http://127.0.0.1:8000/api --mode tail-log --file /opt/zeek/logs/current/conn.log
            </pre>
          </div>

          {/* Wireshark / Tshark Guide */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <h3 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--accent-purple)' }}>
                3. Wireshark & Tshark Real-Time Live Capture
              </h3>
              <span className="badge badge-info">Free Packet Capture</span>
            </div>
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '10px' }}>
              Capture packets directly from your active interface and forward into ARES-X:
            </p>
            <pre style={{ background: '#020307', padding: '12px', borderRadius: '8px', fontSize: '11px', color: 'var(--accent-green)', fontFamily: 'var(--font-mono)' }}>
              tshark -i 1 -T json | python scripts/ares_sensor_agent.py --server http://127.0.0.1:8000/api
            </pre>
          </div>

          {/* Fail2ban & iptables Guide */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <h3 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--accent-orange)' }}>
                4. Fail2ban & Linux iptables Firewall Sync
              </h3>
              <span className="badge badge-info">Autonomous Blocking</span>
            </div>
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '10px' }}>
              When ARES-X detects a malicious IP, execute this webhook or cron script to ban the adversary at the OS firewall level for zero cost:
            </p>
            <pre style={{ background: '#020307', padding: '12px', borderRadius: '8px', fontSize: '11px', color: 'var(--accent-green)', fontFamily: 'var(--font-mono)' }}>
              sudo iptables -A INPUT -s &lt;MALICIOUS_IP&gt; -j DROP
            </pre>
          </div>
        </div>
      )}

      {/* ─── TAB 3: WEBHOOK & REST API SANDBOX ─── */}
      {activeTab === 'sandbox' && (
        <div className="animate-in grid-2" style={{ gap: '20px' }}>
          <div className="card">
            <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '6px' }}>
              Interactive Ingestion Sandbox
            </h3>
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '16px' }}>
              Simulate sending a network packet from an external tool or IoT device directly to <code>/api/ingest/live</code>:
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className="grid-2" style={{ gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Source IP (Attacker)</label>
                  <input
                    className="input"
                    value={sandboxSrcIp}
                    onChange={(e) => setSandboxSrcIp(e.target.value)}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Destination IP (Target Host)</label>
                  <input
                    className="input"
                    value={sandboxDestIp}
                    onChange={(e) => setSandboxDestIp(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid-2" style={{ gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Protocol</label>
                  <select
                    className="input"
                    value={sandboxProto}
                    onChange={(e) => setSandboxProto(e.target.value)}
                  >
                    <option value="TCP">TCP</option>
                    <option value="UDP">UDP</option>
                    <option value="ICMP">ICMP</option>
                    <option value="HTTP">HTTP</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Destination Port</label>
                  <input
                    className="input"
                    type="number"
                    value={sandboxPort}
                    onChange={(e) => setSandboxPort(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Payload Summary / Signature Indicator</label>
                <input
                  className="input"
                  value={sandboxPayload}
                  onChange={(e) => setSandboxPayload(e.target.value)}
                />
              </div>

              <button
                onClick={handleSendSandboxTelemetry}
                disabled={isSendingSandbox}
                className="btn btn-primary"
                style={{ gap: '6px', marginTop: '6px' }}
              >
                <Send size={14} />
                <span>{isSendingSandbox ? 'Ingesting...' : 'Send Live Telemetry Packet'}</span>
              </button>
            </div>
          </div>

          {/* Result & cURL sample */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <h3 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '6px' }}>
                cURL Webhook Command
              </h3>
              <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '10px' }}>
                You can send telemetry from any bash script or smart home device:
              </p>
              <pre style={{ background: '#020307', padding: '10px', borderRadius: '6px', fontSize: '11px', color: 'var(--accent-cyan)', fontFamily: 'var(--font-mono)', overflowX: 'auto' }}>
{`curl -X POST http://127.0.0.1:8000/api/ingest/live \\
  -H "Content-Type: application/json" \\
  -d '{"source_ip":"${sandboxSrcIp}","destination_ip":"${sandboxDestIp}","protocol":"${sandboxProto}","destination_port":${sandboxPort},"payload_summary":"${sandboxPayload}"}'`}
              </pre>
            </div>

            {sandboxResult && (
              <div style={{ marginTop: '16px', padding: '12px', background: 'var(--bg-elevated)', borderRadius: '8px', border: '1px solid var(--border-accent)' }}>
                <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--accent-green)', marginBottom: '4px' }}>
                  INGESTION RESPONSE (200 OK)
                </div>
                <pre style={{ fontSize: '11px', color: 'var(--text-primary)', fontFamily: 'var(--font-mono)', margin: 0 }}>
                  {JSON.stringify(sandboxResult, null, 2)}
                </pre>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ─── TAB 4: CONNECTED DEVICES REGISTRY ─── */}
      {activeTab === 'registry' && (
        <div className="animate-in card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div>
              <h3 style={{ fontSize: '15px', fontWeight: 700 }}>Live Registered Personal Devices & Sensors</h3>
              <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Devices actively streaming telemetry to your personal ARES-X IDPS</p>
            </div>
            <button className="btn btn-secondary btn-sm" onClick={() => refetchAgents()}>
              <RefreshCw size={13} className={isAgentsFetching ? 'spin' : ''} />
            </button>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Device / Hostname</th>
                  <th>Operating System</th>
                  <th>IP Address</th>
                  <th>Capture Mode</th>
                  <th>Packets Sent</th>
                  <th>Last Heartbeat</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {agents.map((ag) => (
                  <tr key={ag.device_id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Laptop size={15} style={{ color: 'var(--accent-cyan)' }} />
                        <strong style={{ color: 'var(--text-primary)', fontSize: '12px' }}>{ag.device_name}</strong>
                      </div>
                    </td>
                    <td style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{ag.os_type}</td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--accent-cyan)' }}>{ag.ip_address}</td>
                    <td>
                      <span style={{ fontSize: '10px', background: 'var(--bg-elevated)', padding: '2px 6px', borderRadius: '4px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                        {ag.mode}
                      </span>
                    </td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', fontWeight: 700 }}>{ag.packets_sent} pkts</td>
                    <td style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                      {new Date(ag.last_heartbeat).toLocaleTimeString()}
                    </td>
                    <td>
                      <span className="badge badge-low" style={{ background: 'rgba(0, 255, 136, 0.15)', color: 'var(--accent-green)' }}>
                        {ag.status}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        onClick={() => handleUnregisterDevice(ag.device_id, ag.device_name)}
                        className="btn btn-secondary btn-sm"
                        style={{ padding: '3px 8px', fontSize: '10.5px', color: 'var(--accent-red)', borderColor: 'rgba(255, 68, 68, 0.25)', gap: '4px' }}
                        title="Unregister & remove this device"
                      >
                        <Trash2 size={11} /> Unregister
                      </button>
                    </td>
                  </tr>
                ))}
                {agents.length === 0 && (
                  <tr>
                    <td colSpan={8} style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
                      No remote devices connected yet. Download and run <code>ares_sensor_agent.py</code> to connect your first device!
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
