"""ARES-X IDPS - MITRE ATT&CK Service"""
from sqlalchemy.orm import Session
from app.models.mitre import MitreTechnique


# Curated MITRE ATT&CK Enterprise techniques relevant to IDPS & SOC operations
MITRE_DATA = [
    # 1. Reconnaissance
    {"technique_id": "T1595", "name": "Active Scanning", "tactic": "Reconnaissance",
     "description": "Adversaries may execute active reconnaissance scans to gather information that can be used during targeting.",
     "url": "https://attack.mitre.org/techniques/T1595/"},
    {"technique_id": "T1592", "name": "Gather Victim Host Info", "tactic": "Reconnaissance",
     "description": "Adversaries may gather information about the victim's hosts that can be used during targeting.",
     "url": "https://attack.mitre.org/techniques/T1592/"},

    # 2. Initial Access
    {"technique_id": "T1190", "name": "Exploit Public-Facing App", "tactic": "Initial Access",
     "description": "Adversaries may attempt to exploit a weakness in an Internet-facing host or system to initially access a network.",
     "url": "https://attack.mitre.org/techniques/T1190/"},
    {"technique_id": "T1566", "name": "Phishing", "tactic": "Initial Access",
     "description": "Adversaries may send phishing messages with malicious attachments or links to gain initial access.",
     "url": "https://attack.mitre.org/techniques/T1566/"},

    # 3. Execution
    {"technique_id": "T1059", "name": "Command & Scripting Interpreter", "tactic": "Execution",
     "description": "Adversaries may abuse command and script interpreters (PowerShell, Bash, Python) to execute commands.",
     "url": "https://attack.mitre.org/techniques/T1059/"},
    {"technique_id": "T1204", "name": "User Execution", "tactic": "Execution",
     "description": "An adversary may rely upon specific actions by a user in order to gain execution.",
     "url": "https://attack.mitre.org/techniques/T1204/"},

    # 4. Persistence
    {"technique_id": "T1133", "name": "External Remote Services", "tactic": "Persistence",
     "description": "Adversaries may leverage external-facing remote services to initially access and/or persist within a network.",
     "url": "https://attack.mitre.org/techniques/T1133/"},
    {"technique_id": "T1053", "name": "Scheduled Task / Cron Job", "tactic": "Persistence",
     "description": "Adversaries may abuse task scheduling functionality to facilitate initial or recurring execution of malicious code.",
     "url": "https://attack.mitre.org/techniques/T1053/"},

    # 5. Privilege Escalation
    {"technique_id": "T1068", "name": "Exploitation for Privilege Escalation", "tactic": "Privilege Escalation",
     "description": "Adversaries may exploit software vulnerabilities in an attempt to elevate privileges.",
     "url": "https://attack.mitre.org/techniques/T1068/"},
    {"technique_id": "T1548", "name": "Abuse Elevation Control Mechanism", "tactic": "Privilege Escalation",
     "description": "Adversaries may circumvent mechanisms designed to control elevation of privileges.",
     "url": "https://attack.mitre.org/techniques/T1548/"},

    # 6. Defense Evasion
    {"technique_id": "T1078", "name": "Valid Accounts", "tactic": "Defense Evasion",
     "description": "Adversaries may obtain and abuse credentials of existing accounts as a means of gaining access.",
     "url": "https://attack.mitre.org/techniques/T1078/"},
    {"technique_id": "T1070", "name": "Indicator Removal on Host", "tactic": "Defense Evasion",
     "description": "Adversaries may delete or alter generated artifacts, logs, or command history to conceal intrusion tracks.",
     "url": "https://attack.mitre.org/techniques/T1070/"},

    # 7. Credential Access
    {"technique_id": "T1110", "name": "Brute Force", "tactic": "Credential Access",
     "description": "Adversaries may use brute force techniques to gain access to accounts when passwords are unknown or when password hashes are obtained.",
     "url": "https://attack.mitre.org/techniques/T1110/"},
    {"technique_id": "T1003", "name": "OS Credential Dumping", "tactic": "Credential Access",
     "description": "Adversaries may attempt to dump credentials from memory, registry hives, or local databases.",
     "url": "https://attack.mitre.org/techniques/T1003/"},

    # 8. Discovery
    {"technique_id": "T1046", "name": "Network Service Scanning", "tactic": "Discovery",
     "description": "Adversaries may attempt to get a listing of services running on remote hosts and local network infrastructure devices.",
     "url": "https://attack.mitre.org/techniques/T1046/"},
    {"technique_id": "T1082", "name": "System Information Discovery", "tactic": "Discovery",
     "description": "An adversary may attempt to get detailed information about the operating system and hardware.",
     "url": "https://attack.mitre.org/techniques/T1082/"},

    # 9. Lateral Movement
    {"technique_id": "T1021", "name": "Remote Services (SSH/RDP)", "tactic": "Lateral Movement",
     "description": "Adversaries may use Valid Accounts to log into a service that accepts remote connections, such as SSH, RDP, or VNC.",
     "url": "https://attack.mitre.org/techniques/T1021/"},
    {"technique_id": "T1080", "name": "Taint Shared Content", "tactic": "Lateral Movement",
     "description": "Adversaries may deliver payloads by adding malicious content to shared storage and network shares.",
     "url": "https://attack.mitre.org/techniques/T1080/"},

    # 10. Command and Control
    {"technique_id": "T1071", "name": "Application Layer Protocol", "tactic": "Command and Control",
     "description": "Adversaries may communicate using OSI application layer protocols to avoid detection/network filtering.",
     "url": "https://attack.mitre.org/techniques/T1071/"},
    {"technique_id": "T1071.004", "name": "DNS C2 Channel", "tactic": "Command and Control",
     "description": "Adversaries may communicate using the Domain Name System (DNS) application layer protocol to avoid detection.",
     "url": "https://attack.mitre.org/techniques/T1071/004/"},
    {"technique_id": "T1573", "name": "Encrypted Channel", "tactic": "Command and Control",
     "description": "Adversaries may employ an encryption algorithm to conceal command and control traffic.",
     "url": "https://attack.mitre.org/techniques/T1573/"},

    # 11. Exfiltration
    {"technique_id": "T1048", "name": "Exfiltration Over Alternative Protocol", "tactic": "Exfiltration",
     "description": "Adversaries may steal data by exfiltrating it over a different protocol than that of the existing command and control channel.",
     "url": "https://attack.mitre.org/techniques/T1048/"},
    {"technique_id": "T1567", "name": "Exfiltration Over Web Service", "tactic": "Exfiltration",
     "description": "Adversaries may use an existing, legitimate external Web service to exfiltrate data.",
     "url": "https://attack.mitre.org/techniques/T1567/"},

    # 12. Impact
    {"technique_id": "T1498", "name": "Network Denial of Service (DoS)", "tactic": "Impact",
     "description": "Adversaries may perform Network Denial of Service attacks to degrade or block the availability of targeted resources.",
     "url": "https://attack.mitre.org/techniques/T1498/"},
    {"technique_id": "T1486", "name": "Data Encrypted for Impact", "tactic": "Impact",
     "description": "Adversaries may encrypt data on target systems to interrupt availability of system and network resources.",
     "url": "https://attack.mitre.org/techniques/T1486/"},
]


class MitreService:
    """MITRE ATT&CK integration service."""

    @staticmethod
    def seed_mitre_data(db: Session):
        """Seed or sync the database with MITRE ATT&CK techniques."""
        for tech in MITRE_DATA:
            existing = db.query(MitreTechnique).filter(
                MitreTechnique.technique_id == tech["technique_id"]
            ).first()
            if not existing:
                t = MitreTechnique(
                    technique_id=tech["technique_id"],
                    name=tech["name"],
                    tactic=tech["tactic"],
                    description=tech["description"],
                    url=tech["url"],
                    version="ATT&CK v14",
                )
                db.add(t)
            else:
                existing.name = tech["name"]
                existing.tactic = tech["tactic"]
                existing.description = tech["description"]
                existing.url = tech["url"]
        db.commit()

    @staticmethod
    def get_all_techniques(db: Session) -> list:
        if db.query(MitreTechnique).count() == 0:
            MitreService.seed_mitre_data(db)
        return db.query(MitreTechnique).all()

    @staticmethod
    def get_technique(db: Session, technique_id: str) -> MitreTechnique | None:
        if db.query(MitreTechnique).count() == 0:
            MitreService.seed_mitre_data(db)
        return db.query(MitreTechnique).filter(
            MitreTechnique.technique_id == technique_id
        ).first()

    @staticmethod
    def get_tactics(db: Session) -> list[str]:
        if db.query(MitreTechnique).count() == 0:
            MitreService.seed_mitre_data(db)
        results = db.query(MitreTechnique.tactic).distinct().all()
        return [r[0] for r in results]
