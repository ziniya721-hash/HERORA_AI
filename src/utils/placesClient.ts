import { computeDistanceKm } from '../hooks/useUserLocation';
import type { Coordinates, PlaceResultItem } from '../types';

interface RawGooglePlace {
  id?: string;
  displayName?: { text?: string };
  formattedAddress?: string;
  shortFormattedAddress?: string;
  location?: { latitude?: number; longitude?: number };
  nationalPhoneNumber?: string;
  internationalPhoneNumber?: string;
  currentOpeningHours?: { openNow?: boolean; weekdayDescriptions?: string[] };
  rating?: number;
  userRatingCount?: number;
  googleMapsUri?: string;
  googleMapsLinks?: { directionsUri?: string; placeUri?: string };
  primaryType?: string;
  accessibilityOptions?: { wheelchairAccessibleEntrance?: boolean };
  restroom?: boolean;
}

export async function searchBangladeshPlaces(params: {
  mode: 'nearby' | 'text';
  textQuery?: string;
  includedTypes?: string[];
  coords?: Coordinates | null;
  radiusMeters?: number;
  openNow?: boolean;
}): Promise<{ places: PlaceResultItem[]; error?: string; quotaExceeded?: boolean }> {
  try {
    const res = await fetch('/api/places/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode: params.mode,
        textQuery: params.textQuery,
        includedTypes: params.includedTypes,
        lat: params.coords?.lat,
        lng: params.coords?.lng,
        radiusMeters: params.radiusMeters ?? 4500,
        openNow: params.openNow,
      }),
    });

    const payload = (await res.json()) as {
      places?: RawGooglePlace[];
      error?: string;
      quotaExceeded?: boolean;
    };

    if (res.status === 429 || payload.quotaExceeded) {
      window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
      return {
        places: [],
        error: payload.error || 'Google Maps Platform quota reached.',
        quotaExceeded: true,
      };
    }

    if (!res.ok) {
      return {
        places: [],
        error: payload.error || `Unable to search places (${res.status}).`,
      };
    }

    const mapped: PlaceResultItem[] = (payload.places ?? [])
      .filter((p) => p.location?.latitude !== undefined && p.location?.longitude !== undefined)
      .map((p, idx) => {
        const lat = p.location!.latitude!;
        const lng = p.location!.longitude!;
        const distanceKm = params.coords
          ? computeDistanceKm(params.coords, { lat, lng })
          : undefined;

        const name = p.displayName?.text || 'Listed Facility';
        const directionsUri =
          p.googleMapsLinks?.directionsUri ||
          `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

        return {
          id: p.id || `place-${idx}-${lat}`,
          name,
          address: p.formattedAddress || p.shortFormattedAddress || 'Bangladesh',
          lat,
          lng,
          phone: p.nationalPhoneNumber || p.internationalPhoneNumber,
          openNow: p.currentOpeningHours?.openNow,
          openingHoursText: p.currentOpeningHours?.weekdayDescriptions,
          rating: p.rating,
          userRatingCount: p.userRatingCount,
          googleMapsUri: p.googleMapsUri || p.googleMapsLinks?.placeUri,
          directionsUri,
          primaryType: p.primaryType,
          hasRestroom: p.restroom,
          wheelchairAccessible: p.accessibilityOptions?.wheelchairAccessibleEntrance,
          distanceKm,
          verificationType: 'live-google-places',
        };
      });

    if (params.coords) {
      mapped.sort((a, b) => (a.distanceKm ?? 999) - (b.distanceKm ?? 999));
    }

    return { places: mapped };
  } catch (err) {
    return {
      places: [],
      error: err instanceof Error ? err.message : 'Network error searching nearby places.',
    };
  }
}
