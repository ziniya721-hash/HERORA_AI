import React, { useState } from 'react';
import { Download } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useHerora } from '../context/HeroraContext';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const { language } = useHerora();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex items-center gap-1 rounded-md border border-[#D4C7DF] bg-white px-2.5 py-1 text-xs font-medium text-[#4B3159] hover:bg-[#F5F2F8] whitespace-nowrap shrink-0"
      >
        <Download className="h-3.5 w-3.5" />
        <span>{language === 'bn' ? 'অ্যাপ ইনস্টল' : 'Install App'}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex items-center gap-1 rounded-md border border-[#D4C7DF] bg-white px-2.5 py-1 text-xs font-medium text-[#4B3159] hover:bg-[#F5F2F8] whitespace-nowrap shrink-0"
        >
          <Download className="h-3.5 w-3.5" />
          <span>{language === 'bn' ? 'হোম স্ক্রিনে যোগ করুন' : 'Install on iOS'}</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl border border-[#E8E2EE]">
              <h3 className="font-display text-lg font-semibold text-[#1F1A24]">
                {language === 'bn' ? 'আইফোন / আইপ্যাডে ইনস্টল করুন' : 'Install HERORA on iPhone / iPad'}
              </h3>
              <p className="mt-2 text-sm text-[#4A4252] leading-relaxed">
                {language === 'bn'
                  ? '১. সাফারি ব্রাউজারের নিচে Share বাটনে ট্যাপ করুন।\n২. স্ক্রল করে "Add to Home Screen" নির্বাচন করুন।'
                  : '1. Tap the Share icon in the Safari toolbar.\n2. Scroll down and tap Add to Home Screen.'}
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-4 w-full rounded-xl bg-[#6D4C7D] py-2.5 text-sm font-medium text-white hover:bg-[#5B3D6A]"
              >
                {language === 'bn' ? 'বুঝেছি' : 'Close'}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
