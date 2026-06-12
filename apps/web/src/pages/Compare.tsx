import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { RefreshCw, MapPin, Filter } from 'lucide-react';
import { getEstimates, bookRide } from '../lib/api';
import { PriceCompare } from '../components/PriceCompare';
import { SavingsWidget } from '../components/SavingsWidget';
import type { EstimateResponse, RideEstimate } from '../types';
import toast from 'react-hot-toast';

export default function ComparePage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [data, setData] = useState<EstimateResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [booking, setBooking] = useState(false);

  const pickup = searchParams.get('pickup') || 'Koramangala';
  const drop = searchParams.get('drop') || 'Indiranagar';

  // Default coordinates (Bengaluru)
  const pickupLat = parseFloat(searchParams.get('pickup_lat') || '12.9279');
  const pickupLng = parseFloat(searchParams.get('pickup_lng') || '77.6271');
  const dropLat = parseFloat(searchParams.get('drop_lat') || '12.9784');
  const dropLng = parseFloat(searchParams.get('drop_lng') || '77.6408');

  const fetchEstimates = useCallback(async () => {
    setLoading(true);
    try {
      const result = await getEstimates({
        pickup_lat: pickupLat, pickup_lng: pickupLng,
        drop_lat: dropLat, drop_lng: dropLng,
        pickup_address: pickup, drop_address: drop,
      });
      setData(result);
    } catch {
      toast.error('Could not fetch estimates. Is the backend running?');
      // Use mock data for demo
      setData(getMockData());
    } finally {
      setLoading(false);
    }
  }, [pickup, drop, pickupLat, pickupLng, dropLat, dropLng]);

  useEffect(() => {
    fetchEstimates();
  }, [fetchEstimates]);

  const handleBook = async (estimate: RideEstimate) => {
    setBooking(true);
    try {
      const result = await bookRide({
        platform: estimate.platform,
        pickup_lat: pickupLat, pickup_lng: pickupLng,
        drop_lat: dropLat, drop_lng: dropLng,
        pickup_address: pickup, drop_address: drop,
        ride_type: estimate.ride_type,
      });
      toast.success(`🎉 ${estimate.platform.toUpperCase()} ${estimate.ride_type} booked!`);
      navigate(`/tracking/${result.booking.booking_id}`);
    } catch {
      toast.error('Booking failed. Please try again.');
    } finally {
      setBooking(false);
    }
  };

  return (
    <div className="min-h-screen bg-animated pt-20 pb-24 md:pb-8">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-white">Price Comparison</h1>
            <div className="flex items-center gap-2 mt-2 text-sm text-white/50">
              <div className="w-2 h-2 rounded-full bg-green-500 shrink-0" />
              <span className="truncate max-w-[120px] sm:max-w-xs">{pickup}</span>
              <span className="text-white/20 shrink-0">→</span>
              <MapPin size={12} className="text-red-400 shrink-0" />
              <span className="truncate max-w-[120px] sm:max-w-xs">{drop}</span>
            </div>
          </div>
          <button
            onClick={fetchEstimates}
            disabled={loading}
            className="btn-ghost flex items-center gap-2"
            id="refresh-estimates-btn"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
          {/* Price cards — main */}
          <div className="xl:col-span-3">
            <PriceCompare
              estimates={data?.all ?? []}
              loading={loading}
              onBook={handleBook}
              maxPrice={data?.all.reduce((m, e) => Math.max(m, e.price_max), 0)}
            />
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {data && (
              <SavingsWidget
                totalSavings={data.max_savings}
                totalSpent={data.best_pick?.price_min ?? 0}
                rideCount={data.all.length}
              />
            )}

            {/* Route info */}
            <div className="glass-card p-4 border border-white/8 space-y-3">
              <h3 className="text-sm font-semibold text-white/60">Route Info</h3>
              {data?.best_pick && (
                <>
                  <div className="flex justify-between text-sm">
                    <span className="text-white/40">Distance</span>
                    <span className="text-white font-medium">{data.best_pick.distance_km} km</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-white/40">Best ETA</span>
                    <span className="text-white font-medium">{data.all.reduce((m, e) => Math.min(m, e.eta_minutes), 999)} min</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-white/40">Best Price</span>
                    <span className="text-green-400 font-bold">₹{data.best_pick.price_min}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-white/40">Max Savings</span>
                    <span className="text-green-400 font-semibold">₹{data.max_savings}</span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Mock data for demo when backend is unavailable
function getMockData(): EstimateResponse {
  const estimates: RideEstimate[] = [
    { platform: 'rapido', ride_type: 'Bike', price_min: 45, price_max: 52, eta_minutes: 3, distance_km: 5.2, surge_multiplier: 1.0, currency: 'INR' },
    { platform: 'rapido', ride_type: 'Auto', price_min: 72, price_max: 83, eta_minutes: 5, distance_km: 5.2, surge_multiplier: 1.0, currency: 'INR' },
    { platform: 'ola', ride_type: 'Auto', price_min: 68, price_max: 78, eta_minutes: 4, distance_km: 5.2, surge_multiplier: 1.0, currency: 'INR' },
    { platform: 'ola', ride_type: 'Mini', price_min: 95, price_max: 112, eta_minutes: 6, distance_km: 5.2, surge_multiplier: 1.1, currency: 'INR' },
    { platform: 'ola', ride_type: 'Prime', price_min: 135, price_max: 159, eta_minutes: 8, distance_km: 5.2, surge_multiplier: 1.1, currency: 'INR' },
    { platform: 'uber', ride_type: 'Go', price_min: 142, price_max: 170, eta_minutes: 7, distance_km: 5.2, surge_multiplier: 1.2, currency: 'INR' },
    { platform: 'uber', ride_type: 'Mini', price_min: 165, price_max: 198, eta_minutes: 9, distance_km: 5.2, surge_multiplier: 1.2, currency: 'INR' },
    { platform: 'uber', ride_type: 'Comfort', price_min: 225, price_max: 270, eta_minutes: 11, distance_km: 5.2, surge_multiplier: 1.3, currency: 'INR' },
  ];
  const sorted = [...estimates].sort((a, b) => a.price_min - b.price_min);
  return {
    uber: estimates.filter(e => e.platform === 'uber'),
    ola: estimates.filter(e => e.platform === 'ola'),
    rapido: estimates.filter(e => e.platform === 'rapido'),
    all: estimates,
    best_pick: sorted[0],
    max_savings: sorted[sorted.length - 1].price_max - sorted[0].price_min,
    timestamp: new Date().toISOString(),
  };
}
