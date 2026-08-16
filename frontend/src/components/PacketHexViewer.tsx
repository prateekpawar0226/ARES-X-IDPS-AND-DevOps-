import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Terminal, Copy, Check, X, Shield, Cpu } from 'lucide-react';
import soundEngine from '../utils/soundEngine';

interface PacketHexViewerProps {
  payload?: string | null;
  protocol?: string | null;
  sourceIp?: string | null;
  destIp?: string | null;
  isOpen: boolean;
  onClose: () => void;
}

export const PacketHexViewer: React.FC<PacketHexViewerProps> = ({
  payload,
  protocol = 'TCP',
  sourceIp = '192.168.1.100',
  destIp = '10.0.0.1',
  isOpen,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen) {
      soundEngine.playModalOpen();
    }
  }, [isOpen]);

  if (!isOpen || typeof document === 'undefined') return null;

  // Generate synthetic hex bytes from payload or default network packet
  const rawString = payload || `SYN_PACKET_HDR[proto=${protocol},src=${sourceIp},dst=${destIp},flags=0x02,win=64240,len=60,mss=1460,tsval=284918239]`;
  const bytes: number[] = [];
  for (let i = 0; i < Math.min(rawString.length, 128); i++) {
    bytes.push(rawString.charCodeAt(i));
  }

  // Format into 16-byte rows
  const rows: { offset: string; hex: string[]; ascii: string }[] = [];
  for (let i = 0; i < bytes.length; i += 16) {
    const chunk = bytes.slice(i, i + 16);
    const offset = i.toString(16).padStart(8, '0');
    const hex = chunk.map((b) => b.toString(16).padStart(2, '0').toUpperCase());
    const ascii = chunk.map((b) => (b >= 32 && b <= 126 ? String.fromCharCode(b) : '.')).join('');
    rows.push({ offset, hex, ascii });
  }

  const handleCopy = () => {
    soundEngine.playClick();
    navigator.clipboard.writeText(rawString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return createPortal(
    <div
      className="modal-backdrop"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(5, 8, 15, 0.85)',
        backdropFilter: 'blur(20px)',
        zIndex: 100000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
        animation: 'modal-fade-in 0.2s ease-out',
      }}
    >
      <div
        className="packet-hex-modal card-glass"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '720px',
          background: 'rgba(10, 15, 29, 0.95)',
          border: '1px solid var(--border-accent)',
          borderRadius: '16px',
          boxShadow: '0 25px 60px rgba(0, 0, 0, 0.8), var(--shadow-glow-cyan)',
          overflow: 'hidden',
          animation: 'modal-scale-in 0.26s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '16px 20px',
            borderBottom: '1px solid var(--border-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'var(--bg-secondary)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Terminal size={18} style={{ color: 'var(--accent-cyan)' }} />
            <div>
              <h3 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)' }}>
                Deep Packet Forensic Hex Dissector
              </h3>
              <p style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                {protocol} • {sourceIp} &rarr; {destIp} • {bytes.length} bytes captured
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button onClick={handleCopy} className="btn btn-secondary btn-sm" style={{ padding: '4px 10px' }}>
              {copied ? <Check size={12} style={{ color: 'var(--accent-green)' }} /> : <Copy size={12} />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
            <button
              onClick={onClose}
              className="btn btn-secondary btn-sm"
              style={{ padding: '4px 8px', borderRadius: '6px' }}
            >
              <X size={14} />
            </button>
          </div>
        </div>

        {/* Info Ribbon */}
        <div
          style={{
            padding: '8px 20px',
            background: 'rgba(0, 240, 255, 0.05)',
            borderBottom: '1px solid var(--border-primary)',
            display: 'flex',
            gap: '16px',
            fontSize: '11px',
            color: 'var(--text-secondary)',
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Shield size={12} style={{ color: 'var(--role-accent)' }} /> Safe Sandbox
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Cpu size={12} style={{ color: 'var(--accent-green)' }} /> Stream Offset: 0x00000000
          </span>
        </div>

        {/* Hex Grid */}
        <div
          style={{
            padding: '16px 20px',
            fontFamily: 'var(--font-mono)',
            fontSize: '12px',
            maxHeight: '380px',
            overflowY: 'auto',
            background: 'var(--bg-primary)',
          }}
        >
          {/* Hex Column Headers */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '80px 1fr 140px',
              paddingBottom: '8px',
              borderBottom: '1px solid var(--border-primary)',
              color: 'var(--text-muted)',
              fontSize: '10px',
              letterSpacing: '1px',
            }}
          >
            <span>OFFSET</span>
            <span>00 01 02 03 04 05 06 07  08 09 0A 0B 0C 0D 0E 0F</span>
            <span>DECODED ASCII</span>
          </div>

          {/* Hex Rows */}
          {rows.map((row, idx) => (
            <div
              key={idx}
              style={{
                display: 'grid',
                gridTemplateColumns: '80px 1fr 140px',
                padding: '4px 0',
                borderBottom: '1px solid rgba(255, 255, 255, 0.03)',
                lineHeight: '1.4',
              }}
            >
              <span style={{ color: 'var(--role-accent)', fontWeight: 600 }}>{row.offset}</span>
              <span style={{ color: 'var(--text-primary)', wordSpacing: '4px' }}>
                {row.hex.slice(0, 8).join(' ')} &nbsp; {row.hex.slice(8).join(' ')}
              </span>
              <span
                style={{
                  color: 'var(--accent-green)',
                  letterSpacing: '1px',
                  whiteSpace: 'pre',
                }}
              >
                {row.ascii}
              </span>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div
          style={{
            padding: '10px 20px',
            borderTop: '1px solid var(--border-primary)',
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '11px',
            color: 'var(--text-muted)',
            background: 'var(--bg-secondary)',
          }}
        >
          <span>Non-destructive, sandboxed payload disassembly</span>
          <button onClick={onClose} className="btn btn-primary btn-sm">
            Close Inspector
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default PacketHexViewer;
