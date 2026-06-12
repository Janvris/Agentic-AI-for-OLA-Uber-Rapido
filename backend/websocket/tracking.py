"""
WebSocket Real-Time Ride Tracking
Simulates live driver GPS movement and ride status transitions
"""
import asyncio
import json
import math
import random
from datetime import datetime
from typing import Optional
from fastapi import APIRouter, WebSocket, WebSocketDisconnect

router = APIRouter()

# Active WebSocket connections per ride_id
_connections: dict[str, list[WebSocket]] = {}
# Active tracking tasks
_tracking_tasks: dict[str, asyncio.Task] = {}


class ConnectionManager:
    def __init__(self):
        self.active_connections: dict[str, list[WebSocket]] = {}

    async def connect(self, websocket: WebSocket, ride_id: str):
        await websocket.accept()
        if ride_id not in self.active_connections:
            self.active_connections[ride_id] = []
        self.active_connections[ride_id].append(websocket)

    def disconnect(self, websocket: WebSocket, ride_id: str):
        if ride_id in self.active_connections:
            try:
                self.active_connections[ride_id].remove(websocket)
            except ValueError:
                pass

    async def broadcast(self, ride_id: str, message: dict):
        if ride_id not in self.active_connections:
            return
        dead = []
        for ws in self.active_connections[ride_id]:
            try:
                await ws.send_json(message)
            except Exception:
                dead.append(ws)
        for ws in dead:
            self.disconnect(ws, ride_id)


manager = ConnectionManager()


def _interpolate(p1: tuple, p2: tuple, t: float) -> tuple:
    """Linearly interpolate between two lat/lng points."""
    lat = p1[0] + (p2[0] - p1[0]) * t
    lng = p1[1] + (p2[1] - p1[1]) * t
    return (round(lat, 6), round(lng, 6))


def _add_noise(lat: float, lng: float, noise: float = 0.0003) -> tuple:
    """Add small random noise to simulate GPS jitter."""
    return (
        lat + random.uniform(-noise, noise),
        lng + random.uniform(-noise, noise),
    )


# Ride status progression
STATUS_SEQUENCE = [
    ("SEARCHING", 5),
    ("DRIVER_ASSIGNED", 10),
    ("EN_ROUTE", 30),
    ("ARRIVED", 10),
    ("IN_RIDE", 45),
    ("COMPLETED", 0),
]


async def simulate_ride(
    ride_id: str,
    pickup_lat: float,
    pickup_lng: float,
    drop_lat: float,
    drop_lng: float,
):
    """Simulate a full ride lifecycle with GPS movement."""
    # Driver starts 0.5km away from pickup
    driver_start_lat = pickup_lat + random.uniform(-0.005, 0.005)
    driver_start_lng = pickup_lng + random.uniform(-0.005, 0.005)

    driver_lat, driver_lng = driver_start_lat, driver_start_lng
    status_index = 0

    for status, duration_secs in STATUS_SEQUENCE:
        # Broadcast status change
        await manager.broadcast(ride_id, {
            "type": "STATUS_CHANGE",
            "ride_id": ride_id,
            "status": status,
            "timestamp": datetime.utcnow().isoformat(),
        })

        if status == "SEARCHING":
            # Driver moves toward pickup
            steps = max(1, duration_secs // 3)
            for i in range(steps):
                t = (i + 1) / steps
                driver_lat, driver_lng = _interpolate(
                    (driver_start_lat, driver_start_lng),
                    (pickup_lat, pickup_lng),
                    t
                )
                driver_lat, driver_lng = _add_noise(driver_lat, driver_lng)
                await manager.broadcast(ride_id, {
                    "type": "DRIVER_LOCATION",
                    "ride_id": ride_id,
                    "lat": driver_lat,
                    "lng": driver_lng,
                    "status": status,
                    "timestamp": datetime.utcnow().isoformat(),
                })
                await asyncio.sleep(3)

        elif status == "EN_ROUTE":
            # Driver moves toward drop location
            steps = max(1, duration_secs // 3)
            for i in range(steps):
                t = (i + 1) / steps
                driver_lat, driver_lng = _interpolate(
                    (pickup_lat, pickup_lng),
                    (drop_lat, drop_lng),
                    t
                )
                driver_lat, driver_lng = _add_noise(driver_lat, driver_lng)
                await manager.broadcast(ride_id, {
                    "type": "DRIVER_LOCATION",
                    "ride_id": ride_id,
                    "lat": driver_lat,
                    "lng": driver_lng,
                    "status": status,
                    "eta_minutes": max(0, int((1 - t) * 10)),
                    "timestamp": datetime.utcnow().isoformat(),
                })
                await asyncio.sleep(3)

        elif status == "IN_RIDE":
            # Passenger riding
            steps = max(1, duration_secs // 3)
            for i in range(steps):
                t = (i + 1) / steps
                # Continue from current position toward drop
                driver_lat, driver_lng = _interpolate(
                    (pickup_lat, pickup_lng),
                    (drop_lat, drop_lng),
                    t
                )
                driver_lat, driver_lng = _add_noise(driver_lat, driver_lng)
                await manager.broadcast(ride_id, {
                    "type": "DRIVER_LOCATION",
                    "ride_id": ride_id,
                    "lat": driver_lat,
                    "lng": driver_lng,
                    "status": status,
                    "eta_minutes": max(0, int((1 - t) * 8)),
                    "timestamp": datetime.utcnow().isoformat(),
                })
                await asyncio.sleep(3)

        elif status == "COMPLETED":
            await manager.broadcast(ride_id, {
                "type": "RIDE_COMPLETED",
                "ride_id": ride_id,
                "status": "COMPLETED",
                "message": "You've arrived at your destination! 🎉",
                "timestamp": datetime.utcnow().isoformat(),
            })
            break

        else:
            await asyncio.sleep(duration_secs)

        status_index += 1


@router.websocket("/ws/{ride_id}")
async def websocket_endpoint(
    websocket: WebSocket,
    ride_id: str,
    pickup_lat: float = 12.9716,
    pickup_lng: float = 77.5946,
    drop_lat: float = 12.9279,
    drop_lng: float = 77.6271,
):
    """WebSocket endpoint for real-time ride tracking."""
    await manager.connect(websocket, ride_id)

    # Send initial connection confirmation
    await websocket.send_json({
        "type": "CONNECTED",
        "ride_id": ride_id,
        "message": "Connected to ride tracking",
        "timestamp": datetime.utcnow().isoformat(),
    })

    # Start simulation if not already running
    if ride_id not in _tracking_tasks or _tracking_tasks[ride_id].done():
        task = asyncio.create_task(
            simulate_ride(ride_id, pickup_lat, pickup_lng, drop_lat, drop_lng)
        )
        _tracking_tasks[ride_id] = task

    try:
        while True:
            # Keep connection alive, handle client messages
            data = await websocket.receive_text()
            msg = json.loads(data)

            if msg.get("type") == "PING":
                await websocket.send_json({"type": "PONG", "timestamp": datetime.utcnow().isoformat()})

    except WebSocketDisconnect:
        manager.disconnect(websocket, ride_id)
    except Exception:
        manager.disconnect(websocket, ride_id)
