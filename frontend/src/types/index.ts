/** ARES-X IDPS — TypeScript Type Definitions */

export interface User {
  id: string;
  username: string;
  email: string | null;
  role: 'ADMIN' | 'ANALYST' | 'VIEWER';
  is_active: boolean;
  full_name: string | null;
  created_at: string;
  last_login: string | null;
}

export interface LoginResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
  user: User;
}

export interface Event {
  id: string;
  event_time: string;
  ingestion_time: string;
  source: string;
  event_type: string;
  source_ip: string | null;
  destination_ip: string | null;
  source_port: number | null;
  destination_port: number | null;
  protocol: string | null;
  payload_summary: string | null;
  severity: string | null;
  bytes_sent: number;
  bytes_received: number;
  packets: number;
  duration: number;
  processing_status: string;
}

export interface Alert {
  id: string;
  event_id: string | null;
  title: string;
  description: string | null;
  severity: string;
  confidence: number;
  risk_score: number;
  detection_method: string;
  detection_type: string | null;
  rule_id: string | null;
  mitre_technique_id: string | null;
  mitre_tactic: string | null;
  source_ip: string | null;
  destination_ip: string | null;
  source_port: number | null;
  destination_port: number | null;
  protocol: string | null;
  evidence: string | null;
  explanation: string | null;
  status: string;
  incident_id: string | null;
  created_at: string;
  updated_at: string | null;
}

export interface Incident {
  id: string;
  title: string;
  description: string | null;
  severity: string;
  risk_score: number;
  status: string;
  alert_count: string;
  source_ips: string | null;
  destination_ips: string | null;
  mitre_techniques: string | null;
  created_at: string;
  updated_at: string | null;
  assigned_to: string | null;
  resolved_at: string | null;
  timeline: string | null;
  alerts?: any[];
}

export interface DetectionRule {
  id: string;
  name: string;
  description: string | null;
  source: string;
  expression: string | null;
  severity: string;
  confidence: number;
  mitre_technique_id: string | null;
  enabled: boolean;
  version: string;
  detection_type: string | null;
  threshold: number | null;
  time_window_seconds: number | null;
  created_at: string;
}

export interface MitreTechnique {
  technique_id: string;
  name: string;
  tactic: string;
  description: string | null;
  url: string | null;
  version: string;
  detection_count: string;
  linked_alerts?: any[];
}

export interface AuditEntry {
  id: string;
  actor_user_id: string | null;
  actor_username: string | null;
  action: string;
  target_type: string | null;
  target_id: string | null;
  details: string | null;
  ip_address: string | null;
  status: string;
  timestamp: string;
}

export interface DashboardSummary {
  total_events: number;
  total_alerts: number;
  critical_alerts: number;
  high_alerts: number;
  medium_alerts: number;
  low_alerts: number;
  active_incidents: number;
  resolved_incidents: number;
  total_incidents: number;
  events_today: number;
  alerts_today: number;
  new_alerts: number;
  top_source_ips: { ip: string; count: number }[];
  top_detection_types: { type: string; count: number }[];
  severity_distribution: Record<string, number>;
  system_status: string;
  sensor_status: Record<string, string>;
}

export interface TimelinePoint {
  timestamp: string;
  events: number;
  alerts: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface HealthInfo {
  status: string;
  version: string;
  uptime_seconds: number;
  cpu_percent: number;
  memory_percent: number;
  memory_used_mb: number;
  memory_total_mb: number;
  disk_percent: number;
  disk_used_gb: number;
  database_status: string;
  lite_mode: boolean;
}

export interface SensorInfo {
  name: string;
  status: string;
  description: string;
  last_check: string | null;
  events_received: number;
  version: string;
}
