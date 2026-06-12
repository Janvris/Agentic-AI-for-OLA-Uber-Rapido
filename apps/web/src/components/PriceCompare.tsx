import { useState } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Clock, TrendingDown } from 'lucide-react';
import type { RideEstimate } from '../types';
import { formatPrice, formatETA, getPlatformEmoji } from '../lib/utils';

interface PriceCardProps {
  estimate: RideEstimate;
  isBestPick: boolean;
  savings?: number;
  onBook: (estimate: RideEstimate) => void;
  rank: number;
}

function PriceCard({ estimate, isBestPick, savings, onBook, rank }: PriceCardProps) {
  const platformStyles: Record<string, { border: string; badge: string }> = {
    uber: { border: 'border-white/20', badge: 'bg-black text-white border border-white/20' },
    ola: { border: 'border-green-500/30', badge: 'bg-green-600 text-white' },
    rapido: { border: 'border-orange-500/30', badge: 'bg-orange-500 text-white' },
  };
  const style = platformStyles[estimate.platform] ?? platformStyles.uber;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: rank * 0.08 }}
      className={`relative glass-card p-5 border ${style.border} ${
        isBestPick ? 'ring-2 ring-green-500/50 shadow-xl shadow-green-500/10' : ''
      } hover:border-white/20 transition-all duration-200 group`}
    >
      {isBestPick && (
        <div className="absolute -top-3 left-4">
          <span className="best-pick-badge flex items-center gap-1">
            <Trophy size={10} /> Best Pick
          </span>
        </div>
      )}

      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl ${style.badge} flex items-center justify-center text-lg font-bold`}>
            {getPlatformEmoji(estimate.platform)}
          </div>
          <div>
            <p className="font-semibold text-white capitalize">
              {estimate.platform}{' '}
              <span className="text-white/60 font-normal">{estimate.ride_type}</span>
            </p>
            <p className="text-xs text-white/40 mt-0.5">{estimate.distance_km} km route</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xl font-bold text-white">{formatPrice(estimate.price_min, estimate.price_max)}</p>
          {estimate.surge_multiplier > 1 && (
            <span className="text-[10px] text-amber-400 bg-amber-400/10 rounded px-1.5 py-0.5">
              {estimate.surge_multiplier}x surge
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-4 text-sm mb-4">
        <div className="flex items-center gap-1.5 text-white/60">
          <Clock size={13} className="text-blue-400" />
          <span>{formatETA(estimate.eta_minutes)}</span>
        </div>
        {savings !== undefined && savings > 0 && (
          <div className="flex items-center gap-1 savings-pill">
            <TrendingDown size={10} />
            Save ₹{savings}
          </div>
        )}
      </div>

      <button
        onClick={() => onBook(estimate)}
        className={`w-full py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
          isBestPick
            ? 'bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:from-green-500 hover:to-emerald-500'
            : 'bg-white/8 text-white/80 hover:bg-white/15 border border-white/10'
        }`}
        id={`book-${estimate.platform}-${estimate.ride_type}`}
      >
        {isBestPick ? '⚡ Book Now' : 'Book This'}
      </button>
    </motion.div>
  );
}

function SkeletonCard() {
  return (
    <div className="glass-card p-5 border border-white/8 space-y-4">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="skeleton w-10 h-10 rounded-xl" />
          <div className="space-y-2">
            <div className="skeleton h-4 w-24" />
            <div className="skeleton h-3 w-16" />
          </div>
        </div>
        <div className="skeleton h-7 w-20" />
      </div>
      <div className="skeleton h-3 w-32" />
      <div className="skeleton h-10 w-full rounded-xl" />
    </div>
  );
}

interface PriceCompareProps {
  estimates: RideEstimate[];
  loading: boolean;
  onBook: (estimate: RideEstimate) => void;
  maxPrice?: number;
}

type SortKey = 'price' | 'eta';

export function PriceCompare({ estimates, loading, onBook }: PriceCompareProps) {
  const [sortBy, setSortBy] = useState<SortKey>('price');
  const [filterPlatform, setFilterPlatform] = useState<string>('all');

  const sorted = [...estimates]
    .filter(e => filterPlatform === 'all' || e.platform === filterPlatform)
    .sort((a, b) => {
      if (sortBy === 'price') return a.price_min - b.price_min;
      if (sortBy === 'eta') return a.eta_minutes - b.eta_minutes;
      return 0;
    });

  const cheapest = sorted[0];
  const mostExpensive = estimates.length
    ? estimates.reduce((m, e) => (e.price_max > m.price_max ? e : m), estimates[0])
    : null;

  const platforms = ['all', ...Array.from(new Set(estimates.map(e => e.platform)))];

  return (
    <div>
      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3 mb-5">
        <div className="flex gap-2">
          {(['price', 'eta'] as SortKey[]).map(key => (
            <button
              key={key}
              onClick={() => setSortBy(key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                sortBy === key
                  ? 'bg-purple-600 text-white'
                  : 'bg-white/5 text-white/50 hover:bg-white/10'
              }`}
            >
              {key === 'price' ? '₹ Price' : '⏱ ETA'}
            </button>
          ))}
        </div>
        <div className="flex gap-2 ml-auto flex-wrap">
          {platforms.map(p => (
            <button
              key={p}
              onClick={() => setFilterPlatform(p)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all ${
                filterPlatform === p
                  ? 'bg-white/15 text-white'
                  : 'bg-white/5 text-white/40 hover:bg-white/10'
              }`}
            >
              {p === 'all' ? 'All' : `${getPlatformEmoji(p)} ${p}`}
            </button>
          ))}
        </div>
      </div>

      {/* Cards grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
          : sorted.map((estimate, i) => (
              <PriceCard
                key={`${estimate.platform}-${estimate.ride_type}`}
                estimate={estimate}
                isBestPick={
                  cheapest?.platform === estimate.platform &&
                  cheapest?.ride_type === estimate.ride_type
                }
                savings={
                  mostExpensive ? mostExpensive.price_max - estimate.price_min : 0
                }
                onBook={onBook}
                rank={i}
              />
            ))}
      </div>

      {!loading && sorted.length === 0 && (
        <div className="text-center py-16 text-white/40">
          <p className="text-4xl mb-3">🔍</p>
          <p className="text-lg font-medium">No rides found</p>
          <p className="text-sm mt-1">Try different filters or check your locations</p>
        </div>
      )}
    </div>
  );
}
