import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ExternalLink, Shield } from 'lucide-react';
import { mitreAPI } from '../services/api';
import type { MitreTechnique } from '../types';
import Modal from '../components/Modal';
import soundEngine from '../utils/soundEngine';

export default function MitrePage() {
  const [selectedTechniqueId, setSelectedTechniqueId] = useState<string | null>(null);

  const { data, isLoading } = useQuery<{ tactics: any[] }>({
    queryKey: ['mitre-matrix'],
    queryFn: () => mitreAPI.getMatrix(),
  });

  const { data: techniqueDetail } = useQuery<MitreTechnique>({
    queryKey: ['mitre-technique', selectedTechniqueId],
    queryFn: () => mitreAPI.getTechnique(selectedTechniqueId!),
    enabled: !!selectedTechniqueId,
  });

  return (
    <div className="animate-in">
      <div className="page-header">
        <div>
          <h2>MITRE ATT&CK Matrix</h2>
          <p className="page-header-sub">
            Enterprise Matrix mapping active detections and coverage across {data?.tactics?.length || 0} tactics
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="loading-center"><div className="loading-spinner" /></div>
      ) : (
        <div className="mitre-matrix" style={{ display: 'grid', gridTemplateColumns: `repeat(${data?.tactics?.length || 12}, minmax(140px, 1fr))`, gap: '8px', overflowX: 'auto', paddingBottom: '16px' }}>
          {(data?.tactics || []).map((tactic: any) => (
            <div key={tactic.id} className="mitre-column">
              <div className="mitre-header" style={{ minHeight: '60px' }}>
                <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-primary)' }}>{tactic.name}</div>
                <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>{tactic.techniques?.length || 0} techniques</div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {(tactic.techniques || []).map((tech: any) => {
                  const hasAlerts = (tech.alert_count ?? 0) > 0;
                  return (
                    <div
                      key={tech.id}
                      className={`mitre-cell ${hasAlerts ? 'has-alerts' : ''}`}
                      style={{
                        padding: '8px 10px',
                        background: hasAlerts ? 'rgba(255, 23, 68, 0.12)' : 'var(--bg-secondary)',
                        border: `1px solid ${hasAlerts ? 'rgba(255, 23, 68, 0.4)' : 'var(--border-primary)'}`,
                        borderRadius: '6px',
                        cursor: 'pointer',
                        transition: 'all var(--transition-fast)',
                      }}
                      onClick={() => {
                        soundEngine.playModalOpen();
                        setSelectedTechniqueId(tech.id);
                      }}
                    >
                      <div style={{ fontSize: '11px', fontWeight: 600, color: hasAlerts ? '#ff1744' : 'var(--text-primary)', lineHeight: 1.3 }}>
                        {tech.name}
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' }}>
                        <span className="mono" style={{ fontSize: '10px', color: 'var(--text-muted)' }}>{tech.id}</span>
                        {hasAlerts && (
                          <span style={{ fontSize: '9px', fontWeight: 800, padding: '1px 5px', background: '#ff1744', color: 'white', borderRadius: '4px' }}>
                            {tech.alert_count}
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
      {selectedTechniqueId && techniqueDetail && (
        <Modal
          isOpen={!!selectedTechniqueId && !!techniqueDetail}
          onClose={() => setSelectedTechniqueId(null)}
          title={techniqueDetail.name}
          subtitle={`${techniqueDetail.technique_id} • ${techniqueDetail.tactic}`}
          maxWidth="700px"
          headerAction={
            techniqueDetail.url ? (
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
          <div style={{ padding: '14px', background: 'var(--bg-secondary)', borderRadius: '8px', marginBottom: '16px', border: '1px solid var(--border-primary)' }}>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px', fontWeight: 600, textTransform: 'uppercase' }}>
              Technique Description
            </div>
            <p style={{ fontSize: '13px', lineHeight: 1.6, color: 'var(--text-primary)' }}>
              {techniqueDetail.description || 'No description provided.'}
            </p>
          </div>

          {/* Linked Alerts */}
          {techniqueDetail.linked_alerts && techniqueDetail.linked_alerts.length > 0 ? (
            <div>
              <h4 style={{ fontSize: '13px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '10px' }}>
                Linked Active Detections ({techniqueDetail.linked_alerts.length})
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '200px', overflowY: 'auto' }}>
                {techniqueDetail.linked_alerts.map((al: any) => (
                  <div key={al.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', background: 'var(--bg-secondary)', borderRadius: '6px', border: '1px solid var(--border-primary)', fontSize: '12px' }}>
                    <span style={{ fontWeight: 600 }}>{al.title}</span>
                    <span className="mono" style={{ color: 'var(--accent-cyan)' }}>{al.source_ip}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-muted)', fontSize: '12px' }}>
              <Shield size={24} style={{ margin: '0 auto 8px', opacity: 0.5 }} />
              No active alerts currently triggering on this technique.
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
