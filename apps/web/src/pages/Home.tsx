import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, Navigation, Zap, ChevronRight, Bot, Star } from 'lucide-react';
import { getEstimates } from '../lib/api';
import type { RideEstimate } from '../types';
import { formatPrice, formatETA, getPlatformEmoji } from '../lib/utils';
import toast from 'react-hot-toast';

const POPULAR_ROUTES = [
  { from: 'Koramangala', to: 'Indiranagar', fromLat: 12.9279, fromLng: 77.6271, toLat: 12.9784, toLng: 77.6408 },
  { from: 'MG Road', to: 'Electronic City', fromLat: 12.9756, fromLng: 77.6099, toLat: 12.8399, toLng: 77.6770 },
  { from: 'Whitefield', to: 'Airport', fromLat: 12.9698, fromLng: 77.7499, toLat: 13.1986, toLng: 77.7066 },
  { from: 'HSR Layout', to: 'Cubbon Park', fromLat: 12.9116, fromLng: 77.6474, toLat: 12.9763, toLng: 77.5929 },
];

function QuickEstimateCard({ estimate }: { estimate: RideEstimate }) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/8 hover:bg-white/8 transition-colors cursor-pointer">
      <span className="text-xl">{getPlatformEmoji(estimate.platform)}</span>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-white capitalize">
          {estimate.platform} {estimate.ride_type}
        </p>
        <p className="text-xs text-white/40">{formatETA(estimate.eta_minutes)}</p>
      </div>
      <p className="text-sm font-bold text-white">{formatPrice(estimate.price_min, estimate.price_max)}</p>
    </div>
  );
}

export default function HomePage() {
  const navigate = useNavigate();
  const [pickup, setPickup] = useState('');
  const [drop, setDrop] = useState('');
  const [loading, setLoading] = useState(false);
  const [quickEstimates, setQuickEstimates] = useState<RideEstimate[]>([]);

  const handleSearch = useCallback(async () => {
    if (!pickup.trim() || !drop.trim()) {
      toast.error('Please enter pickup and drop locations');
      return;
    }
    navigate(`/compare?pickup=${encodeURIComponent(pickup)}&drop=${encodeURIComponent(drop)}`);
  }, [pickup, drop, navigate]);

  const handlePopularRoute = async (route: typeof POPULAR_ROUTES[0]) => {
    setPickup(route.from);
    setDrop(route.to);
    setLoading(true);

    try {
      const data = await getEstimates({
        pickup_lat: route.fromLat, pickup_lng: route.fromLng,
        drop_lat: route.toLat, drop_lng: route.toLng,
        pickup_address: route.from, drop_address: route.to,
      });
      // Show top 3 cheapest
      setQuickEstimates(data.all.sort((a, b) => a.price_min - b.price_min).slice(0, 3));
    } catch {
      toast.error('Backend not connected — start FastAPI server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-animated pt-20 pb-24 md:pb-8">
      <div className="max-w-5xl mx-auto px-4 py-12">
        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-300 text-sm font-medium mb-6">
            <Bot size={14} />
            <span>Powered by Claude AI</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-4 leading-tight">
            Book the{' '}
            <span className="gradient-text">smartest ride</span>
            <br />
            across all platforms
          </h1>
          <p className="text-lg text-white/50 max-w-xl mx-auto">
            AI compares Uber, Ola & Rapido prices in real-time and books the best option for you.
          </p>
        </motion.div>

        {/* Search bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="glass-card p-6 border border-white/10 mb-8 max-w-2xl mx-auto"
        >
          <div className="space-y-3">
            <div className="relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-green-500" />
              <input
                value={pickup}
                onChange={e => setPickup(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSearch()}
                placeholder="Pickup location"
                className="input-field py-3 pr-4 pl-10"
                id="pickup-input"
              />
            </div>
            {/* Connector */}
            <div className="flex items-center gap-3 px-2">
              <div className="w-0.5 h-6 bg-white/15 mx-1 ml-3" />
            </div>
            <div className="relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2">
                <MapPin size={14} className="text-red-400" />
              </div>
              <input
                value={drop}
                onChange={e => setDrop(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSearch()}
                placeholder="Drop location"
                className="input-field py-3 pr-4 pl-10"
                id="drop-input"
              />
            </div>
            <button
              onClick={handleSearch}
              className="btn-primary w-full justify-center"
              id="compare-prices-btn"
            >
              <Zap size={16} />
              Compare Prices
              <ChevronRight size={16} />
            </button>
          </div>
        </motion.div>

        {/* Quick estimates */}
        {quickEstimates.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-5 border border-white/8 mb-8 max-w-2xl mx-auto"
          >
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-semibold text-white/80">Quick Estimates</p>
              <button
                onClick={() => navigate(`/compare?pickup=${encodeURIComponent(pickup)}&drop=${encodeURIComponent(drop)}`)}
                className="text-xs text-purple-400 hover:text-purple-300 flex items-center gap-1"
              >
                See all <ChevronRight size={12} />
              </button>
            </div>
            <div className="space-y-2">
              {quickEstimates.map((e, i) => <QuickEstimateCard key={i} estimate={e} />)}
            </div>
          </motion.div>
        )}

        {/* Popular routes */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="max-w-2xl mx-auto"
        >
          <p className="text-sm font-semibold text-white/40 uppercase tracking-wider mb-3">Popular Routes</p>
          <div className="grid grid-cols-2 gap-3">
            {POPULAR_ROUTES.map((route) => (
              <button
                key={route.from}
                onClick={() => handlePopularRoute(route)}
                className="glass-card p-4 border border-white/8 text-left hover:border-purple-500/30 hover:bg-purple-500/5 transition-all group"
                id={`route-${route.from.replace(' ', '-')}`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-2 h-2 rounded-full bg-green-500" />
                  <span className="text-xs text-white/50 truncate">{route.from}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-red-500" />
                  <span className="text-xs text-white/50 truncate">{route.to}</span>
                </div>
                <ChevronRight size={14} className="text-white/20 group-hover:text-purple-400 mt-2 ml-auto transition-colors" />
              </button>
            ))}
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-16 grid grid-cols-3 gap-6 max-w-lg mx-auto text-center"
        >
          {[
            { value: '3', label: 'Platforms', icon: '🚗' },
            { value: '₹2.4k', label: 'Avg saved/month', icon: '💰' },
            { value: '<2s', label: 'Compare time', icon: '⚡' },
          ].map(stat => (
            <div key={stat.label}>
              <p className="text-3xl mb-1">{stat.icon}</p>
              <p className="text-2xl font-bold text-white">{stat.value}</p>
              <p className="text-xs text-white/40 mt-0.5">{stat.label}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
