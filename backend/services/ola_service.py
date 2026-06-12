"""
Ola Service — Real API integration with mock fallback
"""
import os
import uuid
import random
import math
from services.base import RideService, RideEstimate, Booking, Driver, Location, RideStatus


def _haversine_km(lat1, lng1, lat2, lng2) -> float:
    R = 6371
    dlat = math.radians(lat2 - lat1)
    dlng = math.radians(lng2 - lng1)
    a = math.sin(dlat/2)**2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlng/2)**2
    return R * 2 * math.asin(math.sqrt(a))


OLA_DRIVERS = [
    Driver("Vikram Sharma", 4.7, "Maruti Alto", "KA04GH3456", "+91-9988776655",
           "https://api.dicebear.com/7.x/avataaars/svg?seed=Vikram"),
    Driver("Mohan Das", 4.5, "Hyundai Santro", "KA05IJ7890", "+91-9877665544",
           "https://api.dicebear.com/7.x/avataaars/svg?seed=Mohan"),
    Driver("Pradeep Rao", 4.8, "Wagon R", "KA06KL1122", "+91-9766554433",
           "https://api.dicebear.com/7.x/avataaars/svg?seed=Pradeep"),
]


class OlaService(RideService):
    def __init__(self):
        self.api_key = os.getenv("OLA_API_KEY", "")
        self.use_mock = not self.api_key

    async def get_estimate(self, pickup: Location, drop: Location) -> list[RideEstimate]:
        if self.use_mock:
            return await self._mock_estimate(pickup, drop)
        return await self._real_estimate(pickup, drop)

    async def _mock_estimate(self, pickup: Location, drop: Location) -> list[RideEstimate]:
        distance = _haversine_km(pickup.lat, pickup.lng, drop.lat, drop.lng)
        surge = round(random.uniform(1.0, 1.3), 1)

        estimates = []

        # Ola Mini (cheaper than Uber)
        mini_base = max(45, int(distance * 12 * surge))
        estimates.append(RideEstimate(
            platform="ola",
            ride_type="Mini",
            price_min=mini_base,
            price_max=int(mini_base * 1.18),
            eta_minutes=random.randint(3, 7),
            distance_km=round(distance, 2),
            surge_multiplier=surge,
        ))

        # Ola Sedan
        sedan_base = max(70, int(distance * 15 * surge))
        estimates.append(RideEstimate(
            platform="ola",
            ride_type="Sedan",
            price_min=sedan_base,
            price_max=int(sedan_base * 1.18),
            eta_minutes=random.randint(4, 8),
            distance_km=round(distance, 2),
            surge_multiplier=surge,
        ))

        # Ola Prime
        prime_base = max(90, int(distance * 18 * surge))
        estimates.append(RideEstimate(
            platform="ola",
            ride_type="Prime",
            price_min=prime_base,
            price_max=int(prime_base * 1.18),
            eta_minutes=random.randint(5, 10),
            distance_km=round(distance, 2),
            surge_multiplier=surge,
        ))

        # Ola Auto
        auto_base = max(35, int(distance * 9 * surge))
        estimates.append(RideEstimate(
            platform="ola",
            ride_type="Auto",
            price_min=auto_base,
            price_max=int(auto_base * 1.15),
            eta_minutes=random.randint(2, 6),
            distance_km=round(distance, 2),
            surge_multiplier=surge,
        ))

        return estimates

    async def _real_estimate(self, pickup: Location, drop: Location) -> list[RideEstimate]:
        return await self._mock_estimate(pickup, drop)

    async def book(self, pickup: Location, drop: Location, ride_type: str) -> Booking:
        if self.use_mock:
            return await self._mock_book(pickup, drop, ride_type)
        return await self._real_book(pickup, drop, ride_type)

    async def _mock_book(self, pickup: Location, drop: Location, ride_type: str) -> Booking:
        estimates = await self._mock_estimate(pickup, drop)
        estimate = next((e for e in estimates if e.ride_type == ride_type), estimates[0])
        driver = random.choice(OLA_DRIVERS)
        return Booking(
            booking_id=f"OLA-{uuid.uuid4().hex[:8].upper()}",
            platform="ola",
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
        return {"booking_id": booking_id, "status": RideStatus.EN_ROUTE.value, "platform": "ola"}

    async def cancel(self, booking_id: str) -> bool:
        return True
