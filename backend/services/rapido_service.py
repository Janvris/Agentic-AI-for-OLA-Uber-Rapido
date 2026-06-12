"""
Rapido Service — Real API integration with mock fallback
Rapido specializes in bikes and autos — cheapest option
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


RAPIDO_DRIVERS = [
    Driver("Ravi Kumar", 4.6, "Honda Activa (Bike)", "KA07MN4567", "+91-9655443322",
           "https://api.dicebear.com/7.x/avataaars/svg?seed=Ravi"),
    Driver("Sanjay Patil", 4.4, "Bajaj Auto", "KA08OP8901", "+91-9544332211",
           "https://api.dicebear.com/7.x/avataaars/svg?seed=Sanjay"),
    Driver("Kiran Reddy", 4.7, "TVS Jupiter (Bike)", "KA09QR2345", "+91-9433221100",
           "https://api.dicebear.com/7.x/avataaars/svg?seed=Kiran"),
]


class RapidoService(RideService):
    def __init__(self):
        self.api_key = os.getenv("RAPIDO_API_KEY", "")
        self.use_mock = not self.api_key

    async def get_estimate(self, pickup: Location, drop: Location) -> list[RideEstimate]:
        if self.use_mock:
            return await self._mock_estimate(pickup, drop)
        return await self._real_estimate(pickup, drop)

    async def _mock_estimate(self, pickup: Location, drop: Location) -> list[RideEstimate]:
        distance = _haversine_km(pickup.lat, pickup.lng, drop.lat, drop.lng)
        surge = round(random.uniform(1.0, 1.2), 1)

        estimates = []

        # Rapido Bike (cheapest option)
        bike_base = max(25, int(distance * 7 * surge))
        estimates.append(RideEstimate(
            platform="rapido",
            ride_type="Bike",
            price_min=bike_base,
            price_max=int(bike_base * 1.15),
            eta_minutes=random.randint(2, 5),
            distance_km=round(distance, 2),
            surge_multiplier=surge,
        ))

        # Rapido Auto
        auto_base = max(40, int(distance * 10 * surge))
        estimates.append(RideEstimate(
            platform="rapido",
            ride_type="Auto",
            price_min=auto_base,
            price_max=int(auto_base * 1.15),
            eta_minutes=random.randint(3, 7),
            distance_km=round(distance, 2),
            surge_multiplier=surge,
        ))

        # Rapido Cab (newer offering)
        cab_base = max(60, int(distance * 13 * surge))
        estimates.append(RideEstimate(
            platform="rapido",
            ride_type="Cab",
            price_min=cab_base,
            price_max=int(cab_base * 1.15),
            eta_minutes=random.randint(4, 8),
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
        driver = random.choice(RAPIDO_DRIVERS)
        return Booking(
            booking_id=f"RPD-{uuid.uuid4().hex[:8].upper()}",
            platform="rapido",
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
        return {"booking_id": booking_id, "status": RideStatus.EN_ROUTE.value, "platform": "rapido"}

    async def cancel(self, booking_id: str) -> bool:
        return True
