import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarHeart,
  CheckCircle2,
  Edit2,
  ExternalLink,
  Lock,
  MapPin,
  MessageSquare,
  Phone,
  Plus,
  Send,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { ModuleAtmosphere } from '../components/ModuleAtmosphere';
import { useHerora } from '../context/HeroraContext';
import { BD_EMERGENCY_HELPLINES } from '../data/bangladeshData';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import type { TrustedContact } from '../types';

function formatDialNumber(countryCode: string, phone: string): string {
  const cleanPhone = phone.trim().replace(/\s+/g, '');
  if (!cleanPhone) return '';
  if (cleanPhone.startsWith('+')) return cleanPhone;
  if (countryCode === '+880' && cleanPhone.startsWith('0')) {
    return `+880${cleanPhone.slice(1)}`;
  }
  return `${countryCode}${cleanPhone}`;
}

export const HerEmergencyPage: React.FC = () => {
  const {
    language,
    trustedContacts,
    upsertContact,
    removeContact,
    emergencySettings,
    updateEmergencySettings,
    cycleSummary,
    cycleSettings,
    updateCycleSettings,
    userLocation,
    navigate,
  } = useHerora();
  const isOnline = useOnlineStatus();
  const isBn = language === 'bn';

  // Trusted contact form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [relation, setRelation] = useState('Mother');
  const [countryCode, setCountryCode] = useState('+880');
  const [phone, setPhone] = useState('');
  const [note, setNote] = useState('');
  const [isEmergencyActive, setIsEmergencyActive] = useState(true);
  const [allowCallShortcut, setAllowCallShortcut] = useState(true);
  const [allowSmsShortcut, setAllowSmsShortcut] = useState(true);

  // Multi-step SOS Modal state
  const [sosModalOpen, setSosModalOpen] = useState(false);
  const [sosMessageDraft, setSosMessageDraft] = useState(emergencySettings.defaultEmergencyMessage);
  const [sosIncludeLocation, setSosIncludeLocation] = useState(false);
  const [sosFinalConfirmed, setSosFinalConfirmed] = useState(false);
  const [sosReadyStage, setSosReadyStage] = useState(false);

  // Selective Period Reminder Sharing state (inside HerEmergency Settings)
  const [shareTopic, setShareTopic] = useState<TrustedContact['reminderTopic']>('expected-soon');
  const [customShareMessage, setCustomShareMessage] = useState('');
  const [shareConsentChecked, setShareConsentChecked] = useState(false);

  const activeEmergencyContacts = useMemo(
    () => trustedContacts.filter((c) => c.isEmergencyActive),
    [trustedContacts]
  );

  const selectedShareContact = useMemo(
    () => trustedContacts.find((c) => c.id === cycleSettings.selectedShareContactId) || null,
    [trustedContacts, cycleSettings.selectedShareContactId]
  );

  const startEdit = (c: TrustedContact) => {
    setEditingId(c.id);
    setName(c.name);
    setRelation(c.relation);
    setCountryCode(c.countryCode || '+880');
    setPhone(c.phone);
    setNote(c.note || '');
    setIsEmergencyActive(c.isEmergencyActive);
    setAllowCallShortcut(c.allowCallShortcut);
    setAllowSmsShortcut(c.allowSmsShortcut);
  };

  const resetContactForm = () => {
    setEditingId(null);
    setName('');
    setRelation('Mother');
    setCountryCode('+880');
    setPhone('');
    setNote('');
    setIsEmergencyActive(true);
    setAllowCallShortcut(true);
    setAllowSmsShortcut(true);
  };

  const handleSaveContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;

    const existing = trustedContacts.find((c) => c.id === editingId);
    const contact: TrustedContact = {
      id: existing ? existing.id : `CON-${Date.now().toString().slice(-6)}`,
      name: name.trim(),
      relation: relation.trim() || 'Trusted Contact',
      countryCode: countryCode || '+880',
      phone: phone.trim(),
      note: note.trim() || undefined,
      isEmergencyActive,
      allowCallShortcut,
      allowSmsShortcut,
      receivePeriodReminder: existing ? existing.receivePeriodReminder : false,
      reminderTiming: existing ? existing.reminderTiming : '1-day-before',
      reminderTopic: existing ? existing.reminderTopic : 'expected-soon',
      customMessage: existing ? existing.customMessage : '',
    };

    upsertContact(contact);
    resetContactForm();
  };

  const openSosModal = () => {
    setSosMessageDraft(emergencySettings.defaultEmergencyMessage);
    const useLocByDefault = emergencySettings.allowLocationInSosDefault;
    setSosIncludeLocation(useLocByDefault);
    if (useLocByDefault && !userLocation.coords) {
      userLocation.requestGpsLocation();
    }
    setSosFinalConfirmed(false);
    setSosReadyStage(false);
    setSosModalOpen(true);
  };

  const toggleSosLocation = (checked: boolean) => {
    setSosIncludeLocation(checked);
    if (checked && !userLocation.coords) {
      userLocation.requestGpsLocation();
    }
  };

  const fullSosText = useMemo(() => {
    const base = sosMessageDraft.trim() || emergencySettings.defaultEmergencyMessage;
    if (sosIncludeLocation && userLocation.coords) {
      return `${base} Location: https://maps.google.com/?q=${userLocation.coords.lat.toFixed(
        5
      )},${userLocation.coords.lng.toFixed(5)}`;
    }
    return base;
  }, [sosMessageDraft, emergencySettings.defaultEmergencyMessage, sosIncludeLocation, userLocation.coords]);

  const buildSmsDraftUri = (dial: string, body: string) =>
    `sms:${encodeURIComponent(dial)}?body=${encodeURIComponent(body)}`;

  const selectedPeriodReminderMessage = useMemo(() => {
    const estText = cycleSummary.estimatedNextDate
      ? ` (estimated around ${cycleSummary.estimatedNextDate})`
      : '';
    if (shareTopic === 'started-today') {
      return isBn
        ? 'আপনার বিশ্বস্ত পরিচিতির নির্বাচিত রিমাইন্ডার: আমার আজ পিরিয়ড শুরু হয়েছে। বিষয়টি জানিয়ে রাখলাম।'
        : 'A reminder selected by your trusted contact has been shared with you: My period has started today.';
    }
    if (shareTopic === 'approaching-prep') {
      return isBn
        ? `আপনার বিশ্বস্ত পরিচিতির নির্বাচিত রিমাইন্ডার: আমার পরবর্তী পিরিয়ডের সময় কাছাকাছি${estText}। হাইজিন সামগ্রী বা সহায়তার প্রয়োজন হতে পারে।`
        : `A reminder selected by your trusted contact has been shared with you: My expected period window is approaching${estText}. I may appreciate support or essentials nearby.`;
    }
    if (shareTopic === 'custom' && customShareMessage.trim()) {
      return customShareMessage.trim();
    }
    return isBn
      ? `আপনার বিশ্বস্ত পরিচিতির নির্বাচিত রিমাইন্ডার: শীঘ্রই পিরিয়ড শুরু হতে পারে${estText}। পাশে থাকার জন্য ধন্যবাদ।`
      : `A reminder selected by your trusted contact has been shared with you: My period is expected soon${estText}. Just sharing this gentle heads-up.`;
  }, [shareTopic, customShareMessage, cycleSummary.estimatedNextDate, isBn]);

  return (
    <ModuleAtmosphere variant="safety">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8 pb-24">
        {/* Header + Hero SOS Card */}
        <div className="grid gap-6 lg:grid-cols-12 glass-card rounded-3xl p-6 sm:p-8 items-center">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9E3249]">
              <ShieldAlert className="h-4 w-4" />
              <span>{isBn ? 'নিরাপত্তা ও জরুরি যোগাযোগ কেন্দ্র' : 'HerEmergency · Safety & Trusted Circle'}</span>
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-medium border ${
                isOnline
                  ? 'bg-[#EFF5F1] border-[#C6DFD0] text-[#2F5B48]'
                  : 'bg-[#FDF4E7] border-[#EBD3AD] text-[#6B4A1B]'
              }`}
            >
              {isOnline ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
              <span>{isOnline ? 'Online · Device SIM for Call/SMS' : 'Offline · Cellular Signal Required'}</span>
            </span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1F1A24]">
            {isBn ? 'হারইমার্জেন্সি: তাৎক্ষণিক সহায়তা ও প্রিয়জন যোগাযোগ' : 'HerEmergency: Urgent Support & Safety Settings'}
          </h1>
          <p className="text-sm text-[#4A4252] leading-relaxed max-w-2xl">
            {isBn
              ? 'জরুরি মুহূর্তে আপনার সংরক্ষিত বিশ্বস্ত প্রিয়জনদের কাছে কনফার্মেশনসহ এসএমএস ড্রাফট বা কল শর্টকাট খুলুন, ঐচ্ছিক লোকেশন শেয়ার করুন এবং বাংলাদেশের ২৪/৭ হেল্পলাইনে কল করুন।'
              : 'Prepare confirmed SOS SMS drafts and one-tap call shortcuts for your trusted contacts, toggle optional GPS coordinates, and reach 24/7 Bangladesh helplines.'}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              disabled={!emergencySettings.emergencyFeatureEnabled}
              onClick={openSosModal}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#9E3249] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#7D2437] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <AlertTriangle className="h-4 w-4" />
              <span>{isBn ? 'SOS জরুরি সতর্কতা প্রস্তুত করুন' : 'Prepare SOS Emergency Alert'}</span>
            </button>
            <a
              href="tel:999"
              className="inline-flex items-center gap-2 rounded-2xl bg-white border border-[#F0D5DC] px-5 py-3.5 text-sm font-semibold text-[#9E3249] hover:bg-[#FDF2F4]"
            >
              <Phone className="h-4 w-4" />
              <span>{isBn ? '৯৯৯ জাতীয় জরুরি কল' : 'Call 999 National Emergency'}</span>
            </a>
          </div>
        </div>

        <div className="lg:col-span-5 overflow-hidden rounded-2xl border border-[#EFEAF4] bg-white h-56 sm:h-64">
          <img
            src="/src/assets/images/heremergency_safety_calm_1795866678724.jpg"
            alt="Calm bedside setup representing personal safety and trusted support"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        </div>
      </div>

      {/* Honest Device Delivery Notice */}
      <div className="rounded-2xl bg-[#FDF2F4] border border-[#F3CCD5] p-4 flex items-start gap-3 text-xs text-[#7D2437]">
        <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
        <p>
          {isBn
            ? 'স্বচ্ছতা বার্তা: HERORA কখনোই আপনার অনুমতি ছাড়া বা গোপনে কোনো এসএমএস/কল পাঠায় না। নিশ্চিতকরণের পর আপনার ডিভাইসের নেটিভ ডায়ালার বা এসএমএস অ্যাপ খোলে—ডেলিভারি আপনার সিম, ব্যালেন্স ও মোবাইল নেটওয়ার্কের ওপর নির্ভরশীল।'
            : 'Transparency Notice: HERORA never triggers automatic background SMS or calls. After your confirmation, HERORA opens your device’s native Phone Dialer or SMS draft. Actual delivery depends on your SIM, balance, and mobile carrier.'}
        </p>
      </div>

      {/* Emergency Preferences & Default Message */}
      <section className="glass-card rounded-2xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#EFEAF4] pb-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#1F1A24]">
              {isBn ? 'জরুরি সেটিংস ও পছন্দ' : 'Emergency Preferences & Default SOS Message'}
            </h2>
            <p className="text-xs text-[#6B6175] mt-0.5">
              {isBn
                ? 'সব তথ্য কেবল আপনার ডিভাইসে ব্যক্তিগতভাবে সংরক্ষিত থাকে।'
                : 'Private preferences stored strictly on your device.'}
            </p>
          </div>
          <label className="inline-flex items-center gap-2.5 cursor-pointer text-xs font-semibold text-[#1F1A24] bg-[#F5F2F8] border border-[#E8E2EE] rounded-xl px-3.5 py-2">
            <input
              type="checkbox"
              checked={emergencySettings.emergencyFeatureEnabled}
              onChange={(e) =>
                updateEmergencySettings({ emergencyFeatureEnabled: e.target.checked })
              }
              className="accent-[#6D4C7D] h-4 w-4"
            />
            <span>
              {emergencySettings.emergencyFeatureEnabled
                ? isBn
                  ? 'জরুরি যোগাযোগ ফিচার সক্রিয়'
                  : 'Emergency Contact Feature: ON'
                : isBn
                ? 'জরুরি যোগাযোগ ফিচার বন্ধ'
                : 'Emergency Contact Feature: OFF'}
            </span>
          </label>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-2">
            <label className="block text-xs font-medium text-[#4A4252]">
              {isBn ? 'ডিফল্ট জরুরি এসএমএস বার্তা' : 'Default SOS Emergency Message'}
            </label>
            <textarea
              rows={2}
              value={emergencySettings.defaultEmergencyMessage}
              onChange={(e) =>
                updateEmergencySettings({ defaultEmergencyMessage: e.target.value })
              }
              className="w-full rounded-xl border border-[#D8D0E0] bg-white px-3.5 py-2.5 text-sm text-[#1F1A24]"
            />
          </div>

          <div className="lg:col-span-5 rounded-xl bg-[#FAF8FC] border border-[#EFEAF4] p-4 space-y-2.5 text-xs">
            <div className="font-semibold text-[#3E274B] flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-[#6D4C7D]" />
              <span>{isBn ? 'ঐচ্ছিক লোকেশন শেয়ারিং সেটিংস' : 'Optional Location Sharing Settings'}</span>
            </div>
            <label className="flex items-start gap-2 cursor-pointer text-[#4A4252]">
              <input
                type="checkbox"
                checked={emergencySettings.allowLocationInSosDefault}
                onChange={(e) => {
                  const checked = e.target.checked;
                  updateEmergencySettings({ allowLocationInSosDefault: checked });
                  if (checked && !userLocation.coords) {
                    userLocation.requestGpsLocation();
                  }
                }}
                className="mt-0.5 accent-[#6D4C7D] h-4 w-4"
              />
              <span>
                {isBn
                  ? 'SOS মোডালে ডিফল্টভাবে জিপিএস স্থানাঙ্ক যুক্ত করার অপশন চালু রাখুন (বন্ধ থাকলে অনুমতি চাইবে না)'
                  : 'Pre-select GPS location sharing inside SOS confirmation (off by default; requests GPS permission only when enabled)'}
              </span>
            </label>
            {userLocation.coords ? (
              <div className="text-[11px] text-[#2F5B48] flex items-center justify-between gap-2 bg-[#EFF5F1] rounded-lg px-2.5 py-1.5">
                <span className="tabular-nums">
                  GPS ready: {userLocation.coords.lat.toFixed(4)}, {userLocation.coords.lng.toFixed(4)}
                </span>
                <button
                  type="button"
                  onClick={() => updateEmergencySettings({ allowLocationInSosDefault: false })}
                  className="underline font-medium"
                >
                  Disable default
                </button>
              </div>
            ) : userLocation.error ? (
              <div className="text-[11px] text-[#9E3249] bg-[#FDF2F4] rounded-lg px-2.5 py-1.5">
                {userLocation.error} (You can still send SOS SMS without coordinates.)
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* Trusted Contacts Manager */}
      <section className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#1F1A24]">
                {isBn
                  ? `বিশ্বস্ত জরুরি যোগাযোগ (${trustedContacts.length}/১০)`
                  : `Trusted Contacts (${trustedContacts.length}/10)`}
              </h2>
              <p className="text-xs text-[#6B6175]">
                {isBn
                  ? `সক্রিয় জরুরি যোগাযোগ: ${activeEmergencyContacts.length} জন`
                  : `${activeEmergencyContacts.length} contact(s) marked active for SOS alerts`}
              </p>
            </div>
          </div>

          {trustedContacts.length === 0 ? (
            <div className="rounded-2xl bg-white border border-[#E8E2EE] p-8 text-center text-sm text-[#6B6175]">
              {isBn
                ? 'ডানপাশের ফর্ম থেকে মা, বোন, বন্ধু বা বিশ্বস্ত অভিভাবকের নম্বর যোগ করুন।'
                : 'Add trusted family members or friends using the form on the right. Saved privately on this device.'}
            </div>
          ) : (
            <div className="space-y-3">
              {trustedContacts.map((contact) => {
                const dial = formatDialNumber(contact.countryCode || '+880', contact.phone);
                return (
                  <div
                    key={contact.id}
                    className="rounded-2xl bg-white border border-[#E8E2EE] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-base font-semibold text-[#1F1A24]">{contact.name}</span>
                        <span
                          className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                            contact.isEmergencyActive
                              ? 'bg-[#EFF5F1] text-[#2F5B48]'
                              : 'bg-[#F5F2F8] text-[#6B6175]'
                          }`}
                        >
                          {contact.isEmergencyActive ? 'Active SOS' : 'Paused'}
                        </span>
                      </div>
                      <div className="text-xs text-[#6B6175] tabular-nums">
                        {contact.relation} · {contact.countryCode || '+880'} {contact.phone}
                      </div>
                      {contact.note && (
                        <div className="text-[11px] text-[#5A5063] italic">{contact.note}</div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          upsertContact({ ...contact, isEmergencyActive: !contact.isEmergencyActive })
                        }
                        className="rounded-xl border border-[#E8E2EE] px-2.5 py-2 text-[11px] font-medium text-[#4A4252] hover:bg-[#F5F2F8]"
                      >
                        {contact.isEmergencyActive ? 'Pause SOS' : 'Activate SOS'}
                      </button>
                      {contact.allowCallShortcut && (
                        <a
                          href={`tel:${dial}`}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#3D6B58] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#2F5545]"
                        >
                          <Phone className="h-3.5 w-3.5" />
                          <span>{isBn ? 'কল' : 'Call'}</span>
                        </a>
                      )}
                      {contact.allowSmsShortcut && (
                        <a
                          href={buildSmsDraftUri(dial, emergencySettings.defaultEmergencyMessage)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#6D4C7D] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#5B3D6A]"
                        >
                          <MessageSquare className="h-3.5 w-3.5" />
                          <span>{isBn ? 'এসএমএস ড্রাফট' : 'SMS Draft'}</span>
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => startEdit(contact)}
                        aria-label="Edit contact"
                        className="rounded-xl border border-[#E8E2EE] p-2 text-[#4A4252] hover:bg-[#F5F2F8]"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeContact(contact.id)}
                        aria-label="Remove contact"
                        className="rounded-xl border border-[#E8E2EE] p-2 text-[#9E3249] hover:bg-[#FDF2F4]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <form
          onSubmit={handleSaveContact}
          className="lg:col-span-5 rounded-2xl bg-[#F5F2F8] border border-[#E8E2EE] p-6 space-y-3.5 h-fit"
        >
          <h3 className="font-display text-lg font-semibold text-[#1F1A24]">
            {editingId
              ? isBn
                ? 'যোগাযোগ সম্পাদনা করুন'
                : 'Edit Trusted Contact'
              : isBn
              ? 'নতুন বিশ্বস্ত যোগাযোগ যোগ করুন'
              : 'Add Trusted Contact'}
          </h3>
          <input
            type="text"
            required
            disabled={trustedContacts.length >= 10 && !editingId}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={isBn ? 'পূর্ণ নাম (যেমন: আম্মু / তাসনিম)' : 'Full Name (e.g. Ammu / Tasnim)'}
            className="w-full rounded-xl border border-[#D8D0E0] bg-white px-3 py-2.5 text-sm"
          />
          <div className="grid grid-cols-3 gap-2">
            <select
              value={countryCode}
              onChange={(e) => setCountryCode(e.target.value)}
              className="rounded-xl border border-[#D8D0E0] bg-white px-2 py-2.5 text-xs tabular-nums"
            >
              <option value="+880">+880 (BD)</option>
              <option value="+91">+91 (IN)</option>
              <option value="+44">+44 (UK)</option>
              <option value="+1">+1 (US)</option>
            </select>
            <input
              type="tel"
              required
              disabled={trustedContacts.length >= 10 && !editingId}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="017XXXXXXXX"
              className="col-span-2 rounded-xl border border-[#D8D0E0] bg-white px-3 py-2.5 text-sm tabular-nums"
            />
          </div>
          <input
            type="text"
            disabled={trustedContacts.length >= 10 && !editingId}
            value={relation}
            onChange={(e) => setRelation(e.target.value)}
            placeholder={isBn ? 'সম্পর্ক (মা, বোন, বন্ধু)' : 'Relationship (Mother, Sister, Friend)'}
            className="w-full rounded-xl border border-[#D8D0E0] bg-white px-3 py-2.5 text-sm"
          />
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={isBn ? 'ঐচ্ছিক নোট (যেমন: রক্তের গ্রুপ বা এলাকা)' : 'Optional note (e.g. Lives nearby)'}
            className="w-full rounded-xl border border-[#D8D0E0] bg-white px-3 py-2 text-xs"
          />

          <div className="space-y-2 text-xs text-[#3E274B]">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isEmergencyActive}
                onChange={(e) => setIsEmergencyActive(e.target.checked)}
                className="accent-[#6D4C7D]"
              />
              <span>{isBn ? 'সক্রিয় জরুরি যোগাযোগ হিসেবে রাখুন' : 'Active Emergency Contact'}</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={allowCallShortcut}
                onChange={(e) => setAllowCallShortcut(e.target.checked)}
                className="accent-[#6D4C7D]"
              />
              <span>{isBn ? 'এক-ট্যাপ কল শর্টকাট দেখান' : 'Enable one-tap call shortcut'}</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={allowSmsShortcut}
                onChange={(e) => setAllowSmsShortcut(e.target.checked)}
                className="accent-[#6D4C7D]"
              />
              <span>{isBn ? 'এসএমএস ড্রাফট শর্টকাট দেখান' : 'Enable SMS draft shortcut'}</span>
            </label>
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={trustedContacts.length >= 10 && !editingId}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#6D4C7D] py-2.5 text-sm font-semibold text-white hover:bg-[#5B3D6A] disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              <span>{editingId ? (isBn ? 'আপডেট করুন' : 'Update Contact') : isBn ? 'সংরক্ষণ করুন' : 'Save Contact'}</span>
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetContactForm}
                className="rounded-xl border border-[#D8D0E0] bg-white px-4 py-2.5 text-xs font-medium"
              >
                {isBn ? 'বাতিল' : 'Cancel'}
              </button>
            )}
          </div>
        </form>
      </section>

      {/* Integrated HerCycle Summary + Optional "Share Selected Period Reminders" (OFF by default) */}
      <section className="glass-lavender rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E2D8EB] pb-5">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6D4C7D]">
              <CalendarHeart className="h-4 w-4" />
              <span>{isBn ? 'হারসাইকেল ইন্টিগ্রেশন ও গোপনীয়তা' : 'HerCycle Integration · Privacy-First'}</span>
            </div>
            <h2 className="font-display text-2xl font-semibold text-[#1F1A24]">
              {isBn ? 'নির্বাচিত পিরিয়ড রিমাইন্ডার শেয়ার করুন' : 'Share Selected Period Reminders'}
            </h2>
            <p className="text-xs text-[#4A4252] max-w-2xl">
              {isBn
                ? 'ডিফল্টভাবে এটি সম্পূর্ণ বন্ধ থাকে। চালু করলে আপনি কেবল একটি নির্দিষ্ট রিমাইন্ডার বার্তা এবং একজন বিশ্বস্ত ব্যক্তিকে বেছে নিতে পারবেন—সম্পূর্ণ সাইকেল ইতিহাস কখনো শেয়ার হয় না।'
                : 'OFF by default. When enabled, you can choose ONE trusted contact and review a single selected reminder notice—never your full menstrual history.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2.5 rounded-xl bg-white border border-[#D8D0E0] px-4 py-2.5 text-xs font-semibold text-[#3E274B] cursor-pointer">
              <input
                type="checkbox"
                checked={cycleSettings.sharePeriodRemindersEnabled}
                onChange={(e) => {
                  setShareConsentChecked(false);
                  updateCycleSettings({
                    sharePeriodRemindersEnabled: e.target.checked,
                  });
                }}
                className="accent-[#6D4C7D] h-4 w-4"
              />
              <span>
                {cycleSettings.sharePeriodRemindersEnabled
                  ? isBn
                    ? 'শেয়ারিং চালু আছে'
                    : 'Share Selected Period Reminders: ON'
                  : isBn
                  ? 'বন্ধ আছে (ডিফল্ট)'
                  : 'Share Selected Period Reminders: OFF'}
              </span>
            </label>
            <button
              type="button"
              onClick={() => navigate('hercycle')}
              className="rounded-xl bg-white border border-[#D8D0E0] px-4 py-2.5 text-xs font-medium text-[#3E274B] hover:border-[#6D4C7D]"
            >
              {isBn ? 'হারসাইকেল খুলুন →' : 'Open HerCycle →'}
            </button>
          </div>
        </div>

        {/* Quick Cycle Summary Strip */}
        <div className="grid gap-4 sm:grid-cols-3 text-xs">
          <div className="rounded-2xl bg-white border border-[#E8E2EE] p-4">
            <div className="text-[#6B6175]">{isBn ? 'পরবর্তী আনুমানিক তারিখ (অনুমান)' : 'Next Period Estimate'}</div>
            <div className="font-display text-lg font-semibold text-[#3E274B] mt-1 tabular-nums">
              {cycleSummary.estimatedNextDate || (isBn ? 'তারিখ সেট করা হয়নি' : 'Not Configured')}
            </div>
          </div>
          <div className="rounded-2xl bg-white border border-[#E8E2EE] p-4">
            <div className="text-[#6B6175]">{isBn ? 'বাকি সময়' : 'Estimated Countdown'}</div>
            <div className="font-display text-lg font-semibold text-[#1F1A24] mt-1 tabular-nums">
              {cycleSummary.daysRemaining !== null
                ? cycleSummary.daysRemaining >= 0
                  ? `${cycleSummary.daysRemaining} days`
                  : `${Math.abs(cycleSummary.daysRemaining)} days past`
                : '—'}
            </div>
          </div>
          <div className="rounded-2xl bg-white border border-[#E8E2EE] p-4">
            <div className="text-[#6B6175]">{isBn ? 'গোপনীয়তা নিশ্চয়তা' : 'Data Scope'}</div>
            <div className="text-xs font-semibold text-[#2F5B48] mt-1 flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5" />
              <span>Single-message preview only · Zero server sync</span>
            </div>
          </div>
        </div>

        {cycleSettings.sharePeriodRemindersEnabled ? (
          trustedContacts.length === 0 ? (
            <div className="rounded-2xl bg-white border border-[#E8E2EE] p-6 text-center text-xs text-[#6B6175]">
              Add at least one trusted contact above before selecting a recipient for period reminder sharing.
            </div>
          ) : (
            <div className="rounded-2xl bg-white border border-[#E8E2EE] p-6 space-y-5">
              <div className="grid gap-6 lg:grid-cols-2">
                {/* Step 1: Select ONE contact */}
                <div className="space-y-3">
                  <div className="text-xs font-semibold text-[#3E274B]">
                    1. Select ONE Trusted Contact (single recipient only)
                  </div>
                  <div className="space-y-2">
                    {trustedContacts.map((c) => (
                      <label
                        key={c.id}
                        className={`flex items-center justify-between rounded-xl border p-3 text-xs cursor-pointer transition-colors ${
                          cycleSettings.selectedShareContactId === c.id
                            ? 'bg-[#F5F2F8] border-[#6D4C7D]'
                            : 'bg-[#FCFBF9] border-[#EFEAF4]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <input
                            type="radio"
                            name="selectedShareContact"
                            checked={cycleSettings.selectedShareContactId === c.id}
                            onChange={() => {
                              setShareConsentChecked(false);
                              updateCycleSettings({ selectedShareContactId: c.id });
                            }}
                            className="accent-[#6D4C7D]"
                          />
                          <div>
                            <div className="font-semibold text-[#1F1A24]">{c.name}</div>
                            <div className="text-[#6B6175] tabular-nums">
                              {c.relation} · {c.countryCode || '+880'} {c.phone}
                            </div>
                          </div>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Step 2: Select Reminder Topic & Preview */}
                <div className="space-y-3">
                  <div className="text-xs font-semibold text-[#3E274B]">
                    2. Choose Specific Reminder & Inspect Message Preview
                  </div>
                  <select
                    value={shareTopic}
                    onChange={(e) =>
                      setShareTopic(e.target.value as TrustedContact['reminderTopic'])
                    }
                    className="w-full rounded-xl border border-[#D8D0E0] bg-white px-3 py-2 text-xs"
                  >
                    <option value="expected-soon">Period expected soon (gentle heads-up)</option>
                    <option value="approaching-prep">Expected period approaching (prepare essentials)</option>
                    <option value="started-today">Period started today</option>
                    <option value="custom">Custom reminder note</option>
                  </select>

                  {shareTopic === 'custom' && (
                    <textarea
                      rows={2}
                      value={customShareMessage}
                      onChange={(e) => setCustomShareMessage(e.target.value)}
                      placeholder="Write the exact short message you want to preview..."
                      className="w-full rounded-xl border border-[#D8D0E0] bg-white p-2.5 text-xs"
                    />
                  )}

                  <div className="rounded-xl bg-[#FAF8FC] border border-[#E8E2EE] p-3.5 space-y-1">
                    <div className="text-[11px] font-semibold text-[#6D4C7D]">
                      Exact Message Preview (No full cycle history shared):
                    </div>
                    <p className="text-xs text-[#1F1A24] leading-relaxed">
                      "{selectedPeriodReminderMessage}"
                    </p>
                  </div>

                  <label className="flex items-start gap-2 text-xs text-[#4A4252] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={shareConsentChecked}
                      onChange={(e) => setShareConsentChecked(e.target.checked)}
                      className="mt-0.5 accent-[#6D4C7D] h-4 w-4"
                    />
                    <span>
                      I explicitly consent to prepare this single reminder for{' '}
                      <strong>{selectedShareContact?.name || 'the selected contact'}</strong> using
                      my device SMS app. Browser web apps cannot send silent background SMS.
                    </span>
                  </label>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {selectedShareContact && shareConsentChecked ? (
                      <a
                        href={buildSmsDraftUri(
                          formatDialNumber(
                            selectedShareContact.countryCode || '+880',
                            selectedShareContact.phone
                          ),
                          selectedPeriodReminderMessage
                        )}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#6D4C7D] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#5B3D6A]"
                      >
                        <Send className="h-3.5 w-3.5" />
                        <span>Open SMS Draft to {selectedShareContact.name}</span>
                      </a>
                    ) : (
                      <button
                        type="button"
                        disabled
                        className="inline-flex items-center gap-2 rounded-xl bg-[#BEB3C7] px-4 py-2.5 text-xs font-semibold text-white cursor-not-allowed"
                      >
                        <Send className="h-3.5 w-3.5" />
                        <span>Select 1 Contact & Confirm Consent First</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setShareConsentChecked(false);
                        updateCycleSettings({ sharePeriodRemindersEnabled: false });
                      }}
                      className="rounded-xl border border-[#D8D0E0] px-4 py-2.5 text-xs font-medium text-[#9E3249] hover:bg-[#FDF2F4]"
                    >
                      Disable Reminder Sharing
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )
        ) : (
          <div className="rounded-2xl bg-white/80 border border-[#E2D8EB] p-4 text-xs text-[#5A5063] flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[#3D6B58] shrink-0" />
            <span>
              Period reminder sharing is currently OFF. Your cycle dates remain 100% private to you.
            </span>
          </div>
        )}
      </section>

      {/* Bangladesh Verified Emergency Helplines */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-semibold text-[#1F1A24]">
          {isBn ? 'বাংলাদেশের যাচাইকৃত ২৪/৭ জরুরি হেল্পলাইন' : 'Verified Bangladesh 24/7 Emergency Helplines'}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {BD_EMERGENCY_HELPLINES.map((help) => (
            <div
              key={help.id}
              className="rounded-2xl bg-white border border-[#E8E2EE] p-5 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-1.5">
                <div className="font-mono text-2xl font-bold text-[#9E3249] tabular-nums">
                  {help.number}
                </div>
                <h3 className="text-sm font-semibold text-[#1F1A24]">
                  {isBn ? help.nameBn : help.nameEn}
                </h3>
                <p className="text-xs text-[#5A5063] leading-relaxed">
                  {isBn ? help.descBn : help.descEn}
                </p>
              </div>
              <a
                href={`tel:${help.number}`}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#9E3249] py-2.5 text-xs font-semibold text-white hover:bg-[#7D2437]"
              >
                <Phone className="h-3.5 w-3.5" />
                <span>{isBn ? `${help.number}-এ কল করুন` : `Call ${help.number}`}</span>
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* Multi-Step SOS Confirmation Modal */}
      {sosModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
          <div className="w-full max-w-lg rounded-3xl bg-[#FCFBF9] border border-[#E8E2EE] p-6 sm:p-8 space-y-5 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#EFEAF4] pb-3">
              <div className="flex items-center gap-2 text-[#9E3249]">
                <AlertTriangle className="h-5 w-5" />
                <h3 className="font-display text-xl font-semibold text-[#1F1A24]">
                  {sosReadyStage
                    ? 'SOS Device Actions Ready'
                    : 'Confirm SOS Emergency Alert'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSosModalOpen(false)}
                className="rounded-lg border border-[#E8E2EE] p-1.5"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {!sosReadyStage ? (
              <div className="space-y-4 text-xs">
                <div className="rounded-xl bg-[#F5F2F8] p-3.5 space-y-1.5">
                  <div className="font-semibold text-[#3E274B]">
                    Active Trusted Contacts ({activeEmergencyContacts.length}):
                  </div>
                  {activeEmergencyContacts.length === 0 ? (
                    <div className="text-[#9E3249]">
                      No active trusted contacts configured yet. You can add contacts above or call 999 directly.
                    </div>
                  ) : (
                    <ul className="space-y-1 text-[#4A4252] tabular-nums">
                      {activeEmergencyContacts.map((c) => (
                        <li key={c.id}>
                          • {c.name} ({c.relation}) — {c.countryCode || '+880'} {c.phone}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="block font-semibold text-[#1F1A24]">
                    Emergency Message Preview (Editable)
                  </label>
                  <textarea
                    rows={3}
                    value={sosMessageDraft}
                    onChange={(e) => setSosMessageDraft(e.target.value)}
                    className="w-full rounded-xl border border-[#D8D0E0] bg-white p-3 text-sm text-[#1F1A24]"
                  />
                </div>

                {/* Optional Location Sharing inside SOS Modal */}
                <div className="rounded-xl border border-[#E8E2EE] bg-white p-3.5 space-y-2.5">
                  <label className="flex items-center justify-between gap-2 cursor-pointer font-semibold text-[#1F1A24]">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-[#6D4C7D]" />
                      <span>Include Live GPS Location Link</span>
                    </span>
                    <input
                      type="checkbox"
                      checked={sosIncludeLocation}
                      onChange={(e) => toggleSosLocation(e.target.checked)}
                      className="accent-[#6D4C7D] h-4 w-4"
                    />
                  </label>

                  {sosIncludeLocation && (
                    <div className="space-y-2 pt-1 border-t border-[#EFEAF4]">
                      {userLocation.isLocating ? (
                        <div className="text-[#6D4C7D]">Requesting GPS coordinates...</div>
                      ) : userLocation.coords ? (
                        <div className="space-y-1.5">
                          <div className="text-[#2F5B48] font-medium tabular-nums">
                            Coordinates: {userLocation.coords.lat.toFixed(5)},{' '}
                            {userLocation.coords.lng.toFixed(5)}
                          </div>
                          <div className="flex items-center justify-between">
                            <a
                              href={`https://maps.google.com/?q=${userLocation.coords.lat},${userLocation.coords.lng}`}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-[#6D4C7D] font-semibold hover:underline"
                            >
                              <span>Preview Location on Map</span>
                              <ExternalLink className="h-3 w-3" />
                            </a>
                            <button
                              type="button"
                              onClick={() => setSosIncludeLocation(false)}
                              className="text-[#9E3249] hover:underline font-medium"
                            >
                              Cancel Location Sharing
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="rounded-lg bg-[#FDF2F4] p-2 text-[#9E3249]">
                          {userLocation.error || 'GPS permission unavailable.'} Your SOS SMS draft
                          will proceed cleanly without location coordinates.
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <label className="flex items-start gap-2.5 text-xs text-[#4A4252] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sosFinalConfirmed}
                    onChange={(e) => setSosFinalConfirmed(e.target.checked)}
                    className="mt-0.5 accent-[#9E3249] h-4 w-4"
                  />
                  <span>
                    I confirm I want to prepare SOS call and SMS actions now. HERORA does not send
                    automated messages silently; I will complete sending inside my phone’s SMS/Dialer app.
                  </span>
                </label>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setSosModalOpen(false)}
                    className="rounded-xl border border-[#D8D0E0] px-4 py-2.5 text-xs font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={!sosFinalConfirmed}
                    onClick={() => setSosReadyStage(true)}
                    className="flex-1 rounded-xl bg-[#9E3249] py-2.5 text-xs font-semibold text-white hover:bg-[#7D2437] disabled:bg-[#D4B8BF] disabled:cursor-not-allowed"
                  >
                    Confirm & Prepare Device SOS Links
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4 text-xs">
                <div className="rounded-xl bg-[#EFF5F1] border border-[#C6DFD0] p-3.5 text-[#2F5B48] flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>
                    Your SOS draft is ready. Tap a contact below to open your device SMS composer or
                    dialer directly.
                  </span>
                </div>

                <div className="rounded-xl bg-white border border-[#E8E2EE] p-3 text-[#1F1A24]">
                  <div className="font-semibold text-[11px] text-[#6B6175] mb-1">
                    Prepared SMS Text:
                  </div>
                  {fullSosText}
                </div>

                <div className="space-y-2">
                  {activeEmergencyContacts.map((c) => {
                    const dial = formatDialNumber(c.countryCode || '+880', c.phone);
                    return (
                      <div
                        key={c.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-[#E8E2EE] bg-white p-3"
                      >
                        <div>
                          <div className="font-semibold text-sm text-[#1F1A24]">{c.name}</div>
                          <div className="text-[#6B6175] tabular-nums">{dial}</div>
                        </div>
                        <div className="flex gap-2">
                          <a
                            href={`tel:${dial}`}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#3D6B58] px-3 py-2 font-semibold text-white"
                          >
                            <Phone className="h-3.5 w-3.5" />
                            <span>Call</span>
                          </a>
                          <a
                            href={buildSmsDraftUri(dial, fullSosText)}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#9E3249] px-3 py-2 font-semibold text-white"
                          >
                            <MessageSquare className="h-3.5 w-3.5" />
                            <span>Open SMS</span>
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="flex justify-between items-center pt-2">
                  <a
                    href="tel:999"
                    className="inline-flex items-center gap-1.5 font-semibold text-[#9E3249] hover:underline"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    <span>Call 999 Emergency Services</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setSosModalOpen(false)}
                    className="rounded-xl border border-[#D8D0E0] px-4 py-2 font-medium"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
      </div>
    </ModuleAtmosphere>
  );
};
