import React, { useState } from 'react';
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
} from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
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

const createIcon = (color: string) =>
  L.divIcon({
    className: 'herora-map-marker',
    html: `<div style="
      width:28px;height:28px;
      background:${color};
      border:3px solid white;
      border-radius:50% 50% 50% 0;
      transform:rotate(-45deg);
      box-shadow:0 2px 8px #0004;
    "></div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 28],
  });

const MapUpdater: React.FC<{ center: Coordinates }> = ({ center }) => {
  const map = useMap();

  React.useEffect(() => {
    map.setView([center.lat, center.lng], map.getZoom());
  }, [center.lat, center.lng, map]);

  return null;
};

export const GooglePlacesMap: React.FC<GooglePlacesMapProps> = ({
  center,
  places,
  selectedPlaceId,
  onSelectPlace,
  pinColor = '#6D4C7D',
}) => {
  const { language } = useHerora();
  const [openInfoId, setOpenInfoId] = useState<string | null>(null);
  const isBn = language === 'bn';

  const fallbackCenter: Coordinates = center ??
    (places[0]
      ? { lat: places[0].lat, lng: places[0].lng }
      : { lat: 23.7806, lng: 90.4071 });

  return (
    <div className="h-[360px] sm:h-[420px] w-full overflow-hidden rounded-2xl border border-[#E8E2EE] bg-[#EFEAF4]">
      <MapContainer
        center={[fallbackCenter.lat, fallbackCenter.lng]}
        zoom={14}
        scrollWheelZoom={true}
        style={{ width: '100%', height: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapUpdater center={fallbackCenter} />

        {center && (
          <Marker
            position={[center.lat, center.lng]}
            icon={createIcon('#3D6B58')}
          >
            <Popup>
              {isBn ? 'আপনার নির্বাচিত স্থান' : 'Selected Search Center'}
            </Popup>
          </Marker>
        )}

        {places.map((place) => (
          <Marker
            key={place.id}
            position={[place.lat, place.lng]}
            icon={createIcon(
              selectedPlaceId === place.id ? '#B84A62' : pinColor
            )}
            eventHandlers={{
              click: () => {
                onSelectPlace(place.id);
                setOpenInfoId(place.id);
              },
            }}
          >
            <Popup>
              <div className="max-w-[220px] space-y-1 text-xs text-[#1F1A24]">
                <div className="font-semibold text-sm">
                  {place.name}
                </div>

                <div className="text-[#5A5063]">
                  {place.address}
                </div>

                {place.distanceKm !== undefined && (
                  <div className="font-medium text-[#6D4C7D]">
                    {place.distanceKm} km away
                  </div>
                )}

                {place.directionsUri && (
                  <a
                    href={place.directionsUri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#3D6B58] font-semibold pt-1"
                  >
                    <span>
                      {isBn ? 'দিকনির্দেশনা' : 'Directions'}
                    </span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};
