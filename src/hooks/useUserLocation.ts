import { useCallback, useState } from 'react';
import type { BangladeshArea } from '../data/bangladeshData';
import type { Coordinates } from '../types';

export type LocationMode = 'none' | 'gps' | 'manual';

export function computeDistanceKm(a: Coordinates, b: Coordinates): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const c =
    sinDLat * sinDLat +
    Math.cos((a.lat * Math.PI) / 180) *
      Math.cos((b.lat * Math.PI) / 180) *
      sinDLng *
      sinDLng;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(c), Math.sqrt(1 - c)) * 10) / 10;
}

export function useUserLocation() {
  const [mode, setMode] = useState<LocationMode>('none');
  const [coords, setCoords] = useState<Coordinates | null>(null);
  const [label, setLabel] = useState<string>('');
  const [isLocating, setIsLocating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const requestGpsLocation = useCallback(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setError('Geolocation is not supported in this browser. Please select an area manually.');
      return;
    }

    setIsLocating(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        setMode('gps');
        setLabel('Current GPS Location');
        setIsLocating(false);
      },
      (geoErr) => {
        setIsLocating(false);
        if (geoErr.code === geoErr.PERMISSION_DENIED) {
          setError('Location permission was denied. You can search any area in Bangladesh manually below.');
        } else if (geoErr.code === geoErr.TIMEOUT) {
          setError('Location request timed out. Try refreshing or selecting a Bangladesh area manually.');
        } else {
          setError('Unable to determine your GPS location. Please choose an area manually.');
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }, []);

  const selectManualArea = useCallback((area: BangladeshArea) => {
    setCoords({ lat: area.lat, lng: area.lng });
    setMode('manual');
    setLabel(`${area.name}, ${area.city}`);
    setError(null);
  }, []);

  const clearLocation = useCallback(() => {
    setCoords(null);
    setMode('none');
    setLabel('');
    setError(null);
  }, []);

  return {
    mode,
    coords,
    label,
    isLocating,
    error,
    requestGpsLocation,
    selectManualArea,
    clearLocation,
  };
}
