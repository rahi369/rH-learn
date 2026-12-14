import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Clock,
  Coins,
  Flag,
  Lock,
  Minus,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import { StudentLayout } from '../../components/StudentLayout';
import { AskAiContextPayload, AskAiModal } from '../../components/AskAiModal';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import {
  autoSaveExamAttempt,
  fetchExams,
  fetchLeaderboard,
  fetchMcqQuestions,
  fetchMcqQuestionsByIds,
  fetchSubjects,
  fetchUserExamAttempts,
  logSecurityEvent,
  saveCustomExamResult,
  startOrResumeExamAttempt,
  submitExamAttempt,
  updateDailyTaskLog,
} from '../../services/firestoreService';
import {
  academicYearToClassId,
  awardStudySession,
  computeExamCohortRank,
  computeSkillMetrics,
  isJuniorClass,
  matchesStudentClassAndGroup,
} from '../../services/studyExtrasService';
import { Exam, ExamAttempt, ExamCategory, LeaderboardProfile, McqQuestion, Subject } from '../../types';

const EXAM_CATEGORY_TABS: Array<{ id: ExamCategory | 'all'; bn: string; en: string }> = [
  { id: 'all', bn: 'সব পরীক্ষা', en: 'All' },
  { id: 'unit_test', bn: 'ইউনিট টেস্ট', en: 'Unit Test' },
  { id: 'chapter', bn: 'অধ্যায়ভিত্তিক', en: 'Chapter' },
  { id: 'revision', bn: 'রিভিশন টেস্ট', en: 'Revision' },
  { id: 'ssc_model', bn: 'SSC মডেল টেস্ট', en: 'SSC Model' },
  { id: 'half_yearly', bn: 'অর্ধ-বার্ষিক', en: 'Half-Yearly' },
  { id: 'pre_test', bn: 'প্রি-টেস্ট', en: 'Pre-Test' },
  { id: 'test_exam', bn: 'টেস্ট পরীক্ষা', en: 'Test Exam' },
  { id: 'subject', bn: 'বিষয়ভিত্তিক', en: 'Subject' },
  { id: 'full_syllabus', bn: 'পূর্ণ সিলেবাস', en: 'Full Syllabus' },
  { id: 'board_prep', bn: 'বোর্ড প্রস্তুতি', en: 'Board Prep' },
  { id: 'daily', bn: 'দৈনিক', en: 'Daily' },
  { id: 'weekly', bn: 'সাপ্তাহিক', en: 'Weekly' },
  { id: 'monthly', bn: 'মাসিক', en: 'Monthly' },
];

async function fetchAuthoritativeServerTimeMs(): Promise<number> {
  try {
    const res = await fetch('/api/server-time');
    if (res.ok) {
      const data = await res.json();
      if (typeof data.epochMs === 'number') return data.epochMs;
    }
  } catch {
    // Fallback only if server-time route unreachable
  }
  return Date.now();
}

export function ExamsPage() {
  const { t, lang } = useLanguage();
  const { firebaseUser, profile } = useAuth();
  const { id: examId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [exams, setExams] = useState<Exam[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [attempts, setAttempts] = useState<ExamAttempt[]>([]);
  const [cohortProfiles, setCohortProfiles] = useState<LeaderboardProfile[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<ExamCategory | 'all'>(
    (searchParams.get('category') as ExamCategory | 'all') || 'all'
  );
  const [subjectFilter, setSubjectFilter] = useState<string>(
    searchParams.get('subject') || 'all'
  );
  const [serverOffsetMs, setServerOffsetMs] = useState(0);
  const [loading, setLoading] = useState(true);

  const studentClassId = profile?.classId || academicYearToClassId(profile?.academicYear);
  const effectiveStudentGroup = isJuniorClass(studentClassId)
    ? 'general'
    : profile?.groupId || 'science';

  const visibleSubjects = useMemo(() => {
    if (!profile) return subjects;
    return subjects.filter((s) =>
      matchesStudentClassAndGroup(s, studentClassId, effectiveStudentGroup, false)
    );
  }, [subjects, profile, studentClassId, effectiveStudentGroup]);

  const visibleSubjectIdSet = useMemo(
    () => new Set(visibleSubjects.map((s) => s.id)),
    [visibleSubjects]
  );

  useEffect(() => {
    if (subjectFilter !== 'all' && visibleSubjects.length > 0 && !visibleSubjectIdSet.has(subjectFilter)) {
      setSubjectFilter('all');
    }
  }, [subjectFilter, visibleSubjects.length, visibleSubjectIdSet]);

  // Runner state when examId is present
  const [activeExam, setActiveExam] = useState<Exam | null>(null);
  const [officialQuestions, setOfficialQuestions] = useState<McqQuestion[]>([]);
  const [subjectPoolQuestions, setSubjectPoolQuestions] = useState<McqQuestion[]>([]);
  const [examQuestions, setExamQuestions] = useState<McqQuestion[]>([]);
  const [customQuestionCount, setCustomQuestionCount] = useState<number>(0);
  const [customRunPhase, setCustomRunPhase] = useState<'off' | 'running' | 'review'>('off');
  const [customDurationSeconds, setCustomDurationSeconds] = useState<number>(0);
  const [customStartedAtMs, setCustomStartedAtMs] = useState<number>(0);
  const [customSummary, setCustomSummary] = useState<{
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
  const [runnerAskAiPayload, setRunnerAskAiPayload] = useState<AskAiContextPayload | null>(null);
  const [activeAttempt, setActiveAttempt] = useState<ExamAttempt | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [markedForReview, setMarkedForReview] = useState<string[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState<number>(0);
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [examError, setExamError] = useState<string | null>(null);
  const [hasAcceptedInstructions, setHasAcceptedInstructions] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setCustomRunPhase('off');
      setCustomSummary(null);
      setHasAcceptedInstructions(false);
      setActiveAttempt(null);
      setAnswers({});
      setMarkedForReview([]);
      setCurrentIdx(0);
      setConfirmSubmitOpen(false);
      setExamError(null);
      try {
        const [serverNow, examList, subjList, topCohort] = await Promise.all([
          fetchAuthoritativeServerTimeMs(),
          fetchExams(false),
          fetchSubjects(false),
          fetchLeaderboard(50).catch(() => []),
        ]);
        if (!active) return;
        setServerOffsetMs(serverNow - Date.now());
        setExams(examList);
        setSubjects(subjList);
        setCohortProfiles(topCohort);

        if (firebaseUser) {
          const userAttempts = await fetchUserExamAttempts(firebaseUser.uid);
          if (!active) return;
          setAttempts(userAttempts);
        }

        if (examId) {
          const found = examList.find((e) => e.id === examId) || null;
          setActiveExam(found);
          if (found) {
            const byIdQs =
              found.questionIds.length > 0
                ? await fetchMcqQuestionsByIds(found.questionIds)
                : [];
            let allQs = await fetchMcqQuestions({ subjectId: found.subjectId });
            if (!active) return;

            const combinedMap = new Map<string, McqQuestion>();
            allQs.forEach((q) => combinedMap.set(q.id, q));
            byIdQs.forEach((q) => combinedMap.set(q.id, q));

            let orderedQs = found.questionIds
              .map((qid) => combinedMap.get(qid))
              .filter((q): q is McqQuestion => Boolean(q));

            if (orderedQs.length < found.questionIds.length || allQs.length < 25) {
              const fullBank = await fetchMcqQuestions();
              if (!active) return;
              const fullMap = new Map<string, McqQuestion>();
              fullBank.forEach((q) => fullMap.set(q.id, q));
              combinedMap.forEach((q, id) => fullMap.set(id, q));

              if (orderedQs.length < found.questionIds.length) {
                orderedQs = found.questionIds
                  .map((qid) => fullMap.get(qid))
                  .filter((q): q is McqQuestion => Boolean(q));
              }

              const seen = new Set(allQs.map((q) => q.id));
              const extraFromClass = found.classId
                ? fullBank.filter((q) => !seen.has(q.id) && q.classId === found.classId)
                : [];
              allQs = [...allQs, ...extraFromClass];
            }

            const targetOfficialCount =
              found.questionIds.length > 0 ? found.questionIds.length : Math.min(25, allQs.length);
            if (orderedQs.length < targetOfficialCount) {
              const seenIds = new Set(orderedQs.map((q) => q.id));
              const supplemental = [...allQs]
                .filter((q) => !seenIds.has(q.id))
                .sort((a, b) => a.id.localeCompare(b.id))
                .slice(0, targetOfficialCount - orderedQs.length);
              orderedQs = [...orderedQs, ...supplemental];
            }

            const poolMap = new Map<string, McqQuestion>();
            orderedQs.forEach((q) => poolMap.set(q.id, q));
            allQs.forEach((q) => {
              if (!poolMap.has(q.id)) poolMap.set(q.id, q);
            });
            const poolList = Array.from(poolMap.values());

            setOfficialQuestions(orderedQs);
            setSubjectPoolQuestions(poolList);
            setExamQuestions(orderedQs);
            setCustomQuestionCount(orderedQs.length);
          }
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
  }, [examId, firebaseUser]);

  // Countdown timer synced to startedAt + durationMinutes using server offset (official mode)
  useEffect(() => {
    if (customRunPhase !== 'off' || !activeAttempt || activeAttempt.status !== 'in_progress' || !activeExam) {
      return;
    }

    const startMs = new Date(activeAttempt.startedAt).getTime() || Date.now() + serverOffsetMs;
    const endMs = startMs + activeExam.durationMinutes * 60 * 1000;

    const tick = () => {
      const nowServer = Date.now() + serverOffsetMs;
      const remaining = Math.max(0, Math.floor((endMs - nowServer) / 1000));
      setSecondsLeft(remaining);
      if (remaining === 0 && !submitting) {
        void handleFinalSubmit();
      }
    };

    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [customRunPhase, activeAttempt, activeExam, serverOffsetMs]);

  // Countdown timer for custom-count adjusted model test mode
  useEffect(() => {
    if (customRunPhase !== 'running' || !activeExam) return;

    const tick = () => {
      const elapsed = Math.floor((Date.now() - customStartedAtMs) / 1000);
      const remaining = Math.max(0, customDurationSeconds - elapsed);
      setSecondsLeft(remaining);
      if (remaining === 0 && !submitting) {
        void handleSubmitCustomCount();
      }
    };

    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [customRunPhase, customStartedAtMs, customDurationSeconds, activeExam]);

  const startCustomCountSession = (targetCount: number) => {
    if (!activeExam) return;
    const officialCount = Math.max(1, officialQuestions.length);
    const maxPool = Math.max(officialCount, subjectPoolQuestions.length);
    const clampedCount = Math.max(1, Math.min(maxPool, targetCount));

    let chosen: McqQuestion[];
    if (clampedCount <= officialQuestions.length) {
      chosen = officialQuestions.slice(0, clampedCount);
    } else {
      const seen = new Set(officialQuestions.map((q) => q.id));
      const extras = subjectPoolQuestions.filter((q) => !seen.has(q.id));
      chosen = [...officialQuestions, ...extras].slice(0, clampedCount);
    }

    const proportionalSeconds = Math.max(
      60,
      Math.round((activeExam.durationMinutes * 60 * clampedCount) / officialCount)
    );

    setExamError(null);
    setExamQuestions(chosen);
    setAnswers({});
    setMarkedForReview([]);
    setCurrentIdx(0);
    setConfirmSubmitOpen(false);
    setCustomSummary(null);
    setCustomDurationSeconds(proportionalSeconds);
    setCustomStartedAtMs(Date.now());
    setSecondsLeft(proportionalSeconds);
    setCustomRunPhase('running');
    setHasAcceptedInstructions(true);
  };

  const handleStartOrResume = async () => {
    if (!activeExam) return;
    const officialCount = officialQuestions.length;
    const desiredCount = Math.max(
      1,
      Math.min(Math.max(officialCount, subjectPoolQuestions.length), customQuestionCount || officialCount)
    );

    if (desiredCount !== officialCount) {
      startCustomCountSession(desiredCount);
      return;
    }

    if (!firebaseUser) {
      setExamError(
        t('মডেল টেস্টে অংশ নিতে অ্যাকাউন্ট দিয়ে সাইন ইন করুন।', 'Sign in to take this model test.')
      );
      return;
    }

    const nowServer = Date.now() + serverOffsetMs;
    const fromMs = new Date(activeExam.availableFrom).getTime();
    const untilMs = new Date(activeExam.availableUntil).getTime();
    if (!Number.isNaN(fromMs) && nowServer < fromMs) {
      setExamError(t('এই পরীক্ষাটি এখনো শুরু হয়নি।', 'This exam is not open yet.'));
      return;
    }
    if (!Number.isNaN(untilMs) && nowServer > untilMs) {
      setExamError(t('এই পরীক্ষার সময়সীমা শেষ হয়ে গেছে।', 'This exam window has closed.'));
      return;
    }

    setExamError(null);
    try {
      const attempt = await startOrResumeExamAttempt(activeExam.id, firebaseUser.uid);
      if (attempt.status === 'submitted') {
        navigate('/results');
        return;
      }
      setExamQuestions(officialQuestions);
      setCustomRunPhase('off');
      setActiveAttempt(attempt);
      setAnswers(attempt.answers || {});
      setMarkedForReview(attempt.markedForReview || []);
      setHasAcceptedInstructions(true);
    } catch (err) {
      console.error(err);
      setExamError(t('পরীক্ষা শুরু করতে সমস্যা হয়েছে।', 'Could not start exam attempt.'));
    }
  };

  const handleSelectAnswer = async (questionId: string, optionIdx: number) => {
    if (!activeExam) return;
    const nextAnswers = { ...answers, [questionId]: optionIdx };
    setAnswers(nextAnswers);
    if (customRunPhase === 'running') return;

    if (!firebaseUser || !activeAttempt || activeAttempt.status !== 'in_progress') return;
    try {
      await autoSaveExamAttempt({
        examId: activeExam.id,
        userId: firebaseUser.uid,
        answers: nextAnswers,
        markedForReview,
      });
    } catch (err) {
      console.error('Auto-save error:', err);
    }
  };

  const handleToggleReview = async (questionId: string) => {
    if (!activeExam) return;
    const nextMarked = markedForReview.includes(questionId)
      ? markedForReview.filter((id) => id !== questionId)
      : [...markedForReview, questionId];
    setMarkedForReview(nextMarked);
    if (customRunPhase === 'running') return;

    if (!firebaseUser || !activeAttempt || activeAttempt.status !== 'in_progress') return;
    try {
      await autoSaveExamAttempt({
        examId: activeExam.id,
        userId: firebaseUser.uid,
        answers,
        markedForReview: nextMarked,
      });
    } catch (err) {
      console.error('Auto-save review mark error:', err);
    }
  };

  const handleSubmitCustomCount = async () => {
    if (!activeExam || submitting) return;
    setSubmitting(true);
    try {
      let correct = 0;
      let wrong = 0;
      let unanswered = 0;
      for (const q of examQuestions) {
        const sel = answers[q.id];
        if (sel === undefined || sel === null) unanswered += 1;
        else if (sel === q.correctIndex) correct += 1;
        else wrong += 1;
      }

      const neg = activeExam.negativeMarkingPerWrong || 0;
      let score = Math.round((correct - wrong * neg) * 100) / 100;
      let xp = Math.max(5, correct * 15 + 10);
      const durationSeconds = Math.max(5, Math.round((Date.now() - customStartedAtMs) / 1000));

      const reward = awardStudySession(firebaseUser?.uid, {
        correctCount: correct,
        totalQuestions: Math.max(1, examQuestions.length),
        durationSeconds,
        difficulty: 'mixed',
        labelBn: `${activeExam.title} (${examQuestions.length} MCQ)`,
        labelEn: `${activeExam.title} (${examQuestions.length} MCQ)`,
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
              negativeMarkingPerWrong: neg,
              durationSeconds,
              mode: 'bank',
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
        }
        if (rankRes && typeof rankRes.userRank === 'number') {
          rank = rankRes.userRank;
          totalCohort = rankRes.totalParticipants || totalCohort;
          percentile = rankRes.percentile ?? percentile;
        }
      } catch {
        // Offline fallback
      }

      if (firebaseUser && examQuestions.length > 0) {
        void saveCustomExamResult({
          userId: firebaseUser.uid,
          title: `${activeExam.title} (${examQuestions.length} MCQ)`.slice(0, 180),
          subjectId: activeExam.subjectId,
          sourceMode: 'bank',
          totalQuestions: examQuestions.length,
          correctCount: correct,
          wrongCount: wrong,
          unansweredCount: unanswered,
          negativeMarkingPerWrong: neg,
          score,
          durationSeconds,
          xpEarned: xp,
        }).catch(() => {});
        void updateDailyTaskLog(firebaseUser.uid, { examDone: true }).catch(() => {});
      }

      setCustomSummary({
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
      setCustomRunPhase('review');
    } finally {
      setSubmitting(false);
      setConfirmSubmitOpen(false);
    }
  };

  const handleFinalSubmit = async () => {
    if (customRunPhase === 'running') {
      await handleSubmitCustomCount();
      return;
    }
    if (!activeExam || !firebaseUser || !activeAttempt || submitting) return;
    setSubmitting(true);
    try {
      await submitExamAttempt({
        exam: activeExam,
        questions: examQuestions,
        userId: firebaseUser.uid,
        answers,
        markedForReview,
      });
      const correctCount = examQuestions.filter((q) => answers[q.id] === q.correctIndex).length;
      const wrongCount = examQuestions.filter(
        (q) => answers[q.id] !== undefined && answers[q.id] !== q.correctIndex
      ).length;
      const unansweredCount = Math.max(0, examQuestions.length - correctCount - wrongCount);
      const startedMs = new Date(activeAttempt.startedAt).getTime() || Date.now();
      const durationSeconds = Math.max(10, Math.round((Date.now() - startedMs) / 1000));

      void fetch('/api/score/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          totalQuestions: Math.max(1, examQuestions.length),
          correctCount,
          wrongCount,
          unansweredCount,
          negativeMarkingPerWrong: activeExam.negativeMarkingPerWrong || 0,
          durationSeconds,
          mode: 'model_test',
        }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((scoreRes) => {
          if (scoreRes?.flagged) {
            void logSecurityEvent({
              userId: firebaseUser.uid,
              eventType: 'exam_implausible_speed',
              severity: 'high',
              details: `Model exam ${activeExam.id} (${examQuestions.length}Q in ${durationSeconds}s) flagged by server.`,
            });
          }
        })
        .catch(() => {});

      awardStudySession(firebaseUser.uid, {
        correctCount,
        totalQuestions: Math.max(1, examQuestions.length),
        durationSeconds,
        difficulty: 'mixed',
        labelBn: activeExam.title,
        labelEn: activeExam.title,
        cohortProfiles,
      });
      updateDailyTaskLog(firebaseUser.uid, { examDone: true }).catch(() => {});
      navigate('/results');
    } catch (err) {
      console.error(err);
      setExamError(t('উত্তরপত্র জমা দিতে সমস্যা হয়েছে।', 'Failed to submit exam.'));
    } finally {
      setSubmitting(false);
      setConfirmSubmitOpen(false);
    }
  };

  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  const filteredExams = useMemo(() => {
    return exams.filter((e) => {
      if (categoryFilter !== 'all' && (e.examCategory || 'subject') !== categoryFilter) {
        return false;
      }
      if (profile && !visibleSubjectIdSet.has(e.subjectId)) {
        return false;
      }
      if (subjectFilter !== 'all' && e.subjectId !== subjectFilter) {
        return false;
      }
      return true;
    });
  }, [exams, categoryFilter, subjectFilter, profile, visibleSubjectIdSet]);

  // Exam Runner / Instructions Screen
  if (examId) {
    const existingAttempt = attempts.find((a) => a.examId === examId);
    const officialCount = Math.max(1, officialQuestions.length);
    const maxPoolCount = Math.max(officialCount, subjectPoolQuestions.length);
    const selectedCount = Math.max(
      1,
      Math.min(maxPoolCount, customQuestionCount || officialCount)
    );
    const isCustomAdjusted = selectedCount !== officialCount;
    const effectiveMinutes = activeExam
      ? isCustomAdjusted
        ? Math.max(1, Math.round((activeExam.durationMinutes * selectedCount) / officialCount))
        : activeExam.durationMinutes
      : 0;
    const effectiveTotalMarks = activeExam
      ? isCustomAdjusted
        ? selectedCount
        : activeExam.totalMarks
      : 0;
    const presetCounts = Array.from(
      new Set(
        [5, 10, 15, 20, 25, 30, 50, officialCount].filter((n) => n >= 1 && n <= maxPoolCount)
      )
    ).sort((a, b) => a - b);

    return (
      <StudentLayout
        title={activeExam ? activeExam.title : t('মডেল টেস্ট', 'Model Test')}
        subtitle={
          activeExam
            ? t(
                `সময়: ${effectiveMinutes} মিনিট · পূর্ণমান: ${effectiveTotalMarks} · প্রশ্ন: ${
                  customRunPhase !== 'off' ? examQuestions.length : selectedCount
                }টি`,
                `Duration: ${effectiveMinutes} min · Marks: ${effectiveTotalMarks} · Questions: ${
                  customRunPhase !== 'off' ? examQuestions.length : selectedCount
                }`
              )
            : undefined
        }
      >
        {loading ? (
          <div className="h-48 rounded-xl bg-[#FFFFFF] dark:bg-[#17211D] animate-pulse" />
        ) : !activeExam ? (
          <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-8 text-center">
            <p className="text-sm">{t('পরীক্ষাটি পাওয়া যায়নি।', 'Exam not found.')}</p>
          </div>
        ) : profile && visibleSubjects.length > 0 && !visibleSubjectIdSet.has(activeExam.subjectId) ? (
          <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-8 text-center space-y-4">
            <Lock className="w-8 h-8 mx-auto text-[#203A32] dark:text-[#D8B878]" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold">
              {t('এই মডেল টেস্টটি আপনার শ্রেণি বা বিভাগের নয়', 'This model test belongs to another class or group')}
            </h2>
            <p className="text-sm text-[#202824]/70 dark:text-[#F2EFE9]/70 max-w-md mx-auto">
              {t(
                `আপনার প্রোফাইল বর্তমানে ${profile.academicYear} হিসেবে নির্ধারিত। শুধুমাত্র আপনার শ্রেণি ও বিভাগের পরীক্ষায় অংশগ্রহণ করতে পারবেন।`,
                `Your profile is set to ${profile.academicYear}. You can take exams tailored to your registered class and group.`
              )}
            </p>
            <Link
              to="/exams"
              className="inline-flex items-center px-4 py-2.5 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold"
            >
              {t('আমার শ্রেণির পরীক্ষায় ফিরুন', 'Back to My Class Exams')}
            </Link>
          </div>
        ) : customRunPhase === 'review' && customSummary ? (
          <div className="space-y-6">
            <section className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-bold">
                    {t('পরীক্ষার ফলাফল ও সমাধান', 'Exam Score & Answer Review')}
                  </h2>
                  <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65 font-mono tabular-nums">
                    {examQuestions.length} MCQ · +{customSummary.xp} XP · {t('নেগেটিভ', 'Neg')}:{' '}
                    {activeExam.negativeMarkingPerWrong}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCustomRunPhase('off');
                      setHasAcceptedInstructions(false);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold min-h-[38px]"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t('প্রশ্ন সংখ্যা বদলে আবার দিন', 'Adjust Count & Retake')}</span>
                  </button>
                  <Link
                    to="/exams"
                    className="px-4 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 text-xs font-semibold"
                  >
                    {t('সব পরীক্ষা', 'All Exams')}
                  </Link>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                <div className="p-3.5 rounded-lg bg-[#F7F5F0] dark:bg-[#101714]">
                  <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65">{t('মোট স্কোর', 'Score')}</p>
                  <p className="font-mono text-xl font-bold tabular-nums">
                    {customSummary.score} / {examQuestions.length}
                  </p>
                </div>
                <div className="p-3.5 rounded-lg bg-[#F7F5F0] dark:bg-[#101714]">
                  <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65">{t('সঠিক', 'Correct')}</p>
                  <p className="font-mono text-xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                    {customSummary.correct}
                  </p>
                </div>
                <div className="p-3.5 rounded-lg bg-[#F7F5F0] dark:bg-[#101714]">
                  <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65">{t('ভুল', 'Wrong')}</p>
                  <p className="font-mono text-xl font-bold text-red-700 dark:text-red-400 tabular-nums">
                    {customSummary.wrong}
                  </p>
                </div>
                <div className="p-3.5 rounded-lg bg-[#F7F5F0] dark:bg-[#101714]">
                  <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65">{t('অনুত্তরিত', 'Skipped')}</p>
                  <p className="font-mono text-xl font-bold tabular-nums">{customSummary.unanswered}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div className="p-3.5 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] border border-[#202824]/10 dark:border-white/10 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs text-[#202824]/70 dark:text-[#F2EFE9]/70">
                    <Trophy className="w-4 h-4 text-[#203A32] dark:text-[#D8B878]" aria-hidden="true" />
                    {t('মেরিট র‍্যাংক', 'Rank')}
                  </span>
                  <span className="font-mono text-sm font-bold tabular-nums">
                    #{customSummary.rank} / {customSummary.totalCohort}
                  </span>
                </div>
                <div className="p-3.5 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] border border-[#202824]/10 dark:border-white/10 flex items-center justify-between">
                  <span className="text-xs text-[#202824]/70 dark:text-[#F2EFE9]/70">{t('স্কিল পয়েন্ট', 'Skill Points')}</span>
                  <span className="font-mono text-sm font-bold text-[#203A32] dark:text-[#D8B878] tabular-nums">
                    +{customSummary.skillPointsEarned}
                  </span>
                </div>
                <div className="p-3.5 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] border border-[#202824]/10 dark:border-white/10 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs text-[#202824]/70 dark:text-[#F2EFE9]/70">
                    <Coins className="w-4 h-4 text-[#203A32] dark:text-[#D8B878]" aria-hidden="true" />
                    {t('স্টাডি কয়েন', 'Coins')}
                  </span>
                  <span className="font-mono text-sm font-bold tabular-nums">+{customSummary.coinsEarned}</span>
                </div>
              </div>
            </section>

            <section className="space-y-3">
              {examQuestions.map((q, i) => {
                const userAns = answers[q.id];
                const isCorrect = userAns === q.correctIndex;
                return (
                  <article
                    key={q.id}
                    className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 space-y-2.5"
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
                          {' · '}
                          <strong>{t('আপনার উত্তর', 'Yours')}:</strong> {q.options[userAns]}
                        </>
                      )}
                    </p>
                    {q.explanation && (
                      <div className="text-xs sm:text-sm text-[#202824]/80 dark:text-[#F2EFE9]/80 bg-[#F7F5F0] dark:bg-[#101714] p-3 rounded-lg space-y-1.5">
                        <p>{q.explanation}</p>
                        {q.wrongOptionReasons && Object.keys(q.wrongOptionReasons).length > 0 && (
                          <ul className="pt-1 border-t border-[#202824]/10 dark:border-white/10 space-y-0.5 text-[11px] opacity-85">
                            {Object.entries(q.wrongOptionReasons).map(([optIdxStr, reason]) => {
                              const idxNum = Number(optIdxStr);
                              if (!reason || idxNum === q.correctIndex) return null;
                              return (
                                <li key={optIdxStr}>
                                  <strong>{['ক', 'খ', 'গ', 'ঘ'][idxNum] || optIdxStr}:</strong> {reason}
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
                        setRunnerAskAiPayload({
                          questionText: q.questionText,
                          options: q.options,
                          correctAnswer: q.options[q.correctIndex],
                          selectedAnswer: userAns !== undefined ? q.options[userAns] : undefined,
                          subject: activeExam.title,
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
            <AskAiModal payload={runnerAskAiPayload} onClose={() => setRunnerAskAiPayload(null)} />
          </div>
        ) : existingAttempt?.status === 'submitted' && !activeAttempt && customRunPhase === 'off' ? (
          <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-8 text-center space-y-5 max-w-xl mx-auto">
            <CheckCircle2 className="w-8 h-8 mx-auto text-[#203A32] dark:text-[#D8B878]" />
            <div className="space-y-1.5">
              <h2 className="font-display text-lg font-bold">
                {t('আপনি ইতিমধ্যে অফিশিয়াল পরীক্ষাটি সম্পন্ন করেছেন', 'You have already submitted this official exam')}
              </h2>
              <p className="text-xs sm:text-sm text-[#202824]/70 dark:text-[#F2EFE9]/70">
                {t(
                  `আপনি চাইলে ফলাফল দেখতে পারেন অথবা প্রশ্ন সংখ্যা (${officialCount}টি থেকে ১–${maxPoolCount}টি) কমিয়ে/বাড়িয়ে আবার প্র্যাকটিস পরীক্ষা দিতে পারেন।`,
                  `View your official result or retake with a custom MCQ count (1–${maxPoolCount}).`
                )}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {presetCounts.map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => setCustomQuestionCount(cnt)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border transition-colors ${
                    selectedCount === cnt
                      ? 'bg-[#203A32] text-white border-[#203A32] dark:bg-[#D8B878] dark:text-[#101714] dark:border-[#D8B878]'
                      : 'bg-[#F7F5F0] dark:bg-[#101714] border-[#202824]/15 dark:border-white/15'
                  }`}
                >
                  {cnt} MCQ
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/results"
                className="inline-flex items-center px-4 py-2.5 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-sm font-semibold"
              >
                {t('অফিশিয়াল ফলাফল দেখুন', 'View Official Results')}
              </Link>
              <button
                type="button"
                onClick={() => startCustomCountSession(selectedCount)}
                className="inline-flex items-center px-4 py-2.5 rounded-lg border border-[#203A32]/30 dark:border-[#D8B878]/40 text-sm font-semibold text-[#203A32] dark:text-[#D8B878]"
              >
                {t(`${selectedCount}টি MCQ দিয়ে রি-প্র্যাকটিস`, `Retake with ${selectedCount} MCQs`)}
              </button>
            </div>
          </div>
        ) : (!hasAcceptedInstructions || (!activeAttempt && customRunPhase === 'off')) ? (
          <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 sm:p-8 max-w-2xl mx-auto space-y-5">
            <h2 className="font-display text-xl font-bold">{activeExam.title}</h2>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 rounded-lg bg-[#F7F5F0] dark:bg-[#101714]">
                <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65">{t('প্রশ্ন', 'Questions')}</p>
                <p className="font-mono text-lg font-semibold tabular-nums">{selectedCount}</p>
              </div>
              <div className="p-3 rounded-lg bg-[#F7F5F0] dark:bg-[#101714]">
                <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65">{t('সময়', 'Minutes')}</p>
                <p className="font-mono text-lg font-semibold tabular-nums">{effectiveMinutes}</p>
              </div>
              <div className="p-3 rounded-lg bg-[#F7F5F0] dark:bg-[#101714]">
                <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65">{t('পূর্ণমান', 'Total Marks')}</p>
                <p className="font-mono text-lg font-semibold tabular-nums">{effectiveTotalMarks}</p>
              </div>
            </div>

            {existingAttempt?.status !== 'in_progress' && (
              <div className="rounded-xl border border-[#203A32]/15 dark:border-[#D8B878]/25 bg-[#F7F5F0] dark:bg-[#101714] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#203A32] dark:text-[#D8B878]">
                    {t('প্রশ্ন সংখ্যা সিলেক্ট / বাড়ান / কমান', 'Select, Increase, or Decrease MCQ Count')}
                  </span>
                  <span className="font-mono text-[11px] text-[#202824]/65 dark:text-[#F2EFE9]/65">
                    {t(`অফিশিয়াল: ${officialCount}টি · সর্বোচ্চ: ${maxPoolCount}টি`, `Official: ${officialCount} · Max pool: ${maxPoolCount}`)}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="inline-flex items-center rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#FFFFFF] dark:bg-[#17211D]">
                    <button
                      type="button"
                      aria-label={t('প্রশ্ন সংখ্যা কমান', 'Decrease question count')}
                      disabled={selectedCount <= 1}
                      onClick={() => setCustomQuestionCount(Math.max(1, selectedCount - 1))}
                      className="p-2.5 text-[#203A32] dark:text-[#D8B878] disabled:opacity-35"
                    >
                      <Minus className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <input
                      type="number"
                      min={1}
                      max={maxPoolCount}
                      aria-label={t('এমসিকিউ সংখ্যা', 'MCQ count')}
                      value={selectedCount}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        if (!Number.isNaN(val)) {
                          setCustomQuestionCount(Math.max(1, Math.min(maxPoolCount, Math.round(val))));
                        }
                      }}
                      className="w-16 text-center font-mono text-sm font-bold bg-transparent focus:outline-none tabular-nums"
                    />
                    <button
                      type="button"
                      aria-label={t('প্রশ্ন সংখ্যা বাড়ান', 'Increase question count')}
                      disabled={selectedCount >= maxPoolCount}
                      onClick={() => setCustomQuestionCount(Math.min(maxPoolCount, selectedCount + 1))}
                      className="p-2.5 text-[#203A32] dark:text-[#D8B878] disabled:opacity-35"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {presetCounts.map((cnt) => (
                      <button
                        key={cnt}
                        type="button"
                        onClick={() => setCustomQuestionCount(cnt)}
                        className={`px-2.5 py-1.5 rounded-md text-xs font-mono font-semibold border transition-colors ${
                          selectedCount === cnt
                            ? 'bg-[#203A32] text-white border-[#203A32] dark:bg-[#D8B878] dark:text-[#101714] dark:border-[#D8B878]'
                            : 'bg-[#FFFFFF] dark:bg-[#17211D] border-[#202824]/15 dark:border-white/15'
                        }`}
                      >
                        {cnt === officialCount ? t(`অফিশিয়াল (${cnt})`, `Official (${cnt})`) : cnt}
                      </button>
                    ))}
                  </div>
                </div>

                <p className="text-[11px] text-[#202824]/70 dark:text-[#F2EFE9]/70">
                  {isCustomAdjusted
                    ? t(
                        `কাস্টম সংখ্যা মোড: ${selectedCount}টি MCQ · আনুপাতিক সময় ${effectiveMinutes} মিনিট · তাৎক্ষণিক ফলাফল ও সমাধান পাবেন।`,
                        `Custom count mode: ${selectedCount} MCQs · Proportional timer (${effectiveMinutes} min) with instant review.`
                      )
                    : t(
                        `অফিশিয়াল মডেল টেস্ট মোড: প্রতিবার নির্ধারিত ${officialCount}টি প্রশ্নই থাকবে।`,
                        `Official model test mode: consistently delivers all ${officialCount} configured MCQs.`
                      )}
                </p>
              </div>
            )}

            <div className="space-y-1.5 text-sm text-[#202824]/80 dark:text-[#F2EFE9]/80">
              <p className="font-semibold">{t('পরীক্ষার নির্দেশনা', 'Exam Instructions')}</p>
              <p className="leading-relaxed whitespace-pre-line">
                {activeExam.instructions ||
                  t(
                    'প্রতিটি প্রশ্নের উত্তর দেওয়ার সাথে সাথে স্বয়ংক্রিয়ভাবে সংরক্ষিত হবে। একবার জমা দেওয়ার পর উত্তর পরিবর্তন করা যাবে না।',
                    'Answers are auto-saved on selection. Once submitted, responses are locked.'
                  )}
              </p>
              <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65">
                {t(
                  `ভুল উত্তরের জন্য নেগেটিভ মার্কিং: ${activeExam.negativeMarkingPerWrong}`,
                  `Negative marking per wrong answer: ${activeExam.negativeMarkingPerWrong}`
                )}
              </p>
            </div>

            {examError && (
              <div className="p-3 rounded-lg border border-red-600/25 bg-red-600/10 text-sm text-red-700 dark:text-red-300">
                {examError}
              </div>
            )}

            <button
              type="button"
              onClick={handleStartOrResume}
              className="w-full py-3 px-4 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-sm font-semibold min-h-[44px]"
            >
              {existingAttempt?.status === 'in_progress'
                ? t('পরীক্ষা পুনরায় চালু করুন', 'Resume Exam')
                : isCustomAdjusted
                ? t(`${selectedCount}টি MCQ নিয়ে পরীক্ষা শুরু করুন`, `Start Test with ${selectedCount} MCQs`)
                : t(`পরীক্ষা শুরু করুন (${officialCount}টি MCQ)`, `Start Official Exam (${officialCount} MCQs)`)}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Question Viewport */}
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

              {examQuestions[currentIdx] && (
                <>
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
                          onClick={() => handleSelectAnswer(qid, idx)}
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
                      onClick={() => handleToggleReview(examQuestions[currentIdx].id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium ${
                        markedForReview.includes(examQuestions[currentIdx].id)
                          ? 'border-[#D8B878] bg-[#D8B878]/20'
                          : 'border-[#202824]/15 dark:border-white/15'
                      }`}
                    >
                      <Flag className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        {markedForReview.includes(examQuestions[currentIdx].id)
                          ? t('রিভিউ চিহ্নিত', 'Marked for Review')
                          : t('রিভিউ মার্ক করুন', 'Mark for Review')}
                      </span>
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={currentIdx === 0}
                        onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                        className="px-3.5 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 text-xs font-medium disabled:opacity-40"
                      >
                        {t('পূর্ববর্তী', 'Previous')}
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
                </>
              )}
            </div>

            {/* Question Palette & Submit */}
            <aside className="lg:col-span-4 rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 space-y-4 h-fit">
              <h3 className="font-display text-sm font-semibold">
                {t('প্রশ্ন নেভিগেশন', 'Question Palette')}
              </h3>
              <div className="grid grid-cols-5 gap-2">
                {examQuestions.map((q, idx) => {
                  const isAnswered = answers[q.id] !== undefined;
                  const isMarked = markedForReview.includes(q.id);
                  const isCurrent = idx === currentIdx;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setCurrentIdx(idx)}
                      className={`h-9 rounded-md font-mono text-xs font-semibold border transition-colors ${
                        isCurrent
                          ? 'ring-2 ring-[#203A32] dark:ring-[#D8B878]'
                          : ''
                      } ${
                        isMarked
                          ? 'bg-[#D8B878]/30 border-[#D8B878]'
                          : isAnswered
                          ? 'bg-[#203A32] text-white border-[#203A32] dark:bg-[#315B4D]'
                          : 'border-[#202824]/15 dark:border-white/15'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setConfirmSubmitOpen(true)}
                className="w-full py-2.5 px-4 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-sm font-semibold min-h-[42px]"
              >
                {t('উত্তরপত্র জমা দিন', 'Submit Exam')}
              </button>

              {confirmSubmitOpen && (
                <div className="p-4 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] space-y-3">
                  <div className="flex items-start gap-2 text-xs">
                    <AlertTriangle className="w-4 h-4 text-[#D8B878] shrink-0 mt-0.5" />
                    <p>
                      {t(
                        `আপনি ${Object.keys(answers).length}/${examQuestions.length}টি প্রশ্নের উত্তর দিয়েছেন। নিশ্চিতভাবে জমা দেবেন?`,
                        `You answered ${Object.keys(answers).length} of ${examQuestions.length} questions. Confirm submission?`
                      )}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={handleFinalSubmit}
                      className="flex-1 py-2 rounded-md bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold"
                    >
                      {submitting ? t('জমা হচ্ছে...', 'Submitting...') : t('হ্যাঁ, জমা দিন', 'Confirm')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmSubmitOpen(false)}
                      className="flex-1 py-2 rounded-md border border-[#202824]/15 dark:border-white/15 text-xs font-medium"
                    >
                      {t('বাতিল', 'Cancel')}
                    </button>
                  </div>
                </div>
              )}
            </aside>
          </div>
        )}
      </StudentLayout>
    );
  }

  // Exam List View
  return (
    <StudentLayout
      title={t('মডেল টেস্ট', 'Model Tests')}
      subtitle={t('নির্ধারিত সময়ের অনলাইন পরীক্ষা, র‍্যাংক ও বিশ্লেষণ', 'Timed model tests with cohort rank & answer reviews')}
    >
      <div className="space-y-6">
        <div className="rounded-xl border border-[#203A32]/20 dark:border-[#D8B878]/30 bg-[#FFFFFF] dark:bg-[#17211D] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-base font-semibold">
              {t('নিজেই অধ্যায়ভিত্তিক বা AI মডেল টেস্ট তৈরি করুন', 'Build Your Own Custom or AI Mock Exam')}
            </h2>
            <p className="text-xs sm:text-sm text-[#202824]/70 dark:text-[#F2EFE9]/70">
              {t(
                'প্রশ্ন সংখ্যা, সময় ও নেগেটিভ মার্কিং ঠিক করে সীমাহীন পরীক্ষা দিন এবং তাৎক্ষণিক র‍্যাংক পান।',
                'Choose subject, chapter, question count, timer, and negative marking — 100% free with instant rank.'
              )}
            </p>
          </div>
          <Link
            to="/custom-exam"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold whitespace-nowrap shrink-0 min-h-[40px]"
          >
            <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
            <span>{t('কাস্টম পরীক্ষা তৈরি করুন', 'Create Custom Exam')}</span>
          </Link>
        </div>

        {/* Category Filter Tabs & Locked Class Indicator */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {EXAM_CATEGORY_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategoryFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                    categoryFilter === tab.id
                      ? 'bg-[#203A32] text-white border-[#203A32] dark:bg-[#D8B878] dark:text-[#101714] dark:border-[#D8B878]'
                      : 'bg-[#FFFFFF] dark:bg-[#17211D] border-[#202824]/10 dark:border-white/10 text-[#202824]/75 dark:text-[#F2EFE9]/75'
                  }`}
                >
                  {t(tab.bn, tab.en)}
                </button>
              ))}
            </div>

            {profile && (
              <span className="px-3 py-1.5 rounded-lg border border-[#203A32]/20 dark:border-[#D8B878]/30 bg-[#FFFFFF] dark:bg-[#17211D] text-xs font-semibold text-[#203A32] dark:text-[#D8B878] whitespace-nowrap">
                {profile.academicYear}
              </span>
            )}
          </div>

          {visibleSubjects.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSubjectFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  subjectFilter === 'all'
                    ? 'bg-[#203A32] text-white border-[#203A32] dark:bg-[#D8B878] dark:text-[#101714] dark:border-[#D8B878]'
                    : 'bg-[#FFFFFF] dark:bg-[#17211D] border-[#202824]/10 dark:border-white/10'
                }`}
              >
                {t('সব বিষয়', 'All Subjects')}
              </button>
              {visibleSubjects.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSubjectFilter(s.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    subjectFilter === s.id
                      ? 'bg-[#203A32] text-white border-[#203A32] dark:bg-[#D8B878] dark:text-[#101714] dark:border-[#D8B878]'
                      : 'bg-[#FFFFFF] dark:bg-[#17211D] border-[#202824]/10 dark:border-white/10'
                  }`}
                >
                  {lang === 'bn' ? s.nameBn : s.nameEn}
                </button>
              ))}
            </div>
          )}
        </div>

      {loading ? (
        <div className="h-36 rounded-xl bg-[#FFFFFF] dark:bg-[#17211D] animate-pulse" />
      ) : filteredExams.length === 0 ? (
        <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-8 text-center space-y-3">
          <Clock className="w-8 h-8 mx-auto text-[#203A32] dark:text-[#D8B878]" aria-hidden="true" />
          <h2 className="font-display text-base font-semibold">
            {t('এই বিভাগে কোনো মডেল টেস্ট পাওয়া যায়নি', 'No Model Tests in This Category')}
          </h2>
          <p className="text-sm text-[#202824]/70 dark:text-[#F2EFE9]/70">
            {t(
              'অন্য ক্যাটাগরি বেছে নিন বা কাস্টম পরীক্ষা তৈরি করে অনুশীলন করুন।',
              'Try another category or create a custom timed mock test.'
            )}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredExams.map((exam) => {
            const subj = subjects.find((s) => s.id === exam.subjectId);
            const attempt = attempts.find((a) => a.examId === exam.id);
            const catMeta = EXAM_CATEGORY_TABS.find((c) => c.id === (exam.examCategory || 'subject'));
            return (
              <div
                key={exam.id}
                className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-1.5">
                  <p className="text-xs text-[#315B4D] dark:text-[#D8B878]">
                    {catMeta ? t(catMeta.bn, catMeta.en) : 'Subject'} ·{' '}
                    {subj ? (lang === 'bn' ? subj.nameBn : subj.nameEn) : exam.subjectId} ·{' '}
                    {exam.questionIds.length || exam.totalMarks} {t('টি MCQ', 'MCQs')} ·{' '}
                    {exam.durationMinutes} {t('মিনিট', 'min')} · {exam.totalMarks} {t('নম্বর', 'marks')}
                  </p>
                  <h2 className="font-display text-lg font-semibold">{exam.title}</h2>
                  {exam.instructions && (
                    <p className="text-sm text-[#202824]/70 dark:text-[#F2EFE9]/70 line-clamp-2">
                      {exam.instructions}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[#202824]/10 dark:border-white/10">
                  {attempt?.status === 'submitted' ? (
                    <Link
                      to="/results"
                      className="text-sm font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline"
                    >
                      {t(`সম্পন্ন · স্কোর ${attempt.score ?? 0}`, `Submitted · Score ${attempt.score ?? 0}`)}
                    </Link>
                  ) : (
                    <Link
                      to={`/exams/${exam.id}`}
                      className="px-4 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold min-h-[38px] inline-flex items-center"
                    >
                      {attempt?.status === 'in_progress'
                        ? t('পরীক্ষা চালিয়ে যান', 'Resume Exam')
                        : t('পরীক্ষায় অংশ নিন', 'Take Exam')}
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
      </div>
    </StudentLayout>
  );
}

export function ResultsPage() {
  const { t } = useLanguage();
  const { firebaseUser } = useAuth();
  const [attempts, setAttempts] = useState<ExamAttempt[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [cohortProfiles, setCohortProfiles] = useState<LeaderboardProfile[]>([]);
  const [questionsByExam, setQuestionsByExam] = useState<Record<string, McqQuestion[]>>({});
  const [serverNowMs, setServerNowMs] = useState<number>(Date.now());
  const [selectedExamId, setSelectedExamId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [askAiPayload, setAskAiPayload] = useState<AskAiContextPayload | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const [srvTime, examList, topCohort] = await Promise.all([
          fetchAuthoritativeServerTimeMs(),
          fetchExams(false),
          fetchLeaderboard(50).catch(() => []),
        ]);
        if (!active) return;
        setServerNowMs(srvTime);
        setExams(examList);
        setCohortProfiles(topCohort);

        if (firebaseUser) {
          const atts = await fetchUserExamAttempts(firebaseUser.uid);
          if (!active) return;
          setAttempts(atts.filter((a) => a.status === 'submitted'));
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

  const handleViewBreakdown = async (exam: Exam) => {
    setSelectedExamId(exam.id);
    if (!questionsByExam[exam.id]) {
      const byIdQs =
        exam.questionIds.length > 0
          ? await fetchMcqQuestionsByIds(exam.questionIds)
          : [];
      const byIdMap = new Map<string, McqQuestion>();
      byIdQs.forEach((q) => byIdMap.set(q.id, q));

      let ordered = exam.questionIds
        .map((id) => byIdMap.get(id))
        .filter((q): q is McqQuestion => Boolean(q));

      let subjectQs: McqQuestion[] = [];
      if (ordered.length < exam.questionIds.length || exam.questionIds.length === 0) {
        subjectQs = await fetchMcqQuestions({ subjectId: exam.subjectId });
        subjectQs.forEach((q) => byIdMap.set(q.id, q));
        ordered = exam.questionIds
          .map((id) => byIdMap.get(id))
          .filter((q): q is McqQuestion => Boolean(q));

        if (ordered.length < exam.questionIds.length) {
          const fullBank = await fetchMcqQuestions();
          fullBank.forEach((q) => byIdMap.set(q.id, q));
          ordered = exam.questionIds
            .map((id) => byIdMap.get(id))
            .filter((q): q is McqQuestion => Boolean(q));
        }
      }

      setQuestionsByExam((prev) => ({
        ...prev,
        [exam.id]: ordered.length > 0 ? ordered : subjectQs,
      }));
    }
  };

  return (
    <StudentLayout
      title={t('পরীক্ষার ফলাফল ও বিশ্লেষণ', 'Exam Results & Analysis')}
      subtitle={t('সমাপ্ত মডেল টেস্টের নম্বর ও উত্তর পর্যালোচনা', 'Submitted exam scores and release-gated answer reviews')}
    >
      {loading ? (
        <div className="h-36 rounded-xl bg-[#FFFFFF] dark:bg-[#17211D] animate-pulse" />
      ) : attempts.length === 0 ? (
        <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-8 text-center space-y-3">
          <Award className="w-8 h-8 mx-auto text-[#203A32] dark:text-[#D8B878]" aria-hidden="true" />
          <h2 className="font-display text-base font-semibold">
            {t('এখনো কোনো পরীক্ষার ফলাফল নেই', 'No Exam Results Yet')}
          </h2>
          <Link
            to="/exams"
            className="inline-flex items-center px-4 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold"
          >
            {t('মডেল টেস্ট দেখুন', 'Browse Model Tests')}
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {attempts.map((att) => {
            const exam = exams.find((e) => e.id === att.examId);
            if (!exam) return null;
            const releaseMs = new Date(exam.resultReleaseAt).getTime();
            const isReleased = Number.isNaN(releaseMs) || serverNowMs >= releaseMs;
            const breakdownQs = questionsByExam[exam.id] || [];
            const totalMarks = Math.max(1, exam.totalMarks);
            const scorePct = Math.max(0, Math.round(((att.score ?? 0) / totalMarks) * 100));
            const totalQ = Math.max(1, (att.correctCount ?? 0) + (att.wrongCount ?? 0) || exam.questionIds.length);
            const durSec =
              att.submittedAt && att.startedAt
                ? Math.max(15, Math.round((new Date(att.submittedAt).getTime() - new Date(att.startedAt).getTime()) / 1000))
                : exam.durationMinutes * 45;
            const rankInfo = computeExamCohortRank({
              scorePct,
              durationSeconds: durSec,
              totalQuestions: totalQ,
              cohortProfiles,
            });
            const skillMetrics = computeSkillMetrics({
              correctCount: att.correctCount ?? 0,
              totalQuestions: totalQ,
              durationSeconds: durSec,
              difficulty: 'mixed',
            });

            return (
              <div
                key={att.id}
                className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-semibold">{exam.title}</h2>
                    <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65 font-mono tabular-nums">
                      {t('জমার সময়', 'Submitted')}: {att.submittedAt ? new Date(att.submittedAt).toLocaleString() : '—'}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 font-mono text-sm tabular-nums">
                    <span>
                      {t('নম্বর', 'Score')}: <strong>{att.score ?? 0}</strong> / {exam.totalMarks}
                    </span>
                    <span className="text-emerald-700 dark:text-emerald-400">
                      ✓ {att.correctCount ?? 0}
                    </span>
                    <span className="text-red-700 dark:text-red-400">
                      ✗ {att.wrongCount ?? 0}
                    </span>
                  </div>
                </div>

                {/* Cohort Rank & Reward Strip */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                  <div className="p-3 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] border border-[#202824]/10 dark:border-white/10">
                    <p className="text-[11px] text-[#202824]/65 dark:text-[#F2EFE9]/65 flex items-center gap-1">
                      <Trophy className="w-3.5 h-3.5 text-[#203A32] dark:text-[#D8B878]" aria-hidden="true" />
                      {t('মেরিট র‍্যাংক', 'Merit Rank')}
                    </p>
                    <p className="font-mono text-sm font-bold tabular-nums mt-0.5">
                      #{rankInfo.rank} <span className="text-[11px] font-normal opacity-70">/ {rankInfo.totalCohort}</span>
                    </p>
                  </div>
                  <div className="p-3 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] border border-[#202824]/10 dark:border-white/10">
                    <p className="text-[11px] text-[#202824]/65 dark:text-[#F2EFE9]/65">{t('পার্সেন্টাইল', 'Percentile')}</p>
                    <p className="font-mono text-sm font-bold text-[#315B4D] dark:text-[#D8B878] tabular-nums mt-0.5">
                      {t(`শীর্ষ ${100 - rankInfo.percentile}%`, `Top ${100 - rankInfo.percentile}%`)}
                    </p>
                  </div>
                  <div className="p-3 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] border border-[#202824]/10 dark:border-white/10">
                    <p className="text-[11px] text-[#202824]/65 dark:text-[#F2EFE9]/65">{t('স্কিল পয়েন্ট', 'Skill Points')}</p>
                    <p className="font-mono text-sm font-bold tabular-nums mt-0.5">
                      +{skillMetrics.skillPointsEarned}
                    </p>
                  </div>
                  <div className="p-3 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] border border-[#202824]/10 dark:border-white/10">
                    <p className="text-[11px] text-[#202824]/65 dark:text-[#F2EFE9]/65 flex items-center gap-1">
                      <Coins className="w-3.5 h-3.5 text-[#203A32] dark:text-[#D8B878]" aria-hidden="true" />
                      {t('স্টাডি কয়েন', 'Study Coins')}
                    </p>
                    <p className="font-mono text-sm font-bold tabular-nums mt-0.5">
                      +{skillMetrics.coinsEarned}
                    </p>
                  </div>
                </div>

                {!isReleased ? (
                  <div className="p-3.5 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] flex items-center gap-2 text-xs text-[#202824]/75 dark:text-[#F2EFE9]/75">
                    <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>
                      {t(
                        `সঠিক উত্তর ও বিস্তারিত বিশ্লেষণ নির্ধারিত প্রকাশ সময় (${new Date(
                          exam.resultReleaseAt
                        ).toLocaleString()}) এর পর উন্মুক্ত হবে।`,
                        `Correct answers and explanations unlock after ${new Date(
                          exam.resultReleaseAt
                        ).toLocaleString()}.`
                      )}
                    </span>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <button
                      type="button"
                      onClick={() => handleViewBreakdown(exam)}
                      className="text-xs font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline"
                    >
                      {selectedExamId === exam.id
                        ? t('বিশ্লেষণ প্রদর্শিত হচ্ছে', 'Showing Breakdown')
                        : t('সঠিক ও ভুল উত্তরের বিশ্লেষণ দেখুন', 'View Answer Analysis')}
                    </button>

                    {selectedExamId === exam.id && breakdownQs.length > 0 && (
                      <div className="space-y-3 pt-2 border-t border-[#202824]/10 dark:border-white/10">
                        {breakdownQs.map((q, idx) => {
                          const userAns = att.answers[q.id];
                          const isCorrect = userAns === q.correctIndex;
                          return (
                            <div key={q.id} className="p-4 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] space-y-1.5 text-sm">
                              <div className="flex items-start justify-between gap-2">
                                <p className="font-medium">
                                  {idx + 1}. {q.questionText}
                                </p>
                                {isCorrect ? (
                                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    {t('সঠিক', 'Correct')}
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 dark:text-red-400 shrink-0">
                                    <XCircle className="w-3.5 h-3.5" />
                                    {t('ভুল', 'Wrong')}
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-[#202824]/70 dark:text-[#F2EFE9]/70">
                                {t('সঠিক উত্তর', 'Correct Answer')}: {q.options[q.correctIndex]}
                                {userAns !== undefined && !isCorrect
                                  ? ` · ${t('আপনার উত্তর', 'Your Answer')}: ${q.options[userAns]}`
                                  : ''}
                              </p>
                              {q.explanation && (
                                <div className="text-xs text-[#202824]/75 dark:text-[#F2EFE9]/75 space-y-1">
                                  <p>{q.explanation}</p>
                                  {q.wrongOptionReasons && Object.keys(q.wrongOptionReasons).length > 0 && (
                                    <ul className="space-y-0.5 text-[11px] opacity-80">
                                      {Object.entries(q.wrongOptionReasons).map(([optIdxStr, reason]) => {
                                        const idxNum = Number(optIdxStr);
                                        if (!reason || idxNum === q.correctIndex) return null;
                                        return (
                                          <li key={optIdxStr}>
                                            <strong>{['ক', 'খ', 'গ', 'ঘ'][idxNum] || optIdxStr}:</strong> {reason}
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
                                    questionText: q.questionText,
                                    options: q.options,
                                    correctAnswer: q.options[q.correctIndex],
                                    selectedAnswer:
                                      userAns !== undefined ? q.options[userAns] : undefined,
                                    subject: exam.title,
                                    contextType: 'mcq',
                                  })
                                }
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline pt-1"
                              >
                                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>{t('AI দিয়ে বুঝুন', 'Explain with AI')}</span>
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
      <AskAiModal payload={askAiPayload} onClose={() => setAskAiPayload(null)} />
    </StudentLayout>
  );
}
