import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Award,
  Bookmark as BookmarkIcon,
  CheckCircle2,
  Clock,
  Coins,
  Eye,
  Flag,
  History,
  Lightbulb,
  ListOrdered,
  Minus,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Shuffle,
  Sparkles,
  Trophy,
  XCircle,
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
import {
  fetchChapters,
  fetchLeaderboard,
  fetchMcqQuestions,
  fetchOrInitDailyTask,
  fetchSubjectProgress,
  fetchSubjects,
  fetchUserBookmarks,
  logSecurityEvent,
  savePracticeResult,
  toggleBookmark,
  updateDailyTaskLog,
} from '../../services/firestoreService';
import { enqueueOfflineAction, loadOfflineStudyPack } from '../../services/offlineSyncService';
import {
  academicYearToClassId,
  awardStudySession,
  classifyQuestionSource,
  formatBoardReferenceBadge,
  isHscClass,
  isJuniorClass,
  matchesStudentClassAndGroup,
  QuestionSourceCategory,
} from '../../services/studyExtrasService';
import {
  Chapter,
  DifficultyLevel,
  HscGroupId,
  LeaderboardProfile,
  McqQuestion,
  QuestionTypeTag,
  Subject,
} from '../../types';

const RECENT_MCQ_KEY = 'rh_recent_mcqs';
const SEEN_MCQ_PREFIX = 'rh_seen_mcqs_';

function fisherYatesShuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function McqPracticePage() {
  const { t, lang } = useLanguage();
  const { firebaseUser, profile } = useAuth();
  const [searchParams] = useSearchParams();

  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [allQuestions, setAllQuestions] = useState<McqQuestion[]>([]);
  const [cohortProfiles, setCohortProfiles] = useState<LeaderboardProfile[]>([]);
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(new Set());
  const [wrongIdsFromHistory, setWrongIdsFromHistory] = useState<string[]>([]);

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
  const [selectedSubject, setSelectedSubject] = useState<string>(
    searchParams.get('subject') || 'all'
  );
  const [selectedChapter, setSelectedChapter] = useState<string>(
    searchParams.get('chapter') || 'all'
  );
  const [difficulty, setDifficulty] = useState<DifficultyLevel | 'all'>('all');
  const [questionTypeTagFilter, setQuestionTypeTagFilter] = useState<QuestionTypeTag | 'all'>(
    (searchParams.get('typeTag') as QuestionTypeTag) || 'all'
  );
  const [showFormulaHint, setShowFormulaHint] = useState(false);
  const [showWrongReasons, setShowWrongReasons] = useState(true);
  const [sessionLimit, setSessionLimit] = useState<number>(25);
  const [useAllMatched, setUseAllMatched] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'practice' | 'browse'>('practice');
  const [browseLimit, setBrowseLimit] = useState<number>(40);
  const [timedMode, setTimedMode] = useState<boolean>(true);
  const [secondsLeft, setSecondsLeft] = useState<number>(0);
  const [sessionStartMs, setSessionStartMs] = useState<number>(Date.now());
  const [revealedBrowseIds, setRevealedBrowseIds] = useState<Set<string>>(new Set());
  const [recentMcqIds, setRecentMcqIds] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem(RECENT_MCQ_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [seenMcqIds, setSeenMcqIds] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem(`${SEEN_MCQ_PREFIX}${firebaseUser?.uid || 'guest'}`);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });
  const initialModeParam = searchParams.get('mode');
  const [mode, setMode] = useState<'sequential' | 'random' | 'wrong_review'>(
    initialModeParam === 'wrong_review' || initialModeParam === 'random'
      ? initialModeParam
      : 'random'
  );

  const [sessionQuestions, setSessionQuestions] = useState<McqQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [sessionFinished, setSessionFinished] = useState(false);
  const [sessionReward, setSessionReward] = useState<{
    rank: number;
    totalCohort: number;
    percentile: number;
    skillPointsEarned: number;
    coinsEarned: number;
    avgSecondsPerQ: number;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const [askAiPayload, setAskAiPayload] = useState<AskAiContextPayload | null>(null);
  const [reportTarget, setReportTarget] = useState<McqQuestion | null>(null);
  const initializedFromProfileRef = useRef(false);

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
    async function loadInitial() {
      setLoading(true);
      try {
        const [subjs, topCohort] = await Promise.all([
          fetchSubjects(false),
          fetchLeaderboard(50).catch(() => []),
        ]);
        if (!active) return;
        const offlinePack =
          subjs.length === 0 ? loadOfflineStudyPack(profile?.classId || 'hsc-1st') : null;
        setSubjects(subjs.length > 0 ? subjs : offlinePack?.subjects || []);
        setCohortProfiles(topCohort);
        if (firebaseUser) {
          const [bms, prog] = await Promise.all([
            fetchUserBookmarks(firebaseUser.uid),
            fetchSubjectProgress(firebaseUser.uid),
          ]);
          if (!active) return;
          setBookmarkedIds(new Set(bms.filter((b) => b.questionType === 'mcq').map((b) => b.questionId)));
          setWrongIdsFromHistory(prog.flatMap((p) => p.wrongQuestionIds));
        }
      } catch (err) {
        console.error(err);
        if (active) {
          const pack = loadOfflineStudyPack(profile?.classId || 'hsc-1st');
          if (pack) setSubjects(pack.subjects);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadInitial();
    return () => {
      active = false;
    };
  }, [firebaseUser, profile?.classId]);

  useEffect(() => {
    let active = true;
    async function loadSubjectData() {
      try {
        const [chs, qs] = await Promise.all([
          fetchChapters(selectedSubject === 'all' ? undefined : selectedSubject, false),
          fetchMcqQuestions(selectedSubject === 'all' ? undefined : { subjectId: selectedSubject }),
        ]);
        if (!active) return;
        const pack =
          chs.length === 0 || qs.length === 0
            ? loadOfflineStudyPack(
                classFilter !== 'all' ? classFilter : profile?.classId || 'hsc-1st'
              )
            : null;
        setChapters(
          chs.length > 0
            ? chs
            : (pack?.chapters || []).filter((c) =>
                selectedSubject === 'all' ? true : c.subjectId === selectedSubject
              )
        );
        setAllQuestions(
          qs.length > 0
            ? qs
            : (pack?.mcqs || []).filter((q) =>
                selectedSubject === 'all' ? true : q.subjectId === selectedSubject
              )
        );
      } catch (err) {
        console.error(err);
        if (active) {
          const pack = loadOfflineStudyPack(
            classFilter !== 'all' ? classFilter : profile?.classId || 'hsc-1st'
          );
          if (pack) {
            setChapters(
              pack.chapters.filter((c) =>
                selectedSubject === 'all' ? true : c.subjectId === selectedSubject
              )
            );
            setAllQuestions(
              pack.mcqs.filter((q) =>
                selectedSubject === 'all' ? true : q.subjectId === selectedSubject
              )
            );
          }
        }
      }
    }
    void loadSubjectData();
    return () => {
      active = false;
    };
  }, [selectedSubject, classFilter, profile?.classId]);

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

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(`${SEEN_MCQ_PREFIX}${firebaseUser?.uid || 'guest'}`);
      setSeenMcqIds(raw ? (JSON.parse(raw) as string[]) : []);
    } catch {
      setSeenMcqIds([]);
    }
  }, [firebaseUser?.uid]);

  const recordRecentMcq = (questionId: string) => {
    setRecentMcqIds((prev) => {
      const next = [questionId, ...prev.filter((id) => id !== questionId)].slice(0, 8);
      try {
        window.localStorage.setItem(RECENT_MCQ_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
    setSeenMcqIds((prev) => {
      if (prev.includes(questionId)) return prev;
      const next = [questionId, ...prev].slice(0, 1500);
      try {
        window.localStorage.setItem(`${SEEN_MCQ_PREFIX}${firebaseUser?.uid || 'guest'}`, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  };

  const filteredQuestionsPool = allQuestions.filter((q) => {
    if (profile || (!showAllYears && activeClassFilter !== 'all') || activeGroupFilter !== 'all') {
      if (!visibleSubjectIdSet.has(q.subjectId)) {
        return false;
      }
    }
    if (selectedSubject !== 'all' && q.subjectId !== selectedSubject) return false;
    if (selectedChapter !== 'all' && q.chapterId !== selectedChapter) return false;
    if (difficulty !== 'all' && q.difficulty !== difficulty) return false;
    if (questionTypeTagFilter !== 'all' && q.questionTypeTag !== questionTypeTagFilter) return false;
    if (sourceFilter !== 'all') {
      const cat = classifyQuestionSource(q.source, q.sourceCategory);
      if (cat !== sourceFilter) return false;
      if (sourceFilter === 'board' && q.verificationStatus !== 'verified') return false;
    }
    if (boardFilter !== 'all' || yearFilter !== 'all') {
      const parsed = parseBoardAndYearFromSource(q.source);
      if (boardFilter !== 'all' && parsed.board !== boardFilter) return false;
      if (yearFilter !== 'all' && String(parsed.year || '') !== yearFilter) return false;
    }
    const kw = searchQuery.trim().toLowerCase();
    if (kw) {
      const hay = `${q.questionText} ${q.source} ${q.explanation} ${q.options.join(' ')}`.toLowerCase();
      if (!hay.includes(kw)) return false;
    }
    return true;
  });

  useEffect(() => {
    setBrowseLimit(40);
  }, [
    classFilter,
    groupFilter,
    showAllYears,
    sourceFilter,
    boardFilter,
    yearFilter,
    paperFilter,
    selectedSubject,
    selectedChapter,
    difficulty,
    questionTypeTagFilter,
    searchQuery,
  ]);

  const finishAndSaveSession = useCallback(async () => {
    setSessionFinished(true);
    if (sessionQuestions.length === 0) return;

    let correctCount = 0;
    const wrongQuestionIds: string[] = [];
    const resolvedQuestionIds: string[] = [];

    for (const q of sessionQuestions) {
      if (answers[q.id] === q.correctIndex) {
        correctCount += 1;
        resolvedQuestionIds.push(q.id);
      } else {
        wrongQuestionIds.push(q.id);
      }
    }

    const durationSeconds = Math.max(5, Math.round((Date.now() - sessionStartMs) / 1000));
    const wrongCount = sessionQuestions.filter(
      (q) => answers[q.id] !== undefined && answers[q.id] !== q.correctIndex
    ).length;
    const unansweredCount = Math.max(0, sessionQuestions.length - correctCount - wrongCount);

    const reward = awardStudySession(firebaseUser?.uid, {
      correctCount,
      totalQuestions: sessionQuestions.length,
      durationSeconds,
      difficulty: difficulty === 'all' ? 'mixed' : difficulty,
      labelBn: 'MCQ অনুশীলন',
      labelEn: 'MCQ Practice',
      cohortProfiles,
    });

    let verifiedRank = reward.rankInfo.rank;
    let verifiedCohort = reward.rankInfo.totalCohort;
    let verifiedPercentile = reward.rankInfo.percentile;
    let verifiedSkillPoints = reward.metrics.skillPointsEarned;
    let verifiedCoins = reward.metrics.coinsEarned;

    try {
      const [scoreRes, rankRes] = await Promise.all([
        fetch('/api/score/calculate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            totalQuestions: sessionQuestions.length,
            correctCount,
            wrongCount,
            unansweredCount,
            negativeMarkingPerWrong: 0,
            durationSeconds,
            mode,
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
        if (scoreRes.flagged && firebaseUser) {
          void logSecurityEvent({
            userId: firebaseUser.uid,
            eventType: 'mcq_implausible_speed',
            severity: 'medium',
            details: `MCQ session (${sessionQuestions.length}Q in ${durationSeconds}s) flagged by server plausibility check.`,
          });
        }
        verifiedSkillPoints = Math.max(verifiedSkillPoints, Number(scoreRes.skillPoints) || 0);
        verifiedCoins = Math.max(verifiedCoins, Number(scoreRes.coinsEarned) || 0);
      }
      if (rankRes && typeof rankRes.userRank === 'number') {
        verifiedRank = rankRes.userRank;
        verifiedCohort = rankRes.totalParticipants || verifiedCohort;
        verifiedPercentile = rankRes.percentile ?? verifiedPercentile;
      }
    } catch {
      // Offline / unreachable backend — local calculation stays active
    }

    setSessionReward({
      rank: verifiedRank,
      totalCohort: verifiedCohort,
      percentile: verifiedPercentile,
      skillPointsEarned: verifiedSkillPoints,
      coinsEarned: verifiedCoins,
      avgSecondsPerQ: reward.metrics.avgSecondsPerQ,
    });

    if (!firebaseUser) return;
    const effectiveSubjectId =
      selectedSubject !== 'all' ? selectedSubject : sessionQuestions[0]?.subjectId || '';
    if (!effectiveSubjectId) return;

    if (!navigator.onLine) {
      enqueueOfflineAction('practice_summary', {
        userId: firebaseUser.uid,
        subjectId: effectiveSubjectId,
        chapterId: selectedChapter === 'all' ? '' : selectedChapter,
        mode,
        totalQuestions: sessionQuestions.length,
        correctCount,
        wrongQuestionIds,
        resolvedQuestionIds,
      });
      setSaveFeedback(
        t(
          'আপনি অফলাইনে আছেন — ফলাফল সিঙ্ক কিউতে রাখা হয়েছে এবং অনলাইনে এলে সেভ হবে।',
          'Offline mode: result queued and will sync automatically when back online.'
        )
      );
      return;
    }

    try {
      await savePracticeResult({
        userId: firebaseUser.uid,
        subjectId: effectiveSubjectId,
        chapterId: selectedChapter === 'all' ? '' : selectedChapter,
        mode,
        totalQuestions: sessionQuestions.length,
        correctCount,
        wrongQuestionIds,
        resolvedQuestionIds,
      });
      fetchOrInitDailyTask(firebaseUser.uid)
        .then((task) =>
          updateDailyTaskLog(firebaseUser.uid, {
            mcqDone: task.mcqDone + sessionQuestions.length,
          })
        )
        .catch(() => {});
      setSaveFeedback(
        t('আপনার অনুশীলনের ফলাফল, র‍্যাংক ও স্কিল পয়েন্ট সংরক্ষিত হয়েছে।', 'Practice session, rank, and skill points saved.')
      );
    } catch (err) {
      console.error(err);
      enqueueOfflineAction('practice_summary', {
        userId: firebaseUser.uid,
        subjectId: effectiveSubjectId,
        chapterId: selectedChapter === 'all' ? '' : selectedChapter,
        mode,
        totalQuestions: sessionQuestions.length,
        correctCount,
        wrongQuestionIds,
        resolvedQuestionIds,
      });
      setSaveFeedback(
        t('সংযোগ বিঘ্নিত হওয়ায় ফলাফল অফলাইন কিউতে সংরক্ষিত হয়েছে।', 'Result queued offline for retry.')
      );
    }
  }, [
    answers,
    cohortProfiles,
    difficulty,
    firebaseUser,
    mode,
    selectedChapter,
    selectedSubject,
    sessionQuestions,
    sessionStartMs,
    t,
  ]);

  const finishRef = useRef(finishAndSaveSession);
  finishRef.current = finishAndSaveSession;

  useEffect(() => {
    if (!timedMode || sessionFinished || sessionQuestions.length === 0 || viewMode !== 'practice') {
      return;
    }
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          void finishRef.current();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [timedMode, sessionFinished, sessionQuestions.length, viewMode]);

  const effectivePracticeCount = useAllMatched
    ? filteredQuestionsPool.length
    : Math.max(1, Math.min(filteredQuestionsPool.length, sessionLimit));

  const startSession = (overrideList?: McqQuestion[], overrideMode?: 'sequential' | 'random' | 'wrong_review') => {
    let pool = overrideList ?? filteredQuestionsPool;

    const effectiveMode = overrideMode || mode;
    if (effectiveMode === 'wrong_review' && !overrideList) {
      const wrongSet = new Set(wrongIdsFromHistory);
      pool = pool.filter((q) => wrongSet.has(q.id));
    } else if (effectiveMode === 'random') {
      const seenSet = new Set(seenMcqIds);
      const unseen = pool.filter((q) => !seenSet.has(q.id));
      const seen = pool.filter((q) => seenSet.has(q.id));
      pool = [...fisherYatesShuffle(unseen), ...fisherYatesShuffle(seen)];
    }

    if (!overrideList && !useAllMatched && pool.length > 0) {
      pool = pool.slice(0, Math.max(1, Math.min(pool.length, sessionLimit)));
    }

    setViewMode('practice');
    setSessionQuestions(pool);
    setCurrentIndex(0);
    setAnswers({});
    setShowFormulaHint(false);
    setSessionFinished(false);
    setSessionReward(null);
    setSaveFeedback(null);
    setSessionStartMs(Date.now());
    setSecondsLeft(Math.max(45, pool.length * 45));
  };

  const currentQuestion = sessionQuestions[currentIndex];
  const selectedOption = currentQuestion ? answers[currentQuestion.id] : undefined;
  const hasAnsweredCurrent = selectedOption !== undefined;

  const liveStats = useMemo(() => {
    let right = 0;
    let wrong = 0;
    for (const q of sessionQuestions) {
      const chosen = answers[q.id];
      if (chosen !== undefined) {
        if (chosen === q.correctIndex) right += 1;
        else wrong += 1;
      }
    }
    return { right, wrong, answered: right + wrong };
  }, [sessionQuestions, answers]);

  const handleSelectOption = (optIndex: number) => {
    if (!currentQuestion || hasAnsweredCurrent) return;
    recordRecentMcq(currentQuestion.id);
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optIndex }));
  };

  const handleToggleBookmark = async (q: McqQuestion) => {
    if (!firebaseUser) {
      setSaveFeedback(
        t('বুকমার্ক সংরক্ষণ করতে অ্যাকাউন্টে সাইন ইন করুন।', 'Sign in to save bookmarks.')
      );
      return;
    }
    try {
      const isNowSaved = await toggleBookmark({
        userId: firebaseUser.uid,
        questionId: q.id,
        questionType: 'mcq',
        subjectId: q.subjectId,
        chapterId: q.chapterId,
      });
      setBookmarkedIds((prev) => {
        const next = new Set(prev);
        if (isNowSaved) next.add(q.id);
        else next.delete(q.id);
        return next;
      });
    } catch (err) {
      console.error(err);
    }
  };

  const wrongQuestionsInSession = sessionQuestions.filter(
    (q) => answers[q.id] !== q.correctIndex
  );
  const correctInSession = sessionQuestions.length - wrongQuestionsInSession.length;

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const sourceLabel = (q: McqQuestion) => {
    const cat = classifyQuestionSource(q.source, q.sourceCategory);
    if (cat === 'practice') return t('অনুশীলনী ব্যাংক', 'Practice Bank');
    if (cat === 'textbook') return t('পাঠ্যবই', 'Textbook');
    if (cat === 'college') return t('কলেজ টেস্ট', 'College Test');
    return q.verificationStatus === 'verified'
      ? t('যাচাইকৃত বোর্ড', 'Verified Board')
      : t('বোর্ড প্রশ্ন', 'Board');
  };

  return (
    <StudentLayout
      title={t('MCQ অনুশীলন', 'MCQ Practice')}
      subtitle={t(
        'অনুশীলনী, বোর্ড ও শীর্ষ কলেজ টেস্ট প্রশ্ন · নির্ধারিত টাইমার, স্কিল পয়েন্ট ও র‍্যাংকিং',
        'Textbook exercises, board questions & top college tests with timer, skill rating, and post-session rank'
      )}
    >
      <div className="space-y-6">
        {/* Controls */}
        <section className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 space-y-4">
          {/* Source Category Tabs + Class/Group Filter */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] border border-[#202824]/10 dark:border-white/10">
              {(
                [
                  { id: 'all', label: t('সব উৎস', 'All Sources') },
                  { id: 'practice', label: t('প্র্যাকটিস ব্যাংক', 'Practice Bank') },
                  { id: 'board', label: t('যাচাইকৃত বোর্ড', 'Verified Board') },
                  { id: 'textbook', label: t('পাঠ্যবই অনুশীলনী', 'Textbook') },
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
                <span className="px-3 py-1.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-xs font-semibold text-[#203A32] dark:text-[#D8B878]">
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
                    className="px-3 py-1.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-xs font-medium"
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
                    className="px-3 py-1.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-xs font-medium"
                  >
                    <option value="all">{t('সব বিভাগ', 'All Groups')}</option>
                    <option value="general">{t('সাধারণ (৬–৮)', 'General (6–8)')}</option>
                    <option value="science">{t('বিজ্ঞান', 'Science')}</option>
                    <option value="humanities">{t('মানবিক', 'Humanities')}</option>
                    <option value="business-studies">{t('ব্যবসায়', 'Business')}</option>
                  </select>
                </>
              )}

              <button
                type="button"
                onClick={() => setTimedMode((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold whitespace-nowrap ${
                  timedMode
                    ? 'border-[#203A32] bg-[#203A32]/10 text-[#203A32] dark:border-[#D8B878] dark:bg-[#D8B878]/15 dark:text-[#D8B878]'
                    : 'border-[#202824]/15 dark:border-white/15 text-[#202824]/70 dark:text-[#F2EFE9]/70'
                }`}
              >
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{timedMode ? t('টাইমার চালু (45s/প্রশ্ন)', 'Timed Mode ON') : t('টাইমার বন্ধ', 'Untimed')}</span>
              </button>
            </div>
          </div>

          {/* Subject-by-Subject Quick Chips */}
          {visibleSubjects.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setSelectedSubject('all');
                  setSelectedChapter('all');
                  setSessionQuestions([]);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  selectedSubject === 'all'
                    ? 'bg-[#203A32] text-white border-[#203A32] dark:bg-[#D8B878] dark:text-[#101714] dark:border-[#D8B878]'
                    : 'bg-[#F7F5F0] dark:bg-[#101714] border-[#202824]/10 dark:border-white/10'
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
                    setSessionQuestions([]);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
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

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {(isHscClass(activeClassFilter) || activeClassFilter === 'all') && (
              <select
                value={paperFilter}
                onChange={(e) => {
                  setPaperFilter(e.target.value as 'all' | '1st Paper' | '2nd Paper');
                  setSelectedSubject('all');
                  setSelectedChapter('all');
                  setSessionQuestions([]);
                }}
                aria-label={t('পত্র (১ম/২য় পত্র)', 'Paper (1st / 2nd Paper)')}
                className="px-3 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm font-medium"
              >
                <option value="all">{t('উভয় পত্র (১ম ও ২য় পত্র)', 'Both Papers (1st & 2nd)')}</option>
                <option value="1st Paper">{t('শুধু ১ম পত্র (1st Paper)', '1st Paper Only')}</option>
                <option value="2nd Paper">{t('শুধু ২য় পত্র (2nd Paper)', '2nd Paper Only')}</option>
              </select>
            )}

            <select
              value={selectedSubject}
              onChange={(e) => {
                setSelectedSubject(e.target.value);
                setSelectedChapter('all');
                setSessionQuestions([]);
              }}
              aria-label={t('বিষয়', 'Subject')}
              className="px-3 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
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
              className="px-3 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
            >
              <option value="all">{t('সকল অধ্যায়', 'All Chapters')}</option>
              {chapters.map((c) => (
                <option key={c.id} value={c.id}>
                  {lang === 'bn' ? c.titleBn : c.titleEn}
                </option>
              ))}
            </select>

            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as DifficultyLevel | 'all')}
              aria-label={t('কঠিনতার স্তর', 'Difficulty')}
              className="px-3 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
            >
              <option value="all">{t('সব স্তর', 'All Difficulty')}</option>
              <option value="easy">{t('সহজ', 'Easy')}</option>
              <option value="medium">{t('মধ্যম', 'Medium')}</option>
              <option value="hard">{t('কঠিন', 'Hard')}</option>
            </select>

            <select
              value={questionTypeTagFilter}
              onChange={(e) => setQuestionTypeTagFilter(e.target.value as QuestionTypeTag | 'all')}
              aria-label={t('প্রশ্নের ধরন', 'Question Type')}
              className="px-3 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
            >
              <option value="all">{t('সব ধরন (Type)', 'All Question Types')}</option>
              <option value="conceptual">{t('ধারণাগত (Conceptual)', 'Conceptual')}</option>
              <option value="application">{t('প্রয়োগমূলক (Application)', 'Application-based')}</option>
              <option value="analytical">{t('বিশ্লেষণমূলক (Analytical)', 'Analytical')}</option>
              <option value="board_standard">{t('বোর্ড মানসম্মত (Board Std)', 'Board Standard')}</option>
              <option value="exam_oriented">{t('পরীক্ষামুখী (Exam-Oriented)', 'Exam-Oriented')}</option>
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
              className="px-3 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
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
              className="px-3 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm font-mono"
            >
              <option value="all">{t('সকল ১০ বছর (২০১৫–২০২৪)', 'All 10 Years (2015–2024)')}</option>
              {LAST_TEN_YEARS.map((yr) => (
                <option key={yr} value={yr}>{yr}</option>
              ))}
            </select>

            <div className="flex items-center gap-1 p-1 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] border border-[#202824]/10 dark:border-white/10">
              <button
                type="button"
                onClick={() => setMode('sequential')}
                className={`flex-1 inline-flex items-center justify-center gap-1 py-1.5 rounded text-xs font-medium ${
                  mode === 'sequential'
                    ? 'bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714]'
                    : ''
                }`}
              >
                <ListOrdered className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t('ধারাবাহিক', 'Order')}</span>
              </button>
              <button
                type="button"
                onClick={() => setMode('random')}
                className={`flex-1 inline-flex items-center justify-center gap-1 py-1.5 rounded text-xs font-medium ${
                  mode === 'random'
                    ? 'bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714]'
                    : ''
                }`}
              >
                <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t('এলোমেলো (নতুন)', 'Unseen Shuffle')}</span>
              </button>
              <button
                type="button"
                onClick={() => setMode('wrong_review')}
                className={`flex-1 inline-flex items-center justify-center gap-1 py-1.5 rounded text-xs font-medium ${
                  mode === 'wrong_review'
                    ? 'bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714]'
                    : ''
                }`}
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t('ভুল', 'Wrong')}</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-[#315B4D] dark:text-[#D8B878]">
                {t('MCQ সংখ্যা:', 'MCQs in session:')}
              </span>
              <div className="inline-flex items-center rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714]">
                <button
                  type="button"
                  aria-label={t('প্রশ্ন সংখ্যা কমান', 'Decrease session count')}
                  disabled={!useAllMatched && sessionLimit <= 1}
                  onClick={() => {
                    setUseAllMatched(false);
                    setSessionLimit((n) => Math.max(1, n - 1));
                  }}
                  className="px-2.5 py-1.5 text-[#203A32] dark:text-[#D8B878] disabled:opacity-35"
                >
                  <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <input
                  type="number"
                  min={1}
                  max={Math.max(1, filteredQuestionsPool.length || 100)}
                  aria-label={t('সেশন MCQ সংখ্যা', 'Session MCQ count')}
                  value={useAllMatched ? filteredQuestionsPool.length : sessionLimit}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (!Number.isNaN(v)) {
                      setUseAllMatched(false);
                      setSessionLimit(
                        Math.max(1, Math.min(Math.max(1, filteredQuestionsPool.length || 100), Math.round(v)))
                      );
                    }
                  }}
                  className="w-14 text-center font-mono text-xs font-bold bg-transparent focus:outline-none tabular-nums"
                />
                <button
                  type="button"
                  aria-label={t('প্রশ্ন সংখ্যা বাড়ান', 'Increase session count')}
                  disabled={
                    useAllMatched ||
                    (filteredQuestionsPool.length > 0 && sessionLimit >= filteredQuestionsPool.length)
                  }
                  onClick={() => {
                    setUseAllMatched(false);
                    setSessionLimit((n) =>
                      Math.min(Math.max(1, filteredQuestionsPool.length || 100), n + 1)
                    );
                  }}
                  className="px-2.5 py-1.5 text-[#203A32] dark:text-[#D8B878] disabled:opacity-35"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-1">
                {[5, 10, 15, 20, 25, 30].map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => {
                      setUseAllMatched(false);
                      setSessionLimit(cnt);
                    }}
                    className={`px-2 py-1 rounded text-[11px] font-mono font-semibold border ${
                      !useAllMatched && sessionLimit === cnt
                        ? 'bg-[#203A32] text-white border-[#203A32] dark:bg-[#D8B878] dark:text-[#101714] dark:border-[#D8B878]'
                        : 'bg-[#F7F5F0] dark:bg-[#101714] border-[#202824]/15 dark:border-white/15'
                    }`}
                  >
                    {cnt}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setUseAllMatched(true)}
                  className={`px-2.5 py-1 rounded text-[11px] font-mono font-semibold border ${
                    useAllMatched
                      ? 'bg-[#203A32] text-white border-[#203A32] dark:bg-[#D8B878] dark:text-[#101714] dark:border-[#D8B878]'
                      : 'bg-[#F7F5F0] dark:bg-[#101714] border-[#202824]/15 dark:border-white/15'
                  }`}
                >
                  {t(`সব (${filteredQuestionsPool.length})`, `All (${filteredQuestionsPool.length})`)}
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#202824]/45 dark:text-[#F2EFE9]/45" aria-hidden="true" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('প্রশ্ন, ব্যাখ্যা বা উৎস লিখে খুঁজুন...', 'Search questions, explanations, or college/board sources...')}
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center p-1 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] border border-[#202824]/10 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => setViewMode('practice')}
                  className={`px-3 py-1.5 rounded text-xs font-semibold ${
                    viewMode === 'practice'
                      ? 'bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714]'
                      : 'text-[#202824]/70 dark:text-[#F2EFE9]/70'
                  }`}
                >
                  {t('অনুশীলন', 'Practice')}
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('browse')}
                  className={`px-3 py-1.5 rounded text-xs font-semibold ${
                    viewMode === 'browse'
                      ? 'bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714]'
                      : 'text-[#202824]/70 dark:text-[#F2EFE9]/70'
                  }`}
                >
                  {t('প্রশ্ন ব্যাংক দেখুন', 'Explore Bank')}
                </button>
              </div>

              <span className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65 font-mono tabular-nums">
                {t(`${filteredQuestionsPool.length}টি উপলব্ধ`, `${filteredQuestionsPool.length} matched`)}
              </span>

              <button
                type="button"
                disabled={loading || filteredQuestionsPool.length === 0}
                onClick={() => startSession(undefined, 'random')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-[#203A32]/30 dark:border-[#D8B878]/40 text-[#203A32] dark:text-[#D8B878] text-xs font-semibold min-h-[40px] disabled:opacity-50 whitespace-nowrap"
              >
                <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t('নতুন সেট শাফল করুন', 'New Unseen Set')}</span>
              </button>

              <button
                type="button"
                disabled={loading || filteredQuestionsPool.length === 0}
                onClick={() => startSession()}
                className="px-4 py-2.5 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-sm font-semibold min-h-[40px] disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                {t(
                  `অনুশীলন শুরু করুন (${effectivePracticeCount}টি)`,
                  `Start Practice (${effectivePracticeCount})`
                )}
              </button>
            </div>
          </div>
        </section>

        {recentMcqIds.length > 0 && viewMode === 'browse' && (
          <section className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#315B4D] dark:text-[#D8B878]">
              <History className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t('সম্প্রতি দেখা MCQ', 'Recently Viewed MCQs')}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {recentMcqIds
                .map((id) => allQuestions.find((q) => q.id === id))
                .filter((q): q is McqQuestion => Boolean(q))
                .slice(0, 4)
                .map((q) => (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => startSession([q])}
                    className="text-left px-3 py-2 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] border border-[#202824]/10 dark:border-white/10 text-xs max-w-xs truncate hover:border-[#203A32]/40"
                  >
                    {q.questionText}
                  </button>
                ))}
            </div>
          </section>
        )}

        {saveFeedback && (
          <div
            role="status"
            className="p-3.5 rounded-lg border border-[#203A32]/25 dark:border-[#D8B878]/30 bg-[#FFFFFF] dark:bg-[#17211D] text-sm"
          >
            {saveFeedback}
          </div>
        )}

        {/* Active Session or Bank Explorer */}
        {viewMode === 'browse' ? (
          filteredQuestionsPool.length === 0 ? (
            <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-8 text-center space-y-3">
              <p className="text-sm text-[#202824]/70 dark:text-[#F2EFE9]/70">
                {selectedSubject !== 'all' && sourceFilter === 'all' && selectedChapter === 'all' && difficulty === 'all' && !searchQuery.trim()
                  ? t(
                      'Pending — এই বিষয়ের স্টার্টার MCQ প্রশ্নব্যাংক অ্যাডমিন প্যানেল থেকে যুক্ত হচ্ছে।',
                      'Pending — The starter MCQ bank for this subject is being added via Admin Panel.'
                    )
                  : t('খোঁজার সাথে মিলে এমন কোনো MCQ পাওয়া যায়নি।', 'No MCQs match your current filter or search.')}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSourceFilter('all');
                  setBoardFilter('all');
                  setYearFilter('all');
                  setSelectedSubject('all');
                  setSelectedChapter('all');
                  setDifficulty('all');
                  setSearchQuery('');
                  setShowAllYears(true);
                }}
                className="px-4 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold"
              >
                {t('সব ফিল্টার রিসেট করুন', 'Reset Filters')}
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredQuestionsPool.slice(0, browseLimit).map((q, idx) => {
                const isRevealed = revealedBrowseIds.has(q.id);
                const qSubj = subjectMap.get(q.subjectId);
                const qRef = formatBoardReferenceBadge(q.source, lang, qSubj?.paper);
                const qIsBoard = classifyQuestionSource(q.source, q.sourceCategory) === 'board';
                return (
                  <article
                    key={q.id}
                    className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#315B4D] dark:text-[#D8B878]">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono">
                          #{idx + 1} · {sourceLabel(q)} · {q.difficulty}
                          {q.questionTypeTag ? ` · ${q.questionTypeTag}` : ''}
                        </span>
                        {qIsBoard && (
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-semibold ${
                              qRef.hasExactBoardYear
                                ? 'bg-[#203A32]/10 border-[#203A32]/25 text-[#203A32] dark:bg-[#D8B878]/15 dark:border-[#D8B878]/30 dark:text-[#D8B878]'
                                : 'bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-900/20 dark:border-amber-700/40 dark:text-amber-200'
                            }`}
                          >
                            <span>[{qRef.text}]</span>
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setReportTarget(q)}
                          className="inline-flex items-center gap-1 text-[#202824]/60 dark:text-[#F2EFE9]/60 hover:text-amber-700"
                        >
                          <Flag className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t('রিপোর্ট', 'Report')}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            recordRecentMcq(q.id);
                            setRevealedBrowseIds((prev) => {
                              const next = new Set(prev);
                              if (next.has(q.id)) next.delete(q.id);
                              else next.add(q.id);
                              return next;
                            });
                          }}
                          className="inline-flex items-center gap-1 font-semibold hover:underline"
                        >
                          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{isRevealed ? t('উত্তর লুকান', 'Hide Answer') : t('উত্তর দেখুন', 'Show Answer')}</span>
                        </button>
                      </div>
                    </div>
                    <p className="text-sm sm:text-base font-semibold leading-relaxed">{q.questionText}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                      {q.options.map((opt, oIdx) => (
                        <div
                          key={oIdx}
                          className={`px-3 py-2 rounded-lg border ${
                            isRevealed && oIdx === q.correctIndex
                              ? 'border-emerald-700 bg-emerald-700/10 font-semibold'
                              : 'border-[#202824]/10 dark:border-white/10'
                          }`}
                        >
                          <span className="font-mono mr-1.5">{['ক.', 'খ.', 'গ.', 'ঘ.'][oIdx]}</span>
                          {opt}
                        </div>
                      ))}
                    </div>
                    {isRevealed && q.explanation && (
                      <FormattedMathText
                        text={q.explanation}
                        enableSpeech
                        className="p-3 rounded-lg bg-[#F7F5F0] dark:bg-[#101714]"
                      />
                    )}
                  </article>
                );
              })}
              {filteredQuestionsPool.length > browseLimit && (
                <div className="pt-2 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setBrowseLimit((prev) => prev + 40)}
                    className="px-5 py-2.5 rounded-lg border border-[#203A32]/25 dark:border-[#D8B878]/35 bg-[#FFFFFF] dark:bg-[#17211D] text-xs font-semibold text-[#203A32] dark:text-[#D8B878] hover:bg-[#203A32]/5"
                  >
                    {t(
                      `আরও প্রশ্ন দেখুন (${browseLimit}/${filteredQuestionsPool.length})`,
                      `Load More MCQs (${browseLimit}/${filteredQuestionsPool.length})`
                    )}
                  </button>
                </div>
              )}
            </div>
          )
        ) : sessionQuestions.length === 0 ? (
          <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-8 text-center space-y-3">
            <h2 className="font-display text-base font-semibold">
              {filteredQuestionsPool.length === 0
                ? selectedSubject !== 'all' && sourceFilter === 'all' && selectedChapter === 'all' && difficulty === 'all' && !searchQuery.trim()
                  ? t('Pending — এই বিষয়ের প্রশ্নব্যাংক যুক্ত হচ্ছে', 'Pending — MCQ Bank for This Subject Is Being Added')
                  : t('এই ফিল্টারে কোনো প্রশ্ন পাওয়া যায়নি', 'No MCQs Match This Filter')
                : t('শুরু করতে "অনুশীলন শুরু করুন" বাটনে ক্লিক করুন', 'Click "Start Practice Session" to begin')}
            </h2>
            <p className="text-sm text-[#202824]/70 dark:text-[#F2EFE9]/70 max-w-lg mx-auto">
              {filteredQuestionsPool.length === 0
                ? selectedSubject !== 'all' && sourceFilter === 'all' && selectedChapter === 'all' && difficulty === 'all' && !searchQuery.trim()
                  ? t(
                      'নতুন যুক্ত বিষয়গুলোর প্রশ্নব্যাংক অ্যাডমিন প্যানেল থেকে পর্যায়ক্রমে প্রকাশ করা হচ্ছে। এখনই অনুশীলন করতে AI কাস্টম প্র্যাকটিস ব্যবহার করুন বা সব বিষয় দেখুন।',
                      'Admin-curated MCQs for this newly added subject are pending. Meanwhile, generate an instant AI Practice Quiz or switch subjects.'
                    )
                  : t(
                      'অন্য বিষয়/উৎস বেছে নিন অথবা কাস্টম AI পরীক্ষা দিয়ে তাৎক্ষণিক প্রশ্ন তৈরি করে প্র্যাকটিস করুন।',
                      'Switch filters above or build an instant Custom AI Exam on any chapter.'
                    )
                : t(
                    'প্রতিটি প্রশ্নের উত্তর দেওয়ার সাথে সাথেই সঠিক উত্তর ও ব্যাখ্যা পাবেন এবং শেষে স্কিল পয়েন্ট, কয়েন ও র‍্যাংক দেখতে পাবেন।',
                    'Get instant explanations after each question plus Skill Points, Coins, and Cohort Rank upon completion.'
                  )}
            </p>
            {filteredQuestionsPool.length === 0 && (
              <div className="flex flex-wrap justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setSourceFilter('all');
                    setBoardFilter('all');
                    setYearFilter('all');
                    setSelectedSubject('all');
                    setSelectedChapter('all');
                    setDifficulty('all');
                    setShowAllYears(true);
                  }}
                  className="inline-flex items-center px-4 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold"
                >
                  {t('সব প্রশ্ন দেখুন', 'Show All MCQs')}
                </button>
                <Link
                  to="/custom-exam?mode=ai"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#202824]/20 dark:border-white/20 text-xs font-semibold"
                >
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t('AI দিয়ে প্রশ্ন তৈরি করুন', 'Generate AI Practice')}</span>
                </Link>
              </div>
            )}
          </div>
        ) : sessionFinished ? (
          <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <h2 className="font-display text-xl font-bold">
                  {t('অনুশীলন সেশন সম্পন্ন', 'Practice Session Complete')}
                </h2>
                <p className="text-sm text-[#202824]/70 dark:text-[#F2EFE9]/70 font-mono tabular-nums">
                  {t(
                    `সঠিক: ${correctInSession} / ${sessionQuestions.length} (${Math.round(
                      (correctInSession / sessionQuestions.length) * 100
                    )}%)`,
                    `Score: ${correctInSession} / ${sessionQuestions.length} (${Math.round(
                      (correctInSession / sessionQuestions.length) * 100
                    )}%)`
                  )}
                </p>
              </div>
              <Link
                to="/tasks"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#203A32]/25 dark:border-[#D8B878]/35 text-xs font-semibold text-[#203A32] dark:text-[#D8B878]"
              >
                <Award className="w-4 h-4" aria-hidden="true" />
                <span>{t('রিওয়ার্ড ভল্ট দেখুন', 'Open Reward Vault')}</span>
              </Link>
            </div>

            {sessionReward && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] border border-[#202824]/10 dark:border-white/10">
                  <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65 flex items-center gap-1">
                    <Trophy className="w-3.5 h-3.5 text-[#203A32] dark:text-[#D8B878]" />
                    {t('পোস্ট-সেশন র‍্যাংক', 'Session Rank')}
                  </p>
                  <p className="font-mono text-lg font-bold tabular-nums mt-0.5">
                    #{sessionReward.rank} <span className="text-xs font-normal opacity-70">/ {sessionReward.totalCohort}</span>
                  </p>
                  <p className="text-[11px] text-[#315B4D] dark:text-[#D8B878]">
                    {t(`শীর্ষ ${100 - sessionReward.percentile}%`, `Top ${100 - sessionReward.percentile}%`)}
                  </p>
                </div>

                <div className="p-3.5 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] border border-[#202824]/10 dark:border-white/10">
                  <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65">{t('অর্জিত স্কিল পয়েন্ট', 'Skill Points Earned')}</p>
                  <p className="font-mono text-lg font-bold text-[#203A32] dark:text-[#D8B878] tabular-nums mt-0.5">
                    +{sessionReward.skillPointsEarned}
                  </p>
                </div>

                <div className="p-3.5 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] border border-[#202824]/10 dark:border-white/10">
                  <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65 flex items-center gap-1">
                    <Coins className="w-3.5 h-3.5 text-[#203A32] dark:text-[#D8B878]" />
                    {t('অর্জিত স্টাডি কয়েন', 'Study Coins')}
                  </p>
                  <p className="font-mono text-lg font-bold tabular-nums mt-0.5">
                    +{sessionReward.coinsEarned}
                  </p>
                </div>

                <div className="p-3.5 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] border border-[#202824]/10 dark:border-white/10">
                  <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65">{t('গড় গতি', 'Avg Speed')}</p>
                  <p className="font-mono text-lg font-bold tabular-nums mt-0.5">
                    {sessionReward.avgSecondsPerQ}s <span className="text-xs font-normal opacity-70">/ Q</span>
                  </p>
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => startSession()}
                className="px-4 py-2.5 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-sm font-semibold min-h-[42px]"
              >
                {t('পুনরায় অনুশীলন করুন', 'Practice Again')}
              </button>
              {wrongQuestionsInSession.length > 0 && (
                <button
                  type="button"
                  onClick={() => startSession(wrongQuestionsInSession, 'wrong_review')}
                  className="px-4 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 text-sm font-semibold min-h-[42px]"
                >
                  {t(
                    `ভুল ${wrongQuestionsInSession.length}টি প্রশ্ন পুনরায় সমাধান করুন`,
                    `Retry ${wrongQuestionsInSession.length} Wrong Questions`
                  )}
                </button>
              )}
            </div>
          </div>
        ) : currentQuestion ? (
          <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#202824]/10 dark:border-white/10 pb-3">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#202824]/70 dark:text-[#F2EFE9]/70 font-mono tabular-nums">
                <span>
                  {t(`প্রশ্ন ${currentIndex + 1} / ${sessionQuestions.length}`, `Question ${currentIndex + 1} of ${sessionQuestions.length}`)}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#315B4D] dark:text-[#D8B878]">
                  {currentQuestion.verificationStatus === 'verified' && <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />}
                  {sourceLabel(currentQuestion)}
                </span>
                <span aria-hidden="true">·</span>
                <span>{currentQuestion.difficulty}</span>
                {currentQuestion.questionTypeTag && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="px-1.5 py-0.5 rounded bg-[#F7F5F0] dark:bg-[#101714] text-[10px]">
                      {currentQuestion.questionTypeTag}
                    </span>
                  </>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Live Right / Wrong Score HUD */}
                <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] border border-[#202824]/10 dark:border-white/10 font-mono text-xs tabular-nums">
                  <span className="text-emerald-700 dark:text-emerald-400 font-bold">
                    ✓ {liveStats.right}
                  </span>
                  <span className="opacity-30">|</span>
                  <span className="text-red-700 dark:text-red-400 font-bold">
                    ✗ {liveStats.wrong}
                  </span>
                </div>

                {timedMode && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] font-mono text-xs font-semibold tabular-nums text-[#203A32] dark:text-[#D8B878]">
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    {formatTimer(secondsLeft)}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => startSession(undefined, 'random')}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#202824]/15 dark:border-white/15 text-xs font-medium hover:border-[#203A32]/40"
                  title={t('নতুন প্রশ্ন সেট আনুন', 'Reshuffle new unseen set')}
                >
                  <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t('নতুন সেট', 'New Set')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setReportTarget(currentQuestion)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#202824]/15 dark:border-white/15 text-xs font-medium hover:text-amber-700"
                >
                  <Flag className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t('রিপোর্ট', 'Report')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleBookmark(currentQuestion)}
                  aria-label={t('বুকমার্ক করুন', 'Toggle bookmark')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium ${
                    bookmarkedIds.has(currentQuestion.id)
                      ? 'border-[#203A32] bg-[#203A32] text-white dark:border-[#D8B878] dark:bg-[#D8B878] dark:text-[#101714]'
                      : 'border-[#202824]/15 dark:border-white/15'
                  }`}
                >
                  <BookmarkIcon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {bookmarkedIds.has(currentQuestion.id)
                      ? t('বুকমার্ককৃত', 'Saved')
                      : t('বুকমার্ক', 'Save')}
                  </span>
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h2 className="font-display text-base sm:text-lg font-semibold leading-relaxed flex-1">
                  {currentQuestion.questionText}
                </h2>
                {(() => {
                  const qSubj = subjectMap.get(currentQuestion.subjectId);
                  const qIsBoard =
                    classifyQuestionSource(currentQuestion.source, currentQuestion.sourceCategory) ===
                    'board';
                  if (!qIsBoard) return null;
                  const qRef = formatBoardReferenceBadge(currentQuestion.source, lang, qSubj?.paper);
                  return (
                    <span
                      className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-[11px] font-semibold ${
                        qRef.hasExactBoardYear
                          ? 'bg-[#203A32]/10 border-[#203A32]/25 text-[#203A32] dark:bg-[#D8B878]/15 dark:border-[#D8B878]/30 dark:text-[#D8B878]'
                          : 'bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-900/20 dark:border-amber-700/40 dark:text-amber-200'
                      }`}
                    >
                      <span>{qRef.text}</span>
                    </span>
                  );
                })()}
              </div>
              <p className="text-[11px] font-mono text-[#202824]/55 dark:text-[#F2EFE9]/55">
                {t('উৎস', 'Source')}: {currentQuestion.source}
              </p>
            </div>

            {currentQuestion.formulaHint && !hasAnsweredCurrent && (
              <div>
                <button
                  type="button"
                  onClick={() => setShowFormulaHint((v) => !v)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#315B4D] dark:text-[#D8B878] hover:underline"
                >
                  <Lightbulb className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{showFormulaHint ? t('সূত্র ইঙ্গিত লুকান', 'Hide Formula Hint') : t('সূত্র ইঙ্গিত দেখুন', 'Show Formula / Rule Hint')}</span>
                </button>
                {showFormulaHint && (
                  <div className="mt-2 p-3 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] border border-[#203A32]/15 dark:border-[#D8B878]/25 text-xs">
                    <FormattedMathText text={currentQuestion.formulaHint} />
                  </div>
                )}
              </div>
            )}

            <div className="space-y-2.5">
              {currentQuestion.options.map((opt, idx) => {
                const isSelected = selectedOption === idx;
                const isCorrect = idx === currentQuestion.correctIndex;
                let stateStyle =
                  'border-[#202824]/15 dark:border-white/15 hover:border-[#203A32]/50 dark:hover:border-[#D8B878]/50';
                if (hasAnsweredCurrent) {
                  if (isCorrect) {
                    stateStyle =
                      'border-emerald-700 bg-emerald-700/10 text-[#202824] dark:text-white';
                  } else if (isSelected && !isCorrect) {
                    stateStyle =
                      'border-red-700 bg-red-700/10 text-[#202824] dark:text-white';
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={hasAnsweredCurrent}
                    onClick={() => handleSelectOption(idx)}
                    className={`w-full text-left p-3.5 rounded-lg border transition-colors flex items-center justify-between gap-3 min-h-[48px] ${stateStyle}`}
                  >
                    <span className="text-sm">
                      <span className="font-mono font-semibold mr-2">
                        {['ক.', 'খ.', 'গ.', 'ঘ.'][idx]}
                      </span>
                      {opt}
                    </span>
                    {hasAnsweredCurrent && isCorrect && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                        <span>{t('সঠিক', 'Correct')}</span>
                      </span>
                    )}
                    {hasAnsweredCurrent && isSelected && !isCorrect && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 dark:text-red-400 shrink-0">
                        <XCircle className="w-4 h-4" aria-hidden="true" />
                        <span>{t('ভুল', 'Wrong')}</span>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {hasAnsweredCurrent && (
              <div className="rounded-lg border border-[#202824]/10 dark:border-white/10 bg-[#F7F5F0] dark:bg-[#101714] p-4 space-y-3">
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-[#315B4D] dark:text-[#D8B878]">
                    {t('বিস্তারিত ব্যাখ্যা ও সমাধান', 'Detailed Explanation & Solution')}
                  </p>
                  <FormattedMathText
                    text={currentQuestion.explanation || t('ব্যাখ্যা সংযুক্ত করা হয়নি।', 'No explanation provided.')}
                    enableSpeech
                  />
                </div>

                {currentQuestion.formulaHint && (
                  <div className="p-2.5 rounded-md bg-[#FFFFFF] dark:bg-[#17211D] border border-[#203A32]/15 dark:border-[#D8B878]/25 text-xs">
                    <span className="font-semibold text-[#315B4D] dark:text-[#D8B878] mr-1.5">
                      {t('প্রয়োজনীয় সূত্র / নিয়ম:', 'Formula / Key Rule:')}
                    </span>
                    <span>{currentQuestion.formulaHint}</span>
                  </div>
                )}

                {currentQuestion.wrongOptionReasons && currentQuestion.wrongOptionReasons.length > 0 && (
                  <div className="space-y-1.5 pt-1 border-t border-[#202824]/10 dark:border-white/10">
                    <button
                      type="button"
                      onClick={() => setShowWrongReasons((v) => !v)}
                      className="text-xs font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline"
                    >
                      {showWrongReasons
                        ? t('অন্য অপশন কেন ভুল — লুকান', 'Hide Why Other Options Are Wrong')
                        : t('অন্য অপশন কেন ভুল — দেখুন', 'Show Why Other Options Are Wrong')}
                    </button>
                    {showWrongReasons && (
                      <ul className="space-y-1 text-xs text-[#202824]/80 dark:text-[#F2EFE9]/80">
                        {currentQuestion.wrongOptionReasons.map((reason, oIdx) => {
                          if (!reason) return null;
                          const isCorr = oIdx === currentQuestion.correctIndex;
                          return (
                            <li
                              key={oIdx}
                              className={`px-2.5 py-1.5 rounded ${
                                isCorr
                                  ? 'bg-emerald-700/10 text-emerald-900 dark:text-emerald-200 font-medium'
                                  : 'bg-[#FFFFFF]/70 dark:bg-[#17211D]/70'
                              }`}
                            >
                              <span className="font-mono font-semibold mr-1.5">
                                {['ক.', 'খ.', 'গ.', 'ঘ.'][oIdx]}
                              </span>
                              {reason}
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() =>
                    setAskAiPayload({
                      questionText: currentQuestion.questionText,
                      options: currentQuestion.options,
                      correctAnswer: currentQuestion.options[currentQuestion.correctIndex],
                      selectedAnswer:
                        selectedOption !== undefined
                          ? currentQuestion.options[selectedOption]
                          : undefined,
                      subject:
                        subjects.find((s) => s.id === currentQuestion.subjectId)?.nameEn || 'NCTB',
                      contextType: 'mcq',
                    })
                  }
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline"
                >
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t('এই প্রশ্নটি AI-কে দিয়ে বুঝে নিন', 'Explain with RH Learn AI')}</span>
                </button>
              </div>
            )}

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => {
                  setShowFormulaHint(false);
                  setCurrentIndex((i) => Math.max(0, i - 1));
                }}
                className="px-4 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 text-sm font-medium disabled:opacity-40 min-h-[40px]"
              >
                {t('পূর্ববর্তী', 'Previous')}
              </button>
              {currentIndex < sessionQuestions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => {
                    setShowFormulaHint(false);
                    setCurrentIndex((i) => i + 1);
                  }}
                  className="px-4 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-sm font-semibold min-h-[40px]"
                >
                  {t('পরবর্তী প্রশ্ন', 'Next Question')}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void finishAndSaveSession()}
                  className="px-4 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-sm font-semibold min-h-[40px]"
                >
                  {t('সেশন সম্পন্ন করুন', 'Finish Session')}
                </button>
              )}
            </div>
          </div>
        ) : null}
      </div>
      <AskAiModal payload={askAiPayload} onClose={() => setAskAiPayload(null)} />
      <ReportIssueModal
        isOpen={Boolean(reportTarget)}
        onClose={() => setReportTarget(null)}
        targetType="mcq"
        targetId={reportTarget?.id || ''}
        targetTitle={reportTarget?.questionText}
      />
    </StudentLayout>
  );
}
