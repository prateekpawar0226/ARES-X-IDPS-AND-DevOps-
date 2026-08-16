import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { alertsAPI } from '../services/api';
import type { Alert, PaginatedResponse } from '../types';
import Modal from '../components/Modal';
import soundEngine from '../utils/soundEngine';

export default function AlertsPage() {
  const [page, setPage] = useState(1);
  const [sevFilter, setSevFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery<PaginatedResponse<Alert>>({
    queryKey: ['alerts', page, sevFilter, statusFilter],
    queryFn: () => alertsAPI.list({ page, page_size: 20, severity: sevFilter || undefined, status: statusFilter || undefined }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, update }: { id: string; update: any }) => alertsAPI.update(id, update),
    onSuccess: () => {
      soundEngine.playSuccess();
      queryClient.invalidateQueries({ queryKey: ['alerts'] });
      setSelectedAlert(null);
    },
  });

  const getSeverityBadge = (severity: string) => {
    const cls = `badge badge-${severity.toLowerCase()}`;
    return <span className={cls}>{severity}</span>;
  };

  const getStatusBadge = (status: string) => {
    const map: Record<string, string> = {
      NEW: 'badge-new', ACKNOWLEDGED: 'badge-investigating',
      INVESTIGATING: 'badge-investigating', RESOLVED: 'badge-resolved',
      FALSE_POSITIVE: 'badge-contained',
    };
    return <span className={`badge ${map[status] || 'badge-info'}`}>{status}</span>;
  };

  const getRiskColor = (score: number) => {
    if (score >= 80) return '#ff1744';
    if (score >= 60) return '#ff6d00';
    if (score >= 40) return '#ffc400';
    return '#00e5ff';
  };

  return (
    <div className="animate-in">
      <div className="page-header">
        <div>
          <h2>Alerts</h2>
          <p className="page-header-sub">{data?.total || 0} total alerts detected</p>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
        <select className="input" style={{ width: '160px' }} value={sevFilter} onChange={(e) => { setSevFilter(e.target.value); setPage(1); }}>
          <option value="">All Severities</option>
          <option value="CRITICAL">Critical</option>
          <option value="HIGH">High</option>
          <option value="MEDIUM">Medium</option>
          <option value="LOW">Low</option>
          <option value="INFO">Info</option>
        </select>
        <select className="input" style={{ width: '160px' }} value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
          <option value="">All Statuses</option>
          <option value="NEW">New</option>
          <option value="ACKNOWLEDGED">Acknowledged</option>
          <option value="INVESTIGATING">Investigating</option>
          <option value="RESOLVED">Resolved</option>
          <option value="FALSE_POSITIVE">False Positive</option>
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
                  <th>Severity</th>
                  <th>Title</th>
                  <th>Detection</th>
                  <th>Source IP</th>
                  <th>Risk</th>
                  <th>MITRE</th>
                  <th>Status</th>
                  <th>Time</th>
                </tr>
              </thead>
              <tbody>
                {(data?.items || []).map((alert) => (
                  <tr
                    key={alert.id}
                    style={{ cursor: 'pointer' }}
                    onClick={() => {
                      soundEngine.playModalOpen();
                      setSelectedAlert(alert);
                    }}
                  >
                    <td>{getSeverityBadge(alert.severity)}</td>
                    <td style={{ maxWidth: '250px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{alert.title}</td>
                    <td><span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--accent-cyan)' }}>{alert.detection_type}</span></td>
                    <td className="mono">{alert.source_ip || '—'}</td>
                    <td>
                      <div className="risk-score">
                        <div className="risk-bar">
                          <div className="risk-bar-fill" style={{ width: `${alert.risk_score}%`, background: getRiskColor(alert.risk_score) }} />
                        </div>
                        <span style={{ color: getRiskColor(alert.risk_score) }}>{alert.risk_score}</span>
                      </div>
                    </td>
                    <td className="mono" style={{ fontSize: '11px', color: 'var(--accent-purple)' }}>{alert.mitre_technique_id || '—'}</td>
                    <td>{getStatusBadge(alert.status)}</td>
                    <td style={{ fontSize: '11px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                      {new Date(alert.created_at).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="pagination">
            <button disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
            <span className="pagination-info">Page {page} of {data?.total_pages || 1}</span>
            <button disabled={page >= (data?.total_pages || 1)} onClick={() => setPage(page + 1)}>Next</button>
          </div>
        </>
      )}

      {/* Upfront Alert Detail Modal */}
      {selectedAlert && (
        <Modal
          isOpen={!!selectedAlert}
          onClose={() => setSelectedAlert(null)}
          title={selectedAlert.title}
          subtitle={`Detection ID: ${selectedAlert.id}`}
          maxWidth="720px"
          headerAction={getSeverityBadge(selectedAlert.severity)}
        >
          <div className="grid-2" style={{ marginBottom: '16px', gap: '12px' }}>
            <div style={{ padding: '12px', background: 'var(--bg-secondary)', borderRadius: '8px' }}>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px' }}>Detection Method</div>
              <div style={{ fontWeight: 600, color: 'var(--accent-cyan)' }}>{selectedAlert.detection_method}</div>
            </div>
            <div style={{ padding: '12px', background: 'var(--bg-secondary)', borderRadius: '8px' }}>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px' }}>Risk Score</div>
              <div style={{ fontWeight: 700, fontFamily: 'var(--font-mono)', color: getRiskColor(selectedAlert.risk_score), fontSize: '20px' }}>
                {selectedAlert.risk_score}/100
              </div>
            </div>
            <div style={{ padding: '12px', background: 'var(--bg-secondary)', borderRadius: '8px' }}>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px' }}>Source</div>
              <div className="mono">{selectedAlert.source_ip}:{selectedAlert.source_port}</div>
            </div>
            <div style={{ padding: '12px', background: 'var(--bg-secondary)', borderRadius: '8px' }}>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px' }}>Destination</div>
              <div className="mono">{selectedAlert.destination_ip}:{selectedAlert.destination_port}</div>
            </div>
          </div>

          {selectedAlert.explanation && (
            <div style={{ padding: '12px', background: 'var(--bg-secondary)', borderRadius: '8px', marginBottom: '16px' }}>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px' }}>Explanation</div>
              <div style={{ fontSize: '13px' }}>{selectedAlert.explanation}</div>
            </div>
          )}

          {selectedAlert.mitre_technique_id && (
            <div style={{ padding: '12px', background: 'var(--bg-secondary)', borderRadius: '8px', marginBottom: '16px' }}>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px' }}>MITRE ATT&CK</div>
              <div style={{ color: 'var(--accent-purple)', fontFamily: 'var(--font-mono)' }}>
                {selectedAlert.mitre_technique_id} — {selectedAlert.mitre_tactic}
              </div>
            </div>
          )}

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '20px', paddingTop: '16px', borderTop: '1px solid var(--border-primary)' }}>
            <button className="btn btn-primary btn-sm"
              onClick={() => updateMutation.mutate({ id: selectedAlert.id, update: { status: 'ACKNOWLEDGED' } })}>
              Acknowledge
            </button>
            <button className="btn btn-secondary btn-sm"
              onClick={() => updateMutation.mutate({ id: selectedAlert.id, update: { status: 'INVESTIGATING' } })}>
              Investigate
            </button>
            <button className="btn btn-secondary btn-sm"
              onClick={() => updateMutation.mutate({ id: selectedAlert.id, update: { status: 'RESOLVED' } })}>
              Resolve
            </button>
            <button className="btn btn-danger btn-sm"
              onClick={() => updateMutation.mutate({ id: selectedAlert.id, update: { status: 'FALSE_POSITIVE' } })}>
              False Positive
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
