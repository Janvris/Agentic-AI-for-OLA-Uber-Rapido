import { motion } from 'framer-motion';
import { CheckCircle, Circle, Loader2 } from 'lucide-react';
import type { RideStatus } from '../types';
import { getStatusColor } from '../lib/utils';

const STEPS: { key: RideStatus; label: string; icon: string }[] = [
  { key: 'SEARCHING', label: 'Finding Driver', icon: '🔍' },
  { key: 'DRIVER_ASSIGNED', label: 'Driver Assigned', icon: '👤' },
  { key: 'EN_ROUTE', label: 'Driver En Route', icon: '🚗' },
  { key: 'ARRIVED', label: 'Driver Arrived', icon: '📍' },
  { key: 'IN_RIDE', label: 'In Ride', icon: '🛣️' },
  { key: 'COMPLETED', label: 'Completed', icon: '✅' },
];

const STATUS_ORDER: RideStatus[] = ['SEARCHING', 'DRIVER_ASSIGNED', 'EN_ROUTE', 'ARRIVED', 'IN_RIDE', 'COMPLETED'];

interface RideStepperProps {
  currentStatus: RideStatus;
}

export function RideStepper({ currentStatus }: RideStepperProps) {
  const currentIndex = STATUS_ORDER.indexOf(currentStatus);

  return (
    <div className="glass-card p-5 border border-white/8">
      <h3 className="text-sm font-semibold text-white/60 mb-4 uppercase tracking-wider">Ride Progress</h3>
      <div className="space-y-0">
        {STEPS.map((step, i) => {
          const stepIndex = STATUS_ORDER.indexOf(step.key);
          const isDone = stepIndex < currentIndex;
          const isCurrent = step.key === currentStatus;
          const isPending = stepIndex > currentIndex;

          return (
            <div key={step.key} className="flex items-start gap-3">
              {/* Icon column */}
              <div className="flex flex-col items-center">
                <motion.div
                  initial={false}
                  animate={{ scale: isCurrent ? [1, 1.15, 1] : 1 }}
                  transition={{ duration: 0.5, repeat: isCurrent ? Infinity : 0, repeatDelay: 1 }}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-sm"
                  style={{
                    background: isDone
                      ? 'rgba(34,197,94,0.2)'
                      : isCurrent
                      ? `rgba(${getStatusColor(step.key)}, 0.15)`
                      : 'rgba(255,255,255,0.04)',
                    border: `2px solid ${isDone ? '#22C55E' : isCurrent ? getStatusColor(step.key) : 'rgba(255,255,255,0.1)'}`,
                  }}
                >
                  {isDone ? (
                    <CheckCircle size={16} className="text-green-500" />
                  ) : isCurrent ? (
                    <Loader2 size={16} className="text-purple-400 animate-spin" />
                  ) : (
                    <Circle size={16} className="text-white/20" />
                  )}
                </motion.div>
                {i < STEPS.length - 1 && (
                  <div
                    className="w-0.5 my-1 flex-1 min-h-[20px]"
                    style={{
                      background: isDone
                        ? 'linear-gradient(to bottom, #22C55E, rgba(34,197,94,0.3))'
                        : 'rgba(255,255,255,0.08)',
                    }}
                  />
                )}
              </div>

              {/* Content */}
              <div className={`pb-5 flex-1 ${i === STEPS.length - 1 ? 'pb-0' : ''}`}>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-base">{step.icon}</span>
                  <p className={`text-sm font-medium ${
                    isDone ? 'text-white/50 line-through' : isCurrent ? 'text-white' : 'text-white/30'
                  }`}>
                    {step.label}
                  </p>
                  {isCurrent && (
                    <motion.span
                      animate={{ opacity: [1, 0.4, 1] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                      className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                      style={{
                        background: `${getStatusColor(step.key)}22`,
                        color: getStatusColor(step.key),
                      }}
                    >
                      NOW
                    </motion.span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
