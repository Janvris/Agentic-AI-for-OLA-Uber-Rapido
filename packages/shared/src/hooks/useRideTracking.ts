import { useState, useEffect, useRef, useCallback } from 'react';
import type { RideStatus } from '../types';

export interface TrackingState {
  status: RideStatus;
  driverLat?: number;
  driverLng?: number;
  etaMinutes?: number;
  connected: boolean;
  lastUpdate?: string;
}

export function useRideTracking(
  rideId: string | undefined,
  pickupLat: number,
  pickupLng: number,
  dropLat: number,
  dropLng: number,
) {
  const [state, setState] = useState<TrackingState>({
    status: 'SEARCHING',
    connected: false,
  });
  const wsRef = useRef<WebSocket | null>(null);
  const retryRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const connect = useCallback(() => {
    if (!rideId) return;

    const url = `ws://localhost:8000/ws/${rideId}?pickup_lat=${pickupLat}&pickup_lng=${pickupLng}&drop_lat=${dropLat}&drop_lng=${dropLng}`;
    const ws = new WebSocket(url);
    wsRef.current = ws;

    ws.onopen = () => setState(prev => ({ ...prev, connected: true }));

    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      setState(prev => {
        const next = { ...prev, lastUpdate: msg.timestamp };
        if (msg.type === 'STATUS_CHANGE' && msg.status) next.status = msg.status;
        if (msg.type === 'DRIVER_LOCATION') {
          if (msg.lat) next.driverLat = msg.lat;
          if (msg.lng) next.driverLng = msg.lng;
          if (msg.eta_minutes !== undefined) next.etaMinutes = msg.eta_minutes;
        }
        return next;
      });
    };

    ws.onclose = () => {
      setState(prev => ({ ...prev, connected: false }));
      retryRef.current = setTimeout(connect, 3000);
    };

    ws.onerror = () => ws.close();

    return () => {
      ws.close();
      if (retryRef.current) clearTimeout(retryRef.current);
    };
  }, [rideId, pickupLat, pickupLng, dropLat, dropLng]);

  useEffect(() => {
    const cleanup = connect();
    return () => {
      cleanup?.();
      wsRef.current?.close();
      if (retryRef.current) clearTimeout(retryRef.current);
    };
  }, [connect]);

  return state;
}
