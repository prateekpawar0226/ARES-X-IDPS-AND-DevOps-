"""ARES-X IDPS - WebSocket Manager"""
import json
import asyncio
from datetime import datetime, timezone
from typing import Dict, Set
from fastapi import WebSocket


class ConnectionManager:
    """Manages WebSocket connections for real-time updates."""

    def __init__(self):
        self.active_connections: Dict[str, Set[WebSocket]] = {
            "events": set(),
            "alerts": set(),
            "system": set(),
        }

    async def connect(self, websocket: WebSocket, channel: str = "events"):
        """Accept and register a WebSocket connection."""
        await websocket.accept()
        if channel not in self.active_connections:
            self.active_connections[channel] = set()
        self.active_connections[channel].add(websocket)

    def disconnect(self, websocket: WebSocket, channel: str = "events"):
        """Remove a WebSocket connection."""
        if channel in self.active_connections:
            self.active_connections[channel].discard(websocket)

    async def broadcast(self, channel: str, data: dict):
        """Broadcast message to all connections in a channel."""
        if channel not in self.active_connections:
            return

        dead = set()
        for connection in self.active_connections[channel]:
            try:
                await connection.send_json(data)
            except Exception:
                dead.add(connection)

        # Remove dead connections
        for conn in dead:
            self.active_connections[channel].discard(conn)

    async def send_event(self, event_data: dict):
        """Broadcast a new event."""
        await self.broadcast("events", {
            "type": "new_event",
            "data": event_data,
            "timestamp": datetime.now(timezone.utc).isoformat(),
        })

    async def send_alert(self, alert_data: dict):
        """Broadcast a new alert."""
        await self.broadcast("alerts", {
            "type": "new_alert",
            "data": alert_data,
            "timestamp": datetime.now(timezone.utc).isoformat(),
        })

    async def send_system_update(self, metrics: dict):
        """Broadcast system health update."""
        await self.broadcast("system", {
            "type": "system_update",
            "data": metrics,
            "timestamp": datetime.now(timezone.utc).isoformat(),
        })

    @property
    def connection_count(self) -> dict:
        return {k: len(v) for k, v in self.active_connections.items()}


# Global instance
ws_manager = ConnectionManager()
