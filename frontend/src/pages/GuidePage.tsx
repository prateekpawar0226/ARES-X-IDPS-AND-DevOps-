import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen, Shield, Cpu, Activity, AlertTriangle, FileWarning,
  Zap, Target, FlaskConical, GitBranch, ArrowRight, Terminal,
  Layers, Search, Sparkles, RefreshCw, Server,
  ExternalLink, Award
} from 'lucide-react';
import { demoAPI, datasetAPI } from '../services/api';

// ─── Glossary Data ───
interface GlossaryItem {
  term: string;
  category: 'Cybersecurity' | 'Machine Learning' | 'DevOps & Cloud' | 'Architecture';
  definition: string;
  example: string;
  foundIn: string;
  route: string;
}

const GLOSSARY_ITEMS: GlossaryItem[] = [
  {
    term: 'IDPS (Intrusion Detection & Prevention System)',
    category: 'Cybersecurity',
    definition: 'A security system that monitors network traffic for malicious activity or policy violations and can automatically take proactive action to block or prevent the attack.',
    example: 'Detecting an SQL injection pattern in web traffic and immediately dropping the connection.',
    foundIn: 'SOC Dashboard & Alerts',
    route: '/',
  },
  {
    term: 'IDS vs. IPS (Detection vs Prevention)',
    category: 'Cybersecurity',
    definition: 'An IDS (Intrusion Detection System) only monitors and sounds the alarm (passive). An IPS (Prevention) actively intervenes, dropping packets or modifying firewall rules to stop the attack.',
    example: 'ARES-X operates as both: logging alerts (IDS) and triggering autonomous IP blocking playbooks (IPS).',
    foundIn: 'Incidents & Playbooks',
    route: '/incidents',
  },
  {
    term: 'PCAP (Packet Capture)',
    category: 'Cybersecurity',
    definition: 'A file format (.pcap, .pcapng) containing raw network packets captured directly from the wire, used by analysts for deep packet inspection and forensic replay.',
    example: 'Capturing Wireshark or tcpdump traffic during an incident investigation.',
    foundIn: 'Datasets & PCAP Hub',
    route: '/pcap',
  },
  {
    term: 'MITRE ATT&CK Matrix',
    category: 'Cybersecurity',
    definition: 'A globally recognized knowledge base of adversary tactics, techniques, and procedures (TTPs) based on real-world cyber attack observations.',
    example: 'T1110 represents Brute Force, while T1046 represents Network Service Port Scanning.',
    foundIn: 'MITRE ATT&CK Matrix',
    route: '/mitre',
  },
  {
    term: 'Isolation Forest (ML Anomaly Detection)',
    category: 'Machine Learning',
    definition: 'An unsupervised machine learning algorithm that isolates abnormal data points by randomly partitioning feature dimensions into trees. Anomalies require significantly fewer cuts to isolate.',
    example: 'Spotting an unusual 100MB data burst at 3 AM from a server that normally sends 2KB per minute.',
    foundIn: 'SOC Dashboard & Events',
    route: '/',
  },
  {
    term: 'Z-Score Statistical Model',
    category: 'Machine Learning',
    definition: 'A lightweight zero-RAM statistical fallback measuring how many standard deviations a packet metric deviates from normal historical baseline behavior.',
    example: 'Flagging a packet whose byte count is 4.8 standard deviations above the mean (Z > 3.0).',
    foundIn: 'System Health & Engine',
    route: '/health',
  },
  {
    term: 'Zero-Day Vulnerability',
    category: 'Cybersecurity',
    definition: 'A software security flaw that is known to hackers or researchers before the vendor has released a patch or public signature for it.',
    example: 'Log4Shell (CVE-2021-44228) when it was first exploited before signatures existed.',
    foundIn: 'Datasets & PCAP Hub',
    route: '/pcap',
  },
  {
    term: 'SAST (Static Application Security Testing)',
    category: 'DevOps & Cloud',
    definition: 'Analyzing source code without executing the program to identify security vulnerabilities, insecure coding patterns, and syntax flaws.',
    example: 'Bandit AST analyzing Python code for SQL injection, hardcoded passwords, or insecure SSL configurations.',
    foundIn: 'DevOps & CI/CD Hub (Gate 5)',
    route: '/devops',
  },
  {
    term: 'Gitleaks (Secret & Token Scanner)',
    category: 'DevOps & Cloud',
    definition: 'A shift-left security tool that scans git history and staging commits for exposed API tokens, AWS keys, private RSA certificates, and database passwords.',
    example: 'Catching an accidentally committed AWS access key (AKIAIOSFODNN7EXAMPLE) before it reaches GitHub.',
    foundIn: 'DevOps & CI/CD Hub (Gate 4)',
    route: '/devops',
  },
  {
    term: 'Docker Multi-Stage Packaging',
    category: 'DevOps & Cloud',
    definition: 'A container build pattern where build tools and compilers exist only in temporary stages, producing ultra-lean production images with minimal attack surface.',
    example: 'Building the React frontend in Node 20 and copying only static HTML/JS into an Alpine Nginx image.',
    foundIn: 'DevOps & CI/CD Hub (Gate 6)',
    route: '/devops',
  },
  {
    term: 'SQLite WAL Mode (Write-Ahead Logging)',
    category: 'Architecture',
    definition: 'A database concurrency mode where changes are appended to a separate WAL file, allowing simultaneous readers while a write is occurring without locking.',
    example: 'Allowing the high-speed packet ingestion engine to write events while the SOC frontend queries timeline metrics.',
    foundIn: 'System Health',
    route: '/health',
  },
  {
    term: 'Stateless JWT (JSON Web Tokens)',
    category: 'Architecture',
    definition: 'A compact, URL-safe security token cryptographically signed with HMAC-SHA256, allowing stateless user authentication without server session storage.',
    example: 'Logging in as Admin and sending the Bearer token in the HTTP Authorization header.',
    foundIn: 'Settings & Security',
    route: '/settings',
  },
];

// ─── Quiz Questions ───
interface QuizQuestion {
  id: number;
  question: string;
  scenario: string;
  options: { text: string; correct: boolean; explanation: string }[];
}

const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    question: 'How does ARES-X identify and mitigate an automated SSH Brute Force attack?',
    scenario: 'An IP address 198.51.100.23 sends 250 failed login attempts to port 22 in 30 seconds.',
    options: [
      {
        text: 'The Behavioral Detection engine detects high-frequency failures on port 22, maps it to MITRE T1110, and triggers an automated IP block playbook.',
        correct: true,
        explanation: 'Correct! Behavioral thresholds flag repeated authentication bursts, correlate the alert into an incident, and allow autonomous firewall mitigation.',
      },
      {
        text: 'It ignores the attempts until the hacker successfully logs in and steals files.',
        correct: false,
        explanation: 'Incorrect. An IDPS proactively detects and blocks suspicious bursts before unauthorized access occurs.',
      },
      {
        text: 'It immediately shuts down the entire operating system server.',
        correct: false,
        explanation: 'Incorrect. ARES-X performs targeted IP isolation without taking down the host system.',
      },
    ],
  },
  {
    id: 2,
    question: 'Which DevSecOps Quality Gate stops code if a developer accidentally commits an AWS Secret Key?',
    scenario: 'A developer creates a commit containing "AKIAIOSFODNN7EXAMPLE" and runs the CI/CD pipeline.',
    options: [
      {
        text: 'Gate 4: Gitleaks Secret & Credential Scanner immediately fails the build with exit code 1.',
        correct: true,
        explanation: 'Correct! Gate #4 runs regex and entropy scans to block hardcoded API keys and credentials before deployment.',
      },
      {
        text: 'Gate 2: TypeScript Compiler checks for type safety only.',
        correct: false,
        explanation: 'Incorrect. TypeScript verifies variable types and syntax, not secret leaks in git staging.',
      },
      {
        text: 'The container deploys normally and notifies the hacker.',
        correct: false,
        explanation: 'Incorrect. Gitleaks enforces a hard quality gate that aborts the pipeline build immediately.',
      },
    ],
  },
  {
    id: 3,
    question: 'How does ARES-X detect brand-new "Zero-Day" attacks that have no existing signature in the rule database?',
    scenario: 'A novel zero-day payload arrives that was never seen before by Snort or Suricata rule lists.',
    options: [
      {
        text: 'The Unsupervised Isolation Forest ML Engine and Z-score deviation model identify multi-dimensional metric anomalies regardless of known signatures.',
        correct: true,
        explanation: 'Correct! Unsupervised machine learning models learn normal baseline network traffic patterns, so novel anomalous payloads stand out without prior signatures.',
      },
      {
        text: 'It requires a manual rule update from the vendor before it can detect anything.',
        correct: false,
        explanation: 'Incorrect. While signature engines require rules, the ML Anomaly Engine operates without prior signatures.',
      },
      {
        text: 'It reboots the router automatically.',
        correct: false,
        explanation: 'Incorrect. The ML engine calculates an anomaly score and flags the suspicious event with explainable feature deviations.',
      },
    ],
  },
  {
    id: 4,
    question: 'Why does ARES-X use SQLite in WAL (Write-Ahead Logging) mode?',
    scenario: 'The IDPS is ingesting 100+ packets/sec while 3 SOC analysts are refreshing dashboard charts simultaneously.',
    options: [
      {
        text: 'WAL mode allows concurrent readers to query the database simultaneously while the ingestion engine writes new records without table locks.',
        correct: true,
        explanation: 'Correct! In SQLite WAL mode, readers do not block writers and writers do not block readers, enabling high throughput under 512MB RAM.',
      },
      {
        text: 'WAL mode encrypts the hard drive with a secret password.',
        correct: false,
        explanation: 'Incorrect. WAL is a high-concurrency database journaling mechanism, not a disk encryption tool.',
      },
      {
        text: 'It deletes all database records every 5 minutes to save space.',
        correct: false,
        explanation: 'Incorrect. Records are preserved in the database for long-term forensic auditing.',
      },
    ],
  },
];

export default function GuidePage() {
  const [activeTab, setActiveTab] = useState<'bigpicture' | 'modules' | 'glossary' | 'quiz' | 'demolab'>('bigpicture');
  const [selectedModule, setSelectedModule] = useState<number>(1);
  const [activePipelineStep, setActivePipelineStep] = useState<number>(1);

  // Glossary filter & search
  const [glossarySearch, setGlossarySearch] = useState<string>('');
  const [glossaryCategory, setGlossaryCategory] = useState<string>('All');

  // Quiz state
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);

  // Demo lab state
  const [demoLoading, setDemoLoading] = useState<string | null>(null);

  // Handle quiz selection
  const handleSelectQuizOption = (questionId: number, optionIndex: number) => {
    if (quizSubmitted) return;
    setQuizAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  };

  const handleCalculateScore = () => {
    let score = 0;
    QUIZ_QUESTIONS.forEach((q) => {
      const selected = quizAnswers[q.id];
      if (selected !== undefined && q.options[selected]?.correct) {
        score++;
      }
    });
    return score;
  };

  // Demo Lab triggers
  const handleTriggerLab = async (type: string) => {
    setDemoLoading(type);
    try {
      if (type === 'bruteforce') {
        await demoAPI.generate(15);
        window.dispatchEvent(
          new CustomEvent('ares-toast', {
            detail: {
              id: String(Date.now()),
              type: 'warning',
              title: 'Simulation Dispatched: SSH Brute-Force (T1110)',
              message: 'Generated 15 credential burst telemetry packets. Check Alerts and Dashboard!',
            },
          })
        );
      } else if (type === 'portscan') {
        await demoAPI.generate(12);
        window.dispatchEvent(
          new CustomEvent('ares-toast', {
            detail: {
              id: String(Date.now()),
              type: 'info',
              title: 'Simulation Dispatched: Port Scan (T1046)',
              message: 'Generated multi-port reconnaissance telemetry. Check Events and MITRE Matrix!',
            },
          })
        );
      } else if (type === 'apt29') {
        await datasetAPI.loadDefault('apt29_lateral_movement', 10);
        window.dispatchEvent(
          new CustomEvent('ares-toast', {
            detail: {
              id: String(Date.now()),
              type: 'success',
              title: 'Forensic Dataset Loaded: APT29 Lateral Movement',
              message: 'Injected 10 forensic telemetry packets into IDPS pipeline. Check Datasets & PCAP!',
            },
          })
        );
      }
    } catch (err) {
      console.error('Failed to trigger lab demo', err);
    } finally {
      setDemoLoading(null);
    }
  };

  const filteredGlossary = GLOSSARY_ITEMS.filter((item) => {
    const matchesSearch =
      item.term.toLowerCase().includes(glossarySearch.toLowerCase()) ||
      item.definition.toLowerCase().includes(glossarySearch.toLowerCase()) ||
      item.example.toLowerCase().includes(glossarySearch.toLowerCase());
    const matchesCat = glossaryCategory === 'All' || item.category === glossaryCategory;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="animate-in" style={{ paddingBottom: '60px' }}>
      {/* 🌟 HERO HEADER */}
      <div className="page-header" data-scroll>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <h2>ARES-X Master Project Guide</h2>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 800,
                padding: '2px 10px',
                borderRadius: '12px',
                background: 'linear-gradient(135deg, #00f0ff 0%, #a855f7 100%)',
                color: '#020307',
                letterSpacing: '0.5px',
              }}
            >
              BEGINNER TO EXPERT TOUR
            </span>
          </div>
          <p className="page-header-sub">
            Comprehensive interactive explainer covering all 10 modules, real-world cyber analogies, MITRE ATT&CK TTPs, and DevSecOps quality gates.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <Link to="/" className="btn btn-secondary" style={{ gap: '6px' }}>
            <Activity size={15} /> Jump to Live SOC Dashboard
          </Link>
          <Link to="/devops" className="btn btn-primary" style={{ gap: '6px' }}>
            <GitBranch size={15} /> Open DevOps Hub
          </Link>
        </div>
      </div>

      {/* 🧭 NAVIGATION TABS */}
      <div
        data-scroll
        style={{
          display: 'flex',
          gap: '8px',
          overflowX: 'auto',
          paddingBottom: '8px',
          marginBottom: '24px',
          borderBottom: '1px solid var(--border-primary)',
        }}
      >
        {[
          { id: 'bigpicture', label: '1. The Big Picture & Attack Lifecycle', icon: Sparkles },
          { id: 'modules', label: '2. All 10 Modules Walkthrough', icon: Layers },
          { id: 'glossary', label: '3. Cyber & DevOps Glossary', icon: BookOpen },
          { id: 'quiz', label: '4. Knowledge Check (Quiz)', icon: Award },
          { id: 'demolab', label: '5. Interactive Demo Lab', icon: Zap },
        ].map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 16px',
                borderRadius: '10px',
                fontSize: '13px',
                fontWeight: 700,
                cursor: 'pointer',
                border: isActive ? '1px solid var(--role-accent)' : '1px solid transparent',
                background: isActive ? 'var(--role-tag-bg)' : 'var(--bg-elevated)',
                color: isActive ? 'var(--role-accent)' : 'var(--text-secondary)',
                boxShadow: isActive ? '0 0 16px var(--role-accent-glow)' : 'none',
                whiteSpace: 'nowrap',
                transition: 'all 0.2s',
              }}
            >
              <tab.icon size={16} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ═══════════════════════════════════════════════════════════
          TAB 1: THE BIG PICTURE & ATTACK LIFECYCLE
          ═══════════════════════════════════════════════════════════ */}
      {activeTab === 'bigpicture' && (
        <div className="animate-in" data-scroll>
          {/* Executive Analogy Cards */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '18px',
              marginBottom: '28px',
            }}
          >
            <div
              className="card"
              style={{
                padding: '22px',
                border: '1px solid rgba(0, 240, 255, 0.25)',
                background: 'radial-gradient(circle at top left, rgba(0, 240, 255, 0.08) 0%, rgba(10, 15, 29, 0.9) 70%)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                <div
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '8px',
                    background: 'rgba(0, 240, 255, 0.15)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--accent-cyan)',
                  }}
                >
                  <Shield size={20} />
                </div>
                <h3 style={{ fontSize: '15px', fontWeight: 800 }}>What is ARES-X IDPS?</h3>
              </div>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                Think of a <strong>Firewall</strong> like a locked security front door, and <strong>Antivirus</strong> like a vaccine for an individual computer.
                <strong> ARES-X IDPS</strong> is the <strong>24/7 Security Operations Control Center (SOC)</strong> watching all hallways, inspecting every package in real time, and automatically apprehending intruders before damage is done.
              </p>
            </div>

            <div
              className="card"
              style={{
                padding: '22px',
                border: '1px solid rgba(168, 85, 247, 0.25)',
                background: 'radial-gradient(circle at top left, rgba(168, 85, 247, 0.08) 0%, rgba(10, 15, 29, 0.9) 70%)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                <div
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '8px',
                    background: 'rgba(168, 85, 247, 0.15)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--accent-purple)',
                  }}
                >
                  <GitBranch size={20} />
                </div>
                <h3 style={{ fontSize: '15px', fontWeight: 800 }}>Why IDPS + DevSecOps?</h3>
              </div>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                Security is not just about defending against hackers live; it is about <strong>Shift-Left Prevention</strong>.
                ARES-X includes a full <strong>7-Stage CI/CD Quality Pipeline</strong> (Gitleaks, Bandit SAST, TypeScript validation, Docker packaging) so that security flaws and leaked passwords are stopped <em>before</em> code is ever deployed.
              </p>
            </div>

            <div
              className="card"
              style={{
                padding: '22px',
                border: '1px solid rgba(0, 255, 136, 0.25)',
                background: 'radial-gradient(circle at top left, rgba(0, 255, 136, 0.08) 0%, rgba(10, 15, 29, 0.9) 70%)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                <div
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '8px',
                    background: 'rgba(0, 255, 136, 0.15)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--accent-green)',
                  }}
                >
                  <Cpu size={20} />
                </div>
                <h3 style={{ fontSize: '15px', fontWeight: 800 }}>Lightweight & High-Performance</h3>
              </div>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                ARES-X is engineered to run seamlessly on standard laptops with a strict <strong>&le; 512 MB RAM budget</strong>.
                By utilizing SQLite in WAL mode, asynchronous FastAPI web workers, and zero-RAM scikit-learn isolation models, it delivers enterprise telemetry without resource bloat.
              </p>
            </div>
          </div>

          {/* Interactive 5-Stage Attack Lifecycle Pipeline */}
          <div className="card" style={{ padding: '24px', marginBottom: '28px' }}>
            <div style={{ marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Activity size={18} style={{ color: 'var(--accent-cyan)' }} />
                <h3 style={{ fontSize: '16px', fontWeight: 800 }}>
                  Interactive 5-Stage Threat Telemetry Pipeline
                </h3>
              </div>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Click each stage below to inspect what happens under the hood as raw packets turn into classified incidents and automated blocks.
              </p>
            </div>

            {/* Pipeline Stage Buttons */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: '10px',
                marginBottom: '20px',
              }}
            >
              {[
                { step: 1, title: '1. Ingestion', desc: 'Raw PCAP / JSON Ingest', icon: Activity, color: '#00f0ff' },
                { step: 2, title: '2. Parsing & DPI', desc: 'Protocol Header Extraction', icon: Terminal, color: '#3b82f6' },
                { step: 3, title: '3. Detection Core', desc: 'Rules & Isolation Forest ML', icon: Cpu, color: '#a855f7' },
                { step: 4, title: '4. MITRE Mapping', desc: 'TTP Correlation & Scoring', icon: Target, color: '#ff6d00' },
                { step: 5, title: '5. Auto Mitigation', desc: 'Playbooks & HTML Dossiers', icon: Shield, color: '#00ff88' },
              ].map((p) => {
                const isActive = activePipelineStep === p.step;
                return (
                  <div
                    key={p.step}
                    onClick={() => setActivePipelineStep(p.step)}
                    style={{
                      padding: '14px',
                      borderRadius: '10px',
                      cursor: 'pointer',
                      background: isActive ? 'var(--bg-card-hover)' : 'var(--bg-elevated)',
                      border: isActive ? `1px solid ${p.color}` : '1px solid var(--border-primary)',
                      boxShadow: isActive ? `0 0 16px ${p.color}33` : 'none',
                      transition: 'all 0.2s',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                      <p.icon size={16} style={{ color: p.color }} />
                      <span style={{ fontSize: '12px', fontWeight: 800, color: p.color }}>{p.title}</span>
                    </div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{p.desc}</div>
                  </div>
                );
              })}
            </div>

            {/* Pipeline Step Inspector Box */}
            <div
              style={{
                background: 'rgba(7, 10, 18, 0.95)',
                border: '1px solid var(--border-accent)',
                borderRadius: '10px',
                padding: '20px',
              }}
            >
              {activePipelineStep === 1 && (
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-cyan)', marginBottom: '8px' }}>
                    <Activity size={16} />
                    <h4 style={{ fontSize: '14px', fontWeight: 700 }}>Stage 1: Raw Telemetry & Packet Ingestion</h4>
                  </div>
                  <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '12px' }}>
                    Network telemetry enters ARES-X via binary PCAP files, Suricata EVE.json feeds, Zeek conn.logs, or synthetic traffic adapters.
                    FastAPI handles concurrent stream writes to SQLite with zero buffer drops.
                  </p>
                  <pre
                    style={{
                      background: '#020307',
                      padding: '12px',
                      borderRadius: '6px',
                      fontSize: '11px',
                      fontFamily: 'var(--font-mono)',
                      color: 'var(--accent-cyan)',
                      overflowX: 'auto',
                    }}
                  >
                    POST /api/pcap/upload &rarr; binary stream parsed via Scapy/pure-Python adapter &rarr; written to WAL buffer
                  </pre>
                </div>
              )}

              {activePipelineStep === 2 && (
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-blue)', marginBottom: '8px' }}>
                    <Terminal size={16} />
                    <h4 style={{ fontSize: '14px', fontWeight: 700 }}>Stage 2: Deep Packet Inspection (DPI) & Protocol Dissection</h4>
                  </div>
                  <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '12px' }}>
                    The engine extracts IP addresses, port numbers, transport protocols (TCP/UDP/ICMP), byte volume, packet count, and payload hex dumps.
                  </p>
                  <pre
                    style={{
                      background: '#020307',
                      padding: '12px',
                      borderRadius: '6px',
                      fontSize: '11px',
                      fontFamily: 'var(--font-mono)',
                      color: '#60a5fa',
                      overflowX: 'auto',
                    }}
                  >
                    {`{\n  "source_ip": "198.51.100.23",\n  "destination_ip": "10.0.0.1",\n  "protocol": "TCP",\n  "destination_port": 22,\n  "bytes_sent": 4820,\n  "packets": 32\n}`}
                  </pre>
                </div>
              )}

              {activePipelineStep === 3 && (
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-purple)', marginBottom: '8px' }}>
                    <Cpu size={16} />
                    <h4 style={{ fontSize: '14px', fontWeight: 700 }}>Stage 3: Dual Detection Engine (Signatures + Unsupervised ML)</h4>
                  </div>
                  <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '12px' }}>
                    1. <strong>Signature Matching</strong>: Suricata-style regex rules inspect packet payloads for known exploit patterns.<br />
                    2. <strong>Behavioral Anomaly Engine</strong>: <code>IsolationForest</code> (30 decision trees) flags statistical outliers in velocity and payload entropy without requiring existing signatures.
                  </p>
                  <pre
                    style={{
                      background: '#020307',
                      padding: '12px',
                      borderRadius: '6px',
                      fontSize: '11px',
                      fontFamily: 'var(--font-mono)',
                      color: 'var(--accent-purple)',
                      overflowX: 'auto',
                    }}
                  >
                    IsolationForest.predict([[velocity, entropy, byte_ratio]]) &rarr; Score: 0.94 &rarr; ANOMALY DETECTED
                  </pre>
                </div>
              )}

              {activePipelineStep === 4 && (
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--severity-high)', marginBottom: '8px' }}>
                    <Target size={16} />
                    <h4 style={{ fontSize: '14px', fontWeight: 700 }}>Stage 4: MITRE ATT&CK Matrix Correlation & Incident Creation</h4>
                  </div>
                  <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '12px' }}>
                    Alerts are mapped to standard MITRE Enterprise TTPs (e.g. <code>T1110</code> Brute Force, <code>T1046</code> Network Port Scan).
                    The Incident Correlator bundles related alerts from the same adversary into a single actionable incident record.
                  </p>
                  <pre
                    style={{
                      background: '#020307',
                      padding: '12px',
                      borderRadius: '6px',
                      fontSize: '11px',
                      fontFamily: 'var(--font-mono)',
                      color: 'var(--severity-high)',
                      overflowX: 'auto',
                    }}
                  >
                    Alert #41 + Alert #42 &rarr; Incident #INC-2026-09 [CRITICAL] &rarr; Risk Score: 88/100
                  </pre>
                </div>
              )}

              {activePipelineStep === 5 && (
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-green)', marginBottom: '8px' }}>
                    <Shield size={16} />
                    <h4 style={{ fontSize: '14px', fontWeight: 700 }}>Stage 5: Automated Playbook Mitigation & Executive Reporting</h4>
                  </div>
                  <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '12px' }}>
                    The Autonomous IPS enforcer triggers security playbooks (e.g., dropping malicious IP routes, updating detection rules).
                    Analysts can export tamper-evident HTML/PDF executive summary reports with a single click.
                  </p>
                  <pre
                    style={{
                      background: '#020307',
                      padding: '12px',
                      borderRadius: '6px',
                      fontSize: '11px',
                      fontFamily: 'var(--font-mono)',
                      color: 'var(--accent-green)',
                      overflowX: 'auto',
                    }}
                  >
                    Enforce: DROP src=198.51.100.23 &rarr; Generate: /api/reports/incident/INC-01/html &rarr; Email outbox notified
                  </pre>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════
          TAB 2: ALL 10 MODULES WALKTHROUGH WITH VISUAL PREVIEWS
          ═══════════════════════════════════════════════════════════ */}
      {activeTab === 'modules' && (
        <div className="animate-in" data-scroll>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(240px, 1fr) minmax(400px, 2.5fr)',
              gap: '20px',
            }}
          >
            {/* Left Module List */}
            <div className="card" style={{ padding: '12px', height: 'fit-content' }}>
              <div style={{ fontSize: '11px', fontWeight: 800, color: 'var(--text-muted)', padding: '8px 10px', letterSpacing: '0.5px' }}>
                EXPLORE ALL 10 MODULES:
              </div>
              {[
                { id: 1, name: '1. SOC Operations Dashboard', icon: Activity, tag: 'Centerpiece' },
                { id: 2, name: '2. Real-Time Alerts & Triage', icon: AlertTriangle, tag: 'Detection' },
                { id: 3, name: '3. Incidents & Playbooks', icon: FileWarning, tag: 'Mitigation' },
                { id: 4, name: '4. Events & Packet Inspector', icon: Terminal, tag: 'DPI' },
                { id: 5, name: '5. Datasets & PCAP Hub', icon: FlaskConical, tag: 'Forensics' },
                { id: 6, name: '6. MITRE ATT&CK Matrix', icon: Target, tag: 'Framework' },
                { id: 7, name: '7. Detection Rules Sandbox', icon: BookOpen, tag: 'Rules' },
                { id: 8, name: '8. AI / ML Anomaly Engine', icon: Cpu, tag: 'Zero-Day' },
                { id: 9, name: '9. DevOps & 7 Quality Gates', icon: GitBranch, tag: 'DevSecOps' },
                { id: 10, name: '10. System Health & Audit', icon: Server, tag: 'Telemetry' },
              ].map((mod) => {
                const isSelected = selectedModule === mod.id;
                return (
                  <button
                    key={mod.id}
                    onClick={() => setSelectedModule(mod.id)}
                    style={{
                      width: '100%',
                      textAlign: 'left',
                      padding: '10px 12px',
                      borderRadius: '8px',
                      background: isSelected ? 'var(--role-tag-bg)' : 'transparent',
                      border: isSelected ? '1px solid var(--role-accent)' : '1px solid transparent',
                      color: isSelected ? 'var(--role-accent)' : 'var(--text-primary)',
                      fontSize: '12px',
                      fontWeight: isSelected ? 800 : 500,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      cursor: 'pointer',
                      marginBottom: '4px',
                      transition: 'all 0.15s',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <mod.icon size={15} style={{ color: isSelected ? 'var(--role-accent)' : 'var(--text-muted)' }} />
                      <span>{mod.name}</span>
                    </div>
                    <span
                      style={{
                        fontSize: '9px',
                        padding: '1px 6px',
                        borderRadius: '4px',
                        background: isSelected ? 'var(--role-accent)' : 'var(--bg-elevated)',
                        color: isSelected ? '#020307' : 'var(--text-muted)',
                        fontWeight: 700,
                      }}
                    >
                      {mod.tag}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Right Detailed Walkthrough & Visual Reference Preview */}
            <div className="card" style={{ padding: '24px' }}>
              {selectedModule === 1 && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <div>
                      <h3 style={{ fontSize: '18px', fontWeight: 800 }}>Module 1: SOC Operations Dashboard</h3>
                      <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Real-time cyber defense headquarters & interactive global attack map</p>
                    </div>
                    <Link to="/" className="btn btn-primary btn-sm" style={{ gap: '6px' }}>
                      <span>Open Live Dashboard</span>
                      <ArrowRight size={14} />
                    </Link>
                  </div>

                  {/* Visual Reference Graphic Mockup */}
                  <div
                    style={{
                      background: 'radial-gradient(circle, #0a1124 0%, #03060e 100%)',
                      border: '1px solid var(--border-accent)',
                      borderRadius: '10px',
                      padding: '18px',
                      marginBottom: '20px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--accent-cyan)', marginBottom: '12px' }}>
                      <span>🌐 VISUAL REFERENCE: GLOBAL ATTACK MAP & HUD GAUGES</span>
                      <span style={{ color: 'var(--severity-critical)' }}>DEFCON 2: ELEVATED SHIELD</span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginBottom: '12px' }}>
                      <div style={{ background: 'rgba(0, 240, 255, 0.08)', padding: '10px', borderRadius: '6px', border: '1px solid rgba(0, 240, 255, 0.2)' }}>
                        <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>TOTAL EVENTS</div>
                        <div style={{ fontSize: '16px', fontWeight: 800, color: 'var(--accent-cyan)' }}>1,420</div>
                      </div>
                      <div style={{ background: 'rgba(255, 23, 68, 0.08)', padding: '10px', borderRadius: '6px', border: '1px solid rgba(255, 23, 68, 0.2)' }}>
                        <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>CRITICAL ALERTS</div>
                        <div style={{ fontSize: '16px', fontWeight: 800, color: 'var(--severity-critical)' }}>4 ACTIVE</div>
                      </div>
                      <div style={{ background: 'rgba(0, 255, 136, 0.08)', padding: '10px', borderRadius: '6px', border: '1px solid rgba(0, 255, 136, 0.2)' }}>
                        <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>AI CONFIDENCE</div>
                        <div style={{ fontSize: '16px', fontWeight: 800, color: 'var(--accent-green)' }}>99.4%</div>
                      </div>
                    </div>
                    <div style={{ textAlign: 'center', fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                      [ Interactive 2D Mercator Vectors & 3D Rotating Canvas with Real-Time Bezier Laser Arcs ]
                    </div>
                  </div>

                  <div style={{ fontSize: '13px', lineHeight: 1.7, color: 'var(--text-secondary)' }}>
                    <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '6px' }}>🎯 What it does in Plain English:</h4>
                    <p style={{ marginBottom: '12px' }}>
                      The Dashboard is the mission control room of ARES-X. It visualizes attacks traveling across international networks toward protected enterprise SOC hubs in real time, displays defense posture levels (DEFCON 1 to 5), and lets analysts inspect adversary IP profiles with 1 click.
                    </p>

                    <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '6px' }}>🔍 Key Features:</h4>
                    <ul style={{ paddingLeft: '20px', marginBottom: '14px' }}>
                      <li><strong>Global Attack Map</strong>: 2D Mercator and 3D rotating globe showing laser trajectory arcs from threat origins (US, RU, CN, NL, DE, BR).</li>
                      <li><strong>Dynamic Timeframe Filtering</strong>: Toggle between 1h, 6h, 12h, 24h, and 7d temporal area charts.</li>
                      <li><strong>Feed Refresh Switcher</strong>: Select Live (5s), Normal (15s), Slow (60s), or Paused telemetry.</li>
                      <li><strong>Adversary Node Dossier</strong>: Click any source IP to view country origin, attack type, MITRE technique, and enforce an autonomous drop rule.</li>
                    </ul>
                  </div>
                </div>
              )}

              {selectedModule === 2 && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <div>
                      <h3 style={{ fontSize: '18px', fontWeight: 800 }}>Module 2: Real-Time Alerts & Threat Triage</h3>
                      <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Classified threat triage with status lifecycle and MITRE tagging</p>
                    </div>
                    <Link to="/alerts" className="btn btn-primary btn-sm" style={{ gap: '6px' }}>
                      <span>Open Alerts Page</span>
                      <ArrowRight size={14} />
                    </Link>
                  </div>

                  <div style={{ fontSize: '13px', lineHeight: 1.7, color: 'var(--text-secondary)' }}>
                    <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '6px' }}>🎯 What it does in Plain English:</h4>
                    <p style={{ marginBottom: '12px' }}>
                      When incoming network packets trigger a detection rule or machine learning threshold, an <strong>Alert</strong> is generated.
                      Each alert is classified by severity (<code>CRITICAL</code>, <code>HIGH</code>, <code>MEDIUM</code>, <code>LOW</code>, <code>INFO</code>) and given a 0-100 risk score.
                    </p>

                    <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '6px' }}>🔄 Alert Lifecycle Stages:</h4>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '14px' }}>
                      <span className="badge badge-critical">NEW (Unassigned)</span> &rarr;
                      <span className="badge badge-high">INVESTIGATING</span> &rarr;
                      <span className="badge badge-medium">MITIGATED</span> &rarr;
                      <span className="badge badge-low">CLOSED (Resolved)</span>
                    </div>
                  </div>
                </div>
              )}

              {selectedModule === 3 && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <div>
                      <h3 style={{ fontSize: '18px', fontWeight: 800 }}>Module 3: Incidents & Automated Response Playbooks</h3>
                      <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Multi-stage alert correlation into master security cases</p>
                    </div>
                    <Link to="/incidents" className="btn btn-primary btn-sm" style={{ gap: '6px' }}>
                      <span>Open Incidents Page</span>
                      <ArrowRight size={14} />
                    </Link>
                  </div>

                  <div style={{ fontSize: '13px', lineHeight: 1.7, color: 'var(--text-secondary)' }}>
                    <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '6px' }}>🎯 What it does in Plain English:</h4>
                    <p style={{ marginBottom: '12px' }}>
                      A sophisticated cyber attack often generates dozens of related alerts (e.g. initial port scan &rarr; brute force login &rarr; malware download).
                      Instead of making analysts read 50 alerts individually, the <strong>Incident Correlator</strong> groups them into one master incident dossier and runs automated mitigation playbooks.
                    </p>
                  </div>
                </div>
              )}

              {selectedModule === 4 && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <div>
                      <h3 style={{ fontSize: '18px', fontWeight: 800 }}>Module 4: Events Telemetry & Deep Packet Inspection (DPI)</h3>
                      <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Raw packet feed with protocol dissection and hex/ASCII inspector</p>
                    </div>
                    <Link to="/events" className="btn btn-primary btn-sm" style={{ gap: '6px' }}>
                      <span>Open Events Page</span>
                      <ArrowRight size={14} />
                    </Link>
                  </div>

                  <div style={{ fontSize: '13px', lineHeight: 1.7, color: 'var(--text-secondary)' }}>
                    <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '6px' }}>🎯 What it does in Plain English:</h4>
                    <p style={{ marginBottom: '12px' }}>
                      The Events module shows the raw security CCTV tape of all network communications entering the system.
                      Analysts can click on any individual packet to view its complete Hex Dump and ASCII translation.
                    </p>
                  </div>
                </div>
              )}

              {selectedModule === 5 && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <div>
                      <h3 style={{ fontSize: '18px', fontWeight: 800 }}>Module 5: Forensic Datasets & PCAP Ingestion Hub</h3>
                      <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Pre-loaded cyber attack benchmarks & custom file drag-and-drop</p>
                    </div>
                    <Link to="/pcap" className="btn btn-primary btn-sm" style={{ gap: '6px' }}>
                      <span>Open Datasets Hub</span>
                      <ArrowRight size={14} />
                    </Link>
                  </div>

                  <div style={{ fontSize: '13px', lineHeight: 1.7, color: 'var(--text-secondary)' }}>
                    <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '6px' }}>📦 Built-in Forensic Scenarios:</h4>
                    <ul style={{ paddingLeft: '20px', marginBottom: '14px' }}>
                      <li><strong>APT29 Lateral Movement</strong>: Multi-stage Russian state-sponsored nation-state emulation.</li>
                      <li><strong>CIC-IDS2017 Botnet</strong>: High-volume TCP SYN flood and UDP reflection DDoS.</li>
                      <li><strong>OWASP Zero-Day Suite</strong>: Log4Shell (CVE-2021-44228), Spring4Shell, and SQL injection bypasses.</li>
                      <li><strong>NSL-KDD Reconnaissance</strong>: Stealth FIN scans and aggressive Nmap network discovery.</li>
                    </ul>
                  </div>
                </div>
              )}

              {selectedModule === 6 && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <div>
                      <h3 style={{ fontSize: '18px', fontWeight: 800 }}>Module 6: MITRE ATT&CK Matrix Navigator</h3>
                      <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Industry standard cyber adversary tactics & techniques matrix</p>
                    </div>
                    <Link to="/mitre" className="btn btn-primary btn-sm" style={{ gap: '6px' }}>
                      <span>Open MITRE Matrix</span>
                      <ArrowRight size={14} />
                    </Link>
                  </div>

                  <div style={{ fontSize: '13px', lineHeight: 1.7, color: 'var(--text-secondary)' }}>
                    <p style={{ marginBottom: '12px' }}>
                      ARES-X maps all detected anomalies directly onto the globally standard <strong>MITRE ATT&CK Enterprise Matrix</strong>, giving SOC analysts instant context on attacker objectives across Reconnaissance, Initial Access, Execution, Persistence, and Exfiltration.
                    </p>
                  </div>
                </div>
              )}

              {selectedModule === 7 && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <div>
                      <h3 style={{ fontSize: '18px', fontWeight: 800 }}>Module 7: Detection Rules Engine & Sandbox</h3>
                      <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Suricata-style rule authoring and live payload sandbox</p>
                    </div>
                    <Link to="/rules" className="btn btn-primary btn-sm" style={{ gap: '6px' }}>
                      <span>Open Rules Page</span>
                      <ArrowRight size={14} />
                    </Link>
                  </div>

                  <div style={{ fontSize: '13px', lineHeight: 1.7, color: 'var(--text-secondary)' }}>
                    <p style={{ marginBottom: '12px' }}>
                      Write custom signature rules using Suricata syntax and immediately test them against raw packet payloads in the interactive <strong>Rule Sandbox</strong>.
                    </p>
                  </div>
                </div>
              )}

              {selectedModule === 8 && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <div>
                      <h3 style={{ fontSize: '18px', fontWeight: 800 }}>Module 8: AI / ML Behavioral Anomaly Engine</h3>
                      <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Unsupervised scikit-learn Isolation Forest decision boundary</p>
                    </div>
                    <Link to="/" className="btn btn-primary btn-sm" style={{ gap: '6px' }}>
                      <span>Inspect on Dashboard</span>
                      <ArrowRight size={14} />
                    </Link>
                  </div>

                  <div style={{ fontSize: '13px', lineHeight: 1.7, color: 'var(--text-secondary)' }}>
                    <p style={{ marginBottom: '12px' }}>
                      The AI Anomaly Engine uses an <strong>Isolation Forest</strong> algorithm to detect novel zero-day attacks without needing prior rule signatures.
                      Adjust the cutoff threshold slider on the SOC dashboard to inspect how the decision boundary classifies feature outliers.
                    </p>
                  </div>
                </div>
              )}

              {selectedModule === 9 && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <div>
                      <h3 style={{ fontSize: '18px', fontWeight: 800 }}>Module 9: DevOps & 7 Automated CI/CD Quality Gates</h3>
                      <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Automated DevSecOps pipeline with Chaos failure injection</p>
                    </div>
                    <Link to="/devops" className="btn btn-primary btn-sm" style={{ gap: '6px' }}>
                      <span>Open DevOps Hub</span>
                      <ArrowRight size={14} />
                    </Link>
                  </div>

                  <div style={{ fontSize: '13px', lineHeight: 1.7, color: 'var(--text-secondary)' }}>
                    <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '6px' }}>🛡️ The 7 Shift-Left Quality Gates:</h4>
                    <ol style={{ paddingLeft: '20px', marginBottom: '14px' }}>
                      <li><strong>Gate 1: Code Quality & Linting</strong> (oxlint / PEP-8 standards)</li>
                      <li><strong>Gate 2: Strict TypeScript Gate</strong> (Zero compile-time type discrepancies)</li>
                      <li><strong>Gate 3: Pytest Suite</strong> (38 automated unit & integration tests)</li>
                      <li><strong>Gate 4: Gitleaks Secret Scanner</strong> (Blocks API keys & private credentials)</li>
                      <li><strong>Gate 5: Bandit SAST</strong> (Python AST static security vulnerability analysis)</li>
                      <li><strong>Gate 6: Multi-Stage Docker Packaging</strong> (Ultra-lean container builds)</li>
                      <li><strong>Gate 7: Zero-Downtime Health Probes</strong> (Automated restart bounds)</li>
                    </ol>
                  </div>
                </div>
              )}

              {selectedModule === 10 && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <div>
                      <h3 style={{ fontSize: '18px', fontWeight: 800 }}>Module 10: System Health & Immutable Audit Trail</h3>
                      <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Container telemetry, database status, and compliance logging</p>
                    </div>
                    <Link to="/health" className="btn btn-primary btn-sm" style={{ gap: '6px' }}>
                      <span>Open Health Page</span>
                      <ArrowRight size={14} />
                    </Link>
                  </div>

                  <div style={{ fontSize: '13px', lineHeight: 1.7, color: 'var(--text-secondary)' }}>
                    <p style={{ marginBottom: '12px' }}>
                      Real-time CPU, RAM, and Disk telemetry verifying resource compliance (&le; 512 MB memory footprint), paired with an immutable audit log recording every user action for forensic compliance.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════
          TAB 3: SEARCHABLE CYBERSECURITY & DEVOPS GLOSSARY
          ═══════════════════════════════════════════════════════════ */}
      {activeTab === 'glossary' && (
        <div className="animate-in" data-scroll>
          {/* Search & Filter Toolbar */}
          <div
            className="card"
            style={{
              padding: '16px 20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '14px',
              marginBottom: '20px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1, minWidth: '240px' }}>
              <Search size={16} style={{ color: 'var(--text-muted)' }} />
              <input
                type="text"
                placeholder="Search glossary terms (e.g. IDPS, Isolation Forest, Gitleaks, WAL)..."
                value={glossarySearch}
                onChange={(e) => setGlossarySearch(e.target.value)}
                style={{
                  width: '100%',
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text-primary)',
                  fontSize: '13px',
                  outline: 'none',
                }}
              />
              {glossarySearch && (
                <button
                  onClick={() => setGlossarySearch('')}
                  style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
                >
                  ✕
                </button>
              )}
            </div>

            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {['All', 'Cybersecurity', 'Machine Learning', 'DevOps & Cloud', 'Architecture'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setGlossaryCategory(cat)}
                  style={{
                    padding: '4px 10px',
                    borderRadius: '6px',
                    fontSize: '11px',
                    fontWeight: 600,
                    border: 'none',
                    cursor: 'pointer',
                    background: glossaryCategory === cat ? 'var(--role-accent)' : 'var(--bg-elevated)',
                    color: glossaryCategory === cat ? '#020307' : 'var(--text-secondary)',
                    transition: 'all 0.15s',
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Glossary Term Cards */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: '16px',
            }}
          >
            {filteredGlossary.map((item) => (
              <div
                key={item.term}
                className="card"
                style={{
                  padding: '18px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <h4 style={{ fontSize: '14px', fontWeight: 800, color: 'var(--text-primary)' }}>{item.term}</h4>
                    <span
                      style={{
                        fontSize: '10px',
                        padding: '2px 8px',
                        borderRadius: '4px',
                        background: 'var(--bg-elevated)',
                        color: 'var(--role-accent)',
                        fontWeight: 700,
                      }}
                    >
                      {item.category}
                    </span>
                  </div>

                  <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '10px' }}>
                    {item.definition}
                  </p>

                  <div
                    style={{
                      background: 'rgba(0,0,0,0.3)',
                      padding: '8px 10px',
                      borderRadius: '6px',
                      fontSize: '11px',
                      color: 'var(--text-muted)',
                      borderLeft: '2px solid var(--role-accent)',
                      marginBottom: '12px',
                    }}
                  >
                    <strong style={{ color: 'var(--text-primary)' }}>Real-World Example:</strong> {item.example}
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '8px', borderTop: '1px solid var(--border-primary)' }}>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Found in: {item.foundIn}</span>
                  <Link
                    to={item.route}
                    style={{
                      fontSize: '11px',
                      color: 'var(--accent-cyan)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      fontWeight: 600,
                      textDecoration: 'none',
                    }}
                  >
                    <span>View Module</span>
                    <ExternalLink size={12} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════
          TAB 4: INTERACTIVE BEGINNER KNOWLEDGE CHECK (QUIZ)
          ═══════════════════════════════════════════════════════════ */}
      {activeTab === 'quiz' && (
        <div className="animate-in" data-scroll style={{ maxWidth: '840px', margin: '0 auto' }}>
          <div className="card" style={{ padding: '24px', marginBottom: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: 800 }}>ARES-X Cybersecurity & DevOps Knowledge Check</h3>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  Test your understanding of intrusion detection, isolation forest ML, and DevSecOps quality gates.
                </p>
              </div>

              {quizSubmitted && (
                <div
                  style={{
                    fontSize: '14px',
                    fontWeight: 800,
                    padding: '6px 14px',
                    borderRadius: '8px',
                    background: handleCalculateScore() >= 3 ? 'rgba(0, 255, 136, 0.15)' : 'rgba(255, 109, 0, 0.15)',
                    color: handleCalculateScore() >= 3 ? 'var(--accent-green)' : 'var(--severity-high)',
                    border: `1px solid ${handleCalculateScore() >= 3 ? 'var(--accent-green)' : 'var(--severity-high)'}`,
                  }}
                >
                  Score: {handleCalculateScore()} / {QUIZ_QUESTIONS.length}
                </div>
              )}
            </div>

            {/* Questions list */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {QUIZ_QUESTIONS.map((q, qIndex) => {
                const selectedOption = quizAnswers[q.id];
                return (
                  <div
                    key={q.id}
                    style={{
                      background: 'var(--bg-elevated)',
                      border: '1px solid var(--border-primary)',
                      borderRadius: '10px',
                      padding: '18px',
                    }}
                  >
                    <div style={{ fontSize: '11px', fontWeight: 800, color: 'var(--accent-cyan)', marginBottom: '4px' }}>
                      QUESTION {qIndex + 1} OF {QUIZ_QUESTIONS.length}
                    </div>
                    <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '8px' }}>
                      {q.question}
                    </h4>

                    <div
                      style={{
                        background: 'rgba(0,0,0,0.3)',
                        padding: '6px 10px',
                        borderRadius: '6px',
                        fontSize: '11px',
                        color: 'var(--text-muted)',
                        marginBottom: '12px',
                        fontStyle: 'italic',
                      }}
                    >
                      Scenario: {q.scenario}
                    </div>

                    {/* Radio Options */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {q.options.map((opt, optIndex) => {
                        const isChosen = selectedOption === optIndex;
                        let borderColor = 'var(--border-primary)';
                        let bg = 'rgba(10, 15, 29, 0.6)';

                        if (quizSubmitted) {
                          if (opt.correct) {
                            borderColor = 'var(--accent-green)';
                            bg = 'rgba(0, 255, 136, 0.1)';
                          } else if (isChosen && !opt.correct) {
                            borderColor = 'var(--severity-critical)';
                            bg = 'rgba(255, 23, 68, 0.1)';
                          }
                        } else if (isChosen) {
                          borderColor = 'var(--role-accent)';
                          bg = 'var(--role-tag-bg)';
                        }

                        return (
                          <div
                            key={optIndex}
                            onClick={() => handleSelectQuizOption(q.id, optIndex)}
                            style={{
                              padding: '10px 14px',
                              borderRadius: '8px',
                              border: `1px solid ${borderColor}`,
                              background: bg,
                              cursor: quizSubmitted ? 'default' : 'pointer',
                              display: 'flex',
                              alignItems: 'flex-start',
                              gap: '10px',
                              fontSize: '12px',
                              color: 'var(--text-primary)',
                              transition: 'all 0.15s',
                            }}
                          >
                            <div
                              style={{
                                width: '16px',
                                height: '16px',
                                borderRadius: '50%',
                                border: `1px solid ${isChosen ? 'var(--role-accent)' : 'var(--border-primary)'}`,
                                background: isChosen ? 'var(--role-accent)' : 'transparent',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                marginTop: '2px',
                                flexShrink: 0,
                              }}
                            >
                              {isChosen && <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#020307' }} />}
                            </div>
                            <div style={{ flex: 1 }}>
                              <span>{opt.text}</span>
                              {quizSubmitted && isChosen && (
                                <div
                                  style={{
                                    marginTop: '6px',
                                    fontSize: '11px',
                                    color: opt.correct ? 'var(--accent-green)' : 'var(--severity-critical)',
                                    fontWeight: 600,
                                  }}
                                >
                                  {opt.explanation}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Quiz Submit Button */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px' }}>
              {quizSubmitted ? (
                <button
                  className="btn btn-secondary"
                  onClick={() => {
                    setQuizAnswers({});
                    setQuizSubmitted(false);
                  }}
                >
                  <RefreshCw size={14} /> Retake Assessment
                </button>
              ) : (
                <button
                  className="btn btn-primary"
                  onClick={() => setQuizSubmitted(true)}
                  disabled={Object.keys(quizAnswers).length < QUIZ_QUESTIONS.length}
                >
                  <Award size={15} /> Check Answers & Calculate Score
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════
          TAB 5: ONE-CLICK INTERACTIVE DEMO LAB
          ═══════════════════════════════════════════════════════════ */}
      {activeTab === 'demolab' && (
        <div className="animate-in" data-scroll style={{ maxWidth: '840px', margin: '0 auto' }}>
          <div className="card" style={{ padding: '24px' }}>
            <div style={{ marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Zap size={18} style={{ color: 'var(--accent-cyan)' }} />
                <h3 style={{ fontSize: '16px', fontWeight: 800 }}>One-Click Interactive Simulation Lab</h3>
              </div>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Safely simulate real-world cyber attack scenarios and watch how the detection pipeline processes them live.
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
              <div className="card" style={{ padding: '18px', background: 'var(--bg-elevated)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  <Shield size={16} style={{ color: 'var(--severity-critical)' }} />
                  <h4 style={{ fontSize: '14px', fontWeight: 700 }}>SSH Brute-Force Burst</h4>
                </div>
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '14px', lineHeight: 1.5 }}>
                  Generates 15 rapid failed credential attempts targeting port 22. Triggers behavioral MITRE T1110 detection.
                </p>
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => handleTriggerLab('bruteforce')}
                  disabled={demoLoading === 'bruteforce'}
                  style={{ width: '100%' }}
                >
                  {demoLoading === 'bruteforce' ? 'Injecting Packets...' : 'Simulate Brute Force'}
                </button>
              </div>

              <div className="card" style={{ padding: '18px', background: 'var(--bg-elevated)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  <Target size={16} style={{ color: 'var(--accent-cyan)' }} />
                  <h4 style={{ fontSize: '14px', fontWeight: 700 }}>Nmap Reconnaissance Scan</h4>
                </div>
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '14px', lineHeight: 1.5 }}>
                  Simulates multi-port network service discovery matching MITRE T1046.
                </p>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => handleTriggerLab('portscan')}
                  disabled={demoLoading === 'portscan'}
                  style={{ width: '100%' }}
                >
                  {demoLoading === 'portscan' ? 'Injecting Scan...' : 'Simulate Port Scan'}
                </button>
              </div>

              <div className="card" style={{ padding: '18px', background: 'var(--bg-elevated)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  <FlaskConical size={16} style={{ color: 'var(--accent-purple)' }} />
                  <h4 style={{ fontSize: '14px', fontWeight: 700 }}>APT29 Lateral Movement</h4>
                </div>
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '14px', lineHeight: 1.5 }}>
                  Injects curated nation-state LSASS memory dump and lateral propagation telemetry.
                </p>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => handleTriggerLab('apt29')}
                  disabled={demoLoading === 'apt29'}
                  style={{ width: '100%' }}
                >
                  {demoLoading === 'apt29' ? 'Injecting APT29...' : 'Load APT29 Forensics'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
