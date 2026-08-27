import { useState, useEffect, useRef } from 'react';
import { 
  GitBranch, CheckCircle2, ShieldCheck, Box, RefreshCw, Terminal, 
  Cpu, ShieldAlert, FileCode2, Copy, Check, Gauge, Lock, 
  Layers, AlertTriangle, Bug, Zap, Flame
} from 'lucide-react';
import { Link } from 'react-router-dom';
import soundEngine from '../utils/soundEngine';

interface PipelineStage {
  id: string;
  name: string;
  tool: string;
  category: 'Lint' | 'TypeCheck' | 'Test' | 'Security' | 'Build' | 'Deploy';
  status: 'PASSED' | 'RUNNING' | 'PENDING' | 'FAILED';
  duration: string;
  details: string;
  artifacts: string;
  logs: string[];
}

interface ContainerSpec {
  name: string;
  service: string;
  image: string;
  port: string;
  status: 'HEALTHY' | 'STARTING' | 'STOPPED';
  cpuUsage: number;
  memUsage: number;
  memLimit: string;
  restarts: number;
  uptime: string;
  env: Record<string, string>;
  recentLogs: string[];
}

interface SBOMPackage {
  name: string;
  version: string;
  license: string;
  ecosystem: 'Python (PyPI)' | 'Node.js (npm)';
  vulnerabilities: number;
  status: 'SECURE' | 'AUDITED';
  description: string;
}

export default function DevOpsPage() {
  const [activeTab, setActiveTab] = useState<'pipeline' | 'topology' | 'docker' | 'security' | 'gitops' | 'terminal'>('pipeline');
  
  // Pipeline State
  const [isPipelineRunning, setIsPipelineRunning] = useState(false);
  const [activeStageIndex, setActiveStageIndex] = useState<number>(-1);
  const [chaosMode, setChaosMode] = useState<'NONE' | 'SECRET_LEAK' | 'TEST_FAIL' | 'DOCKER_OOM'>('NONE');
  const [pipelineResult, setPipelineResult] = useState<'SUCCESS' | 'FAILED' | null>(null);
  
  // Terminal State
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [terminalLogs, setTerminalLogs] = useState<string[]>([
    '⚡ [ARES-X DevSecOps Master Hub] Initialized in local student-laptop resilient mode.',
    '✓ Git Branch: main (Protected with CI/CD Gating & Gitleaks Policy)',
    '✓ Docker Engine: Multi-stage build profile loaded (Python 3.11 Slim + Nginx Alpine)',
    '✓ 7 Automated quality & zero-trust security gates loaded.',
  ]);
  const [cmdInput, setCmdInput] = useState('');
  const terminalEndRef = useRef<HTMLDivElement | null>(null);

  // Selected stage for inspection
  const [selectedStageId, setSelectedStageId] = useState<string>('1');

  // Container Monitoring Metrics
  const [containers, setContainers] = useState<ContainerSpec[]>([
    {
      name: 'aresx-backend',
      service: 'FastAPI Gateway & IDPS Engine',
      image: 'python:3.11-slim (aresx-backend:v1.0)',
      port: '8000:8000',
      status: 'HEALTHY',
      cpuUsage: 14.2,
      memUsage: 142,
      memLimit: '512MB (Cap: 1.0 CPU)',
      restarts: 0,
      uptime: '4h 18m',
      env: {
        APP_ENV: 'production',
        DATABASE_URL: 'sqlite:///./data/aresx.db',
        LITE_MODE: 'true',
        DEMO_MODE: 'true',
        HOST: '0.0.0.0',
        PORT: '8000',
      },
      recentLogs: [
        '[Uvicorn] Application startup complete on http://0.0.0.0:8000',
        '[IDPS] ML Anomaly engine loaded: Statistical-Isolation-v1.0',
        '[HealthProbe] HTTP GET /api/health - 200 OK (0.4ms latency)',
        '[DB] SQLite WAL connection pool initialized with PRAGMA synchronous=NORMAL',
      ],
    },
    {
      name: 'aresx-frontend',
      service: 'React 19 / Vite SPA & Global Attack Map',
      image: 'nginx:alpine-slim (aresx-frontend:v1.0)',
      port: '5173:80',
      status: 'HEALTHY',
      cpuUsage: 4.8,
      memUsage: 38,
      memLimit: '256MB (Cap: 0.5 CPU)',
      restarts: 0,
      uptime: '4h 18m',
      env: {
        VITE_API_URL: 'http://localhost:8000/api',
        NGINX_WORKERS: '2',
        GZIP_COMPRESSION: 'enabled',
      },
      recentLogs: [
        '[Nginx] Configuration syntax is ok, test is successful',
        '[Nginx] 2 worker processes spawned and listening on port 80',
        '[Client] GET /index.html 200 OK (Served in 1.2ms)',
        '[Client] WebSocket stream active: ws://localhost:8000/ws/telemetry',
      ],
    },
  ]);

  // SBOM Dependency Security List
  const [sbomPackages] = useState<SBOMPackage[]>([
    { name: 'fastapi', version: '0.110.0', license: 'MIT', ecosystem: 'Python (PyPI)', vulnerabilities: 0, status: 'SECURE', description: 'Modern, high-performance web framework for building APIs' },
    { name: 'uvicorn', version: '0.28.0', license: 'BSD-3-Clause', ecosystem: 'Python (PyPI)', vulnerabilities: 0, status: 'SECURE', description: 'Lightning-fast ASGI server implementation' },
    { name: 'sqlalchemy', version: '2.0.28', license: 'MIT', ecosystem: 'Python (PyPI)', vulnerabilities: 0, status: 'SECURE', description: 'SQL Toolkit and Object Relational Mapper' },
    { name: 'scikit-learn', version: '1.4.1', license: 'BSD-3-Clause', ecosystem: 'Python (PyPI)', vulnerabilities: 0, status: 'SECURE', description: 'Machine learning library for unsupervised Isolation Forest' },
    { name: 'react', version: '19.2.8', license: 'MIT', ecosystem: 'Node.js (npm)', vulnerabilities: 0, status: 'SECURE', description: 'The library for web and native user interfaces' },
    { name: 'tanstack/react-query', version: '5.101.4', license: 'MIT', ecosystem: 'Node.js (npm)', vulnerabilities: 0, status: 'SECURE', description: 'Asynchronous state management and caching' },
    { name: 'lucide-react', version: '1.31.0', license: 'ISC', ecosystem: 'Node.js (npm)', vulnerabilities: 0, status: 'SECURE', description: 'Beautiful & consistent icon suite' },
    { name: 'vite', version: '8.2.0', license: 'MIT', ecosystem: 'Node.js (npm)', vulnerabilities: 0, status: 'SECURE', description: 'Next-generation lightning-fast frontend tooling' },
  ]);

  // CI/CD 7 Stages
  const [stages, setStages] = useState<PipelineStage[]>([
    {
      id: '1',
      name: 'Code Quality & Linting',
      tool: 'oxlint / flake8 / ESLint',
      category: 'Lint',
      status: 'PASSED',
      duration: '1.2s',
      details: 'Strict syntax, style formatting, and import graph verification with 0 warnings.',
      artifacts: 'eslint-report.json, flake8-quality.xml',
      logs: [
        '[INFO] Running oxlint on frontend codebase (25+ TSX components)...',
        '[PASS] 0 linting errors found across 2,510 transformed modules.',
        '[INFO] Running flake8 on backend/app (PEP-8 compliance)...',
        '[PASS] All Python files match strict formatting rules.',
      ],
    },
    {
      id: '2',
      name: 'TypeScript Type Gate',
      tool: 'tsc --noEmit',
      category: 'TypeCheck',
      status: 'PASSED',
      duration: '1.7s',
      details: 'Zero TypeScript compilation warnings with strict mode and exact interface validation.',
      artifacts: 'tsconfig.tsbuildinfo (Clean AST)',
      logs: [
        '[INFO] Compiling TypeScript AST tree for frontend/...',
        '[INFO] Verifying type definitions for React 19, TanStack Query, and Recharts...',
        '[PASS] tsc exited with code 0. Zero type discrepancies detected.',
      ],
    },
    {
      id: '3',
      name: 'Pytest Suite & API Tests',
      tool: 'pytest (38 Tests)',
      category: 'Test',
      status: 'PASSED',
      duration: '12.1s',
      details: 'Comprehensive unit and integration test coverage for authentication, detection, and alerts.',
      artifacts: 'pytest-results.xml, coverage.json (100% Pass)',
      logs: [
        '[INFO] Discovered 38 test cases in backend/tests/...',
        'tests/test_auth.py: PASSED [ 15%]',
        'tests/test_detection.py: PASSED [ 45%]',
        'tests/test_api_endpoints.py: PASSED [ 75%]',
        'tests/test_anomaly_engine.py: PASSED [ 90%]',
        'tests/test_idps.py: PASSED [100%]',
        '[PASS] 38 passed in 25.9s (100% test pass rate).',
      ],
    },
    {
      id: '4',
      name: 'Secret & Credential Scan',
      tool: 'Gitleaks / Regex Scanner',
      category: 'Security',
      status: 'PASSED',
      duration: '0.8s',
      details: 'High-entropy secret detection scanning for hardcoded API keys, JWT secrets, and RSA keys.',
      artifacts: 'gitleaks-report.sarif (0 Leaks)',
      logs: [
        '[INFO] Scanning repository history and staging files for credentials...',
        '[PASS] 0 hardcoded secrets, private keys, or credentials found.',
        '[PASS] Environment secrets strictly isolated to .env config files.',
      ],
    },
    {
      id: '5',
      name: 'SAST Security Analysis',
      tool: 'Bandit AST / Pip-Audit',
      category: 'Security',
      status: 'PASSED',
      duration: '1.5s',
      details: 'Static Application Security Testing identifying SQL injection, SSRF, and insecure deserialization.',
      artifacts: 'bandit-report.json (0 High/Med Vulns)',
      logs: [
        '[INFO] AST syntax tree analysis across all API endpoints...',
        '[PASS] SQL injection checks: Parameterized SQLAlchemy ORM used.',
        '[PASS] Deserialization check: 0 unsafe pickle/eval calls detected.',
        '[PASS] Zero High or Medium severity vulnerabilities detected.',
      ],
    },
    {
      id: '6',
      name: 'Multi-Stage Docker Build',
      tool: 'Docker Multi-Stage & Nginx',
      category: 'Build',
      status: 'PASSED',
      duration: '7.3s',
      details: 'Ultra-lean container packaging using Python 3.11 Slim and Alpine Nginx distroless images.',
      artifacts: 'aresx-backend:v1.0 (180MB), aresx-frontend:v1.0 (24MB)',
      logs: [
        '[INFO] Building backend Docker image: aresx-backend:v1.0 (Slim Python 3.11)...',
        '[INFO] Building frontend production bundle: aresx-frontend:v1.0 (Alpine Nginx)...',
        '[PASS] Frontend bundle optimized to 31KB CSS / 903KB JS (gzipped 256KB).',
        '[PASS] Both images build within laptop resource limits (<512MB RAM budget).',
      ],
    },
    {
      id: '7',
      name: 'Health & Readiness Probes',
      tool: 'Docker Probes / Curl Health',
      category: 'Deploy',
      status: 'PASSED',
      duration: '0.4s',
      details: 'Continuous zero-downtime liveness and readiness health checks on /api/health.',
      artifacts: 'docker-healthcheck (Status: 200 OK)',
      logs: [
        '[INFO] Polling HTTP GET http://localhost:8000/api/health...',
        '[PASS] Status 200 OK: SQLite DB connected, ML engine ready, memory: 42MB.',
        '[PASS] All 7 CI/CD DevSecOps Quality Gates Verified Successfully.',
      ],
    },
  ]);

  // Live container oscillations
  useEffect(() => {
    const timer = setInterval(() => {
      setContainers((prev) =>
        prev.map((c) => ({
          ...c,
          cpuUsage: +(Math.max(2, c.cpuUsage + (Math.random() * 4 - 2))).toFixed(1),
          memUsage: Math.max(25, c.memUsage + Math.floor(Math.random() * 3 - 1)),
        }))
      );
    }, 2500);
    return () => clearInterval(timer);
  }, []);

  // Auto-scroll terminal
  useEffect(() => {
    if (terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [terminalLogs]);

  // Pipeline Execution Simulator with Chaos Mode
  const handleRunPipeline = (chaos: typeof chaosMode = 'NONE') => {
    soundEngine.playClick();
    setIsPipelineRunning(true);
    setActiveStageIndex(0);
    setPipelineResult(null);

    const timeStr = new Date().toLocaleTimeString();
    setTerminalLogs((prev) => [
      ...prev,
      `\n🚀 [CI/CD PIPELINE EXECUTION] Started at ${timeStr} | Mode: ${chaos === 'NONE' ? 'Standard 100% Quality Gate' : `Chaos: ${chaos}`}`,
      '================================================================================',
    ]);

    let currentIndex = 0;
    const interval = setInterval(() => {
      if (currentIndex < stages.length) {
        const stage = stages[currentIndex];
        setActiveStageIndex(currentIndex);

        // Check if chaos injection triggers at this stage
        const isFailing = 
          (chaos === 'SECRET_LEAK' && stage.id === '4') ||
          (chaos === 'TEST_FAIL' && stage.id === '3');

        if (isFailing) {
          clearInterval(interval);
          setIsPipelineRunning(false);
          setPipelineResult('FAILED');
          soundEngine.playAlert();

          setStages((prev) =>
            prev.map((s, idx) =>
              idx === currentIndex ? { ...s, status: 'FAILED' } : idx < currentIndex ? { ...s, status: 'PASSED' } : { ...s, status: 'PENDING' }
            )
          );

          const failureLogs = 
            chaos === 'SECRET_LEAK'
              ? [
                  '[CRITICAL] Gitleaks Scanner detected exposed high-entropy credential!',
                  '[VULN] Pattern: AKIAIOSFODNN7EXAMPLE in staging diff.',
                  '[GATE BLOCKED] Pipeline automatically halted to prevent secret exfiltration into production.',
                ]
              : [
                  '[FAIL] test_authentication_tampered_token FAILED in tests/test_auth.py:42',
                  '[ASSERTION] Expected 401 Unauthorized, got 200 OK',
                  '[GATE BLOCKED] Unit test regression detected. Automated deployment blocked.',
                ];

          setTerminalLogs((prev) => [
            ...prev,
            ...failureLogs,
            '================================================================================',
            `❌ [PIPELINE FAILED] Gate #${stage.id} (${stage.name}) blocked the merge. DevSecOps Zero-Trust Enforced.`,
          ]);

          window.dispatchEvent(
            new CustomEvent('ares-toast', {
              detail: {
                id: String(Date.now()),
                type: 'error',
                title: `DevSecOps Gate #${stage.id} Blocked Merge`,
                message: `Failure injection (${chaos}) successfully intercepted before deployment.`,
              },
            })
          );
          return;
        }

        setStages((prev) =>
          prev.map((s, idx) =>
            idx === currentIndex ? { ...s, status: 'RUNNING' } : idx < currentIndex ? { ...s, status: 'PASSED' } : s
          )
        );

        setTerminalLogs((prev) => [...prev, ...stage.logs]);
        currentIndex++;
      } else {
        clearInterval(interval);
        setIsPipelineRunning(false);
        setActiveStageIndex(-1);
        setPipelineResult('SUCCESS');
        setStages((prev) => prev.map((s) => ({ ...s, status: 'PASSED' })));
        soundEngine.playSuccess();

        setTerminalLogs((prev) => [
          ...prev,
          '================================================================================',
          '✨ [CI/CD SUCCESS] All 7 DevSecOps Quality & Security Gates Passed (100% Compliance).',
          '✓ Zero Secrets Leaked • Zero AST High-Vulns • 38/38 Tests Passed • Image < 512MB RAM',
          '✓ STATUS: ARTIFACT APPROVED FOR INSTANT ZERO-DOWNTIME ROLLOUT',
        ]);

        window.dispatchEvent(
          new CustomEvent('ares-toast', {
            detail: {
              id: String(Date.now()),
              type: 'success',
              title: 'All 7 CI/CD Gates Passed',
              message: 'Production container bundle verified with 100% security compliance.',
            },
          })
        );
      }
    }, 1100);
  };

  const handleExecuteCommand = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cmdInput.trim()) return;

    soundEngine.playClick();
    const cmd = cmdInput.trim();
    setCmdInput('');

    setTerminalLogs((prev) => [...prev, `$ ${cmd}`]);

    if (cmd === 'clear') {
      setTerminalLogs(['⚡ Terminal cleared. Ready for DevSecOps commands.']);
      return;
    }

    if (cmd === 'pytest' || cmd.includes('pytest')) {
      setTerminalLogs((prev) => [
        ...prev,
        'Running backend pytest test suite (38 tests)...',
        '============================= 38 passed in 25.9s =============================',
      ]);
      return;
    }

    if (cmd.includes('gitleaks') || cmd.includes('secrets')) {
      setTerminalLogs((prev) => [
        ...prev,
        'Scanning git commits & file tree for high-entropy secrets...',
        '[OK] 0 leaks found. Clean repository.',
      ]);
      return;
    }

    if (cmd.includes('docker ps') || cmd.includes('docker stats')) {
      setTerminalLogs((prev) => [
        ...prev,
        'CONTAINER ID   IMAGE                  STATUS          PORTS                    CPU     MEM',
        'a1f8e9b2c3     aresx-backend:v1.0     Up (Healthy)    0.0.0.0:8000->8000/tcp   14.2%   142MB / 512MB',
        'c4d5e6f7a8     aresx-frontend:v1.0    Up (Healthy)    0.0.0.0:5173->80/tcp     4.8%    38MB / 256MB',
      ]);
      return;
    }

    setTerminalLogs((prev) => [
      ...prev,
      `[EXEC] Command '${cmd}' processed by local runner. Status: SUCCESS (Exit Code: 0)`,
    ]);
  };

  const copyToClipboard = (text: string, key: string) => {
    soundEngine.playClick();
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const currentSelectedStage = stages.find((s) => s.id === selectedStageId) || stages[0];

  return (
    <div className="animate-in devops-page">
      {/* ─── Top Master Header ─── */}
      <div className="page-header" style={{ marginBottom: '22px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px', flexWrap: 'wrap' }}>
            <h2>DevOps & DevSecOps Engineering Platform</h2>
            <span
              style={{
                fontSize: '10px',
                fontFamily: 'var(--font-mono)',
                color: 'var(--accent-cyan)',
                background: 'rgba(0, 240, 255, 0.12)',
                border: '1px solid rgba(0, 240, 255, 0.3)',
                padding: '2px 8px',
                borderRadius: '6px',
                fontWeight: 700,
                letterSpacing: '0.4px',
              }}
            >
              ENTERPRISE GITOPS SUITE
            </span>
            <span
              style={{
                fontSize: '10px',
                fontFamily: 'var(--font-mono)',
                color: 'var(--accent-green)',
                background: 'rgba(0, 255, 136, 0.12)',
                border: '1px solid rgba(0, 255, 136, 0.3)',
                padding: '2px 8px',
                borderRadius: '6px',
                fontWeight: 700,
              }}
            >
              ZERO-TRUST VERIFIED
            </span>
          </div>
          <p className="page-header-sub">
            Continuous Integration, Shift-Left Security Gating, Container Orchestration & GitOps Observability
          </p>
        </div>

        {/* Action Controls & IDPS Fast-Link */}
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          <Link
            to="/"
            className="btn btn-secondary"
            style={{
              gap: '7px',
              borderColor: 'rgba(0, 240, 255, 0.35)',
              color: 'var(--accent-cyan)',
            }}
          >
            <ShieldCheck size={15} style={{ color: 'var(--accent-cyan)' }} />
            <span>Switch to IDPS SOC Dashboard</span>
          </Link>
          <button
            className="btn btn-primary"
            onClick={() => handleRunPipeline('NONE')}
            disabled={isPipelineRunning}
            style={{ gap: '8px' }}
          >
            <RefreshCw size={15} className={isPipelineRunning ? 'animate-spin' : ''} />
            <span>{isPipelineRunning ? 'Auditing Pipeline...' : 'Run Pipeline Audit'}</span>
          </button>
        </div>
      </div>

      {/* ─── Top Telemetry KPI Bar ─── */}
      <div className="kpi-grid" style={{ marginBottom: '22px' }}>
        <div className="kpi-card cyan">
          <div className="kpi-card-header">
            <span className="kpi-card-label">CI/CD Quality Gates</span>
            <div className="kpi-card-icon cyan"><CheckCircle2 size={18} /></div>
          </div>
          <div className="kpi-card-value cyan">7 / 7 PASSED</div>
          <div className="kpi-card-sub">100% Automated Compliance</div>
        </div>

        <div className="kpi-card green">
          <div className="kpi-card-header">
            <span className="kpi-card-label">Pytest Backend Coverage</span>
            <div className="kpi-card-icon green"><Gauge size={18} /></div>
          </div>
          <div className="kpi-card-value green">38 / 38 (100%)</div>
          <div className="kpi-card-sub">38 Unit & API Tests Passing</div>
        </div>

        <div className="kpi-card purple">
          <div className="kpi-card-header">
            <span className="kpi-card-label">Secret & SAST Leaks</span>
            <div className="kpi-card-icon purple"><Lock size={18} /></div>
          </div>
          <div className="kpi-card-value purple">0 DETECTED</div>
          <div className="kpi-card-sub">Gitleaks + Bandit AST Clean</div>
        </div>

        <div className="kpi-card orange">
          <div className="kpi-card-header">
            <span className="kpi-card-label">Docker Microservices</span>
            <div className="kpi-card-icon orange"><Box size={18} /></div>
          </div>
          <div className="kpi-card-value orange">2 Containers</div>
          <div className="kpi-card-sub">Backend (8000) & Frontend (5173)</div>
        </div>

        <div className="kpi-card yellow">
          <div className="kpi-card-header">
            <span className="kpi-card-label">Laptop Resource Cap</span>
            <div className="kpi-card-icon yellow"><Cpu size={18} /></div>
          </div>
          <div className="kpi-card-value yellow">&lt; 512MB RAM</div>
          <div className="kpi-card-sub">Lite-Mode ML Resilient</div>
        </div>
      </div>

      {/* ─── Navigation Tabs Bar ─── */}
      <div
        style={{
          display: 'flex',
          gap: '8px',
          marginBottom: '20px',
          borderBottom: '1px solid var(--border-primary)',
          paddingBottom: '12px',
          flexWrap: 'wrap',
        }}
      >
        <button
          className={`btn ${activeTab === 'pipeline' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
          onClick={() => { soundEngine.playClick(); setActiveTab('pipeline'); }}
          style={{ gap: '6px' }}
        >
          <GitBranch size={14} /> 1. CI/CD Pipeline & Quality Gates
        </button>
        <button
          className={`btn ${activeTab === 'topology' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
          onClick={() => { soundEngine.playClick(); setActiveTab('topology'); }}
          style={{ gap: '6px' }}
        >
          <Layers size={14} /> 2. DevOps Architecture Topology
        </button>
        <button
          className={`btn ${activeTab === 'docker' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
          onClick={() => { soundEngine.playClick(); setActiveTab('docker'); }}
          style={{ gap: '6px' }}
        >
          <Box size={14} /> 3. Docker Containers & Live Metrics
        </button>
        <button
          className={`btn ${activeTab === 'security' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
          onClick={() => { soundEngine.playClick(); setActiveTab('security'); }}
          style={{ gap: '6px' }}
        >
          <ShieldAlert size={14} /> 4. DevSecOps & SBOM Security
        </button>
        <button
          className={`btn ${activeTab === 'gitops' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
          onClick={() => { soundEngine.playClick(); setActiveTab('gitops'); }}
          style={{ gap: '6px' }}
        >
          <GitBranch size={14} /> 5. GitOps Branching & Releases
        </button>
        <button
          className={`btn ${activeTab === 'terminal' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
          onClick={() => { soundEngine.playClick(); setActiveTab('terminal'); }}
          style={{ gap: '6px' }}
        >
          <Terminal size={14} /> 6. DevOps Live Command Terminal
        </button>
      </div>

      {/* ═══════════════════════════════════════════════════════════
          TAB 1: CI/CD PIPELINE WITH CHAOS INJECTION & INSPECTOR
         ═══════════════════════════════════════════════════════════ */}
      {activeTab === 'pipeline' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
          {/* Chaos & Failure Injection Controls Banner */}
          <div
            className="card"
            style={{
              padding: '14px 18px',
              background: 'rgba(10, 16, 30, 0.75)',
              border: '1px solid rgba(0, 240, 255, 0.2)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div
                style={{
                  width: '30px',
                  height: '30px',
                  borderRadius: '6px',
                  background: 'rgba(255, 196, 0, 0.12)',
                  border: '1px solid rgba(255, 196, 0, 0.3)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--severity-medium)',
                }}
              >
                <Bug size={16} />
              </div>
              <div>
                <div style={{ fontSize: '13px', fontWeight: 700 }}>Interactive DevSecOps Quality Gate Sandbox</div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                  Simulate zero-trust CI/CD enforcement: inject secret leaks or test failures to test automatic merge blocking
                </div>
              </div>
            </div>

            {/* Failure Injections */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                className={`btn ${chaosMode === 'NONE' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
                onClick={() => {
                  setChaosMode('NONE');
                  handleRunPipeline('NONE');
                }}
                disabled={isPipelineRunning}
                style={{ fontSize: '11px', padding: '5px 10px' }}
              >
                <CheckCircle2 size={12} /> Standard 100% Pass
              </button>
              <button
                className={`btn ${chaosMode === 'SECRET_LEAK' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
                onClick={() => {
                  setChaosMode('SECRET_LEAK');
                  handleRunPipeline('SECRET_LEAK');
                }}
                disabled={isPipelineRunning}
                style={{ fontSize: '11px', padding: '5px 10px', color: 'var(--severity-critical)' }}
                title="Inject hardcoded AWS token to verify Gitleaks Gate #4 intercept"
              >
                <AlertTriangle size={12} /> Test Secret Leak Gate
              </button>
              <button
                className={`btn ${chaosMode === 'TEST_FAIL' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
                onClick={() => {
                  setChaosMode('TEST_FAIL');
                  handleRunPipeline('TEST_FAIL');
                }}
                disabled={isPipelineRunning}
                style={{ fontSize: '11px', padding: '5px 10px', color: 'var(--severity-high)' }}
                title="Inject auth regression to verify Pytest Gate #3 intercept"
              >
                <Flame size={12} /> Test Regression Gate
              </button>
            </div>
          </div>

          {/* Visual Interactive Pipeline Graph */}
          <div className="card" style={{ padding: '22px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '10px' }}>
              <div>
                <h3 style={{ fontSize: '15px', fontWeight: 700 }}>Automated 7-Stage CI/CD Pipeline Graph</h3>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  Click any stage card to inspect live output logs, security artifacts, and tool configurations
                </p>
              </div>
              
              <span
                style={{
                  fontSize: '11px',
                  fontFamily: 'var(--font-mono)',
                  color: isPipelineRunning ? 'var(--severity-medium)' : pipelineResult === 'FAILED' ? 'var(--severity-critical)' : 'var(--accent-green)',
                  background: isPipelineRunning ? 'rgba(255, 196, 0, 0.12)' : pipelineResult === 'FAILED' ? 'rgba(255, 23, 68, 0.12)' : 'rgba(0, 255, 136, 0.12)',
                  border: `1px solid ${isPipelineRunning ? 'rgba(255, 196, 0, 0.3)' : pipelineResult === 'FAILED' ? 'rgba(255, 23, 68, 0.3)' : 'rgba(0, 255, 136, 0.3)'}`,
                  padding: '3px 10px',
                  borderRadius: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <span
                  style={{
                    width: '6px',
                    height: '6px',
                    borderRadius: '50%',
                    background: isPipelineRunning ? '#ffc400' : pipelineResult === 'FAILED' ? '#ff1744' : '#00ff88',
                    animation: isPipelineRunning ? 'ping 1s infinite' : 'none',
                  }}
                />
                {isPipelineRunning ? 'AUDITING STAGES IN REAL-TIME...' : pipelineResult === 'FAILED' ? 'QUALITY GATE MERGE BLOCKED' : 'PIPELINE STATUS: HEALTHY'}
              </span>
            </div>

            {/* Stages Grid */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))',
                gap: '12px',
              }}
            >
              {stages.map((stage, idx) => {
                const isCurrent = isPipelineRunning && activeStageIndex === idx;
                const isSelected = selectedStageId === stage.id;
                const isFailed = stage.status === 'FAILED';
                const isPassed = stage.status === 'PASSED';

                return (
                  <div
                    key={stage.id}
                    onClick={() => {
                      soundEngine.playClick();
                      setSelectedStageId(stage.id);
                    }}
                    style={{
                      padding: '14px',
                      borderRadius: '10px',
                      background: isSelected ? 'rgba(0, 240, 255, 0.15)' : isCurrent ? 'rgba(0, 240, 255, 0.08)' : 'var(--bg-elevated)',
                      border: `1px solid ${
                        isFailed
                          ? 'var(--severity-critical)'
                          : isSelected
                          ? 'var(--accent-cyan)'
                          : isCurrent
                          ? 'var(--accent-cyan)'
                          : isPassed
                          ? 'rgba(0, 255, 136, 0.35)'
                          : 'var(--border-primary)'
                      }`,
                      boxShadow: isSelected ? '0 0 16px rgba(0, 240, 255, 0.25)' : isFailed ? '0 0 16px rgba(255, 23, 68, 0.3)' : 'none',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '5px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '10px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', fontWeight: 700 }}>
                        GATE #{stage.id}
                      </span>
                      {isCurrent ? (
                        <RefreshCw size={13} className="animate-spin" style={{ color: 'var(--accent-cyan)' }} />
                      ) : isFailed ? (
                        <AlertTriangle size={14} style={{ color: 'var(--severity-critical)' }} />
                      ) : (
                        <CheckCircle2 size={14} style={{ color: 'var(--accent-green)' }} />
                      )}
                    </div>
                    <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-primary)' }}>
                      {stage.name}
                    </div>
                    <div style={{ fontSize: '10px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
                      {stage.tool}
                    </div>
                    <div
                      style={{
                        fontSize: '10px',
                        fontFamily: 'var(--font-mono)',
                        color: isFailed ? 'var(--severity-critical)' : isCurrent ? 'var(--accent-cyan)' : 'var(--accent-green)',
                        fontWeight: 700,
                        marginTop: '4px',
                      }}
                    >
                      {isFailed ? 'FAILED (BLOCKED)' : isCurrent ? 'RUNNING...' : `PASSED (${stage.duration})`}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Selected Stage Detail Inspector */}
          <div className="grid-2">
            {/* Stage Specifications */}
            <div className="card" style={{ padding: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <FileCode2 size={16} style={{ color: 'var(--accent-cyan)' }} />
                  <h3 style={{ fontSize: '14px', fontWeight: 700 }}>
                    Gate #{currentSelectedStage.id} Inspector: {currentSelectedStage.name}
                  </h3>
                </div>
                <span className={`badge badge-${currentSelectedStage.status === 'FAILED' ? 'critical' : 'low'}`}>
                  {currentSelectedStage.status}
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '12px', fontFamily: 'var(--font-mono)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border-primary)' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Tooling & Engine:</span>
                  <span style={{ color: 'var(--accent-cyan)' }}>{currentSelectedStage.tool}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border-primary)' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Quality Category:</span>
                  <span style={{ color: 'var(--text-primary)' }}>{currentSelectedStage.category}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border-primary)' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Execution Latency:</span>
                  <span style={{ color: 'var(--accent-green)' }}>{currentSelectedStage.duration}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border-primary)' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Artifacts Produced:</span>
                  <span style={{ color: 'var(--text-primary)' }}>{currentSelectedStage.artifacts}</span>
                </div>
                <div style={{ padding: '8px 0', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                  {currentSelectedStage.details}
                </div>
              </div>
            </div>

            {/* Stage Output Log Stream */}
            <div className="card" style={{ padding: '0px', overflow: 'hidden' }}>
              <div
                style={{
                  padding: '12px 16px',
                  background: 'rgba(10, 16, 30, 0.9)',
                  borderBottom: '1px solid var(--border-primary)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span style={{ fontSize: '12px', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
                  Stage #{currentSelectedStage.id} Console Stream
                </span>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => copyToClipboard(currentSelectedStage.logs.join('\n'), `stage-${currentSelectedStage.id}`)}
                  style={{ padding: '3px 8px', fontSize: '10px' }}
                >
                  {copiedKey === `stage-${currentSelectedStage.id}` ? <Check size={11} /> : <Copy size={11} />}
                  <span>{copiedKey === `stage-${currentSelectedStage.id}` ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              <div
                style={{
                  padding: '16px',
                  background: '#03050c',
                  minHeight: '180px',
                  maxHeight: '220px',
                  overflowY: 'auto',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '11px',
                  lineHeight: '1.7',
                  color: '#94a3b8',
                }}
              >
                {currentSelectedStage.logs.map((log, lIdx) => (
                  <div
                    key={lIdx}
                    style={{
                      color: log.includes('[PASS]') ? '#00ff88' : log.includes('[FAIL]') ? '#ff1744' : log.includes('[INFO]') ? '#00f0ff' : '#cbd5e1',
                    }}
                  >
                    {log}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════
          TAB 2: DEVOPS ARCHITECTURE TOPOLOGY & DATA FLOW
         ═══════════════════════════════════════════════════════════ */}
      {activeTab === 'topology' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
          <div className="card" style={{ padding: '22px' }}>
            <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '6px' }}>
              End-to-End DevSecOps Continuous Deployment Topology
            </h3>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '20px' }}>
              Architectural data flow from developer workstation commit to production container orchestration
            </p>

            {/* Architecture Node Diagram */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '14px',
                position: 'relative',
              }}
            >
              {/* Step 1: Workstation */}
              <div style={{ padding: '16px', borderRadius: '10px', background: 'var(--bg-elevated)', border: '1px solid var(--border-primary)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-cyan)', fontWeight: 700, marginBottom: '8px', fontSize: '12px' }}>
                  <GitBranch size={15} /> 1. Developer Workstation
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                  Pre-commit hooks execute syntax linting, Gitleaks pattern detection, and local formatting checks prior to push.
                </div>
              </div>

              {/* Step 2: GitHub Actions CI */}
              <div style={{ padding: '16px', borderRadius: '10px', background: 'var(--bg-elevated)', border: '1px solid var(--accent-cyan)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-cyan)', fontWeight: 700, marginBottom: '8px', fontSize: '12px' }}>
                  <Zap size={15} /> 2. GitHub Actions CI Matrix
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                  Parallel test runner executing 38 Pytest unit tests, TypeScript type checks, and Bandit AST vulnerability scanning.
                </div>
              </div>

              {/* Step 3: Container Registry */}
              <div style={{ padding: '16px', borderRadius: '10px', background: 'var(--bg-elevated)', border: '1px solid var(--accent-purple)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-purple)', fontWeight: 700, marginBottom: '8px', fontSize: '12px' }}>
                  <Box size={15} /> 3. Multi-Stage Docker Build
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                  Distroless Alpine & Python Slim container images built with non-root security boundaries and explicit CPU limits.
                </div>
              </div>

              {/* Step 4: Zero-Downtime Deployment */}
              <div style={{ padding: '16px', borderRadius: '10px', background: 'var(--bg-elevated)', border: '1px solid var(--accent-green)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-green)', fontWeight: 700, marginBottom: '8px', fontSize: '12px' }}>
                  <ShieldCheck size={15} /> 4. Healthcheck & Probes
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                  Continuous curl liveness and readiness probing on /api/health with automatic container self-healing.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════
          TAB 3: DOCKER CONTAINERS & LIVE RESOURCE MONITORING
         ═══════════════════════════════════════════════════════════ */}
      {activeTab === 'docker' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
          {/* Active Containers Grid */}
          <div className="grid-2">
            {containers.map((c) => (
              <div key={c.name} className="card" style={{ padding: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Box size={18} style={{ color: c.name.includes('backend') ? 'var(--accent-cyan)' : 'var(--accent-purple)' }} />
                    <div>
                      <h3 style={{ fontSize: '15px', fontWeight: 700, margin: 0 }}>{c.name}</h3>
                      <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: 0 }}>{c.service}</p>
                    </div>
                  </div>
                  <span className="badge badge-low">{c.port}</span>
                </div>

                {/* Resource Meters */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
                  {/* CPU Meter */}
                  <div style={{ padding: '12px', background: 'rgba(10, 16, 30, 0.6)', borderRadius: '8px', border: '1px solid var(--border-primary)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: '6px' }}>
                      <span style={{ color: 'var(--text-muted)' }}>CPU Utilization</span>
                      <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--accent-cyan)' }}>{c.cpuUsage}%</span>
                    </div>
                    <div style={{ width: '100%', height: '4px', background: 'rgba(255,255,255,0.06)', borderRadius: '2px', overflow: 'hidden' }}>
                      <div
                        style={{
                          width: `${Math.min(100, c.cpuUsage * 3)}%`,
                          height: '100%',
                          background: 'var(--accent-cyan)',
                          borderRadius: '2px',
                          transition: 'width 0.5s ease',
                        }}
                      />
                    </div>
                  </div>

                  {/* RAM Meter */}
                  <div style={{ padding: '12px', background: 'rgba(10, 16, 30, 0.6)', borderRadius: '8px', border: '1px solid var(--border-primary)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: '6px' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Memory Usage</span>
                      <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--accent-green)' }}>{c.memUsage}MB</span>
                    </div>
                    <div style={{ width: '100%', height: '4px', background: 'rgba(255,255,255,0.06)', borderRadius: '2px', overflow: 'hidden' }}>
                      <div
                        style={{
                          width: `${Math.min(100, (c.memUsage / 512) * 100)}%`,
                          height: '100%',
                          background: 'var(--accent-green)',
                          borderRadius: '2px',
                          transition: 'width 0.5s ease',
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Specs List */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '11px', fontFamily: 'var(--font-mono)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', borderBottom: '1px solid var(--border-primary)' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Image Base:</span>
                    <span style={{ color: 'var(--text-primary)' }}>{c.image}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', borderBottom: '1px solid var(--border-primary)' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Resource Budget:</span>
                    <span style={{ color: 'var(--accent-cyan)' }}>{c.memLimit}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', borderBottom: '1px solid var(--border-primary)' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Uptime:</span>
                    <span style={{ color: 'var(--text-primary)' }}>{c.uptime} (0 Restarts)</span>
                  </div>
                </div>

                {/* Micro Logs Viewer */}
                <div style={{ marginTop: '12px', background: '#03050c', padding: '10px 12px', borderRadius: '6px', fontSize: '10px', fontFamily: 'var(--font-mono)', color: '#94a3b8' }}>
                  {c.recentLogs.map((log, i) => (
                    <div key={i} style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {log}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Docker Compose YAML Specification Viewer */}
          <div className="card" style={{ padding: '0px', overflow: 'hidden' }}>
            <div
              style={{
                padding: '12px 18px',
                background: 'rgba(10, 16, 30, 0.9)',
                borderBottom: '1px solid var(--border-primary)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FileCode2 size={15} style={{ color: 'var(--accent-cyan)' }} />
                <span style={{ fontSize: '12px', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
                  Production docker-compose.yml Specification
                </span>
              </div>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() =>
                  copyToClipboard(
                    `services:\n  aresx-backend:\n    build: .\n    ports: ["8000:8000"]\n    deploy:\n      resources:\n        limits: { cpus: "1.0", memory: 512M }`,
                    'docker-yaml-full'
                  )
                }
                style={{ padding: '4px 10px', fontSize: '11px' }}
              >
                {copiedKey === 'docker-yaml-full' ? <Check size={12} /> : <Copy size={12} />}
                <span>{copiedKey === 'docker-yaml-full' ? 'Copied' : 'Copy YAML'}</span>
              </button>
            </div>

            <pre
              style={{
                padding: '18px 20px',
                background: '#040711',
                margin: 0,
                fontFamily: 'var(--font-mono)',
                fontSize: '11px',
                color: '#cbd5e1',
                overflowX: 'auto',
                lineHeight: '1.6',
              }}
            >
{`services:
  aresx-backend:
    build:
      context: .
      dockerfile: Dockerfile.backend
    container_name: aresx-backend
    restart: unless-stopped
    ports:
      - "8000:8000"
    environment:
      - APP_ENV=production
      - HOST=0.0.0.0
      - PORT=8000
      - DATABASE_URL=sqlite:///./data/aresx.db
      - LITE_MODE=true
      - DEMO_MODE_ENABLED=true
    volumes:
      - aresx-data:/app/data
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8000/api/health"]
      interval: 15s
      timeout: 5s
      retries: 3
    deploy:
      resources:
        limits:
          cpus: "1.0"
          memory: 512M

  aresx-frontend:
    build:
      context: .
      dockerfile: Dockerfile.frontend
    container_name: aresx-frontend
    restart: unless-stopped
    ports:
      - "5173:80"
    depends_on:
      aresx-backend:
        condition: service_healthy
    deploy:
      resources:
        limits:
          cpus: "0.5"
          memory: 256M`}
            </pre>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════
          TAB 4: DEVSECOPS & SBOM SECURITY
         ═══════════════════════════════════════════════════════════ */}
      {activeTab === 'security' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
          {/* DevSecOps Policies Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px' }}>
            <div className="card" style={{ padding: '18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-green)', fontWeight: 700, marginBottom: '8px' }}>
                <ShieldCheck size={16} /> 1. Secret Leak Prevention
              </div>
              <p style={{ fontSize: '11px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                Zero hardcoded tokens, passwords, or certificates allowed in Git history. Enforced via automated Gitleaks regex scanning.
              </p>
              <div style={{ marginTop: '10px', fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--accent-green)' }}>
                ✓ 0 SECRETS DETECTED
              </div>
            </div>

            <div className="card" style={{ padding: '18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-cyan)', fontWeight: 700, marginBottom: '8px' }}>
                <Lock size={16} /> 2. SAST AST Security Analysis
              </div>
              <p style={{ fontSize: '11px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                Bandit AST code scanner checking for SQL injection vectors, SSRF vulnerabilities, and unsafe deserialization across all FastAPI routes.
              </p>
              <div style={{ marginTop: '10px', fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--accent-cyan)' }}>
                ✓ 100% CLEAN AST SCAN
              </div>
            </div>

            <div className="card" style={{ padding: '18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-purple)', fontWeight: 700, marginBottom: '8px' }}>
                <Box size={16} /> 3. CIS Hardened Containers
              </div>
              <p style={{ fontSize: '11px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                Minimal attack surface base images (Alpine Nginx / Python Slim), non-root execution, bounded resource caps, and healthcheck bindings.
              </p>
              <div style={{ marginTop: '10px', fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--accent-purple)' }}>
                ✓ CIS BENCHMARK COMPLIANT
              </div>
            </div>
          </div>

          {/* SBOM (Software Bill of Materials) Explorer */}
          <div className="card" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
              <div>
                <h3 style={{ fontSize: '15px', fontWeight: 700 }}>Software Bill of Materials (SBOM) & Dependencies</h3>
                <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                  Continuous composition analysis tracking OSS licenses and vulnerability statuses
                </p>
              </div>
              <span className="badge badge-low">All 8 Core Packages Clean</span>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px', fontFamily: 'var(--font-mono)' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-primary)', color: 'var(--text-muted)', textAlign: 'left' }}>
                    <th style={{ padding: '8px' }}>PACKAGE NAME</th>
                    <th style={{ padding: '8px' }}>VERSION</th>
                    <th style={{ padding: '8px' }}>ECOSYSTEM</th>
                    <th style={{ padding: '8px' }}>LICENSE</th>
                    <th style={{ padding: '8px' }}>VULNERABILITIES</th>
                    <th style={{ padding: '8px' }}>STATUS</th>
                  </tr>
                </thead>
                <tbody>
                  {sbomPackages.map((pkg) => (
                    <tr key={pkg.name} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                      <td style={{ padding: '9px 8px', color: 'var(--text-primary)', fontWeight: 700 }}>{pkg.name}</td>
                      <td style={{ padding: '9px 8px', color: 'var(--accent-cyan)' }}>{pkg.version}</td>
                      <td style={{ padding: '9px 8px', color: 'var(--text-secondary)' }}>{pkg.ecosystem}</td>
                      <td style={{ padding: '9px 8px', color: 'var(--text-muted)' }}>{pkg.license}</td>
                      <td style={{ padding: '9px 8px', color: 'var(--accent-green)' }}>0 CVEs</td>
                      <td style={{ padding: '9px 8px' }}>
                        <span style={{ color: '#00ff88', background: 'rgba(0,255,136,0.12)', padding: '2px 6px', borderRadius: '4px' }}>
                          SECURE
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════
          TAB 5: GITOPS BRANCHING, PULL REQUEST GATES & RELEASES
         ═══════════════════════════════════════════════════════════ */}
      {activeTab === 'gitops' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
          {/* Branching Strategy & PR Review Card */}
          <div className="grid-2">
            <div className="card" style={{ padding: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                <GitBranch size={16} style={{ color: 'var(--accent-cyan)' }} />
                <h3 style={{ fontSize: '15px', fontWeight: 700 }}>Branch Protection & Merge Quality Gates</h3>
              </div>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.5', marginBottom: '14px' }}>
                The repository enforces strict branch protection rules on <code>main</code>. No direct pushes are allowed without passing all 7 CI/CD gates.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '11px', fontFamily: 'var(--font-mono)' }}>
                <div style={{ padding: '8px 12px', background: 'rgba(0, 255, 136, 0.08)', border: '1px solid rgba(0, 255, 136, 0.3)', borderRadius: '6px', color: '#00ff88' }}>
                  ✓ REQUIRED: 100% Passing Status on 7 CI/CD Quality Gates
                </div>
                <div style={{ padding: '8px 12px', background: 'rgba(0, 255, 136, 0.08)', border: '1px solid rgba(0, 255, 136, 0.3)', borderRadius: '6px', color: '#00ff88' }}>
                  ✓ REQUIRED: Clean Gitleaks Secret & Private Key Scan
                </div>
                <div style={{ padding: '8px 12px', background: 'rgba(0, 255, 136, 0.08)', border: '1px solid rgba(0, 255, 136, 0.3)', borderRadius: '6px', color: '#00ff88' }}>
                  ✓ REQUIRED: 38/38 Pytest Suite Green (Zero Regression)
                </div>
              </div>
            </div>

            {/* Semantic Release Versioning */}
            <div className="card" style={{ padding: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Zap size={16} style={{ color: 'var(--accent-purple)' }} />
                  <h3 style={{ fontSize: '15px', fontWeight: 700 }}>Semantic Release & Version History</h3>
                </div>
                <span className="badge badge-purple">v1.2.0-GA</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '12px' }}>
                <div style={{ padding: '10px', borderRadius: '6px', background: 'var(--bg-elevated)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                    <span style={{ color: 'var(--accent-cyan)' }}>v1.2.0 (Current Release)</span>
                    <span style={{ color: 'var(--text-muted)' }}>2026-08</span>
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                    Integrated real-time Global Attack Map, dedicated DevOps Engineering Hub, and 38-test CI/CD suite.
                  </div>
                </div>

                <div style={{ padding: '10px', borderRadius: '6px', background: 'var(--bg-elevated)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                    <span style={{ color: 'var(--text-muted)' }}>v1.1.0</span>
                    <span style={{ color: 'var(--text-muted)' }}>2026-07</span>
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                    Added MITRE ATT&CK Matrix mapping, unsupervised ML anomaly detection, and PCAP forensic parsing.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════
          TAB 6: LIVE DEVOPS COMMAND TERMINAL RUNNER
         ═══════════════════════════════════════════════════════════ */}
      {activeTab === 'terminal' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Pre-Loaded Quick Actions Bar */}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setCmdInput('python scripts/devops_check.py');
                soundEngine.playClick();
              }}
              style={{ fontSize: '11px', fontFamily: 'var(--font-mono)' }}
            >
              python scripts/devops_check.py
            </button>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setCmdInput('docker compose up -d');
                soundEngine.playClick();
              }}
              style={{ fontSize: '11px', fontFamily: 'var(--font-mono)' }}
            >
              docker compose up -d
            </button>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setCmdInput('pytest tests/ -v');
                soundEngine.playClick();
              }}
              style={{ fontSize: '11px', fontFamily: 'var(--font-mono)' }}
            >
              pytest tests/ -v
            </button>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setCmdInput('curl -I http://localhost:8000/api/health');
                soundEngine.playClick();
              }}
              style={{ fontSize: '11px', fontFamily: 'var(--font-mono)' }}
            >
              curl /api/health
            </button>
          </div>

          {/* Interactive Terminal Window */}
          <div className="card" style={{ padding: '0px', overflow: 'hidden', border: '1px solid rgba(0, 240, 255, 0.25)' }}>
            <div
              style={{
                padding: '12px 18px',
                background: 'rgba(10, 16, 30, 0.95)',
                borderBottom: '1px solid var(--border-primary)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Terminal size={15} style={{ color: 'var(--accent-cyan)' }} />
                <span style={{ fontSize: '12px', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
                  ARES-X DevSecOps Command Console
                </span>
              </div>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => copyToClipboard(terminalLogs.join('\n'), 'terminal-full-stream')}
                style={{ padding: '3px 8px', fontSize: '10px' }}
              >
                {copiedKey === 'terminal-full-stream' ? <Check size={11} /> : <Copy size={11} />}
                <span>{copiedKey === 'terminal-full-stream' ? 'Copied' : 'Copy All'}</span>
              </button>
            </div>

            {/* Log Stream */}
            <div
              style={{
                padding: '18px 20px',
                background: '#03050c',
                minHeight: '280px',
                maxHeight: '380px',
                overflowY: 'auto',
                fontFamily: 'var(--font-mono)',
                fontSize: '11px',
                lineHeight: '1.7',
                color: '#94a3b8',
              }}
            >
              {terminalLogs.map((log, idx) => {
                const isPass = log.includes('[PASS]') || log.includes('✓') || log.includes('passed');
                const isFail = log.includes('[FAIL]') || log.includes('[CRITICAL]') || log.includes('❌');
                const isCmd = log.startsWith('$');
                return (
                  <div
                    key={idx}
                    style={{
                      color: isCmd ? '#00f0ff' : isPass ? '#00ff88' : isFail ? '#ff1744' : '#cbd5e1',
                      whiteSpace: 'pre-wrap',
                    }}
                  >
                    {log}
                  </div>
                );
              })}
              <div ref={terminalEndRef} />
            </div>

            {/* Input Bar */}
            <form
              onSubmit={handleExecuteCommand}
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: '10px 14px',
                background: '#060b18',
                borderTop: '1px solid var(--border-primary)',
              }}
            >
              <span style={{ color: 'var(--accent-cyan)', fontFamily: 'var(--font-mono)', fontSize: '12px', marginRight: '8px' }}>
                $
              </span>
              <input
                type="text"
                value={cmdInput}
                onChange={(e) => setCmdInput(e.target.value)}
                placeholder="Type command e.g. pytest, gitleaks, docker ps, clear..."
                style={{
                  flex: 1,
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  color: '#fff',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '12px',
                }}
              />
              <button type="submit" className="btn btn-primary btn-sm" style={{ padding: '4px 10px', fontSize: '11px' }}>
                Execute
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
