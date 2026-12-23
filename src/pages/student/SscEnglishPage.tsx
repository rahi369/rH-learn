import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Eye,
  EyeOff,
  FileText,
  Lightbulb,
  Play,
  RotateCcw,
  Sparkles,
  Table2,
  XCircle,
} from 'lucide-react';
import { StudentLayout } from '../../components/StudentLayout';
import { AskAiContextPayload, AskAiModal } from '../../components/AskAiModal';
import { useLanguage } from '../../context/LanguageContext';
import {
  DEFAULT_SSC_ENGLISH_BLUEPRINT,
  SSC_ENGLISH_SECTION_META,
} from '../../data/class10/class10EnglishBank';
import {
  DEFAULT_HSC2_ENGLISH_BLUEPRINT,
  HSC2_ENGLISH_SECTION_META,
} from '../../data/hsc2/hsc2EnglishBank';
import {
  fetchEnglishBlueprint,
  fetchEnglishTasks,
} from '../../services/firestoreService';
import {
  EnglishExamBlueprint,
  EnglishSectionType,
  EnglishTaskItem,
} from '../../types';

function countWords(text: string): number {
  const clean = text.trim();
  return clean ? clean.split(/\s+/).length : 0;
}

export function SscEnglishPage({
  targetClassId = 'class-10',
}: {
  targetClassId?: 'class-10' | 'hsc-2nd';
}) {
  const { t, lang } = useLanguage();
  const isHsc = targetClassId === 'hsc-2nd';
  const defaultBlueprint = isHsc ? DEFAULT_HSC2_ENGLISH_BLUEPRINT : DEFAULT_SSC_ENGLISH_BLUEPRINT;
  const sectionMetaMap = isHsc ? HSC2_ENGLISH_SECTION_META : SSC_ENGLISH_SECTION_META;

  const [loading, setLoading] = useState(true);
  const [blueprint, setBlueprint] = useState<EnglishExamBlueprint>(defaultBlueprint);
  const [tasks, setTasks] = useState<EnglishTaskItem[]>([]);

  const [activePaper, setActivePaper] = useState<'1st Paper' | '2nd Paper'>('1st Paper');
  const [selectedSection, setSelectedSection] = useState<EnglishSectionType | 'all'>('all');
  const [showBlueprintTable, setShowBlueprintTable] = useState(false);

  const [studyMode, setStudyMode] = useState<'practice' | 'test'>('practice');
  const [testStarted, setTestStarted] = useState(false);
  const [testSubmitted, setTestSubmitted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);

  // Per sub-question answers & text drafts keyed by `${taskId}:${subQId}` or taskId
  const [optionAnswers, setOptionAnswers] = useState<Record<string, string>>({});
  const [textAnswers, setTextAnswers] = useState<Record<string, string>>({});
  const [revealedSubIds, setRevealedSubIds] = useState<Set<string>>(new Set());
  const [revealedTaskIds, setRevealedTaskIds] = useState<Set<string>>(new Set());
  const [askAiPayload, setAskAiPayload] = useState<AskAiContextPayload | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const [bp, list] = await Promise.all([
          fetchEnglishBlueprint(targetClassId),
          fetchEnglishTasks({ classId: targetClassId }),
        ]);
        if (!active) return;
        setBlueprint(bp);
        setTasks(list.filter((item) => item.isPublished));
      } catch (err) {
        console.error('Failed to load English Studio:', err);
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [targetClassId]);

  const paperSections = useMemo(
    () =>
      blueprint.sections
        .filter((s) => s.paper === activePaper && s.isEnabled)
        .sort((a, b) => a.order - b.order),
    [blueprint.sections, activePaper]
  );

  useEffect(() => {
    if (
      selectedSection !== 'all' &&
      !paperSections.some((s) => s.sectionType === selectedSection)
    ) {
      setSelectedSection('all');
    }
  }, [activePaper, paperSections, selectedSection]);

  const filteredTasks = useMemo(() => {
    const enabledSet = new Set(paperSections.map((s) => s.sectionType));
    return tasks.filter((item) => {
      if (item.paper !== activePaper) return false;
      if (!enabledSet.has(item.sectionType)) return false;
      if (selectedSection !== 'all' && item.sectionType !== selectedSection) return false;
      return true;
    });
  }, [tasks, activePaper, paperSections, selectedSection]);

  const totalSectionMarks = useMemo(() => {
    if (selectedSection === 'all') {
      return activePaper === '1st Paper'
        ? blueprint.paper1TotalMarks
        : blueprint.paper2TotalMarks;
    }
    const sec = paperSections.find((s) => s.sectionType === selectedSection);
    return sec?.marks ?? 10;
  }, [selectedSection, activePaper, blueprint, paperSections]);

  useEffect(() => {
    if (studyMode !== 'test' || !testStarted || testSubmitted) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          setTestSubmitted(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [studyMode, testStarted, testSubmitted]);

  const startTimedTest = () => {
    const marksBudget = filteredTasks.reduce((sum, item) => sum + (item.marks || 5), 0) || totalSectionMarks;
    setOptionAnswers({});
    setTextAnswers({});
    setRevealedSubIds(new Set());
    setRevealedTaskIds(new Set());
    setTestSubmitted(false);
    setTestStarted(true);
    setStudyMode('test');
    setSecondsLeft(Math.max(180, marksBudget * 90));
  };

  const resetToPractice = () => {
    setStudyMode('practice');
    setTestStarted(false);
    setTestSubmitted(false);
  };

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const testScoreSummary = useMemo(() => {
    let totalGradable = 0;
    let correctGradable = 0;
    filteredTasks.forEach((task) => {
      (task.subQuestions || []).forEach((sq) => {
        if (sq.options && sq.options.length > 0) {
          totalGradable += 1;
          const chosen = optionAnswers[`${task.id}:${sq.id}`];
          if (chosen && chosen === sq.answer) {
            correctGradable += 1;
          }
        }
      });
    });
    return { totalGradable, correctGradable };
  }, [filteredTasks, optionAnswers]);

  const toggleRevealTask = (taskId: string) => {
    setRevealedTaskIds((prev) => {
      const next = new Set(prev);
      if (next.has(taskId)) next.delete(taskId);
      else next.add(taskId);
      return next;
    });
  };

  const toggleRevealSub = (key: string) => {
    setRevealedSubIds((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  return (
    <StudentLayout
      title={
        isHsc
          ? t('HSC English Studio (দ্বাদশ শ্রেণি — ১ম ও ২য় পত্র)', 'HSC English Studio (Class 12 — Paper 1 & 2)')
          : t('SSC English Studio (১ম ও ২য় পত্র)', 'SSC English Studio (Paper 1 & 2)')
      }
      subtitle={
        isHsc
          ? t(
              'NCTB HSC ২য় বর্ষের ১৯টি ইংরেজি সেকশন — প্যাসেজ, ফ্লো-চার্ট, মডিফায়ার, ন্যারেশন ও রাইটিং প্র্যাকটিস',
              'All 19 NCTB HSC Class 12 English sections: passages, flow-charts, modifiers, narration & writing'
            )
          : t(
              'NCTB SSC পরীক্ষার ১৯টি ইংরেজি সেকশন — প্যাসেজ, গ্রামার ও রাইটিং প্র্যাকটিস ও টাইমড টেস্ট',
              'All 19 NCTB SSC English sections: passages, grammar drills, writing tasks & timed tests'
            )
      }
    >
      <div className="space-y-6">
        {/* Top Controls & Paper Switcher */}
        <section className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              to={isHsc ? '/subjects/english-2nd' : '/subjects/c10-english'}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#203A32] dark:text-[#D8B878] hover:underline"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>{t('English বিষয়ে ফিরুন', 'Back to English Subject')}</span>
            </Link>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowBlueprintTable((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#202824]/15 dark:border-white/15 text-xs font-semibold hover:border-[#203A32]/40"
              >
                <Table2 className="w-3.5 h-3.5 text-[#315B4D] dark:text-[#D8B878]" aria-hidden="true" />
                <span>{t('নম্বর বণ্টন কাঠামো', 'Exam Blueprint')}</span>
                {showBlueprintTable ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>

              <div className="inline-flex items-center p-1 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] border border-[#202824]/10 dark:border-white/10">
                <button
                  type="button"
                  onClick={resetToPractice}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                    studyMode === 'practice'
                      ? 'bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714]'
                      : 'text-[#202824]/70 dark:text-[#F2EFE9]/70'
                  }`}
                >
                  {t('অনুশীলন মোড', 'Practice Mode')}
                </button>
                <button
                  type="button"
                  onClick={startTimedTest}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                    studyMode === 'test'
                      ? 'bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714]'
                      : 'text-[#202824]/70 dark:text-[#F2EFE9]/70'
                  }`}
                >
                  <Play className="w-3 h-3" aria-hidden="true" />
                  <span>{t('টাইমড টেস্ট', 'Timed Test')}</span>
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-1.5 p-1 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] border border-[#202824]/10 dark:border-white/10">
              {(
                [
                  { id: '1st Paper', label: t(`ইংরেজি ১ম পত্র (${blueprint.paper1TotalMarks} নম্বর)`, `English 1st Paper (${blueprint.paper1TotalMarks} Marks)`) },
                  { id: '2nd Paper', label: t(`ইংরেজি ২য় পত্র (${blueprint.paper2TotalMarks} নম্বর)`, `English 2nd Paper (${blueprint.paper2TotalMarks} Marks)`) },
                ] as const
              ).map((paperTab) => (
                <button
                  key={paperTab.id}
                  type="button"
                  onClick={() => {
                    setActivePaper(paperTab.id);
                    setTestStarted(false);
                    setTestSubmitted(false);
                  }}
                  className={`px-4 py-2 rounded-md text-xs sm:text-sm font-semibold transition-colors ${
                    activePaper === paperTab.id
                      ? 'bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714]'
                      : 'text-[#202824]/75 dark:text-[#F2EFE9]/75'
                  }`}
                >
                  {paperTab.label}
                </button>
              ))}
            </div>

            {studyMode === 'test' && testStarted && (
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] border border-[#203A32]/25 dark:border-[#D8B878]/35 font-mono text-xs font-bold tabular-nums text-[#203A32] dark:text-[#D8B878]">
                  <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                  {formatTimer(secondsLeft)}
                </span>
                {!testSubmitted ? (
                  <button
                    type="button"
                    onClick={() => setTestSubmitted(true)}
                    className="px-3.5 py-1.5 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold"
                  >
                    {t('টেস্ট জমা দিন', 'Submit Test')}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={startTimedTest}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#202824]/15 dark:border-white/15 text-xs font-semibold"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t('পুনরায় দিন', 'Retake')}</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Admin-Configurable Blueprint Table */}
          {showBlueprintTable && (
            <div className="rounded-lg border border-[#202824]/10 dark:border-white/10 bg-[#F7F5F0] dark:bg-[#101714] p-4 space-y-2.5 overflow-x-auto">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-bold text-[#315B4D] dark:text-[#D8B878]">
                  {lang === 'bn' ? blueprint.titleBn : blueprint.titleEn} — {activePaper}
                </p>
                <span className="text-[11px] font-mono text-[#202824]/60 dark:text-[#F2EFE9]/60">
                  {t('অ্যাডমিন প্যানেল থেকে পরিবর্তনযোগ্য', 'Admin-Configurable Board Structure')}
                </span>
              </div>
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[#202824]/15 dark:border-white/15 text-[#202824]/70 dark:text-[#F2EFE9]/70">
                    <th className="py-1.5 pr-3">{t('সেকশন', 'Section')}</th>
                    <th className="py-1.5 pr-3">{t('প্রশ্ন সংখ্যা', 'Items')}</th>
                    <th className="py-1.5 pr-3">{t('নম্বর', 'Marks')}</th>
                    <th className="py-1.5">{t('নির্দেশনা', 'Guideline')}</th>
                  </tr>
                </thead>
                <tbody>
                  {paperSections.map((sec) => (
                    <tr key={sec.sectionType} className="border-b last:border-b-0 border-[#202824]/10 dark:border-white/10">
                      <td className="py-2 pr-3 font-semibold">{lang === 'bn' ? sec.titleBn : sec.titleEn}</td>
                      <td className="py-2 pr-3 font-mono">{sec.questionCount}</td>
                      <td className="py-2 pr-3 font-mono font-bold text-[#203A32] dark:text-[#D8B878]">{sec.marks}</td>
                      <td className="py-2 text-[#202824]/75 dark:text-[#F2EFE9]/75">{sec.guidelines || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* 19-Section Module Selector Chips */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#315B4D] dark:text-[#D8B878]">
              {t(`${activePaper}-এর মডিউল নির্বাচন করুন:`, `Select ${activePaper} Module:`)}
            </p>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedSection('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  selectedSection === 'all'
                    ? 'bg-[#203A32] text-white border-[#203A32] dark:bg-[#D8B878] dark:text-[#101714] dark:border-[#D8B878]'
                    : 'bg-[#F7F5F0] dark:bg-[#101714] border-[#202824]/10 dark:border-white/10'
                }`}
              >
                {t(`সব (${paperSections.length})`, `All Modules (${paperSections.length})`)}
              </button>
              {paperSections.map((sec) => (
                <button
                  key={sec.sectionType}
                  type="button"
                  onClick={() => setSelectedSection(sec.sectionType)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    selectedSection === sec.sectionType
                      ? 'bg-[#203A32] text-white border-[#203A32] dark:bg-[#D8B878] dark:text-[#101714] dark:border-[#D8B878]'
                      : 'bg-[#F7F5F0] dark:bg-[#101714] border-[#202824]/10 dark:border-white/10'
                  }`}
                >
                  {lang === 'bn' ? sec.titleBn : sec.titleEn} ({sec.marks}m)
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Timed Test Result Summary Banner */}
        {studyMode === 'test' && testSubmitted && (
          <section className="rounded-xl border border-emerald-700/30 bg-emerald-700/10 p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="font-display text-base font-bold text-emerald-900 dark:text-emerald-200">
                {isHsc
                  ? t('HSC English টেস্ট জমা সম্পন্ন', 'HSC English Timed Test Submitted')
                  : t('SSC English টেস্ট জমা সম্পন্ন', 'SSC English Timed Test Submitted')}
              </h2>
              <p className="text-xs sm:text-sm text-[#202824]/85 dark:text-[#F2EFE9]/85">
                {testScoreSummary.totalGradable > 0
                  ? t(
                      `অবজেক্টিভ/MCQ স্কোর: ${testScoreSummary.correctGradable} / ${testScoreSummary.totalGradable} সঠিক। লিখিত ও শূন্যস্থান অংশ নিচের আদর্শ উত্তর দেখে যাচাই করুন।`,
                      `Auto-graded items: ${testScoreSummary.correctGradable} / ${testScoreSummary.totalGradable} correct. Compare written/blank items with model answers below.`
                    )
                  : t(
                      'টেস্ট জমা হয়েছে। নিচে প্রতিটি অংশের আদর্শ উত্তর ও টিপস উন্মুক্ত করা হয়েছে।',
                      'Test submitted. All model answers and grammar tips are now unlocked below.'
                    )}
              </p>
            </div>
            <button
              type="button"
              onClick={resetToPractice}
              className="px-4 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold"
            >
              {t('অনুশীলন মোডে ফিরুন', 'Back to Practice Mode')}
            </button>
          </section>
        )}

        {/* Tasks List */}
        {loading ? (
          <div className="space-y-4">
            <div className="h-44 rounded-xl bg-[#FFFFFF] dark:bg-[#17211D] animate-pulse" />
            <div className="h-44 rounded-xl bg-[#FFFFFF] dark:bg-[#17211D] animate-pulse" />
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-8 text-center space-y-3">
            <BookOpen className="w-8 h-8 mx-auto text-[#203A32] dark:text-[#D8B878]" aria-hidden="true" />
            <h2 className="font-display text-base font-semibold">
              {t('এই সেকশনে কোনো টাস্ক পাওয়া যায়নি', 'No Tasks Available in This Section')}
            </h2>
            <button
              type="button"
              onClick={() => setSelectedSection('all')}
              className="px-4 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold"
            >
              {t('সব সেকশন দেখুন', 'Show All Modules')}
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            {filteredTasks.map((task) => {
              const meta = sectionMetaMap[task.sectionType];
              const isModelShown =
                studyMode === 'test' ? testSubmitted : revealedTaskIds.has(task.id);
              const draftText = textAnswers[task.id] || '';

              return (
                <article
                  key={task.id}
                  className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#202824]/10 dark:border-white/10 pb-3">
                    <div className="space-y-0.5">
                      <p className="text-xs font-mono text-[#315B4D] dark:text-[#D8B878] font-semibold">
                        {task.paper} · {lang === 'bn' ? meta?.labelBn : meta?.labelEn} · {task.marks} {t('নম্বর', 'Marks')} · {task.difficulty}
                      </p>
                      <h2 className="font-display text-base sm:text-lg font-bold">{task.title}</h2>
                    </div>
                    <span className="text-[11px] font-mono text-[#202824]/55 dark:text-[#F2EFE9]/55">
                      {task.source}
                    </span>
                  </div>

                  {task.passageText && (
                    <div className="p-4 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] border border-[#202824]/10 dark:border-white/10 text-sm leading-relaxed whitespace-pre-line">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#315B4D] dark:text-[#D8B878] mb-1.5 flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t('প্যাসেজ / অনুচ্ছেদ', 'Reading Passage')}</span>
                      </p>
                      {task.passageText}
                    </div>
                  )}

                  <p className="text-sm font-medium text-[#202824] dark:text-[#F2EFE9] whitespace-pre-line">
                    {task.prompt}
                  </p>

                  {/* Sub-questions (MCQ options or Gap-fill / Short Q&A input) */}
                  {task.subQuestions && task.subQuestions.length > 0 ? (
                    <div className="space-y-3">
                      {task.subQuestions.map((sq, sIdx) => {
                        const key = `${task.id}:${sq.id}`;
                        const chosenOpt = optionAnswers[key];
                        const writtenVal = textAnswers[key] || '';
                        const subRevealed =
                          studyMode === 'test'
                            ? testSubmitted
                            : Boolean(chosenOpt) || revealedSubIds.has(key);

                        return (
                          <div
                            key={sq.id}
                            className="p-4 rounded-lg border border-[#202824]/10 dark:border-white/10 bg-[#F7F5F0]/60 dark:bg-[#101714]/60 space-y-2.5"
                          >
                            <p className="text-sm font-semibold">
                              <span className="font-mono text-[#315B4D] dark:text-[#D8B878] mr-1.5">
                                ({sIdx + 1})
                              </span>
                              {sq.prompt}
                            </p>

                            {sq.options && sq.options.length > 0 ? (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {sq.options.map((opt) => {
                                  const isSelected = chosenOpt === opt;
                                  const isRight = opt === sq.answer;
                                  const showState = studyMode === 'practice' ? Boolean(chosenOpt) : testSubmitted;
                                  let optStyle =
                                    'border-[#202824]/15 dark:border-white/15 bg-[#FFFFFF] dark:bg-[#17211D] hover:border-[#203A32]/50';
                                  if (showState) {
                                    if (isRight) {
                                      optStyle = 'border-emerald-700 bg-emerald-700/10 font-semibold';
                                    } else if (isSelected && !isRight) {
                                      optStyle = 'border-red-700 bg-red-700/10';
                                    }
                                  } else if (isSelected) {
                                    optStyle = 'border-[#203A32] bg-[#203A32]/10 dark:border-[#D8B878] dark:bg-[#D8B878]/15 font-semibold';
                                  }

                                  return (
                                    <button
                                      key={opt}
                                      type="button"
                                      disabled={
                                        (studyMode === 'practice' && Boolean(chosenOpt)) ||
                                        (studyMode === 'test' && testSubmitted)
                                      }
                                      onClick={() =>
                                        setOptionAnswers((prev) => ({ ...prev, [key]: opt }))
                                      }
                                      className={`text-left px-3 py-2 rounded-lg border text-xs sm:text-sm flex items-center justify-between gap-2 transition-colors ${optStyle}`}
                                    >
                                      <span>{opt}</span>
                                      {showState && isRight && (
                                        <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                                      )}
                                      {showState && isSelected && !isRight && (
                                        <XCircle className="w-4 h-4 text-red-700 shrink-0" aria-hidden="true" />
                                      )}
                                    </button>
                                  );
                                })}
                              </div>
                            ) : (
                              <div className="flex flex-wrap items-center gap-2">
                                <input
                                  type="text"
                                  disabled={studyMode === 'test' && testSubmitted}
                                  value={writtenVal}
                                  onChange={(e) =>
                                    setTextAnswers((prev) => ({ ...prev, [key]: e.target.value }))
                                  }
                                  placeholder={t('আপনার উত্তর লিখুন...', 'Type your answer...')}
                                  className="flex-1 min-w-[200px] px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#FFFFFF] dark:bg-[#17211D] text-xs sm:text-sm"
                                />
                                {studyMode === 'practice' && (
                                  <button
                                    type="button"
                                    onClick={() => toggleRevealSub(key)}
                                    className="px-3 py-2 rounded-lg border border-[#203A32]/30 dark:border-[#D8B878]/40 text-xs font-semibold text-[#203A32] dark:text-[#D8B878]"
                                  >
                                    {subRevealed ? t('উত্তর লুকান', 'Hide Answer') : t('উত্তর যাচাই করুন', 'Check Answer')}
                                  </button>
                                )}
                              </div>
                            )}

                            {subRevealed && (
                              <div className="p-2.5 rounded-md bg-[#FFFFFF] dark:bg-[#17211D] border border-[#203A32]/15 dark:border-[#D8B878]/25 text-xs space-y-1">
                                <p className="font-semibold text-emerald-700 dark:text-emerald-300">
                                  {t('সঠিক উত্তর', 'Answer')}: {sq.answer}
                                </p>
                                {sq.explanation && (
                                  <p className="text-[#202824]/80 dark:text-[#F2EFE9]/80">{sq.explanation}</p>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    /* Writing / Summary / Rearranging Workspace */
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65">
                        <span>{t('রাইটিং ওয়ার্কস্পেস (প্র্যাকটিস খসড়া)', 'Writing Practice Draft')}</span>
                        <span className="font-mono tabular-nums">
                          {countWords(draftText)} {t('শব্দ', 'words')}
                        </span>
                      </div>
                      <textarea
                        rows={5}
                        disabled={studyMode === 'test' && testSubmitted}
                        value={draftText}
                        onChange={(e) =>
                          setTextAnswers((prev) => ({ ...prev, [task.id]: e.target.value }))
                        }
                        placeholder={t('এখানে আপনার উত্তর বা প্যারাগ্রাফ/সারাংশ/ইমেইল লিখুন...', 'Write your draft response here...')}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm leading-relaxed"
                      />
                    </div>
                  )}

                  {/* Task Actions + Grammar/Writing Hints + Model Answer */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {studyMode === 'practice' && (
                        <button
                          type="button"
                          onClick={() => toggleRevealTask(task.id)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold"
                        >
                          {isModelShown ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          <span>
                            {isModelShown
                              ? t('আদর্শ উত্তর ও ব্যাখ্যা লুকান', 'Hide Model Answer & Tips')
                              : t('আদর্শ উত্তর ও ব্যাখ্যা দেখুন', 'View Model Answer & Explanation')}
                          </span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          setAskAiPayload({
                            questionText: `${task.title}\n\n${task.passageText ? task.passageText + '\n\n' : ''}${task.prompt}${draftText ? `\n\nStudent Draft:\n${draftText}` : ''}`,
                            subject: isHsc ? 'HSC English (Class 12)' : 'SSC English (Class 10)',
                            contextType: 'lesson',
                          })
                        }
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#203A32]/30 dark:border-[#D8B878]/40 text-[#203A32] dark:text-[#D8B878] text-xs font-semibold"
                      >
                        <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t('AI টিউটরের সাহায্য নিন', 'Explain / Review with AI')}</span>
                      </button>
                    </div>
                  </div>

                  {isModelShown && (
                    <div className="p-4 rounded-lg border border-[#203A32]/20 dark:border-[#D8B878]/30 bg-[#F7F5F0] dark:bg-[#101714] space-y-2.5 text-xs sm:text-sm">
                      <div>
                        <p className="text-xs font-bold text-[#315B4D] dark:text-[#D8B878]">
                          {t('আদর্শ উত্তর', 'Model Answer')}
                        </p>
                        <p className="whitespace-pre-line leading-relaxed mt-1">{task.modelAnswer}</p>
                      </div>
                      <div>
                        <p className="text-xs font-bold text-[#315B4D] dark:text-[#D8B878]">
                          {t('ব্যাখ্যা', 'Explanation')}
                        </p>
                        <p className="leading-relaxed mt-0.5 text-[#202824]/85 dark:text-[#F2EFE9]/85">
                          {task.explanation}
                        </p>
                      </div>
                      {(task.grammarRule || task.writingTips) && (
                        <div className="p-2.5 rounded-md bg-[#FFFFFF] dark:bg-[#17211D] border border-[#202824]/10 dark:border-white/10 flex items-start gap-2 text-xs">
                          <Lightbulb className="w-4 h-4 shrink-0 mt-0.5 text-[#315B4D] dark:text-[#D8B878]" aria-hidden="true" />
                          <span>
                            {task.grammarRule || task.writingTips}
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
      <AskAiModal payload={askAiPayload} onClose={() => setAskAiPayload(null)} />
    </StudentLayout>
  );
}
