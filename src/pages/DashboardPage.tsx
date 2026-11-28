import React from 'react';
import {
  ArrowRight,
  BookOpen,
  CalendarHeart,
  Compass,
  HeartHandshake,
  Lock,
  MapPin,
  Mic,
  Recycle,
  ShoppingBag,
  Store,
  Users,
} from 'lucide-react';
import { ModuleAtmosphere } from '../components/ModuleAtmosphere';
import { useHerora } from '../context/HeroraContext';
import { LEARN_ARTICLES } from '../data/bangladeshData';

export const DashboardPage: React.FC = () => {
  const {
    language,
    navigate,
    cycleSummary,
    cycleSettings,
    trustedContacts,
    cart,
    setCartOpen,
    orders,
    savedArticleIds,
    userLocation,
    sellers,
    products,
  } = useHerora();

  const isBn = language === 'bn';
  const totalCartItems = cart.reduce((sum, i) => sum + i.quantity, 0);
  const reminderCount = trustedContacts.filter((c) => c.receivePeriodReminder).length;
  const savedArticles = LEARN_ARTICLES.filter((a) => savedArticleIds.includes(a.id));

  return (
    <ModuleAtmosphere variant="aura">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8 pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E8E2EE] pb-6">
        <div>
          <p className="text-xs font-semibold tracking-wide text-[#6D4C7D]">
            {isBn ? 'ব্যক্তিগত ও স্থানীয় ড্যাশবোর্ড' : 'Personal & Local Workspace'}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1F1A24] mt-1">
            {isBn ? 'আপনার হেরোরা ড্যাশবোর্ড' : 'Your HERORA Dashboard'}
          </h1>
          <p className="text-sm text-[#5A5063] mt-2 max-w-2xl">
            {isBn
              ? 'আপনার সাইকেল তথ্য, বিশ্বস্ত জরুরি যোগাযোগ, অফলাইন গাইড এবং ডেমো অর্ডারগুলো এক নজরে দেখুন।'
              : 'A connected summary of your device-private HerCycle status, trusted contacts, offline guides, location preference, and marketplace activity.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => navigate('companion', { companionMode: 'voice' })}
            className="inline-flex items-center gap-2 rounded-xl bg-[#6D4C7D] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#5B3D6A] transition-colors"
          >
            <Mic className="h-4 w-4" />
            <span>{isBn ? 'হেরোরার সাথে কথা বলুন' : 'Talk with HERORA'}</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('privacy')}
            className="inline-flex items-center gap-2 rounded-xl border border-[#D8D0E0] bg-white px-4 py-2.5 text-sm font-medium text-[#3E274B] hover:bg-[#F5F2F8] transition-colors"
          >
            <Lock className="h-4 w-4" />
            <span>{isBn ? 'গোপনীয়তা নিয়ন্ত্রণ' : 'Privacy Controls'}</span>
          </button>
        </div>
      </div>

      {/* Primary Personal Snapshots */}
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {/* HerCycle Summary Card */}
        <section className="glass-card rounded-2xl p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#3E274B]">
                <CalendarHeart className="h-4 w-4 text-[#6D4C7D]" />
                <span>{isBn ? 'হারসাইকেল সারাংশ' : 'HerCycle Summary'}</span>
              </div>
              <span className="text-[11px] font-medium text-[#3D6B58]">
                {isBn ? 'শুধুমাত্র এই ডিভাইসে' : 'Stored on device'}
              </span>
            </div>

            {cycleSummary.configured ? (
              <div className="space-y-2 tabular-nums">
                <div className="text-2xl font-display font-semibold text-[#1F1A24]">
                  {cycleSummary.daysRemaining !== null && cycleSummary.daysRemaining >= 0
                    ? isBn
                      ? `আর ${cycleSummary.daysRemaining} দিন বাকি`
                      : `${cycleSummary.daysRemaining} days until estimate`
                    : isBn
                    ? cycleSummary.phaseLabelBn
                    : cycleSummary.phaseLabelEn}
                </div>
                <p className="text-xs text-[#5A5063]">
                  {isBn ? 'আনুমানিক পরবর্তী তারিখ: ' : 'Next estimated date: '}
                  <strong className="text-[#1F1A24]">{cycleSummary.estimatedNextDate}</strong>
                </p>
                <p className="text-xs text-[#6B6175]">
                  {isBn ? cycleSummary.phaseLabelBn : cycleSummary.phaseLabelEn} ·{' '}
                  {cycleSettings.cycleLength}-{isBn ? 'দিনের চক্র' : 'day cycle'}
                </p>
              </div>
            ) : (
              <div className="space-y-1.5">
                <p className="text-sm font-medium text-[#1F1A24]">
                  {isBn ? 'এখনো সাইকেল তারিখ সেট করা হয়নি' : 'Cycle tracking not configured yet'}
                </p>
                <p className="text-xs text-[#6B6175]">
                  {isBn
                    ? 'শেষ পিরিয়ডের তারিখ যোগ করলে এখানে আনুমানিক দিন দেখাবে।'
                    : 'Add your last period start date in HerCycle to see local estimates and phase guidance.'}
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => navigate('hercycle')}
            className="inline-flex items-center justify-between rounded-xl bg-[#F5F2F8] px-4 py-2.5 text-xs font-semibold text-[#3E274B] hover:bg-[#EBE5F1] transition-colors"
          >
            <span>{isBn ? 'সাইকেল ও রিমাইন্ডার খুলুন' : 'Open HerCycle & Reminders'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </section>

        {/* Trusted Contacts & Emergency Snapshot */}
        <section className="glass-card rounded-2xl p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#3E274B]">
                <Users className="h-4 w-4 text-[#B84A62]" />
                <span>{isBn ? 'বিশ্বস্ত যোগাযোগ ও নিরাপত্তা' : 'Trusted Contacts & Safety'}</span>
              </div>
              <span className="text-xs font-semibold text-[#1F1A24] tabular-nums">
                {trustedContacts.length}/10
              </span>
            </div>

            {trustedContacts.length > 0 ? (
              <ul className="space-y-2">
                {trustedContacts.slice(0, 4).map((contact) => (
                  <li
                    key={contact.id}
                    className="flex items-center justify-between rounded-xl bg-[#FCFBF9] border border-[#EFEAF4] px-3 py-2 text-xs"
                  >
                    <div>
                      <span className="font-semibold text-[#1F1A24]">{contact.name}</span>
                      <span className="text-[#6B6175]"> · {contact.relation}</span>
                    </div>
                    <span className="text-[#5A5063] tabular-nums">
                      {contact.countryCode || '+880'} {contact.phone}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-[#6B6175] leading-relaxed">
                {isBn
                  ? 'জরুরি কল, এসএমএস শর্টকাট বা ঐচ্ছিক পিরিয়ড রিমাইন্ডারের জন্য বিশ্বস্ত মানুষের নম্বর যোগ করুন।'
                  : 'Save trusted family members or friends on this device for SOS call/SMS drafts and optional period reminder sharing.'}
              </p>
            )}

            <p className="text-xs text-[#5A5063] tabular-nums">
              {cycleSettings.sharePeriodRemindersEnabled
                ? isBn
                  ? 'ঐচ্ছিক পিরিয়ড রিমাইন্ডার শেয়ারিং: চালু (১ জন নির্বাচিত)'
                  : 'Period reminder sharing: ON (1 selected contact)'
                : isBn
                ? `ঐচ্ছিক পিরিয়ড রিমাইন্ডার শেয়ারিং: বন্ধ (ডিফল্ট)`
                : `Period reminder sharing: OFF by default (${reminderCount} configured)`}
            </p>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => navigate('heremergency')}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#FDF2F4] border border-[#F3CCD5] px-3 py-2.5 text-xs font-semibold text-[#9E3249] hover:bg-[#FCE8EC] transition-colors"
            >
              <HeartHandshake className="h-3.5 w-3.5" />
              <span>{isBn ? 'জরুরি সহায়তা' : 'HerEmergency'}</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('heremergency')}
              className="rounded-xl border border-[#E8E2EE] px-3 py-2.5 text-xs font-medium text-[#3E274B] hover:bg-[#F5F2F8]"
            >
              {isBn ? 'যোগাযোগ সম্পাদনা' : 'Edit Contacts'}
            </button>
          </div>
        </section>

        {/* Location & Nearby Services Snapshot */}
        <section className="glass-card rounded-2xl p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#3E274B]">
                <MapPin className="h-4 w-4 text-[#3D6B58]" />
                <span>{isBn ? 'অবস্থান ও নিকটস্থ সেবা' : 'Location & Nearby Care'}</span>
              </div>
              <span className="text-[11px] font-medium text-[#6B6175]">
                {userLocation.mode === 'gps'
                  ? 'GPS'
                  : userLocation.mode === 'manual'
                  ? isBn
                    ? 'ম্যানুয়াল এলাকা'
                    : 'Manual Area'
                  : isBn
                  ? 'নির্ধারিত নয়'
                  : 'Unset'}
              </span>
            </div>

            <div className="rounded-xl bg-[#F5F2F8] px-3.5 py-3 text-xs text-[#4A4252]">
              {userLocation.label ? (
                <p>
                  {isBn ? 'সক্রিয় এলাকা: ' : 'Active search center: '}
                  <strong className="text-[#1F1A24]">{userLocation.label}</strong>
                </p>
              ) : (
                <p>
                  {isBn
                    ? 'আপনি এখনো অবস্থান নির্বাচন করেননি। জিপিএস বা বাংলাদেশের যেকোনো এলাকা বেছে নিতে পারেন।'
                    : 'No location selected yet. Choose browser GPS or pick any Bangladesh city/area manually when searching.'}
                </p>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1">
              <button
                type="button"
                onClick={() => navigate('herpharmacy')}
                className="rounded-xl border border-[#E8E2EE] p-2.5 text-center text-xs font-medium text-[#3E274B] hover:bg-[#F5F2F8]"
              >
                {isBn ? 'ফার্মেসি' : 'Pharmacies'}
              </button>
              <button
                type="button"
                onClick={() => navigate('herwash')}
                className="rounded-xl border border-[#E8E2EE] p-2.5 text-center text-xs font-medium text-[#3E274B] hover:bg-[#F5F2F8]"
              >
                {isBn ? 'ওয়াশরুম' : 'Washrooms'}
              </button>
              <button
                type="button"
                onClick={() => navigate('herhealth')}
                className="rounded-xl border border-[#E8E2EE] p-2.5 text-center text-xs font-medium text-[#3E274B] hover:bg-[#F5F2F8]"
              >
                {isBn ? 'হাসপাতাল' : 'Hospitals'}
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('herpharmacy')}
            className="inline-flex items-center justify-between rounded-xl bg-[#EFF5F1] px-4 py-2.5 text-xs font-semibold text-[#2F5B48] hover:bg-[#E1EDE5] transition-colors"
          >
            <span className="inline-flex items-center gap-1.5">
              <Compass className="h-3.5 w-3.5" />
              <span>{isBn ? 'নিকটস্থ সেবা খুঁজুন' : 'Open Nearby Service Finder'}</span>
            </span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </section>
      </div>

      {/* Orders + Offline Library Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Care Bag & Demo Orders */}
        <section className="rounded-2xl bg-white border border-[#E8E2EE] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#1F1A24]">
                {isBn ? 'কেয়ার ব্যাগ ও ডেমো অর্ডার' : 'Care Bag & Demo Orders'}
              </h2>
              <p className="text-xs text-[#6B6175] mt-0.5 tabular-nums">
                {isBn
                  ? `ব্যাগে পণ্য: ${totalCartItems}টি · সংরক্ষিত ডেমো অর্ডার: ${orders.length}টি`
                  : `Items in bag: ${totalCartItems} · Recorded demo orders: ${orders.length}`}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setCartOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8D0E0] px-3 py-1.5 text-xs font-medium text-[#3E274B] hover:bg-[#F5F2F8]"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>{isBn ? 'ব্যাগ খুলুন' : 'Open Bag'}</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('hercare')}
                className="rounded-lg bg-[#6D4C7D] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#5B3D6A]"
              >
                {isBn ? 'মার্কেটপ্লেস' : 'Shop Products'}
              </button>
            </div>
          </div>

          {orders.length === 0 ? (
            <div className="rounded-xl bg-[#FCFBF9] border border-[#EFEAF4] p-4 text-xs text-[#6B6175]">
              {isBn
                ? 'এখনো কোনো ডেমো অর্ডার দেওয়া হয়নি। হারকেয়ার মার্কেটপ্লেস থেকে পণ্য যোগ করে ডেমো চেকআউট পরীক্ষা করতে পারেন।'
                : 'No demo orders recorded yet. Add items in HerCare Marketplace and submit the demo checkout form to see order tracking here.'}
            </div>
          ) : (
            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {orders.slice(0, 6).map((order) => (
                <div
                  key={order.id}
                  className="rounded-xl bg-[#FCFBF9] border border-[#E8E2EE] p-3.5 flex items-start justify-between gap-3 text-xs"
                >
                  <div className="space-y-1">
                    <div className="font-semibold text-[#1F1A24] tabular-nums">
                      #{order.id} · {order.deliveryArea}
                    </div>
                    <div className="text-[#5A5063]">
                      {order.items.map((it) => `${it.name} × ${it.quantity}`).join(', ')}
                    </div>
                    <div className="text-[#6B6175] tabular-nums">
                      {new Date(order.createdAt).toLocaleDateString()} · Status: {order.status}
                    </div>
                  </div>
                  <div className="font-semibold text-[#6D4C7D] shrink-0 tabular-nums">
                    ৳{order.totalBdt}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Saved Offline HerLearn Guides */}
        <section className="rounded-2xl bg-white border border-[#E8E2EE] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#1F1A24]">
                {isBn ? 'অফলাইনে সংরক্ষিত হারলার্ন গাইড' : 'Saved Offline HerLearn Guides'}
              </h2>
              <p className="text-xs text-[#6B6175] mt-0.5 tabular-nums">
                {isBn
                  ? `সংরক্ষিত গাইড: ${savedArticles.length}টি`
                  : `${savedArticles.length} guide(s) bookmarked for offline reading`}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('herlearn')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8D0E0] px-3 py-1.5 text-xs font-medium text-[#3E274B] hover:bg-[#F5F2F8]"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>{isBn ? 'হারলার্ন দেখুন' : 'Browse HerLearn'}</span>
            </button>
          </div>

          {savedArticles.length === 0 ? (
            <div className="rounded-xl bg-[#FCFBF9] border border-[#EFEAF4] p-4 text-xs text-[#6B6175]">
              {isBn
                ? 'হারলার্ন থেকে আপনার প্রয়োজনীয় বাংলা বা ইংরেজি গাইড অফলাইনে পড়ার জন্য সেভ করুন।'
                : 'Bookmark articles inside HerLearn so you can read cycle, hygiene, and safety guides anytime—even without internet.'}
            </div>
          ) : (
            <div className="space-y-2.5">
              {savedArticles.map((article) => (
                <button
                  key={article.id}
                  type="button"
                  onClick={() => navigate('herlearn')}
                  className="w-full text-left rounded-xl bg-[#FCFBF9] border border-[#E8E2EE] p-3.5 hover:border-[#CBBAD8] transition-colors"
                >
                  <div className="text-sm font-semibold text-[#1F1A24]">
                    {isBn ? article.titleBn : article.titleEn}
                  </div>
                  <div className="text-xs text-[#6B6175] mt-1">
                    {isBn ? article.summaryBn : article.summaryEn}
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Ecosystem Quick Links */}
      <section className="rounded-2xl bg-[#F5F2F8] border border-[#E8E2EE] p-6">
        <h2 className="font-display text-lg font-semibold text-[#1F1A24] mb-4">
          {isBn ? 'উদ্যোক্তা ও পরিবেশ মডিউল' : 'Women-Led Business & Sustainability'}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => navigate('herbusiness')}
            className="text-left rounded-xl bg-white border border-[#E8E2EE] p-4 hover:border-[#6D4C7D] transition-colors flex items-start justify-between gap-3"
          >
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#1F1A24]">
                <Store className="h-4 w-4 text-[#6D4C7D]" />
                <span>{isBn ? 'হারবিজনেস ড্যাশবোর্ড' : 'HerBusiness Seller Portal'}</span>
              </div>
              <p className="text-xs text-[#6B6175] tabular-nums">
                {isBn
                  ? `নিবন্ধিত নারী উদ্যোগ: ${sellers.length}টি · ক্যাটালগে পণ্য: ${products.length}টি`
                  : `${sellers.length} registered women-led seller(s) · ${products.length} catalogue items`}
              </p>
            </div>
            <ArrowRight className="h-4 w-4 text-[#6D4C7D] shrink-0 mt-1" />
          </button>

          <button
            type="button"
            onClick={() => navigate('circular')}
            className="text-left rounded-xl bg-white border border-[#E8E2EE] p-4 hover:border-[#3D6B58] transition-colors flex items-start justify-between gap-3"
          >
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#1F1A24]">
                <Recycle className="h-4 w-4 text-[#3D6B58]" />
                <span>{isBn ? 'সার্কুলার ইকোনমি ও বর্জ্য ব্যবস্থাপনা' : 'Circular Economy & Eco Care'}</span>
              </div>
              <p className="text-xs text-[#6B6175]">
                {isBn
                  ? 'নিরাপদ প্যাড নিষ্পত্তি ও পুনরায় ব্যবহারযোগ্য পণ্যের হিসাব দেখুন'
                  : 'Compare monthly waste reduction & safe hygiene disposal practices'}
              </p>
            </div>
            <ArrowRight className="h-4 w-4 text-[#3D6B58] shrink-0 mt-1" />
          </button>
        </div>
      </section>
      </div>
    </ModuleAtmosphere>
  );
};
