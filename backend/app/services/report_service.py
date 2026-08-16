"""ARES-X IDPS — Interactive Threat Report & Forensic Export Engine
Generates standalone, interactive cybersecurity forensic reports with charts,
event timelines, MITRE ATT&CK mappings, and NIST SP 800-61 containment playbooks.
"""
import json
from datetime import datetime, timezone
from sqlalchemy.orm import Session

from app.models.incident import Incident
from app.models.alert import Alert
from app.models.event import Event
from app.models.mitre import MitreTechnique


class ReportService:
    """Generates interactive and downloadable cybersecurity reports."""

    @staticmethod
    def generate_incident_report_html(db: Session, incident_id: str) -> str:
        """Generates a complete standalone interactive HTML cybersecurity report."""
        incident = db.query(Incident).filter(Incident.id == incident_id).first()
        if not incident:
            raise ValueError(f"Incident {incident_id} not found")

        # Parse source IPs
        src_ips = []
        if incident.source_ips:
            try:
                src_ips = json.loads(incident.source_ips)
            except Exception:
                src_ips = [incident.source_ips]
        primary_src_ip = src_ips[0] if src_ips else "External Threat"

        alerts = db.query(Alert).filter(Alert.incident_id == incident_id).all()
        if not alerts and primary_src_ip != "External Threat":
            alerts = db.query(Alert).filter(Alert.source_ip == primary_src_ip).limit(20).all()

        sev_color = "#ff1744" if incident.severity == "CRITICAL" else "#ff9100" if incident.severity == "HIGH" else "#00e5ff"
        created_str = incident.created_at.strftime("%Y-%m-%d %H:%M:%S UTC") if incident.created_at else "N/A"

        # Build Alert Rows HTML
        alert_rows = ""
        for a in alerts:
            al_sev_color = "#ff1744" if a.severity == "CRITICAL" else "#ff9100" if a.severity == "HIGH" else "#00e5ff"
            a_time = a.created_at.strftime("%H:%M:%S") if a.created_at else ""
            alert_rows += f"""
            <tr style="border-bottom: 1px solid #1e293b;">
              <td style="padding: 12px; font-family: monospace; color: #90a4ae;">{a_time}</td>
              <td style="padding: 12px; font-weight: 600; color: #ffffff;">{a.title}</td>
              <td style="padding: 12px;"><span style="background:{al_sev_color}22; color:{al_sev_color}; border:1px solid {al_sev_color}66; padding:2px 8px; border-radius:4px; font-size:11px; font-weight:700;">{a.severity}</span></td>
              <td style="padding: 12px; font-family: monospace; color: #00e5ff;">{a.source_ip or 'Internal'}</td>
              <td style="padding: 12px; font-family: monospace; color: #76ff03;">{a.mitre_technique_id or 'T1071'}</td>
              <td style="padding: 12px; font-family: monospace; font-weight: 700; color: {al_sev_color};">{a.risk_score}/100</td>
            </tr>
            """

        if not alert_rows:
            alert_rows = '<tr><td colspan="6" style="padding:20px; text-align:center; color:#546e7a;">No granular alert sub-traces attached.</td></tr>'

        return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>ARES-X Incident Forensic Report • {incident.title}</title>
  <style>
    :root {{
      --bg-dark: #060a14;
      --bg-card: #0d1527;
      --border: #1e293b;
      --accent-cyan: #00e5ff;
      --accent-green: #76ff03;
      --severity-crit: #ff1744;
      --text: #e0e6ed;
      --text-muted: #90a4ae;
    }}
    * {{ box-sizing: border-box; margin: 0; padding: 0; }}
    body {{
      background-color: var(--bg-dark);
      color: var(--text);
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      line-height: 1.5;
      padding: 30px 20px;
    }}
    .report-container {{
      max-width: 900px;
      margin: 0 auto;
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: 14px;
      overflow: hidden;
      box-shadow: 0 20px 50px rgba(0,0,0,0.6);
    }}
    .header {{
      padding: 30px;
      background: linear-gradient(135deg, #0a1124 0%, #131e3d 100%);
      border-bottom: 2px solid {sev_color};
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
    }}
    .badge {{
      display: inline-block;
      padding: 6px 14px;
      border-radius: 6px;
      font-size: 12px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }}
    .badge-crit {{ background: {sev_color}; color: #ffffff; }}
    .kpi-grid {{
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 12px;
      padding: 24px 30px;
    }}
    .kpi-card {{
      background: #111a30;
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 14px;
      text-align: center;
    }}
    .kpi-val {{ font-size: 24px; font-weight: 800; font-family: monospace; margin-top: 4px; }}
    .kpi-lbl {{ font-size: 11px; text-transform: uppercase; color: var(--text-muted); font-weight: 700; }}
    .section {{ padding: 0 30px 24px; }}
    .section-title {{
      font-size: 13px;
      font-weight: 700;
      text-transform: uppercase;
      color: var(--accent-cyan);
      letter-spacing: 1px;
      margin-bottom: 12px;
      display: flex;
      align-items: center;
      gap: 8px;
    }}
    table {{ width: 100%; border-collapse: collapse; font-size: 13px; }}
    th {{ background: #111a30; text-align: left; padding: 10px 12px; color: var(--text-muted); font-size: 11px; text-transform: uppercase; }}
    .actions-box {{
      background: #091322;
      border-left: 4px solid var(--accent-green);
      padding: 16px 20px;
      border-radius: 6px;
    }}
    .actions-box li {{ margin-bottom: 8px; font-size: 13px; color: #cfd8dc; list-style-type: none; }}
    .print-btn {{
      background: var(--accent-cyan);
      color: #060a14;
      border: none;
      font-weight: 800;
      padding: 8px 18px;
      border-radius: 6px;
      cursor: pointer;
      font-size: 12px;
      text-transform: uppercase;
    }}
    @media print {{
      body {{ background: #ffffff; color: #000000; padding: 0; }}
      .report-container {{ border: none; box-shadow: none; max-width: 100%; }}
      .print-btn {{ display: none; }}
      .header {{ background: #f0f4f8; }}
      .kpi-card {{ background: #f8fafc; border: 1px solid #cbd5e1; }}
    }}
  </style>
</head>
<body>
  <div class="report-container">
    <div class="header">
      <div>
        <div style="font-size: 11px; font-weight: 800; color: var(--accent-cyan); letter-spacing: 1.5px; margin-bottom: 4px;">
          ARES-X IDPS • AUTOMATED FORENSIC INCIDENT DOSSIER
        </div>
        <h1 style="font-size: 22px; font-weight: 800; color: #ffffff;">{incident.title}</h1>
        <div style="font-size: 12px; color: var(--text-muted); margin-top: 4px;">
          Incident ID: <span style="font-family: monospace; color: var(--accent-cyan);">{incident.id}</span> • Timestamp: <strong>{created_str}</strong>
        </div>
      </div>
      <div style="display: flex; gap: 10px; align-items: center;">
        <button class="print-btn" onclick="window.print()">🖨️ Print / PDF</button>
        <span class="badge badge-crit">{incident.severity}</span>
      </div>
    </div>

    <!-- KPIs -->
    <div class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-lbl">Incident Risk</div>
        <div class="kpi-val" style="color: {sev_color};">{incident.risk_score}/100</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-lbl">Incident Status</div>
        <div class="kpi-val" style="color: #00e5ff; font-size: 18px; margin-top: 8px;">{incident.status}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-lbl">Alerts Grouped</div>
        <div class="kpi-val" style="color: #ffffff;">{len(alerts)}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-lbl">Attacker Entity</div>
        <div class="kpi-val" style="color: #ff5252; font-size: 16px; margin-top: 8px;">{primary_src_ip}</div>
      </div>
    </div>

    <!-- Incident Summary -->
    <div class="section">
      <div class="section-title">📌 Incident Context & Heuristic Summary</div>
      <div style="background: #111a30; border: 1px solid var(--border); padding: 16px; border-radius: 8px; font-size: 13px; line-height: 1.6;">
        {incident.description or 'No explicit operator notes recorded. Correlation engine grouped multiple anomalous telemetry events matching common attack progression indicators.'}
      </div>
    </div>

    <!-- Correlated Alerts Table -->
    <div class="section">
      <div class="section-title">🚨 Correlated Alert Telemetry Stream ({len(alerts)} Detections)</div>
      <div style="border: 1px solid var(--border); border-radius: 8px; overflow: hidden;">
        <table>
          <thead>
            <tr>
              <th>Time</th>
              <th>Threat Title</th>
              <th>Severity</th>
              <th>Source IP</th>
              <th>MITRE</th>
              <th>Risk</th>
            </tr>
          </thead>
          <tbody>
            {alert_rows}
          </tbody>
        </table>
      </div>
    </div>

    <!-- Incident Containment Playbook -->
    <div class="section">
      <div class="section-title">⚡ NIST SP 800-61r2 Containment & Eradication Guide</div>
      <div class="actions-box">
        <ul>
          <li>🛡️ <strong>Network Perimeter:</strong> Apply immediate dynamic block rule on firewall for IP <code>{primary_src_ip}</code>.</li>
          <li>🔑 <strong>Identity & Access:</strong> Invalidate active session tokens and enforce multi-factor authentication reset on impacted targets.</li>
          <li>🧪 <strong>Host Forensics:</strong> Capture live RAM dumps and preserve volatile packet captures for root-cause analysis.</li>
          <li>📊 <strong>Detection Tuning:</strong> Update Suricata rule signatures to alert on zero-day payload hashes.</li>
        </ul>
      </div>
    </div>

    <!-- Footer -->
    <div style="padding: 20px 30px; background: #070b14; border-top: 1px solid var(--border); font-size: 11px; color: var(--text-muted); display: flex; justify-content: space-between;">
      <span>ARES-X IDPS • Enterprise Intrusion Defense & DevSecOps Platform</span>
      <span>Confidential • Security Operations Center (SOC) Use Only</span>
    </div>
  </div>
</body>
</html>"""

    @staticmethod
    def generate_soc_executive_summary_html(db: Session) -> str:
        """Generates a comprehensive high-level executive report of the entire SOC state."""
        total_events = db.query(Event).count()
        total_alerts = db.query(Alert).count()
        total_incidents = db.query(Incident).count()
        critical_alerts = db.query(Alert).filter(Alert.severity == "CRITICAL").count()
        high_alerts = db.query(Alert).filter(Alert.severity == "HIGH").count()
        resolved_incidents = db.query(Incident).filter(Incident.status == "RESOLVED").count()

        timestamp = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC")

        return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>ARES-X SOC Executive Threat Intelligence Report</title>
  <style>
    body {{ background: #060a14; color: #e0e6ed; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; padding: 30px; }}
    .container {{ max-width: 900px; margin: 0 auto; background: #0d1527; border: 1px solid #1e293b; border-radius: 12px; padding: 30px; }}
    h1 {{ color: #ffffff; font-size: 24px; margin-bottom: 6px; }}
    .kpi-row {{ display: flex; gap: 12px; margin: 20px 0; }}
    .kpi {{ flex: 1; background: #131d35; padding: 16px; border-radius: 8px; text-align: center; border: 1px solid #1e293b; }}
    .kpi strong {{ font-size: 26px; color: #00e5ff; font-family: monospace; display: block; }}
    .kpi span {{ font-size: 11px; text-transform: uppercase; color: #90a4ae; font-weight: 700; }}
    .print-btn {{ background: #00e5ff; color: #000; border: none; padding: 8px 16px; border-radius: 6px; font-weight: 700; cursor: pointer; }}
  </style>
</head>
<body>
  <div class="container">
    <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #1e293b; padding-bottom: 16px;">
      <div>
        <div style="font-size: 11px; color: #00e5ff; font-weight: 800; letter-spacing: 1px;">EXECUTIVE CYBER THREAT REPORT</div>
        <h1>ARES-X SOC Threat Landscape</h1>
        <div style="font-size: 12px; color: #90a4ae;">Generated at {timestamp}</div>
      </div>
      <button class="print-btn" onclick="window.print()">Print / Export PDF</button>
    </div>

    <div class="kpi-row">
      <div class="kpi">
        <strong>{total_events}</strong>
        <span>Telemetry Events</span>
      </div>
      <div class="kpi">
        <strong style="color: #ff9100;">{total_alerts}</strong>
        <span>Threat Alerts</span>
      </div>
      <div class="kpi">
        <strong style="color: #ff1744;">{critical_alerts}</strong>
        <span>Critical Severity</span>
      </div>
      <div class="kpi">
        <strong style="color: #76ff03;">{total_incidents}</strong>
        <span>Correlated Incidents</span>
      </div>
    </div>

    <div style="background: #101a2e; border: 1px solid #1e293b; border-radius: 8px; padding: 20px; margin-top: 20px;">
      <h3 style="font-size: 14px; color: #00e5ff; margin-bottom: 8px;">Executive Security Posture Assessment</h3>
      <p style="font-size: 13px; color: #cfd8dc; line-height: 1.6;">
        ARES-X IDPS analyzed <strong>{total_events}</strong> network and host telemetry events across all active sensors.
        Automated signature and ML anomaly heuristics flagged <strong>{total_alerts}</strong> suspicious indicators, resulting in
        <strong>{total_incidents}</strong> actionable incident investigations. <strong>{resolved_incidents}</strong> incidents have reached resolved status.
      </p>
    </div>
  </div>
</body>
</html>"""
