import React, { useEffect, useState } from 'react';
import {
  Clock,
  ExternalLink,
  List,
  Map as MapIcon,
  MapPin,
  Navigation,
  Phone,
  RefreshCw,
  Store,
} from 'lucide-react';
import { GooglePlacesMap } from '../components/GooglePlacesMap';
import { LocationSelector } from '../components/LocationSelector';
import { ModuleAtmosphere } from '../components/ModuleAtmosphere';
import { useHerora } from '../context/HeroraContext';
import type { PlaceResultItem } from '../types';
import { searchBangladeshPlaces } from '../utils/placesClient';

export const HerPharmacyPage: React.FC = () => {
  const { language, userLocation, navigate } = useHerora();
  const isBn = language === 'bn';

  const [places, setPlaces] = useState<PlaceResultItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastQueryLabel, setLastQueryLabel] = useState<string>('');
  const [viewMode, setViewMode] = useState<'both' | 'map' | 'list'>('both');

  const runNearbySearch = async () => {
    if (!userLocation.coords) return;
    setLoading(true);
    setErrorMsg(null);
    const res = await searchBangladeshPlaces({
      mode: 'nearby',
      includedTypes: ['pharmacy', 'drugstore'],
      coords: userLocation.coords,
      radiusMeters: 4500,
    });
    setPlaces(res.places);
    setLastQueryLabel(
      userLocation.mode === 'gps'
        ? isBn
          ? 'আপনার জিপিএস অবস্থানের নিকটস্থ ফার্মেসি'
          : 'Pharmacies near your current GPS coordinates'
        : `${userLocation.label}`
    );
    if (res.error) setErrorMsg(res.error);
    if (res.places[0]) setSelectedId(res.places[0].id);
    setLoading(false);
  };

  const runTextSearch = async (areaQuery: string) => {
    setLoading(true);
    setErrorMsg(null);
    const res = await searchBangladeshPlaces({
      mode: 'text',
      textQuery: `pharmacy medical store in ${areaQuery}`,
      coords: userLocation.coords,
    });
    setPlaces(res.places);
    setLastQueryLabel(areaQuery);
    if (res.error) setErrorMsg(res.error);
    if (res.places[0]) setSelectedId(res.places[0].id);
    setLoading(false);
  };

  useEffect(() => {
    if (userLocation.coords) {
      void runNearbySearch();
    }
  }, [userLocation.coords?.lat, userLocation.coords?.lng]);

  return (
    <ModuleAtmosphere variant="map">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6 pb-24">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E8E2EE] pb-5">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#1F1A24]">
            {isBn ? 'হারফার্মেসি: স্থানীয় ফার্মেসি খুঁজুন' : 'HerPharmacy: Local Bangladesh Pharmacy Finder'}
          </h1>
          <p className="text-sm text-[#5A5063] mt-1 max-w-2xl">
            {isBn
              ? 'আপনার অনুমতি সাপেক্ষে জিপিএস অথবা পছন্দের এলাকার মাধ্যমে বাস্তব ফার্মেসি, দূরত্ব, ফোন নম্বর এবং গুগল ম্যাপস দিকনির্দেশনা পান।'
              : 'Discover real pharmacies across Bangladesh using your consented GPS coordinates or manual area search, with live Google Maps directions.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => navigate('herwash')}
            className="rounded-xl border border-[#D8D0E0] bg-white px-4 py-2 text-xs font-medium text-[#3E274B] hover:border-[#6D4C7D]"
          >
            {isBn ? 'ওয়াশরুম খুঁজুন' : 'Switch to HerWash'}
          </button>
          <button
            type="button"
            onClick={() => navigate('herhealth')}
            className="rounded-xl border border-[#D8D0E0] bg-white px-4 py-2 text-xs font-medium text-[#3E274B] hover:border-[#6D4C7D]"
          >
            {isBn ? 'হাসপাতাল ও ডাক্তার' : 'Switch to HerHealth'}
          </button>
        </div>
      </div>

      <LocationSelector onSearchManualText={runTextSearch} />

      {/* Mobile / Tablet Map vs List View Toggle */}
      <div className="flex lg:hidden items-center justify-between gap-2 glass-card rounded-xl p-1.5">
        <button
          type="button"
          onClick={() => setViewMode('both')}
          className={`flex-1 rounded-lg py-2 text-xs font-semibold transition-colors ${
            viewMode === 'both' ? 'bg-[#6D4C7D] text-white' : 'text-[#4A4252]'
          }`}
        >
          {isBn ? 'উভয় দেখুন' : 'Split'}
        </button>
        <button
          type="button"
          onClick={() => setViewMode('map')}
          className={`flex-1 inline-flex items-center justify-center gap-1 rounded-lg py-2 text-xs font-semibold transition-colors ${
            viewMode === 'map' ? 'bg-[#6D4C7D] text-white' : 'text-[#4A4252]'
          }`}
        >
          <MapIcon className="h-3.5 w-3.5" />
          <span>{isBn ? 'ম্যাপ' : 'Map View'}</span>
        </button>
        <button
          type="button"
          onClick={() => setViewMode('list')}
          className={`flex-1 inline-flex items-center justify-center gap-1 rounded-lg py-2 text-xs font-semibold transition-colors ${
            viewMode === 'list' ? 'bg-[#6D4C7D] text-white' : 'text-[#4A4252]'
          }`}
        >
          <List className="h-3.5 w-3.5" />
          <span>{isBn ? 'তালিকা' : 'List View'}</span>
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className={`lg:col-span-7 ${viewMode === 'list' ? 'hidden lg:block' : 'block'}`}>
          <GooglePlacesMap
            center={userLocation.coords}
            places={places}
            selectedPlaceId={selectedId}
            onSelectPlace={setSelectedId}
            pinColor="#6D4C7D"
          />
        </div>

        <div className={`lg:col-span-5 space-y-4 ${viewMode === 'map' ? 'hidden lg:block' : 'block'}`}>
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-base text-[#1F1A24]">
              {lastQueryLabel
                ? `${isBn ? 'ফলাফল:' : 'Results:'} ${lastQueryLabel}`
                : isBn
                ? 'ফার্মেসির তালিকা'
                : 'Pharmacy Results'}
            </h2>
            {userLocation.coords && (
              <button
                type="button"
                onClick={runNearbySearch}
                disabled={loading}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6D4C7D] hover:underline"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
                <span>{isBn ? 'রিফ্রেশ' : 'Refresh'}</span>
              </button>
            )}
          </div>

          {errorMsg && (
            <div className="rounded-xl bg-[#FDF2F4] border border-[#F3CCD5] p-3.5 text-xs text-[#9E3249]">
              {errorMsg}
            </div>
          )}

          {loading ? (
            <div className="rounded-2xl bg-white border border-[#E8E2EE] p-8 text-center text-sm text-[#6B6175]">
              {isBn ? 'গুগল ম্যাপস থেকে নিকটস্থ ফার্মেসি খোঁজা হচ্ছে...' : 'Searching real pharmacies via Google Places...'}
            </div>
          ) : places.length === 0 ? (
            <div className="rounded-2xl bg-white border border-[#E8E2EE] p-7 text-center space-y-2">
              <Store className="h-7 w-7 text-[#6D4C7D] mx-auto" />
              <div className="text-sm font-medium text-[#1F1A24]">
                {isBn
                  ? 'উপরে আপনার জিপিএস অনুমতি দিন অথবা একটি এলাকা নির্বাচন করুন'
                  : 'Select a Bangladesh area or tap "Use My Current Location" above'}
              </div>
              <p className="text-xs text-[#6B6175]">
                {isBn
                  ? 'হেরোরা কখনোই ভুয়া বা অনুমাননির্ভর ফার্মেসি ঠিকানা দেখায় না।'
                  : 'HERORA never pre-fills fake locations or guesses your position without permission.'}
              </p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
              {places.map((place) => (
                <div
                  key={place.id}
                  onClick={() => setSelectedId(place.id)}
                  className={`rounded-2xl bg-white border p-4 space-y-2 cursor-pointer transition-colors ${
                    selectedId === place.id
                      ? 'border-[#6D4C7D] bg-[#FAF7FC]'
                      : 'border-[#E8E2EE] hover:border-[#CBBAD8]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-[11px] font-medium text-[#2F5B48]">
                        {isBn ? 'লাইভ গুগল প্লেসেস তালিকা' : 'Live Google Maps Listing'}
                        {place.openNow !== undefined && (
                          <span className="ml-2 text-[#4A4252]">
                            · {place.openNow ? (isBn ? 'এখন খোলা' : 'Open now') : isBn ? 'বন্ধ থাকতে পারে' : 'Closed now'}
                          </span>
                        )}
                      </div>
                      <h3 className="text-sm font-semibold text-[#1F1A24] mt-0.5">{place.name}</h3>
                    </div>
                    {place.distanceKm !== undefined && (
                      <span className="text-xs font-semibold text-[#6D4C7D] tabular-nums whitespace-nowrap">
                        {place.distanceKm} km
                      </span>
                    )}
                  </div>

                  <div className="flex items-start gap-1.5 text-xs text-[#5A5063]">
                    <MapPin className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[#83788E]" />
                    <span>{place.address}</span>
                  </div>

                  {place.openingHoursText?.[0] && (
                    <div className="flex items-center gap-1.5 text-[11px] text-[#6B6175]">
                      <Clock className="h-3 w-3 shrink-0" />
                      <span className="truncate">{place.openingHoursText[0]}</span>
                    </div>
                  )}

                  <div className="text-[11px] text-[#83788E]">
                    {isBn
                      ? 'হাইজিন পণ্যের স্টক যাচাই করতে দোকানে কল করে নিশ্চিত হন।'
                      : 'Product stock is not assumed — call pharmacy to confirm specific brand packs.'}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {place.directionsUri && (
                      <a
                        href={place.directionsUri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg bg-[#6D4C7D] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#5B3D6A]"
                      >
                        <Navigation className="h-3 w-3" />
                        <span>{isBn ? 'দিকনির্দেশনা' : 'Directions'}</span>
                      </a>
                    )}
                    {place.phone && (
                      <a
                        href={`tel:${place.phone}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#E8E2EE] bg-white px-3 py-1.5 text-xs font-medium text-[#3E274B] hover:bg-[#F5F2F8]"
                      >
                        <Phone className="h-3 w-3" />
                        <span>{place.phone}</span>
                      </a>
                    )}
                    {place.googleMapsUri && (
                      <a
                        href={place.googleMapsUri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-[#6B6175] hover:text-[#1F1A24] ml-auto"
                      >
                        <span>Maps</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      </div>
    </ModuleAtmosphere>
  );
};
