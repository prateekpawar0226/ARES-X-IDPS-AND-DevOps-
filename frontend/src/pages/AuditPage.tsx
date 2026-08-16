import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { auditAPI } from '../services/api';
import type { AuditEntry, PaginatedResponse } from '../types';

export default function AuditPage() {
  const [page, setPage] = useState(1);
  const [actionFilter, setActionFilter] = useState('');
  const [actorFilter] = useState('');


  const { data, isLoading } = useQuery<PaginatedResponse<AuditEntry>>({
    queryKey: ['audit-logs', page, actionFilter, actorFilter],
    queryFn: () => auditAPI.list({
      page,
      page_size: 25,
      action: actionFilter || undefined,
      actor: actorFilter || undefined,
    }),
  });

  const getActionBadge = (action: string) => {
    if (action.includes('SUCCESS') || action.includes('CREATE')) {
      return <span className="badge badge-resolved" style={{ fontSize: '10px' }}>{action}</span>;
    }
    if (action.includes('FAIL') || action.includes('DENY')) {
      return <span className="badge badge-critical" style={{ fontSize: '10px' }}>{action}</span>;
    }
    return <span className="badge badge-info" style={{ fontSize: '10px' }}>{action}</span>;
  };

  return (
    <div className="animate-in">
      <div className="page-header">
        <div>
          <h2>Immutable Security Audit Log</h2>
          <p className="page-header-sub">Append-only compliance log of authentication attempts, administrative tasks, and rule modifications</p>
        </div>
        <span className="badge badge-low">Append-Only • Tamper Evident</span>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
        <select
          className="input"
          style={{ width: '200px' }}
          value={actionFilter}
          onChange={(e) => { setActionFilter(e.target.value); setPage(1); }}
        >
          <option value="">All Security Actions</option>
          <option value="LOGIN_SUCCESS">LOGIN_SUCCESS</option>
          <option value="LOGIN_FAILED">LOGIN_FAILED</option>
          <option value="LOGOUT">LOGOUT</option>
          <option value="PCAP_UPLOAD">PCAP_UPLOAD</option>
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
                  <th>Timestamp</th>
                  <th>Actor Account</th>
                  <th>Action Event</th>
                  <th>Target Resource</th>
                  <th>Client IP</th>
                  <th>Outcome</th>
                </tr>
              </thead>
              <tbody>
                {(data?.items || []).map((log) => (
                  <tr key={log.id}>
                    <td style={{ fontSize: '11px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td style={{ fontWeight: 600 }}>{log.actor_username || 'Anonymous/System'}</td>
                    <td>{getActionBadge(log.action)}</td>
                    <td>
                      <span className="mono" style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                        {log.target_type || 'system'}
                      </span>
                    </td>
                    <td className="mono" style={{ fontSize: '11px' }}>{log.ip_address || '127.0.0.1'}</td>
                    <td>
                      <span className={`badge badge-${log.status === 'success' ? 'resolved' : 'critical'}`} style={{ fontSize: '10px' }}>
                        {log.status.toUpperCase()}
                      </span>
                    </td>
                  </tr>
                ))}
                {(!data?.items || data.items.length === 0) && (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)' }}>
                      No audit events recorded for selected filter.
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
        </>
      )}
    </div>
  );
}
