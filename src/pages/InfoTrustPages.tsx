import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useHerora } from '../context/HeroraContext';
import { BD_EMERGENCY_HELPLINES } from '../data/bangladeshData';
import type { SellerInquiry } from '../types';

export const AboutPage: React.FC = () => {
  const { language, navigate } = useHerora();
  const isBn = language === 'bn';

  const pillars = [
    {
      titleEn: 'Dignified Hygiene Access in Bangladesh',
      titleBn: 'বাংলাদেশে মর্যাদাপূর্ণ স্বাস্থ্যসেবা ও পণ্য প্রাপ্তি',
      descEn:
        'Connects users with transparent Bangladesh-market BDT product literacy (Senora, Joya, Freedom, Whisper, Sirona, Senopad), pharmacy discovery, and women-friendly washroom checks.',
      descBn:
        'বাংলাদেশের পরিচিত হাইজিন ব্র্যান্ড, টাকার মূল্যতালিকা, নিকটস্থ ফার্মেসি এবং নারীবান্ধব ওয়াশরুম তথ্য এক প্ল্যাটফর্মে যুক্ত করা হয়েছে।',
    },
    {
      titleEn: 'Privacy-First Menstrual Intelligence',
      titleBn: 'গোপনীয়তানির্ভর পিরিয়ড ট্র্যাকিং',
      descEn:
        'HerCycle dates, history logs, and trusted emergency contacts stay stored locally on your own device unless you explicitly choose to send a pre-reviewed SMS reminder.',
      descBn:
        'হারসাইকেলের তারিখ ও বিশ্বস্ত মানুষের নম্বর শুধুমাত্র আপনার ডিভাইসে সংরক্ষিত থাকে। আপনার সম্মতি ছাড়া কোনো বার্তা পাঠানো হয় না।',
    },
    {
      titleEn: 'Bilingual Gemini AI Voice & Text Companion',
      titleBn: 'বাংলা ও ইংরেজি AI ভয়েস ও টেক্সট সহায়ক',
      descEn:
        'Provides empathetic, medically cautious menstrual and hygiene education in Bangla and English without diagnosing conditions or inventing clinical claims.',
      descBn:
        'বাংলা ও ইংরেজিতে সহানুভূতিশীল ও বিজ্ঞানসম্মত হাইজিন পরামর্শ দেয় এবং প্রয়োজনে চিকিৎসক বা ১৬২৬৩-এ যোগাযোগের পরামর্শ দেয়।',
    },
    {
      titleEn: 'Women-Led Commerce & Circular Sustainability',
      titleBn: 'নারী উদ্যোক্তা ও পরিবেশবান্ধব উদ্যোগ',
      descEn:
        'Empowers local women-led hygiene makers through HerBusiness seller onboarding and supports safe waste disposal and reusable alternatives.',
      descBn:
        'স্থানীয় নারী-নেতৃত্বাধীন উদ্যোগগুলোকে পণ্যের তালিকা তৈরিতে সাহায্য করে এবং নিরাপদ বর্জ্য ব্যবস্থাপনা ও পরিবেশবান্ধব বিকল্পকে উৎসাহিত করে।',
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-12">
      <section className="grid gap-8 lg:grid-cols-12 items-center">
        <div className="lg:col-span-7 space-y-4">
          <p className="text-xs font-semibold tracking-wide text-[#6D4C7D]">
            {isBn ? 'হেরোরা এআই সম্পর্কে' : 'About HERORA AI'}
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#1F1A24] leading-tight">
            {isBn
              ? 'স্মার্ট হাইজিন। নিরাপদ জীবন। শক্তিশালী নারী উদ্যোগ।'
              : 'Smarter Hygiene. Safer Lives. Stronger Women-led Businesses.'}
          </h1>
          <p className="text-base text-[#4A4252] leading-relaxed">
            {isBn
              ? 'হেরোরা এআই (HERORA AI) বাংলাদেশের বাস্তবতা ও প্রয়োজনকে কেন্দ্র করে নির্মিত একটি সমন্বিত ফেমটেক ইকোসিস্টেম—যেখানে পিরিয়ড ট্র্যাকিং, বাংলা ও ইংরেজি শিক্ষা, বাংলাদেশি হাইজিন মার্কেটপ্লেস, জরুরি সহায়তা এবং নারী উদ্যোক্তাদের প্ল্যাটফর্ম একসাথে কাজ করে।'
              : 'HERORA AI is an integrated FemTech ecosystem built first for Bangladesh—connecting personal cycle awareness, Bangla & English hygiene education, local BDT product discovery, nearby pharmacy and washroom mapping, emergency shortcuts, and women-led hygiene commerce.'}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('hercare')}
              className="inline-flex items-center gap-2 rounded-xl bg-[#6D4C7D] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#5B3D6A]"
            >
              <span>{isBn ? 'মার্কেটপ্লেস দেখুন' : 'Explore HerCare'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => navigate('privacy')}
              className="inline-flex items-center gap-2 rounded-xl border border-[#D8D0E0] bg-white px-5 py-2.5 text-sm font-medium text-[#3E274B] hover:bg-[#F5F2F8]"
            >
              <span>{isBn ? 'গোপনীয়তা ও নিরাপত্তা' : 'Privacy & Safety'}</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="overflow-hidden rounded-2xl border border-[#E8E2EE] bg-white">
            <img
              src="/src/assets/images/herbusiness_artisan_workshop_1795864109986.jpg"
              alt="Women-led textile and hygiene workshop in Bangladesh"
              className="h-72 w-full object-cover"
            />
            <div className="p-4 text-xs text-[#5A5063]">
              {isBn
                ? 'বাংলাদেশকে কেন্দ্র করে নির্মিত এবং বিশ্বব্যাপী সম্প্রসারণযোগ্য ডিজিটাল স্বাস্থ্য ও নারী উদ্যোগ প্ল্যাটফর্ম।'
                : 'Built around Bangladesh daily realities with an architecture designed to scale across emerging FemTech markets.'}
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-5 md:grid-cols-2">
        {pillars.map((pillar) => (
          <div
            key={pillar.titleEn}
            className="rounded-2xl bg-white border border-[#E8E2EE] p-6 space-y-2"
          >
            <h2 className="font-display text-xl font-semibold text-[#1F1A24]">
              {isBn ? pillar.titleBn : pillar.titleEn}
            </h2>
            <p className="text-sm text-[#5A5063] leading-relaxed">
              {isBn ? pillar.descBn : pillar.descEn}
            </p>
          </div>
        ))}
      </section>
    </div>
  );
};

export const ContactHelpPage: React.FC = () => {
  const { language, submitInquiry, inquiries } = useHerora();
  const isBn = language === 'bn';

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [topic, setTopic] = useState('General Question');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sentId, setSentId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number>(0);

  const faqs = [
    {
      qEn: 'Are HerCare product listings real online store deliveries right now?',
      qBn: 'হারকেয়ার মার্কেটপ্লেসের অর্ডার কি এখনই বাস্তব ডেলিভারি ও পেমেন্ট নেয়?',
      aEn: 'Initial catalogue items reflect reference Bangladesh retail prices (BDT) for comparison and demonstration. Women-led sellers can add live listings via HerBusiness, and checkout currently records Demo Orders without processing real money.',
      aBn: 'বর্তমান ক্যাটালগে বাংলাদেশের বাজারমূল্য অনুযায়ী রেফারেন্স পণ্য ও নারী উদ্যোক্তাদের ডেমো তালিকা রয়েছে। চেকআউটটি একটি ডেমো অর্ডার ফ্লো—এতে কোনো বাস্তব পেমেন্ট কাটা হয় না।',
    },
    {
      qEn: 'Where is my HerCycle period and trusted contact data stored?',
      qBn: 'আমার পিরিয়ডের তারিখ ও বিশ্বস্ত মানুষের নম্বর কোথায় সংরক্ষিত হয়?',
      aEn: 'All HerCycle logs, cycle predictions, and trusted emergency contacts are saved strictly in localStorage on your own browser/device. You can wipe them anytime on the Privacy & Safety page.',
      aBn: 'আপনার পিরিয়ডের তারিখ, ইতিহাস এবং বিশ্বস্ত মানুষের নম্বর শুধুমাত্র আপনার নিজের ডিভাইসের লোকাল স্টোরেজে থাকে। গোপনীয়তা পাতা থেকে যেকোনো সময় সব মুছে ফেলতে পারেন।',
    },
    {
      qEn: 'How does nearby pharmacy and washroom search work without GPS?',
      qBn: 'জিপিএস অনুমতি না দিলে কীভাবে নিকটস্থ ফার্মেসি বা ওয়াশরুম খুঁজব?',
      aEn: 'Location sharing is completely optional. You can pick any Bangladesh area (such as Dhanmondi, Gulshan, Mirpur, Chattogram, Sylhet) manually to search via Google Places or inspect directions.',
      aBn: 'জিপিএস ব্যবহার সম্পূর্ণ ঐচ্ছিক। আপনি ম্যানুয়ালি ধানমন্ডি, গুলশান, মিরপুর, চট্টগ্রাম বা সিলেটের মতো যেকোনো এলাকা বেছে নিয়ে অনুসন্ধান করতে পারেন।',
    },
    {
      qEn: 'Is HERORA Companion a replacement for a doctor?',
      qBn: 'হেরোরা এআই সহায়ক কি ডাক্তারের বিকল্প?',
      aEn: 'No. HERORA Companion provides educational hygiene and cycle literacy powered by Google Gemini. For severe pain, heavy bleeding, or medical diagnosis, consult a registered doctor or call 16263 (Shastho Batayon).',
      aBn: 'না। হেরোরা এআই শুধুমাত্র স্বাস্থ্য শিক্ষা ও সাধারণ তথ্য দেয়। তীব্র ব্যথা, অতিরিক্ত রক্তক্ষরণ বা চিকিৎসার জন্য নিবন্ধিত ডাক্তারের কাছে যান বা ১৬২৬৩-এ কল করুন।',
    },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim() || !phone.trim() || !message.trim()) {
      setError(
        isBn
          ? 'অনুগ্রহ করে নাম, যোগাযোগের নম্বর এবং আপনার বার্তা লিখুন।'
          : 'Please provide your name, contact phone/email, and message.'
      );
      return;
    }

    setSubmitting(true);
    const id = `INQ-${Date.now().toString().slice(-6)}`;
    const inquiry: SellerInquiry = {
      id,
      createdAt: new Date().toISOString(),
      targetName: `HERORA Support (${topic})`,
      senderName: name.trim(),
      senderPhone: phone.trim(),
      message: message.trim(),
      type: 'support-contact',
    };

    await submitInquiry(inquiry);
    setSentId(id);
    setName('');
    setPhone('');
    setMessage('');
    setSubmitting(false);
  };

  const recentSupport = inquiries.filter((i) => i.type === 'support-contact').slice(0, 4);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      <div className="space-y-2 border-b border-[#E8E2EE] pb-6">
        <p className="text-xs font-semibold tracking-wide text-[#6D4C7D]">
          {isBn ? 'সহায়তা ও মতামত' : 'Support & Questions'}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1F1A24]">
          {isBn ? 'যোগাযোগ ও সহায়তা কেন্দ্র' : 'Contact & Help Center'}
        </h1>
        <p className="text-sm text-[#5A5063] max-w-2xl">
          {isBn
            ? 'প্ল্যাটফর্ম ব্যবহার, নারী উদ্যোক্তা অংশীদারিত্ব বা মতামত জানাতে নিচের ফর্ম ব্যবহার করুন।'
            : 'Send feedback, ask about women-led seller onboarding, or review common questions below.'}
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Support Form */}
        <section className="lg:col-span-6 rounded-2xl bg-white border border-[#E8E2EE] p-6 space-y-4">
          <div className="flex items-center gap-2 text-lg font-display font-semibold text-[#1F1A24]">
            <Mail className="h-5 w-5 text-[#6D4C7D]" />
            <h2>{isBn ? 'সহায়তা বার্তা পাঠান' : 'Send a Support Message'}</h2>
          </div>

          {sentId && (
            <div className="rounded-xl bg-[#EFF5F1] border border-[#C6DFD0] p-3.5 text-xs text-[#2F5B48] flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
              <span>
                {isBn
                  ? `আপনার বার্তা (${sentId}) সংরক্ষিত হয়েছে। এটি ডেমো সার্ভার স্টোরে জমা হয়েছে।`
                  : `Message saved under reference ${sentId}. Inquiries are stored in the local platform store for review.`}
              </span>
            </div>
          )}

          {error && (
            <div className="rounded-xl bg-[#FDF2F4] border border-[#F3CCD5] p-3 text-xs text-[#9E3249]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-[#4A4252] mb-1">
                {isBn ? 'আপনার নাম' : 'Your Name'}
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={isBn ? 'আপনার পূর্ণ নাম' : 'Full name'}
                className="w-full rounded-xl border border-[#D8D0E0] px-3.5 py-2.5 text-sm focus:border-[#6D4C7D] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A4252] mb-1">
                {isBn ? 'মোবাইল নম্বর বা ইমেইল' : 'Phone Number or Email'}
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="017XXXXXXXX / name@example.com"
                className="w-full rounded-xl border border-[#D8D0E0] px-3.5 py-2.5 text-sm focus:border-[#6D4C7D] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A4252] mb-1">
                {isBn ? 'বিষয়' : 'Topic'}
              </label>
              <select
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full rounded-xl border border-[#D8D0E0] bg-white px-3.5 py-2.5 text-sm focus:border-[#6D4C7D] focus:outline-none"
              >
                <option value="General Question">
                  {isBn ? 'সাধারণ জিজ্ঞাসা' : 'General Question'}
                </option>
                <option value="HerBusiness Seller Onboarding">
                  {isBn ? 'নারী উদ্যোক্তা অংশীদারিত্ব' : 'Women-Led Seller Onboarding'}
                </option>
                <option value="Washroom or Pharmacy Update">
                  {isBn ? 'ওয়াশরুম বা ফার্মেসি তথ্য হালনাগাদ' : 'Washroom or Pharmacy Update'}
                </option>
                <option value="Privacy & Safety Feedback">
                  {isBn ? 'গোপনীয়তা ও নিরাপত্তা মতামত' : 'Privacy & Safety Feedback'}
                </option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A4252] mb-1">
                {isBn ? 'বার্তা' : 'Message'}
              </label>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={
                  isBn ? 'আপনার প্রশ্ন বা মতামত বিস্তারিত লিখুন...' : 'Write your question or feedback...'
                }
                className="w-full rounded-xl border border-[#D8D0E0] px-3.5 py-2.5 text-sm focus:border-[#6D4C7D] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-[#6D4C7D] py-3 text-sm font-semibold text-white hover:bg-[#5B3D6A] disabled:opacity-60 transition-colors"
            >
              {submitting
                ? isBn
                  ? 'পাঠানো হচ্ছে...'
                  : 'Submitting...'
                : isBn
                ? 'বার্তা পাঠান'
                : 'Submit Message'}
            </button>
          </form>

          {recentSupport.length > 0 && (
            <div className="border-t border-[#EFEAF4] pt-4 space-y-2">
              <h3 className="text-xs font-semibold text-[#5A5063]">
                {isBn ? 'সাম্প্রতিক জমা দেওয়া বার্তা' : 'Recent Submitted Inquiries'}
              </h3>
              {recentSupport.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl bg-[#FCFBF9] border border-[#E8E2EE] p-3 text-xs space-y-0.5"
                >
                  <div className="font-semibold text-[#1F1A24]">
                    {item.targetName} · {item.senderName}
                  </div>
                  <p className="text-[#5A5063]">{item.message}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* FAQ + Emergency Helplines */}
        <div className="lg:col-span-6 space-y-6">
          <section className="rounded-2xl bg-white border border-[#E8E2EE] p-6 space-y-3">
            <div className="flex items-center gap-2 text-lg font-display font-semibold text-[#1F1A24] pb-1">
              <HelpCircle className="h-5 w-5 text-[#6D4C7D]" />
              <h2>{isBn ? 'সাধারণ জিজ্ঞাসা (FAQ)' : 'Frequently Asked Questions'}</h2>
            </div>

            <div className="divide-y divide-[#EFEAF4]">
              {faqs.map((faq, idx) => {
                const open = openFaq === idx;
                return (
                  <div key={faq.qEn} className="py-3">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(open ? -1 : idx)}
                      className="w-full flex items-center justify-between gap-3 text-left text-sm font-semibold text-[#1F1A24]"
                    >
                      <span>{isBn ? faq.qBn : faq.qEn}</span>
                      {open ? (
                        <ChevronUp className="h-4 w-4 text-[#6D4C7D] shrink-0" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-[#6B6175] shrink-0" />
                      )}
                    </button>
                    {open && (
                      <p className="mt-2 text-xs text-[#5A5063] leading-relaxed">
                        {isBn ? faq.aBn : faq.aEn}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          <section className="rounded-2xl bg-[#FDF2F4] border border-[#F3CCD5] p-6 space-y-3">
            <h2 className="font-display text-lg font-semibold text-[#7D2437]">
              {isBn ? 'বাংলাদেশ জরুরি হেল্পলাইন (তাৎক্ষণিক কল)' : 'Verified Bangladesh Helplines'}
            </h2>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {BD_EMERGENCY_HELPLINES.map((line) => (
                <a
                  key={line.id}
                  href={`tel:${line.number}`}
                  className="rounded-xl bg-white border border-[#F3CCD5] p-3 flex items-center justify-between hover:bg-[#FFF9FA] transition-colors"
                >
                  <div>
                    <div className="text-xs font-semibold text-[#1F1A24]">
                      {isBn ? line.nameBn : line.nameEn}
                    </div>
                    <div className="text-sm font-bold text-[#9E3249] tabular-nums mt-0.5">
                      {line.number}
                    </div>
                  </div>
                  <Phone className="h-4 w-4 text-[#9E3249] shrink-0" />
                </a>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export const PrivacySafetyPage: React.FC = () => {
  const { language, wipeAllLocalPrivateData, userLocation } = useHerora();
  const isBn = language === 'bn';

  const [confirmWipe, setConfirmWipe] = useState(false);
  const [wipedNotice, setWipedNotice] = useState(false);

  const handleConfirmWipe = () => {
    wipeAllLocalPrivateData();
    userLocation.clearLocation();
    setConfirmWipe(false);
    setWipedNotice(true);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="border-b border-[#E8E2EE] pb-6 space-y-2">
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#3D6B58]">
          <ShieldCheck className="h-4 w-4" />
          <span>{isBn ? 'নিরাপত্তা ও ডেটা স্বচ্ছতা' : 'Privacy & Safety Architecture'}</span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1F1A24]">
          {isBn ? 'গোপনীয়তা, সম্মতি ও সুরক্ষা নীতি' : 'Privacy, Consent & Safety Controls'}
        </h1>
        <p className="text-sm text-[#5A5063] max-w-2xl">
          {isBn
            ? 'হেরোরা এআই আপনার ব্যক্তিগত পিরিয়ড ও জরুরি তথ্য সম্পূর্ণভাবে আপনার নিয়ন্ত্রণে রাখে। কোন তথ্য কোথায় থাকে তা নিচে স্পষ্টভাবে দেখানো হয়েছে।'
            : 'HERORA AI is designed with local-first privacy. Below is an honest, transparent breakdown of what stays on your device versus what uses backend or third-party APIs.'}
        </p>
      </div>

      {/* Data Transparency Grid */}
      <div className="grid gap-5 md:grid-cols-3">
        <div className="rounded-2xl bg-white border border-[#E8E2EE] p-5 space-y-2.5">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#2F5B48]">
            <Lock className="h-4 w-4" />
            <span>{isBn ? 'শুধুমাত্র ডিভাইসে সংরক্ষিত' : 'Device-Only (localStorage)'}</span>
          </div>
          <ul className="text-xs text-[#5A5063] space-y-1.5 list-disc pl-4">
            <li>{isBn ? 'হারসাইকেল পিরিয়ডের তারিখ ও লগ' : 'HerCycle period dates & cycle history'}</li>
            <li>{isBn ? 'সর্বোচ্চ ৩ জন বিশ্বস্ত মানুষের নম্বর' : 'Trusted emergency contacts (up to 3)'}</li>
            <li>{isBn ? 'কেয়ার ব্যাগ এবং অফলাইন সেভ করা গাইড' : 'Care Bag items & offline bookmarked guides'}</li>
            <li>{isBn ? 'ভাষা পছন্দ (বাংলা / ইংরেজি)' : 'Language preference (Bangla / English)'}</li>
          </ul>
        </div>

        <div className="rounded-2xl bg-white border border-[#E8E2EE] p-5 space-y-2.5">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#3E274B]">
            <ShieldCheck className="h-4 w-4" />
            <span>{isBn ? 'প্ল্যাটফর্ম ডেমো স্টোর' : 'Demo Server Store'}</span>
          </div>
          <ul className="text-xs text-[#5A5063] space-y-1.5 list-disc pl-4">
            <li>{isBn ? 'হারবিজনেস নারী উদ্যোক্তার নিবন্ধন ও পণ্য' : 'HerBusiness seller registrations & product listings'}</li>
            <li>{isBn ? 'ডেমো অর্ডার ও সাপোর্ট বার্তা' : 'Demo checkout orders & support inquiries'}</li>
            <li>{isBn ? 'কমিউনিটি ওয়াশরুম পরিচ্ছন্নতা রিভিউ' : 'Community washroom cleanliness reviews'}</li>
          </ul>
        </div>

        <div className="rounded-2xl bg-white border border-[#E8E2EE] p-5 space-y-2.5">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#6D4C7D]">
            <AlertTriangle className="h-4 w-4" />
            <span>{isBn ? 'ঐচ্ছিক বাহ্যিক এপিআই সেবা' : 'Optional External Services'}</span>
          </div>
          <ul className="text-xs text-[#5A5063] space-y-1.5 list-disc pl-4">
            <li>
              {isBn
                ? 'ব্রাউজার জিপিএস: শুধুমাত্র আপনি ক্লিক করলে ব্যবহৃত হয়।'
                : 'Browser GPS: requested only on click; never saved persistently on servers.'}
            </li>
            <li>
              {isBn
                ? 'গুগল ম্যাপস ও প্লেসেস: মানচিত্র ও নিকটস্থ ফার্মেসি/হাসপাতাল খুঁজতে।'
                : 'Google Maps Platform: interactive map & live Places search (subject to Google Privacy Policy & End User Terms; never used for AI model training).'}
            </li>
            <li>
              {isBn
                ? 'গুগল জেমিনি এআই: শুধুমাত্র হেরোরা কম্প্যানিয়ন চ্যাট ও ভয়েসে।'
                : 'Google Gemini API: used server-side for HERORA Companion chat & two-way voice.'}
            </li>
          </ul>
        </div>
      </div>

      {/* Selective Sharing & Medical Disclaimer */}
      <section className="rounded-2xl bg-[#F5F2F8] border border-[#E8E2EE] p-6 space-y-3">
        <h2 className="font-display text-lg font-semibold text-[#1F1A24]">
          {isBn ? 'সম্মতিভিত্তিক রিমাইন্ডার ও স্বাস্থ্য সতর্কতা' : 'Explicit Consent & Medical Boundaries'}
        </h2>
        <p className="text-xs sm:text-sm text-[#4A4252] leading-relaxed">
          {isBn
            ? 'হেরোরা কখনোই স্বয়ংক্রিয়ভাবে ব্যাকগ্রাউন্ডে কারো কাছে এসএমএস বা আপনার অবস্থান পাঠায় না। আপনি নিজে প্রাপক বেছে নিয়ে বার্তাটি দেখে সম্মতি দিলে তবেই আপনার ফোনের এসএমএস বা কল অ্যাপ খোলে। এছাড়াও, হারসাইকেল ও এআই সহায়ক কোনো চিকিৎসা রোগ নির্ণয় প্রদান করে না।'
            : 'HERORA never sends background SMS messages or shares your cycle status automatically. Period reminders and emergency messages open your device dialer or SMS composer only after you select recipients, review the exact message text, and confirm consent. HerCycle estimates and HERORA Companion guidance are strictly educational and not medical diagnoses.'}
        </p>
      </section>

      {/* Local Data Wipe Control */}
      <section className="rounded-2xl bg-white border border-[#F3CCD5] p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-lg font-semibold text-[#9E3249]">
              {isBn ? 'ডিভাইসের সমস্ত ব্যক্তিগত তথ্য মুছে ফেলুন' : 'Delete All Local Private Data'}
            </h2>
            <p className="text-xs text-[#5A5063]">
              {isBn
                ? 'এটি আপনার ডিভাইস থেকে সাইকেল লগ, বিশ্বস্ত যোগাযোগ, ব্যাগের পণ্য, সেভ করা গাইড ও নির্বাচিত অবস্থান তাৎক্ষণিকভাবে মুছে ফেলবে।'
                : 'Immediately clears HerCycle dates/history, trusted contacts, Care Bag, bookmarked offline articles, and active location state from this device.'}
            </p>
          </div>

          {!confirmWipe && (
            <button
              type="button"
              onClick={() => {
                setWipedNotice(false);
                setConfirmWipe(true);
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-[#9E3249] px-4 py-2.5 text-xs font-semibold text-[#9E3249] hover:bg-[#FDF2F4] shrink-0"
            >
              <Trash2 className="h-4 w-4" />
              <span>{isBn ? 'সব ব্যক্তিগত তথ্য মুছুন' : 'Erase Local Data'}</span>
            </button>
          )}
        </div>

        {confirmWipe && (
          <div className="rounded-xl bg-[#FDF2F4] border border-[#F3CCD5] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs font-medium text-[#7D2437]">
              {isBn
                ? 'আপনি কি নিশ্চিত? এই ডিভাইসের সংরক্ষিত সাইকেল ও যোগাযোগের তথ্য পুনরুদ্ধার করা যাবে না।'
                : 'Are you sure? Device-stored HerCycle logs and trusted contacts cannot be recovered once cleared.'}
            </p>
            <div className="flex gap-2 shrink-0">
              <button
                type="button"
                onClick={handleConfirmWipe}
                className="rounded-lg bg-[#9E3249] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#7D2437]"
              >
                {isBn ? 'হ্যাঁ, মুছে ফেলুন' : 'Yes, Delete Everything'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmWipe(false)}
                className="rounded-lg border border-[#D8D0E0] bg-white px-3.5 py-2 text-xs font-medium text-[#3E274B]"
              >
                {isBn ? 'বাতিল' : 'Cancel'}
              </button>
            </div>
          </div>
        )}

        {wipedNotice && (
          <div className="rounded-xl bg-[#EFF5F1] border border-[#C6DFD0] p-3.5 text-xs text-[#2F5B48] flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>
              {isBn
                ? 'আপনার ডিভাইসের সমস্ত ব্যক্তিগত তথ্য সফলভাবে মুছে ফেলা হয়েছে।'
                : 'All local private cycle records, trusted contacts, and saved preferences on this device have been erased.'}
            </span>
          </div>
        )}
      </section>
    </div>
  );
};
