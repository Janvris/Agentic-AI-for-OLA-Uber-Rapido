import { useEffect, useRef } from 'react';
import { motion, useSpring, useTransform } from 'framer-motion';
import { Navigation, MapPin } from 'lucide-react';
import type { RideStatus } from '../types';
import { getStatusColor, getStatusLabel } from '../lib/utils';

interface LiveMapProps {
  pickupLat: number;
  pickupLng: number;
  dropLat: number;
  dropLng: number;
  driverLat?: number;
  driverLng?: number;
  status: RideStatus;
}

// Converts lat/lng to SVG canvas coordinates
function toCanvas(lat: number, lng: number, bounds: { minLat: number; maxLat: number; minLng: number; maxLng: number }, w: number, h: number) {
  const x = ((lng - bounds.minLng) / (bounds.maxLng - bounds.minLng)) * w;
  const y = h - ((lat - bounds.minLat) / (bounds.maxLat - bounds.minLat)) * h;
  return { x: Math.max(20, Math.min(w - 20, x)), y: Math.max(20, Math.min(h - 20, y)) };
}

export function LiveMap({
  pickupLat,
  pickupLng,
  dropLat,
  dropLng,
  driverLat,
  driverLng,
  status,
}: LiveMapProps) {
  const W = 800;
  const H = 400;
  const PADDING = 0.03;

  const minLat = Math.min(pickupLat, dropLat, driverLat ?? pickupLat) - PADDING;
  const maxLat = Math.max(pickupLat, dropLat, driverLat ?? dropLat) + PADDING;
  const minLng = Math.min(pickupLng, dropLng, driverLng ?? pickupLng) - PADDING;
  const maxLng = Math.max(pickupLng, dropLng, driverLng ?? dropLng) + PADDING;
  const bounds = { minLat, maxLat, minLng, maxLng };

  const pickup = toCanvas(pickupLat, pickupLng, bounds, W, H);
  const drop = toCanvas(dropLat, dropLng, bounds, W, H);
  const driver = driverLat && driverLng ? toCanvas(driverLat, driverLng, bounds, W, H) : pickup;

  // Smooth driver position animation
  const springX = useSpring(driver.x, { stiffness: 40, damping: 15 });
  const springY = useSpring(driver.y, { stiffness: 40, damping: 15 });

  useEffect(() => {
    springX.set(driver.x);
    springY.set(driver.y);
  }, [driver.x, driver.y]);

  // Generate road-like polyline points
  const midX = (pickup.x + drop.x) / 2 + (Math.random() - 0.5) * 60;
  const midY = (pickup.y + drop.y) / 2 + (Math.random() - 0.5) * 60;

  return (
    <div className="glass-card border border-white/8 overflow-hidden">
      {/* Status bar */}
      <div
        className="px-4 py-2.5 flex items-center gap-2 border-b border-white/8"
        style={{ background: `${getStatusColor(status)}15` }}
      >
        <motion.div
          animate={{ scale: [1, 1.3, 1], opacity: [1, 0.6, 1] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="w-2.5 h-2.5 rounded-full"
          style={{ background: getStatusColor(status) }}
        />
        <span className="text-sm font-medium" style={{ color: getStatusColor(status) }}>
          {getStatusLabel(status)}
        </span>
      </div>

      {/* Map SVG */}
      <div className="relative bg-gradient-to-br from-[#0f1020] via-[#0a1520] to-[#0f1015]" style={{ height: 340 }}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-full"
          style={{ fontFamily: 'Inter, sans-serif' }}
        >
          {/* Grid lines (road grid) */}
          {Array.from({ length: 8 }).map((_, i) => (
            <line
              key={`h${i}`}
              x1={0} y1={(H / 8) * i}
              x2={W} y2={(H / 8) * i}
              stroke="rgba(255,255,255,0.04)" strokeWidth={1}
            />
          ))}
          {Array.from({ length: 16 }).map((_, i) => (
            <line
              key={`v${i}`}
              x1={(W / 16) * i} y1={0}
              x2={(W / 16) * i} y2={H}
              stroke="rgba(255,255,255,0.04)" strokeWidth={1}
            />
          ))}

          {/* Main roads */}
          {Array.from({ length: 4 }).map((_, i) => (
            <line
              key={`road${i}`}
              x1={0} y1={(H / 4) * (i + 0.5)}
              x2={W} y2={(H / 4) * (i + 0.5)}
              stroke="rgba(255,255,255,0.08)" strokeWidth={6} strokeLinecap="round"
            />
          ))}
          {Array.from({ length: 6 }).map((_, i) => (
            <line
              key={`vroad${i}`}
              x1={(W / 6) * (i + 0.3)} y1={0}
              x2={(W / 6) * (i + 0.3)} y2={H}
              stroke="rgba(255,255,255,0.06)" strokeWidth={4} strokeLinecap="round"
            />
          ))}

          {/* Route path */}
          <path
            d={`M ${pickup.x} ${pickup.y} Q ${midX} ${midY} ${drop.x} ${drop.y}`}
            fill="none"
            stroke="rgba(108,99,255,0.15)"
            strokeWidth={12}
            strokeLinecap="round"
          />
          <path
            d={`M ${pickup.x} ${pickup.y} Q ${midX} ${midY} ${drop.x} ${drop.y}`}
            fill="none"
            stroke="#6C63FF"
            strokeWidth={3}
            strokeLinecap="round"
            strokeDasharray="8,6"
          />

          {/* Pickup marker */}
          <circle cx={pickup.x} cy={pickup.y} r={18} fill="rgba(34,197,94,0.15)" />
          <circle cx={pickup.x} cy={pickup.y} r={10} fill="#22C55E" />
          <circle cx={pickup.x} cy={pickup.y} r={5} fill="white" />
          <text x={pickup.x} y={pickup.y - 24} textAnchor="middle" fill="white" fontSize={11} fontWeight="600">
            Pickup
          </text>

          {/* Drop marker */}
          <circle cx={drop.x} cy={drop.y} r={18} fill="rgba(239,68,68,0.15)" />
          <circle cx={drop.x} cy={drop.y} r={10} fill="#EF4444" />
          <circle cx={drop.x} cy={drop.y} r={5} fill="white" />
          <text x={drop.x} y={drop.y - 24} textAnchor="middle" fill="white" fontSize={11} fontWeight="600">
            Drop
          </text>

          {/* Driver marker - animated */}
          <motion.g style={{ x: springX, y: springY }}>
            {/* Pulse rings */}
            <motion.circle
              cx={0} cy={0} r={20}
              fill="none"
              stroke="#6C63FF"
              strokeWidth={1.5}
              animate={{ r: [15, 30], opacity: [0.6, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }}
            />
            {/* Driver circle */}
            <circle cx={0} cy={0} r={14} fill="rgba(108,99,255,0.3)" stroke="#6C63FF" strokeWidth={2} />
            <text x={0} y={5} textAnchor="middle" fontSize={14}>🚗</text>
          </motion.g>
        </svg>

        {/* Overlay labels */}
        <div className="absolute bottom-3 left-3 glass-card px-3 py-2 border border-white/10 text-xs text-white/60">
          <div className="flex items-center gap-1.5">
            <Navigation size={11} className="text-purple-400" />
            <span>Live tracking active</span>
          </div>
        </div>
      </div>
    </div>
  );
}
