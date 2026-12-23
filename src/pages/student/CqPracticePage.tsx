import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  CheckSquare,
  Clock,
  Eye,
  EyeOff,
  FileText,
  Flag,
  Info,
  Loader2,
  Pause,
  Play,
  Printer,
  RotateCcw,
  Save,
  Sparkles,
} from 'lucide-react';
import { StudentLayout } from '../../components/StudentLayout';
import { AskAiContextPayload, AskAiModal } from '../../components/AskAiModal';
import { FormattedMathText } from '../../components/FormattedMathText';
import { ReportIssueModal } from '../../components/ReportIssueModal';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { ALL_CLASS_OPTIONS } from '../../data/schoolCurriculumPack';
import {
  ALL_BANGLADESH_BOARDS,
  LAST_TEN_YEARS,
  parseBoardAndYearFromSource,
} from '../../data/tenYearBoardMcqPack';
import { postAiJson } from '../../services/aiClient';
import {
  fetchChapters,
  fetchCqDraft,
  fetchCqQuestions,
  fetchSubjects,
  saveCqDraft,
} from '../../services/firestoreService';
import {
  academicYearToClassId,
  classifyQuestionSource,
  formatBoardReferenceBadge,
  getExtrasState,
  isHscClass,
  isJuniorClass,
  matchesStudentClassAndGroup,
  QuestionSourceCategory,
  saveExtrasState,
} from '../../services/studyExtrasService';
import { Chapter, CqQuestion, HscGroupId, Subject } from '../../types';

interface CqEvaluationResult {
  isPracticeGuidanceOnly: boolean;
  disclaimerBn: string;
  disclaimerEn: string;
  estimatedKa: number;
  estimatedKha: number;
  estimatedGa: number;
  estimatedGha: number;
  totalEstimated: number;
  feedbackKa: string;
  feedbackKha: string;
  feedbackGa: string;
  feedbackGha: string;
  overallTip: string;
}

function countWords(text: string): number {
  const clean = text.trim();
  return clean ? clean.split(/\s+/).length : 0;
}

export function CqPracticePage() {
  const { t, lang } = useLanguage();
  const { firebaseUser, profile } = useAuth();
  const [searchParams] = useSearchParams();

  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [cqs, setCqs] = useState<CqQuestion[]>([]);
  const [classFilter, setClassFilter] = useState<string>('all');
  const [groupFilter, setGroupFilter] = useState<HscGroupId | 'all'>('all');
  const [showAllYears, setShowAllYears] = useState(false);
  const initialSourceParam = searchParams.get('source') as QuestionSourceCategory | null;
  const [sourceFilter, setSourceFilter] = useState<QuestionSourceCategory>(
    searchParams.get('board') || searchParams.get('year')
      ? 'board'
      : initialSourceParam || 'all'
  );
  const [boardFilter, setBoardFilter] = useState<string>(searchParams.get('board') || 'all');
  const [yearFilter, setYearFilter] = useState<string>(searchParams.get('year') || 'all');
  const [paperFilter, setPaperFilter] = useState<'all' | '1st Paper' | '2nd Paper'>(() => {
    const raw = searchParams.get('paper');
    return raw === '1st Paper' || raw === '2nd Paper' ? raw : 'all';
  });
  const [selectedSubject, setSelectedSubject] = useState<string>(searchParams.get('subject') || 'all');
  const [selectedChapter, setSelectedChapter] = useState<string>(searchParams.get('chapter') || 'all');
  const [activeCqIndex, setActiveCqIndex] = useState(0);

  const [answerKa, setAnswerKa] = useState('');
  const [answerKha, setAnswerKha] = useState('');
  const [answerGa, setAnswerGa] = useState('');
  const [answerGha, setAnswerGha] = useState('');
  const [showModelAnswers, setShowModelAnswers] = useState(false);
  const [saving, setSaving] = useState(false);
  const [autoSaveStatus, setAutoSaveStatus] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [askAiPayload, setAskAiPayload] = useState<AskAiContextPayload | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  // 25-minute CQ writing timer
  const [timerSeconds, setTimerSeconds] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  // Self-evaluation rubric, writing guide & AI practice feedback
  const [showWritingGuide, setShowWritingGuide] = useState(false);
  const [rubricChecks, setRubricChecks] = useState<Record<string, boolean>>({});
  const [evaluatingAi, setEvaluatingAi] = useState(false);
  const [aiEval, setAiEval] = useState<CqEvaluationResult | null>(null);

  const initializedFromProfileRef = useRef(false);
  const lastAutosavedSnapshotRef = useRef<string>('');
  const draftLoadedForCqRef = useRef<string | null>(null);

  useEffect(() => {
    if (!initializedFromProfileRef.current && profile) {
      initializedFromProfileRef.current = true;
      const clsId = profile.classId || academicYearToClassId(profile.academicYear);
      setClassFilter(clsId);
      setGroupFilter(isJuniorClass(clsId) ? 'general' : profile.groupId || 'all');
    }
  }, [profile]);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const subjs = await fetchSubjects(false);
        if (!active) return;
        setSubjects(subjs);
      } catch (err) {
        console.error(err);
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    async function loadCqs() {
      try {
        const [chs, cqList] = await Promise.all([
          fetchChapters(selectedSubject === 'all' ? undefined : selectedSubject, false),
          fetchCqQuestions({
            subjectId: selectedSubject === 'all' ? undefined : selectedSubject,
            chapterId: selectedChapter === 'all' ? undefined : selectedChapter,
          }),
        ]);
        if (!active) return;
        setChapters(chs);
        setCqs(cqList);
        setActiveCqIndex(0);
        setShowModelAnswers(false);
      } catch (err) {
        console.error(err);
      }
    }
    void loadCqs();
    return () => {
      active = false;
    };
  }, [selectedSubject, selectedChapter]);

  const subjectMap = useMemo(() => {
    const map = new Map<string, Subject>();
    subjects.forEach((s) => map.set(s.id, s));
    return map;
  }, [subjects]);

  const lockedClassId = profile
    ? profile.classId || academicYearToClassId(profile.academicYear)
    : classFilter;
  const lockedGroupId: HscGroupId | 'all' = profile
    ? isJuniorClass(lockedClassId)
      ? 'general'
      : profile.groupId || 'science'
    : groupFilter;
  const activeClassFilter = profile ? lockedClassId : classFilter;
  const activeGroupFilter: HscGroupId | 'all' = profile ? lockedGroupId : groupFilter;

  const visibleSubjects = useMemo(
    () =>
      subjects.filter((s) => {
        if (
          !matchesStudentClassAndGroup(
            s,
            activeClassFilter,
            activeGroupFilter,
            !profile && (showAllYears || activeClassFilter === 'all'),
            isHscClass(activeClassFilter)
          )
        ) {
          return false;
        }
        if (paperFilter !== 'all' && s.paper !== paperFilter) {
          return false;
        }
        return true;
      }),
    [subjects, activeClassFilter, activeGroupFilter, showAllYears, profile, paperFilter]
  );

  const visibleSubjectIdSet = useMemo(
    () => new Set(visibleSubjects.map((s) => s.id)),
    [visibleSubjects]
  );

  useEffect(() => {
    if (
      profile &&
      selectedSubject !== 'all' &&
      visibleSubjects.length > 0 &&
      !visibleSubjectIdSet.has(selectedSubject)
    ) {
      setSelectedSubject('all');
      setSelectedChapter('all');
    }
  }, [profile, selectedSubject, visibleSubjects.length, visibleSubjectIdSet]);

  const scopedChapters = useMemo(
    () =>
      selectedSubject !== 'all'
        ? chapters
        : chapters.filter((c) => visibleSubjectIdSet.has(c.subjectId)),
    [chapters, selectedSubject, visibleSubjectIdSet]
  );

  const filteredCqs = useMemo(() => {
    return cqs.filter((q) => {
      if (profile || (!showAllYears && activeClassFilter !== 'all') || activeGroupFilter !== 'all') {
        if (!visibleSubjectIdSet.has(q.subjectId)) {
          return false;
        }
      }
      if (selectedSubject !== 'all' && q.subjectId !== selectedSubject) {
        return false;
      }
      if (selectedChapter !== 'all' && q.chapterId !== selectedChapter) {
        return false;
      }
      if (sourceFilter !== 'all' && classifyQuestionSource(q.source, q.sourceCategory) !== sourceFilter) {
        return false;
      }
      if (boardFilter !== 'all' || yearFilter !== 'all') {
        const parsed = parseBoardAndYearFromSource(q.source);
        if (boardFilter !== 'all' && parsed.board !== boardFilter) return false;
        if (yearFilter !== 'all' && String(parsed.year || '') !== yearFilter) return false;
      }
      return true;
    });
  }, [
    cqs,
    selectedSubject,
    selectedChapter,
    visibleSubjectIdSet,
    activeClassFilter,
    activeGroupFilter,
    showAllYears,
    profile,
    sourceFilter,
    boardFilter,
    yearFilter,
  ]);

  useEffect(() => {
    setActiveCqIndex(0);
    setShowModelAnswers(false);
  }, [selectedSubject, selectedChapter, sourceFilter, boardFilter, yearFilter, paperFilter, classFilter, groupFilter, showAllYears]);

  const activeCq = filteredCqs[activeCqIndex];

  useEffect(() => {
    setAiEval(null);
    setAutoSaveStatus(null);
    setRubricChecks({});
    if (!activeCq || !firebaseUser) {
      setAnswerKa('');
      setAnswerKha('');
      setAnswerGa('');
      setAnswerGha('');
      draftLoadedForCqRef.current = null;
      lastAutosavedSnapshotRef.current = '';
      return;
    }
    let active = true;
    async function loadDraft() {
      try {
        const draft = await fetchCqDraft(firebaseUser!.uid, activeCq.id);
        if (!active) return;
        const ka = draft?.answerKa || '';
        const kha = draft?.answerKha || '';
        const ga = draft?.answerGa || '';
        const gha = draft?.answerGha || '';
        setAnswerKa(ka);
        setAnswerKha(kha);
        setAnswerGa(ga);
        setAnswerGha(gha);
        draftLoadedForCqRef.current = activeCq.id;
        lastAutosavedSnapshotRef.current = JSON.stringify([activeCq.id, ka, kha, ga, gha]);
      } catch (err) {
        console.error(err);
      }
    }
    void loadDraft();
    return () => {
      active = false;
    };
  }, [activeCq, firebaseUser]);

  // 25-minute countdown timer
  useEffect(() => {
    if (!timerRunning) return;
    if (timerSeconds <= 0) {
      setTimerRunning(false);
      return;
    }
    const id = window.setTimeout(() => setTimerSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearTimeout(id);
  }, [timerRunning, timerSeconds]);

  // Debounced autosave (>= 1200ms) skipping unchanged/no-op drafts
  useEffect(() => {
    if (!firebaseUser || !activeCq || draftLoadedForCqRef.current !== activeCq.id) return;
    const snapshot = JSON.stringify([activeCq.id, answerKa, answerKha, answerGa, answerGha]);
    const hasContent =
      answerKa.trim().length > 0 ||
      answerKha.trim().length > 0 ||
      answerGa.trim().length > 0 ||
      answerGha.trim().length > 0;
    if (!hasContent || snapshot === lastAutosavedSnapshotRef.current) return;

    const handle = window.setTimeout(() => {
      void saveCqDraft({
        userId: firebaseUser.uid,
        cqId: activeCq.id,
        answerKa,
        answerKha,
        answerGa,
        answerGha,
      })
        .then(() => {
          lastAutosavedSnapshotRef.current = snapshot;
          setAutoSaveStatus(t('অটো-সেভড', 'Auto-saved'));
        })
        .catch(() => {});
    }, 1200);

    return () => window.clearTimeout(handle);
  }, [firebaseUser, activeCq, answerKa, answerKha, answerGa, answerGha, t]);

  const handleSaveDraft = async () => {
    if (!activeCq) return;
    if (!firebaseUser) {
      setFeedback(
        t('খসড়া সংরক্ষণ করতে অ্যাকাউন্টে সাইন ইন করুন।', 'Sign in to save drafts.')
      );
      return;
    }
    setSaving(true);
    setFeedback(null);
    try {
      await saveCqDraft({
        userId: firebaseUser.uid,
        cqId: activeCq.id,
        answerKa,
        answerKha,
        answerGa,
        answerGha,
      });
      lastAutosavedSnapshotRef.current = JSON.stringify([
        activeCq.id,
        answerKa,
        answerKha,
        answerGa,
        answerGha,
      ]);
      const writtenLen =
        answerKa.trim().length + answerKha.trim().length + answerGa.trim().length + answerGha.trim().length;
      if (writtenLen >= 10) {
        const extras = getExtrasState(firebaseUser.uid);
        saveExtrasState(firebaseUser.uid, {
          ...extras,
          studyCoins: extras.studyCoins + 6,
          skillPoints: extras.skillPoints + 15,
        });
        setFeedback(
          t(
            'আপনার CQ খসড়া সংরক্ষিত হয়েছে (+৬ কয়েন · +১৫ স্কিল পয়েন্ট)।',
            'Your CQ draft has been saved (+6 Coins · +15 Skill Points).'
          )
        );
      } else {
        setFeedback(t('আপনার CQ উত্তর খসড়া হিসেবে সংরক্ষিত হয়েছে।', 'Your CQ draft has been saved.'));
      }
    } catch (err) {
      console.error(err);
      setFeedback(t('খসড়া সংরক্ষণে সমস্যা হয়েছে।', 'Could not save CQ draft.'));
    } finally {
      setSaving(false);
    }
  };

  const handleRequestAiFeedback = async () => {
    if (!activeCq) return;
    if (
      !answerKa.trim() &&
      !answerKha.trim() &&
      !answerGa.trim() &&
      !answerGha.trim()
    ) {
      setFeedback(
        t(
          'AI অনুশীলন ফিডব্যাক পেতে কমপক্ষে একটি অংশের উত্তর লিখুন।',
          'Write at least one part of your CQ answer before requesting AI practice feedback.'
        )
      );
      return;
    }
    setEvaluatingAi(true);
    setFeedback(null);
    try {
      const subjObj = subjects.find((s) => s.id === activeCq.subjectId);
      const result = await postAiJson<CqEvaluationResult>('/api/ai/cq-evaluate', {
        stem: activeCq.stem,
        partKa: activeCq.partKa,
        partKha: activeCq.partKha,
        partGa: activeCq.partGa,
        partGha: activeCq.partGha,
        answerKa,
        answerKha,
        answerGa,
        answerGha,
        subject: subjObj ? subjObj.nameEn : activeCq.subjectId,
        language: lang,
      });
      setAiEval(result);
    } catch (err) {
      setFeedback(
        err instanceof Error
          ? err.message
          : t('AI অনুশীলন ফিডব্যাক আনা সম্ভব হয়নি।', 'Could not fetch AI practice feedback.')
      );
    } finally {
      setEvaluatingAi(false);
    }
  };

  const sourceLabel = (q: CqQuestion) => {
    const cat = classifyQuestionSource(q.source, q.sourceCategory);
    if (cat === 'practice') return t('প্র্যাকটিস ব্যাংক', 'Practice Bank');
    if (cat === 'textbook') return t('অনুশীলনী', 'Textbook');
    if (cat === 'college') return t('কলেজ টেস্ট', 'College Test');
    return t('বোর্ড প্রশ্ন', 'Board');
  };

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <StudentLayout
      title={t('সৃজনশীল (CQ) অনুশীলন', 'Creative Question (CQ) Practice')}
      subtitle={t(
        'পাঠ্যবই অনুশীলনী, বোর্ড ও শীর্ষ কলেজ টেস্ট CQ — ক, খ, গ, ঘ লেখার চর্চা, ২৫ মিনিট টাইমার ও AI রুব্রিক ফিডব্যাক',
        'Textbook, Board & College CQ practice with 25-min timer, autosave, rubric check & AI practice feedback'
      )}
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#FFFFFF] dark:bg-[#17211D] border border-[#202824]/10 dark:border-white/10">
            {(
              [
                { id: 'all', label: t('সব উৎস', 'All Sources') },
                { id: 'practice', label: t('প্র্যাকটিস ব্যাংক', 'Practice Bank') },
                { id: 'textbook', label: t('পাঠ্যবই অনুশীলনী', 'Textbook') },
                { id: 'board', label: t('বোর্ড প্রশ্ন', 'Board Archive') },
                { id: 'college', label: t('কলেজ টেস্ট', 'College Test') },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSourceFilter(tab.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                  sourceFilter === tab.id
                    ? 'bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714]'
                    : 'text-[#202824]/75 dark:text-[#F2EFE9]/75'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {profile ? (
              <span className="px-3 py-1.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#FFFFFF] dark:bg-[#17211D] text-xs font-semibold text-[#203A32] dark:text-[#D8B878]">
                {profile.academicYear}
                {!isJuniorClass(lockedClassId) ? ` · ${lockedGroupId}` : ''}
              </span>
            ) : (
              <>
                <select
                  aria-label={t('শ্রেণি নির্বাচন', 'Class Level')}
                  value={showAllYears ? 'all' : classFilter}
                  onChange={(e) => {
                    const val = e.target.value;
                    setShowAllYears(val === 'all');
                    setClassFilter(val);
                    if (isJuniorClass(val)) {
                      setGroupFilter('general');
                    } else if (groupFilter === 'general') {
                      setGroupFilter('all');
                    }
                    setSelectedSubject('all');
                  }}
                  className="px-3 py-1.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#FFFFFF] dark:bg-[#17211D] text-xs font-medium"
                >
                  <option value="all">{t('সকল শ্রেণি (৬ষ্ঠ–১২শ)', 'All Classes (6–12)')}</option>
                  {ALL_CLASS_OPTIONS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {lang === 'bn' ? c.nameBn : c.nameEn}
                    </option>
                  ))}
                </select>

                <select
                  aria-label={t('বিভাগ', 'Group')}
                  value={groupFilter}
                  onChange={(e) => {
                    setGroupFilter(e.target.value as HscGroupId | 'all');
                    setSelectedSubject('all');
                  }}
                  className="px-3 py-1.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#FFFFFF] dark:bg-[#17211D] text-xs font-medium"
                >
                  <option value="all">{t('সব বিভাগ', 'All Groups')}</option>
                  <option value="general">{t('সাধারণ (৬–৮)', 'General (6–8)')}</option>
                  <option value="science">{t('বিজ্ঞান', 'Science')}</option>
                  <option value="humanities">{t('মানবিক', 'Humanities')}</option>
                  <option value="business-studies">{t('ব্যবসায়', 'Business')}</option>
                </select>
              </>
            )}
          </div>
        </div>

        {visibleSubjects.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => {
                setSelectedSubject('all');
                setSelectedChapter('all');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                selectedSubject === 'all'
                  ? 'bg-[#203A32] text-white border-[#203A32] dark:bg-[#D8B878] dark:text-[#101714] dark:border-[#D8B878]'
                  : 'bg-[#FFFFFF] dark:bg-[#17211D] border-[#202824]/10 dark:border-white/10'
              }`}
            >
              {t('সব বিষয়', 'All My Subjects')}
            </button>
            {visibleSubjects.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setSelectedSubject(s.id);
                  setSelectedChapter('all');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  selectedSubject === s.id
                    ? 'bg-[#203A32] text-white border-[#203A32] dark:bg-[#D8B878] dark:text-[#101714] dark:border-[#D8B878]'
                    : 'bg-[#FFFFFF] dark:bg-[#17211D] border-[#202824]/10 dark:border-white/10'
                }`}
              >
                {lang === 'bn' ? s.nameBn : s.nameEn}
              </button>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          {(isHscClass(activeClassFilter) || activeClassFilter === 'all') && (
            <select
              value={paperFilter}
              onChange={(e) => {
                setPaperFilter(e.target.value as 'all' | '1st Paper' | '2nd Paper');
                setSelectedSubject('all');
                setSelectedChapter('all');
              }}
              aria-label={t('পত্র (১ম/২য় পত্র)', 'Paper (1st / 2nd Paper)')}
              className="px-3 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#FFFFFF] dark:bg-[#17211D] text-sm font-medium"
            >
              <option value="all">{t('উভয় পত্র (১ম ও ২য়)', 'Both Papers (1st & 2nd)')}</option>
              <option value="1st Paper">{t('১ম পত্র (1st Paper)', '1st Paper')}</option>
              <option value="2nd Paper">{t('২য় পত্র (2nd Paper)', '2nd Paper')}</option>
            </select>
          )}

          <select
            value={selectedSubject}
            onChange={(e) => {
              setSelectedSubject(e.target.value);
              setSelectedChapter('all');
            }}
            aria-label={t('বিষয়', 'Subject')}
            className="px-3 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#FFFFFF] dark:bg-[#17211D] text-sm"
          >
            <option value="all">{t('আমার সব বিষয়', 'All My Subjects')}</option>
            {visibleSubjects.map((s) => (
              <option key={s.id} value={s.id}>
                {lang === 'bn' ? s.nameBn : s.nameEn}
              </option>
            ))}
          </select>

          <select
            value={selectedChapter}
            onChange={(e) => setSelectedChapter(e.target.value)}
            aria-label={t('অধ্যায়', 'Chapter')}
            className="px-3 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#FFFFFF] dark:bg-[#17211D] text-sm"
          >
            <option value="all">{t('সকল অধ্যায়', 'All Chapters')}</option>
            {scopedChapters.map((c) => (
              <option key={c.id} value={c.id}>
                {lang === 'bn' ? c.titleBn : c.titleEn}
              </option>
            ))}
          </select>

          <select
            value={boardFilter}
            onChange={(e) => {
              setBoardFilter(e.target.value);
              if (e.target.value !== 'all' && sourceFilter === 'all') {
                setSourceFilter('board');
              }
            }}
            aria-label={t('শিক্ষা বোর্ড', 'Board')}
            className="px-3 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#FFFFFF] dark:bg-[#17211D] text-sm"
          >
            <option value="all">{t('সকল ১১টি বোর্ড', 'All 11 Boards')}</option>
            {ALL_BANGLADESH_BOARDS.map((b) => (
              <option key={b} value={b}>{b} Board</option>
            ))}
          </select>

          <select
            value={yearFilter}
            onChange={(e) => {
              setYearFilter(e.target.value);
              if (e.target.value !== 'all' && sourceFilter === 'all') {
                setSourceFilter('board');
              }
            }}
            aria-label={t('সাল (২০১৫–২০২৪)', 'Year (2015–2024)')}
            className="px-3 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#FFFFFF] dark:bg-[#17211D] text-sm font-mono"
          >
            <option value="all">{t('সকল ১০ বছর (২০১৫–২০২৪)', 'All 10 Years (2015–2024)')}</option>
            {LAST_TEN_YEARS.map((yr) => (
              <option key={yr} value={String(yr)}>{yr}</option>
            ))}
          </select>

          {filteredCqs.length > 1 && (
            <div className="ml-auto flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={activeCqIndex === 0}
                onClick={() => setActiveCqIndex((i) => Math.max(0, i - 1))}
                className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 text-xs font-medium disabled:opacity-40"
              >
                {t('পূর্ববর্তী', 'Prev')}
              </button>
              <select
                value={activeCqIndex}
                onChange={(e) => setActiveCqIndex(Number(e.target.value))}
                aria-label={t('CQ নির্বাচন', 'Select CQ')}
                className="px-2.5 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#FFFFFF] dark:bg-[#17211D] font-mono text-xs"
              >
                {filteredCqs.map((cqItem, i) => (
                  <option key={cqItem.id} value={i}>
                    CQ {i + 1}/{filteredCqs.length}
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={activeCqIndex >= filteredCqs.length - 1}
                onClick={() => setActiveCqIndex((i) => Math.min(filteredCqs.length - 1, i + 1))}
                className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 text-xs font-medium disabled:opacity-40"
              >
                {t('পরবর্তী', 'Next')}
              </button>
            </div>
          )}
        </div>

        {/* 10-Year Quick Chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setYearFilter('all')}
            className={`px-2.5 py-1 rounded-lg text-xs font-mono font-semibold border transition-colors ${
              yearFilter === 'all'
                ? 'bg-[#203A32] text-white border-[#203A32] dark:bg-[#D8B878] dark:text-[#101714]'
                : 'bg-[#FFFFFF] dark:bg-[#17211D] border-[#202824]/10 dark:border-white/10'
            }`}
          >
            {t('সব সাল', 'All')}
          </button>
          {LAST_TEN_YEARS.map((yr) => (
            <button
              key={yr}
              type="button"
              onClick={() => {
                setYearFilter(String(yr));
                if (sourceFilter === 'all') setSourceFilter('board');
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-mono font-semibold border transition-colors ${
                yearFilter === String(yr)
                  ? 'bg-[#203A32] text-white border-[#203A32] dark:bg-[#D8B878] dark:text-[#101714]'
                  : 'bg-[#FFFFFF] dark:bg-[#17211D] border-[#202824]/10 dark:border-white/10 text-[#202824]/75 dark:text-[#F2EFE9]/75'
              }`}
            >
              {yr}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="h-40 rounded-xl bg-[#FFFFFF] dark:bg-[#17211D] animate-pulse" />
        ) : !activeCq ? (
          <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-8 text-center space-y-3">
            <FileText className="w-8 h-8 mx-auto text-[#203A32] dark:text-[#D8B878]" aria-hidden="true" />
            <h2 className="font-display text-base font-semibold">
              {selectedSubject !== 'all' && sourceFilter === 'all' && selectedChapter === 'all'
                ? t('Pending — এই বিষয়ের CQ ব্যাংক যুক্ত হচ্ছে', 'Pending — CQ Bank for This Subject Is Being Added')
                : t('এই ফিল্টারে কোনো সৃজনশীল প্রশ্ন পাওয়া যায়নি', 'No CQ Questions Match This Filter')}
            </h2>
            <p className="text-sm text-[#202824]/70 dark:text-[#F2EFE9]/70 max-w-md mx-auto">
              {selectedSubject !== 'all' && sourceFilter === 'all' && selectedChapter === 'all'
                ? t(
                    'এই বিষয়ের সৃজনশীল (CQ) ব্যাংক অ্যাডমিন প্যানেল থেকে যুক্ত হচ্ছে। এখনই AI টিউটরে যেকোনো সৃজনশীল প্রশ্ন অনুশীলন করতে পারেন।',
                    'Admin-verified CQs for this subject are pending. Meanwhile, practice creative questions with RH Learn AI or view all subjects.'
                  )
                : t(
                    'ফিল্টার পরিবর্তন করে সব বর্ষের প্রশ্ন দেখুন অথবা AI টিউটরে যেকোনো সৃজনশীল প্রশ্ন সমাধান করুন।',
                    'Reset filters to view all available CQs or practice creative questions with RH Learn AI.'
                  )}
            </p>
            <div className="flex flex-wrap justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setSourceFilter('all');
                  setSelectedSubject('all');
                  setSelectedChapter('all');
                  setShowAllYears(true);
                }}
                className="px-4 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold"
              >
                {t('সব CQ দেখুন', 'Show All CQs')}
              </button>
              <Link
                to="/ai-assistant"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#202824]/20 dark:border-white/20 text-xs font-semibold"
              >
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t('AI টিউটর খুলুন', 'Open AI Tutor')}</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Self-Evaluation Honesty Note */}
            <div className="rounded-xl border border-[#203A32]/15 dark:border-[#D8B878]/25 bg-[#203A32]/5 dark:bg-[#D8B878]/10 px-4 py-3 flex items-start gap-2.5 text-xs leading-relaxed text-[#202824]/85 dark:text-[#F2EFE9]/85">
              <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#203A32] dark:text-[#D8B878]" aria-hidden="true" />
              <span>
                {t(
                  'স্ব-মূল্যায়ন নির্দেশনা: নিচের উত্তরগুলো আপনার ব্যক্তিগত অনুশীলনের খসড়া। নমুনা উত্তর ও মানবণ্টন দেখে আপনি নিজেই স্ব-মূল্যায়ন করবেন—এটি আনুষ্ঠানিক বোর্ড পরীক্ষকের মূল্যায়ন নয়।',
                  'Self-Evaluation Notice: Written drafts below are for personal practice and self-evaluation against the model answer and marking guideline—not official HSC Board examiner grading.'
                )}
              </span>
            </div>

            {/* Stem & Parts */}
            <article className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#315B4D] dark:text-[#D8B878]">
                <div className="flex flex-wrap items-center gap-2">
                  {(() => {
                    const cqSubj = subjectMap.get(activeCq.subjectId);
                    const cqIsBoard = classifyQuestionSource(activeCq.source, activeCq.sourceCategory) === 'board';
                    const cqRef = formatBoardReferenceBadge(activeCq.source, lang, cqSubj?.paper);
                    return cqIsBoard ? (
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md border text-[11px] font-semibold ${
                          cqRef.hasExactBoardYear
                            ? 'bg-[#203A32]/10 border-[#203A32]/25 text-[#203A32] dark:bg-[#D8B878]/15 dark:border-[#D8B878]/30 dark:text-[#D8B878]'
                            : 'bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-900/20 dark:border-amber-700/40 dark:text-amber-200'
                        }`}
                      >
                        <span>{cqRef.text}</span>
                      </span>
                    ) : null;
                  })()}
                  <span className="font-semibold">
                    {sourceLabel(activeCq)} · {activeCq.verificationStatus === 'verified' ? t('যাচাইকৃত', 'Verified') : t('প্র্যাকটিস / পর্যালোচনাধীন', 'Practice')}
                    {autoSaveStatus ? ` · ${autoSaveStatus}` : ''}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {/* 25-Minute CQ Timer */}
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] border border-[#202824]/10 dark:border-white/10 font-mono tabular-nums text-[#203A32] dark:text-[#D8B878]">
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{formatTimer(timerSeconds)}</span>
                    <button
                      type="button"
                      onClick={() => setTimerRunning((r) => !r)}
                      aria-label={timerRunning ? t('বিরতি', 'Pause timer') : t('টাইমার চালু', 'Start timer')}
                      className="p-0.5 hover:opacity-75"
                    >
                      {timerRunning ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTimerRunning(false);
                        setTimerSeconds(25 * 60);
                      }}
                      aria-label={t('রিসেট', 'Reset timer')}
                      className="p-0.5 hover:opacity-75"
                    >
                      <RotateCcw className="w-3 h-3" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#202824]/15 dark:border-white/15 text-[#202824]/75 dark:text-[#F2EFE9]/75 hover:bg-black/5 dark:hover:bg-white/5"
                  >
                    <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t('প্রিন্ট / PDF', 'Print / PDF')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setReportOpen(true)}
                    className="inline-flex items-center gap-1 text-[#202824]/65 dark:text-[#F2EFE9]/65 hover:text-amber-700 dark:hover:text-amber-300"
                  >
                    <Flag className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t('রিপোর্ট', 'Report')}</span>
                  </button>
                </div>
              </div>
              <div className="p-4 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] text-sm leading-relaxed whitespace-pre-line">
                {activeCq.stem}
              </div>

              {activeCq.writingGuidelines && (
                <div className="rounded-lg border border-[#203A32]/15 dark:border-[#D8B878]/25 bg-[#F7F5F0]/70 dark:bg-[#101714]/70 p-3 space-y-1.5">
                  <button
                    type="button"
                    onClick={() => setShowWritingGuide((v) => !v)}
                    className="text-xs font-semibold text-[#315B4D] dark:text-[#D8B878] hover:underline"
                  >
                    {showWritingGuide
                      ? t('উত্তর লেখার নির্দেশনা লুকান', 'Hide Writing Guidelines')
                      : t('উত্তর লেখার নির্দেশনা দেখুন', 'View Writing Guidelines')}
                  </button>
                  {showWritingGuide && (
                    <p className="text-xs leading-relaxed text-[#202824]/85 dark:text-[#F2EFE9]/85">
                      {activeCq.writingGuidelines}
                    </p>
                  )}
                </div>
              )}

              <div className="space-y-4">
                {(() => {
                  const marks = activeCq.marksBreakdown || [1, 2, 3, 4];
                  return [
                    { key: 'ka' as const, label: 'ক', mark: marks[0] ?? 1, prompt: activeCq.partKa, value: answerKa, setter: setAnswerKa, model: activeCq.modelAnswerKa, rows: 2 },
                    { key: 'kha' as const, label: 'খ', mark: marks[1] ?? 2, prompt: activeCq.partKha, value: answerKha, setter: setAnswerKha, model: activeCq.modelAnswerKha, rows: 3 },
                    { key: 'ga' as const, label: 'গ', mark: marks[2] ?? 3, prompt: activeCq.partGa, value: answerGa, setter: setAnswerGa, model: activeCq.modelAnswerGa, rows: 4 },
                    { key: 'gha' as const, label: 'ঘ', mark: marks[3] ?? 4, prompt: activeCq.partGha, value: answerGha, setter: setAnswerGha, model: activeCq.modelAnswerGha, rows: 5 },
                  ];
                })().map((part) => (
                  <div key={part.key} className="space-y-2 pt-3 border-t border-[#202824]/10 dark:border-white/10">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold">
                        <span className="inline-flex items-center gap-1.5 mr-2">
                          <span className="text-[#203A32] dark:text-[#D8B878]">{part.label})</span>
                          <span className="px-1.5 py-0.5 rounded bg-[#203A32]/10 dark:bg-[#D8B878]/15 text-[#203A32] dark:text-[#D8B878] font-mono text-[11px]">
                            {part.mark} {t('নম্বর', 'Marks')}
                          </span>
                        </span>
                        {part.prompt}
                      </p>
                      <span className="text-[11px] font-mono text-[#202824]/55 dark:text-[#F2EFE9]/55 tabular-nums">
                        {countWords(part.value)} {t('শব্দ', 'words')}
                      </span>
                    </div>
                    <textarea
                      rows={part.rows}
                      value={part.value}
                      onChange={(e) => part.setter(e.target.value)}
                      placeholder={t('এখানে আপনার উত্তর লিখুন...', 'Write your answer draft here...')}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm leading-relaxed"
                    />
                    {showModelAnswers && (
                      <div className="p-3.5 rounded-lg bg-[#203A32]/5 dark:bg-[#D8B878]/10 border border-[#203A32]/15 dark:border-[#D8B878]/25 text-sm space-y-1">
                        <p className="text-xs font-semibold text-[#315B4D] dark:text-[#D8B878]">
                          {t('আদর্শ নমুনা উত্তর', 'Model Answer')}
                        </p>
                        <FormattedMathText text={part.model} enableSpeech />
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Self-Evaluation Rubric Checklist */}
              <div className="p-4 rounded-lg border border-[#202824]/10 dark:border-white/10 bg-[#F7F5F0]/70 dark:bg-[#101714]/70 space-y-2">
                <p className="text-xs font-semibold flex items-center gap-1.5 text-[#315B4D] dark:text-[#D8B878]">
                  <CheckSquare className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t('মূল্যায়ন রুব্রিক চেকলিস্ট', 'Evaluation Rubric Checklist')}</span>
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {(activeCq.rubricCriteria && activeCq.rubricCriteria.length > 0
                    ? activeCq.rubricCriteria.map((text, idx) => ({ k: `rc-${idx}`, text }))
                    : [
                        { k: 'ka', text: t('ক (১): সরাসরি ও নির্ভুল সংজ্ঞা/তথ্য', 'Ka (1): Direct, accurate recall') },
                        { k: 'kha', text: t('খ (২): জ্ঞান + ব্যাখ্যামূলক অনুধাবন', 'Kha (2): Knowledge + explanation') },
                        { k: 'ga', text: t('গ (৩): সূত্র/ধারণা প্রয়োগ ও সঠিক একক', 'Ga (3): Concept application & units') },
                        { k: 'gha', text: t('ঘ (৪): যুক্তিনির্ভর বিশ্লেষণ ও সিদ্ধান্ত', 'Gha (4): Analytical reasoning & conclusion') },
                      ]
                  ).map((item) => (
                    <label key={item.k} className="inline-flex items-start gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(rubricChecks[item.k])}
                        onChange={(e) =>
                          setRubricChecks((prev) => ({ ...prev, [item.k]: e.target.checked }))
                        }
                        className="accent-[#203A32] mt-0.5"
                      />
                      <span>{item.text}</span>
                    </label>
                  ))}
                </div>
              </div>

              {showModelAnswers && activeCq.markingGuideline && (
                <div className="p-4 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm space-y-1">
                  <p className="text-xs font-semibold text-[#315B4D] dark:text-[#D8B878]">
                    {t('মানবণ্টন ও মূল্যায়ন নির্দেশিকা', 'Marking Guideline')}
                  </p>
                  <p className="leading-relaxed">{activeCq.markingGuideline}</p>
                </div>
              )}

              {aiEval && (
                <div className="p-4 rounded-xl border border-[#203A32]/25 dark:border-[#D8B878]/35 bg-[#203A32]/5 dark:bg-[#D8B878]/10 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-bold text-[#203A32] dark:text-[#D8B878]">
                      {t('AI অনুশীলন রুব্রিক ফিডব্যাক', 'AI Practice Rubric Feedback')}
                    </p>
                    <span className="font-mono text-sm font-bold tabular-nums">
                      {t('সম্ভাব্য অনুশীলন নির্দেশক স্কোর', 'Practice Estimate')}: {aiEval.totalEstimated} / 10
                    </span>
                  </div>
                  <p className="text-xs font-medium text-amber-800 dark:text-amber-200 bg-amber-500/10 border border-amber-500/20 rounded-md px-3 py-2">
                    {lang === 'bn' ? aiEval.disclaimerBn : aiEval.disclaimerEn}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs leading-relaxed">
                    <div className="p-2.5 rounded-lg bg-[#FFFFFF] dark:bg-[#17211D]">
                      <p className="font-semibold">ক ({aiEval.estimatedKa}/1)</p>
                      <p className="opacity-85 mt-0.5">{aiEval.feedbackKa}</p>
                    </div>
                    <div className="p-2.5 rounded-lg bg-[#FFFFFF] dark:bg-[#17211D]">
                      <p className="font-semibold">খ ({aiEval.estimatedKha}/2)</p>
                      <p className="opacity-85 mt-0.5">{aiEval.feedbackKha}</p>
                    </div>
                    <div className="p-2.5 rounded-lg bg-[#FFFFFF] dark:bg-[#17211D]">
                      <p className="font-semibold">গ ({aiEval.estimatedGa}/3)</p>
                      <p className="opacity-85 mt-0.5">{aiEval.feedbackGa}</p>
                    </div>
                    <div className="p-2.5 rounded-lg bg-[#FFFFFF] dark:bg-[#17211D]">
                      <p className="font-semibold">ঘ ({aiEval.estimatedGha}/4)</p>
                      <p className="opacity-85 mt-0.5">{aiEval.feedbackGha}</p>
                    </div>
                  </div>
                  {aiEval.overallTip && (
                    <p className="text-xs text-[#202824]/85 dark:text-[#F2EFE9]/85">
                      <strong>{t('উন্নতির পরামর্শ:', 'Improvement Tip:')}</strong> {aiEval.overallTip}
                    </p>
                  )}
                </div>
              )}

              {feedback && (
                <p role="status" className="text-sm text-[#203A32] dark:text-[#D8B878]">
                  {feedback}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleSaveDraft}
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-sm font-semibold min-h-[42px] disabled:opacity-60"
                >
                  <Save className="w-4 h-4" aria-hidden="true" />
                  <span>{saving ? t('সংরক্ষণ হচ্ছে...', 'Saving...') : t('খসড়া সংরক্ষণ করুন', 'Save Draft')}</span>
                </button>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleRequestAiFeedback}
                    disabled={evaluatingAi}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#315B4D] text-white dark:bg-[#D8B878]/20 dark:text-[#D8B878] border border-transparent dark:border-[#D8B878]/40 text-sm font-semibold min-h-[42px] disabled:opacity-60"
                  >
                    {evaluatingAi ? (
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Sparkles className="w-4 h-4" aria-hidden="true" />
                    )}
                    <span>
                      {evaluatingAi
                        ? t('AI ফিডব্যাক তৈরি হচ্ছে...', 'Evaluating Draft...')
                        : t('AI অনুশীলন ফিডব্যাক নিন', 'AI Practice Feedback')}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setAskAiPayload({
                        questionText: `${activeCq.stem}\n\nক) ${activeCq.partKa}\nখ) ${activeCq.partKha}\nগ) ${activeCq.partGa}\nঘ) ${activeCq.partGha}`,
                        subject: subjects.find((s) => s.id === activeCq.subjectId)?.nameEn || 'NCTB',
                        contextType: 'cq',
                      })
                    }
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#203A32]/30 dark:border-[#D8B878]/40 text-[#203A32] dark:text-[#D8B878] text-sm font-semibold min-h-[42px]"
                  >
                    <Sparkles className="w-4 h-4" aria-hidden="true" />
                    <span>{t('AI দিয়ে সমাধান বুঝুন', 'Explain with AI')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowModelAnswers((prev) => !prev)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 text-sm font-medium min-h-[42px]"
                  >
                    {showModelAnswers ? (
                      <>
                        <EyeOff className="w-4 h-4" aria-hidden="true" />
                        <span>{t('নমুনা উত্তর লুকান', 'Hide Model Answers')}</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-4 h-4" aria-hidden="true" />
                        <span>{t('নমুনা উত্তর ও মানবণ্টন দেখুন', 'View Model Answer & Guideline')}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </article>
          </div>
        )}
      </div>
      <AskAiModal payload={askAiPayload} onClose={() => setAskAiPayload(null)} />
      <ReportIssueModal
        isOpen={reportOpen}
        onClose={() => setReportOpen(false)}
        targetType="cq"
        targetId={activeCq?.id || ''}
        targetTitle={activeCq?.stem}
      />
    </StudentLayout>
  );
}
