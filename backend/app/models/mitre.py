"""ARES-X IDPS - MITRE ATT&CK Model"""
from sqlalchemy import Column, String, Text
from app.database import Base


class MitreTechnique(Base):
    __tablename__ = "mitre_techniques"

    technique_id = Column(String(20), primary_key=True)
    name = Column(String(255), nullable=False)
    tactic = Column(String(100), nullable=False)
    description = Column(Text, nullable=True)
    url = Column(String(500), nullable=True)
    version = Column(String(20), default="ATT&CK v14")
    detection_count = Column(String, default="0")
    platforms = Column(Text, nullable=True)  # JSON array
