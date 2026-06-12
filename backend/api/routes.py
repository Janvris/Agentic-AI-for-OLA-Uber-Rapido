"""
FastAPI Routes — All REST endpoints for the Ride Booking App
"""
import uuid
import asyncio
from datetime import datetime
from typing import Optional
from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel
from services.uber_service import UberService
from services.ola_service import OlaService
from services.rapido_service import RapidoService
from services.base import Location
from agent.claude_agent import run_agent, _bookings

router = APIRouter()

# Service instances
uber = UberService()
ola = OlaService()
rapido = RapidoService()

# In-memory stores (use PostgreSQL in production)
_ride_history: list[dict] = []
_user_prefs: dict[str, dict] = {}


# ──────────────────────────────────────────────
# Pydantic Request/Response Models
# ──────────────────────────────────────────────
class ChatRequest(BaseModel):
    message: str
    session_id: Optional[str] = None


class EstimateRequest(BaseModel):
    pickup_lat: float
    pickup_lng: float
    drop_lat: float
    drop_lng: float
    pickup_address: Optional[str] = None
    drop_address: Optional[str] = None


class BookRequest(BaseModel):
    platform: str
    pickup_lat: float
    pickup_lng: float
    drop_lat: float
    drop_lng: float
    pickup_address: Optional[str] = None
    drop_address: Optional[str] = None
    ride_type: str


class UserPreferences(BaseModel):
    preferred_platform: Optional[str] = None
    preferred_ride_type: Optional[str] = None
    preference_order: Optional[list[str]] = ["cheapest", "fastest", "comfort"]
    payment_method: Optional[str] = "upi"


# ──────────────────────────────────────────────
# AI Agent Chat
# ──────────────────────────────────────────────
@router.post("/agent/chat")
async def agent_chat(request: ChatRequest):
    """Send a message to the AI agent and get a response with tool results."""
    session_id = request.session_id or str(uuid.uuid4())
    result = await run_agent(request.message, session_id)
    return {
        "session_id": session_id,
        "response": result["response"],
        "tool_calls": result.get("tool_calls", []),
        "mock_mode": result.get("mock_mode", False),
        "timestamp": datetime.utcnow().isoformat(),
    }


# ──────────────────────────────────────────────
# Ride Estimates
# ──────────────────────────────────────────────
@router.post("/rides/estimate")
async def get_estimates(request: EstimateRequest):
    """Get price estimates from all 3 platforms in parallel."""
    pickup = Location(request.pickup_lat, request.pickup_lng, request.pickup_address)
    drop = Location(request.drop_lat, request.drop_lng, request.drop_address)

    uber_task = uber.get_estimate(pickup, drop)
    ola_task = ola.get_estimate(pickup, drop)
    rapido_task = rapido.get_estimate(pickup, drop)

    uber_estimates, ola_estimates, rapido_estimates = await asyncio.gather(
        uber_task, ola_task, rapido_task
    )

    all_estimates = (
        [e.to_dict() for e in uber_estimates]
        + [e.to_dict() for e in ola_estimates]
        + [e.to_dict() for e in rapido_estimates]
    )

    # Find best pick (cheapest)
    sorted_by_price = sorted(all_estimates, key=lambda e: e["price_min"])
    cheapest = sorted_by_price[0] if sorted_by_price else None
    most_expensive = sorted_by_price[-1] if sorted_by_price else None
    savings = (most_expensive["price_max"] - cheapest["price_min"]) if cheapest and most_expensive else 0

    return {
        "uber": [e.to_dict() for e in uber_estimates],
        "ola": [e.to_dict() for e in ola_estimates],
        "rapido": [e.to_dict() for e in rapido_estimates],
        "all": all_estimates,
        "best_pick": cheapest,
        "max_savings": savings,
        "timestamp": datetime.utcnow().isoformat(),
    }


# ──────────────────────────────────────────────
# Book a Ride
# ──────────────────────────────────────────────
@router.post("/rides/book")
async def book_ride(request: BookRequest):
    """Book a ride on the specified platform."""
    pickup = Location(request.pickup_lat, request.pickup_lng, request.pickup_address)
    drop = Location(request.drop_lat, request.drop_lng, request.drop_address)

    service = {"uber": uber, "ola": ola, "rapido": rapido}.get(request.platform)
    if not service:
        raise HTTPException(status_code=400, detail=f"Unknown platform: {request.platform}")

    try:
        booking = await service.book(pickup, drop, request.ride_type)
        booking_dict = booking.to_dict()

        # Store in history
        _bookings[booking.booking_id] = booking
        _ride_history.append({
            **booking_dict,
            "booked_at": datetime.utcnow().isoformat(),
        })

        return {
            "success": True,
            "booking": booking_dict,
            "tracking_url": f"/tracking/{booking.booking_id}",
            "ws_url": f"ws://localhost:8000/ws/{booking.booking_id}",
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ──────────────────────────────────────────────
# Ride Details
# ──────────────────────────────────────────────
@router.get("/rides/history")
async def get_ride_history(
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=50),
    user_id: Optional[str] = None,
):
    """Get paginated ride history."""
    start = (page - 1) * limit
    end = start + limit
    rides = _ride_history[start:end]
    total_spent = sum(r.get("estimate", {}).get("price_min", 0) for r in _ride_history)
    max_possible = sum(r.get("estimate", {}).get("price_max", 0) for r in _ride_history)

    return {
        "rides": rides,
        "total": len(_ride_history),
        "page": page,
        "limit": limit,
        "total_spent": total_spent,
        "total_savings": max(0, max_possible - total_spent),
    }


@router.get("/rides/{ride_id}")
async def get_ride(ride_id: str):
    """Get details of a specific ride."""
    booking = _bookings.get(ride_id)
    if not booking:
        # Return mock data for demo
        return {
            "booking_id": ride_id,
            "platform": "uber",
            "ride_type": "Go",
            "status": "EN_ROUTE",
            "pickup": {"lat": 12.9716, "lng": 77.5946, "address": "Koramangala, Bengaluru"},
            "drop": {"lat": 12.9279, "lng": 77.6271, "address": "Indiranagar, Bengaluru"},
            "driver": {
                "name": "Rajesh Kumar",
                "rating": 4.8,
                "vehicle": "Maruti Swift",
                "license_plate": "KA01AB1234",
                "phone": "+91-9876543210",
            },
            "estimate": {
                "price_min": 140,
                "price_max": 170,
                "eta_minutes": 6,
            },
        }
    return booking.to_dict()


@router.post("/rides/{ride_id}/cancel")
async def cancel_ride(ride_id: str):
    """Cancel an active ride."""
    booking = _bookings.get(ride_id)
    if not booking:
        raise HTTPException(status_code=404, detail="Ride not found")

    service = {"uber": uber, "ola": ola, "rapido": rapido}.get(booking.platform)
    success = await service.cancel(ride_id)

    return {"success": success, "booking_id": ride_id, "message": "Ride cancelled successfully"}


# ──────────────────────────────────────────────
# User Preferences
# ──────────────────────────────────────────────
@router.get("/user/preferences")
async def get_preferences(user_id: str = Query("default")):
    """Get saved user preferences."""
    prefs = _user_prefs.get(user_id, {
        "preferred_platform": None,
        "preferred_ride_type": None,
        "preference_order": ["cheapest", "fastest", "comfort"],
        "payment_method": "upi",
    })
    return prefs


@router.post("/user/preferences")
async def save_preferences(prefs: UserPreferences, user_id: str = Query("default")):
    """Save user preferences."""
    _user_prefs[user_id] = prefs.model_dump()
    return {"success": True, "preferences": _user_prefs[user_id]}
