import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Clock, MapPin, TrendingDown, ChevronRight, ReceiptText } from 'lucide-react';
import { getRideHistory } from '../lib/api';
import { SavingsWidget } from '../components/SavingsWidget';
import type { RideHistoryItem } from '../types';
import { formatPrice, formatETA, getPlatformEmoji } from '../lib/utils';

// Mock history for demo
const MOCK_HISTORY: RideHistoryItem[] = [
  {
    booking_id: 'RPD-A1B2C3D4', platform: 'rapido', ride_type: 'Bike',
    status: 'COMPLETED', booked_at: '2026-05-22T08:30:00Z', created_at: '2026-05-22T08:30:00Z',
    pickup: { lat: 12.9279, lng: 77.6271, address: 'Koramangala' },
    drop: { lat: 12.9784, lng: 77.6408, address: 'Indiranagar' },
    estimate: { platform: 'rapido', ride_type: 'Bike', price_min: 45, price_max: 52, eta_minutes: 3, distance_km: 5.2, surge_multiplier: 1.0, currency: 'INR' },
    driver: { name: 'Ravi Kumar', rating: 4.6, vehicle: 'Honda Activa', license_plate: 'KA07MN4567', phone: '+91-9655443322' },
  },
  {
    booking_id: 'OLA-E5F6G7H8', platform: 'ola', ride_type: 'Mini',
    status: 'COMPLETED', booked_at: '2026-05-21T18:15:00Z', created_at: '2026-05-21T18:15:00Z',
    pickup: { lat: 12.9756, lng: 77.6099, address: 'MG Road' },
    drop: { lat: 12.8399, lng: 77.6770, address: 'Electronic City' },
    estimate: { platform: 'ola', ride_type: 'Mini', price_min: 142, price_max: 167, eta_minutes: 6, distance_km: 18.5, surge_multiplier: 1.1, currency: 'INR' },
    driver: { name: 'Vikram Sharma', rating: 4.7, vehicle: 'Maruti Alto', license_plate: 'KA04GH3456', phone: '+91-9988776655' },
  },
  {
    booking_id: 'UBR-I9J0K1L2', platform: 'uber', ride_type: 'Go',
    status: 'CANCELLED', booked_at: '2026-05-20T11:45:00Z', created_at: '2026-05-20T11:45:00Z',
    pickup: { lat: 12.9116, lng: 77.6474, address: 'HSR Layout' },
    drop: { lat: 12.9763, lng: 77.5929, address: 'Cubbon Park' },
    estimate: { platform: 'uber', ride_type: 'Go', price_min: 98, price_max: 118, eta_minutes: 7, distance_km: 8.3, surge_multiplier: 1.0, currency: 'INR' },
    driver: { name: 'Arun Verma', rating: 4.9, vehicle: 'Toyota Etios', license_plate: 'KA03EF9012', phone: '+91-9765432109' },
  },
];

function HistoryRow({ ride, onClick }: { ride: RideHistoryItem; onClick: () => void }) {
  const date = new Date(ride.booked_at);
  const isCompleted = ride.status === 'COMPLETED';
  const isCancelled = ride.status === 'CANCELLED';

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      onClick={onClick}
      className="glass-card p-4 border border-white/8 hover:border-white/15 transition-all cursor-pointer group"
    >
      <div className="flex items-start gap-4">
        {/* Platform icon */}
        <div className="w-11 h-11 rounded-xl flex items-center justify-center text-xl shrink-0"
          style={{
            background: ride.platform === 'uber' ? 'rgba(0,0,0,0.6)' : ride.platform === 'ola' ? 'rgba(37,184,71,0.15)' : 'rgba(255,107,43,0.15)',
            border: `1px solid ${ride.platform === 'uber' ? 'rgba(255,255,255,0.15)' : ride.platform === 'ola' ? 'rgba(37,184,71,0.3)' : 'rgba(255,107,43,0.3)'}`,
          }}
        >
          {getPlatformEmoji(ride.platform)}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-semibold text-white capitalize">
                {ride.platform} {ride.ride_type}
              </p>
              <div className="flex items-center gap-1.5 mt-1 text-xs text-white/40">
                <Clock size={11} />
                <span>{date.toLocaleDateString()} {date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
            </div>
            <div className="text-right shrink-0">
              <p className="font-bold text-white">{formatPrice(ride.estimate.price_min, ride.estimate.price_max)}</p>
              <p className="text-xs text-white/40 mt-0.5">{ride.estimate.distance_km} km</p>
            </div>
          </div>

          {/* Route */}
          <div className="mt-2 flex items-center gap-2 text-xs text-white/40">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500 shrink-0" />
            <span className="truncate">{ride.pickup.address}</span>
            <span className="shrink-0">→</span>
            <div className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
            <span className="truncate">{ride.drop.address}</span>
          </div>
        </div>

        {/* Status + arrow */}
        <div className="flex flex-col items-end gap-2 shrink-0">
          <span className={`text-[10px] font-semibold px-2 py-1 rounded-full ${
            isCompleted ? 'bg-green-500/15 text-green-400' :
            isCancelled ? 'bg-red-500/15 text-red-400' :
            'bg-yellow-500/15 text-yellow-400'
          }`}>
            {ride.status}
          </span>
          <ChevronRight size={14} className="text-white/20 group-hover:text-white/60 transition-colors" />
        </div>
      </div>
    </motion.div>
  );
}

export default function HistoryPage() {
  const navigate = useNavigate();
  const [rides, setRides] = useState<RideHistoryItem[]>([]);
  const [totalSaved, setTotalSaved] = useState(0);
  const [totalSpent, setTotalSpent] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const data = await getRideHistory();
        if (data.rides.length > 0) {
          setRides(data.rides);
          setTotalSaved(data.total_savings);
          setTotalSpent(data.total_spent);
        } else {
          // Use mock for demo
          setRides(MOCK_HISTORY);
          setTotalSaved(280);
          setTotalSpent(285);
        }
      } catch {
        setRides(MOCK_HISTORY);
        setTotalSaved(280);
        setTotalSpent(285);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div className="min-h-screen bg-animated pt-20 pb-24 md:pb-8">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-6">
          <ReceiptText size={24} className="text-purple-400" />
          <h1 className="text-3xl font-bold text-white">Ride History</h1>
        </div>

        {/* Savings summary */}
        <div className="mb-6">
          <SavingsWidget totalSavings={totalSaved} totalSpent={totalSpent} rideCount={rides.length} />
        </div>

        {/* Rides list */}
        <div className="space-y-3">
          {loading
            ? Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="skeleton h-24 rounded-2xl" />
              ))
            : rides.map(ride => (
                <HistoryRow
                  key={ride.booking_id}
                  ride={ride}
                  onClick={() => navigate(`/tracking/${ride.booking_id}`)}
                />
              ))
          }
          {!loading && rides.length === 0 && (
            <div className="text-center py-16 text-white/30">
              <p className="text-5xl mb-4">🚗</p>
              <p className="text-lg font-medium">No rides yet</p>
              <p className="text-sm mt-1">Book your first ride to see history here</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
