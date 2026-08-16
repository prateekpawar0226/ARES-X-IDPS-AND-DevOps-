import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { UploadCloud, FileText, CheckCircle, AlertTriangle, Play, ShieldAlert, Cpu } from 'lucide-react';
import { pcapAPI } from '../services/api';


export default function PcapPage() {
  const [file, setFile] = useState<File | null>(null);
  const [analysisResult, setAnalysisResult] = useState<any | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const queryClient = useQueryClient();

  const uploadMutation = useMutation({
    mutationFn: (f: File) => pcapAPI.upload(f),
    onSuccess: (data) => {
      setAnalysisResult(data);
      setErrorMsg('');
      queryClient.invalidateQueries({ queryKey: ['alerts'] });
      queryClient.invalidateQueries({ queryKey: ['events'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] });
    },
    onError: (err: any) => {
      setErrorMsg(err.response?.data?.detail || 'Analysis pipeline failed. Please check file format.');
    },
  });

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const selected = e.dataTransfer.files[0];
      if (selected.name.endsWith('.pcap') || selected.name.endsWith('.pcapng') || selected.name.endsWith('.cap')) {
        setFile(selected);
        setErrorMsg('');
      } else {
        setErrorMsg('Invalid file format. Only .pcap, .pcapng, and .cap files are accepted.');
      }
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setErrorMsg('');
    }
  };

  const handleStartAnalysis = () => {
    if (!file) return;
    uploadMutation.mutate(file);
  };

  return (
    <div className="animate-in">
      <div className="page-header">
        <div>
          <h2>PCAP Lab & Offline Forensics</h2>
          <p className="page-header-sub">Isolated packet capture analysis with automated signature & behavioral heuristics</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <span className="badge badge-low">Max 50MB</span>
          <span className="badge badge-info">Sandbox Isolated</span>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: '24px' }}>
        {/* Upload Box */}
        <div className="card">
          <h3 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '14px' }}>Upload Capture File</h3>

          <div
            className={`upload-zone ${file ? 'active' : ''}`}
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            onClick={() => document.getElementById('pcap-input')?.click()}
          >
            <input
              id="pcap-input"
              type="file"
              accept=".pcap,.pcapng,.cap"
              style={{ display: 'none' }}
              onChange={handleFileSelect}
            />
            <UploadCloud size={42} style={{ color: file ? 'var(--accent-cyan)' : 'var(--text-muted)', margin: '0 auto 12px' }} />
            <div style={{ fontWeight: 600, fontSize: '14px', marginBottom: '4px' }}>
              {file ? file.name : 'Click to browse or drag & drop PCAP'}
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
              Supports Wireshark .pcap, .pcapng, and tcpdump captures
            </div>
          </div>

          {file && (
            <div style={{ marginTop: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', background: 'var(--bg-secondary)', borderRadius: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <FileText size={18} style={{ color: 'var(--accent-cyan)' }} />
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 600 }}>{file.name}</div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{(file.size / 1024 / 1024).toFixed(2)} MB</div>
                </div>
              </div>
              <button
                className="btn btn-primary btn-sm"
                onClick={handleStartAnalysis}
                disabled={uploadMutation.isPending}
              >
                <Play size={14} /> {uploadMutation.isPending ? 'Processing...' : 'Run Analysis'}
              </button>
            </div>
          )}

          {errorMsg && (
            <div className="login-error" style={{ marginTop: '14px' }}>
              <AlertTriangle size={14} style={{ display: 'inline', marginRight: '6px' }} />
              {errorMsg}
            </div>
          )}
        </div>

        {/* Security & Sandbox Info */}
        <div className="card">
          <h3 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '14px' }}>Forensic Processing Pipeline</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', gap: '12px', padding: '10px', background: 'var(--bg-secondary)', borderRadius: '8px' }}>
              <Cpu size={20} style={{ color: 'var(--accent-cyan)', flexShrink: 0, marginTop: '2px' }} />
              <div>
                <div style={{ fontSize: '13px', fontWeight: 600 }}>Non-Executable Ingestion</div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>PCAP bytes are parsed strictly as structured data buffers; no payload code is ever executed.</div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', padding: '10px', background: 'var(--bg-secondary)', borderRadius: '8px' }}>
              <ShieldAlert size={20} style={{ color: 'var(--severity-high)', flexShrink: 0, marginTop: '2px' }} />
              <div>
                <div style={{ fontSize: '13px', fontWeight: 600 }}>Signature & Anomaly Scanning</div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Packets are checked against Suricata signature sets and evaluated through the Isolation Forest anomaly detector.</div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', padding: '10px', background: 'var(--bg-secondary)', borderRadius: '8px' }}>
              <CheckCircle size={20} style={{ color: 'var(--accent-green)', flexShrink: 0, marginTop: '2px' }} />
              <div>
                <div style={{ fontSize: '13px', fontWeight: 600 }}>Automated Incident Correlation</div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Triggered detections are scored and automatically grouped into actionable incidents.</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Analysis Results */}
      {analysisResult && (
        <div className="card animate-in">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <CheckCircle size={22} style={{ color: 'var(--accent-green)' }} />
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: 700 }}>Analysis Completed</h3>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{analysisResult.filename}</span>
              </div>
            </div>
            <span className="badge badge-resolved">Completed</span>
          </div>

          <div className="kpi-grid" style={{ marginBottom: 0 }}>
            <div className="kpi-card cyan">
              <span className="kpi-card-label">Events Extracted</span>
              <div className="kpi-card-value cyan">{analysisResult.results?.events || 0}</div>
            </div>
            <div className="kpi-card red">
              <span className="kpi-card-label">Alerts Fired</span>
              <div className="kpi-card-value red">{analysisResult.results?.alerts || 0}</div>
            </div>
            <div className="kpi-card yellow">
              <span className="kpi-card-label">Correlated Incidents</span>
              <div className="kpi-card-value yellow">{analysisResult.results?.incidents || 0}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
