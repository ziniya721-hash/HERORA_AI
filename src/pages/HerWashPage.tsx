import React, { useEffect, useState } from 'react';
import { CheckCircle2, Droplets, ExternalLink, List, Map as MapIcon, MapPin, Navigation, ShieldCheck, Star } from 'lucide-react';
import { GooglePlacesMap } from '../components/GooglePlacesMap';
import { LocationSelector } from '../components/LocationSelector';
import { ModuleAtmosphere } from '../components/ModuleAtmosphere';
import { useHerora } from '../context/HeroraContext';
import type { PlaceResultItem, WashroomReview } from '../types';
import { searchBangladeshPlaces } from '../utils/placesClient';

export const HerWashPage: React.FC = () => {
  const { language, userLocation, washroomReviews, submitWashroomReview, navigate } = useHerora();
  const isBn = language === 'bn';

  const [places, setPlaces] = useState<PlaceResultItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'both' | 'map' | 'list'>('both');

  // Community Verification Form
  const [placeName, setPlaceName] = useState('');
  const [area, setArea] = useState('');
  const [cleanliness, setCleanliness] = useState<1 | 2 | 3 | 4 | 5>(4);
  const [waterAvailable, setWaterAvailable] = useState(true);
  const [sanitaryBinAvailable, setSanitaryBinAvailable] = useState(true);
  const [womenFriendly, setWomenFriendly] = useState(true);
  const [comment, setComment] = useState('');
  const [submittedNote, setSubmittedNote] = useState(false);

  const searchWashrooms = async (areaQuery?: string) => {
    setLoading(true);
    setErrorMsg(null);
    const query = areaQuery
      ? `public restroom OR shopping mall OR metro station in ${areaQuery}`
      : 'public restroom OR shopping mall OR metro station';

    const res = await searchBangladeshPlaces({
      mode: 'text',
      textQuery: query,
      coords: userLocation.coords,
      radiusMeters: 4500,
    });

    setPlaces(res.places);
    if (res.error) setErrorMsg(res.error);
    if (res.places[0]) setSelectedId(res.places[0].id);
    setLoading(false);
  };

  useEffect(() => {
    if (userLocation.coords) {
      void searchWashrooms(userLocation.mode === 'manual' ? userLocation.label : undefined);
    }
  }, [userLocation.coords?.lat, userLocation.coords?.lng]);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!placeName.trim() || !area.trim()) return;
    const review: WashroomReview = {
      id: `WASH-${Date.now().toString().slice(-6)}`,
      placeId: selectedId || `community-${Date.now()}`,
      placeName: placeName.trim(),
      area: area.trim(),
      cleanliness,
      waterAvailable,
      sanitaryBinAvailable,
      womenFriendly,
      comment: comment.trim() || 'Community check submitted.',
      verifiedAt: new Date().toISOString().slice(0, 10),
    };
    await submitWashroomReview(review);
    setPlaceName('');
    setArea('');
    setComment('');
    setSubmittedNote(true);
  };

  return (
    <ModuleAtmosphere variant="map">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8 pb-24">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E8E2EE] pb-5">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#1F1A24]">
            {isBn ? 'হারওয়াশ: নারীবান্ধব ওয়াশরুম লোকেটর' : 'HerWash: Women’s Washroom Locator'}
          </h1>
          <p className="text-sm text-[#5A5063] mt-1 max-w-2xl">
            {isBn
              ? 'নিকটস্থ শপিং মল, মেট্রো স্টেশন ও পাবলিক সুবিধাকেন্দ্র খুঁজুন এবং পানির প্রাপ্যতা, পরিচ্ছন্নতা ও যাচাইকৃত তারিখ দেখুন।'
              : 'Discover nearby public facilities, shopping malls, and transit stations with Google Maps plus community-verified cleanliness, water, and accessibility logs.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('herpharmacy')}
          className="rounded-xl border border-[#D8D0E0] bg-white px-4 py-2 text-xs font-medium text-[#3E274B] hover:border-[#6D4C7D]"
        >
          {isBn ? 'নিকটস্থ ফার্মেসি দেখুন' : 'Back to HerPharmacy'}
        </button>
      </div>

      <LocationSelector onSearchManualText={searchWashrooms} />

      {/* Mobile / Tablet Map vs List View Toggle */}
      <div className="flex lg:hidden items-center justify-between gap-2 glass-card rounded-xl p-1.5">
        <button
          type="button"
          onClick={() => setViewMode('both')}
          className={`flex-1 rounded-lg py-2 text-xs font-semibold transition-colors ${
            viewMode === 'both' ? 'bg-[#3D6B58] text-white' : 'text-[#4A4252]'
          }`}
        >
          {isBn ? 'উভয় দেখুন' : 'Split'}
        </button>
        <button
          type="button"
          onClick={() => setViewMode('map')}
          className={`flex-1 inline-flex items-center justify-center gap-1 rounded-lg py-2 text-xs font-semibold transition-colors ${
            viewMode === 'map' ? 'bg-[#3D6B58] text-white' : 'text-[#4A4252]'
          }`}
        >
          <MapIcon className="h-3.5 w-3.5" />
          <span>{isBn ? 'ম্যাপ' : 'Map View'}</span>
        </button>
        <button
          type="button"
          onClick={() => setViewMode('list')}
          className={`flex-1 inline-flex items-center justify-center gap-1 rounded-lg py-2 text-xs font-semibold transition-colors ${
            viewMode === 'list' ? 'bg-[#3D6B58] text-white' : 'text-[#4A4252]'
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
            pinColor="#3D6B58"
          />
        </div>

        <div className={`lg:col-span-5 space-y-3 ${viewMode === 'map' ? 'hidden lg:block' : 'block'}`}>
          <h2 className="font-semibold text-base text-[#1F1A24]">
            {isBn ? 'সম্ভাব্য ওয়াশরুম ও সুবিধাকেন্দ্র (গুগল ম্যাপস)' : 'Nearby Public Venues & Restroom Access'}
          </h2>
          {errorMsg && (
            <div className="rounded-xl bg-[#FDF2F4] border border-[#F3CCD5] p-3 text-xs text-[#9E3249]">
              {errorMsg}
            </div>
          )}
          {loading ? (
            <div className="rounded-2xl bg-white border border-[#E8E2EE] p-8 text-center text-sm text-[#6B6175]">
              {isBn ? 'অনুসন্ধান চলছে...' : 'Searching nearby venues...'}
            </div>
          ) : places.length === 0 ? (
            <div className="rounded-2xl bg-white border border-[#E8E2EE] p-6 text-center text-xs text-[#6B6175]">
              {isBn
                ? 'অনুসন্ধান শুরু করতে জিপিএস অনুমতি দিন বা এলাকা বেছে নিন। আমরা কোনো ভুয়া ওয়াশরুম তৈরি করি না।'
                : 'Select an area or enable GPS above to search real venues. HERORA never fabricates public washrooms.'}
            </div>
          ) : (
            <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
              {places.map((p) => (
                <div
                  key={p.id}
                  onClick={() => {
                    setSelectedId(p.id);
                    setPlaceName(p.name);
                    setArea(userLocation.label || p.address);
                  }}
                  className={`rounded-2xl bg-white border p-4 space-y-2 cursor-pointer ${
                    selectedId === p.id ? 'border-[#3D6B58] bg-[#F7FBF9]' : 'border-[#E8E2EE]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#1F1A24]">{p.name}</h3>
                    {p.distanceKm !== undefined && (
                      <span className="text-xs font-semibold text-[#3D6B58] tabular-nums">
                        {p.distanceKm} km
                      </span>
                    )}
                  </div>
                  <div className="flex items-start gap-1.5 text-xs text-[#5A5063]">
                    <MapPin className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                    <span>{p.address}</span>
                  </div>
                  <div className="flex flex-wrap gap-3 text-[11px] text-[#4A4252]">
                    <span>
                      Restroom tag: {p.hasRestroom ? 'Reported' : 'Verify on arrival'}
                    </span>
                    <span>
                      Wheelchair access: {p.wheelchairAccessible ? 'Yes' : 'Unverified'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    {p.directionsUri && (
                      <a
                        href={p.directionsUri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg bg-[#3D6B58] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#2F5545]"
                      >
                        <Navigation className="h-3 w-3" />
                        <span>{isBn ? 'দিকনির্দেশনা' : 'Directions'}</span>
                      </a>
                    )}
                    {p.googleMapsUri && (
                      <a
                        href={p.googleMapsUri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-[#6B6175] ml-auto"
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

      {/* Verified Community Cleanliness & Water Log */}
      <div className="grid gap-8 lg:grid-cols-12 pt-4 border-t border-[#E8E2EE]">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[#3D6B58]" />
            <h2 className="font-display text-xl font-semibold text-[#1F1A24]">
              {isBn ? 'কমিউনিটি ওয়াশরুম যাচাই ও রিভিউ' : 'Community Cleanliness & Water Verification Log'}
            </h2>
          </div>

          <div className="space-y-3">
            {washroomReviews.map((rev) => (
              <div key={rev.id} className="rounded-2xl bg-white border border-[#E8E2EE] p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-[#1F1A24]">{rev.placeName}</h3>
                    <div className="text-xs text-[#6B6175]">
                      {rev.area} · Last verified {rev.verifiedAt}
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-1 text-xs font-semibold text-[#3D6B58] tabular-nums">
                    <Star className="h-3.5 w-3.5 fill-current" />
                    <span>{rev.cleanliness}/5</span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-3 text-xs text-[#4A4252]">
                  <span className="inline-flex items-center gap-1">
                    <Droplets className="h-3.5 w-3.5 text-[#3D6B58]" />
                    {rev.waterAvailable ? 'Clean water available' : 'No running water reported'}
                  </span>
                  <span>·</span>
                  <span>{rev.sanitaryBinAvailable ? 'Sanitary bin available' : 'No sanitary bin'}</span>
                  <span>·</span>
                  <span>{rev.womenFriendly ? 'Separate women’s section' : 'Shared access'}</span>
                </div>
                <p className="text-xs text-[#5A5063]">{rev.comment}</p>
              </div>
            ))}
          </div>
        </div>

        <form
          onSubmit={handleSubmitReview}
          className="lg:col-span-5 rounded-2xl bg-[#F5F2F8] border border-[#E8E2EE] p-5 sm:p-6 space-y-4 h-fit"
        >
          <h3 className="font-semibold text-base text-[#1F1A24]">
            {isBn ? 'ওয়াশরুমের অবস্থা শেয়ার করুন' : 'Log a Washroom Verification'}
          </h3>
          {submittedNote && (
            <div className="rounded-xl bg-[#EFF5F1] border border-[#C6DFD0] p-3 text-xs text-[#2F5B48] flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" />
              <span>{isBn ? 'যাচাই তথ্য যুক্ত হয়েছে।' : 'Verification logged with today’s date.'}</span>
            </div>
          )}
          <input
            type="text"
            required
            value={placeName}
            onChange={(e) => setPlaceName(e.target.value)}
            placeholder={isBn ? 'স্থান বা মার্কেটের নাম' : 'Facility or building name'}
            className="w-full rounded-xl border border-[#D8D0E0] bg-white px-3 py-2 text-sm"
          />
          <input
            type="text"
            required
            value={area}
            onChange={(e) => setArea(e.target.value)}
            placeholder={isBn ? 'এলাকা (যেমন: ধানমন্ডি ২৭)' : 'Neighborhood / Area (e.g. Dhanmondi 27)'}
            className="w-full rounded-xl border border-[#D8D0E0] bg-white px-3 py-2 text-sm"
          />
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[#4A4252]">
              {isBn ? 'পরিচ্ছন্নতা রেটিং:' : 'Cleanliness Rating:'}
            </span>
            <select
              value={cleanliness}
              onChange={(e) => setCleanliness(Number(e.target.value) as 1 | 2 | 3 | 4 | 5)}
              className="rounded-lg border border-[#D8D0E0] bg-white px-2.5 py-1"
            >
              <option value={5}>5 / 5 — Very Clean</option>
              <option value={4}>4 / 5 — Clean</option>
              <option value={3}>3 / 5 — Acceptable</option>
              <option value={2}>2 / 5 — Needs Maintenance</option>
              <option value={1}>1 / 5 — Poor</option>
            </select>
          </div>
          <div className="space-y-2 text-xs text-[#3E274B]">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={waterAvailable}
                onChange={(e) => setWaterAvailable(e.target.checked)}
                className="accent-[#6D4C7D]"
              />
              <span>{isBn ? 'পর্যাপ্ত পানি আছে' : 'Running water available'}</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={sanitaryBinAvailable}
                onChange={(e) => setSanitaryBinAvailable(e.target.checked)}
                className="accent-[#6D4C7D]"
              />
              <span>{isBn ? 'স্যানিটারি ডাস্টবিন আছে' : 'Covered sanitary disposal bin available'}</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={womenFriendly}
                onChange={(e) => setWomenFriendly(e.target.checked)}
                className="accent-[#6D4C7D]"
              />
              <span>{isBn ? 'আলাদা নারীদের প্রবেশাধিকার ও তালা' : 'Dedicated women-friendly access & working lock'}</span>
            </label>
          </div>
          <textarea
            rows={2}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder={isBn ? 'ফ্লোর বা প্রবেশ সংক্রান্ত নোট...' : 'Helpful note (e.g. 3rd floor near food court)'}
            className="w-full rounded-xl border border-[#D8D0E0] bg-white px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="w-full rounded-xl bg-[#3D6B58] py-2.5 text-sm font-semibold text-white hover:bg-[#2F5545]"
          >
            {isBn ? 'রিভিউ সংরক্ষণ করুন' : 'Submit Verification'}
          </button>
        </form>
      </div>
      </div>
    </ModuleAtmosphere>
  );
};
