import React, { useState } from 'react';
import {
  Compass,
  Grid,
  HeartHandshake,
  Home,
  LayoutDashboard,
  Mic,
  ShoppingBag,
  X,
} from 'lucide-react';
import { useHerora } from '../context/HeroraContext';
import type { PageId } from '../types';
import { PWAInstallButton } from './PWAInstallButton';

export const Navbar: React.FC = () => {
  const {
    language,
    setLanguage,
    activePage,
    navigate,
    cart,
    setCartOpen,
  } = useHerora();
  const [directoryOpen, setDirectoryOpen] = useState(false);

  const isBn = language === 'bn';
  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleNav = (page: PageId, opts?: { companionMode?: 'text' | 'voice' }) => {
    setDirectoryOpen(false);
    navigate(page, opts);
  };

  const ecosystemGroups: Array<{
    titleEn: string;
    titleBn: string;
    items: Array<{ id: PageId; labelEn: string; labelBn: string; descEn: string; descBn: string }>;
  }> = [
    {
      titleEn: 'Care & Personal Wellness',
      titleBn: 'ব্যক্তিগত যত্ন ও সুস্থতা',
      items: [
        {
          id: 'dashboard',
          labelEn: 'User Dashboard',
          labelBn: 'ব্যক্তিগত ড্যাশবোর্ড',
          descEn: 'Cycle summary, contacts, orders & offline library',
          descBn: 'সাইকেল সারাংশ, যোগাযোগ ও অর্ডার',
        },
        {
          id: 'hercycle',
          labelEn: 'HerCycle Tracker',
          labelBn: 'হারসাইকেল ট্র্যাকার',
          descEn: 'Cycle estimates, calendar & selective reminders',
          descBn: 'পিরিয়ডের আনুমানিক তারিখ ও ক্যালেন্ডার',
        },
        {
          id: 'herlearn',
          labelEn: 'HerLearn Education',
          labelBn: 'হারলার্ন শিক্ষা',
          descEn: 'Bangla & English hygiene guides and myth vs fact',
          descBn: 'বাংলা ও ইংরেজিতে হাইজিন শিক্ষা',
        },
        {
          id: 'heremergency',
          labelEn: 'HerEmergency Support',
          labelBn: 'হারইমার্জেন্সি সহায়তা',
          descEn: 'Trusted contacts, 999, 109 & 16263 shortcuts',
          descBn: 'জরুরি নম্বর ও বিশ্বস্ত যোগাযোগ',
        },
      ],
    },
    {
      titleEn: 'Bangladesh Services & Commerce',
      titleBn: 'বাংলাদেশ সেবা ও মার্কেটপ্লেস',
      items: [
        {
          id: 'hercare',
          labelEn: 'HerCare Marketplace',
          labelBn: 'হারকেয়ার মার্কেটপ্লেস',
          descEn: 'Bangladesh hygiene brands, compare & cart',
          descBn: 'বাংলাদেশের হাইজিন পণ্য ও তুলনা',
        },
        {
          id: 'herpharmacy',
          labelEn: 'HerPharmacy Finder',
          labelBn: 'হারফার্মেসি খুঁজুন',
          descEn: 'Nearby pharmacies via live GPS or area search',
          descBn: 'নিকটস্থ ফার্মেসি ও দিকনির্দেশনা',
        },
        {
          id: 'herwash',
          labelEn: 'HerWash Locator',
          labelBn: 'হারওয়াশ লোকেটর',
          descEn: 'Women-friendly washrooms & cleanliness checks',
          descBn: 'নারীবান্ধব ওয়াশরুম ও পরিচ্ছন্নতা তথ্য',
        },
        {
          id: 'herhealth',
          labelEn: 'HerHealth Directory',
          labelBn: 'হারহেলথ ডিরেক্টরি',
          descEn: 'Hospitals, clinics & gynecology care info',
          descBn: 'হাসপাতাল, ক্লিনিক ও গাইনি তথ্য',
        },
      ],
    },
    {
      titleEn: 'Women-Led Impact & Trust',
      titleBn: 'উদ্যোগ, পরিবেশ ও নিরাপত্তা',
      items: [
        {
          id: 'herbusiness',
          labelEn: 'HerBusiness Dashboard',
          labelBn: 'হারবিজনেস ড্যাশবোর্ড',
          descEn: 'Women-led seller listings, orders & uploads',
          descBn: 'নারী উদ্যোক্তাদের পণ্য ও অর্ডার ব্যবস্থাপনা',
        },
        {
          id: 'circular',
          labelEn: 'Circular Economy',
          labelBn: 'সার্কুলার ইকোনমি',
          descEn: 'Sustainable waste practices & eco options',
          descBn: 'নিরাপদ বর্জ্য ব্যবস্থাপনা ও পরিবেশবান্ধব পণ্য',
        },
        {
          id: 'about',
          labelEn: 'About HERORA',
          labelBn: 'হেরোরা সম্পর্কে',
          descEn: 'Our Bangladesh mission & FemTech roadmap',
          descBn: 'আমাদের লক্ষ্য ও ফেমটেক ভিশন',
        },
        {
          id: 'privacy',
          labelEn: 'Privacy & Safety',
          labelBn: 'গোপনীয়তা ও নিরাপত্তা',
          descEn: 'Local-first storage & consent controls',
          descBn: 'ডেটা সুরক্ষা ও সম্মতি নিয়ন্ত্রণ',
        },
        {
          id: 'contact',
          labelEn: 'Contact & Help',
          labelBn: 'যোগাযোগ ও সহায়তা',
          descEn: 'Support inquiries, FAQ & feedback',
          descBn: 'সহায়তা ফর্ম ও সাধারণ জিজ্ঞাসা',
        },
      ],
    },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#E8E2EE] bg-[#FCFBF9]/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Single clean wordmark */}
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="font-display text-xl font-bold tracking-tight text-[#3E274B] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#6D4C7D] rounded"
          >
            HERORA
          </button>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4A4252]"
          >
            <button
              type="button"
              onClick={() => handleNav('hercare')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activePage === 'hercare'
                  ? 'border-[#6D4C7D] text-[#3E274B] font-semibold'
                  : 'border-transparent hover:text-[#3E274B] hover:border-[#D4C7DF]'
              }`}
            >
              {isBn ? 'মার্কেটপ্লেস' : 'Care Shop'}
            </button>
            <button
              type="button"
              onClick={() => handleNav('herpharmacy')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activePage === 'herpharmacy' || activePage === 'herwash' || activePage === 'herhealth'
                  ? 'border-[#6D4C7D] text-[#3E274B] font-semibold'
                  : 'border-transparent hover:text-[#3E274B] hover:border-[#D4C7DF]'
              }`}
            >
              {isBn ? 'নিকটস্থ সেবা' : 'Nearby Services'}
            </button>
            <button
              type="button"
              onClick={() => handleNav('hercycle')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activePage === 'hercycle'
                  ? 'border-[#6D4C7D] text-[#3E274B] font-semibold'
                  : 'border-transparent hover:text-[#3E274B] hover:border-[#D4C7DF]'
              }`}
            >
              {isBn ? 'হারসাইকেল' : 'HerCycle'}
            </button>
            <button
              type="button"
              onClick={() => handleNav('herlearn')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activePage === 'herlearn'
                  ? 'border-[#6D4C7D] text-[#3E274B] font-semibold'
                  : 'border-transparent hover:text-[#3E274B] hover:border-[#D4C7DF]'
              }`}
            >
              {isBn ? 'হারলার্ন' : 'HerLearn'}
            </button>
            <button
              type="button"
              onClick={() => setDirectoryOpen((v) => !v)}
              aria-expanded={directoryOpen}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                directoryOpen
                  ? 'border-[#6D4C7D] text-[#3E274B] font-semibold'
                  : 'border-transparent hover:text-[#3E274B] hover:border-[#D4C7DF]'
              }`}
            >
              {isBn ? 'সব মডিউল' : 'All Modules'}
            </button>
          </nav>

          {/* Zone 3: 1 primary CTA */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setDirectoryOpen((v) => !v)}
              aria-label="Open ecosystem menu"
              className="md:hidden inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-[#E8E2EE] text-[#3E274B]"
            >
              {directoryOpen ? <X className="h-5 w-5" /> : <Grid className="h-5 w-5" />}
            </button>
            <button
              type="button"
              onClick={() => handleNav('companion', { companionMode: 'voice' })}
              className="inline-flex items-center gap-2 rounded-lg bg-[#6D4C7D] px-4 py-2 text-xs sm:text-sm font-medium text-white hover:bg-[#5B3D6A] transition-colors whitespace-nowrap shrink-0"
            >
              <Mic className="h-4 w-4" />
              <span>{isBn ? 'হেরোরার সাথে কথা' : 'Talk with HERORA'}</span>
            </button>
          </div>
        </div>

        {/* Sub-header Utility Strip (Language, Quick Emergency, Dashboard, Cart, PWA Install) */}
        <div className="border-t border-[#EFEAF4] bg-[#F7F4FA]">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-1.5 sm:px-6 lg:px-8 text-xs">
            <div className="flex items-center gap-2 sm:gap-3 overflow-x-auto no-scrollbar">
              <div className="inline-flex items-center rounded-md bg-white p-0.5 border border-[#E8E2EE] shrink-0">
                <button
                  type="button"
                  onClick={() => setLanguage('en')}
                  className={`px-2 py-0.5 rounded text-xs font-medium transition-colors whitespace-nowrap ${
                    language === 'en' ? 'bg-[#6D4C7D] text-white' : 'text-[#5A5063] hover:text-[#1F1A24]'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage('bn')}
                  className={`px-2 py-0.5 rounded text-xs font-medium transition-colors whitespace-nowrap ${
                    language === 'bn' ? 'bg-[#6D4C7D] text-white' : 'text-[#5A5063] hover:text-[#1F1A24]'
                  }`}
                >
                  বাংলা
                </button>
              </div>
              <button
                type="button"
                onClick={() => handleNav('dashboard')}
                className="inline-flex items-center gap-1.5 text-[#4A4252] hover:text-[#3E274B] font-medium whitespace-nowrap shrink-0"
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                <span>{isBn ? 'ড্যাশবোর্ড' : 'Dashboard'}</span>
              </button>
              <button
                type="button"
                onClick={() => handleNav('herbusiness')}
                className="hidden sm:inline-flex items-center gap-1.5 text-[#4A4252] hover:text-[#3E274B] font-medium whitespace-nowrap shrink-0"
              >
                <span>{isBn ? 'হারবিজনেস' : 'HerBusiness'}</span>
              </button>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <PWAInstallButton />
              <button
                type="button"
                onClick={() => handleNav('heremergency')}
                className="inline-flex items-center gap-1 font-semibold text-[#9E3249] hover:text-[#7D2437] whitespace-nowrap shrink-0"
              >
                <HeartHandshake className="h-3.5 w-3.5" />
                <span>{isBn ? 'জরুরি সহায়তা (৯৯৯)' : 'Emergency (999)'}</span>
              </button>
              <button
                type="button"
                onClick={() => setCartOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-md bg-white px-2.5 py-1 border border-[#E8E2EE] font-medium text-[#3E274B] hover:bg-[#F5F2F8] whitespace-nowrap shrink-0 tabular-nums"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>{isBn ? `ব্যাগ (${totalCartItems})` : `Bag (${totalCartItems})`}</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Full Ecosystem Navigation Drawer */}
      {directoryOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex justify-center items-start pt-16 px-4 pb-20 overflow-y-auto">
          <div className="w-full max-w-5xl rounded-2xl bg-[#FCFBF9] border border-[#E8E2EE] shadow-xl p-6 sm:p-8">
            <div className="flex items-center justify-between border-b border-[#E8E2EE] pb-4 mb-6">
              <div>
                <h2 className="font-display text-xl font-semibold text-[#1F1A24]">
                  {isBn ? 'হেরোরা ইকোসিস্টেম ডিরেক্টরি' : 'HERORA AI Ecosystem Directory'}
                </h2>
                <p className="text-xs text-[#6B6175] mt-0.5">
                  {isBn
                    ? 'একই প্ল্যাটফর্মে পিরিয়ড ট্র্যাকিং, কেনাকাটা, জরুরি সেবা এবং নারী উদ্যোগ'
                    : 'All 15 connected modules organized around your daily hygiene, safety & business needs'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDirectoryOpen(false)}
                className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg border border-[#E8E2EE] text-[#4A4252] hover:bg-[#F5F2F8]"
                aria-label="Close directory"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {ecosystemGroups.map((group) => (
                <div key={group.titleEn} className="space-y-3">
                  <h3 className="text-xs font-semibold tracking-wide text-[#6D4C7D]">
                    {isBn ? group.titleBn : group.titleEn}
                  </h3>
                  <div className="space-y-2">
                    {group.items.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleNav(item.id)}
                        className={`w-full text-left rounded-xl p-3 border transition-colors ${
                          activePage === item.id
                            ? 'bg-[#F5F2F8] border-[#6D4C7D] text-[#3E274B]'
                            : 'bg-white border-[#E8E2EE] hover:border-[#CBBAD8] text-[#1F1A24]'
                        }`}
                      >
                        <div className="text-sm font-semibold">
                          {isBn ? item.labelBn : item.labelEn}
                        </div>
                        <div className="text-xs text-[#6B6175] mt-0.5">
                          {isBn ? item.descBn : item.descEn}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Fixed Thumb Navigation Bar (< 768px, compact height < 10% viewport) */}
      <nav
        aria-label="Mobile quick navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-[#E8E2EE] bg-[#FCFBF9]/95 backdrop-blur-md"
      >
        <div className="grid grid-cols-5 h-14 items-center">
          <button
            type="button"
            onClick={() => handleNav('home')}
            className={`flex flex-col items-center justify-center gap-0.5 h-full text-[11px] font-medium ${
              activePage === 'home' ? 'text-[#6D4C7D]' : 'text-[#6B6175]'
            }`}
          >
            <Home className="h-4 w-4" />
            <span>{isBn ? 'হোম' : 'Home'}</span>
          </button>
          <button
            type="button"
            onClick={() => handleNav('hercare')}
            className={`flex flex-col items-center justify-center gap-0.5 h-full text-[11px] font-medium ${
              activePage === 'hercare' ? 'text-[#6D4C7D]' : 'text-[#6B6175]'
            }`}
          >
            <ShoppingBag className="h-4 w-4" />
            <span>{isBn ? 'শপ' : 'Shop'}</span>
          </button>
          <button
            type="button"
            onClick={() => handleNav('herpharmacy')}
            className={`flex flex-col items-center justify-center gap-0.5 h-full text-[11px] font-medium ${
              activePage === 'herpharmacy' || activePage === 'herwash' || activePage === 'herhealth'
                ? 'text-[#6D4C7D]'
                : 'text-[#6B6175]'
            }`}
          >
            <Compass className="h-4 w-4" />
            <span>{isBn ? 'কাছে' : 'Nearby'}</span>
          </button>
          <button
            type="button"
            onClick={() => handleNav('hercycle')}
            className={`flex flex-col items-center justify-center gap-0.5 h-full text-[11px] font-medium ${
              activePage === 'hercycle' ? 'text-[#6D4C7D]' : 'text-[#6B6175]'
            }`}
          >
            <LayoutDashboard className="h-4 w-4" />
            <span>{isBn ? 'সাইকেল' : 'Cycle'}</span>
          </button>
          <button
            type="button"
            onClick={() => handleNav('companion', { companionMode: 'voice' })}
            className={`flex flex-col items-center justify-center gap-0.5 h-full text-[11px] font-medium ${
              activePage === 'companion' ? 'text-[#6D4C7D]' : 'text-[#6B6175]'
            }`}
          >
            <Mic className="h-4 w-4" />
            <span>{isBn ? 'ভয়েস' : 'AI Voice'}</span>
          </button>
        </div>
      </nav>
    </>
  );
};
