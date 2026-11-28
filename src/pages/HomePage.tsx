import React from 'react';
import {
  ArrowRight,
  BookOpen,
  CalendarHeart,
  Hospital,
  MapPin,
  Mic,
  Recycle,
  ShieldAlert,
  ShoppingBag,
  Sparkles,
  Store,
} from 'lucide-react';
import { Hero3DAura } from '../components/Hero3DAura';
import { LocationSelector } from '../components/LocationSelector';
import { ModuleAtmosphere } from '../components/ModuleAtmosphere';
import { ProductImage } from '../components/ProductImage';
import { useHerora } from '../context/HeroraContext';

export const HomePage: React.FC = () => {
  const { language, navigate, products, sellers, addToCart, setCartOpen, cycleSummary } = useHerora();
  const isBn = language === 'bn';

  const curatedProducts = products.slice(0, 4);

  const eightModules = [
    {
      id: 'hercycle' as const,
      icon: CalendarHeart,
      name: 'HerCycle',
      titleBn: 'হারসাইকেল',
      descEn: 'Private on-device period tracking, calendar estimates & local reminders.',
      descBn: 'ব্যক্তিগত পিরিয়ড ট্র্যাকিং, ক্যালেন্ডার ও লোকাল রিমাইন্ডার।',
      tint: 'bg-[#FDF0F3] text-[#9E3249] border-[#F3CCD5]',
    },
    {
      id: 'hercare' as const,
      icon: ShoppingBag,
      name: 'HerCare Marketplace',
      titleBn: 'হারকেয়ার মার্কেটপ্লেস',
      descEn: 'Verified sanitary pads, eco hygiene & women-led products in BDT.',
      descBn: 'বাংলাদেশি ব্র্যান্ড ও নারী উদ্যোক্তাদের হাইজিন পণ্যের মার্কেটপ্লেস।',
      tint: 'bg-[#F5EEF9] text-[#6D4C7D] border-[#E2D8EB]',
    },
    {
      id: 'herbusiness' as const,
      icon: Store,
      name: 'HerBusiness Launchpad',
      titleBn: 'হারবিজনেস লঞ্চপ্যাড',
      descEn: 'Register your women-led storefront, add products & reach customers.',
      descBn: 'নারী উদ্যোক্তা ব্যবসা নিবন্ধন, পণ্য যুক্ত করা ও ক্রেতাদের সাথে সংযোগ।',
      tint: 'bg-[#EAF4EE] text-[#2F5B48] border-[#C6DFD0]',
    },
    {
      id: 'heremergency' as const,
      icon: ShieldAlert,
      name: 'HerEmergency',
      titleBn: 'হারইমার্জেন্সি',
      descEn: 'Trusted circle, SOS SMS/call shortcuts & Bangladesh 999 / 109 / 16263.',
      descBn: 'বিশ্বস্ত জরুরি যোগাযোগ ও বাংলাদেশের ৯৯৯ / ১০৯ / ১৬২৬৩ সহায়তা।',
      tint: 'bg-[#FDF0F3] text-[#9E3249] border-[#F3CCD5]',
    },
    {
      id: 'herlearn' as const,
      icon: BookOpen,
      name: 'HerLearn',
      titleBn: 'হারলার্ন',
      descEn: 'Bangla & English hygiene education, myth vs fact & offline guides.',
      descBn: 'বাংলা ও ইংরেজিতে হাইজিন শিক্ষা এবং অফলাইন গাইড।',
      tint: 'bg-[#FAF6EE] text-[#7A543E] border-[#EADBC8]',
    },
    {
      id: 'herpharmacy' as const,
      icon: MapPin,
      name: 'HerPharmacy',
      titleBn: 'হারফার্মেসি',
      descEn: 'Live Google Maps discovery of nearby pharmacies across Bangladesh.',
      descBn: 'নিকটস্থ ফার্মেসি ও দিকনির্দেশনা (গুগল ম্যাপস)।',
      tint: 'bg-[#F5EEF9] text-[#6D4C7D] border-[#E2D8EB]',
    },
    {
      id: 'herwash' as const,
      icon: Recycle,
      name: 'HerWash & Eco Care',
      titleBn: 'হারওয়াশ ও ইকো কেয়ার',
      descEn: 'Women-friendly washroom checks, clean water ratings & waste tips.',
      descBn: 'নারীবান্ধব ওয়াশরুম তথ্য ও নিরাপদ বর্জ্য ব্যবস্থাপনা।',
      tint: 'bg-[#EAF4EE] text-[#2F5B48] border-[#C6DFD0]',
    },
    {
      id: 'companion' as const,
      icon: Mic,
      name: 'HERORA Companion AI',
      titleBn: 'হেরোরা এআই সহায়ক',
      descEn: 'Two-way Bangla & English Gemini voice and text wellness guide.',
      descBn: 'বাংলা ও ইংরেজিতে দ্বিমুখী জেমিনি ভয়েস ও টেক্সট সহায়ক।',
      tint: 'bg-[#3E274B] text-white border-[#3E274B]',
    },
  ];

  const scrollToFeatures = () => {
    const el = document.getElementById('herora-features-grid');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <ModuleAtmosphere variant="aura">
      <div className="space-y-16 pb-20">
        {/* 3D AI Aura Hero Section */}
        <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8 lg:pt-12">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6 rounded-3xl glass-lavender p-7 sm:p-10">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#6D4C7D]">
                <Sparkles className="h-4 w-4" />
                <span>
                  {isBn
                    ? 'বাংলাদেশ-কেন্দ্রিক ফেমটেক ইকোসিস্টেম · বাংলা ও ইংরেজি'
                    : 'HERORA AI Ecosystem · Bangladesh FemTech Platform'}
                </span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-[#1F1A24] leading-[1.14] [text-wrap:balance]">
                {isBn
                  ? 'স্মার্ট হাইজিন। নিরাপদ জীবন। শক্তিশালী নারী-নেতৃত্বাধীন উদ্যোগ।'
                  : 'Smarter Hygiene. Safer Lives. Stronger Women-led Businesses.'}
              </h1>

              <p className="text-base text-[#4A4252] leading-relaxed max-w-xl">
                {isBn
                  ? 'হাইজিন শিক্ষা, বিশ্বস্ত পণ্য, ব্যক্তিগত যত্ন এবং নারী উদ্যোক্তাদের ব্যবসার সুযোগের জন্য আপনার বুদ্ধিমান সঙ্গী।'
                  : 'Your intelligent companion for hygiene education, product discovery, personal care tools, and women-led business opportunities.'}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => navigate('dashboard')}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#6D4C7D] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-[#6D4C7D]/20 hover:bg-[#5B3D6A] transition-colors whitespace-nowrap"
                >
                  <span>{isBn ? 'হেরোরা দেখুন' : 'Explore HERORA'}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={scrollToFeatures}
                  className="inline-flex items-center gap-2 rounded-xl bg-white/90 border border-[#D8D0E0] px-5 py-3 text-sm font-medium text-[#3E274B] hover:border-[#6D4C7D] transition-colors whitespace-nowrap"
                >
                  <span>{isBn ? 'ফিচারগুলো জানুন' : 'Discover Our Features'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('companion', { companionMode: 'voice' })}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#EFF5F1] border border-[#C6DFD0] px-4 py-3 text-sm font-medium text-[#2F5B48] hover:bg-[#E2EFE7] transition-colors whitespace-nowrap"
                >
                  <Mic className="h-4 w-4" />
                  <span>{isBn ? 'ভয়েস এআই' : 'Voice AI'}</span>
                </button>
              </div>

              {cycleSummary.configured && cycleSummary.daysRemaining !== null && (
                <button
                  type="button"
                  onClick={() => navigate('hercycle')}
                  className="w-fit inline-flex items-center gap-2 rounded-xl bg-white/75 border border-[#E6DCEF] px-3.5 py-2 text-xs text-[#3E274B] hover:border-[#6D4C7D]"
                >
                  <CalendarHeart className="h-3.5 w-3.5 text-[#9E3249]" />
                  <span className="tabular-nums">
                    {isBn
                      ? `HerCycle আনুমানিক পরবর্তী তারিখ: ${cycleSummary.daysRemaining} দিন`
                      : `HerCycle Estimate: ${cycleSummary.daysRemaining} day(s) remaining (On-device)`}
                  </span>
                </button>
              )}
            </div>

            <div className="lg:col-span-6">
              <Hero3DAura />
            </div>
          </div>
        </section>

        {/* Connected 8-Module Ecosystem Grid */}
        <section id="herora-features-grid" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1F1A24]">
                {isBn ? 'একটি সংযুক্ত ইকোসিস্টেম — ৮টি মূল মডিউল' : 'Explore Our Connected Ecosystem'}
              </h2>
              <p className="text-sm text-[#5A5063] mt-1">
                {isBn
                  ? 'হাইজিন শিক্ষা, সাইকেল ট্র্যাকিং, কেনাকাটা, জরুরি নিরাপত্তা ও নারী ব্যবসা—সব একসাথে।'
                  : 'Move naturally between hygiene care, real local maps, Gemini voice AI, and women-led commerce.'}
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {eightModules.map((mod) => {
              const Icon = mod.icon;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() =>
                    mod.id === 'companion'
                      ? navigate('companion', { companionMode: 'voice' })
                      : navigate(mod.id)
                  }
                  className="group text-left rounded-2xl glass-card card-3d-hover p-5 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border ${mod.tint}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-[#1F1A24] group-hover:text-[#6D4C7D] transition-colors">
                        {isBn ? mod.titleBn : mod.name}
                      </h3>
                      <p className="mt-1 text-xs text-[#5A5063] leading-relaxed">
                        {isBn ? mod.descBn : mod.descEn}
                      </p>
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-1 text-xs font-semibold text-[#6D4C7D]">
                    <span>{isBn ? 'খুলুন' : 'Open module'}</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* HerCare Live Product Showcase (with real packaging photography) */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1F1A24]">
                {isBn ? 'বাংলাদেশের পরিচিত হাইজিন পণ্য' : 'Trusted Hygiene Essentials in Bangladesh'}
              </h2>
              <p className="text-sm text-[#5A5063] mt-1">
                {isBn
                  ? 'আসল পণ্যের ছবি, টাকা (BDT) মূল্য এবং সহজ বিবরণসহ মার্কেটপ্লেস।'
                  : 'Genuine product photography, transparent BDT pricing, and women-led brand listings.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('hercare')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6D4C7D] hover:underline"
            >
              <span>{isBn ? 'সম্পূর্ণ মার্কেটপ্লেস' : 'Explore HerCare Marketplace'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {curatedProducts.map((product) => (
              <div
                key={product.id}
                className="flex flex-col justify-between rounded-2xl glass-card card-3d-hover overflow-hidden"
              >
                <div>
                  <div
                    onClick={() => navigate('hercare', { productId: product.id })}
                    className="border-b border-[#EFEAF4] cursor-pointer"
                  >
                    <ProductImage
                      src={product.imageUrl}
                      alt={isBn ? product.nameBn : product.name}
                      brand={product.brand}
                      packSize={product.packSize}
                      isDemo={product.isDemo}
                      isBn={isBn}
                    />
                  </div>

                  <div className="p-4 space-y-1.5">
                    <div className="text-xs text-[#6B6175]">
                      {product.brand} · {product.packSize}
                    </div>
                    <h3
                      onClick={() => navigate('hercare', { productId: product.id })}
                      className="text-sm font-semibold text-[#1F1A24] cursor-pointer hover:text-[#6D4C7D] line-clamp-2"
                    >
                      {isBn ? product.nameBn : product.name}
                    </h3>
                    <div className="text-base font-bold text-[#3E274B] tabular-nums">
                      ৳{product.priceBdt}
                    </div>
                  </div>
                </div>

                <div className="px-4 pb-4 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      addToCart(product.id, 1);
                      setCartOpen(true);
                    }}
                    className="flex-1 rounded-xl bg-[#6D4C7D] py-2 text-xs font-semibold text-white hover:bg-[#5B3D6A] transition-colors"
                  >
                    {isBn ? 'ব্যাগে যোগ করুন' : 'Add to Bag'}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('hercare', { productId: product.id })}
                    className="rounded-xl border border-[#E8E2EE] bg-white px-3 py-2 text-xs font-medium text-[#3E274B] hover:bg-[#F5F2F8]"
                  >
                    {isBn ? 'বিস্তারিত' : 'Details'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Nearby Services Discovery Section */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl glass-lavender p-6 sm:p-8 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1F1A24]">
                  {isBn ? 'আপনার কাছাকাছি জরুরি সেবা খুঁজুন' : 'Discover Essential Services Near You'}
                </h2>
                <p className="text-sm text-[#4A4252] mt-1">
                  {isBn
                    ? 'অনুমতি সাপেক্ষে জিপিএস ব্যবহার করুন অথবা বাংলাদেশের যেকোনো এলাকা বেছে নিন।'
                    : 'Use consented GPS location or choose any area across Bangladesh with live Google Maps.'}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => navigate('herpharmacy')}
                  className="inline-flex items-center gap-2 rounded-xl bg-white border border-[#D8D0E0] px-4 py-2.5 text-xs sm:text-sm font-medium text-[#3E274B] hover:border-[#6D4C7D]"
                >
                  <Store className="h-4 w-4 text-[#6D4C7D]" />
                  <span>{isBn ? 'নিকটস্থ ফার্মেসি' : 'Pharmacies'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('herwash')}
                  className="inline-flex items-center gap-2 rounded-xl bg-white border border-[#D8D0E0] px-4 py-2.5 text-xs sm:text-sm font-medium text-[#3E274B] hover:border-[#6D4C7D]"
                >
                  <MapPin className="h-4 w-4 text-[#3D6B58]" />
                  <span>{isBn ? 'নারীদের ওয়াশরুম' : 'Washrooms'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('herhealth')}
                  className="inline-flex items-center gap-2 rounded-xl bg-white border border-[#D8D0E0] px-4 py-2.5 text-xs sm:text-sm font-medium text-[#3E274B] hover:border-[#6D4C7D]"
                >
                  <Hospital className="h-4 w-4 text-[#9E3249]" />
                  <span>{isBn ? 'হাসপাতাল ও স্বাস্থ্যকেন্দ্র' : 'Hospitals'}</span>
                </button>
              </div>
            </div>

            <LocationSelector compact onSearchManualText={() => navigate('herpharmacy')} />
          </div>
        </section>

        {/* HerBusiness Launchpad Spotlight + Voice Companion */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-3xl glass-card overflow-hidden grid sm:grid-cols-2">
              <div className="p-7 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[#2F5B48]">
                    {isBn ? 'নারী উদ্যোক্তাদের লঞ্চপ্যাড' : 'HerBusiness Growth Launchpad'}
                  </div>
                  <h3 className="font-display text-2xl font-semibold text-[#1F1A24]">
                    {isBn ? 'আপনার ব্যবসা সবার সামনে তুলে ধরুন' : 'Your Business Deserves to Be Seen.'}
                  </h3>
                  <p className="text-sm text-[#4A4252] leading-relaxed">
                    {isBn
                      ? 'আপনার উদ্যোগ নিবন্ধন করুন, পণ্যের ছবি যোগ করুন এবং সরাসরি HerCare মার্কেটপ্লেসে ক্রেতাদের কাছে পৌঁছান।'
                      : 'Launch your business, showcase your hygiene or wellness products, and connect with customers through HERORA.'}
                  </p>
                  <div className="text-xs font-medium text-[#6D4C7D] tabular-nums">
                    {sellers.length} {isBn ? 'টি নিবন্ধিত নারী উদ্যোগ' : 'women-led business profile(s) registered'}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => navigate('herbusiness')}
                    className="rounded-xl bg-[#3D6B58] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#2F5545]"
                  >
                    {isBn ? 'ব্যবসা শুরু করুন' : 'Start Your Business'}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('circular')}
                    className="rounded-xl border border-[#D8D0E0] bg-white px-4 py-2.5 text-xs font-medium text-[#3E274B] hover:bg-[#F5F2F8]"
                  >
                    {isBn ? 'সার্কুলার ইকোনমি' : 'Circular Care'}
                  </button>
                </div>
              </div>
              <div className="min-h-[220px] bg-[#F5F2F8]">
                <img
                  src="/src/assets/images/herbusiness_artisan_workshop_1795864109986.jpg"
                  alt="Bangladeshi woman entrepreneur organizing sustainable hygiene pouches in her workshop"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

            <div className="rounded-3xl bg-gradient-to-br from-[#EAF4EE] via-[#F4F8F5] to-[#F5EEF9] border border-[#C6DFD0] p-7 sm:p-9 flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <div className="text-xs font-semibold text-[#2F5B48]">
                  {isBn ? 'জেমিনি-চালিত দ্বিমুখী ভয়েস ও টেক্সট এআই' : 'HERORA Companion · Bangla & English Voice'}
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1F1A24]">
                  {isBn
                    ? 'বাংলা বা ইংরেজিতে HERORA Companion-এর সাথে কথা বলুন'
                    : 'Ask questions by voice or text in Bangla and English'}
                </h2>
                <p className="text-sm text-[#3C4B44] leading-relaxed">
                  {isBn
                    ? 'প্যাড বা কাপের পার্থক্য জানুন, পিরিয়ড হাইজিন নিয়ে প্রশ্ন করুন অথবা জরুরি সেবার দিকনির্দেশনা পান—সহজ কথায়।'
                    : 'Get calm, non-judgmental educational answers on menstrual hygiene, product comparisons, and local care options.'}
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => navigate('companion', { companionMode: 'voice' })}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#2F5B48] px-5 py-3 text-sm font-semibold text-white hover:bg-[#244738] transition-colors"
                >
                  <Mic className="h-4 w-4" />
                  <span>{isBn ? 'ভয়েস চ্যাট শুরু করুন' : 'Start Voice Conversation'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('companion', { companionMode: 'text' })}
                  className="inline-flex items-center gap-2 rounded-xl bg-white border border-[#C6DFD0] px-5 py-3 text-sm font-medium text-[#2F5B48] hover:bg-[#F7FBF9] transition-colors"
                >
                  <span>{isBn ? 'লিখে প্রশ্ন করুন' : 'Open Text Chat'}</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </ModuleAtmosphere>
  );
};
