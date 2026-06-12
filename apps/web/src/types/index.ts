// Shared TypeScript types for the Ride Booking App

export interface RideEstimate {
  platform: 'uber' | 'ola' | 'rapido';
  ride_type: string;
  price_min: number;
  price_max: number;
  eta_minutes: number;
  distance_km: number;
  surge_multiplier: number;
  currency: string;
  ride_id?: string;
}

export interface Driver {
  name: string;
  rating: number;
  vehicle: string;
  license_plate: string;
  phone: string;
  photo_url?: string;
}

export interface Location {
  lat: number;
  lng: number;
  address?: string;
}

export type RideStatus =
  | 'SEARCHING'
  | 'DRIVER_ASSIGNED'
  | 'EN_ROUTE'
  | 'ARRIVED'
  | 'IN_RIDE'
  | 'COMPLETED'
  | 'CANCELLED';

export interface Booking {
  booking_id: string;
  platform: string;
  ride_type: string;
  status: RideStatus;
  pickup: Location;
  drop: Location;
  estimate: RideEstimate;
  driver?: Driver;
  created_at: string;
}

export interface EstimateResponse {
  uber: RideEstimate[];
  ola: RideEstimate[];
  rapido: RideEstimate[];
  all: RideEstimate[];
  best_pick: RideEstimate | null;
  max_savings: number;
  timestamp: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  tool_calls?: ToolCall[];
  timestamp: string;
  loading?: boolean;
}

export interface ToolCall {
  tool: string;
  input: Record<string, unknown>;
  result: unknown;
}

export interface UserPreferences {
  preferred_platform?: string;
  preferred_ride_type?: string;
  preference_order: string[];
  payment_method: string;
}

export interface RideHistoryItem extends Booking {
  booked_at: string;
}

export interface WSMessage {
  type: 'CONNECTED' | 'STATUS_CHANGE' | 'DRIVER_LOCATION' | 'RIDE_COMPLETED' | 'PONG';
  ride_id: string;
  status?: RideStatus;
  lat?: number;
  lng?: number;
  eta_minutes?: number;
  message?: string;
  timestamp: string;
}

export type Platform = 'uber' | 'ola' | 'rapido';

export const PLATFORM_COLORS: Record<Platform, string> = {
  uber: '#000000',
  ola: '#25b847',
  rapido: '#FF6B2B',
};

export const PLATFORM_LABELS: Record<Platform, string> = {
  uber: 'Uber',
  ola: 'Ola',
  rapido: 'Rapido',
};
