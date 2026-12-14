import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Coins,
  Flag,
  Loader2,
  Minus,
  Plus,
  SlidersHorizontal,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import { StudentLayout } from '../../components/StudentLayout';
import { AskAiContextPayload, AskAiModal } from '../../components/AskAiModal';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { postAiJson } from '../../services/aiClient';
import { ALL_CLASS_OPTIONS } from '../../data/schoolCurriculumPack';
import {
  ALL_BANGLADESH_BOARDS,
  LAST_TEN_YEARS,
  parseBoardAndYearFromSource,
} from '../../data/tenYearBoardMcqPack';
import {
  fetchChapters,
  fetchCustomExamResults,
  fetchLeaderboard,
  fetchMcqQuestions,
  fetchSubjects,
  logSecurityEvent,
  saveCustomExamResult,
} from '../../services/firestoreService';
import {
  academicYearToClassId,
  awardStudySession,
  classifyQuestionSource,
  isJuniorClass,
  matchesStudentClassAndGroup,
  QuestionSourceCategory,
} from '../../services/studyExtrasService';
import { Chapter, CustomExamRecord, DifficultyLevel, HscGroupId, LeaderboardProfile, McqQuestion, Subject } from '../../types';

export function CustomExamPage() {
  const { t, lang } = useLanguage();
  const { firebaseUser, profile } = useAuth();
  const [searchParams] = useSearchParams();

  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [bankQuestions, setBankQuestions] = useState<McqQuestion[]>([]);
  const [cohortProfiles, setCohortProfiles] = useState<LeaderboardProfile[]>([]);
  const [pastExams, setPastExams] = useState<CustomExamRecord[]>([]);

  const urlMode = searchParams.get('mode') || '';
  const initialCount =
    urlMode === 'full_book'
      ? 30
      : urlMode === 'chapter_test' || urlMode === 'revision' || urlMode === 'board_10yr'
      ? 25
      : 15;
  const initialTitle =
    urlMode === 'full_book'
      ? 'Full Book Model Test'
      : urlMode === 'chapter_test'
      ? 'Chapter MCQ Test'
      : urlMode === 'revision'
      ? 'Revision Mock Test'
      : urlMode === 'board_10yr'
      ? '10-Year Board Mock Test'
      : '';

  const [sourceMode, setSourceMode] = useState<'bank' | 'ai'>(
    urlMode === 'ai' ? 'ai' : 'bank'
  );
  const [showAllYears, setShowAllYears] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState<string>(
    searchParams.get('subject') || 'all'
  );
  const [selectedChapter, setSelectedChapter] = useState<string>(
    searchParams.get('chapter') || 'all'
  );
  const [sourceCategory, setSourceCategory] = useState<QuestionSourceCategory>(
    urlMode === 'board_10yr' || searchParams.get('board') || searchParams.get('year')
      ? 'board'
      : 'all'
  );
  const [boardFilter, setBoardFilter] = useState<string>(searchParams.get('board') || 'all');
  const [yearFilter, setYearFilter] = useState<string>(searchParams.get('year') || 'all');
  const [difficulty, setDifficulty] = useState<DifficultyLevel | 'all'>('all');
  const [questionCount, setQuestionCount] = useState<number>(initialCount);
  const [durationMinutes, setDurationMinutes] = useState<number>(initialCount);
  const [negativeMark, setNegativeMark] = useState<number>(0.25);
  const [customAiTopic, setCustomAiTopic] = useState<string>('');
  const [examTitle, setExamTitle] = useState<string>(initialTitle);

  // Active exam runner state
  const [phase, setPhase] = useState<'setup' | 'running' | 'review'>('setup');
  const [examQuestions, setExamQuestions] = useState<McqQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [marked, setMarked] = useState<string[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(600);
  const [startedAtMs, setStartedAtMs] = useState(Date.now());
  const [scoreSummary, setScoreSummary] = useState<{
    score: number;
    correct: number;
    wrong: number;
    unanswered: number;
    xp: number;
    rank: number;
    totalCohort: number;
    percentile: number;
    skillPointsEarned: number;
    coinsEarned: number;
  } | null>(null);

  const [loading, setLoading] = useState(true);
  const [building, setBuilding] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [askAiPayload, setAskAiPayload] = useState<AskAiContextPayload | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const [subjs, topCohort] = await Promise.all([
          fetchSubjects(false),
          fetchLeaderboard(50).catch(() => []),
        ]);
        if (!active) return;
        setSubjects(subjs);
        setCohortProfiles(topCohort);
        if (firebaseUser) {
          const hist = await fetchCustomExamResults(firebaseUser.uid);
          if (active) setPastExams(hist);
        }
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
  }, [firebaseUser]);

  const [selectedClassFilter, setSelectedClassFilter] = useState<string>('all');
  const [selectedGroupFilter, setSelectedGroupFilter] = useState<HscGroupId | 'all'>('all');

  const lockedClassId = useMemo(
    () => (profile ? profile.classId || academicYearToClassId(profile.academicYear) : 'all'),
    [profile]
  );
  const lockedGroupId = useMemo<HscGroupId | 'all'>(() => {
    if (!profile) return 'all';
    if (isJuniorClass(lockedClassId)) return 'general';
    return profile.groupId || 'science';
  }, [profile, lockedClassId]);

  useEffect(() => {
    if (profile) {
      setSelectedClassFilter(lockedClassId);
      setSelectedGroupFilter(lockedGroupId);
      setShowAllYears(false);
    }
  }, [profile, lockedClassId, lockedGroupId]);

  const effectiveClassFilter = profile ? lockedClassId : selectedClassFilter;
  const effectiveGroupFilter = profile ? lockedGroupId : selectedGroupFilter;

  const visibleSubjects = useMemo(() => {
    if (!profile && (showAllYears || effectiveClassFilter === 'all')) {
      if (effectiveGroupFilter === 'all') return subjects;
      return subjects.filter((s) =>
        matchesStudentClassAndGroup(s, 'all', effectiveGroupFilter, true)
      );
    }
    return subjects.filter((s) =>
      matchesStudentClassAndGroup(s, effectiveClassFilter, effectiveGroupFilter, false)
    );
  }, [subjects, profile, showAllYears, effectiveClassFilter, effectiveGroupFilter]);

  const visibleSubjectIdSet = useMemo(
    () => new Set(visibleSubjects.map((s) => s.id)),
    [visibleSubjects]
  );

  const scopedChapters = useMemo(
    () => chapters.filter((c) => visibleSubjectIdSet.has(c.subjectId)),
    [chapters, visibleSubjectIdSet]
  );

  const filteredBankPool = useMemo(() => {
    return bankQuestions.filter((q) => {
      if (!visibleSubjectIdSet.has(q.subjectId)) return false;
      if (selectedSubject !== 'all' && q.subjectId !== selectedSubject) return false;
      if (selectedChapter !== 'all' && q.chapterId !== selectedChapter) return false;
      if (difficulty !== 'all' && q.difficulty !== difficulty) return false;
      if (
        sourceCategory !== 'all' &&
        classifyQuestionSource(q.source, q.sourceCategory) !== sourceCategory
      ) {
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
    bankQuestions,
    visibleSubjectIdSet,
    selectedSubject,
    selectedChapter,
    difficulty,
    sourceCategory,
    boardFilter,
    yearFilter,
  ]);

  const scopedBankPoolCount = filteredBankPool.length;

  useEffect(() => {
    if (selectedSubject !== 'all' && visibleSubjects.length > 0 && !visibleSubjectIdSet.has(selectedSubject)) {
      setSelectedSubject('all');
      setSelectedChapter('all');
    }
  }, [selectedSubject, visibleSubjects.length, visibleSubjectIdSet]);

  useEffect(() => {
    let active = true;
    async function loadSubjectQs() {
      try {
        const [chs, qs] = await Promise.all([
          fetchChapters(selectedSubject === 'all' ? undefined : selectedSubject, false),
          fetchMcqQuestions(selectedSubject === 'all' ? undefined : { subjectId: selectedSubject }),
        ]);
        if (!active) return;
        setChapters(chs);
        setBankQuestions(qs);
      } catch (err) {
        console.error(err);
      }
    }
    void loadSubjectQs();
    return () => {
      active = false;
    };
  }, [selectedSubject]);

  useEffect(() => {
    if (phase !== 'running') return;
    if (secondsLeft <= 0) {
      void submitCustomExam();
      return;
    }
    const timer = window.setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [phase, secondsLeft]);

  const startCustomExam = async () => {
    setErrorMsg(null);

    if (sourceMode === 'bank') {
      const pool = filteredBankPool;
      if (pool.length === 0) {
        setErrorMsg(
          t(
            'এই ফিল্টারে কোনো প্রশ্ন পাওয়া যায়নি। "AI নতুন প্রশ্ন" ট্যাব ব্যবহার করে সাথে সাথে যেকোনো অধ্যায়ের পরীক্ষা তৈরি করতে পারেন!',
            'No stored questions match this filter. Switch to "AI Fresh Questions" to generate a full exam instantly!'
          )
        );
        return;
      }
      const chosen = [...pool]
        .sort(() => Math.random() - 0.5)
        .slice(0, Math.max(1, Math.min(pool.length, questionCount)));
      beginRunner(chosen);
      return;
    }

    // AI Unlimited Custom Mock Exam
    setBuilding(true);
    try {
      const subjObj = subjects.find((s) => s.id === selectedSubject);
      const classContext = profile?.academicYear || 'NCTB Class 6-12';
      const subjName = subjObj
        ? `${subjObj.nameBn} (${subjObj.nameEn}) — ${classContext}`
        : customAiTopic.trim()
        ? `${customAiTopic.trim()} (${classContext})`
        : `${classContext} ${effectiveGroupFilter !== 'all' ? effectiveGroupFilter : ''} Core Subjects`;
      const chapObj = scopedChapters.find((c) => c.id === selectedChapter);
      const chapName = customAiTopic.trim() || (chapObj ? `${chapObj.titleBn} (${chapObj.titleEn})` : '');

      const data = await postAiJson<{
        questions?: Array<{
          questionText: string;
          options: [string, string, string, string];
          correctIndex: 0 | 1 | 2 | 3;
          explanation: string;
          difficulty: 'easy' | 'medium' | 'hard';
        }>;
      }>('/api/ai/generate-quiz', {
        subject: subjName,
        chapter: chapName,
        difficulty: difficulty === 'all' ? 'mixed' : difficulty,
        count: Math.min(30, Math.max(1, questionCount)),
        language: lang,
      });
      const nowIso = new Date().toISOString();
      const generated: McqQuestion[] = (data.questions || []).map((item, i) => ({
        id: `ai-mock-${Date.now()}-${i}`,
        questionText: item.questionText,
        options: item.options,
        correctIndex: item.correctIndex,
        explanation: item.explanation,
        subjectId:
          selectedSubject === 'all' ? visibleSubjects[0]?.id || 'ict-hsc' : selectedSubject,
        chapterId: selectedChapter === 'all' ? '' : selectedChapter,
        difficulty: item.difficulty || 'medium',
        source: 'RH Learn AI Mock Generator',
        verificationStatus: 'verified',
        isPublished: true,
        createdAt: nowIso,
        updatedAt: nowIso,
      }));
      beginRunner(generated);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : t('সার্ভারের সাথে সংযোগ ব্যর্থ হয়েছে।', 'Failed to connect to server.')
      );
    } finally {
      setBuilding(false);
    }
  };

  const beginRunner = (qs: McqQuestion[]) => {
    setExamQuestions(qs);
    setAnswers({});
    setMarked([]);
    setCurrentIdx(0);
    setSecondsLeft(Math.max(1, durationMinutes) * 60);
    setStartedAtMs(Date.now());
    setScoreSummary(null);
    setPhase('running');
  };

  const submitCustomExam = async () => {
    let correct = 0;
    let wrong = 0;
    let unanswered = 0;
    for (const q of examQuestions) {
      const sel = answers[q.id];
      if (sel === undefined) unanswered += 1;
      else if (sel === q.correctIndex) correct += 1;
      else wrong += 1;
    }
    let score = Math.round((correct - wrong * negativeMark) * 100) / 100;
    let xp = Math.max(5, correct * 15 + 10);
    const elapsed = Math.max(5, Math.round((Date.now() - startedAtMs) / 1000));
    const reward = awardStudySession(firebaseUser?.uid, {
      correctCount: correct,
      totalQuestions: Math.max(1, examQuestions.length),
      durationSeconds: elapsed,
      difficulty: difficulty === 'all' ? 'mixed' : difficulty,
      labelBn: examTitle.trim() || 'কাস্টম মক পরীক্ষা',
      labelEn: examTitle.trim() || 'Custom Mock Exam',
      cohortProfiles,
    });

    let rank = reward.rankInfo.rank;
    let totalCohort = reward.rankInfo.totalCohort;
    let percentile = reward.rankInfo.percentile;
    let skillPointsEarned = reward.metrics.skillPointsEarned;
    let coinsEarned = reward.metrics.coinsEarned;

    try {
      const [scoreRes, rankRes] = await Promise.all([
        fetch('/api/score/calculate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            totalQuestions: Math.max(1, examQuestions.length),
            correctCount: correct,
            wrongCount: wrong,
            unansweredCount: unanswered,
            negativeMarkingPerWrong: negativeMark,
            durationSeconds: elapsed,
            mode: sourceMode,
          }),
        }).then((r) => (r.ok ? r.json() : null)),
        fetch('/api/rankings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            entries: cohortProfiles,
            currentUid: firebaseUser?.uid || '',
            scope: 'global',
          }),
        }).then((r) => (r.ok ? r.json() : null)),
      ]);

      if (scoreRes) {
        if (typeof scoreRes.score === 'number') score = scoreRes.score;
        if (typeof scoreRes.xpEarned === 'number') xp = scoreRes.xpEarned;
        skillPointsEarned = Math.max(skillPointsEarned, Number(scoreRes.skillPoints) || 0);
        coinsEarned = Math.max(coinsEarned, Number(scoreRes.coinsEarned) || 0);
        if (scoreRes.flagged && firebaseUser) {
          void logSecurityEvent({
            userId: firebaseUser.uid,
            eventType: 'custom_exam_implausible_speed',
            severity: 'medium',
            details: `Custom exam (${examQuestions.length}Q in ${elapsed}s) flagged by server score calculator.`,
          });
        }
      }
      if (rankRes && typeof rankRes.userRank === 'number') {
        rank = rankRes.userRank;
        totalCohort = rankRes.totalParticipants || totalCohort;
        percentile = rankRes.percentile ?? percentile;
      }
    } catch {
      // Fallback to local summary if offline
    }

    setScoreSummary({
      score,
      correct,
      wrong,
      unanswered,
      xp,
      rank,
      totalCohort,
      percentile,
      skillPointsEarned,
      coinsEarned,
    });
    setPhase('review');

    if (firebaseUser && examQuestions.length > 0) {
      const subjObj = subjects.find((s) => s.id === selectedSubject);
      const computedTitle =
        examTitle.trim() ||
        (subjObj ? (lang === 'bn' ? subjObj.nameBn : subjObj.nameEn) : customAiTopic.trim() || 'NCTB Custom Mock');
      try {
        await saveCustomExamResult({
          userId: firebaseUser.uid,
          title: computedTitle,
          subjectId: selectedSubject === 'all' ? examQuestions[0].subjectId : selectedSubject,
          sourceMode,
          totalQuestions: examQuestions.length,
          correctCount: correct,
          wrongCount: wrong,
          unansweredCount: unanswered,
          negativeMarkingPerWrong: negativeMark,
          score,
          durationSeconds: elapsed,
          xpEarned: xp,
        });
        const hist = await fetchCustomExamResults(firebaseUser.uid);
        setPastExams(hist);
      } catch (err) {
        console.error('Could not save custom exam:', err);
      }
    }
  };

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <StudentLayout
      title={t('নিজে পরীক্ষা তৈরি করুন (Custom Mock Exam)', 'Custom Mock Exam Builder')}
      subtitle={t('সাবস্ক্রিপশন ছাড়াই প্রশ্নব্যাংক ও AI দিয়ে সীমাহীন অধ্যায়ভিত্তিক পরীক্ষা তৈরি করুন', 'Build unlimited chapter-wise or AI-generated timed HSC exams completely free')}
    >
      {phase === 'setup' && (
        <div className="space-y-6">
          <section className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-5">
            {/* Mode Switch */}
            <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] border border-[#202824]/10 dark:border-white/10">
              <button
                type="button"
                onClick={() => setSourceMode('bank')}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-xs sm:text-sm font-medium transition-colors ${
                  sourceMode === 'bank'
                    ? 'bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714]'
                    : 'text-[#202824]/70 dark:text-[#F2EFE9]/70'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t('প্রশ্নব্যাংক থেকে পরীক্ষা', 'From Question Bank')}</span>
              </button>
              <button
                type="button"
                onClick={() => setSourceMode('ai')}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-xs sm:text-sm font-medium transition-colors ${
                  sourceMode === 'ai'
                    ? 'bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714]'
                    : 'text-[#202824]/70 dark:text-[#F2EFE9]/70'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t('AI নতুন প্রশ্ন তৈরি (Unlimited)', 'AI Fresh Questions (Free)')}</span>
              </button>
            </div>

            {visibleSubjects.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedSubject('all');
                    setSelectedChapter('all');
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    selectedSubject === 'all'
                      ? 'bg-[#203A32] text-white border-[#203A32] dark:bg-[#D8B878] dark:text-[#101714] dark:border-[#D8B878]'
                      : 'bg-[#F7F5F0] dark:bg-[#101714] border-[#202824]/10 dark:border-white/10'
                  }`}
                >
                  {t('সকল বিষয় (মিশ্র)', 'All My Subjects')}
                </button>
                {visibleSubjects.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setSelectedSubject(s.id);
                      setSelectedChapter('all');
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      selectedSubject === s.id
                        ? 'bg-[#203A32] text-white border-[#203A32] dark:bg-[#D8B878] dark:text-[#101714] dark:border-[#D8B878]'
                        : 'bg-[#F7F5F0] dark:bg-[#101714] border-[#202824]/10 dark:border-white/10'
                    }`}
                  >
                    {lang === 'bn' ? s.nameBn : s.nameEn}
                  </button>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {profile ? (
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-medium">{t('আপনার শ্রেণি ও বিভাগ', 'Active Class & Group')}</label>
                    <Link
                      to="/profile"
                      className="text-[11px] font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline"
                    >
                      {t('পরিবর্তন', 'Edit')}
                    </Link>
                  </div>
                  <div className="px-3 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm font-medium flex items-center justify-between gap-2">
                    <span>{profile.academicYear}</span>
                    <span className="text-xs text-[#315B4D] dark:text-[#D8B878] capitalize">
                      {lockedGroupId === 'general'
                        ? t('সাধারণ', 'General')
                        : lockedGroupId === 'science'
                        ? t('বিজ্ঞান', 'Science')
                        : lockedGroupId === 'humanities'
                        ? t('মানবিক', 'Humanities')
                        : t('ব্যবসায়', 'Business')}
                    </span>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-medium">{t('শ্রেণি (৬ষ্ঠ–১২শ)', 'Class (6–12)')}</label>
                    <button
                      type="button"
                      onClick={() => {
                        setShowAllYears((v) => !v);
                        setSelectedSubject('all');
                      }}
                      className="text-[11px] font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline"
                    >
                      {showAllYears ? t('আমার শ্রেণি', 'My Class') : t('সব শ্রেণি', 'All Classes')}
                    </button>
                  </div>
                  <select
                    value={showAllYears ? 'all' : selectedClassFilter}
                    onChange={(e) => {
                      const nextCls = e.target.value;
                      setShowAllYears(nextCls === 'all');
                      setSelectedClassFilter(nextCls);
                      if (isJuniorClass(nextCls)) setSelectedGroupFilter('general');
                      else if (selectedGroupFilter === 'general') setSelectedGroupFilter('all');
                      setSelectedSubject('all');
                    }}
                    className="w-full px-3 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
                  >
                    <option value="all">{t('সকল শ্রেণি (৬ষ্ঠ–১২শ)', 'All Classes (6–12)')}</option>
                    {ALL_CLASS_OPTIONS.map((c) => (
                      <option key={c.id} value={c.id}>
                        {lang === 'bn' ? c.nameBn : c.nameEn}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium mb-1.5">{t('বিষয় নির্বাচন', 'Subject')}</label>
                <select
                  value={selectedSubject}
                  onChange={(e) => {
                    setSelectedSubject(e.target.value);
                    setSelectedChapter('all');
                  }}
                  className="w-full px-3 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
                >
                  <option value="all">{t('সকল বিষয়', 'All Subjects')}</option>
                  {visibleSubjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {lang === 'bn' ? s.nameBn : s.nameEn}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1.5">{t('অধ্যায়', 'Chapter')}</label>
                <select
                  value={selectedChapter}
                  onChange={(e) => setSelectedChapter(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
                >
                  <option value="all">{t('সকল অধ্যায়', 'All Chapters')}</option>
                  {scopedChapters.map((c) => (
                    <option key={c.id} value={c.id}>
                      {lang === 'bn' ? c.titleBn : c.titleEn}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1.5">{t('কঠিনতার স্তর', 'Difficulty')}</label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as DifficultyLevel | 'all')}
                  className="w-full px-3 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
                >
                  <option value="all">{t('মিশ্র (সব স্তর)', 'Mixed (All)')}</option>
                  <option value="easy">{t('সহজ', 'Easy')}</option>
                  <option value="medium">{t('মধ্যম', 'Medium')}</option>
                  <option value="hard">{t('কঠিন (বোর্ড মান)', 'Hard (Board Standard)')}</option>
                </select>
              </div>

              {sourceMode === 'bank' && (
                <>
                  <div>
                    <label className="block text-xs font-medium mb-1.5">{t('প্রশ্নের উৎস', 'Question Source')}</label>
                    <select
                      value={sourceCategory}
                      onChange={(e) => setSourceCategory(e.target.value as QuestionSourceCategory)}
                      className="w-full px-3 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
                    >
                      <option value="all">{t('সকল উৎস (বোর্ড + পাঠ্যবই)', 'All Sources')}</option>
                      <option value="board">{t('১০ বছরের বোর্ড প্রশ্ন', '10-Year Board Archive')}</option>
                      <option value="practice">{t('প্র্যাকটিস প্রশ্নব্যাংক', 'Practice Question Bank')}</option>
                      <option value="textbook">{t('পাঠ্যবই অনুশীলনী', 'Textbook Exercise')}</option>
                      <option value="college">{t('কলেজ/স্কুল টেস্ট', 'College/School Test')}</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1.5">{t('শিক্ষা বোর্ড', 'Education Board')}</label>
                    <select
                      value={boardFilter}
                      onChange={(e) => {
                        setBoardFilter(e.target.value);
                        if (e.target.value !== 'all' && sourceCategory === 'all') {
                          setSourceCategory('board');
                        }
                      }}
                      className="w-full px-3 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
                    >
                      <option value="all">{t('সকল ১১টি বোর্ড', 'All 11 Boards')}</option>
                      {ALL_BANGLADESH_BOARDS.map((b) => (
                        <option key={b} value={b}>{b} Board</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1.5">{t('বোর্ড সাল (২০১৫–২০২৪)', 'Board Year (2015–2024)')}</label>
                    <select
                      value={yearFilter}
                      onChange={(e) => {
                        setYearFilter(e.target.value);
                        if (e.target.value !== 'all' && sourceCategory === 'all') {
                          setSourceCategory('board');
                        }
                      }}
                      className="w-full px-3 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm font-mono"
                    >
                      <option value="all">{t('সকল ১০ বছর (২০১৫–২০২৪)', 'All 10 Years (2015–2024)')}</option>
                      {LAST_TEN_YEARS.map((yr) => (
                        <option key={yr} value={yr}>{yr}</option>
                      ))}
                    </select>
                  </div>
                </>
              )}

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-medium">{t('প্রশ্ন সংখ্যা (বাড়ান / কমান)', 'MCQ Count (+/-)')}</label>
                  <span className="font-mono text-[11px] text-[#202824]/60 dark:text-[#F2EFE9]/60">
                    {sourceMode === 'ai'
                      ? t('১–৩০টি', '1–30')
                      : t(`সর্বোচ্চ ${Math.max(1, Math.min(100, scopedBankPoolCount || 100))}`, `Max ${Math.max(1, Math.min(100, scopedBankPoolCount || 100))}`)}
                  </span>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714]">
                    <button
                      type="button"
                      aria-label={t('প্রশ্ন সংখ্যা কমান', 'Decrease question count')}
                      disabled={questionCount <= 1}
                      onClick={() => setQuestionCount((c) => Math.max(1, c - 1))}
                      className="px-3 py-2.5 text-[#203A32] dark:text-[#D8B878] disabled:opacity-35"
                    >
                      <Minus className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <input
                      type="number"
                      min={1}
                      max={sourceMode === 'ai' ? 30 : Math.max(1, Math.min(100, scopedBankPoolCount || 100))}
                      aria-label={t('প্রশ্ন সংখ্যা', 'Question count')}
                      value={questionCount}
                      onChange={(e) => {
                        const maxCap =
                          sourceMode === 'ai'
                            ? 30
                            : Math.max(1, Math.min(100, scopedBankPoolCount || 100));
                        const v = Number(e.target.value);
                        if (!Number.isNaN(v)) {
                          setQuestionCount(Math.max(1, Math.min(maxCap, Math.round(v))));
                        }
                      }}
                      className="w-full text-center font-mono text-sm font-bold bg-transparent focus:outline-none tabular-nums"
                    />
                    <button
                      type="button"
                      aria-label={t('প্রশ্ন সংখ্যা বাড়ান', 'Increase question count')}
                      disabled={
                        questionCount >=
                        (sourceMode === 'ai' ? 30 : Math.max(1, Math.min(100, scopedBankPoolCount || 100)))
                      }
                      onClick={() => {
                        const maxCap =
                          sourceMode === 'ai'
                            ? 30
                            : Math.max(1, Math.min(100, scopedBankPoolCount || 100));
                        setQuestionCount((c) => Math.min(maxCap, c + 1));
                      }}
                      className="px-3 py-2.5 text-[#203A32] dark:text-[#D8B878] disabled:opacity-35"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {(sourceMode === 'ai' ? [5, 10, 15, 20, 25, 30] : [5, 10, 15, 20, 25, 30, 50]).map(
                      (preset) => {
                        const maxCap =
                          sourceMode === 'ai'
                            ? 30
                            : Math.max(1, Math.min(100, scopedBankPoolCount || 100));
                        if (preset > maxCap && sourceMode === 'bank' && scopedBankPoolCount > 0) return null;
                        return (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => setQuestionCount(Math.min(maxCap, preset))}
                            className={`px-2 py-1 rounded text-[11px] font-mono font-semibold border ${
                              questionCount === preset
                                ? 'bg-[#203A32] text-white border-[#203A32] dark:bg-[#D8B878] dark:text-[#101714] dark:border-[#D8B878]'
                                : 'bg-[#FFFFFF] dark:bg-[#17211D] border-[#202824]/15 dark:border-white/15'
                            }`}
                          >
                            {preset}
                          </button>
                        );
                      }
                    )}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1.5">{t('সময় (মিনিট)', 'Duration (min)')}</label>
                <div className="space-y-2">
                  <div className="flex items-center rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714]">
                    <button
                      type="button"
                      aria-label={t('সময় কমান', 'Decrease duration')}
                      disabled={durationMinutes <= 1}
                      onClick={() => setDurationMinutes((m) => Math.max(1, m - 1))}
                      className="px-3 py-2.5 text-[#203A32] dark:text-[#D8B878] disabled:opacity-35"
                    >
                      <Minus className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <input
                      type="number"
                      min={1}
                      max={180}
                      aria-label={t('সময় (মিনিট)', 'Duration in minutes')}
                      value={durationMinutes}
                      onChange={(e) => {
                        const v = Number(e.target.value);
                        if (!Number.isNaN(v)) setDurationMinutes(Math.max(1, Math.min(180, Math.round(v))));
                      }}
                      className="w-full text-center font-mono text-sm font-bold bg-transparent focus:outline-none tabular-nums"
                    />
                    <button
                      type="button"
                      aria-label={t('সময় বাড়ান', 'Increase duration')}
                      disabled={durationMinutes >= 180}
                      onClick={() => setDurationMinutes((m) => Math.min(180, m + 1))}
                      className="px-3 py-2.5 text-[#203A32] dark:text-[#D8B878] disabled:opacity-35"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {[5, 10, 15, 20, 25, 30, 45, 60].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setDurationMinutes(m)}
                        className={`px-2 py-1 rounded text-[11px] font-mono font-semibold border ${
                          durationMinutes === m
                            ? 'bg-[#203A32] text-white border-[#203A32] dark:bg-[#D8B878] dark:text-[#101714] dark:border-[#D8B878]'
                            : 'bg-[#FFFFFF] dark:bg-[#17211D] border-[#202824]/15 dark:border-white/15'
                        }`}
                      >
                        {m}m
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1.5">{t('নেগেটিভ মার্কিং', 'Negative Marking')}</label>
                <select
                  value={negativeMark}
                  onChange={(e) => setNegativeMark(Number(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm font-mono"
                >
                  <option value={0}>{t('০ (কোনো নেগেটিভ নেই)', '0 (None)')}</option>
                  <option value={0.25}>{t('০.২৫ প্রতি ভুল উত্তরে', '0.25 per wrong')}</option>
                  <option value={0.5}>{t('০.৫০ প্রতি ভুল উত্তরে', '0.50 per wrong')}</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1.5">{t('পরীক্ষার শিরোনাম (ঐচ্ছিক)', 'Custom Exam Title (optional)')}</label>
                <input
                  type="text"
                  value={examTitle}
                  onChange={(e) => setExamTitle(e.target.value)}
                  placeholder={t('যেমন: পদার্থবিজ্ঞান ভেক্টর রিভিশন টেস্ট', 'e.g., Physics Vectors Revision Test')}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
                />
              </div>

              {sourceMode === 'ai' && (
                <div>
                  <label className="block text-xs font-medium mb-1.5">{t('নির্দিষ্ট টপিক বা অধ্যায় (AI-এর জন্য)', 'Specific Topic for AI (optional)')}</label>
                  <input
                    type="text"
                    value={customAiTopic}
                    onChange={(e) => setCustomAiTopic(e.target.value)}
                    placeholder={t('যেমন: কার্নো ইঞ্জিন, কোয়ান্টাম সংখ্যা, বাংলা সমাস...', 'e.g., Carnot Engine, Quantum Numbers...')}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
                  />
                </div>
              )}
            </div>

            {errorMsg && (
              <div className="p-3 rounded-lg border border-red-600/25 bg-red-600/10 text-xs text-red-700 dark:text-red-300">
                {errorMsg}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65 font-mono tabular-nums">
                {sourceMode === 'bank'
                  ? t(`আপনার শ্রেণির প্রশ্নব্যাংকে উপলব্ধ: ${scopedBankPoolCount}টি`, `Available in your filter: ${scopedBankPoolCount}`)
                  : t('AI দিয়ে যেকোনো অধ্যায়ের প্রশ্ন তাৎক্ষণিক তৈরি হবে', 'Fresh NCTB MCQs generated on demand')}
              </p>

              <button
                type="button"
                disabled={loading || building}
                onClick={startCustomExam}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-sm font-semibold min-h-[44px] disabled:opacity-50"
              >
                {building && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                <span>
                  {building
                    ? t('AI পরীক্ষা তৈরি হচ্ছে...', 'Building AI Exam...')
                    : t('কাস্টম পরীক্ষা শুরু করুন', 'Launch Custom Mock Exam')}
                </span>
              </button>
            </div>
          </section>

          {/* Past Custom Exams */}
          {pastExams.length > 0 && (
            <section className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-4">
              <h2 className="font-display text-base font-semibold">
                {t('পূর্ববর্তী কাস্টম পরীক্ষার ইতিহাস', 'Recent Custom Mock Exams')}
              </h2>
              <div className="space-y-2 text-sm">
                {pastExams.slice(0, 8).map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-2.5 border-b last:border-b-0 border-[#202824]/10 dark:border-white/10"
                  >
                    <div className="min-w-0">
                      <p className="font-medium truncate">{item.title}</p>
                      <p className="text-xs text-[#202824]/60 dark:text-[#F2EFE9]/60 font-mono tabular-nums">
                        {item.sourceMode.toUpperCase()} · {item.correctCount}/{item.totalQuestions} · +{item.xpEarned} XP
                      </p>
                    </div>
                    <span className="font-mono text-sm font-semibold tabular-nums">
                      {item.score} / {item.totalQuestions}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {phase === 'running' && examQuestions[currentIdx] && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-[#202824]/10 dark:border-white/10 pb-3">
              <span className="font-mono text-xs tabular-nums">
                {t(`প্রশ্ন ${currentIdx + 1} / ${examQuestions.length}`, `Question ${currentIdx + 1} / ${examQuestions.length}`)}
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono text-sm font-semibold tabular-nums text-[#203A32] dark:text-[#D8B878]">
                <Clock className="w-4 h-4" aria-hidden="true" />
                {formatTimer(secondsLeft)}
              </span>
            </div>

            <h2 className="font-display text-base sm:text-lg font-semibold leading-relaxed">
              {examQuestions[currentIdx].questionText}
            </h2>

            <div className="space-y-2.5">
              {examQuestions[currentIdx].options.map((opt, idx) => {
                const qid = examQuestions[currentIdx].id;
                const selected = answers[qid] === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setAnswers((prev) => ({ ...prev, [qid]: idx }))}
                    className={`w-full text-left p-3.5 rounded-lg border transition-colors min-h-[46px] text-sm ${
                      selected
                        ? 'border-[#203A32] bg-[#203A32]/10 dark:border-[#D8B878] dark:bg-[#D8B878]/15 font-medium'
                        : 'border-[#202824]/15 dark:border-white/15 hover:bg-[#F7F5F0] dark:hover:bg-white/5'
                    }`}
                  >
                    <span className="font-mono font-semibold mr-2">
                      {['ক.', 'খ.', 'গ.', 'ঘ.'][idx]}
                    </span>
                    {opt}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#202824]/10 dark:border-white/10">
              <button
                type="button"
                onClick={() => {
                  const qid = examQuestions[currentIdx].id;
                  setMarked((prev) =>
                    prev.includes(qid) ? prev.filter((id) => id !== qid) : [...prev, qid]
                  );
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium ${
                  marked.includes(examQuestions[currentIdx].id)
                    ? 'border-[#D8B878] bg-[#D8B878]/20'
                    : 'border-[#202824]/15 dark:border-white/15'
                }`}
              >
                <Flag className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t('রিভিউ মার্ক', 'Mark Review')}</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                  className="px-3.5 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 text-xs font-medium disabled:opacity-40"
                >
                  {t('পূর্ববর্তী', 'Prev')}
                </button>
                <button
                  type="button"
                  disabled={currentIdx >= examQuestions.length - 1}
                  onClick={() => setCurrentIdx((i) => Math.min(examQuestions.length - 1, i + 1))}
                  className="px-3.5 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold disabled:opacity-40"
                >
                  {t('পরবর্তী', 'Next')}
                </button>
              </div>
            </div>
          </div>

          <aside className="lg:col-span-4 rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 space-y-4 h-fit">
            <h3 className="font-display text-sm font-semibold">
              {t('প্রশ্ন নেভিগেশন', 'Question Palette')}
            </h3>
            <div className="grid grid-cols-5 gap-2">
              {examQuestions.map((q, i) => {
                const isAns = answers[q.id] !== undefined;
                const isMark = marked.includes(q.id);
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentIdx(i)}
                    className={`h-9 rounded-md font-mono text-xs font-semibold border ${
                      i === currentIdx ? 'ring-2 ring-[#203A32] dark:ring-[#D8B878]' : ''
                    } ${
                      isMark
                        ? 'bg-[#D8B878]/30 border-[#D8B878]'
                        : isAns
                        ? 'bg-[#203A32] text-white border-[#203A32] dark:bg-[#315B4D]'
                        : 'border-[#202824]/15 dark:border-white/15'
                    }`}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={submitCustomExam}
              className="w-full py-2.5 px-4 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-sm font-semibold min-h-[42px]"
            >
              {t('পরীক্ষা জমা দিন', 'Submit & View Solution')}
            </button>
          </aside>
        </div>
      )}

      {phase === 'review' && scoreSummary && (
        <div className="space-y-6">
          <section className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-bold">
                  {t('কাস্টম পরীক্ষার ফলাফল ও সমাধান', 'Custom Mock Exam Result & Solutions')}
                </h2>
                <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65 font-mono tabular-nums">
                  +{scoreSummary.xp} XP · {t('নেগেটিভ মার্কিং', 'Negative')}: {negativeMark}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPhase('setup')}
                className="px-4 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold min-h-[38px]"
              >
                {t('নতুন পরীক্ষা তৈরি করুন', 'Create Another Exam')}
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div className="p-3.5 rounded-lg bg-[#F7F5F0] dark:bg-[#101714]">
                <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65">{t('মোট স্কোর', 'Score')}</p>
                <p className="font-mono text-xl font-bold tabular-nums">
                  {scoreSummary.score} / {examQuestions.length}
                </p>
              </div>
              <div className="p-3.5 rounded-lg bg-[#F7F5F0] dark:bg-[#101714]">
                <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65">{t('সঠিক', 'Correct')}</p>
                <p className="font-mono text-xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                  {scoreSummary.correct}
                </p>
              </div>
              <div className="p-3.5 rounded-lg bg-[#F7F5F0] dark:bg-[#101714]">
                <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65">{t('ভুল', 'Wrong')}</p>
                <p className="font-mono text-xl font-bold text-red-700 dark:text-red-400 tabular-nums">
                  {scoreSummary.wrong}
                </p>
              </div>
              <div className="p-3.5 rounded-lg bg-[#F7F5F0] dark:bg-[#101714]">
                <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65">{t('অনুত্তরিত', 'Skipped')}</p>
                <p className="font-mono text-xl font-bold tabular-nums">{scoreSummary.unanswered}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <div className="p-3.5 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] border border-[#202824]/10 dark:border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs text-[#202824]/70 dark:text-[#F2EFE9]/70">
                  <Trophy className="w-4 h-4 text-[#203A32] dark:text-[#D8B878]" aria-hidden="true" />
                  <span>{t('মেরিট র‍্যাংক', 'Exam Rank')}</span>
                </div>
                <span className="font-mono text-sm font-bold tabular-nums">
                  #{scoreSummary.rank} / {scoreSummary.totalCohort} ({t(`শীর্ষ ${100 - scoreSummary.percentile}%`, `Top ${100 - scoreSummary.percentile}%`)})
                </span>
              </div>
              <div className="p-3.5 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] border border-[#202824]/10 dark:border-white/10 flex items-center justify-between">
                <span className="text-xs text-[#202824]/70 dark:text-[#F2EFE9]/70">{t('স্কিল পয়েন্ট', 'Skill Points')}</span>
                <span className="font-mono text-sm font-bold text-[#203A32] dark:text-[#D8B878] tabular-nums">
                  +{scoreSummary.skillPointsEarned}
                </span>
              </div>
              <div className="p-3.5 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] border border-[#202824]/10 dark:border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs text-[#202824]/70 dark:text-[#F2EFE9]/70">
                  <Coins className="w-4 h-4 text-[#203A32] dark:text-[#D8B878]" aria-hidden="true" />
                  <span>{t('অর্জিত স্টাডি কয়েন', 'Study Coins')}</span>
                </div>
                <span className="font-mono text-sm font-bold tabular-nums">+{scoreSummary.coinsEarned}</span>
              </div>
            </div>
          </section>

          <section className="space-y-4">
            {examQuestions.map((q, i) => {
              const userAns = answers[q.id];
              const isCorrect = userAns === q.correctIndex;
              return (
                <article
                  key={q.id}
                  className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-medium text-sm sm:text-base">
                      {i + 1}. {q.questionText}
                    </h3>
                    {isCorrect ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
                        <CheckCircle2 className="w-4 h-4" />
                        {t('সঠিক', 'Correct')}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 dark:text-red-400 shrink-0">
                        <XCircle className="w-4 h-4" />
                        {userAns === undefined ? t('উত্তর নেই', 'Skipped') : t('ভুল', 'Wrong')}
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-[#202824]/75 dark:text-[#F2EFE9]/75">
                    <strong>{t('সঠিক উত্তর', 'Correct')}:</strong> {q.options[q.correctIndex]}
                    {userAns !== undefined && !isCorrect && (
                      <>
                        {' '}
                        · <strong>{t('আপনার উত্তর', 'Yours')}:</strong> {q.options[userAns]}
                      </>
                    )}
                  </p>

                  {q.explanation && (
                    <p className="text-xs sm:text-sm text-[#202824]/80 dark:text-[#F2EFE9]/80 bg-[#F7F5F0] dark:bg-[#101714] p-3 rounded-lg">
                      {q.explanation}
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      setAskAiPayload({
                        questionText: q.questionText,
                        options: q.options,
                        correctAnswer: q.options[q.correctIndex],
                        selectedAnswer: userAns !== undefined ? q.options[userAns] : undefined,
                        subject: subjects.find((s) => s.id === q.subjectId)?.nameEn || 'HSC',
                        contextType: 'mcq',
                      })
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline"
                  >
                    <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t('AI দিয়ে বুঝুন', 'Explain with AI')}</span>
                  </button>
                </article>
              );
            })}
          </section>
        </div>
      )}

      <AskAiModal payload={askAiPayload} onClose={() => setAskAiPayload(null)} />
    </StudentLayout>
  );
}
