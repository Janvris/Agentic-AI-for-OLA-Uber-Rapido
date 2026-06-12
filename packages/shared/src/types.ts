// Shared TypeScript types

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

export interface UserPreferences {
  preferred_platform?: string;
  preferred_ride_type?: string;
  preference_order: string[];
  payment_method: string;
}

export type Platform = 'uber' | 'ola' | 'rapido';
