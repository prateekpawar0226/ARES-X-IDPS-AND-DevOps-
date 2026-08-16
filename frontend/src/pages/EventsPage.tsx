import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, RefreshCw } from 'lucide-react';
import { eventsAPI } from '../services/api';
import type { Event, PaginatedResponse } from '../types';
import PacketHexViewer from '../components/PacketHexViewer';
import Modal from '../components/Modal';
import soundEngine from '../utils/soundEngine';

export default function EventsPage() {
  const [page, setPage] = useState(1);
  const [sourceFilter, setSourceFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [searchIp, setSearchIp] = useState('');
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [showHexViewer, setShowHexViewer] = useState(false);

  const { data, isLoading, refetch, isFetching } = useQuery<PaginatedResponse<Event>>({
    queryKey: ['events', page, sourceFilter, typeFilter, searchIp],
    queryFn: () => eventsAPI.list({
      page,
      page_size: 25,
      source: sourceFilter || undefined,
      event_type: typeFilter || undefined,
      source_ip: searchIp || undefined,
    }),
  });

  const getSeverityBadge = (severity: string | null) => {
    if (!severity) return <span className="badge badge-info">INFO</span>;
    const cls = `badge badge-${severity.toLowerCase()}`;
    return <span className={cls}>{severity}</span>;
  };

  return (
    <div className="animate-in">
      <div className="page-header">
        <div>
          <h2>Network Events & Telemetry</h2>
          <p className="page-header-sub">Normalized real-time stream from Suricata, Zeek, PCAP and Safe Demo engines</p>
        </div>
        <button className="btn btn-secondary" onClick={() => refetch()}>
          <RefreshCw size={14} className={isFetching ? 'animate-spin' : ''} /> Refresh Stream
        </button>
      </div>

      {/* Filters and Search */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', width: '220px' }}>
          <Search size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            className="input"
            style={{ paddingLeft: '34px' }}
            placeholder="Search by IP address..."
            value={searchIp}
            onChange={(e) => { setSearchIp(e.target.value); setPage(1); }}
          />
        </div>

        <select
          className="input"
          style={{ width: '180px' }}
          value={sourceFilter}
          onChange={(e) => { setSourceFilter(e.target.value); setPage(1); }}
        >
          <option value="">All Sources</option>
          <option value="demo">Safe Demo Generator</option>
          <option value="suricata">Suricata IDS</option>
          <option value="zeek">Zeek Telemetry</option>
          <option value="pcap">PCAP Processing</option>
        </select>

        <select
          className="input"
          style={{ width: '200px' }}
          value={typeFilter}
          onChange={(e) => { setTypeFilter(e.target.value); setPage(1); }}
        >
          <option value="">All Event Types</option>
          <option value="PORT_SCAN">PORT_SCAN</option>
          <option value="AUTH_FAILURE">AUTH_FAILURE</option>
          <option value="SUSPICIOUS_DNS">SUSPICIOUS_DNS</option>
          <option value="CONNECTION_BURST">CONNECTION_BURST</option>
          <option value="DATA_EXFILTRATION">DATA_EXFILTRATION</option>
          <option value="NORMAL_HTTP">NORMAL_HTTP</option>
          <option value="NORMAL_HTTPS">NORMAL_HTTPS</option>
          <option value="NORMAL_DNS">NORMAL_DNS</option>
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
                  <th>Source / Type</th>
                  <th>Source IP : Port</th>
                  <th>Destination IP : Port</th>
                  <th>Protocol</th>
                  <th>Severity</th>
                  <th>Bytes</th>
                </tr>
              </thead>
              <tbody>
                {(data?.items || []).map((event) => (
                  <tr
                    key={event.id}
                    style={{ cursor: 'pointer' }}
                    onClick={() => {
                      soundEngine.playModalOpen();
                      setSelectedEvent(event);
                    }}
                  >
                    <td style={{ fontSize: '11px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                      {new Date(event.event_time).toLocaleTimeString()}
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ fontSize: '10px', padding: '1px 5px', background: 'var(--bg-elevated)', borderRadius: '3px', color: 'var(--accent-cyan)' }}>
                          {event.source}
                        </span>
                        <span style={{ fontWeight: 600, fontSize: '12px' }}>{event.event_type}</span>
                      </div>
                    </td>
                    <td className="mono" style={{ fontSize: '12px' }}>
                      {event.source_ip ? `${event.source_ip}:${event.source_port || '*'}` : '—'}
                    </td>
                    <td className="mono" style={{ fontSize: '12px' }}>
                      {event.destination_ip ? `${event.destination_ip}:${event.destination_port || '*'}` : '—'}
                    </td>
                    <td>
                      <span style={{ padding: '2px 6px', background: 'var(--bg-secondary)', borderRadius: '4px', fontSize: '11px', fontWeight: 600 }}>
                        {event.protocol || 'TCP'}
                      </span>
                    </td>
                    <td>{getSeverityBadge(event.severity)}</td>
                    <td className="mono" style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                      {(event.bytes_sent + event.bytes_received).toLocaleString()} B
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
        </>
      )}

      {/* Upfront Event Details Modal */}
      {selectedEvent && (
        <Modal
          isOpen={!!selectedEvent}
          onClose={() => setSelectedEvent(null)}
          title="Event Payload Details"
          subtitle={`Event ID: ${selectedEvent.id}`}
          maxWidth="680px"
          headerAction={getSeverityBadge(selectedEvent.severity)}
        >
          <div className="grid-2" style={{ gap: '10px', marginBottom: '16px' }}>
            <div style={{ padding: '10px', background: 'var(--bg-secondary)', borderRadius: '6px' }}>
              <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Source</div>
              <div className="mono" style={{ fontSize: '13px' }}>{selectedEvent.source_ip}:{selectedEvent.source_port}</div>
            </div>
            <div style={{ padding: '10px', background: 'var(--bg-secondary)', borderRadius: '6px' }}>
              <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Destination</div>
              <div className="mono" style={{ fontSize: '13px' }}>{selectedEvent.destination_ip}:{selectedEvent.destination_port}</div>
            </div>
            <div style={{ padding: '10px', background: 'var(--bg-secondary)', borderRadius: '6px' }}>
              <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Telemetry Engine</div>
              <div style={{ fontWeight: 600, color: 'var(--accent-cyan)' }}>{selectedEvent.source.toUpperCase()}</div>
            </div>
            <div style={{ padding: '10px', background: 'var(--bg-secondary)', borderRadius: '6px' }}>
              <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Protocol</div>
              <div style={{ fontWeight: 600 }}>{selectedEvent.protocol}</div>
            </div>
          </div>

          <div style={{ padding: '12px', background: 'var(--bg-secondary)', borderRadius: '6px', marginBottom: '16px' }}>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px' }}>Payload Summary</div>
            <div style={{ fontSize: '13px', wordBreak: 'break-all', fontFamily: 'var(--font-mono)' }}>
              {selectedEvent.payload_summary || 'No payload preview available.'}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '14px', borderTop: '1px solid var(--border-primary)' }}>
            <button
              className="btn btn-primary btn-sm"
              onClick={() => setShowHexViewer(true)}
            >
              Dissect Raw Packet Hex
            </button>
            <button className="btn btn-secondary btn-sm" onClick={() => setSelectedEvent(null)}>Close</button>
          </div>
        </Modal>
      )}

      {/* Deep Packet Hex Viewer */}
      {selectedEvent && (
        <PacketHexViewer
          isOpen={showHexViewer}
          onClose={() => setShowHexViewer(false)}
          payload={selectedEvent.payload_summary}
          protocol={selectedEvent.protocol}
          sourceIp={selectedEvent.source_ip}
          destIp={selectedEvent.destination_ip}
        />
      )}
    </div>
  );
}
