import axios from 'axios';
import type { EstimateResponse, Booking, ChatMessage, UserPreferences, RideHistoryItem } from '../types';

const BASE_URL = '/api';

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// ─── Agent ────────────────────────────────────────────────────────────────────
export async function chatWithAgent(message: string, sessionId?: string) {
  const res = await api.post('/agent/chat', { message, session_id: sessionId });
  return res.data as {
    session_id: string;
    response: string;
    tool_calls: ChatMessage['tool_calls'];
    mock_mode: boolean;
    timestamp: string;
  };
}

// ─── Estimates ────────────────────────────────────────────────────────────────
export async function getEstimates(params: {
  pickup_lat: number;
  pickup_lng: number;
  drop_lat: number;
  drop_lng: number;
  pickup_address?: string;
  drop_address?: string;
}) {
  const res = await api.post('/rides/estimate', params);
  return res.data as EstimateResponse;
}

// ─── Booking ──────────────────────────────────────────────────────────────────
export async function bookRide(params: {
  platform: string;
  pickup_lat: number;
  pickup_lng: number;
  drop_lat: number;
  drop_lng: number;
  pickup_address?: string;
  drop_address?: string;
  ride_type: string;
}) {
  const res = await api.post('/rides/book', params);
  return res.data as { success: boolean; booking: Booking; tracking_url: string; ws_url: string };
}

export async function cancelRide(rideId: string) {
  const res = await api.post(`/rides/${rideId}/cancel`);
  return res.data;
}

export async function getRideDetails(rideId: string) {
  const res = await api.get(`/rides/${rideId}`);
  return res.data as Booking;
}

// ─── History ──────────────────────────────────────────────────────────────────
export async function getRideHistory(page = 1, limit = 10) {
  const res = await api.get('/rides/history', { params: { page, limit } });
  return res.data as { rides: RideHistoryItem[]; total: number; total_spent: number; total_savings: number; page: number; limit: number };
}

// ─── Preferences ──────────────────────────────────────────────────────────────
export async function getUserPreferences() {
  const res = await api.get('/user/preferences');
  return res.data as UserPreferences;
}

export async function saveUserPreferences(prefs: Partial<UserPreferences>) {
  const res = await api.post('/user/preferences', prefs);
  return res.data;
}
