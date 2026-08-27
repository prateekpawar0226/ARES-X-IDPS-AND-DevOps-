import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, ShieldAlert, CheckCircle2, AlertOctagon, HelpCircle, Download, Mail } from 'lucide-react';
import { incidentsAPI, reportsAPI } from '../services/api';
import type { Incident, PaginatedResponse } from '../types';
import PlaybookRunner from '../components/PlaybookRunner';
import Modal from '../components/Modal';
import soundEngine from '../utils/soundEngine';

export default function IncidentsPage() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [severityFilter, setSeverityFilter] = useState('');
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newSeverity, setNewSeverity] = useState('HIGH');

  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery<PaginatedResponse<Incident>>({
    queryKey: ['incidents', page, statusFilter, severityFilter],
    queryFn: () => incidentsAPI.list({
      page,
      page_size: 20,
      status: statusFilter || undefined,
      severity: severityFilter || undefined,
    }),
  });

  const { data: incidentDetail } = useQuery<Incident>({
    queryKey: ['incident-detail', selectedIncident?.id],
    queryFn: () => incidentsAPI.get(selectedIncident!.id),
    enabled: !!selectedIncident?.id,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, update }: { id: string; update: any }) => incidentsAPI.update(id, update),
    onSuccess: () => {
      soundEngine.playSuccess();
      queryClient.invalidateQueries({ queryKey: ['incidents'] });
      queryClient.invalidateQueries({ queryKey: ['incident-detail', selectedIncident?.id] });
    },
  });

  const createMutation = useMutation({
    mutationFn: (incidentData: any) => incidentsAPI.create(incidentData),
    onSuccess: () => {
      soundEngine.playSuccess();
      queryClient.invalidateQueries({ queryKey: ['incidents'] });
      setShowCreateModal(false);
      setNewTitle('');
      setNewDescription('');
    },
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    createMutation.mutate({
      title: newTitle,
      description: newDescription,
      severity: newSeverity,
      alert_ids: [],
    });
  };

  const getSeverityBadge = (severity: string) => {
    const cls = `badge badge-${severity?.toLowerCase() || 'info'}`;
    return <span className={cls}>{severity}</span>;
  };

  const getStatusBadge = (status: string) => {
    const map: Record<string, string> = {
      NEW: 'badge-new',
      INVESTIGATING: 'badge-investigating',
      CONTAINED: 'badge-contained',
      RESOLVED: 'badge-resolved',
      FALSE_POSITIVE: 'badge-low',
    };
    return <span className={`badge ${map[status] || 'badge-info'}`}>{status}</span>;
  };

  const parseJsonArray = (jsonStr: string | null): string[] => {
    if (!jsonStr) return [];
    try {
      return JSON.parse(jsonStr);
    } catch {
      return [];
    }
  };

  return (
    <div className="animate-in">
      <div className="page-header">
        <div>
          <h2>Incident Response & Management</h2>
          <p className="page-header-sub">Correlated threat incidents requiring active SOC investigation</p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => {
            soundEngine.playModalOpen();
            setShowCreateModal(true);
          }}
        >
          <Plus size={16} /> Create Incident
        </button>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
        <select
          className="input"
          style={{ width: '180px' }}
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
        >
          <option value="">All Statuses</option>
          <option value="NEW">New</option>
          <option value="INVESTIGATING">Investigating</option>
          <option value="CONTAINED">Contained</option>
          <option value="RESOLVED">Resolved</option>
          <option value="FALSE_POSITIVE">False Positive</option>
        </select>
        <select
          className="input"
          style={{ width: '180px' }}
          value={severityFilter}
          onChange={(e) => { setSeverityFilter(e.target.value); setPage(1); }}
        >
          <option value="">All Severities</option>
          <option value="CRITICAL">Critical</option>
          <option value="HIGH">High</option>
          <option value="MEDIUM">Medium</option>
          <option value="LOW">Low</option>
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
                  <th>Incident Title</th>
                  <th>Risk</th>
                  <th>Alerts</th>
                  <th>Assigned To</th>
                  <th>Status</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {(data?.items || []).map((incident) => (
                  <tr
                    key={incident.id}
                    style={{ cursor: 'pointer' }}
                    onClick={() => {
                      soundEngine.playModalOpen();
                      setSelectedIncident(incident);
                    }}
                  >
                    <td>{getSeverityBadge(incident.severity)}</td>
                    <td style={{ maxWidth: '350px', fontWeight: 600 }}>{incident.title}</td>
                    <td>
                      <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--accent-cyan)' }}>
                        {incident.risk_score}/100
                      </span>
                    </td>
                    <td>
                      <span className="badge badge-info">{incident.alert_count} Alerts</span>
                    </td>
                    <td>{incident.assigned_to || 'Unassigned'}</td>
                    <td>{getStatusBadge(incident.status)}</td>
                    <td style={{ fontSize: '11px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                      {new Date(incident.created_at).toLocaleString()}
                    </td>
                  </tr>
                ))}
                {(!data?.items || data.items.length === 0) && (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)' }}>
                      No active incidents found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="pagination">
            <button disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
            <span className="pagination-info">Page {page} of {data?.total_pages || 1}</span>
            <button disabled={page >= (data?.total_pages || 1)} onClick={() => setPage(page + 1)}>Next</button>
          </div>

          {/* Interactive SOC Incident Containment Playbook Runner */}
          <div style={{ marginTop: '24px' }}>
            <PlaybookRunner />
          </div>
        </>
      )}

      {/* Upfront Create Incident Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create New Incident"
        subtitle="Initialize an active SOC security incident response workflow"
        maxWidth="540px"
      >
        <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>
              Incident Title *
            </label>
            <input
              className="input"
              placeholder="e.g. Suspicious Lateral Movement on Subnet 10.0.1.0/24"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              required
              autoFocus
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>
              Target Severity
            </label>
            <select className="input" value={newSeverity} onChange={(e) => setNewSeverity(e.target.value)}>
              <option value="CRITICAL">Critical (P1)</option>
              <option value="HIGH">High (P2)</option>
              <option value="MEDIUM">Medium (P3)</option>
              <option value="LOW">Low (P4)</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>
              Description & Threat Context
            </label>
            <textarea
              className="input"
              rows={4}
              placeholder="Details of investigation scope, targeted hosts, IOCs, or observed indicators..."
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '12px', paddingTop: '14px', borderTop: '1px solid var(--border-primary)' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setShowCreateModal(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={createMutation.isPending}
            >
              {createMutation.isPending ? 'Creating Incident...' : 'Create Incident'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Upfront Incident Detail Modal */}
      {selectedIncident && (
        <Modal
          isOpen={!!selectedIncident}
          onClose={() => setSelectedIncident(null)}
          title={incidentDetail?.title || selectedIncident.title}
          subtitle={`Incident ID: ${selectedIncident.id}`}
          maxWidth="840px"
          headerAction={
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginRight: '10px' }}>
              {getSeverityBadge(incidentDetail?.severity || selectedIncident.severity)}
              {getStatusBadge(incidentDetail?.status || selectedIncident.status)}
            </div>
          }
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', padding: '12px 16px', background: 'var(--bg-secondary)', borderRadius: '10px', border: '1px solid var(--border-primary)' }}>
            <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
              Assigned: <strong style={{ color: 'var(--text-primary)' }}>{incidentDetail?.assigned_to || selectedIncident.assigned_to || 'Unassigned'}</strong>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Deterministic Risk:</span>
              <span style={{ fontSize: '20px', fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)' }}>
                {incidentDetail?.risk_score || selectedIncident.risk_score}/100
              </span>
            </div>
          </div>

          <p style={{ color: 'var(--text-secondary)', fontSize: '13px', lineHeight: '1.6', marginBottom: '20px' }}>
            {incidentDetail?.description || selectedIncident.description || 'No description provided.'}
          </p>

          <div className="grid-2" style={{ marginBottom: '20px', gap: '12px' }}>
            <div style={{ padding: '14px', background: 'var(--bg-secondary)', borderRadius: '10px', border: '1px solid var(--border-primary)' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '8px' }}>
                Source IPs Involved
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {parseJsonArray(incidentDetail?.source_ips || selectedIncident.source_ips).map((ip, i) => (
                  <span key={i} className="mono" style={{ padding: '3px 8px', background: 'var(--bg-elevated)', borderRadius: '6px', fontSize: '12px', color: 'var(--accent-cyan)' }}>
                    {ip}
                  </span>
                ))}
                {parseJsonArray(incidentDetail?.source_ips || selectedIncident.source_ips).length === 0 && (
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>None recorded</span>
                )}
              </div>
            </div>

            <div style={{ padding: '14px', background: 'var(--bg-secondary)', borderRadius: '10px', border: '1px solid var(--border-primary)' }}>
              <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '8px' }}>
                MITRE ATT&CK Techniques
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {parseJsonArray(incidentDetail?.mitre_techniques || selectedIncident.mitre_techniques).map((tech, i) => (
                  <span key={i} className="mono" style={{ padding: '3px 8px', background: 'var(--bg-elevated)', borderRadius: '6px', fontSize: '12px', color: 'var(--accent-purple)' }}>
                    {tech}
                  </span>
                ))}
                {parseJsonArray(incidentDetail?.mitre_techniques || selectedIncident.mitre_techniques).length === 0 && (
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>None mapped</span>
                )}
              </div>
            </div>
          </div>

          {/* Linked Alerts */}
          {incidentDetail?.alerts && incidentDetail.alerts.length > 0 && (
            <div style={{ marginBottom: '24px' }}>
              <h4 style={{ fontSize: '13px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '10px', letterSpacing: '0.5px' }}>
                Correlated Alerts ({incidentDetail.alerts.length})
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '220px', overflowY: 'auto' }}>
                {incidentDetail.alerts.map((al: any) => (
                  <div key={al.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', background: 'var(--bg-secondary)', borderRadius: '8px', border: '1px solid var(--border-primary)', fontSize: '12px' }}>
                    <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{al.title}</span>
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                      <span className="mono" style={{ color: 'var(--accent-cyan)' }}>{al.source_ip || 'Internal'}</span>
                      {getSeverityBadge(al.severity)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Workflow Controls & Forensic Report Export */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', borderTop: '1px solid var(--border-primary)', paddingTop: '18px' }}>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => updateMutation.mutate({ id: selectedIncident.id, update: { status: 'INVESTIGATING' } })}
              >
                <ShieldAlert size={14} /> Investigating
              </button>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => updateMutation.mutate({ id: selectedIncident.id, update: { status: 'CONTAINED' } })}
              >
                <AlertOctagon size={14} /> Contained
              </button>
              <button
                className="btn btn-primary btn-sm"
                onClick={() => updateMutation.mutate({ id: selectedIncident.id, update: { status: 'RESOLVED' } })}
              >
                <CheckCircle2 size={14} /> Resolve
              </button>
              <button
                className="btn btn-danger btn-sm"
                onClick={() => updateMutation.mutate({ id: selectedIncident.id, update: { status: 'FALSE_POSITIVE' } })}
              >
                <HelpCircle size={14} /> False Positive
              </button>
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                className="btn btn-secondary btn-sm"
                style={{ gap: '6px' }}
                onClick={async () => {
                  soundEngine.playClick();
                  try {
                    await reportsAPI.downloadIncidentHtml(selectedIncident.id);
                    soundEngine.playSuccess();
                    window.dispatchEvent(
                      new CustomEvent('ares-toast', {
                        detail: {
                          id: String(Date.now()),
                          type: 'success',
                          title: 'Report Downloaded',
                          message: `Incident ${selectedIncident.id.slice(0, 8)} HTML report saved.`,
                        },
                      })
                    );
                  } catch (e: any) {
                    soundEngine.playAlert();
                    window.dispatchEvent(
                      new CustomEvent('ares-toast', {
                        detail: {
                          id: String(Date.now()),
                          type: 'error',
                          title: 'Download Failed',
                          message: e.message || 'Unable to download incident report.',
                        },
                      })
                    );
                  }
                }}
              >
                <Download size={14} /> Download Report (HTML)
              </button>
              <button
                className="btn btn-primary btn-sm"
                style={{ gap: '6px' }}
                onClick={async () => {
                  soundEngine.playClick();
                  const targetEmail = prompt('Enter analyst recipient email address:', 'prateekpawar0226@gmail.com');
                  if (!targetEmail) return;
                  try {
                    const res = await reportsAPI.emailIncident(selectedIncident.id, targetEmail);
                    soundEngine.playSuccess();
                    window.dispatchEvent(
                      new CustomEvent('ares-toast', {
                        detail: {
                          id: String(Date.now()),
                          type: 'success',
                          title: 'Incident Dossier Emailed',
                          message: `Dispatched to ${targetEmail}! [${res.delivery_status}]`,
                        },
                      })
                    );
                  } catch (e: any) {
                    soundEngine.playAlert();
                    window.dispatchEvent(
                      new CustomEvent('ares-toast', {
                        detail: {
                          id: String(Date.now()),
                          type: 'error',
                          title: 'Email Dispatch Error',
                          message: e.message || 'Failed to dispatch email.',
                        },
                      })
                    );
                  }
                }}
              >
                <Mail size={14} /> Email Incident Dossier
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
