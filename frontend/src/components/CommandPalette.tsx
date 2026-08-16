import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  LayoutDashboard,
  AlertTriangle,
  FileWarning,
  Activity,
  Target,
  FlaskConical,
  BookOpen,
  Cpu,
  ScrollText,
  Settings,
  X,
  CornerDownLeft,
} from 'lucide-react';

interface CommandItem {
  id: string;
  title: string;
  category: string;
  path: string;
  icon: React.ComponentType<{ size?: number; style?: React.CSSProperties }>;
  shortcut?: string;
}

export const CommandPalette: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement | null>(null);

  const items: CommandItem[] = [
    { id: 'dash', title: 'Dashboard Overview', category: 'Navigation', path: '/', icon: LayoutDashboard, shortcut: 'G D' },
    { id: 'alerts', title: 'Active Threat Alerts', category: 'Navigation', path: '/alerts', icon: AlertTriangle, shortcut: 'G A' },
    { id: 'incidents', title: 'Incident Response Center', category: 'Navigation', path: '/incidents', icon: FileWarning, shortcut: 'G I' },
    { id: 'events', title: 'Raw Telemetry & Stream Browser', category: 'Navigation', path: '/events', icon: Activity, shortcut: 'G E' },
    { id: 'mitre', title: 'MITRE ATT&CK Enterprise Matrix', category: 'Analysis', path: '/mitre', icon: Target, shortcut: 'G M' },
    { id: 'pcap', title: 'PCAP Forensics Sandbox Lab', category: 'Analysis', path: '/pcap', icon: FlaskConical, shortcut: 'G P' },
    { id: 'rules', title: 'Detection Rules & Heuristics', category: 'Analysis', path: '/rules', icon: BookOpen, shortcut: 'G R' },
    { id: 'health', title: 'System Health & Sensor Telemetry', category: 'System', path: '/health', icon: Cpu, shortcut: 'G H' },
    { id: 'audit', title: 'Audit & Compliance Ledger', category: 'System', path: '/audit', icon: ScrollText, shortcut: 'G L' },
    { id: 'settings', title: 'Security & Platform Settings', category: 'System', path: '/settings', icon: Settings, shortcut: 'G S' },
  ];

  // Listen for Ctrl+K or Cmd+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      } else if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setSelectedIndex(0);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  const filteredItems = items.filter((item) =>
    item.title.toLowerCase().includes(query.toLowerCase()) ||
    item.category.toLowerCase().includes(query.toLowerCase())
  );

  const handleSelect = (path: string) => {
    navigate(path);
    setIsOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % Math.max(1, filteredItems.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + filteredItems.length) % Math.max(1, filteredItems.length));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredItems[selectedIndex]) {
        handleSelect(filteredItems[selectedIndex].path);
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="command-palette-backdrop"
      onClick={() => setIsOpen(false)}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(5, 8, 15, 0.75)',
        backdropFilter: 'blur(16px)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        paddingTop: '15vh',
        animation: 'fade-in 0.2s ease-out',
      }}
    >
      <div
        className="command-palette-modal"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '560px',
          background: 'var(--glass-bg)',
          border: '1px solid var(--border-accent)',
          borderRadius: '16px',
          boxShadow: 'var(--shadow-glow-cyan), 0 24px 48px rgba(0,0,0,0.7)',
          overflow: 'hidden',
          animation: 'slide-in 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {/* Search Input */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '16px 20px',
            borderBottom: '1px solid var(--border-primary)',
          }}
        >
          <Search size={18} style={{ color: 'var(--accent-cyan)' }} />
          <input
            ref={inputRef}
            type="text"
            placeholder="Type a command, page, or search module..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: 'var(--text-primary)',
              fontSize: '15px',
              fontFamily: 'var(--font-sans)',
            }}
          />
          <button
            onClick={() => setIsOpen(false)}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Results List */}
        <div
          style={{
            maxHeight: '340px',
            overflowY: 'auto',
            padding: '8px',
          }}
        >
          {filteredItems.length === 0 ? (
            <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
              No matching modules found
            </div>
          ) : (
            filteredItems.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              const Icon = item.icon;
              return (
                <div
                  key={item.id}
                  onClick={() => handleSelect(item.path)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    background: isSelected ? 'rgba(0, 240, 255, 0.12)' : 'transparent',
                    border: isSelected ? '1px solid var(--border-accent)' : '1px solid transparent',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div
                      style={{
                        padding: '6px',
                        borderRadius: '6px',
                        background: isSelected ? 'rgba(0, 240, 255, 0.2)' : 'var(--bg-elevated)',
                        color: isSelected ? 'var(--accent-cyan)' : 'var(--text-secondary)',
                      }}
                    >
                      <Icon size={16} />
                    </div>
                    <div>
                      <div
                        style={{
                          fontSize: '13px',
                          fontWeight: 600,
                          color: isSelected ? 'var(--accent-cyan)' : 'var(--text-primary)',
                        }}
                      >
                        {item.title}
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{item.category}</div>
                    </div>
                  </div>

                  {isSelected && (
                    <span
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        fontSize: '11px',
                        color: 'var(--accent-cyan)',
                        fontFamily: 'var(--font-mono)',
                      }}
                    >
                      Jump <CornerDownLeft size={12} />
                    </span>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div
          style={{
            padding: '10px 20px',
            borderTop: '1px solid var(--border-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '11px',
            color: 'var(--text-muted)',
            background: 'var(--bg-secondary)',
          }}
        >
          <span>Use &uarr; &darr; to navigate &bull; Enter to select</span>
          <span>
            <kbd style={{ padding: '2px 6px', background: 'var(--bg-elevated)', borderRadius: '4px' }}>ESC</kbd> to close
          </span>
        </div>
      </div>
    </div>
  );
};

export default CommandPalette;
