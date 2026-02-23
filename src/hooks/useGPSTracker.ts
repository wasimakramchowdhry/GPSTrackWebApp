import { useState, useEffect, useCallback, useRef } from 'react';
import { LocationRecord } from '@/types';
import { addLocationRecord, cleanOldRecords } from '@/utils/storage';

export interface GPSState {
  currentLocation: LocationRecord | null;
  isTracking: boolean;
  error: string | null;
  permission: 'granted' | 'denied' | 'prompt' | 'unsupported';
}

export const useGPSTracker = (updateInterval: number = 5) => {
  const [state, setState] = useState<GPSState>({
    currentLocation: null,
    isTracking: false,
    error: null,
    permission: 'prompt',
  });

  const watchIdRef = useRef<number | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Check GPS permission
  const checkPermission = useCallback(async () => {
    if (!('geolocation' in navigator)) {
      setState((prev) => ({ ...prev, permission: 'unsupported', error: 'Geolocation not supported' }));
      return false;
    }

    try {
      const result = await navigator.permissions.query({ name: 'geolocation' });
      setState((prev) => ({ ...prev, permission: result.state as any }));
      return result.state === 'granted' || result.state === 'prompt';
    } catch {
      // Fallback for browsers that don't support permissions API
      return true;
    }
  }, []);

  // Start tracking with high accuracy settings
  const startTracking = useCallback(async () => {
    const hasPermission = await checkPermission();
    if (!hasPermission) {
      setState((prev) => ({ ...prev, error: 'GPS permission required' }));
      return;
    }

    if (watchIdRef.current !== null) {
      return; // Already tracking
    }

    setState((prev) => ({ ...prev, isTracking: true, error: null }));

    // Enhanced GPS options for maximum accuracy
    const gpsOptions: PositionOptions = {
      enableHighAccuracy: true, // Use GPS instead of network/wifi
      timeout: 30000, // 30 seconds timeout
      maximumAge: 0, // Don't use cached position
    };

    // Start watching position with high accuracy
    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        const record: LocationRecord = {
          timestamp: new Date().toISOString(),
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy,
          speed: position.coords.speed,
        };

        // Filter out low accuracy readings for better precision
        // Only accept readings with accuracy better than 100 meters
        if (record.accuracy > 100) {
          console.warn(`Low accuracy reading ignored: ${record.accuracy}m`);
          setState((prev) => ({ 
            ...prev, 
            error: `Acquiring GPS signal... (accuracy: ${record.accuracy.toFixed(0)}m)` 
          }));
          return;
        }

        setState((prev) => ({
          ...prev,
          currentLocation: record,
          error: null,
          permission: 'granted',
        }));

        // Save to storage
        addLocationRecord(record);
      },
      (error) => {
        let errorMessage = 'GPS error occurred';
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'GPS permission denied - Please enable location access';
            setState((prev) => ({ ...prev, permission: 'denied' }));
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'GPS position unavailable - Move to an open area';
            break;
          case error.TIMEOUT:
            errorMessage = 'GPS request timeout - Retrying...';
            break;
        }
        setState((prev) => ({ ...prev, error: errorMessage }));
        console.error('GPS Error:', error);
      },
      gpsOptions
    );

    // Clean old records periodically
    intervalRef.current = setInterval(() => {
      const removed = cleanOldRecords();
      if (removed > 0) {
        console.log(`Cleaned ${removed} old records`);
      }
    }, 60000); // Check every minute
  }, [checkPermission]);

  // Stop tracking
  const stopTracking = useCallback(() => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }

    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    setState((prev) => ({ ...prev, isTracking: false }));
  }, []);

  // Toggle tracking
  const toggleTracking = useCallback(() => {
    if (state.isTracking) {
      stopTracking();
    } else {
      startTracking();
    }
  }, [state.isTracking, startTracking, stopTracking]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopTracking();
    };
  }, [stopTracking]);

  // Initialize permission check
  useEffect(() => {
    checkPermission();
  }, [checkPermission]);

  return {
    ...state,
    startTracking,
    stopTracking,
    toggleTracking,
  };
};