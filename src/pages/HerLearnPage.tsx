import React, { useMemo, useState } from 'react';
import { Bookmark, BookmarkCheck, BookOpen, Mic } from 'lucide-react';
import { ModuleAtmosphere } from '../components/ModuleAtmosphere';
import { useHerora } from '../context/HeroraContext';
import { LEARN_ARTICLES } from '../data/bangladeshData';
import type { LearnArticle } from '../types';

const LEARN_CATS: Array<{ id: 'all' | LearnArticle['category']; en: string; bn: string }> = [
  { id: 'all', en: 'All Guides', bn: 'সব গাইড' },
  { id: 'hygiene-safety', en: 'Hygiene Safety', bn: 'হাইজিন নিরাপত্তা' },
  { id: 'myth-vs-fact', en: 'Myth vs. Fact', bn: 'ভ্রান্ত ধারণা বনাম সত্য' },
  { id: 'product-guide', en: 'Product Literacy', bn: 'পণ্য পরিচিতি' },
  { id: 'wellness', en: 'Medical Awareness', bn: 'চিকিৎসা সচেতনতা' },
];

export const HerLearnPage: React.FC = () => {
  const { language, savedArticleIds, toggleSavedArticle, navigate } = useHerora();
  const isBn = language === 'bn';

  const [category, setCategory] = useState<'all' | LearnArticle['category']>('all');
  const [onlyOfflineSaved, setOnlyOfflineSaved] = useState(false);

  const visibleArticles = useMemo(() => {
    return LEARN_ARTICLES.filter((a) => {
      if (category !== 'all' && a.category !== category) return false;
      if (onlyOfflineSaved && !savedArticleIds.includes(a.id)) return false;
      return true;
    });
  }, [category, onlyOfflineSaved, savedArticleIds]);

  return (
    <ModuleAtmosphere variant="garden">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8 pb-24">
      <div className="grid gap-6 lg:grid-cols-12 lg:items-center border-b border-[#E8E2EE] pb-6">
        <div className="lg:col-span-8 space-y-2">
          <h1 className="font-display text-3xl font-semibold text-[#1F1A24]">
            {isBn ? 'হারলার্ন: বাংলা ও ইংরেজিতে হাইজিন শিক্ষা' : 'HerLearn: Hygiene & Menstrual Literacy'}
          </h1>
          <p className="text-sm text-[#5A5063] max-w-2xl">
            {isBn
              ? 'সহজ বাংলা ও ইংরেজিতে পিরিয়ড স্বাস্থ্যবিধি, পণ্যের পার্থক্য এবং প্রচলিত ভ্রান্ত ধারণা দূর করার বিশ্বস্ত রিসোর্স। অফলাইনে পড়ার জন্য সেভ করে রাখুন।'
              : 'Accessible Bangla and English guides on safe menstrual practices, myth vs. fact, and product literacy. Save articles for offline reading anytime.'}
          </p>
          <div className="pt-2 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => navigate('companion', { companionMode: 'voice' })}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#6D4C7D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5B3D6A]"
            >
              <Mic className="h-3.5 w-3.5" />
              <span>{isBn ? 'এআই-কে প্রশ্ন করুন' : 'Ask HERORA Companion'}</span>
            </button>
            <button
              type="button"
              onClick={() => setOnlyOfflineSaved((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-medium ${
                onlyOfflineSaved
                  ? 'bg-[#EFF5F1] border-[#3D6B58] text-[#2F5B48]'
                  : 'bg-white border-[#D8D0E0] text-[#3E274B]'
              }`}
            >
              <BookmarkCheck className="h-3.5 w-3.5" />
              <span>
                {isBn
                  ? `অফলাইন সেভ করা (${savedArticleIds.length})`
                  : `Saved for Offline (${savedArticleIds.length})`}
              </span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-4 h-44 overflow-hidden rounded-2xl border border-[#E8E2EE] bg-[#F5F2F8]">
          <img
            src="/src/assets/images/herlearn_education_cover_1795864110279.jpg"
            alt="Warm ginger tea, open journal, and organic cotton representing calm menstrual hygiene education"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        </div>
      </div>

      {/* Category Filter Buttons */}
      <div className="flex flex-wrap gap-2">
        {LEARN_CATS.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategory(cat.id)}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
              category === cat.id
                ? 'bg-[#6D4C7D] text-white'
                : 'bg-[#F5F2F8] text-[#4A4252] hover:bg-[#EAE3F0]'
            }`}
          >
            {isBn ? cat.bn : cat.en}
          </button>
        ))}
      </div>

      {/* Articles List */}
      {visibleArticles.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#E8E2EE] p-8 text-center text-sm text-[#6B6175]">
          {isBn
            ? 'কোনো সেভ করা গাইড নেই। যেকোনো গাইডের পাশে "অফলাইনে সেভ" চাপুন।'
            : 'No saved offline guides yet. Tap Save Offline on any article below.'}
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {visibleArticles.map((article) => {
            const isSaved = savedArticleIds.includes(article.id);
            return (
              <article
                key={article.id}
                className="glass-card card-3d-hover rounded-2xl p-6 space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#6B6175]">
                    <span className="inline-flex items-center gap-1.5">
                      <BookOpen className="h-3.5 w-3.5 text-[#6D4C7D]" />
                      <span>{article.readMinutes} min read</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleSavedArticle(article.id)}
                      className={`inline-flex items-center gap-1 text-xs font-medium ${
                        isSaved ? 'text-[#2F5B48]' : 'text-[#6D4C7D] hover:underline'
                      }`}
                    >
                      {isSaved ? (
                        <>
                          <BookmarkCheck className="h-3.5 w-3.5" />
                          <span>{isBn ? 'অফলাইনে সেভ করা' : 'Saved Offline'}</span>
                        </>
                      ) : (
                        <>
                          <Bookmark className="h-3.5 w-3.5" />
                          <span>{isBn ? 'অফলাইনে সেভ করুন' : 'Save for Offline'}</span>
                        </>
                      )}
                    </button>
                  </div>

                  <h2 className="font-display text-xl font-semibold text-[#1F1A24]">
                    {isBn ? article.titleBn : article.titleEn}
                  </h2>

                  <p className="text-xs font-medium text-[#6D4C7D]">
                    {isBn ? article.summaryBn : article.summaryEn}
                  </p>

                  <ul className="space-y-2 text-sm text-[#4A4252] leading-relaxed pt-1">
                    {(isBn ? article.bodyBn : article.bodyEn).map((para, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-[#6D4C7D] font-bold">·</span>
                        <span>{para}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-3 border-t border-[#EFEAF4] text-[11px] text-[#83788E]">
                  {article.sourceNote}
                </div>
              </article>
            );
          })}
        </div>
      )}
      </div>
    </ModuleAtmosphere>
  );
};
