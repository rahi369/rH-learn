import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Coins,
  Layers,
  Loader2,
  RotateCw,
  Shuffle,
  Sparkles,
} from 'lucide-react';
import { StudentLayout } from '../../components/StudentLayout';
import { FormattedMathText } from '../../components/FormattedMathText';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { HSC_FLASHCARDS_PACK, HSC_SUBJECTS_PACK } from '../../data/hscCurriculumPack';
import { HSC2_FLASHCARDS_PACK } from '../../data/hsc2/hsc2LessonsAndResources';
import { SCHOOL_FLASHCARDS_PACK, SCHOOL_SUBJECTS_PACK } from '../../data/schoolCurriculumPack';
import { postAiJson } from '../../services/aiClient';
import {
  academicYearToClassId,
  computeSm2Update,
  getExtrasState,
  isJuniorClass,
  isSm2CardDue,
  matchesStudentClassAndGroup,
  saveExtrasState,
  Sm2CardRecord,
} from '../../services/studyExtrasService';
import { FlashcardItem, HscGroupId } from '../../types';

const MASTERED_STORAGE_KEY = 'rh_flashcards_mastered_v1';
const COMBINED_FLASHCARDS = [...SCHOOL_FLASHCARDS_PACK, ...HSC_FLASHCARDS_PACK, ...HSC2_FLASHCARDS_PACK];
const COMBINED_SUBJECTS = [...SCHOOL_SUBJECTS_PACK, ...HSC_SUBJECTS_PACK];

export function FlashcardsPage() {
  const { t, lang } = useLanguage();
  const { firebaseUser, profile } = useAuth();
  const [cards, setCards] = useState<FlashcardItem[]>(COMBINED_FLASHCARDS);
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [dueOnly, setDueOnly] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [sm2Map, setSm2Map] = useState<Record<string, Sm2CardRecord>>(() =>
    getExtrasState(firebaseUser?.uid).sm2Cards
  );
  const [coinsEarnedFeedback, setCoinsEarnedFeedback] = useState<string | null>(null);

  // Mastered cards persisted in localStorage
  const [masteredIds, setMasteredIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(MASTERED_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    setSm2Map(getExtrasState(firebaseUser?.uid).sm2Cards);
  }, [firebaseUser?.uid]);

  useEffect(() => {
    try {
      localStorage.setItem(MASTERED_STORAGE_KEY, JSON.stringify(masteredIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [masteredIds]);

  const allowedSubjectIdSet = useMemo(() => {
    if (!profile) return null;
    const classId = profile.classId || academicYearToClassId(profile.academicYear);
    const groupId: HscGroupId = isJuniorClass(classId)
      ? 'general'
      : profile.groupId || 'science';
    return new Set(
      COMBINED_SUBJECTS.filter((s) =>
        matchesStudentClassAndGroup(s, classId, groupId, false)
      ).map((s) => s.id)
    );
  }, [profile]);

  const sortedSubjects = useMemo(() => {
    if (!allowedSubjectIdSet) return COMBINED_SUBJECTS;
    return COMBINED_SUBJECTS.filter((s) => allowedSubjectIdSet.has(s.id));
  }, [allowedSubjectIdSet]);

  const [aiSubject, setAiSubject] = useState(sortedSubjects[0]?.nameBn || 'পদার্থবিজ্ঞান ১ম পত্র');
  const initializedSubjectRef = useRef(false);
  useEffect(() => {
    if (!initializedSubjectRef.current && sortedSubjects.length > 0 && profile) {
      initializedSubjectRef.current = true;
      setAiSubject(lang === 'bn' ? sortedSubjects[0].nameBn : sortedSubjects[0].nameEn);
    }
  }, [profile, sortedSubjects, lang]);

  const [aiChapter, setAiChapter] = useState('');
  const [aiCount, setAiCount] = useState(6);
  const [generating, setGenerating] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const scopedCards = useMemo(() => {
    if (!allowedSubjectIdSet) return cards;
    return cards.filter(
      (c) => c.subjectId === 'ai-custom' || allowedSubjectIdSet.has(c.subjectId)
    );
  }, [cards, allowedSubjectIdSet]);

  const subjectTabs = useMemo(() => {
    const map = new Map<string, { id: string; labelBn: string; labelEn: string }>();
    for (const c of scopedCards) {
      if (!map.has(c.subjectId)) {
        map.set(c.subjectId, {
          id: c.subjectId,
          labelBn: c.subjectLabelBn,
          labelEn: c.subjectLabelEn,
        });
      }
    }
    return Array.from(map.values());
  }, [scopedCards]);

  const dueCount = useMemo(
    () => scopedCards.filter((c) => isSm2CardDue(sm2Map[c.id])).length,
    [scopedCards, sm2Map]
  );

  const filteredCards = useMemo(() => {
    return scopedCards.filter((c) => {
      if (selectedSubject !== 'all' && c.subjectId !== selectedSubject) return false;
      if (dueOnly && !isSm2CardDue(sm2Map[c.id])) return false;
      return true;
    });
  }, [scopedCards, selectedSubject, dueOnly, sm2Map]);

  useEffect(() => {
    setCurrentIndex(0);
    setFlipped(false);
  }, [selectedSubject, dueOnly]);

  const activeCard = filteredCards[currentIndex] || null;
  const masteredSet = useMemo(() => new Set(masteredIds), [masteredIds]);
  const masteredInView = filteredCards.filter((c) => masteredSet.has(c.id)).length;

  const goPrev = () => {
    if (filteredCards.length === 0) return;
    setFlipped(false);
    setCurrentIndex((prev) => (prev - 1 + filteredCards.length) % filteredCards.length);
  };

  const goNext = () => {
    if (filteredCards.length === 0) return;
    setFlipped(false);
    setCurrentIndex((prev) => (prev + 1) % filteredCards.length);
  };

  const handleShuffle = () => {
    setCards((prev) => {
      const copy = [...prev];
      for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    });
    setCurrentIndex(0);
    setFlipped(false);
  };

  const handleSm2Rate = (cardId: string, quality: 1 | 3 | 4 | 5) => {
    const prevRec = sm2Map[cardId];
    const nextRec = computeSm2Update(prevRec, quality);
    const updatedMap = { ...sm2Map, [cardId]: nextRec };
    setSm2Map(updatedMap);

    const extras = getExtrasState(firebaseUser?.uid);
    const bonusCoins = quality >= 4 ? 3 : quality === 3 ? 1 : 0;
    saveExtrasState(firebaseUser?.uid, {
      ...extras,
      sm2Cards: updatedMap,
      studyCoins: extras.studyCoins + bonusCoins,
      skillPoints: extras.skillPoints + (quality >= 4 ? 5 : 2),
    });

    setMasteredIds((prev) => {
      if (quality >= 4) {
        return prev.includes(cardId) ? prev : [...prev, cardId];
      }
      if (quality === 1) {
        return prev.filter((id) => id !== cardId);
      }
      return prev;
    });

    const intervalText =
      nextRec.intervalDays === 0
        ? t('আজই আবার দেখাবে', 'Scheduled again today')
        : t(`${nextRec.intervalDays} দিন পর রিভিশন`, `Next review in ${nextRec.intervalDays}d`);
    setCoinsEarnedFeedback(
      bonusCoins > 0 ? `${intervalText} · +${bonusCoins} Coins` : intervalText
    );

    if (filteredCards.length > 1) {
      goNext();
    } else {
      setFlipped(false);
    }
  };

  const handleGenerateAiCards = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiSubject.trim()) return;
    setGenerating(true);
    setAiError(null);
    try {
      const data = await postAiJson<{ cards?: FlashcardItem[] }>(
        '/api/ai/generate-flashcards',
        {
          subject: aiSubject.trim(),
          chapter: aiChapter.trim(),
          count: aiCount,
          language: lang,
        }
      );
      const newCards = Array.isArray(data.cards) ? data.cards : [];
      if (newCards.length > 0) {
        setCards((prev) => [...newCards, ...prev]);
        setSelectedSubject('ai-custom');
        setDueOnly(false);
        setCurrentIndex(0);
        setFlipped(false);
      } else {
        setAiError(t('কার্ড তৈরি করা যায়নি। আবার চেষ্টা করুন।', 'No cards returned. Please retry.'));
      }
    } catch (err) {
      setAiError(
        err instanceof Error
          ? err.message
          : t('সার্ভারের সাথে সংযোগ করা যায়নি।', 'Could not reach AI flashcard service.')
      );
    } finally {
      setGenerating(false);
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      } else if (e.key === ' ') {
        e.preventDefault();
        setFlipped((f) => !f);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const activeSm2 = activeCard ? sm2Map[activeCard.id] : undefined;

  return (
    <StudentLayout
      title={t('ফ্ল্যাশকার্ড ও স্পেসড রিপিটিশন ভল্ট', 'Flashcards & SM-2 Spaced Repetition')}
      subtitle={t(
        'বৈজ্ঞানিক SM-2 স্পেসড রিপিটিশন অ্যালগরিদমে সূত্র ও সংজ্ঞা স্থায়ীভাবে মনে রাখুন — সাথে ফ্রি AI কার্ড',
        'Lock in HSC formulas & definitions with SM-2 spaced repetition scheduling and free AI cards'
      )}
    >
      <div className="space-y-6">
        {/* Subject Filter Tabs & Progress */}
        <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#203A32] dark:text-[#D8B878]" aria-hidden="true" />
                <span className="text-sm font-semibold">
                  {t(
                    `আয়ত্ত হয়েছে: ${masteredInView} / ${filteredCards.length} কার্ড`,
                    `Mastered: ${masteredInView} / ${filteredCards.length} cards`
                  )}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setDueOnly((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  dueOnly
                    ? 'border-[#203A32] bg-[#203A32] text-white dark:border-[#D8B878] dark:bg-[#D8B878] dark:text-[#101714]'
                    : 'border-[#202824]/15 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/5'
                }`}
              >
                <CalendarClock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t(`আজকের ডিউ কার্ড (${dueCount})`, `Due Today (${dueCount})`)}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleShuffle}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#202824]/15 dark:border-white/15 text-xs font-semibold hover:bg-black/5 dark:hover:bg-white/5 whitespace-nowrap shrink-0"
            >
              <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t('এলোমেলো করুন', 'Shuffle Deck')}</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedSubject('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                selectedSubject === 'all'
                  ? 'bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714]'
                  : 'bg-[#F7F5F0] dark:bg-[#101714] text-[#202824]/80 dark:text-[#F2EFE9]/80'
              }`}
            >
              {t(`সকল (${scopedCards.length})`, `All (${scopedCards.length})`)}
            </button>
            {subjectTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedSubject(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  selectedSubject === tab.id
                    ? 'bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714]'
                    : 'bg-[#F7F5F0] dark:bg-[#101714] text-[#202824]/80 dark:text-[#F2EFE9]/80'
                }`}
              >
                {tab.id === 'ai-custom'
                  ? t('AI জেনারেটেড', 'AI Generated')
                  : lang === 'bn'
                  ? tab.labelBn
                  : tab.labelEn}
              </button>
            ))}
          </div>
        </div>

        {coinsEarnedFeedback && (
          <div
            role="status"
            className="rounded-lg border border-[#203A32]/20 dark:border-[#D8B878]/30 bg-[#FFFFFF] dark:bg-[#17211D] px-4 py-2.5 flex items-center gap-2 text-xs font-semibold text-[#203A32] dark:text-[#D8B878]"
          >
            <Coins className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{coinsEarnedFeedback}</span>
          </div>
        )}

        {/* Active Interactive Flip Card */}
        {!activeCard ? (
          <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-8 text-center space-y-3">
            <CheckCircle2 className="w-8 h-8 mx-auto text-emerald-700 dark:text-emerald-300" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold">
              {t('আজকের ডিউ কার্ড শেষ হয়েছে!', 'All Due Cards Reviewed!')}
            </h2>
            <p className="text-sm text-[#202824]/70 dark:text-[#F2EFE9]/70">
              {t(
                'সব কার্ড দেখতে "আজকের ডিউ কার্ড" ফিল্টার বন্ধ করুন অথবা নিচে নতুন AI ফ্ল্যাশকার্ড তৈরি করুন।',
                'Disable the "Due Today" filter to revisit every card, or generate new AI cards below.'
              )}
            </p>
            <button
              type="button"
              onClick={() => setDueOnly(false)}
              className="px-4 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold"
            >
              {t('সব কার্ড দেখুন', 'Show All Cards')}
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="w-full rounded-2xl border border-[#202824]/15 dark:border-white/15 bg-[#FFFFFF] dark:bg-[#17211D] p-6 sm:p-10 min-h-[260px] flex flex-col justify-between gap-6 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-semibold text-[#315B4D] dark:text-[#D8B878]">
                  {lang === 'bn'
                    ? `${activeCard.subjectLabelBn} · ${activeCard.topicBn}`
                    : `${activeCard.subjectLabelEn} · ${activeCard.topicEn}`}
                </span>
                <div className="flex items-center gap-3 text-xs font-mono tabular-nums text-[#202824]/60 dark:text-[#F2EFE9]/60">
                  {activeSm2 && (
                    <span>
                      {activeSm2.intervalDays > 0
                        ? t(`রিভিশন ব্যবধান: ${activeSm2.intervalDays}d`, `Interval: ${activeSm2.intervalDays}d`)
                        : t('রিভিশন: আজ', 'Due: Today')}
                    </span>
                  )}
                  <span>
                    {currentIndex + 1} / {filteredCards.length}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setFlipped((f) => !f)}
                className="text-left w-full py-2"
              >
                {!flipped ? (
                  <div className="py-4 space-y-2 text-center">
                    <p className="text-xs uppercase tracking-wider text-[#202824]/50 dark:text-[#F2EFE9]/50">
                      {t('প্রশ্ন / সূত্রের নাম', 'Prompt / Concept')}
                    </p>
                    <h2 className="font-display text-xl sm:text-2xl font-bold leading-relaxed">
                      {activeCard.front}
                    </h2>
                  </div>
                ) : (
                  <div className="py-2 space-y-4">
                    <p className="text-xs uppercase tracking-wider text-[#315B4D] dark:text-[#D8B878]">
                      {t('উত্তর ও মূল সূত্র', 'Answer & Key Formula')}
                    </p>
                    <FormattedMathText
                      text={activeCard.back}
                      className="text-base sm:text-lg font-semibold text-[#202824] dark:text-[#F2EFE9]"
                    />
                    {(activeCard.tipBn || activeCard.tipEn) && (
                      <div className="p-3.5 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] border border-[#202824]/10 dark:border-white/10 text-xs sm:text-sm text-[#202824]/80 dark:text-[#F2EFE9]/80">
                        <span className="font-semibold text-[#203A32] dark:text-[#D8B878]">
                          {t('বোর্ড টিপস: ', 'Exam Tip: ')}
                        </span>
                        {lang === 'bn' ? activeCard.tipBn || activeCard.tipEn : activeCard.tipEn || activeCard.tipBn}
                      </div>
                    )}
                  </div>
                )}
              </button>

              <div className="flex items-center justify-between text-xs text-[#202824]/60 dark:text-[#F2EFE9]/60">
                <button
                  type="button"
                  onClick={() => setFlipped((f) => !f)}
                  className="inline-flex items-center gap-1.5 hover:text-[#203A32] dark:hover:text-[#D8B878]"
                >
                  <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {flipped
                      ? t('প্রশ্ন দেখতে ক্লিক করুন (Space)', 'Click or press Space to see prompt')
                      : t('উত্তর ও সূত্র দেখতে ক্লিক করুন (Space)', 'Click or press Space to reveal answer')}
                  </span>
                </button>
                {masteredSet.has(activeCard.id) && (
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t('আয়ত্ত হয়েছে', 'Mastered')}</span>
                  </span>
                )}
              </div>
            </div>

            {/* SM-2 Rating & Navigation Controls */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={goPrev}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#FFFFFF] dark:bg-[#17211D] text-xs font-semibold min-h-[40px]"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>{t('আগের কার্ড', 'Previous')}</span>
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#FFFFFF] dark:bg-[#17211D] text-xs font-semibold min-h-[40px]"
                >
                  <span>{t('পরের কার্ড', 'Next')}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="grid grid-cols-2 sm:flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSm2Rate(activeCard.id, 1)}
                  className="px-3.5 py-2.5 rounded-lg border border-red-600/30 text-red-700 dark:text-red-300 text-xs font-semibold min-h-[40px] whitespace-nowrap"
                >
                  {t('আবার (আজ)', 'Again (Today)')}
                </button>
                <button
                  type="button"
                  onClick={() => handleSm2Rate(activeCard.id, 3)}
                  className="px-3.5 py-2.5 rounded-lg border border-amber-600/30 text-amber-800 dark:text-amber-200 text-xs font-semibold min-h-[40px] whitespace-nowrap"
                >
                  {t('কঠিন (১ দিন)', 'Hard (1d)')}
                </button>
                <button
                  type="button"
                  onClick={() => handleSm2Rate(activeCard.id, 4)}
                  className="px-3.5 py-2.5 rounded-lg border border-[#203A32]/30 dark:border-[#D8B878]/40 text-[#203A32] dark:text-[#D8B878] text-xs font-semibold min-h-[40px] whitespace-nowrap"
                >
                  {t('ভালো (+৩ কয়েন)', 'Good (+3 Coins)')}
                </button>
                <button
                  type="button"
                  onClick={() => handleSm2Rate(activeCard.id, 5)}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold min-h-[40px] whitespace-nowrap"
                >
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>{t('সহজ (আয়ত্ত)', 'Easy (Mastered)')}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* AI Flashcard Deck Generator */}
        <form
          onSubmit={handleGenerateAiCards}
          className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-4"
        >
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#203A32] dark:text-[#D8B878]" aria-hidden="true" />
            <h3 className="font-display text-base font-bold">
              {t('যেকোনো অধ্যায়ের AI ফ্ল্যাশকার্ড তৈরি করুন (ফ্রি)', 'Generate Custom AI Formula Cards (Free)')}
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1 text-[#202824]/75 dark:text-[#F2EFE9]/75">
                {t('বিষয়', 'Subject')}
              </label>
              <select
                value={aiSubject}
                onChange={(e) => setAiSubject(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
              >
                {sortedSubjects.map((s) => {
                  const label = lang === 'bn' ? s.nameBn : s.nameEn;
                  return (
                    <option key={s.id} value={label}>
                      {label}
                    </option>
                  );
                })}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1 text-[#202824]/75 dark:text-[#F2EFE9]/75">
                {t('অধ্যায় / টপিক', 'Chapter / Topic')}
              </label>
              <input
                type="text"
                placeholder={t('যেমন: ভেক্টর বা জৈব রসায়ন', 'e.g. Calculus, Optics')}
                value={aiChapter}
                onChange={(e) => setAiChapter(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1 text-[#202824]/75 dark:text-[#F2EFE9]/75">
                {t('কার্ড সংখ্যা', 'Card Count')}
              </label>
              <select
                value={aiCount}
                onChange={(e) => setAiCount(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
              >
                <option value={4}>4</option>
                <option value={6}>6</option>
                <option value={8}>8</option>
              </select>
            </div>
          </div>

          {aiError && (
            <p className="text-xs text-red-700 dark:text-red-300">{aiError}</p>
          )}

          <button
            type="submit"
            disabled={generating}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold min-h-[40px] disabled:opacity-50"
          >
            {generating ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Sparkles className="w-4 h-4" aria-hidden="true" />
            )}
            <span>
              {generating
                ? t('কার্ড তৈরি হচ্ছে...', 'Generating Cards...')
                : t('AI ফ্ল্যাশকার্ড তৈরি করুন', 'Generate AI Flashcards')}
            </span>
          </button>
        </form>
      </div>
    </StudentLayout>
  );
}
