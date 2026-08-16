import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { rulesAPI } from '../services/api';
import type { DetectionRule, PaginatedResponse } from '../types';
import RuleSandbox from '../components/RuleSandbox';
import Modal from '../components/Modal';
import soundEngine from '../utils/soundEngine';

export default function RulesPage() {
  const [page, setPage] = useState(1);
  const [sourceFilter, setSourceFilter] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newSource, setNewSource] = useState('behavioral');
  const [newSeverity, setNewSeverity] = useState('HIGH');
  const [newMitre, setNewMitre] = useState('T1046');

  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery<PaginatedResponse<DetectionRule>>({
    queryKey: ['detection-rules', page, sourceFilter],
    queryFn: () => rulesAPI.list({
      page,
      page_size: 20,
      source: sourceFilter || undefined,
    }),
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, enabled }: { id: string; enabled: boolean }) => rulesAPI.update(id, { enabled }),
    onSuccess: () => {
      soundEngine.playSuccess();
      queryClient.invalidateQueries({ queryKey: ['detection-rules'] });
    },
  });

  const createMutation = useMutation({
    mutationFn: (ruleData: any) => rulesAPI.create(ruleData),
    onSuccess: () => {
      soundEngine.playSuccess();
      queryClient.invalidateQueries({ queryKey: ['detection-rules'] });
      setShowCreateModal(false);
      setNewName('');
      setNewDesc('');
    },
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    createMutation.mutate({
      name: newName,
      description: newDesc,
      source: newSource,
      severity: newSeverity,
      mitre_technique_id: newMitre,
      confidence: 0.85,
    });
  };

  const getSeverityBadge = (severity: string) => {
    const cls = `badge badge-${severity.toLowerCase()}`;
    return <span className={cls}>{severity}</span>;
  };

  return (
    <div className="animate-in">
      <div className="page-header">
        <div>
          <h2>Detection Rules & Heuristics</h2>
          <p className="page-header-sub">Configure signature, behavioral threshold, and ML anomaly rules</p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => {
            soundEngine.playModalOpen();
            setShowCreateModal(true);
          }}
        >
          <Plus size={16} /> New Rule
        </button>
      </div>

      {/* Filter */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
        <select
          className="input"
          style={{ width: '200px' }}
          value={sourceFilter}
          onChange={(e) => { setSourceFilter(e.target.value); setPage(1); }}
        >
          <option value="">All Engine Types</option>
          <option value="signature">Signature Based</option>
          <option value="behavioral">Behavioral Heuristic</option>
          <option value="anomaly">ML Anomaly</option>
        </select>
      </div>

      {isLoading ? (
        <div className="loading-center"><div className="loading-spinner" /></div>
      ) : (
        <>
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>State</th>
                  <th>Rule Name</th>
                  <th>Engine Source</th>
                  <th>Severity</th>
                  <th>Confidence</th>
                  <th>MITRE ID</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {(data?.items || []).map((rule) => (
                  <tr key={rule.id}>
                    <td>
                      {rule.enabled ? (
                        <span className="badge badge-resolved" style={{ fontSize: '10px' }}>ENABLED</span>
                      ) : (
                        <span className="badge badge-info" style={{ fontSize: '10px' }}>DISABLED</span>
                      )}
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{rule.name}</div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{rule.description}</div>
                    </td>
                    <td>
                      <span className="mono" style={{ padding: '2px 6px', background: 'var(--bg-secondary)', borderRadius: '4px', fontSize: '11px', color: 'var(--accent-cyan)' }}>
                        {rule.source.toUpperCase()}
                      </span>
                    </td>
                    <td>{getSeverityBadge(rule.severity)}</td>
                    <td className="mono" style={{ fontSize: '12px' }}>{(rule.confidence * 100).toFixed(0)}%</td>
                    <td className="mono" style={{ fontSize: '11px', color: 'var(--accent-purple)' }}>{rule.mitre_technique_id || '—'}</td>
                    <td>
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => toggleMutation.mutate({ id: rule.id, enabled: !rule.enabled })}
                      >
                        {rule.enabled ? 'Disable' : 'Enable'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="pagination">
            <button disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
            <span className="pagination-info">Page {page} of {data?.total_pages || 1}</span>
            <button disabled={page >= (data?.total_pages || 1)} onClick={() => setPage(page + 1)}>Next</button>
          </div>

          {/* Interactive Rule Sandbox Tester */}
          <div style={{ marginTop: '24px' }}>
            <RuleSandbox />
          </div>
        </>
      )}

      {/* Upfront Define Detection Rule Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Define Detection Rule"
        subtitle="Configure real-time heuristics and pattern signatures"
        maxWidth="540px"
      >
        <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>
              Rule Name *
            </label>
            <input
              className="input"
              placeholder="e.g. Reverse Shell Beacon Pattern"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              required
              autoFocus
            />
          </div>
          <div className="grid-2" style={{ gap: '10px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                Engine Source
              </label>
              <select className="input" value={newSource} onChange={(e) => setNewSource(e.target.value)}>
                <option value="behavioral">Behavioral</option>
                <option value="signature">Signature</option>
                <option value="anomaly">Anomaly</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                Severity
              </label>
              <select className="input" value={newSeverity} onChange={(e) => setNewSeverity(e.target.value)}>
                <option value="CRITICAL">Critical</option>
                <option value="HIGH">High</option>
                <option value="MEDIUM">Medium</option>
                <option value="LOW">Low</option>
              </select>
            </div>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>
              MITRE Technique ID
            </label>
            <input
              className="input mono"
              placeholder="T1059 / T1046"
              value={newMitre}
              onChange={(e) => setNewMitre(e.target.value)}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>
              Description
            </label>
            <textarea
              className="input"
              rows={3}
              placeholder="Heuristic logic and detection criteria..."
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '12px', paddingTop: '14px', borderTop: '1px solid var(--border-primary)' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setShowCreateModal(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={createMutation.isPending}>
              {createMutation.isPending ? 'Saving Rule...' : 'Save Rule'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
