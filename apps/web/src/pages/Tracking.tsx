import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, XCircle, Phone } from 'lucide-react';
import { getRideDetails, cancelRide } from '../lib/api';
import { LiveMap } from '../components/LiveMap';
import { RideStepper } from '../components/RideStepper';
import { DriverCard } from '../components/DriverCard';
import type { Booking, RideStatus, WSMessage } from '../types';
import toast from 'react-hot-toast';

// Mock booking for demo when ride_id = "demo"
const DEMO_BOOKING: Booking = {
  booking_id: 'UBR-DEMO001',
  platform: 'uber',
  ride_type: 'Go',
  status: 'SEARCHING',
  pickup: { lat: 12.9279, lng: 77.6271, address: 'Koramangala, Bengaluru' },
  drop: { lat: 12.9784, lng: 77.6408, address: 'Indiranagar, Bengaluru' },
  estimate: { platform: 'uber', ride_type: 'Go', price_min: 142, price_max: 170, eta_minutes: 7, distance_km: 5.2, surge_multiplier: 1.2, currency: 'INR' },
  driver: {
    name: 'Rajesh Kumar',
    rating: 4.8,
    vehicle: 'Maruti Swift',
    license_plate: 'KA01AB1234',
    phone: '+91-9876543210',
    photo_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Rajesh',
  },
  created_at: new Date().toISOString(),
};

export default function TrackingPage() {
  const { rideId } = useParams<{ rideId: string }>();
  const navigate = useNavigate();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [status, setStatus] = useState<RideStatus>('SEARCHING');
  const [driverLat, setDriverLat] = useState<number | undefined>();
  const [driverLng, setDriverLng] = useState<number | undefined>();
  const [cancelling, setCancelling] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const connectWS = useCallback(() => {
    if (!rideId) return;
    const pickup = booking?.pickup ?? DEMO_BOOKING.pickup;
    const drop = booking?.drop ?? DEMO_BOOKING.drop;

    const wsUrl = `ws://localhost:8000/ws/${rideId}?pickup_lat=${pickup.lat}&pickup_lng=${pickup.lng}&drop_lat=${drop.lat}&drop_lng=${drop.lng}`;

    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onmessage = (event) => {
      const msg: WSMessage = JSON.parse(event.data);
      if (msg.type === 'STATUS_CHANGE' && msg.status) {
        setStatus(msg.status);
        if (msg.status === 'COMPLETED') {
          toast.success('🎉 You have arrived at your destination!');
        }
      }
      if (msg.type === 'DRIVER_LOCATION' && msg.lat && msg.lng) {
        setDriverLat(msg.lat);
        setDriverLng(msg.lng);
      }
    };

    ws.onclose = () => {
      // Auto-reconnect after 3 seconds
      reconnectTimerRef.current = setTimeout(() => {
        if (status !== 'COMPLETED' && status !== 'CANCELLED') {
          connectWS();
        }
      }, 3000);
    };

    ws.onerror = () => ws.close();

    // Heartbeat
    const heartbeat = setInterval(() => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: 'PING' }));
      }
    }, 30000);

    return () => clearInterval(heartbeat);
  }, [rideId, booking, status]);

  useEffect(() => {
    const load = async () => {
      if (rideId === 'demo') {
        setBooking(DEMO_BOOKING);
        setStatus('SEARCHING');
        return;
      }
      try {
        const data = await getRideDetails(rideId!);
        setBooking(data);
        setStatus(data.status);
      } catch {
        setBooking(DEMO_BOOKING);
      }
    };
    load();
  }, [rideId]);

  useEffect(() => {
    connectWS();
    return () => {
      wsRef.current?.close();
      if (reconnectTimerRef.current) clearTimeout(reconnectTimerRef.current);
    };
  }, [connectWS]);

  const handleCancel = async () => {
    if (!rideId || !booking) return;
    setCancelling(true);
    try {
      await cancelRide(rideId);
      setStatus('CANCELLED');
      toast.success('Ride cancelled successfully');
      setTimeout(() => navigate('/'), 2000);
    } catch {
      toast.error('Failed to cancel ride');
    } finally {
      setCancelling(false);
    }
  };

  const currentBooking = booking ?? DEMO_BOOKING;

  return (
    <div className="min-h-screen bg-animated pt-20 pb-24 md:pb-8">
      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => navigate(-1)}
            className="p-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
          >
            <ArrowLeft size={18} className="text-white" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-white">Live Tracking</h1>
            <p className="text-sm text-white/40">#{currentBooking.booking_id}</p>
          </div>
          {status !== 'COMPLETED' && status !== 'CANCELLED' && (
            <button
              onClick={handleCancel}
              disabled={cancelling}
              className="ml-auto flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm hover:bg-red-500/20 transition-colors disabled:opacity-50"
              id="cancel-ride-btn"
            >
              <XCircle size={15} />
              {cancelling ? 'Cancelling...' : 'Cancel Ride'}
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Map — spans 2 columns */}
          <div className="lg:col-span-2 space-y-4">
            <LiveMap
              pickupLat={currentBooking.pickup.lat}
              pickupLng={currentBooking.pickup.lng}
              dropLat={currentBooking.drop.lat}
              dropLng={currentBooking.drop.lng}
              driverLat={driverLat}
              driverLng={driverLng}
              status={status}
            />

            {/* Fare estimate */}
            <div className="glass-card p-4 border border-white/8 flex items-center justify-between">
              <div>
                <p className="text-xs text-white/40 mb-1">Estimated Fare</p>
                <p className="text-xl font-bold text-white">
                  ₹{currentBooking.estimate.price_min}–{currentBooking.estimate.price_max}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-white/40 mb-1">Distance</p>
                <p className="text-lg font-semibold text-white">{currentBooking.estimate.distance_km} km</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-white/40 mb-1">Platform</p>
                <p className="text-base font-semibold capitalize text-white">{currentBooking.platform}</p>
              </div>
            </div>
          </div>

          {/* Right sidebar */}
          <div className="space-y-4">
            <DriverCard booking={currentBooking} />
            <RideStepper currentStatus={status} />
          </div>
        </div>
      </div>
    </div>
  );
}
