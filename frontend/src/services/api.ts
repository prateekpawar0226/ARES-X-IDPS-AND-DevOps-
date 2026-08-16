/** ARES-X IDPS — API Service */
import axios from 'axios';
import type { LoginResponse, DashboardSummary, TimelinePoint, PaginatedResponse, Event, Alert, Incident, DetectionRule, MitreTechnique, AuditEntry, HealthInfo } from '../types';

const API_BASE = 'http://127.0.0.1:8000/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

// Attach token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ares_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('ares_token');
      localStorage.removeItem('ares_user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// ─── Auth ───
export const authAPI = {
  login: async (username: string, password: string): Promise<LoginResponse> => {
    const { data } = await api.post('/auth/login', { username, password });
    return data;
  },
  logout: async () => {
    await api.post('/auth/logout');
  },
  me: async () => {
    const { data } = await api.get('/auth/me');
    return data;
  },
};

// ─── Dashboard ───
export const dashboardAPI = {
  getSummary: async (): Promise<DashboardSummary> => {
    const { data } = await api.get('/dashboard/summary');
    return data;
  },
  getTimeline: async (hours = 24): Promise<TimelinePoint[]> => {
    const { data } = await api.get(`/dashboard/timeline?hours=${hours}`);
    return data;
  },
  getTopThreats: async () => {
    const { data } = await api.get('/dashboard/top-threats');
    return data;
  },
};

// ─── Events ───
export const eventsAPI = {
  list: async (params: Record<string, any> = {}): Promise<PaginatedResponse<Event>> => {
    const { data } = await api.get('/events', { params });
    return data;
  },
  get: async (id: string): Promise<Event> => {
    const { data } = await api.get(`/events/${id}`);
    return data;
  },
};

// ─── Alerts ───
export const alertsAPI = {
  list: async (params: Record<string, any> = {}): Promise<PaginatedResponse<Alert>> => {
    const { data } = await api.get('/alerts', { params });
    return data;
  },
  get: async (id: string): Promise<Alert> => {
    const { data } = await api.get(`/alerts/${id}`);
    return data;
  },
  update: async (id: string, update: any) => {
    const { data } = await api.patch(`/alerts/${id}`, update);
    return data;
  },
};

// ─── Incidents ───
export const incidentsAPI = {
  list: async (params: Record<string, any> = {}): Promise<PaginatedResponse<Incident>> => {
    const { data } = await api.get('/incidents', { params });
    return data;
  },
  get: async (id: string): Promise<Incident> => {
    const { data } = await api.get(`/incidents/${id}`);
    return data;
  },
  create: async (incident: any) => {
    const { data } = await api.post('/incidents', incident);
    return data;
  },
  update: async (id: string, update: any) => {
    const { data } = await api.patch(`/incidents/${id}`, update);
    return data;
  },
};

// ─── Rules ───
export const rulesAPI = {
  list: async (params: Record<string, any> = {}): Promise<PaginatedResponse<DetectionRule>> => {
    const { data } = await api.get('/rules', { params });
    return data;
  },
  get: async (id: string): Promise<DetectionRule> => {
    const { data } = await api.get(`/rules/${id}`);
    return data;
  },
  create: async (rule: any) => {
    const { data } = await api.post('/rules', rule);
    return data;
  },
  update: async (id: string, update: any) => {
    const { data } = await api.patch(`/rules/${id}`, update);
    return data;
  },
};

// ─── MITRE ───
export const mitreAPI = {
  listTechniques: async (): Promise<MitreTechnique[]> => {
    const { data } = await api.get('/mitre/techniques');
    return data;
  },
  getTechnique: async (id: string): Promise<MitreTechnique> => {
    const { data } = await api.get(`/mitre/techniques/${id}`);
    return data;
  },
  getMatrix: async () => {
    const { data } = await api.get('/mitre/matrix');
    return data;
  },
};

// ─── Health ───
export const healthAPI = {
  getHealth: async (): Promise<HealthInfo> => {
    const { data } = await api.get('/health');
    return data;
  },
  getSensors: async () => {
    const { data } = await api.get('/health/sensors');
    return data;
  },
  getMetrics: async () => {
    const { data } = await api.get('/health/metrics');
    return data;
  },
};

// ─── Audit ───
export const auditAPI = {
  list: async (params: Record<string, any> = {}): Promise<PaginatedResponse<AuditEntry>> => {
    const { data } = await api.get('/audit', { params });
    return data;
  },
};

// ─── PCAP ───
export const pcapAPI = {
  upload: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const { data } = await api.post('/pcap/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  get: async (id: string) => {
    const { data } = await api.get(`/pcap/${id}`);
    return data;
  },
};

// ─── Dataset & Forensics Ingestion ───
export const datasetAPI = {
  getScenarios: async () => {
    const { data } = await api.get('/dataset/scenarios');
    return data;
  },
  loadDefault: async (scenarioId: string, count = 15) => {
    const { data } = await api.post('/dataset/load-default', { scenario_id: scenarioId, count });
    return data;
  },
  uploadCustom: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const { data } = await api.post('/dataset/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  getHistory: async () => {
    const { data } = await api.get('/dataset/history');
    return data;
  },
};

// ─── Demo ───
export const demoAPI = {
  generate: async (count = 5) => {
    const { data } = await api.post(`/demo/generate?count=${count}`);
    return data;
  },
  status: async () => {
    const { data } = await api.get('/demo/status');
    return data;
  },
};

// ─── Reports & Notifications ───
export const reportsAPI = {
  getIncidentHtmlUrl: (incidentId: string, download = false) => {
    return `/api/reports/incident/${incidentId}/html${download ? '?download=true' : ''}`;
  },
  getIncidentJson: async (incidentId: string) => {
    const { data } = await api.get(`/reports/incident/${incidentId}/json`);
    return data;
  },
  getExecutiveSummaryUrl: (download = false) => {
    return `/api/reports/executive-summary/html${download ? '?download=true' : ''}`;
  },
  emailIncident: async (incidentId: string, recipient?: string) => {
    const { data } = await api.post(`/reports/incident/${incidentId}/send-email`, { recipient });
    return data;
  },
  sendTestEmail: async (recipient?: string) => {
    const { data } = await api.post('/reports/test-notification', { recipient });
    return data;
  },
  getNotifications: async () => {
    const { data } = await api.get('/reports/notifications');
    return data;
  },
};

export default api;
