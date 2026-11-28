import { computeDistanceKm } from '../hooks/useUserLocation';
import type { Coordinates, PlaceResultItem } from '../types';

interface OSMElement {
  type: string;
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

async function getAreaCoordinates(area: string) {
  const url = new URL('https://nominatim.openstreetmap.org/search');
  url.searchParams.set('q', area);
  url.searchParams.set('format', 'jsonv2');
  url.searchParams.set('countrycodes', 'bd');
  url.searchParams.set('limit', '1');

  const response = await fetch(url);
  if (!response.ok) throw new Error('Area search failed.');

  const results = await response.json();
  if (!results.length) throw new Error('Area not found. Try another area name.');

  return {
    lat: Number(results[0].lat),
    lng: Number(results[0].lon),
  };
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
    let coords = params.coords;

    if (params.mode === 'text') {
      const area = (params.textQuery || '')
        .replace(/pharmacy medical store in/i, '')
        .replace(/pharmacy in/i, '')
        .replace(/drugstore in/i, '')
        .trim();

      if (!area) {
        return { places: [], error: 'Please enter an area name.' };
      }

      coords = await getAreaCoordinates(area);
    }

    if (!coords) {
      return { places: [], error: 'Please allow location access.' };
    }

    const radius = params.radiusMeters ?? 4500;
    const { lat, lng } = coords;

    const query = `
      [out:json][timeout:25];
      (
        nwr(around:${radius},${lat},${lng})["amenity"="pharmacy"];
        nwr(around:${radius},${lat},${lng})["healthcare"="pharmacy"];
        nwr(around:${radius},${lat},${lng})["shop"="chemist"];
      );
      out center tags;
    `;

    const response = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ data: query }),
    });

    if (!response.ok) {
      throw new Error('Map search is busy. Please try again shortly.');
    }

    const data = await response.json();
    const elements: OSMElement[] = data.elements || [];

    const places = elements.map((item, index) => {
      const itemLat = item.lat ?? item.center?.lat;
      const itemLng = item.lon ?? item.center?.lon;

      if (itemLat === undefined || itemLng === undefined) return null;

      const tags = item.tags || {};
      const name = tags.name || tags['name:en'] || 'Pharmacy';
      const address = [
        tags['addr:street'],
        tags['addr:suburb'],
        tags['addr:city'],
      ].filter(Boolean).join(', ') || 'Bangladesh';

      const distanceKm = computeDistanceKm(coords!, {
        lat: itemLat,
        lng: itemLng,
      });

      return {
        id: `osm-${item.type}-${item.id || index}`,
        name,
        address,
        lat: itemLat,
        lng: itemLng,
        phone: tags.phone || tags['contact:phone'],
        openNow: undefined,
        openingHoursText: tags.opening_hours
          ? [tags.opening_hours]
          : undefined,
        rating: undefined,
        userRatingCount: undefined,
        googleMapsUri: `https://www.openstreetmap.org/?mlat=${itemLat}&mlon=${itemLng}`,
        directionsUri: `https://www.openstreetmap.org/directions?to=${itemLat}%2C${itemLng}`,
        primaryType: 'pharmacy',
        hasRestroom: tags.restroom === 'yes',
        wheelchairAccessible: tags.wheelchair === 'yes',
        distanceKm,
        verificationType: 'openstreetmap',
      } as unknown as PlaceResultItem;
    }).filter(Boolean) as PlaceResultItem[];

    places.sort((a, b) => (a.distanceKm ?? 999) - (b.distanceKm ?? 999));

    return { places };
  } catch (error) {
    return {
      places: [],
      error: error instanceof Error ? error.message : 'Unable to search pharmacies.',
    };
  }
}
