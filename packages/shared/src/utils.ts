// Shared utility functions

export function formatPrice(min: number, max: number): string {
  return `₹${min}–${max}`;
}

export function formatETA(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

export function getBestPick<T extends { price_min: number }>(estimates: T[]): T | null {
  if (!estimates.length) return null;
  return estimates.reduce((best, curr) => curr.price_min < best.price_min ? curr : best);
}

export function getPlatformColor(platform: string): string {
  const colors: Record<string, string> = {
    uber: '#000000',
    ola: '#25b847',
    rapido: '#FF6B2B',
  };
  return colors[platform] ?? '#6C63FF';
}

export function calculateSavings(estimates: Array<{ price_min: number; price_max: number }>): number {
  if (!estimates.length) return 0;
  const maxPrice = Math.max(...estimates.map(e => e.price_max));
  const minPrice = Math.min(...estimates.map(e => e.price_min));
  return maxPrice - minPrice;
}
