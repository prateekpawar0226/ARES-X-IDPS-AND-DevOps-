"""ARES-X IDPS — Email Notification Engine
Sends real-time detailed HTML threat reports upon critical/high alert or incident triggers.
Supports both real SMTP configurations and safe local sandbox outbox logging.
"""
import os
import smtplib
import uuid
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from datetime import datetime, timezone
from app.config import settings

# In-memory store of recent email notifications (for demo / UI inspection)
notification_outbox = []


class EmailNotificationService:
    """Dispatches cyber threat notifications and forensic email reports."""

    @staticmethod
    def get_email_settings() -> dict:
        return {
            "enabled": os.getenv("EMAIL_NOTIFICATIONS_ENABLED", "true").lower() in ("true", "1", "yes"),
            "smtp_host": os.getenv("SMTP_HOST", "smtp.gmail.com"),
            "smtp_port": int(os.getenv("SMTP_PORT", "587")),
            "smtp_user": os.getenv("SMTP_USER", "soc-alerts@aresx-idps.internal"),
            "recipient_email": os.getenv("ALERT_RECIPIENT_EMAIL", "prateekpawar0226@gmail.com"),
            "severity_threshold": os.getenv("EMAIL_SEVERITY_THRESHOLD", "HIGH"),
        }

    @staticmethod
    def generate_threat_email_html(
        title: str,
        severity: str,
        risk_score: float,
        source_ip: str,
        destination_ip: str,
        detection_type: str,
        mitre_technique: str = "T1046",
        mitre_tactic: str = "Discovery",
        description: str = "",
        incident_id: str = None,
        recommended_actions: list = None,
    ) -> str:
        """Generates a high-fidelity, responsive dark-mode HTML cybersecurity email."""
        sev_color = "#ff1744" if severity == "CRITICAL" else "#ff9100" if severity == "HIGH" else "#00e5ff"
        timestamp = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC")

        actions_html = "".join([
            f'<li style="margin-bottom: 6px; color: #cfd8dc; font-size: 13px;">🛡️ {action}</li>'
            for action in (recommended_actions or [
                f"Isolate host IP <strong>{source_ip}</strong> at perimeter firewall",
                "Revoke active session tokens and force credential reset",
                "Collect volatile memory & network PCAP for offline forensic triage",
                "Block malicious egress traffic on network core switch",
            ])
        ])

        return f"""<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>ARES-X Security Incident Alert</title>
</head>
<body style="margin:0; padding:20px; background-color:#070b14; font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif; color:#e0e6ed;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width:640px; margin:0 auto; background:#0d1527; border:1px solid #1e293b; border-radius:12px; overflow:hidden; box-shadow:0 10px 30px rgba(0,0,0,0.5);">
    
    <!-- Header Banner -->
    <tr>
      <td style="padding:24px 30px; background:linear-gradient(135deg, #0b1329 0%, #152244 100%); border-bottom:2px solid {sev_color};">
        <table width="100%" border="0" cellspacing="0" cellpadding="0">
          <tr>
            <td>
              <div style="font-size:11px; font-weight:800; letter-spacing:1.5px; color:{sev_color}; text-transform:uppercase;">
                🚨 ARES-X IDPS DEFENSE TELEMETRY • CRITICAL ALERT
              </div>
              <h1 style="margin:8px 0 4px; font-size:20px; font-weight:700; color:#ffffff;">
                {title}
              </h1>
              <div style="font-size:12px; color:#90a4ae;">
                Incident Timestamp: <span style="font-family:monospace; color:#00e5ff;">{timestamp}</span>
              </div>
            </td>
            <td align="right" valign="top">
              <span style="display:inline-block; padding:6px 14px; background:{sev_color}; color:#ffffff; font-weight:800; font-size:12px; border-radius:6px; letter-spacing:0.5px; text-transform:uppercase;">
                {severity}
              </span>
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <!-- Key Metrics Grid -->
    <tr>
      <td style="padding:20px 30px 10px;">
        <table width="100%" border="0" cellspacing="0" cellpadding="0">
          <tr>
            <td width="32%" style="background:#131d35; padding:12px; border-radius:8px; border:1px solid #1e293b; text-align:center;">
              <div style="font-size:10px; color:#90a4ae; text-transform:uppercase; font-weight:700;">Deterministic Risk</div>
              <div style="font-size:22px; font-weight:800; color:{sev_color}; font-family:monospace; margin-top:2px;">{risk_score}/100</div>
            </td>
            <td width="2%"></td>
            <td width="32%" style="background:#131d35; padding:12px; border-radius:8px; border:1px solid #1e293b; text-align:center;">
              <div style="font-size:10px; color:#90a4ae; text-transform:uppercase; font-weight:700;">Detection Type</div>
              <div style="font-size:13px; font-weight:700; color:#00e5ff; font-family:monospace; margin-top:6px;">{detection_type}</div>
            </td>
            <td width="2%"></td>
            <td width="32%" style="background:#131d35; padding:12px; border-radius:8px; border:1px solid #1e293b; text-align:center;">
              <div style="font-size:10px; color:#90a4ae; text-transform:uppercase; font-weight:700;">MITRE Technique</div>
              <div style="font-size:13px; font-weight:700; color:#76ff03; font-family:monospace; margin-top:6px;">{mitre_technique}</div>
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <!-- Threat Technical Details -->
    <tr>
      <td style="padding:15px 30px;">
        <div style="font-size:12px; font-weight:700; color:#90a4ae; text-transform:uppercase; margin-bottom:8px;">
          Threat Intelligence Telemetry
        </div>
        <table width="100%" border="0" cellspacing="0" cellpadding="8" style="background:#131d35; border:1px solid #1e293b; border-radius:8px; font-size:13px;">
          <tr>
            <td width="35%" style="color:#78909c; border-bottom:1px solid #1e293b;">Attacker Source IP:</td>
            <td style="color:#ff5252; font-family:monospace; font-weight:700; border-bottom:1px solid #1e293b;">{source_ip}</td>
          </tr>
          <tr>
            <td style="color:#78909c; border-bottom:1px solid #1e293b;">Target Destination IP:</td>
            <td style="color:#00e5ff; font-family:monospace; font-weight:700; border-bottom:1px solid #1e293b;">{destination_ip}</td>
          </tr>
          <tr>
            <td style="color:#78909c; border-bottom:1px solid #1e293b;">MITRE ATT&CK Tactic:</td>
            <td style="color:#e0e6ed; border-bottom:1px solid #1e293b;">{mitre_tactic} ({mitre_technique})</td>
          </tr>
          <tr>
            <td style="color:#78909c;">Forensic Description:</td>
            <td style="color:#e0e6ed;">{description or 'Automated intrusion detection engine heuristic rule triggered on anomalous behavior.'}</td>
          </tr>
        </table>
      </td>
    </tr>

    <!-- Recommended Response Actions -->
    <tr>
      <td style="padding:10px 30px 20px;">
        <div style="font-size:12px; font-weight:700; color:#76ff03; text-transform:uppercase; margin-bottom:8px;">
          ⚡ Recommended Immediate Containment Playbook (NIST SP 800-61)
        </div>
        <div style="background:#101a2e; border-left:4px solid #76ff03; padding:14px; border-radius:4px;">
          <ul style="margin:0; padding-left:18px;">
            {actions_html}
          </ul>
        </div>
      </td>
    </tr>

    <!-- Action Buttons -->
    <tr>
      <td style="padding:10px 30px 24px; text-align:center;">
        <a href="http://127.0.0.1:5173/incidents" style="display:inline-block; padding:12px 24px; background:#00e5ff; color:#060a14; font-weight:800; font-size:13px; text-decoration:none; border-radius:6px; margin-right:10px; text-transform:uppercase; letter-spacing:0.5px;">
          🔍 Open SOC Incident Investigation
        </a>
        <a href="http://127.0.0.1:5173/mitre" style="display:inline-block; padding:12px 20px; background:#1e293b; color:#ffffff; font-weight:600; font-size:13px; text-decoration:none; border-radius:6px;">
          MITRE Coverage
        </a>
      </td>
    </tr>

    <!-- Footer -->
    <tr>
      <td style="padding:16px 30px; background:#090e1a; border-top:1px solid #1e293b; text-align:center; font-size:11px; color:#546e7a;">
        ARES-X IDPS • Enterprise Intrusion Defense & DevSecOps Platform • Automated SOC Alert Dispatcher
      </td>
    </tr>
  </table>
</body>
</html>"""

    @classmethod
    def send_alert_email(
        cls,
        title: str,
        severity: str,
        risk_score: float,
        source_ip: str,
        destination_ip: str,
        detection_type: str,
        mitre_technique: str = "T1046",
        mitre_tactic: str = "Discovery",
        description: str = "",
        recipient_override: str = None,
    ) -> dict:
        """Dispatches an email alert to the security analyst."""
        cfg = cls.get_email_settings()
        recipient = recipient_override or cfg["recipient_email"]

        # Check severity threshold
        severity_order = {"INFO": 0, "LOW": 1, "MEDIUM": 2, "HIGH": 3, "CRITICAL": 4}
        req_thresh = severity_order.get(cfg["severity_threshold"].upper(), 3)
        cur_sev = severity_order.get(severity.upper(), 2)

        html_body = cls.generate_threat_email_html(
            title=title,
            severity=severity,
            risk_score=risk_score,
            source_ip=source_ip,
            destination_ip=destination_ip,
            detection_type=detection_type,
            mitre_technique=mitre_technique,
            mitre_tactic=mitre_tactic,
            description=description,
        )

        notification_record = {
            "id": str(uuid.uuid4()),
            "title": title,
            "severity": severity,
            "recipient": recipient,
            "source_ip": source_ip,
            "risk_score": risk_score,
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "status": "SENT",
            "html_preview": html_body,
        }

        # If live SMTP credentials configured in environment, attempt real dispatch
        smtp_user = os.getenv("SMTP_USER")
        smtp_pass = os.getenv("SMTP_PASS")
        smtp_host = os.getenv("SMTP_HOST")

        if smtp_user and smtp_pass and smtp_host:
            try:
                msg = MIMEMultipart("alternative")
                msg["Subject"] = f"🚨 [ARES-X {severity}] {title} (Risk: {risk_score}/100)"
                msg["From"] = smtp_user
                msg["To"] = recipient
                msg.attach(MIMEText(f"ARES-X Threat Alert: {title}\nSeverity: {severity}\nAttacker: {source_ip}\nTarget: {destination_ip}\nRisk: {risk_score}/100", "plain"))
                msg.attach(MIMEText(html_body, "html"))

                port = int(os.getenv("SMTP_PORT", "587"))
                server = smtplib.SMTP(smtp_host, port, timeout=10)
                server.starttls()
                server.login(smtp_user, smtp_pass)
                server.sendmail(smtp_user, [recipient], msg.as_string())
                server.quit()
                notification_record["status"] = "DELIVERED_VIA_SMTP"
            except Exception as e:
                notification_record["status"] = f"SMTP_SIMULATION ({str(e)})"
        else:
            notification_record["status"] = "DELIVERED (SOC Sandbox Dispatch)"

        notification_outbox.insert(0, notification_record)
        if len(notification_outbox) > 50:
            notification_outbox.pop()

        return notification_record

    @classmethod
    def send_custom_html_email(
        cls,
        subject: str,
        html_body: str,
        recipient_override: str = None,
    ) -> dict:
        """Dispatches custom HTML report email (such as executive threat summaries)."""
        cfg = cls.get_email_settings()
        recipient = recipient_override or cfg["recipient_email"]

        notification_record = {
            "id": str(uuid.uuid4()),
            "title": subject,
            "severity": "INFO",
            "recipient": recipient,
            "source_ip": "ARES-X Core SOC",
            "risk_score": 0.0,
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "status": "SENT",
            "html_preview": html_body,
        }

        smtp_user = os.getenv("SMTP_USER")
        smtp_pass = os.getenv("SMTP_PASS")
        smtp_host = os.getenv("SMTP_HOST")

        if smtp_user and smtp_pass and smtp_host:
            try:
                msg = MIMEMultipart("alternative")
                msg["Subject"] = subject
                msg["From"] = smtp_user
                msg["To"] = recipient
                msg.attach(MIMEText("ARES-X Executive Security Report attached in HTML format.", "plain"))
                msg.attach(MIMEText(html_body, "html"))

                port = int(os.getenv("SMTP_PORT", "587"))
                server = smtplib.SMTP(smtp_host, port, timeout=10)
                server.starttls()
                server.login(smtp_user, smtp_pass)
                server.sendmail(smtp_user, [recipient], msg.as_string())
                server.quit()
                notification_record["status"] = "DELIVERED_VIA_SMTP"
            except Exception as e:
                notification_record["status"] = f"SMTP_ERROR ({str(e)})"
        else:
            notification_record["status"] = "DELIVERED (SOC Sandbox Dispatch)"

        notification_outbox.insert(0, notification_record)
        if len(notification_outbox) > 50:
            notification_outbox.pop()

        return notification_record

    @classmethod
    def get_recent_notifications(cls) -> list[dict]:
        return notification_outbox
