import { TrendingDown, DollarSign, Zap, Award } from 'lucide-react';
import { motion } from 'framer-motion';

interface SavingsWidgetProps {
  totalSavings: number;
  totalSpent: number;
  rideCount: number;
}

export function SavingsWidget({ totalSavings, totalSpent, rideCount }: SavingsWidgetProps) {
  const savingsPercent = totalSpent > 0 ? Math.round((totalSavings / (totalSpent + totalSavings)) * 100) : 0;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      className="glass-card p-6 border border-green-500/20 bg-gradient-to-br from-green-900/10 to-transparent"
      style={{ boxShadow: '0 8px 32px rgba(34,197,94,0.08)' }}
    >
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-xl bg-green-500/20 border border-green-500/30 flex items-center justify-center">
          <TrendingDown size={16} className="text-green-400" />
        </div>
        <h3 className="font-semibold text-white">Savings Summary</h3>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="text-center">
          <p className="text-2xl font-bold text-green-400">₹{totalSavings.toLocaleString()}</p>
          <p className="text-xs text-white/40 mt-1">Total Saved</p>
        </div>
        <div className="text-center border-x border-white/8">
          <p className="text-2xl font-bold text-white">₹{totalSpent.toLocaleString()}</p>
          <p className="text-xs text-white/40 mt-1">Total Spent</p>
        </div>
        <div className="text-center">
          <p className="text-2xl font-bold text-purple-400">{savingsPercent}%</p>
          <p className="text-xs text-white/40 mt-1">Saved</p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mt-4">
        <div className="flex justify-between text-xs text-white/40 mb-1.5">
          <span>Savings rate</span>
          <span>{rideCount} rides</span>
        </div>
        <div className="h-2 bg-white/8 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${savingsPercent}%` }}
            transition={{ duration: 1, ease: 'easeOut', delay: 0.3 }}
            className="h-full rounded-full bg-gradient-to-r from-green-500 to-emerald-400"
          />
        </div>
      </div>

      {savingsPercent > 20 && (
        <div className="mt-3 flex items-center gap-2 text-xs text-amber-400 bg-amber-400/10 rounded-lg px-3 py-2 border border-amber-400/20">
          <Award size={12} />
          <span>Great savings! You're in the top 20% of smart riders.</span>
        </div>
      )}
    </motion.div>
  );
}
