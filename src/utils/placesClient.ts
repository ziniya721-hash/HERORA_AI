import { computeDistanceKm } from '../hooks/useUserLocation';
import type { Coordinates, PlaceResultItem } from '../types';

interface OSMElement {
  type: string;
  id: number;
  lat?: number;
  lon?: number;
  center?: {
    lat: number;
    lon: number;
  };
  tags?: Record<string, string>;
}

interface NominatimResult {
  lat: string;
  lon: string;
}

interface OverpassResponse {
  elements?: OSMElement[];
}

const OVERPASS_SERVERS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
];

async function getAreaCoordinates(
  area: string
): Promise<Coordinates> {
  const url = new URL(
    'https://nominatim.openstreetmap.org/search'
  );

  url.searchParams.set('q', area);
  url.searchParams.set('format', 'jsonv2');
  url.searchParams.set('countrycodes', 'bd');
  url.searchParams.set('limit', '1');

  let response: Response;

  try {
    response = await fetch(url.toString());
  } catch {
    throw new Error(
      'Location service connection failed. Check your internet.'
    );
  }

  if (!response.ok) {
    throw new Error(
      `Location search failed: ${response.status}`
    );
  }

  const results =
    (await response.json()) as NominatimResult[];

  if (!results.length) {
    throw new Error(
      'Area not found. Try another Bangladesh area.'
    );
  }

  return {
    lat: Number(results[0].lat),
    lng: Number(results[0].lon),
  };
}

async function searchOverpass(
  query: string
): Promise<OSMElement[]> {
  let lastError = 'All map servers are unavailable.';

  for (const server of OVERPASS_SERVERS) {
    try {
      const url = new URL(server);
      url.searchParams.set('data', query);

      const response = await fetch(url.toString());

      if (!response.ok) {
        lastError = `Map server error: ${response.status}`;
        continue;
      }

      const data =
        (await response.json()) as OverpassResponse;

      return data.elements || [];
    } catch {
      lastError = 'Could not connect to the map server.';
    }
  }

  throw new Error(lastError);
}

export async function searchBangladeshPlaces(params: {
  mode: 'nearby' | 'text';
  textQuery?: string;
  includedTypes?: string[];
  coords?: Coordinates | null;
  radiusMeters?: number;
  openNow?: boolean;
}): Promise<{
  places: PlaceResultItem[];
  error?: string;
  quotaExceeded?: boolean;
}> {
  try {
    let coords = params.coords;

    // Search by area name
    if (params.mode === 'text') {
      const area = (params.textQuery || '')
        .replace(/pharmacy medical store in/i, '')
        .replace(/pharmacy in/i, '')
        .replace(/drugstore in/i, '')
        .trim();

      if (!area) {
        return {
          places: [],
          error: 'Please enter an area name.',
        };
      }

      coords = await getAreaCoordinates(area);
    }

    // Validate coordinates
    if (
      !coords ||
      !Number.isFinite(coords.lat) ||
      !Number.isFinite(coords.lng)
    ) {
      return {
        places: [],
        error: 'Please allow location access or enter an area.',
      };
    }

    const radius = Math.min(
      Math.max(params.radiusMeters ?? 4500, 500),
      20000
    );

    const { lat, lng } = coords;

    // OpenStreetMap pharmacy search
    const query = `
      [out:json][timeout:25];
      (
        nwr(around:${radius},${lat},${lng})
          ["amenity"="pharmacy"];

        nwr(around:${radius},${lat},${lng})
          ["healthcare"="pharmacy"];

        nwr(around:${radius},${lat},${lng})
          ["shop"="chemist"];
      );
      out center tags;
    `;

    const elements = await searchOverpass(query);

    const places = elements
      .map((item, index) => {
        const itemLat =
          item.lat ?? item.center?.lat;

        const itemLng =
          item.lon ?? item.center?.lon;

        if (
          itemLat === undefined ||
          itemLng === undefined
        ) {
          return null;
        }

        const tags = item.tags || {};

        const name =
          tags.name ||
          tags['name:en'] ||
          tags['name:bn'] ||
          'Pharmacy';

        const address = [
          tags['addr:housenumber'],
          tags['addr:street'],
          tags['addr:suburb'],
          tags['addr:city'],
          tags['addr:district'],
        ]
          .filter(Boolean)
          .join(', ') || 'Bangladesh';

        const distanceKm = computeDistanceKm(
          coords!,
          {
            lat: itemLat,
            lng: itemLng,
          }
        );

        return {
          id: `osm-${item.type}-${item.id || index}`,
          name,
          address,
          lat: itemLat,
          lng: itemLng,
          phone:
            tags.phone ||
            tags['contact:phone'],
          openNow: undefined,
          openingHoursText: tags.opening_hours
            ? [tags.opening_hours]
            : undefined,
          rating: undefined,
          userRatingCount: undefined,
          googleMapsUri:
            `https://www.openstreetmap.org/?mlat=${itemLat}&mlon=${itemLng}`,
          directionsUri:
            `https://www.openstreetmap.org/directions?to=${itemLat}%2C${itemLng}`,
          primaryType: 'pharmacy',
          hasRestroom: tags.restroom === 'yes',
          wheelchairAccessible:
            tags.wheelchair === 'yes',
          distanceKm,
          verificationType: 'openstreetmap',
        } as unknown as PlaceResultItem;
      })
      .filter(
        (place): place is PlaceResultItem =>
          place !== null
      );

    places.sort(
      (a, b) =>
        (a.distanceKm ?? 999) -
        (b.distanceKm ?? 999)
    );

    return { places };
  } catch (error) {
    return {
      places: [],
      error:
        error instanceof Error
          ? error.message
          : 'Unable to search pharmacies. Please try again.',
    };
  }
}
