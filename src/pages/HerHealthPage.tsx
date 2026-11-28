import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ExternalLink,
  Hospital,
  List,
  Map as MapIcon,
  MapPin,
  Navigation,
  Phone,
} from 'lucide-react';
import { GooglePlacesMap } from '../components/GooglePlacesMap';
import { LocationSelector } from '../components/LocationSelector';
import { ModuleAtmosphere } from '../components/ModuleAtmosphere';
import { useHerora } from '../context/HeroraContext';
import { VERIFIED_BD_HOSPITALS } from '../data/bangladeshData';
import type { PlaceResultItem } from '../types';
import { searchBangladeshPlaces } from '../utils/placesClient';

export const HerHealthPage: React.FC = () => {
  const { language, userLocation, navigate } = useHerora();
  const isBn = language === 'bn';

  const [places, setPlaces] = useState<PlaceResultItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'both' | 'map' | 'list'>('both');

  const searchHospitals = async (areaQuery?: string) => {
    setLoading(true);
    setErrorMsg(null);
    const res = areaQuery
      ? await searchBangladeshPlaces({
          mode: 'text',
          textQuery: `hospital gynecology clinic in ${areaQuery}`,
          coords: userLocation.coords,
        })
      : await searchBangladeshPlaces({
          mode: 'nearby',
          includedTypes: ['hospital', 'medical_clinic'],
          coords: userLocation.coords,
          radiusMeters: 6000,
        });

    setPlaces(res.places);
    if (res.error) setErrorMsg(res.error);
    if (res.places[0]) setSelectedId(res.places[0].id);
    setLoading(false);
  };

  useEffect(() => {
    if (userLocation.coords) {
      void searchHospitals(userLocation.mode === 'manual' ? userLocation.label : undefined);
    }
  }, [userLocation.coords?.lat, userLocation.coords?.lng]);

  return (
    <ModuleAtmosphere variant="map">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8 pb-24">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E8E2EE] pb-5">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#1F1A24]">
            {isBn ? 'হারহেলথ: হাসপাতাল ও চিকিৎসাসেবা ডিরেক্টরি' : 'HerHealth: Healthcare & Hospital Directory'}
          </h1>
          <p className="text-sm text-[#5A5063] mt-1 max-w-2xl">
            {isBn
              ? 'নিকটস্থ হাসপাতাল, ক্লিনিক ও স্ত্রীরোগ (গাইনি) ইউনিট খুঁজুন। আমরা কখনোই ভুয়া ডাক্তার বা কাল্পনিক ডিগ্রি দেখাই না।'
              : 'Locate real hospitals and clinics across Bangladesh. HERORA never fabricates doctor names or medical qualifications.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('heremergency')}
          className="rounded-xl bg-[#9E3249] px-4 py-2 text-xs font-semibold text-white hover:bg-[#7D2437]"
        >
          {isBn ? 'জরুরি সহায়তা (৯৯৯ / ১৬২৬৩)' : 'Medical Emergency (999 / 16263)'}
        </button>
      </div>

      {/* Clinical Boundary Notice */}
      <div className="rounded-2xl bg-[#FDF2F4] border border-[#F3CCD5] p-4 flex items-start gap-3 text-xs text-[#7D2437]">
        <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="font-semibold">
            {isBn
              ? 'গুরুত্বপূর্ণ চিকিৎসা সতর্কতা'
              : 'Medical Disclaimer & Emergency Guidance'}
          </div>
          <p>
            {isBn
              ? 'HERORA AI কোনো রোগ নির্ণয় বা প্রেসক্রিপশন দেয় না। জরুরি অবস্থায় অবিলম্বে ৯৯৯-এ কল করুন অথবা ১৬২৬৩ (স্বাস্থ্য বাতায়ন)-এ নিবন্ধিত চিকিৎসকের পরামর্শ নিন।'
              : 'HERORA does not diagnose conditions or prescribe treatment. For acute bleeding, severe pain, or emergencies, call 999 or Shastho Batayon 16263 immediately, or visit a hospital emergency unit.'}
          </p>
        </div>
      </div>

      <LocationSelector onSearchManualText={searchHospitals} />

      {/* Mobile / Tablet Map vs List View Toggle */}
      <div className="flex lg:hidden items-center justify-between gap-2 glass-card rounded-xl p-1.5">
        <button
          type="button"
          onClick={() => setViewMode('both')}
          className={`flex-1 rounded-lg py-2 text-xs font-semibold transition-colors ${
            viewMode === 'both' ? 'bg-[#9E3249] text-white' : 'text-[#4A4252]'
          }`}
        >
          {isBn ? 'উভয় দেখুন' : 'Split'}
        </button>
        <button
          type="button"
          onClick={() => setViewMode('map')}
          className={`flex-1 inline-flex items-center justify-center gap-1 rounded-lg py-2 text-xs font-semibold transition-colors ${
            viewMode === 'map' ? 'bg-[#9E3249] text-white' : 'text-[#4A4252]'
          }`}
        >
          <MapIcon className="h-3.5 w-3.5" />
          <span>{isBn ? 'ম্যাপ' : 'Map View'}</span>
        </button>
        <button
          type="button"
          onClick={() => setViewMode('list')}
          className={`flex-1 inline-flex items-center justify-center gap-1 rounded-lg py-2 text-xs font-semibold transition-colors ${
            viewMode === 'list' ? 'bg-[#9E3249] text-white' : 'text-[#4A4252]'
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
            pinColor="#9E3249"
          />
        </div>

        <div className={`lg:col-span-5 space-y-3 ${viewMode === 'map' ? 'hidden lg:block' : 'block'}`}>
          <h2 className="font-semibold text-base text-[#1F1A24]">
            {isBn ? 'নিকটস্থ হাসপাতাল ও ক্লিনিক' : 'Nearby Hospitals & Clinics'}
          </h2>
          {errorMsg && (
            <div className="rounded-xl bg-[#FDF2F4] border border-[#F3CCD5] p-3 text-xs text-[#9E3249]">
              {errorMsg}
            </div>
          )}
          {loading ? (
            <div className="rounded-2xl bg-white border border-[#E8E2EE] p-8 text-center text-sm text-[#6B6175]">
              {isBn ? 'হাসপাতাল খোঁজা হচ্ছে...' : 'Searching nearby hospitals...'}
            </div>
          ) : places.length === 0 ? (
            <div className="rounded-2xl bg-white border border-[#E8E2EE] p-6 text-center text-xs text-[#6B6175]">
              {isBn
                ? 'আপনার এলাকার কাছাকাছি লাইভ হাসপাতাল দেখতে জিপিএস দিন বা এলাকা নির্বাচন করুন।'
                : 'Select a Bangladesh area or enable GPS above to view nearby hospitals on Google Maps.'}
            </div>
          ) : (
            <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
              {places.map((p) => (
                <div
                  key={p.id}
                  onClick={() => setSelectedId(p.id)}
                  className={`rounded-2xl bg-white border p-4 space-y-2 cursor-pointer ${
                    selectedId === p.id ? 'border-[#9E3249] bg-[#FFF8F9]' : 'border-[#E8E2EE]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#1F1A24]">{p.name}</h3>
                    {p.distanceKm !== undefined && (
                      <span className="text-xs font-semibold text-[#9E3249] tabular-nums">
                        {p.distanceKm} km
                      </span>
                    )}
                  </div>
                  <div className="flex items-start gap-1.5 text-xs text-[#5A5063]">
                    <MapPin className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                    <span>{p.address}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {p.directionsUri && (
                      <a
                        href={p.directionsUri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg bg-[#9E3249] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#7D2437]"
                      >
                        <Navigation className="h-3 w-3" />
                        <span>{isBn ? 'দিকনির্দেশনা' : 'Directions'}</span>
                      </a>
                    )}
                    {p.phone && (
                      <a
                        href={`tel:${p.phone}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#E8E2EE] px-3 py-1.5 text-xs font-medium text-[#3E274B]"
                      >
                        <Phone className="h-3 w-3" />
                        <span>{p.phone}</span>
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Verified Major Bangladesh Gynecology & Referral Hospitals */}
      <section className="space-y-4 pt-4 border-t border-[#E8E2EE]">
        <div>
          <h2 className="font-display text-xl font-semibold text-[#1F1A24]">
            {isBn ? 'যাচাইকৃত জাতীয় ও বিশেষায়িত হাসপাতাল ডিরেক্টরি' : 'Verified Major Hospitals & Obstetrics/Gynaecology Centers'}
          </h2>
          <p className="text-xs text-[#6B6175] mt-1">
            {isBn
              ? 'চিকিৎসকের সময়সূচি ও সিরিয়াল নিশ্চিত করতে সরাসরি হাসপাতালের নম্বরে কল করুন।'
              : 'Call hospital appointment desks directly to confirm specialist gynecologist chamber hours.'}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {VERIFIED_BD_HOSPITALS.map((h) => (
            <div key={h.id} className="rounded-2xl bg-white border border-[#E8E2EE] p-5 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-medium text-[#6D4C7D]">
                <Hospital className="h-4 w-4" />
                <span>{h.type}</span>
              </div>
              <h3 className="text-sm font-semibold text-[#1F1A24]">{h.name}</h3>
              <div className="text-xs text-[#5A5063]">{h.city}</div>
              <p className="text-xs text-[#6B6175] leading-relaxed">{h.notes}</p>
              <div className="flex flex-wrap items-center gap-2 pt-2">
                <a
                  href={`tel:${h.phone}`}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#F5F2F8] px-3 py-1.5 text-xs font-semibold text-[#3E274B]"
                >
                  <Phone className="h-3 w-3" />
                  <span>{h.phone}</span>
                </a>
                <a
                  href={h.googleMapsUri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#6D4C7D] hover:underline ml-auto"
                >
                  <span>Directions</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>
      </div>
    </ModuleAtmosphere>
  );
};
