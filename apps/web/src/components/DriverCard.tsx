import { motion } from 'framer-motion';
import { Star, Phone, MessageCircle, Shield } from 'lucide-react';
import type { Driver, Booking } from '../types';
import { getPlatformEmoji } from '../lib/utils';

interface DriverCardProps {
  booking: Booking;
}

export function DriverCard({ booking }: DriverCardProps) {
  const { driver, platform, ride_type } = booking;

  if (!driver) {
    return (
      <div className="glass-card p-5 border border-white/8">
        <div className="flex items-center gap-3">
          <div className="skeleton w-14 h-14 rounded-full" />
          <div className="space-y-2 flex-1">
            <div className="skeleton h-4 w-32" />
            <div className="skeleton h-3 w-24" />
            <div className="skeleton h-3 w-20" />
          </div>
        </div>
      </div>
    );
  }

  const stars = Math.floor(driver.rating);
  const halfStar = driver.rating % 1 >= 0.5;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-5 border border-white/8"
    >
      <div className="flex items-center gap-4">
        {/* Avatar */}
        <div className="relative">
          <img
            src={driver.photo_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${driver.name}`}
            alt={driver.name}
            className="w-14 h-14 rounded-full bg-white/10 border-2 border-white/20"
          />
          <div
            className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center text-xs border-2 border-[#0A0A0F]"
            style={{
              background: platform === 'uber' ? '#000' : platform === 'ola' ? '#25b847' : '#FF6B2B',
            }}
          >
            {getPlatformEmoji(platform)}
          </div>
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <p className="font-semibold text-white truncate">{driver.name}</p>
            <Shield size={13} className="text-blue-400 shrink-0" />
          </div>
          <p className="text-sm text-white/50 truncate">{driver.vehicle}</p>
          <div className="flex items-center gap-2 mt-1">
            <div className="flex items-center gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  size={11}
                  className={i < stars ? 'text-amber-400 fill-amber-400' : 'text-white/20'}
                />
              ))}
            </div>
            <span className="text-xs font-semibold text-amber-400">{driver.rating}</span>
          </div>
        </div>

        {/* Plate */}
        <div className="text-right">
          <div className="bg-white/10 border border-white/20 rounded-lg px-3 py-1.5 text-center">
            <p className="text-xs text-white/40 mb-0.5">Plate</p>
            <p className="text-sm font-bold text-white tracking-wider">{driver.license_plate}</p>
          </div>
        </div>
      </div>

      {/* Ride type badge */}
      <div className="mt-3 pt-3 border-t border-white/8 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span
            className="px-2 py-1 rounded-lg text-xs font-semibold capitalize"
            style={{
              background: platform === 'uber' ? '#ffffff15' : platform === 'ola' ? '#25b84720' : '#FF6B2B20',
              color: platform === 'uber' ? '#fff' : platform === 'ola' ? '#25b847' : '#FF6B2B',
            }}
          >
            {platform.toUpperCase()} {ride_type}
          </span>
        </div>
        <div className="flex gap-2">
          <a
            href={`tel:${driver.phone}`}
            className="w-9 h-9 rounded-xl bg-green-500/15 border border-green-500/30 flex items-center justify-center hover:bg-green-500/25 transition-colors"
            id="call-driver-btn"
          >
            <Phone size={15} className="text-green-400" />
          </a>
          <button
            className="w-9 h-9 rounded-xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center hover:bg-blue-500/25 transition-colors"
            id="message-driver-btn"
          >
            <MessageCircle size={15} className="text-blue-400" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
