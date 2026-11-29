import { useState } from 'react';
import { detectLocation, type DetectedLocation } from '@/services/locationService';

type Status = 'idle' | 'loading' | 'success' | 'error';

export function useDetectLocation() {
  const [status, setStatus] = useState<Status>('idle');
  const [location, setLocation] = useState<DetectedLocation | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function detect() {
    setStatus('loading');
    setError(null);
    try {
      const loc = await detectLocation();
      setLocation(loc);
      setStatus('success');
      return loc;
    } catch (e) {
      const msg =
        typeof GeolocationPositionError !== 'undefined' && e instanceof GeolocationPositionError
          ? e.code === 1
            ? 'Location access denied — please select state manually'
            : 'Could not detect location'
          : 'Could not detect location';
      setError(msg);
      setStatus('error');
      return null;
    }
  }

  return { detect, status, location, error };
}
