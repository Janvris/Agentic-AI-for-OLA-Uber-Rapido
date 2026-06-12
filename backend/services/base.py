"""
Base RideService interface and shared data models
"""
from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from enum import Enum
from typing import Optional
import uuid
from datetime import datetime


class RideType(str, Enum):
    BIKE = "Bike"
    AUTO = "Auto"
    MINI = "Mini"
    GO = "Go"
    COMFORT = "Comfort"
    XL = "XL"


class RideStatus(str, Enum):
    SEARCHING = "SEARCHING"
    DRIVER_ASSIGNED = "DRIVER_ASSIGNED"
    EN_ROUTE = "EN_ROUTE"
    ARRIVED = "ARRIVED"
    IN_RIDE = "IN_RIDE"
    COMPLETED = "COMPLETED"
    CANCELLED = "CANCELLED"


class Platform(str, Enum):
    UBER = "uber"
    OLA = "ola"
    RAPIDO = "rapido"


@dataclass
class Location:
    lat: float
    lng: float
    address: Optional[str] = None


@dataclass
class RideEstimate:
    platform: str
    ride_type: str
    price_min: int          # INR
    price_max: int          # INR
    eta_minutes: int
    distance_km: float
    surge_multiplier: float
    currency: str = "INR"
    ride_id: Optional[str] = None

    def to_dict(self):
        return {
            "platform": self.platform,
            "ride_type": self.ride_type,
            "price_min": self.price_min,
            "price_max": self.price_max,
            "eta_minutes": self.eta_minutes,
            "distance_km": self.distance_km,
            "surge_multiplier": self.surge_multiplier,
            "currency": self.currency,
            "ride_id": self.ride_id,
        }


@dataclass
class Driver:
    name: str
    rating: float
    vehicle: str
    license_plate: str
    phone: str
    photo_url: Optional[str] = None


@dataclass
class Booking:
    booking_id: str
    platform: str
    ride_type: str
    status: RideStatus
    pickup: Location
    drop: Location
    estimate: RideEstimate
    driver: Optional[Driver] = None
    created_at: str = field(default_factory=lambda: datetime.utcnow().isoformat())

    def to_dict(self):
        return {
            "booking_id": self.booking_id,
            "platform": self.platform,
            "ride_type": self.ride_type,
            "status": self.status.value,
            "pickup": {"lat": self.pickup.lat, "lng": self.pickup.lng, "address": self.pickup.address},
            "drop": {"lat": self.drop.lat, "lng": self.drop.lng, "address": self.drop.address},
            "estimate": self.estimate.to_dict(),
            "driver": {
                "name": self.driver.name,
                "rating": self.driver.rating,
                "vehicle": self.driver.vehicle,
                "license_plate": self.driver.license_plate,
                "phone": self.driver.phone,
                "photo_url": self.driver.photo_url,
            } if self.driver else None,
            "created_at": self.created_at,
        }


class RideService(ABC):
    """Abstract base class for all ride platform services."""

    @abstractmethod
    async def get_estimate(self, pickup: Location, drop: Location) -> list[RideEstimate]:
        """Get price estimates for all ride types on this platform."""
        pass

    @abstractmethod
    async def book(self, pickup: Location, drop: Location, ride_type: str) -> Booking:
        """Book a ride."""
        pass

    @abstractmethod
    async def get_status(self, booking_id: str) -> dict:
        """Get current ride status."""
        pass

    @abstractmethod
    async def cancel(self, booking_id: str) -> bool:
        """Cancel a booking."""
        pass
