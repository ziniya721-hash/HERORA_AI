import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { useHerora } from '../context/HeroraContext';

export const OfflineBanner: React.FC = () => {
  const isOnline = useOnlineStatus();
  const { language } = useHerora();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="bg-[#FDF4E7] border-b border-[#EBD3AD] px-4 py-2 text-xs text-[#6B4A1B]"
    >
      <div className="mx-auto max-w-7xl flex items-center justify-center gap-2 text-center">
        <WifiOff className="h-3.5 w-3.5 shrink-0" />
        <span>
          {language === 'bn'
            ? 'অফলাইন মোড সক্রিয় — আপনার সেভ করা সাইকেল তথ্য, জরুরি নম্বর ও ডাউনলোড করা গাইড অফলাইনে কাজ করবে। AI ও লাইভ ম্যাপের জন্য ইন্টারনেট প্রয়োজন।'
            : 'Offline Mode — Saved HerCycle records, trusted emergency contacts, and downloaded HerLearn guides remain available. Gemini AI and live Maps require internet.'}
        </span>
      </div>
    </div>
  );
};
