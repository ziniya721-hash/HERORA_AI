import React, { useState } from 'react';
import { CheckCircle2, Leaf, Recycle, Trash2 } from 'lucide-react';
import { useHerora } from '../context/HeroraContext';

export const CircularEconomyPage: React.FC = () => {
  const { language, navigate, submitInquiry } = useHerora();
  const isBn = language === 'bn';

  const [orgName, setOrgName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [area, setArea] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handlePartnerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orgName.trim() || !message.trim()) return;
    await submitInquiry({
      id: `CIR-${Date.now().toString().slice(-5)}`,
      createdAt: new Date().toISOString(),
      targetName: 'HERORA Circular Economy Desk',
      senderName: orgName.trim(),
      senderPhone: contactPhone.trim() || 'Not provided',
      message: `Area: ${area || 'BD'} — ${message.trim()}`,
      type: 'circular-partner',
    });
    setOrgName('');
    setContactPhone('');
    setArea('');
    setMessage('');
    setSubmitted(true);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-10 pb-24">
      <div className="grid gap-6 lg:grid-cols-12 lg:items-center border-b border-[#E8E2EE] pb-6">
        <div className="lg:col-span-7 space-y-3">
          <h1 className="font-display text-3xl font-semibold text-[#1F1A24]">
            {isBn ? 'সার্কুলার ইকোনমি ও নিরাপদ বর্জ্য ব্যবস্থাপনা' : 'Circular Economy & Responsible Hygiene Waste'}
          </h1>
          <p className="text-sm text-[#5A5063] leading-relaxed">
            {isBn
              ? 'ডিসপোজেবল প্যাড কখনোই টয়লেটে ফ্লাশ বা খোলা জায়গায় পোড়াবেন না। টেকসই বিকল্প, নিরাপদ নিষ্পত্তি ও প্রাতিষ্ঠানিক উদ্যোগ সম্পর্কে জানুন।'
              : 'Practical guidance for Bangladesh households, schools, and offices on reducing menstrual plastic waste, safe disposal habits, and connecting verified collection partners.'}
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() => navigate('hercare')}
              className="rounded-xl bg-[#3D6B58] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#2F5545]"
            >
              {isBn ? 'টেকসই পণ্য দেখুন (কাপ ও কাপড়ের প্যাড)' : 'Explore Cups & Reusable Pads'}
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 h-56 overflow-hidden rounded-2xl border border-[#E8E2EE] bg-[#EFF5F1]">
          <img
            src="/src/assets/images/circular_eco_cotton_1795864109963.jpg"
            alt="Organic unbleached cotton cloth, bamboo fibers, and kraft packaging"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        </div>
      </div>

      {/* 3 Practical Sustainability Pillars */}
      <div className="grid gap-5 md:grid-cols-3">
        <div className="rounded-2xl bg-white border border-[#E8E2EE] p-6 space-y-2.5">
          <Trash2 className="h-6 w-6 text-[#9E3249]" />
          <h2 className="text-base font-semibold text-[#1F1A24]">
            {isBn ? '১. নিরাপদ প্যাড নিষ্পত্তি' : '01. Safe Disposal Habits'}
          </h2>
          <p className="text-xs text-[#5A5063] leading-relaxed">
            {isBn
              ? 'ব্যবহৃত প্যাড কাগজে মুড়িয়ে ঢাকনাযুক্ত ডাস্টবিনে ফেলুন। কখনোই কমোড, ড্রেন বা খোলা জায়গায় পোড়াবেন না—এতে নর্দমা জ্যাম ও বিষাক্ত ধোঁয়া সৃষ্টি হয়।'
              : 'Wrap used disposable pads in paper and place them in a covered bin. Never flush pads down toilets or burn plastic-backed pads in open air.'}
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-[#E8E2EE] p-6 space-y-2.5">
          <Leaf className="h-6 w-6 text-[#3D6B58]" />
          <h2 className="text-base font-semibold text-[#1F1A24]">
            {isBn ? '২. টেকসই ও পুনঃব্যবহারযোগ্য বিকল্প' : '02. Reusable & Low-Waste Care'}
          </h2>
          <p className="text-xs text-[#5A5063] leading-relaxed">
            {isBn
              ? 'একটি মেডিকেল-গ্রেড সিলিকন কাপ বা ৪–৬টি ধোয়া কাপড়ের প্যাড কয়েক বছরে শত শত প্লাস্টিক প্যাডের বর্জ্য কমাতে পারে।'
              : 'One medical-grade silicone menstrual cup or a bundle of washable cotton cloth pads can replace hundreds of single-use plastic pads over several years.'}
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-[#E8E2EE] p-6 space-y-2.5">
          <Recycle className="h-6 w-6 text-[#6D4C7D]" />
          <h2 className="text-base font-semibold text-[#1F1A24]">
            {isBn ? '৩. প্রাতিষ্ঠানিক ও ক্যাম্পাস প্রোগ্রাম' : '03. Institutional & Campus Programs'}
          </h2>
          <p className="text-xs text-[#5A5063] leading-relaxed">
            {isBn
              ? 'স্কুল, বিশ্ববিদ্যালয় ও কর্মক্ষেত্রে আলাদা স্যানিটারি বিন এবং পরিচ্ছন্নতা কর্মীদের জন্য নিরাপদ হ্যান্ডলিং ব্যবস্থা স্থাপনে গুরুত্ব দিন।'
              : 'Universities, RMG factories, and offices can dramatically improve attendance by installing covered pedal bins and reliable soap-and-water stations.'}
          </p>
        </div>
      </div>

      {/* Honest Collection Partner Directory Notice + Partner Application */}
      <div className="grid gap-8 lg:grid-cols-12 pt-4 border-t border-[#E8E2EE]">
        <div className="lg:col-span-6 space-y-3">
          <h2 className="font-display text-xl font-semibold text-[#1F1A24]">
            {isBn ? 'যাচাইকৃত বর্জ্য ও রিসাইক্লিং পার্টনার ডিরেক্টরি' : 'Collection & Recycling Partner Status'}
          </h2>
          <div className="rounded-2xl bg-[#F5F2F8] border border-[#E8E2EE] p-5 space-y-2 text-xs text-[#4A4252]">
            <div className="font-semibold text-[#3E274B]">
              {isBn ? 'স্বচ্ছতা নীতি (কোনো ভুয়া পার্টনার দাবি নেই)' : 'Verification Commitment'}
            </div>
            <p className="leading-relaxed">
              {isBn
                ? 'বাংলাদেশে প্রাতিষ্ঠানিক স্যানিটারি বর্জ্য রিসাইক্লিং এখনো সীমিত ও অঞ্চলভেদে ভিন্ন। HERORA যাচাই ছাড়া কোনো ভুয়া রিসাইক্লিং প্ল্যান্ট বা সংগ্রহ সেবার দাবি করে না।'
                : 'Municipal menstrual waste processing in Bangladesh varies by city corporation. HERORA only lists recycling or collection services once formally verified with local partners.'}
            </p>
          </div>
        </div>

        <form
          onSubmit={handlePartnerSubmit}
          className="lg:col-span-6 rounded-2xl bg-white border border-[#E8E2EE] p-6 space-y-3"
        >
          <h3 className="font-semibold text-base text-[#1F1A24]">
            {isBn ? 'সাসটেইনেবিলিটি বা কালেকশন পার্টনার হিসেবে যুক্ত হন' : 'Register an Institutional Program or Collection Partner'}
          </h3>
          {submitted && (
            <div className="rounded-xl bg-[#EFF5F1] border border-[#C6DFD0] p-3 text-xs text-[#2F5B48] flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" />
              <span>Submission recorded for verification review.</span>
            </div>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type="text"
              required
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
              placeholder="Organization / Campus / NGO Name"
              className="rounded-xl border border-[#D8D0E0] px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={area}
              onChange={(e) => setArea(e.target.value)}
              placeholder="City / District"
              className="rounded-xl border border-[#D8D0E0] px-3 py-2 text-sm"
            />
          </div>
          <input
            type="tel"
            value={contactPhone}
            onChange={(e) => setContactPhone(e.target.value)}
            placeholder="Contact Phone or Email"
            className="w-full rounded-xl border border-[#D8D0E0] px-3 py-2 text-sm"
          />
          <textarea
            rows={2}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Describe your disposal, bin, or reusable hygiene initiative..."
            className="w-full rounded-xl border border-[#D8D0E0] px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="rounded-xl bg-[#3D6B58] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#2F5545]"
          >
            {isBn ? 'যাচাইয়ের জন্য পাঠান' : 'Submit Partner Details'}
          </button>
        </form>
      </div>
    </div>
  );
};
