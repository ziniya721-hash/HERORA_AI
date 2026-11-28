import React, { useState } from 'react';
import {
  AdvancedMarker,
  APIProvider,
  InfoWindow,
  Map as GoogleMap,
  Pin,
} from '@vis.gl/react-google-maps';
import { ExternalLink, MapPin } from 'lucide-react';
import { useHerora } from '../context/HeroraContext';
import type { Coordinates, PlaceResultItem } from '../types';

interface GooglePlacesMapProps {
  center: Coordinates | null;
  places: PlaceResultItem[];
  selectedPlaceId: string | null;
  onSelectPlace: (id: string) => void;
  pinColor?: string;
}

export const GooglePlacesMap: React.FC<GooglePlacesMapProps> = ({
  center,
  places,
  selectedPlaceId,
  onSelectPlace,
  pinColor = '#6D4C7D',
}) => {
  const { mapsApiKey, mapsQuotaExceeded, language } = useHerora();
  const [openInfoId, setOpenInfoId] = useState<string | null>(null);
  const isBn = language === 'bn';

  const fallbackCenter: Coordinates = center ??
    (places[0] ? { lat: places[0].lat, lng: places[0].lng } : { lat: 23.7806, lng: 90.4071 });

  if (!mapsApiKey || mapsQuotaExceeded) {
    return (
      <div className="h-[340px] sm:h-[400px] w-full rounded-2xl bg-[#F5F2F8] border border-[#E8E2EE] flex flex-col items-center justify-center p-6 text-center space-y-2">
        <MapPin className="h-8 w-8 text-[#6D4C7D]" />
        <h3 className="font-semibold text-sm text-[#1F1A24]">
          {mapsQuotaExceeded
            ? isBn
              ? 'গুগল ম্যাপ কোটা সাময়িকভাবে সীমাবদ্ধ'
              : 'Interactive Map Temporarily Unavailable (Quota Reached)'
            : isBn
            ? 'মানচিত্র লোড করার জন্য গুগল ম্যাপ কী প্রয়োজন'
            : 'Google Maps Interactive View Waiting for API Key'}
        </h3>
        <p className="text-xs text-[#6B6175] max-w-md">
          {isBn
            ? 'আপনি নিচের তালিকা থেকে সরাসরি দিকনির্দেশনা লিংক ও ফোন নম্বর ব্যবহার করতে পারেন।'
            : 'You can still open Google Maps Directions links directly on any listed facility card below.'}
        </p>
      </div>
    );
  }

  const activePlace = places.find((p) => p.id === (openInfoId || selectedPlaceId)) || null;

  return (
    <div className="h-[360px] sm:h-[420px] w-full overflow-hidden rounded-2xl border border-[#E8E2EE] bg-[#EFEAF4]">
      <APIProvider apiKey={mapsApiKey} language="en" region="BD">
        <GoogleMap
          center={fallbackCenter}
          defaultZoom={14}
          zoom={center ? 14 : 12}
          mapId="DEMO_MAP_ID"
          gestureHandling="greedy"
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          style={{ width: '100%', height: '100%' }}
        >
          {center && (
            <AdvancedMarker position={center} title="Selected Search Center">
              <Pin background="#3D6B58" borderColor="#FFFFFF" glyphColor="#FFFFFF" />
            </AdvancedMarker>
          )}

          {places.map((place) => (
            <AdvancedMarker
              key={place.id}
              position={{ lat: place.lat, lng: place.lng }}
              title={place.name}
              onClick={() => {
                onSelectPlace(place.id);
                setOpenInfoId(place.id);
              }}
            >
              <Pin
                background={selectedPlaceId === place.id ? '#B84A62' : pinColor}
                borderColor="#FFFFFF"
                glyphColor="#FFFFFF"
              />
            </AdvancedMarker>
          ))}

          {activePlace && (
            <InfoWindow
              position={{ lat: activePlace.lat, lng: activePlace.lng }}
              onCloseClick={() => setOpenInfoId(null)}
            >
              <div className="max-w-[220px] p-1 space-y-1 text-xs text-[#1F1A24]">
                <div className="font-semibold text-sm leading-snug">{activePlace.name}</div>
                <div className="text-[#5A5063]">{activePlace.address}</div>
                {activePlace.distanceKm !== undefined && (
                  <div className="font-medium text-[#6D4C7D] tabular-nums">
                    {activePlace.distanceKm} km away
                  </div>
                )}
                {activePlace.directionsUri && (
                  <a
                    href={activePlace.directionsUri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#3D6B58] font-semibold hover:underline pt-1"
                  >
                    <span>Directions</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </InfoWindow>
          )}
        </GoogleMap>
      </APIProvider>
    </div>
  );
};
