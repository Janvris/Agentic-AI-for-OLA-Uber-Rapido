// Simple nanoid replacement
export function nanoid(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function formatPrice(min: number, max: number): string {
  return `₹${min}–${max}`;
}

export function formatETA(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

export function getPlatformColor(platform: string): string {
  const colors: Record<string, string> = {
    uber: '#000000',
    ola: '#25b847',
    rapido: '#FF6B2B',
  };
  return colors[platform] ?? '#6C63FF';
}

export function getPlatformBg(platform: string): string {
  const colors: Record<string, string> = {
    uber: 'from-gray-900 to-black',
    ola: 'from-green-900 to-green-800',
    rapido: 'from-orange-900 to-orange-800',
  };
  return colors[platform] ?? 'from-purple-900 to-purple-800';
}

export function getPlatformEmoji(platform: string): string {
  const emojis: Record<string, string> = { uber: '⚫', ola: '🟢', rapido: '🟠' };
  return emojis[platform] ?? '🚗';
}

export function getBestPick(estimates: { price_min: number; platform: string; ride_type: string }[]) {
  if (!estimates.length) return null;
  return estimates.reduce((best, curr) => (curr.price_min < best.price_min ? curr : best));
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    SEARCHING: '#F59E0B',
    DRIVER_ASSIGNED: '#6C63FF',
    EN_ROUTE: '#3B82F6',
    ARRIVED: '#8B5CF6',
    IN_RIDE: '#22C55E',
    COMPLETED: '#22C55E',
    CANCELLED: '#EF4444',
  };
  return colors[status] ?? '#888';
}

export function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    SEARCHING: 'Searching for driver...',
    DRIVER_ASSIGNED: 'Driver assigned!',
    EN_ROUTE: 'Driver on the way',
    ARRIVED: 'Driver arrived',
    IN_RIDE: 'In ride',
    COMPLETED: 'Ride completed',
    CANCELLED: 'Cancelled',
  };
  return labels[status] ?? status;
}
