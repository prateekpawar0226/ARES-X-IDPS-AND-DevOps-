"""ARES-X IDPS - MITRE ATT&CK Service"""
from sqlalchemy.orm import Session
from app.models.mitre import MitreTechnique


# Curated MITRE ATT&CK Enterprise techniques relevant to IDPS
MITRE_DATA = [
    {"technique_id": "T1046", "name": "Network Service Scanning", "tactic": "Discovery",
     "description": "Adversaries may attempt to get a listing of services running on remote hosts and local network infrastructure devices, including those that may be vulnerable to remote software exploitation.",
     "url": "https://attack.mitre.org/techniques/T1046/"},
    {"technique_id": "T1110", "name": "Brute Force", "tactic": "Credential Access",
     "description": "Adversaries may use brute force techniques to gain access to accounts when passwords are unknown or when password hashes are obtained.",
     "url": "https://attack.mitre.org/techniques/T1110/"},
    {"technique_id": "T1071", "name": "Application Layer Protocol", "tactic": "Command and Control",
     "description": "Adversaries may communicate using OSI application layer protocols to avoid detection/network filtering by blending in with existing traffic.",
     "url": "https://attack.mitre.org/techniques/T1071/"},
    {"technique_id": "T1071.004", "name": "Application Layer Protocol: DNS", "tactic": "Command and Control",
     "description": "Adversaries may communicate using the Domain Name System (DNS) application layer protocol to avoid detection/network filtering.",
     "url": "https://attack.mitre.org/techniques/T1071/004/"},
    {"technique_id": "T1498", "name": "Network Denial of Service", "tactic": "Impact",
     "description": "Adversaries may perform Network Denial of Service (DoS) attacks to degrade or block the availability of targeted resources to users.",
     "url": "https://attack.mitre.org/techniques/T1498/"},
    {"technique_id": "T1048", "name": "Exfiltration Over Alternative Protocol", "tactic": "Exfiltration",
     "description": "Adversaries may steal data by exfiltrating it over a different protocol than that of the existing command and control channel.",
     "url": "https://attack.mitre.org/techniques/T1048/"},
    {"technique_id": "T1204", "name": "User Execution", "tactic": "Execution",
     "description": "An adversary may rely upon specific actions by a user in order to gain execution.",
     "url": "https://attack.mitre.org/techniques/T1204/"},
    {"technique_id": "T1021", "name": "Remote Services", "tactic": "Lateral Movement",
     "description": "Adversaries may use Valid Accounts to log into a service that accepts remote connections, such as SSH, RDP, or VNC.",
     "url": "https://attack.mitre.org/techniques/T1021/"},
    {"technique_id": "T1068", "name": "Exploitation for Privilege Escalation", "tactic": "Privilege Escalation",
     "description": "Adversaries may exploit software vulnerabilities in an attempt to elevate privileges.",
     "url": "https://attack.mitre.org/techniques/T1068/"},
    {"technique_id": "T1573", "name": "Encrypted Channel", "tactic": "Command and Control",
     "description": "Adversaries may employ an encryption algorithm to conceal command and control traffic.",
     "url": "https://attack.mitre.org/techniques/T1573/"},
    {"technique_id": "T1190", "name": "Exploit Public-Facing Application", "tactic": "Initial Access",
     "description": "Adversaries may attempt to exploit a weakness in an Internet-facing host or system to initially access a network.",
     "url": "https://attack.mitre.org/techniques/T1190/"},
    {"technique_id": "T1133", "name": "External Remote Services", "tactic": "Persistence",
     "description": "Adversaries may leverage external-facing remote services to initially access and/or persist within a network.",
     "url": "https://attack.mitre.org/techniques/T1133/"},
    {"technique_id": "T1595", "name": "Active Scanning", "tactic": "Reconnaissance",
     "description": "Adversaries may execute active reconnaissance scans to gather information that can be used during targeting.",
     "url": "https://attack.mitre.org/techniques/T1595/"},
    {"technique_id": "T1059", "name": "Command and Scripting Interpreter", "tactic": "Execution",
     "description": "Adversaries may abuse command and script interpreters to execute commands, scripts, or binaries.",
     "url": "https://attack.mitre.org/techniques/T1059/"},
    {"technique_id": "T1078", "name": "Valid Accounts", "tactic": "Defense Evasion",
     "description": "Adversaries may obtain and abuse credentials of existing accounts as a means of gaining access.",
     "url": "https://attack.mitre.org/techniques/T1078/"},
]


class MitreService:
    """MITRE ATT&CK integration service."""

    @staticmethod
    def seed_mitre_data(db: Session):
        """Seed the database with MITRE ATT&CK techniques."""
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
        db.commit()

    @staticmethod
    def get_all_techniques(db: Session) -> list:
        return db.query(MitreTechnique).all()

    @staticmethod
    def get_technique(db: Session, technique_id: str) -> MitreTechnique | None:
        return db.query(MitreTechnique).filter(
            MitreTechnique.technique_id == technique_id
        ).first()

    @staticmethod
    def get_tactics(db: Session) -> list[str]:
        results = db.query(MitreTechnique.tactic).distinct().all()
        return [r[0] for r in results]
