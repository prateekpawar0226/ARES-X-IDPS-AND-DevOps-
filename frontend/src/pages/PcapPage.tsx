import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { 
  UploadCloud, FileText, CheckCircle, AlertTriangle, Play, ShieldAlert, 
  Database, Flame, Cpu, ShieldCheck, ArrowRight, RefreshCw, Layers, History
} from 'lucide-react';
import { datasetAPI } from '../services/api';
import soundEngine from '../utils/soundEngine';

export default function PcapPage() {
  const [activeTab, setActiveTab] = useState<'upload' | 'default' | 'history'>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [analysisResult, setAnalysisResult] = useState<any | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [loadingScenarioId, setLoadingScenarioId] = useState<string | null>(null);
  const [eventCount, setEventCount] = useState<number>(15);

  const queryClient = useQueryClient();

  // Fetch available default benchmark datasets
  const { data: scenarios, isLoading: loadingScenarios } = useQuery<any[]>({
    queryKey: ['dataset-scenarios'],
    queryFn: () => datasetAPI.getScenarios(),
  });

  // Fetch ingestion history
  const { data: history, refetch: refetchHistory } = useQuery<any[]>({
    queryKey: ['dataset-history'],
    queryFn: () => datasetAPI.getHistory(),
  });

  // Upload custom dataset mutation
  const uploadMutation = useMutation({
    mutationFn: (f: File) => datasetAPI.uploadCustom(f),
    onSuccess: (data) => {
      soundEngine.playSuccess();
      setAnalysisResult(data);
      setErrorMsg('');
      queryClient.invalidateQueries({ queryKey: ['alerts'] });
      queryClient.invalidateQueries({ queryKey: ['events'] });
      queryClient.invalidateQueries({ queryKey: ['incidents'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] });
      queryClient.invalidateQueries({ queryKey: ['dataset-history'] });
    },
    onError: (err: any) => {
      soundEngine.playAlert();
      setErrorMsg(err.response?.data?.detail || 'Dataset analysis failed. Please verify file formatting.');
    },
  });

  // Load default curated dataset mutation
  const defaultMutation = useMutation({
    mutationFn: ({ scenarioId, count }: { scenarioId: string; count: number }) => 
      datasetAPI.loadDefault(scenarioId, count),
    onMutate: ({ scenarioId }) => {
      setLoadingScenarioId(scenarioId);
    },
    onSuccess: (data) => {
      soundEngine.playSuccess();
      setAnalysisResult(data);
      setErrorMsg('');
      setLoadingScenarioId(null);
      queryClient.invalidateQueries({ queryKey: ['alerts'] });
      queryClient.invalidateQueries({ queryKey: ['events'] });
      queryClient.invalidateQueries({ queryKey: ['incidents'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] });
      queryClient.invalidateQueries({ queryKey: ['dataset-history'] });
    },
    onError: (err: any) => {
      soundEngine.playAlert();
      setLoadingScenarioId(null);
      setErrorMsg(err.response?.data?.detail || 'Failed to load benchmark dataset.');
    },
  });

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const selected = e.dataTransfer.files[0];
      setFile(selected);
      setErrorMsg('');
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
    soundEngine.playClick();
    uploadMutation.mutate(file);
  };

  const handleLoadDefault = (scenarioId: string) => {
    soundEngine.playClick();
    defaultMutation.mutate({ scenarioId, count: eventCount });
  };

  return (
    <div className="animate-in">
      <div className="page-header">
        <div>
          <h2>Dataset & Forensics Ingestion Hub</h2>
          <p className="page-header-sub">
            Ingest custom threat datasets (CSV, JSON, PCAP, LOGs) or execute pre-configured benchmark attack scenarios
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <span className="badge badge-low">Multi-Format Ingestion</span>
          <span className="badge badge-info">Automated MITRE Mapping</span>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', borderBottom: '1px solid var(--border-primary)', paddingBottom: '12px' }}>
        <button
          className={`btn ${activeTab === 'upload' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
          onClick={() => { soundEngine.playClick(); setActiveTab('upload'); }}
          style={{ gap: '8px' }}
        >
          <UploadCloud size={15} /> Upload Custom Dataset
        </button>
        <button
          className={`btn ${activeTab === 'default' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
          onClick={() => { soundEngine.playClick(); setActiveTab('default'); }}
          style={{ gap: '8px' }}
        >
          <Database size={15} /> Default Benchmark Datasets
        </button>
        <button
          className={`btn ${activeTab === 'history' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
          onClick={() => { soundEngine.playClick(); setActiveTab('history'); refetchHistory(); }}
          style={{ gap: '8px' }}
        >
          <History size={15} /> Ingestion History ({history?.length || 0})
        </button>
      </div>

      {/* ─── TAB 1: Custom Dataset Upload ─── */}
      {activeTab === 'upload' && (
        <div className="grid-2" style={{ marginBottom: '24px' }}>
          {/* Upload Box */}
          <div className="card">
            <h3 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '14px' }}>Upload Any Security Dataset</h3>

            <div
              className={`upload-zone ${file ? 'active' : ''}`}
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              onClick={() => document.getElementById('dataset-input')?.click()}
              style={{ padding: '36px 20px', border: '2px dashed var(--border-primary)', borderRadius: '10px', cursor: 'pointer', textAlign: 'center' }}
            >
              <input
                id="dataset-input"
                type="file"
                accept=".csv,.tsv,.json,.jsonl,.pcap,.pcapng,.cap,.log,.txt"
                style={{ display: 'none' }}
                onChange={handleFileSelect}
              />
              <UploadCloud size={46} style={{ color: file ? 'var(--role-accent)' : 'var(--text-muted)', margin: '0 auto 12px' }} />
              <div style={{ fontWeight: 700, fontSize: '14px', marginBottom: '6px', color: 'var(--text-primary)' }}>
                {file ? file.name : 'Click to browse or drag & drop any dataset'}
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', maxWidth: '380px', margin: '0 auto' }}>
                Supports <strong>CSV, TSV, JSON, JSONL</strong> (NSL-KDD, CIC-IDS), <strong>PCAP, PCAPNG</strong> (Wireshark), and <strong>Suricata/Zeek LOGs</strong>
              </div>
            </div>

            {file && (
              <div style={{ marginTop: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', background: 'var(--bg-secondary)', borderRadius: '8px', border: '1px solid var(--border-primary)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <FileText size={20} style={{ color: 'var(--role-accent)' }} />
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>{file.name}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                      {(file.size / 1024).toFixed(1)} KB • Auto-column detection ready
                    </div>
                  </div>
                </div>
                <button
                  className="btn btn-primary btn-sm"
                  onClick={handleStartAnalysis}
                  disabled={uploadMutation.isPending}
                >
                  <Play size={14} /> {uploadMutation.isPending ? 'Ingesting...' : 'Run IDPS Analysis'}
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

          {/* Forensic Pipeline Details */}
          <div className="card">
            <h3 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '14px' }}>Intelligent Normalization Pipeline</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', gap: '12px', padding: '12px', background: 'var(--bg-secondary)', borderRadius: '8px', border: '1px solid var(--border-primary)' }}>
                <Layers size={20} style={{ color: 'var(--accent-cyan)', flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 600 }}>Universal Schema Normalization</div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                    Auto-maps diverse column structures (e.g. <code>src_ip</code>, <code>IPV4_SRC_ADDR</code>, <code>Proto</code>, <code>Label</code>, <code>Severity</code>) to standard SOC event objects.
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', padding: '12px', background: 'var(--bg-secondary)', borderRadius: '8px', border: '1px solid var(--border-primary)' }}>
                <ShieldAlert size={20} style={{ color: 'var(--severity-high)', flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 600 }}>Dual Engine Scanning (Signature + ML)</div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                    Evaluates ingested rows against Suricata rule signatures and computes Isolation Forest behavioral anomaly scores.
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', padding: '12px', background: 'var(--bg-secondary)', borderRadius: '8px', border: '1px solid var(--border-primary)' }}>
                <CheckCircle size={20} style={{ color: 'var(--accent-green)', flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 600 }}>Automated SOC Incident Clustering</div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                    Clusters triggered alerts into correlated incidents and links them directly to the MITRE ATT&CK matrix.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─── TAB 2: Default Curated Benchmark Datasets ─── */}
      {activeTab === 'default' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', background: 'var(--bg-secondary)', padding: '12px 18px', borderRadius: '10px', border: '1px solid var(--border-primary)' }}>
            <div>
              <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>Default Dataset Simulation Mode</div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Select an enterprise benchmark scenario to generate high-fidelity telemetry on demand</div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Events count:</span>
              <select
                className="form-control"
                style={{ width: '100px', fontSize: '12px', padding: '4px 8px' }}
                value={eventCount}
                onChange={(e) => setEventCount(Number(e.target.value))}
              >
                <option value={10}>10 Events</option>
                <option value={15}>15 Events</option>
                <option value={25}>25 Events</option>
                <option value={50}>50 Events</option>
              </select>
            </div>
          </div>

          {loadingScenarios ? (
            <div className="loading-center"><div className="loading-spinner" /></div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '16px', marginBottom: '24px' }}>
              {(scenarios || []).map((sc: any) => {
                const isLoadingThis = loadingScenarioId === sc.id;
                return (
                  <div
                    key={sc.id}
                    className="card"
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      border: sc.severity === 'CRITICAL' ? '1px solid rgba(255, 23, 68, 0.4)' : '1px solid var(--border-primary)',
                      background: 'rgba(6, 10, 20, 0.9)',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                        <span className={`badge badge-${sc.severity?.toLowerCase() || 'info'}`}>{sc.severity}</span>
                        <span style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>{sc.category}</span>
                      </div>

                      <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '8px', lineHeight: 1.4 }}>
                        {sc.title}
                      </h4>
                      <p style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: 1.5, marginBottom: '14px' }}>
                        {sc.description}
                      </p>

                      {/* MITRE Tactics Tags */}
                      {sc.mitre_tactics && sc.mitre_tactics.length > 0 && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '16px' }}>
                          {sc.mitre_tactics.map((t: string) => (
                            <span key={t} style={{ fontSize: '9px', padding: '2px 6px', background: 'var(--bg-secondary)', borderRadius: '4px', border: '1px solid var(--border-primary)', color: 'var(--role-accent)' }}>
                              {t}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <button
                      className="btn btn-primary btn-sm"
                      style={{ width: '100%', justifyContent: 'center', gap: '6px' }}
                      onClick={() => handleLoadDefault(sc.id)}
                      disabled={defaultMutation.isPending}
                    >
                      {isLoadingThis ? (
                        <>
                          <RefreshCw size={13} className="animate-spin" /> Ingesting Scenario...
                        </>
                      ) : (
                        <>
                          <Play size={13} /> Load {sc.title.split(' ')[0]} Dataset
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ─── TAB 3: Ingestion History ─── */}
      {activeTab === 'history' && (
        <div className="card" style={{ marginBottom: '24px' }}>
          <h3 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '14px' }}>Dataset Ingestion Log</h3>
          {(!history || history.length === 0) ? (
            <div style={{ textAlign: 'center', padding: '36px', color: 'var(--text-muted)', fontSize: '13px' }}>
              No custom datasets or default benchmark scenarios have been loaded in this session yet.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {history.map((h: any) => (
                <div
                  key={h.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '12px 16px',
                    background: 'var(--bg-secondary)',
                    borderRadius: '8px',
                    border: '1px solid var(--border-primary)',
                  }}
                >
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>{h.name}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                      {h.type} • Loaded by <strong>{h.loaded_by}</strong> • {new Date(h.timestamp).toLocaleTimeString()}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <span style={{ fontSize: '11px', color: 'var(--accent-cyan)' }}>
                      <strong>{h.events}</strong> events
                    </span>
                    <span style={{ fontSize: '11px', color: 'var(--severity-high)' }}>
                      <strong>{h.alerts}</strong> alerts
                    </span>
                    <span style={{ fontSize: '11px', color: 'var(--severity-critical)' }}>
                      <strong>{h.incidents}</strong> incidents
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ─── Ingestion Results Summary Banner ─── */}
      {analysisResult && (
        <div className="card animate-in" style={{ border: '1px solid var(--role-accent)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <CheckCircle size={24} style={{ color: 'var(--accent-green)' }} />
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>Dataset Successfully Ingested & Analyzed</h3>
                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  {analysisResult.filename || analysisResult.scenario} • {analysisResult.dataset_type}
                </span>
              </div>
            </div>
            <span className="badge badge-resolved">Live Ingested</span>
          </div>

          <div className="kpi-grid" style={{ marginBottom: '16px' }}>
            <div className="kpi-card cyan">
              <span className="kpi-card-label">Events Ingested</span>
              <div className="kpi-card-value cyan">{analysisResult.events_ingested || analysisResult.results?.events || 0}</div>
            </div>
            <div className="kpi-card red">
              <span className="kpi-card-label">Threat Alerts Fired</span>
              <div className="kpi-card-value red">{analysisResult.alerts_triggered || analysisResult.results?.alerts || 0}</div>
            </div>
            <div className="kpi-card yellow">
              <span className="kpi-card-label">Correlated Incidents</span>
              <div className="kpi-card-value yellow">{analysisResult.incidents_correlated || analysisResult.results?.incidents || 0}</div>
            </div>
          </div>

          {/* Top Threat Signatures Detected */}
          {analysisResult.top_threats && analysisResult.top_threats.length > 0 && (
            <div style={{ marginTop: '12px', padding: '12px', background: 'var(--bg-secondary)', borderRadius: '8px', border: '1px solid var(--border-primary)' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '6px' }}>
                Key Threat Signatures Detected
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {analysisResult.top_threats.map((t: string) => (
                  <span key={t} className="badge badge-high" style={{ fontSize: '11px' }}>
                    {t}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
