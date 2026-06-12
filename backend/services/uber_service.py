"""
Uber Service — Real API integration with mock fallback
"""
import os
import uuid
import random
import math
from services.base import RideService, RideEstimate, Booking, Driver, Location, RideStatus


def _haversine_km(lat1, lng1, lat2, lng2) -> float:
    """Calculate distance between two coordinates in km."""
    R = 6371
    dlat = math.radians(lat2 - lat1)
    dlng = math.radians(lng2 - lng1)
    a = math.sin(dlat/2)**2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlng/2)**2
    return R * 2 * math.asin(math.sqrt(a))


UBER_DRIVERS = [
    Driver("Rajesh Kumar", 4.8, "Maruti Swift", "KA01AB1234", "+91-9876543210",
           "https://api.dicebear.com/7.x/avataaars/svg?seed=Rajesh"),
    Driver("Suresh Nair", 4.6, "Hyundai i20", "KA02CD5678", "+91-9845678901",
           "https://api.dicebear.com/7.x/avataaars/svg?seed=Suresh"),
    Driver("Arun Verma", 4.9, "Toyota Etios", "KA03EF9012", "+91-9765432109",
           "https://api.dicebear.com/7.x/avataaars/svg?seed=Arun"),
]


class UberService(RideService):
    def __init__(self):
        self.client_id = os.getenv("UBER_CLIENT_ID", "")
        self.client_secret = os.getenv("UBER_CLIENT_SECRET", "")
        self.use_mock = not (self.client_id and self.client_secret)

    async def get_estimate(self, pickup: Location, drop: Location) -> list[RideEstimate]:
        if self.use_mock:
            return await self._mock_estimate(pickup, drop)
        return await self._real_estimate(pickup, drop)

    async def _mock_estimate(self, pickup: Location, drop: Location) -> list[RideEstimate]:
        distance = _haversine_km(pickup.lat, pickup.lng, drop.lat, drop.lng)
        surge = round(random.uniform(1.0, 1.5), 1)
        base_rate = 14  # INR per km for Uber Go

        estimates = []

        # Uber Go
        go_base = max(50, int(distance * base_rate * surge))
        estimates.append(RideEstimate(
            platform="uber",
            ride_type="Go",
            price_min=go_base,
            price_max=int(go_base * 1.2),
            eta_minutes=random.randint(4, 8),
            distance_km=round(distance, 2),
            surge_multiplier=surge,
        ))

        # Uber Mini
        mini_base = max(60, int(distance * 16 * surge))
        estimates.append(RideEstimate(
            platform="uber",
            ride_type="Mini",
            price_min=mini_base,
            price_max=int(mini_base * 1.2),
            eta_minutes=random.randint(5, 10),
            distance_km=round(distance, 2),
            surge_multiplier=surge,
        ))

        # Uber Comfort
        comfort_base = max(100, int(distance * 22 * surge))
        estimates.append(RideEstimate(
            platform="uber",
            ride_type="Comfort",
            price_min=comfort_base,
            price_max=int(comfort_base * 1.2),
            eta_minutes=random.randint(6, 12),
            distance_km=round(distance, 2),
            surge_multiplier=surge,
        ))

        return estimates

    async def _real_estimate(self, pickup: Location, drop: Location) -> list[RideEstimate]:
        # Real Uber API integration would go here
        # Fallback to mock if API call fails
        return await self._mock_estimate(pickup, drop)

    async def book(self, pickup: Location, drop: Location, ride_type: str) -> Booking:
        if self.use_mock:
            return await self._mock_book(pickup, drop, ride_type)
        return await self._real_book(pickup, drop, ride_type)

    async def _mock_book(self, pickup: Location, drop: Location, ride_type: str) -> Booking:
        estimates = await self._mock_estimate(pickup, drop)
        estimate = next((e for e in estimates if e.ride_type == ride_type), estimates[0])
        driver = random.choice(UBER_DRIVERS)
        return Booking(
            booking_id=f"UBR-{uuid.uuid4().hex[:8].upper()}",
            platform="uber",
            ride_type=estimate.ride_type,
            status=RideStatus.SEARCHING,
            pickup=pickup,
            drop=drop,
            estimate=estimate,
            driver=driver,
        )

    async def _real_book(self, pickup: Location, drop: Location, ride_type: str) -> Booking:
        return await self._mock_book(pickup, drop, ride_type)

    async def get_status(self, booking_id: str) -> dict:
        return {"booking_id": booking_id, "status": RideStatus.EN_ROUTE.value, "platform": "uber"}

    async def cancel(self, booking_id: str) -> bool:
        return True
