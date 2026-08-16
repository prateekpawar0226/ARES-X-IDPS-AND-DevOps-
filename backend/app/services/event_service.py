"""ARES-X IDPS - Event Service"""
import uuid
from datetime import datetime, timezone, timedelta
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from app.models.event import Event


class EventService:
    """Handles event ingestion and retrieval."""

    @staticmethod
    def create_event(db: Session, **kwargs) -> Event:
        """Create and persist a new event."""
        event = Event(
            id=str(uuid.uuid4()),
            event_time=kwargs.get("event_time", datetime.now(timezone.utc)),
            source=kwargs.get("source", "unknown"),
            event_type=kwargs.get("event_type", "unknown"),
            source_ip=kwargs.get("source_ip"),
            destination_ip=kwargs.get("destination_ip"),
            source_port=kwargs.get("source_port"),
            destination_port=kwargs.get("destination_port"),
            protocol=kwargs.get("protocol"),
            payload_summary=kwargs.get("payload_summary"),
            severity=kwargs.get("severity"),
            raw_data=kwargs.get("raw_data"),
            bytes_sent=kwargs.get("bytes_sent", 0),
            bytes_received=kwargs.get("bytes_received", 0),
            packets=kwargs.get("packets", 0),
            duration=kwargs.get("duration", 0.0),
        )
        db.add(event)
        db.commit()
        db.refresh(event)
        return event

    @staticmethod
    def get_events(db: Session, page: int = 1, page_size: int = 50,
                   severity: str = None, source_ip: str = None,
                   destination_ip: str = None, event_type: str = None,
                   source: str = None, start: datetime = None,
                   end: datetime = None):
        """Get paginated events with optional filters."""
        query = db.query(Event)

        if severity:
            query = query.filter(Event.severity == severity)
        if source_ip:
            query = query.filter(Event.source_ip == source_ip)
        if destination_ip:
            query = query.filter(Event.destination_ip == destination_ip)
        if event_type:
            query = query.filter(Event.event_type == event_type)
        if source:
            query = query.filter(Event.source == source)
        if start:
            query = query.filter(Event.event_time >= start)
        if end:
            query = query.filter(Event.event_time <= end)

        total = query.count()
        items = query.order_by(desc(Event.event_time)).offset(
            (page - 1) * page_size
        ).limit(page_size).all()

        return {
            "items": items,
            "total": total,
            "page": page,
            "page_size": page_size,
            "total_pages": max(1, (total + page_size - 1) // page_size),
        }

    @staticmethod
    def get_event_by_id(db: Session, event_id: str) -> Event | None:
        return db.query(Event).filter(Event.id == event_id).first()

    @staticmethod
    def get_event_count(db: Session, hours: int = 24) -> int:
        since = datetime.now(timezone.utc) - timedelta(hours=hours)
        return db.query(Event).filter(Event.event_time >= since).count()

    @staticmethod
    def get_events_timeline(db: Session, hours: int = 24, interval_minutes: int = 60) -> list:
        """Get event counts grouped by time intervals."""
        since = datetime.now(timezone.utc) - timedelta(hours=hours)
        events = db.query(Event).filter(Event.event_time >= since).order_by(Event.event_time).all()

        timeline = []
        current = since
        while current < datetime.now(timezone.utc):
            next_slot = current + timedelta(minutes=interval_minutes)
            count = sum(1 for e in events if current <= (e.event_time.replace(tzinfo=timezone.utc) if e.event_time.tzinfo is None else e.event_time) < next_slot)
            timeline.append({
                "timestamp": current.isoformat(),
                "events": count,
            })
            current = next_slot

        return timeline

    @staticmethod
    def get_top_source_ips(db: Session, limit: int = 10) -> list:
        """Get top source IPs by event count."""
        results = db.query(
            Event.source_ip, func.count(Event.id).label("count")
        ).filter(
            Event.source_ip.isnot(None)
        ).group_by(Event.source_ip).order_by(
            desc("count")
        ).limit(limit).all()

        return [{"ip": r[0], "count": r[1]} for r in results]
