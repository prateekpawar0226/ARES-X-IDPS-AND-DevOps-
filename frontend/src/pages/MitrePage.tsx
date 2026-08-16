import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ExternalLink, Shield, Target, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { mitreAPI } from '../services/api';
import type { MitreTechnique } from '../types';
import Modal from '../components/Modal';
import soundEngine from '../utils/soundEngine';

interface TacticGroup {
  id: string;
  name: string;
  techniques: Array<{
    id?: string;
    technique_id: string;
    name: string;
    alert_count?: number;
    detection_count?: number;
    description?: string;
    url?: string;
  }>;
}

export default function MitrePage() {
  const [selectedTechniqueId, setSelectedTechniqueId] = useState<string | null>(null);

  const { data: matrixData, isLoading } = useQuery<any>({
    queryKey: ['mitre-matrix'],
    queryFn: () => mitreAPI.getMatrix(),
  });

  const { data: techniqueDetail } = useQuery<MitreTechnique>({
    queryKey: ['mitre-technique', selectedTechniqueId],
    queryFn: () => mitreAPI.getTechnique(selectedTechniqueId!),
    enabled: !!selectedTechniqueId,
  });

  // Normalize tactics array regardless of API payload format
  const tactics: TacticGroup[] = (() => {
    if (!matrixData) return [];
    if (Array.isArray(matrixData.tactics)) {
      return matrixData.tactics;
    }
    if (Array.isArray(matrixData)) {
      return matrixData;
    }
    // If returned as key-value map { "Tactic": [techniques] }
    if (typeof matrixData === 'object') {
      return Object.entries(matrixData)
        .filter(([key]) => key !== 'total_tactics' && key !== 'total_techniques')
        .map(([name, techs]) => ({
          id: name.toLowerCase().replace(/\s+/g, '_'),
          name,
          techniques: Array.isArray(techs) ? techs : [],
        }));
    }
    return [];
  })();

  const totalTechniques = tactics.reduce((sum, t) => sum + (t.techniques?.length || 0), 0);
  const activeDetections = tactics.reduce(
    (sum, t) => sum + (t.techniques?.reduce((s, tech) => s + (tech.alert_count || tech.detection_count || 0), 0) || 0),
    0
  );

  return (
    <div className="animate-in">
      <div className="page-header" style={{ marginBottom: '16px' }}>
        <div>
          <h2>MITRE ATT&CK Enterprise Matrix</h2>
          <p className="page-header-sub">
            Real-time tactical mapping and telemetry correlation across {tactics.length} enterprise tactics
          </p>
        </div>

        {/* Quick KPI Badges */}
        <div style={{ display: 'flex', gap: '10px' }}>
          <div style={{ padding: '6px 12px', background: 'var(--bg-secondary)', border: '1px solid var(--border-primary)', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Target size={14} style={{ color: 'var(--accent-cyan)' }} />
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Tactics:</span>
            <strong style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>{tactics.length}</strong>
          </div>
          <div style={{ padding: '6px 12px', background: 'var(--bg-secondary)', border: '1px solid var(--border-primary)', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CheckCircle2 size={14} style={{ color: 'var(--accent-green)' }} />
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Techniques:</span>
            <strong style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>{totalTechniques}</strong>
          </div>
          <div style={{ padding: '6px 12px', background: 'var(--bg-secondary)', border: '1px solid var(--border-primary)', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertTriangle size={14} style={{ color: 'var(--severity-critical)' }} />
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Active Alerts:</span>
            <strong style={{ color: 'var(--severity-critical)', fontFamily: 'var(--font-mono)' }}>{activeDetections}</strong>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="loading-center"><div className="loading-spinner" /></div>
      ) : tactics.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '48px', color: 'var(--text-muted)' }}>
          <Target size={32} style={{ margin: '0 auto 12px', color: 'var(--role-accent)', opacity: 0.6 }} />
          <h3 style={{ fontSize: '16px', color: 'var(--text-primary)', marginBottom: '6px' }}>Initializing MITRE Knowledge Base</h3>
          <p style={{ fontSize: '13px' }}>Seeding enterprise tactics and technique mappings...</p>
        </div>
      ) : (
        <div
          className="mitre-matrix-container"
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${tactics.length}, minmax(160px, 1fr))`,
            gap: '10px',
            overflowX: 'auto',
            paddingBottom: '20px',
          }}
        >
          {tactics.map((tactic) => (
            <div
              key={tactic.id || tactic.name}
              className="mitre-column card"
              style={{
                padding: '12px',
                background: 'rgba(6, 10, 20, 0.92)',
                borderRadius: '12px',
                border: '1px solid var(--border-primary)',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                minWidth: '160px',
              }}
            >
              {/* Column Header */}
              <div
                style={{
                  paddingBottom: '8px',
                  borderBottom: '1px solid var(--border-primary)',
                  minHeight: '48px',
                }}
              >
                <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--role-accent)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  {tactic.name}
                </div>
                <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '2px' }}>
                  {tactic.techniques?.length || 0} techniques
                </div>
              </div>

              {/* Techniques List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {(tactic.techniques || []).map((tech) => {
                  const alertCount = tech.alert_count ?? tech.detection_count ?? 0;
                  const hasAlerts = alertCount > 0;
                  const techId = tech.technique_id || tech.id || '';

                  return (
                    <div
                      key={techId}
                      className={`mitre-cell ${hasAlerts ? 'has-alerts' : ''}`}
                      style={{
                        padding: '10px 12px',
                        background: hasAlerts ? 'rgba(255, 23, 68, 0.14)' : 'var(--bg-secondary)',
                        border: `1px solid ${hasAlerts ? 'rgba(255, 23, 68, 0.5)' : 'var(--border-primary)'}`,
                        borderRadius: '8px',
                        cursor: 'pointer',
                        transition: 'all var(--transition-fast)',
                        boxShadow: hasAlerts ? '0 0 12px rgba(255, 23, 68, 0.25)' : 'none',
                      }}
                      onClick={() => {
                        soundEngine.playModalOpen();
                        setSelectedTechniqueId(techId);
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = 'var(--role-accent)';
                        e.currentTarget.style.transform = 'translateY(-2px)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = hasAlerts ? 'rgba(255, 23, 68, 0.5)' : 'var(--border-primary)';
                        e.currentTarget.style.transform = 'translateY(0)';
                      }}
                    >
                      <div
                        style={{
                          fontSize: '11px',
                          fontWeight: 600,
                          color: hasAlerts ? '#ff5252' : 'var(--text-primary)',
                          lineHeight: 1.35,
                          marginBottom: '4px',
                        }}
                      >
                        {tech.name}
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span className="mono" style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                          {techId}
                        </span>
                        {hasAlerts && (
                          <span
                            style={{
                              fontSize: '9px',
                              fontWeight: 800,
                              padding: '2px 6px',
                              background: '#ff1744',
                              color: 'white',
                              borderRadius: '6px',
                              boxShadow: '0 0 8px rgba(255, 23, 68, 0.5)',
                            }}
                          >
                            {alertCount}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upfront Technique Detail Modal */}
      {selectedTechniqueId && (
        <Modal
          isOpen={!!selectedTechniqueId}
          onClose={() => setSelectedTechniqueId(null)}
          title={techniqueDetail?.name || selectedTechniqueId}
          subtitle={`${techniqueDetail?.technique_id || selectedTechniqueId} • ${techniqueDetail?.tactic || 'ATT&CK Enterprise'}`}
          maxWidth="720px"
          headerAction={
            techniqueDetail?.url ? (
              <a
                href={techniqueDetail.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary btn-sm"
                style={{ gap: '4px', marginRight: '8px' }}
              >
                MITRE Docs <ExternalLink size={12} />
              </a>
            ) : undefined
          }
        >
          <div style={{ padding: '16px', background: 'var(--bg-secondary)', borderRadius: '10px', marginBottom: '20px', border: '1px solid var(--border-primary)' }}>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '6px', fontWeight: 700, textTransform: 'uppercase' }}>
              Technique Description
            </div>
            <p style={{ fontSize: '13px', lineHeight: '1.6', color: 'var(--text-primary)' }}>
              {techniqueDetail?.description || 'No description provided.'}
            </p>
          </div>

          {/* Linked Alerts */}
          {techniqueDetail?.linked_alerts && techniqueDetail.linked_alerts.length > 0 ? (
            <div>
              <h4 style={{ fontSize: '13px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '10px', letterSpacing: '0.5px' }}>
                Correlated Active Detections ({techniqueDetail.linked_alerts.length})
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '220px', overflowY: 'auto' }}>
                {techniqueDetail.linked_alerts.map((al: any) => (
                  <div
                    key={al.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '10px 14px',
                      background: 'var(--bg-secondary)',
                      borderRadius: '8px',
                      border: '1px solid var(--border-primary)',
                      fontSize: '12px',
                    }}
                  >
                    <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{al.title}</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span className="mono" style={{ color: 'var(--accent-cyan)' }}>{al.source_ip || 'Internal'}</span>
                      <span className={`badge badge-${al.severity?.toLowerCase() || 'info'}`}>{al.severity}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '28px', color: 'var(--text-muted)', fontSize: '12px' }}>
              <Shield size={28} style={{ margin: '0 auto 8px', color: 'var(--accent-green)', opacity: 0.6 }} />
              <div>No active alerts currently triggering on this technique.</div>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px', paddingTop: '14px', borderTop: '1px solid var(--border-primary)' }}>
            <button className="btn btn-secondary btn-sm" onClick={() => setSelectedTechniqueId(null)}>Close</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
