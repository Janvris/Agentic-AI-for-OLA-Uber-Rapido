import { useState, useEffect, useCallback } from 'react';
import type { RideEstimate } from '../types';

const BASE_URL = 'http://localhost:8000/api';

export function useCompare(
  pickupLat: number,
  pickupLng: number,
  dropLat: number,
  dropLng: number,
  pickupAddress?: string,
  dropAddress?: string,
) {
  const [estimates, setEstimates] = useState<RideEstimate[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bestPick, setBestPick] = useState<RideEstimate | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await globalThis.fetch(`${BASE_URL}/rides/estimate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pickup_lat: pickupLat, pickup_lng: pickupLng,
          drop_lat: dropLat, drop_lng: dropLng,
          pickup_address: pickupAddress, drop_address: dropAddress,
        }),
      });
      if (!res.ok) throw new Error('Estimate failed');
      const data = await res.json();
      setEstimates(data.all);
      setBestPick(data.best_pick);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }, [pickupLat, pickupLng, dropLat, dropLng, pickupAddress, dropAddress]);

  useEffect(() => {
    if (pickupLat && dropLat) fetch();
  }, [fetch]);

  return { estimates, loading, error, bestPick, refresh: fetch };
}
