import React, { useState } from 'react';
import { LocateFixed, MapPin, RefreshCw, Search } from 'lucide-react';
import { BANGLADESH_AREAS, type BangladeshArea } from '../data/bangladeshData';
import { useHerora } from '../context/HeroraContext';

interface LocationSelectorProps {
  onSearchManualText?: (areaQuery: string) => void;
  compact?: boolean;
}

export const LocationSelector: React.FC<LocationSelectorProps> = ({
  onSearchManualText,
  compact = false,
}) => {
  const { language, userLocation } = useHerora();
  const isBn = language === 'bn';
  const [customArea, setCustomArea] = useState('');

  const handleSelectArea = (area: BangladeshArea) => {
    userLocation.selectManualArea(area);
    onSearchManualText?.(`${area.name}, ${area.city}, Bangladesh`);
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customArea.trim()) return;
    onSearchManualText?.(`${customArea.trim()}, Bangladesh`);
  };

  return (
    <div className={`rounded-2xl bg-white border border-[#E8E2EE] ${compact ? 'p-4' : 'p-5 sm:p-6'} space-y-4`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-[#1F1A24]">
            <MapPin className="h-4 w-4 text-[#6D4C7D]" />
            <span>
              {userLocation.mode === 'gps'
                ? isBn
                  ? 'আপনার বর্তমান জিপিএস অবস্থান সক্রিয়'
                  : `Using GPS Location (${userLocation.coords?.lat.toFixed(4)}, ${userLocation.coords?.lng.toFixed(4)})`
                : userLocation.mode === 'manual'
                ? isBn
                  ? `নির্বাচিত এলাকা: ${userLocation.label}`
                  : `Selected Area: ${userLocation.label}`
                : isBn
                ? 'অবস্থান নির্বাচন করুন (অনুমতি ছাড়া লোকেশন নেওয়া হয় না)'
                : 'Choose Your Location (GPS is only accessed when you click)'}
            </span>
          </div>
          <p className="text-xs text-[#6B6175] mt-1">
            {isBn
              ? 'কাছাকাছি ফার্মেসি, ওয়াশরুম এবং স্বাস্থ্যকেন্দ্রের দূরত্ব হিসাব করতে অবস্থান অনুমতি দিন অথবা এলাকা বেছে নিন।'
              : 'Grant browser GPS permission for exact distance calculation, or manually select any Bangladesh neighborhood below.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={userLocation.requestGpsLocation}
            disabled={userLocation.isLocating}
            className="inline-flex items-center gap-2 rounded-xl bg-[#6D4C7D] px-4 py-2.5 text-xs sm:text-sm font-medium text-white hover:bg-[#5B3D6A] disabled:opacity-60 transition-colors whitespace-nowrap"
          >
            <LocateFixed className="h-4 w-4" />
            <span>
              {userLocation.isLocating
                ? isBn
                  ? 'অবস্থান খুঁজছে...'
                  : 'Locating...'
                : userLocation.mode === 'gps'
                ? isBn
                  ? 'লোকেশন রিফ্রেশ'
                  : 'Refresh GPS'
                : isBn
                ? 'আমার বর্তমান অবস্থান ব্যবহার করুন'
                : 'Use My Current Location'}
            </span>
          </button>
          {userLocation.mode !== 'none' && (
            <button
              type="button"
              onClick={userLocation.clearLocation}
              title="Reset location"
              className="inline-flex items-center justify-center rounded-xl border border-[#E8E2EE] p-2.5 text-[#4A4252] hover:bg-[#F5F2F8]"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {userLocation.error && (
        <div className="rounded-xl bg-[#FDF2F4] border border-[#F3CCD5] px-3.5 py-2.5 text-xs text-[#9E3249]">
          {userLocation.error}
        </div>
      )}

      {/* Manual Bangladesh Area Quick Selector + Text Search */}
      <div className="space-y-2.5 pt-2 border-t border-[#EFEAF4]">
        <div className="text-xs font-medium text-[#4A4252]">
          {isBn ? 'অথবা ম্যানুয়ালি বাংলাদেশের এলাকা নির্বাচন করুন:' : 'Or select a Bangladesh area manually:'}
        </div>
        <div className="flex flex-wrap gap-2">
          {BANGLADESH_AREAS.slice(0, compact ? 6 : 12).map((area) => {
            const active = userLocation.label === `${area.name}, ${area.city}`;
            return (
              <button
                key={area.id}
                type="button"
                onClick={() => handleSelectArea(area)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors ${
                  active
                    ? 'bg-[#6D4C7D] border-[#6D4C7D] text-white'
                    : 'bg-[#F7F4FA] border-[#E8E2EE] text-[#3E274B] hover:border-[#CBBAD8]'
                }`}
              >
                {isBn ? `${area.nameBn} (${area.city})` : `${area.name}, ${area.city}`}
              </button>
            );
          })}
        </div>

        {onSearchManualText && (
          <form onSubmit={handleCustomSubmit} className="flex gap-2 pt-1">
            <div className="relative flex-1">
              <Search className="h-4 w-4 text-[#83788E] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={customArea}
                onChange={(e) => setCustomArea(e.target.value)}
                placeholder={
                  isBn
                    ? 'যেকোনো এলাকা বা শহরের নাম লিখুন (যেমন: বসুন্ধরা, চট্টগ্রাম, সিলেট)'
                    : 'Search any neighborhood or city in Bangladesh (e.g. Bashundhara, Narayanganj)'
                }
                className="w-full rounded-xl border border-[#D8D0E0] bg-white pl-9 pr-3 py-2 text-xs sm:text-sm focus:border-[#6D4C7D] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl border border-[#6D4C7D] px-4 py-2 text-xs sm:text-sm font-medium text-[#6D4C7D] hover:bg-[#F5F2F8] whitespace-nowrap"
            >
              {isBn ? 'খুঁজুন' : 'Search Area'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
