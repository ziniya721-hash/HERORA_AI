import React, { useMemo, useState } from 'react';
import {
  Bell,
  Calendar as CalendarIcon,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Edit2,
  Info,
  Lock,
  Plus,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { ModuleAtmosphere } from '../components/ModuleAtmosphere';
import { useHerora } from '../context/HeroraContext';

export const HerCyclePage: React.FC = () => {
  const {
    language,
    cycleSettings,
    updateCycleSettings,
    clearCycleSettings,
    addCycleLog,
    updateCycleLog,
    deleteCycleLog,
    cycleSummary,
    trustedContacts,
    navigate,
  } = useHerora();

  const isBn = language === 'bn';

  const [calDate, setCalDate] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  // Cycle History Add / Edit Form State
  const [editingLogId, setEditingLogId] = useState<string | null>(null);
  const [newLogDate, setNewLogDate] = useState(
    cycleSettings.lastPeriodStart || new Date().toISOString().slice(0, 10)
  );
  const [newLogDuration, setNewLogDuration] = useState(cycleSettings.periodDuration);
  const [newLogFlow, setNewLogFlow] = useState<'light' | 'moderate' | 'heavy'>('moderate');
  const [newLogNote, setNewLogNote] = useState('');
  const [savedToast, setSavedToast] = useState<string | null>(null);
  const [notifStatus, setNotifStatus] = useState<string | null>(null);
  const [confirmResetCycle, setConfirmResetCycle] = useState(false);

  const browserPermission: NotificationPermission | 'unsupported' =
    typeof Notification === 'undefined' ? 'unsupported' : Notification.permission;

  const selectedShareContact = useMemo(
    () => trustedContacts.find((c) => c.id === cycleSettings.selectedShareContactId) || null,
    [trustedContacts, cycleSettings.selectedShareContactId]
  );

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedToast(
      isBn
        ? 'আপনার সাইকেল ও রিমাইন্ডার তথ্য শুধুমাত্র এই ডিভাইসে সংরক্ষিত হয়েছে।'
        : 'Cycle estimates and reminder preferences updated privately on your device.'
    );
    setTimeout(() => setSavedToast(null), 3500);
  };

  const handleEnableLocalNotifications = async () => {
    if (typeof Notification === 'undefined') {
      setNotifStatus(
        isBn
          ? 'এই ব্রাউজারে লোকাল নোটিফিকেশন সমর্থিত নয়।'
          : 'Browser notifications are not supported on this device/browser.'
      );
      return;
    }
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      updateCycleSettings({ localRemindersEnabled: true });
      new Notification('HERORA HerCycle Reminder Enabled', {
        body: cycleSummary.estimatedNextDate
          ? `Estimated next period: ${cycleSummary.estimatedNextDate} (Estimate Only).`
          : 'Local cycle reminders are now active on this device.',
      });
      setNotifStatus(
        isBn
          ? 'লোকাল ব্রাউজার নোটিফিকেশন চালু হয়েছে।'
          : 'Local browser notifications granted and enabled on this device.'
      );
    } else {
      setNotifStatus(
        isBn
          ? 'নোটিফিকেশন অনুমতি দেওয়া হয়নি (আপনার ব্রাউজার সেটিংস থেকে পরিবর্তন করতে পারবেন)।'
          : `Notification permission is currently "${permission}". You can still review upcoming reminders on this page.`
      );
    }
  };

  const handleHistorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLogDate) return;
    if (editingLogId) {
      updateCycleLog({
        id: editingLogId,
        startDate: newLogDate,
        durationDays: newLogDuration,
        flowIntensity: newLogFlow,
        notes: newLogNote.trim() || undefined,
      });
      setEditingLogId(null);
    } else {
      addCycleLog({
        id: `CYC-${Date.now()}`,
        startDate: newLogDate,
        durationDays: newLogDuration,
        flowIntensity: newLogFlow,
        notes: newLogNote.trim() || undefined,
      });
    }
    setNewLogNote('');
  };

  // Calendar grid generation
  const calendarDays = useMemo(() => {
    const year = calDate.getFullYear();
    const month = calDate.getMonth();
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const periodDaySet = new Set<string>();
    const estimatedDaySet = new Set<string>();

    const addSpan = (startStr: string, duration: number, target: Set<string>) => {
      if (!startStr) return;
      const base = new Date(`${startStr}T00:00:00`);
      if (Number.isNaN(base.getTime())) return;
      for (let i = 0; i < duration; i++) {
        const d = new Date(base);
        d.setDate(d.getDate() + i);
        target.add(d.toISOString().slice(0, 10));
      }
    };

    if (cycleSettings.lastPeriodStart) {
      addSpan(cycleSettings.lastPeriodStart, cycleSettings.periodDuration, periodDaySet);
    }
    cycleSettings.history.forEach((h) => addSpan(h.startDate, h.durationDays, periodDaySet));
    if (cycleSummary.estimatedNextDate) {
      addSpan(cycleSummary.estimatedNextDate, cycleSettings.periodDuration, estimatedDaySet);
    }

    const cells: Array<{ day: number | null; iso?: string; type?: 'logged' | 'estimated' | 'normal' }> = [];
    for (let i = 0; i < firstWeekday; i++) cells.push({ day: null });
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const type = periodDaySet.has(iso)
        ? 'logged'
        : estimatedDaySet.has(iso)
        ? 'estimated'
        : 'normal';
      cells.push({ day: d, iso, type });
    }
    return cells;
  }, [calDate, cycleSettings, cycleSummary]);

  const monthTitle = calDate.toLocaleDateString(isBn ? 'bn-BD' : 'en-US', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <ModuleAtmosphere variant="orbit">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-10 pb-24">
      {/* Header */}
      <div className="grid gap-6 lg:grid-cols-12 lg:items-center border-b border-[#E8E2EE] pb-6">
        <div className="lg:col-span-8 space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2F5B48]">
            <Lock className="h-3.5 w-3.5" />
            <span>
              {isBn
                ? 'অফলাইন-প্রথম ও ব্যক্তিগত: ডেটা কেবল আপনার ডিভাইসে থাকে'
                : 'Offline-First & Private · Stored strictly on your device'}
            </span>
          </div>
          <h1 className="font-display text-3xl font-semibold text-[#1F1A24]">
            {isBn ? 'হারসাইকেল: পিরিয়ড ট্র্যাকিং ও রিমাইন্ডার' : 'HerCycle: Menstrual Tracking & Reminders'}
          </h1>
          <p className="text-sm text-[#5A5063] max-w-2xl">
            {isBn
              ? 'শেষ পিরিয়ডের তারিখ, গড় সাইকেল, স্থায়িত্ব এবং পছন্দের রিমাইন্ডার সময় দিন। সকল পূর্বাভাস কেবল আনুমানিক—চিকিৎসা নিশ্চয়তা নয়।'
              : 'Track cycle dates, set preferred reminder times, and review upcoming period estimates. All projections are labeled Estimate Only and stored locally.'}
          </p>
        </div>

        <div className="lg:col-span-4 h-36 overflow-hidden rounded-2xl border border-[#E8E2EE] bg-[#F5F2F8]">
          <img
            src="/src/assets/images/hercycle_wellness_still_1795864109507.jpg"
            alt="Calm wellness still life with lavender and calendar blocks"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        </div>
      </div>

      {/* Summary KPI Row */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="glass-lavender rounded-2xl p-5">
          <div className="text-xs text-[#6B6175]">
            {isBn ? 'পরবর্তী আনুমানিক তারিখ (অনুমান)' : 'Estimated Next Period (Estimate Only)'}
          </div>
          <div className="font-display text-2xl font-semibold text-[#3E274B] mt-1 tabular-nums">
            {cycleSummary.estimatedNextDate ?? (isBn ? 'তারিখ দিন' : 'Set Start Date')}
          </div>
          <div className="text-xs text-[#5A5063] mt-1">
            {isBn ? cycleSummary.phaseLabelBn : cycleSummary.phaseLabelEn}
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <div className="text-xs text-[#6B6175]">
            {isBn ? 'বাকি দিন (আনুমানিক)' : 'Days Remaining (Estimate Only)'}
          </div>
          <div className="font-display text-2xl font-semibold text-[#1F1A24] mt-1 tabular-nums">
            {cycleSummary.daysRemaining !== null
              ? cycleSummary.daysRemaining >= 0
                ? `${cycleSummary.daysRemaining} ${isBn ? 'দিন' : 'days'}`
                : `${Math.abs(cycleSummary.daysRemaining)} ${isBn ? 'দিন অতিক্রান্ত' : 'days past'}`
              : '—'}
          </div>
          <div className="text-xs text-[#6B6175] mt-1 tabular-nums">
            {isBn
              ? `সাইকেল: ${cycleSettings.cycleLength} দিন · স্থায়িত্ব: ${cycleSettings.periodDuration} দিন`
              : `Cycle: ${cycleSettings.cycleLength}d · Period: ${cycleSettings.periodDuration}d`}
          </div>
        </div>

        <div className="rounded-2xl bg-[#EFF5F1]/90 backdrop-blur-md border border-[#C6DFD0] p-5 flex flex-col justify-between space-y-2">
          <div>
            <div className="text-xs text-[#2F5B48]">
              {isBn ? 'ব্রাউজার নোটিফিকেশন অবস্থা' : 'Browser Notification Permission'}
            </div>
            <div className="text-sm font-semibold text-[#1F1A24] mt-1 capitalize">
              {browserPermission} ·{' '}
              {cycleSettings.localRemindersEnabled ? 'Reminders ON' : 'Reminders OFF'}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleEnableLocalNotifications}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2F5B48] hover:underline"
            >
              <Bell className="h-3.5 w-3.5" />
              <span>{isBn ? 'অনুমতি দিন / পরীক্ষা করুন' : 'Enable / Test Alert'}</span>
            </button>
            <label className="inline-flex items-center gap-1.5 text-xs text-[#2F5B48] cursor-pointer">
              <input
                type="checkbox"
                checked={cycleSettings.localRemindersEnabled}
                onChange={(e) => updateCycleSettings({ localRemindersEnabled: e.target.checked })}
                className="accent-[#2F5B48]"
              />
              <span>Active</span>
            </label>
          </div>
        </div>
      </div>

      {notifStatus && (
        <div className="rounded-xl bg-[#F5F2F8] border border-[#E8E2EE] px-4 py-2.5 text-xs text-[#3E274B]">
          {notifStatus}
        </div>
      )}

      {/* Parameters + Calendar */}
      <div className="grid gap-8 lg:grid-cols-12">
        <form
          onSubmit={handleSaveSettings}
          className="lg:col-span-5 glass-card rounded-2xl p-6 space-y-4 h-fit"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold text-[#1F1A24]">
              {isBn ? 'সাইকেল ও রিমাইন্ডার সেটিংস' : 'Cycle & Reminder Parameters'}
            </h2>
            {!confirmResetCycle ? (
              <button
                type="button"
                onClick={() => setConfirmResetCycle(true)}
                className="text-xs font-medium text-[#9E3249] hover:underline"
              >
                Clear Data
              </button>
            ) : (
              <div className="flex items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    clearCycleSettings();
                    setConfirmResetCycle(false);
                  }}
                  className="font-semibold text-[#9E3249] underline"
                >
                  Confirm Clear
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmResetCycle(false)}
                  className="text-[#6B6175]"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>

          {savedToast && (
            <div className="rounded-xl bg-[#EFF5F1] border border-[#C6DFD0] p-3 text-xs text-[#2F5B48] flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{savedToast}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-[#4A4252] mb-1">
              {isBn ? 'শেষ পিরিয়ড শুরুর তারিখ' : 'Last Period Start Date'}
            </label>
            <input
              type="date"
              value={cycleSettings.lastPeriodStart}
              onChange={(e) => updateCycleSettings({ lastPeriodStart: e.target.value })}
              className="w-full rounded-xl border border-[#D8D0E0] bg-white px-3 py-2.5 text-sm tabular-nums focus:border-[#6D4C7D] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#4A4252] mb-1">
                {isBn ? 'গড় সাইকেল (দিন)' : 'Avg Cycle Length (days)'}
              </label>
              <input
                type="number"
                min={20}
                max={45}
                value={cycleSettings.cycleLength}
                onChange={(e) =>
                  updateCycleSettings({
                    cycleLength: Math.min(45, Math.max(20, Number(e.target.value) || 28)),
                  })
                }
                className="w-full rounded-xl border border-[#D8D0E0] bg-white px-3 py-2.5 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A4252] mb-1">
                {isBn ? 'পিরিয়ডের স্থায়িত্ব (দিন)' : 'Period Duration (days)'}
              </label>
              <input
                type="number"
                min={2}
                max={10}
                value={cycleSettings.periodDuration}
                onChange={(e) =>
                  updateCycleSettings({
                    periodDuration: Math.min(10, Math.max(2, Number(e.target.value) || 5)),
                  })
                }
                className="w-full rounded-xl border border-[#D8D0E0] bg-white px-3 py-2.5 text-sm tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#4A4252] mb-1">
                {isBn ? 'পছন্দের রিমাইন্ডার সময়' : 'Preferred Reminder Time'}
              </label>
              <input
                type="time"
                value={cycleSettings.preferredReminderTime}
                onChange={(e) => updateCycleSettings({ preferredReminderTime: e.target.value })}
                className="w-full rounded-xl border border-[#D8D0E0] bg-white px-3 py-2 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A4252] mb-1">
                {isBn ? 'কত দিন আগে মনে করাবে' : 'Remind Days Before'}
              </label>
              <select
                value={cycleSettings.reminderDaysBefore}
                onChange={(e) =>
                  updateCycleSettings({ reminderDaysBefore: Number(e.target.value) || 2 })
                }
                className="w-full rounded-xl border border-[#D8D0E0] bg-white px-3 py-2 text-sm tabular-nums"
              >
                {[1, 2, 3, 4, 5, 7].map((d) => (
                  <option key={d} value={d}>
                    {d} day(s) before
                  </option>
                ))}
              </select>
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs text-[#3E274B] cursor-pointer">
            <input
              type="checkbox"
              checked={cycleSettings.onExpectedDateReminder}
              onChange={(e) => updateCycleSettings({ onExpectedDateReminder: e.target.checked })}
              className="accent-[#6D4C7D]"
            />
            <span>
              {isBn
                ? 'সম্ভাব্য শুরুর তারিখেও রিমাইন্ডার দেখান'
                : 'Also schedule reminder on expected start date (Estimate Only)'}
            </span>
          </label>

          <div>
            <label className="block text-xs font-medium text-[#4A4252] mb-1">
              {isBn ? 'ব্যক্তিগত রিমাইন্ডার নোট (ঐচ্ছিক)' : 'Custom Reminder Note (Optional)'}
            </label>
            <input
              type="text"
              value={cycleSettings.customReminderNote}
              onChange={(e) => updateCycleSettings({ customReminderNote: e.target.value })}
              placeholder="e.g. Pack extra pads & pain relief patch in handbag"
              className="w-full rounded-xl border border-[#D8D0E0] bg-white px-3 py-2 text-xs"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-[#6D4C7D] py-2.5 text-sm font-semibold text-white hover:bg-[#5B3D6A]"
          >
            {isBn ? 'সাইকেল তথ্য সংরক্ষণ করুন' : 'Save Cycle & Reminder Settings'}
          </button>

          <p className="text-[11px] text-[#6B6175] leading-relaxed">
            {isBn
              ? 'সতর্কতা: ক্যালেন্ডার হিসাব কেবল ব্যক্তিগত প্রস্তুতির জন্য। জন্মনিয়ন্ত্রণ বা চিকিৎসা সিদ্ধান্তের জন্য নয়।'
              : 'Estimate Only: Calendar projections are personal estimates, not medical guarantees or contraception.'}
          </p>
        </form>

        {/* Menstrual Calendar */}
        <div className="lg:col-span-7 glass-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CalendarIcon className="h-5 w-5 text-[#6D4C7D]" />
              <h2 className="font-display text-xl font-semibold text-[#1F1A24]">{monthTitle}</h2>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Previous month"
                onClick={() =>
                  setCalDate((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1))
                }
                className="rounded-lg border border-[#E8E2EE] p-2 hover:bg-[#F5F2F8]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Next month"
                onClick={() =>
                  setCalDate((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1))
                }
                className="rounded-lg border border-[#E8E2EE] p-2 hover:bg-[#F5F2F8]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 text-center text-xs font-medium text-[#6B6175] pb-1">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d}>{d}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5 tabular-nums">
            {calendarDays.map((cell, idx) =>
              cell.day === null ? (
                <div key={`empty-${idx}`} className="h-10" />
              ) : (
                <div
                  key={cell.iso}
                  className={`h-10 rounded-xl flex items-center justify-center text-xs font-medium border ${
                    cell.type === 'logged'
                      ? 'bg-[#B84A62] border-[#B84A62] text-white'
                      : cell.type === 'estimated'
                      ? 'bg-[#F5F2F8] border-dashed border-[#6D4C7D] text-[#3E274B]'
                      : 'bg-[#FCFBF9] border-[#EFEAF4] text-[#4A4252]'
                  }`}
                >
                  {cell.day}
                </div>
              )
            )}
          </div>

          <div className="flex flex-wrap gap-5 pt-2 text-xs text-[#5A5063]">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded bg-[#B84A62]" />
              <span>{isBn ? 'নথিভুক্ত / রেকর্ডকৃত তারিখ' : 'Recorded / Logged Period Days'}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded bg-[#F5F2F8] border border-dashed border-[#6D4C7D]" />
              <span>{isBn ? 'আনুমানিক পরবর্তী পিরিয়ড (Estimate Only)' : 'Estimated Next Period (Estimate Only)'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Upcoming Reminders & Browser Limitations */}
      <section className="rounded-3xl bg-white border border-[#E8E2EE] p-6 sm:p-8 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-[#EFEAF4] pb-4">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-semibold text-[#1F1A24]">
              {isBn ? 'আসন্ন পিরিয়ড রিমাইন্ডার তালিকা' : 'Upcoming Local Reminders (Estimate Only)'}
            </h2>
            <p className="text-xs text-[#6B6175]">
              {isBn
                ? 'আপনার নির্ধারিত সময় ও দিন অনুযায়ী গণনাকৃত রিমাইন্ডার।'
                : `Scheduled for ${cycleSettings.preferredReminderTime} local device time based on your cycle estimate.`}
            </p>
          </div>
          <span className="text-xs font-semibold text-[#6D4C7D]">
            {cycleSummary.upcomingReminders.length} scheduled
          </span>
        </div>

        {cycleSummary.upcomingReminders.length === 0 ? (
          <div className="rounded-xl bg-[#FAF8FC] border border-[#EFEAF4] p-4 text-xs text-[#6B6175]">
            Enter your Last Period Start Date above to preview upcoming reminder dates and times.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-3">
            {cycleSummary.upcomingReminders.map((rem) => (
              <div key={rem.id} className="rounded-2xl bg-[#FAF8FC] border border-[#EFEAF4] p-4 space-y-2 text-xs">
                <div className="flex items-center justify-between font-semibold text-[#3E274B] tabular-nums">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-[#6D4C7D]" />
                    <span>
                      {rem.date} · {rem.time}
                    </span>
                  </span>
                  <span className="text-[10px] text-[#6D4C7D]">Estimate Only</span>
                </div>
                <div className="font-semibold text-[#1F1A24]">{isBn ? rem.titleBn : rem.titleEn}</div>
                <p className="text-[#5A5063]">{isBn ? rem.messageBn : rem.messageEn}</p>
              </div>
            ))}
          </div>
        )}

        <div className="rounded-xl bg-[#F5F2F8] border border-[#E8E2EE] p-4 flex items-start gap-2.5 text-xs text-[#4A4252]">
          <Info className="h-4 w-4 text-[#6D4C7D] shrink-0 mt-0.5" />
          <p>
            <strong>Honest Browser & PWA Limitation:</strong> Because HERORA stores your cycle
            privately on-device without a central cloud push server holding your health dates, browser
            notifications can only trigger while HERORA is open or running as an installed PWA with
            notification permission granted.
          </p>
        </div>
      </section>

      {/* Selective Period Reminder Sharing Bridge (Lives in HerEmergency Settings) */}
      <section className="rounded-3xl bg-[#F5F2F8] border border-[#E8E2EE] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2F5B48]">
            <ShieldCheck className="h-4 w-4" />
            <span>
              {cycleSettings.sharePeriodRemindersEnabled
                ? `Selective Sharing ON (${selectedShareContact?.name || 'No contact picked'})`
                : 'Selective Sharing is OFF by default'}
            </span>
          </div>
          <h2 className="font-display text-xl font-semibold text-[#1F1A24]">
            {isBn
              ? 'বিশ্বস্ত একজন মানুষের সাথে নির্বাচিত রিমাইন্ডার শেয়ার করতে চান?'
              : 'Optional: Share Selected Period Reminders via HerEmergency'}
          </h2>
          <p className="text-xs text-[#4A4252] max-w-2xl">
            {isBn
              ? 'গোপনীয়তা নিশ্চিত করতে এই সেটিংসটি হারইমার্জেন্সি-তে রাখা হয়েছে এবং ডিফল্টভাবে বন্ধ থাকে। আপনি চাইলে একজন বিশ্বস্ত ব্যক্তিকে বেছে নিয়ে নির্দিষ্ট রিমাইন্ডার বার্তা প্রিভিউ করতে পারেন।'
              : 'Controlled inside HerEmergency settings and OFF by default. You can enable it anytime, choose ONE trusted contact, inspect the exact notice, and disable sharing with one click.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('heremergency')}
          className="rounded-xl bg-[#6D4C7D] px-5 py-3 text-xs font-semibold text-white hover:bg-[#5B3D6A] whitespace-nowrap"
        >
          {isBn ? 'HerEmergency সেটিংস খুলুন' : 'Manage Sharing in HerEmergency'}
        </button>
      </section>

      {/* Editable Cycle History (Add, Edit & Delete) */}
      <section className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleHistorySubmit}
          className="lg:col-span-5 rounded-2xl bg-white border border-[#E8E2EE] p-6 space-y-3 h-fit"
        >
          <h3 className="font-display text-lg font-semibold text-[#1F1A24]">
            {editingLogId
              ? isBn
                ? 'সাইকেল রেকর্ড সম্পাদনা করুন'
                : 'Edit Cycle Record'
              : isBn
              ? 'সাইকেল ইতিহাস যোগ করুন'
              : 'Log Past or Current Cycle'}
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-[#6B6175] mb-1">Start Date</label>
              <input
                type="date"
                required
                value={newLogDate}
                onChange={(e) => setNewLogDate(e.target.value)}
                className="w-full rounded-xl border border-[#D8D0E0] px-3 py-2 text-xs tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs text-[#6B6175] mb-1">Duration (days)</label>
              <input
                type="number"
                min={1}
                max={12}
                value={newLogDuration}
                onChange={(e) => setNewLogDuration(Number(e.target.value) || 5)}
                className="w-full rounded-xl border border-[#D8D0E0] px-3 py-2 text-xs tabular-nums"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs text-[#6B6175] mb-1">Flow Intensity</label>
            <select
              value={newLogFlow}
              onChange={(e) => setNewLogFlow(e.target.value as 'light' | 'moderate' | 'heavy')}
              className="w-full rounded-xl border border-[#D8D0E0] px-3 py-2 text-xs"
            >
              <option value="light">Light</option>
              <option value="moderate">Moderate</option>
              <option value="heavy">Heavy</option>
            </select>
          </div>
          <input
            type="text"
            value={newLogNote}
            onChange={(e) => setNewLogNote(e.target.value)}
            placeholder="Optional symptom or mood note..."
            className="w-full rounded-xl border border-[#D8D0E0] px-3 py-2 text-xs"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#6D4C7D] py-2.5 text-xs font-semibold text-[#6D4C7D] hover:bg-[#F5F2F8]"
            >
              <Plus className="h-4 w-4" />
              <span>
                {editingLogId
                  ? isBn
                    ? 'রেকর্ড আপডেট করুন'
                    : 'Update Record'
                  : isBn
                  ? 'ইতিহাসে যোগ করুন'
                  : 'Add Cycle Record'}
              </span>
            </button>
            {editingLogId && (
              <button
                type="button"
                onClick={() => {
                  setEditingLogId(null);
                  setNewLogNote('');
                }}
                className="rounded-xl border border-[#D8D0E0] px-4 py-2.5 text-xs"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="lg:col-span-7 rounded-2xl bg-white border border-[#E8E2EE] p-6 space-y-3">
          <h3 className="font-display text-lg font-semibold text-[#1F1A24]">
            {isBn ? 'সংরক্ষিত সাইকেল ইতিহাস' : 'Saved Cycle History'}
          </h3>
          {cycleSettings.history.length === 0 ? (
            <p className="text-xs text-[#6B6175]">
              {isBn
                ? 'এখনো কোনো রেকর্ড যোগ করা হয়নি।'
                : 'No cycle entries logged yet. Add a record on the left to build your history.'}
            </p>
          ) : (
            <div className="divide-y divide-[#EFEAF4]">
              {cycleSettings.history.map((entry) => (
                <div key={entry.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-[#1F1A24] tabular-nums">
                      {entry.startDate} · {entry.durationDays} days
                    </div>
                    <div className="text-xs text-[#6B6175]">
                      Flow: {entry.flowIntensity}
                      {entry.notes ? ` · ${entry.notes}` : ''}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingLogId(entry.id);
                        setNewLogDate(entry.startDate);
                        setNewLogDuration(entry.durationDays);
                        setNewLogFlow(entry.flowIntensity);
                        setNewLogNote(entry.notes || '');
                      }}
                      aria-label="Edit cycle record"
                      className="rounded-lg p-2 text-[#4A4252] hover:bg-[#F5F2F8]"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteCycleLog(entry.id)}
                      aria-label="Delete cycle record"
                      className="rounded-lg p-2 text-[#9E3249] hover:bg-[#FDF2F4]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
      </div>
    </ModuleAtmosphere>
  );
};
