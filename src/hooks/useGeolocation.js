import { useState, useEffect } from 'react';

/**
 * Hook for browser geolocation
 * Defaults to Bangalore center if geolocation is unavailable
 */
export function useGeolocation() {
  const [location, setLocation] = useState({
    lat: 12.9716,
    lng: 77.5946,
    accuracy: null,
    loading: true,
    error: null
  });

  useEffect(() => {
    if (!navigator.geolocation) {
      setLocation(prev => ({ ...prev, loading: false, error: 'Geolocation not supported' }));
      return;
    }

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        setLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy,
          loading: false,
          error: null
        });
      },
      (error) => {
        setLocation(prev => ({ ...prev, loading: false, error: error.message }));
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, []);

  return location;
}
