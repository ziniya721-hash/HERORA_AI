import React from 'react';
import { useHerora } from '../context/HeroraContext';
import type { PageId } from '../types';

export const Footer: React.FC = () => {
  const { language, navigate } = useHerora();
  const isBn = language === 'bn';

  const links: Array<{ id: PageId; labelEn: string; labelBn: string }> = [
    { id: 'about', labelEn: 'About HERORA', labelBn: 'হেরোরা সম্পর্কে' },
    { id: 'hercare', labelEn: 'HerCare Marketplace', labelBn: 'হারকেয়ার মার্কেটপ্লেস' },
    { id: 'herpharmacy', labelEn: 'HerPharmacy', labelBn: 'হারফার্মেসি' },
    { id: 'herwash', labelEn: 'HerWash Locator', labelBn: 'হারওয়াশ' },
    { id: 'herbusiness', labelEn: 'HerBusiness', labelBn: 'হারবিজনেস' },
    { id: 'circular', labelEn: 'Circular Economy', labelBn: 'সার্কুলার ইকোনমি' },
    { id: 'privacy', labelEn: 'Privacy & Safety', labelBn: 'গোপনীয়তা ও নিরাপত্তা' },
    { id: 'contact', labelEn: 'Contact & Help', labelBn: 'যোগাযোগ ও সহায়তা' },
  ];

  return (
    <footer className="border-t border-[#E8E2EE] bg-[#F7F4FA] pb-20 md:pb-10">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-5 space-y-2.5">
            <div className="font-display text-xl font-bold text-[#3E274B]">HERORA AI</div>
            <p className="text-xs font-medium text-[#6D4C7D]">
              {isBn
                ? 'স্মার্ট হাইজিন। নিরাপদ জীবন। শক্তিশালী নারী উদ্যোগ।'
                : 'Smarter Hygiene. Safer Lives. Stronger Women-led Businesses.'}
            </p>
            <p className="text-xs text-[#5A5063] leading-relaxed max-w-sm">
              {isBn
                ? 'বাংলাদেশের জন্য নির্মিত এআই-চালিত নারী স্বাস্থ্য, পরিচ্ছন্নতা শিক্ষা, মার্কেটপ্লেস ও স্থানীয় সেবা প্ল্যাটফর্ম।'
                : 'Bangladesh-first FemTech ecosystem connecting menstrual wellness, trusted hygiene literacy, BDT commerce, and women-led enterprises.'}
            </p>
          </div>

          <div className="md:col-span-4 space-y-2.5">
            <h3 className="text-xs font-semibold tracking-wide text-[#3E274B]">
              {isBn ? 'ইকোসিস্টেম লিংক' : 'Ecosystem Navigation'}
            </h3>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
              {links.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className="text-left text-[#5A5063] hover:text-[#3E274B] hover:underline"
                >
                  {isBn ? item.labelBn : item.labelEn}
                </button>
              ))}
            </div>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <h3 className="text-xs font-semibold tracking-wide text-[#9E3249]">
              {isBn ? 'বাংলাদেশ জরুরি নম্বর' : 'Bangladesh Emergency Helplines'}
            </h3>
            <div className="text-xs text-[#4A4252] space-y-1 tabular-nums">
              <div>
                <a href="tel:999" className="font-semibold text-[#9E3249] hover:underline">
                  999
                </a>{' '}
                · {isBn ? 'জাতীয় জরুরি সেবা' : 'National Emergency'}
              </div>
              <div>
                <a href="tel:109" className="font-semibold text-[#9E3249] hover:underline">
                  109
                </a>{' '}
                · {isBn ? 'নারী ও শিশু হেল্পলাইন' : 'Women & Children Helpline'}
              </div>
              <div>
                <a href="tel:16263" className="font-semibold text-[#9E3249] hover:underline">
                  16263
                </a>{' '}
                · {isBn ? 'স্বাস্থ্য বাতায়ন (DGHS)' : 'Shastho Batayon (DGHS)'}
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-[#E4DCEB] pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[11px] text-[#6B6175]">
          <p>
            {isBn
              ? 'HERORA AI শিক্ষামূলক ও সহায়ক তথ্য প্রদান করে; এটি নিবন্ধিত চিকিৎসকের বিকল্প নয়।'
              : 'HERORA AI provides educational wellness information and is not a substitute for professional medical diagnosis.'}
          </p>
          <p>
            Map features powered by Google Maps Platform ·{' '}
            <a
              href="https://maps.google.com/help/terms_maps/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-[#3E274B]"
            >
              Google Maps Terms
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
};
