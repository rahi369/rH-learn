import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark as BookmarkIcon,
  CheckCircle2,
  Flame,
  Loader2,
  RotateCcw,
  Sparkles,
  Timer,
  XCircle,
  Zap,
} from 'lucide-react';
import { StudentLayout } from '../../components/StudentLayout';
import { AskAiContextPayload, AskAiModal } from '../../components/AskAiModal';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { postAiJson } from '../../services/aiClient';
import { ALL_CLASS_OPTIONS } from '../../data/schoolCurriculumPack';
import {
  fetchChapters,
  fetchLeaderboard,
  fetchMcqQuestions,
  fetchSubjects,
  fetchUserBookmarks,
  logSecurityEvent,
  saveCustomExamResult,
  toggleBookmark,
} from '../../services/firestoreService';
import {
  academicYearToClassId,
  isJuniorClass,
  matchesStudentClassAndGroup,
} from '../../services/studyExtrasService';
import { Chapter, DifficultyLevel, HscGroupId, LeaderboardProfile, McqQuestion, Subject } from '../../types';

export function RapidPracticePage() {
  const { t, lang } = useLanguage();
  const { firebaseUser, profile } = useAuth();

  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [bankQuestions, setBankQuestions] = useState<McqQuestion[]>([]);
  const [cohortProfiles, setCohortProfiles] = useState<LeaderboardProfile[]>([]);
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(new Set());

  const [classFilter, setClassFilter] = useState<string>('all');
  const [groupFilter, setGroupFilter] = useState<HscGroupId | 'all'>('all');
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [selectedChapter, setSelectedChapter] = useState<string>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyLevel | 'all'>('all');
  const [timerEnabled, setTimerEnabled] = useState<boolean>(true);
  const [questionCount, setQuestionCount] = useState<number>(10);

  const [deck, setDeck] = useState<McqQuestion[]>([]);
  const [idx, setIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(20);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [sessionDone, setSessionDone] = useState(false);
  const [startedAtMs, setStartedAtMs] = useState<number>(Date.now());
  const [earnedXp, setEarnedXp] = useState(0);
  const [verifiedRankText, setVerifiedRankText] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [generatingAi, setGeneratingAi] = useState(false);
  const [aiTopic, setAiTopic] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [askAiPayload, setAskAiPayload] = useState<AskAiContextPayload | null>(null);

  const lockedClassId = useMemo(
    () => (profile ? profile.classId || academicYearToClassId(profile.academicYear) : 'all'),
    [profile]
  );
  const lockedGroupId = useMemo<HscGroupId | 'all'>(() => {
    if (!profile) return 'all';
    if (isJuniorClass(lockedClassId)) return 'general';
    return profile.groupId || 'science';
  }, [profile, lockedClassId]);

  const effectiveClassId = profile ? lockedClassId : classFilter;
  const effectiveGroupId = profile ? lockedGroupId : groupFilter;

  const visibleSubjects = useMemo(
    () =>
      subjects.filter((s) =>
        matchesStudentClassAndGroup(
          s,
          effectiveClassId,
          effectiveGroupId,
          !profile && effectiveClassId === 'all'
        )
      ),
    [subjects, effectiveClassId, effectiveGroupId, profile]
  );

  const visibleSubjectIdSet = useMemo(
    () => new Set(visibleSubjects.map((s) => s.id)),
    [visibleSubjects]
  );

  useEffect(() => {
    if (profile) {
      setClassFilter(lockedClassId);
      setGroupFilter(lockedGroupId);
    }
  }, [profile, lockedClassId, lockedGroupId]);

  useEffect(() => {
    if (selectedSubject !== 'all' && visibleSubjects.length > 0 && !visibleSubjectIdSet.has(selectedSubject)) {
      setSelectedSubject('all');
      setSelectedChapter('all');
    }
  }, [selectedSubject, visibleSubjects.length, visibleSubjectIdSet]);

  useEffect(() => {
    let active = true;
    async function loadInit() {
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
          const bms = await fetchUserBookmarks(firebaseUser.uid);
          if (active) {
            setBookmarkedIds(new Set(bms.filter((b) => b.questionType === 'mcq').map((b) => b.questionId)));
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadInit();
    return () => {
      active = false;
    };
  }, [firebaseUser]);

  useEffect(() => {
    let active = true;
    async function loadPool() {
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
    void loadPool();
    return () => {
      active = false;
    };
  }, [selectedSubject]);

  const activeQuestion = deck[idx];

  // 20-second rapid countdown per question
  useEffect(() => {
    if (!timerEnabled || deck.length === 0 || sessionDone || selectedOpt !== null) return;
    if (secondsLeft <= 0) {
      setSelectedOpt(-1); // Timed out
      setCombo(0);
      setWrongCount((w) => w + 1);
      return;
    }
    const timer = window.setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [timerEnabled, deck.length, sessionDone, selectedOpt, secondsLeft]);

  const scopedChapters = useMemo(
    () => chapters.filter((c) => visibleSubjectIdSet.has(c.subjectId)),
    [chapters, visibleSubjectIdSet]
  );

  const matchedPool = useMemo(() => {
    return bankQuestions.filter((q) => {
      if (!visibleSubjectIdSet.has(q.subjectId)) return false;
      if (selectedSubject !== 'all' && q.subjectId !== selectedSubject) return false;
      if (selectedChapter !== 'all' && q.chapterId !== selectedChapter) return false;
      if (difficultyFilter !== 'all' && q.difficulty !== difficultyFilter) return false;
      return true;
    });
  }, [bankQuestions, visibleSubjectIdSet, selectedSubject, selectedChapter, difficultyFilter]);

  const startBankRapid = () => {
    setErrorMsg(null);
    if (matchedPool.length === 0) {
      setErrorMsg(
        t(
          'এই অধ্যায়ে পর্যাপ্ত সংরক্ষিত প্রশ্ন নেই — নিচে "AI দিয়ে নতুন র‍্যাপিড সেট তৈরি করুন" বাটন চাপুন!',
          'No stored questions in this filter — generate unlimited fresh questions with AI below!'
        )
      );
      return;
    }
    const target = Math.max(1, Math.min(questionCount, matchedPool.length));
    const shuffled = [...matchedPool].sort(() => Math.random() - 0.5).slice(0, target);
    launchDeck(shuffled);
  };

  const startAiRapid = async () => {
    setErrorMsg(null);
    setGeneratingAi(true);
    try {
      const subjObj = subjects.find((s) => s.id === selectedSubject);
      const classContext = profile?.academicYear || 'NCTB Class 6-12';
      const subjName = subjObj
        ? `${subjObj.nameBn} (${subjObj.nameEn}) — ${classContext}`
        : aiTopic.trim()
        ? `${aiTopic.trim()} (${classContext})`
        : `${classContext} ${effectiveGroupId !== 'all' ? effectiveGroupId : ''} NCTB Core Subjects`;
      const chapObj = scopedChapters.find((c) => c.id === selectedChapter);
      const chapName = aiTopic.trim() || (chapObj ? `${chapObj.titleBn} (${chapObj.titleEn})` : '');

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
        difficulty: 'mixed',
        count: Math.min(10, Math.max(3, questionCount)),
        language: lang,
      });
      const nowIso = new Date().toISOString();
      const generatedDeck: McqQuestion[] = (data.questions || []).map((item, i) => ({
        id: `ai-rapid-${Date.now()}-${i}`,
        questionText: item.questionText,
        options: item.options,
        correctIndex: item.correctIndex,
        explanation: item.explanation,
        subjectId:
          selectedSubject === 'all' ? visibleSubjects[0]?.id || 'ict-hsc' : selectedSubject,
        chapterId: selectedChapter === 'all' ? '' : selectedChapter,
        difficulty: item.difficulty || 'medium',
        source: 'RH Learn AI Rapid Generator',
        verificationStatus: 'verified',
        isPublished: true,
        createdAt: nowIso,
        updatedAt: nowIso,
      }));
      launchDeck(generatedDeck);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : t('নেটওয়ার্ক ত্রুটি হয়েছে। আবার চেষ্টা করুন।', 'Network error. Try again.')
      );
    } finally {
      setGeneratingAi(false);
    }
  };

  const launchDeck = (items: McqQuestion[]) => {
    setDeck(items);
    setIdx(0);
    setSelectedOpt(null);
    setSecondsLeft(20);
    setCombo(0);
    setBestCombo(0);
    setCorrectCount(0);
    setWrongCount(0);
    setEarnedXp(0);
    setSessionDone(false);
    setStartedAtMs(Date.now());
  };

  const handleChooseOption = (optIdx: number) => {
    if (!activeQuestion || selectedOpt !== null) return;
    setSelectedOpt(optIdx);
    if (optIdx === activeQuestion.correctIndex) {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setBestCombo((b) => Math.max(b, nextCombo));
      setCorrectCount((c) => c + 1);
      setEarnedXp((xp) => xp + 10 + Math.min(10, nextCombo * 2));
    } else {
      setCombo(0);
      setWrongCount((w) => w + 1);
      setEarnedXp((xp) => xp + 2);
    }
  };

  const handleNext = async () => {
    if (idx < deck.length - 1) {
      setIdx((i) => i + 1);
      setSelectedOpt(null);
      setSecondsLeft(20);
      return;
    }

    setSessionDone(true);
    setVerifiedRankText(null);
    const elapsed = Math.max(1, Math.round((Date.now() - startedAtMs) / 1000));
    const unansweredCount = Math.max(0, deck.length - correctCount - wrongCount);
    let finalXp = earnedXp + (correctCount === deck.length ? 20 : 5);

    try {
      const [scoreRes, rankRes] = await Promise.all([
        fetch('/api/score/calculate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            totalQuestions: Math.max(1, deck.length),
            correctCount,
            wrongCount,
            unansweredCount,
            negativeMarkingPerWrong: 0,
            durationSeconds: elapsed,
            mode: 'rapid',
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
        if (typeof scoreRes.xpEarned === 'number') {
          finalXp = Math.max(finalXp, scoreRes.xpEarned);
        }
        if (scoreRes.flagged && firebaseUser) {
          void logSecurityEvent({
            userId: firebaseUser.uid,
            eventType: 'rapid_implausible_speed',
            severity: 'medium',
            details: `Rapid drill (${deck.length}Q in ${elapsed}s) flagged by server.`,
          });
        }
      }
      if (rankRes && typeof rankRes.userRank === 'number') {
        setVerifiedRankText(
          `#${rankRes.userRank}/${rankRes.totalParticipants} (${rankRes.tier || 'Scholar'})`
        );
      }
    } catch {
      // Fallback gracefully when offline
    }

    setEarnedXp(finalXp);
    if (firebaseUser && deck.length > 0) {
      try {
        await saveCustomExamResult({
          userId: firebaseUser.uid,
          title: t('দ্রুত প্র্যাকটিস ড্রিল', 'Rapid Practice Drill'),
          subjectId: selectedSubject === 'all' ? deck[0].subjectId : selectedSubject,
          sourceMode: 'rapid',
          totalQuestions: deck.length,
          correctCount,
          wrongCount,
          unansweredCount,
          negativeMarkingPerWrong: 0,
          score: correctCount,
          durationSeconds: elapsed,
          xpEarned: finalXp,
        });
      } catch (err) {
        console.error('Failed to record rapid practice:', err);
      }
    }
  };

  const handleBookmark = async (q: McqQuestion) => {
    if (!firebaseUser || q.id.startsWith('ai-rapid-')) return;
    const saved = await toggleBookmark({
      userId: firebaseUser.uid,
      questionId: q.id,
      questionType: 'mcq',
      subjectId: q.subjectId,
      chapterId: q.chapterId,
    });
    setBookmarkedIds((prev) => {
      const next = new Set(prev);
      if (saved) next.add(q.id);
      else next.delete(q.id);
      return next;
    });
  };

  return (
    <StudentLayout
      title={t('দ্রুত প্র্যাকটিস (Rapid Practice)', 'Rapid Practice Drill')}
      subtitle={t('কম সময়ে দ্রুত MCQ চর্চা, কম্বো স্ট্রিক ও XP অর্জন — সম্পূর্ণ বিনামূল্যে', 'Fast-paced timed MCQ drills, combo streaks, and instant AI explanations')}
    >
      <div className="space-y-6">
        {/* Configuration Panel */}
        {deck.length === 0 || sessionDone ? (
          <section className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-5">
            {sessionDone && (
              <div className="p-5 rounded-xl bg-[#F7F5F0] dark:bg-[#101714] border border-[#203A32]/20 dark:border-[#D8B878]/30 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-display text-lg font-bold">
                    {t('র‍্যাপিড সেশন সম্পন্ন!', 'Rapid Session Complete!')}
                  </h2>
                  <span className="font-mono text-sm font-semibold text-[#203A32] dark:text-[#D8B878] tabular-nums">
                    +{earnedXp} XP · {t('সর্বোচ্চ কম্বো', 'Best Combo')}: {bestCombo}
                    {verifiedRankText ? ` · ${verifiedRankText}` : ''}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="p-3 rounded-lg bg-[#FFFFFF] dark:bg-[#17211D]">
                    <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65">{t('সঠিক', 'Correct')}</p>
                    <p className="font-mono text-xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                      {correctCount}
                    </p>
                  </div>
                  <div className="p-3 rounded-lg bg-[#FFFFFF] dark:bg-[#17211D]">
                    <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65">{t('ভুল / সময় শেষ', 'Wrong')}</p>
                    <p className="font-mono text-xl font-bold text-red-700 dark:text-red-400 tabular-nums">
                      {wrongCount}
                    </p>
                  </div>
                  <div className="p-3 rounded-lg bg-[#FFFFFF] dark:bg-[#17211D]">
                    <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65">{t('সঠিকতা', 'Accuracy')}</p>
                    <p className="font-mono text-xl font-bold tabular-nums">
                      {deck.length > 0 ? Math.round((correctCount / deck.length) * 100) : 0}%
                    </p>
                  </div>
                </div>
              </div>
            )}

            {profile ? (
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#202824]/10 dark:border-white/10">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="px-2.5 py-1 rounded-md bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] font-semibold">
                    {profile.academicYear}
                  </span>
                  <span className="px-2.5 py-1 rounded-md bg-[#F7F5F0] dark:bg-[#101714] border border-[#202824]/10 dark:border-white/10 font-medium capitalize">
                    {lockedGroupId === 'general'
                      ? t('সাধারণ (৬ষ্ঠ–৮ম)', 'General (6–8)')
                      : lockedGroupId === 'science'
                      ? t('বিজ্ঞান', 'Science')
                      : lockedGroupId === 'humanities'
                      ? t('মানবিক', 'Humanities')
                      : t('ব্যবসায় শিক্ষা', 'Business Studies')}
                  </span>
                </div>
                <Link
                  to="/profile"
                  className="text-xs font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline"
                >
                  {t('শ্রেণি/বিভাগ পরিবর্তন', 'Update Class/Group')}
                </Link>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={classFilter}
                  onChange={(e) => {
                    const val = e.target.value;
                    setClassFilter(val);
                    if (isJuniorClass(val)) setGroupFilter('general');
                    else if (groupFilter === 'general') setGroupFilter('all');
                    setSelectedSubject('all');
                  }}
                  aria-label={t('শ্রেণি নির্বাচন', 'Class Level')}
                  className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-xs font-medium"
                >
                  <option value="all">{t('সকল শ্রেণি (৬ষ্ঠ–১২শ)', 'All Classes (6–12)')}</option>
                  {ALL_CLASS_OPTIONS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {lang === 'bn' ? c.nameBn : c.nameEn}
                    </option>
                  ))}
                </select>

                <select
                  value={groupFilter}
                  onChange={(e) => {
                    setGroupFilter(e.target.value as HscGroupId | 'all');
                    setSelectedSubject('all');
                  }}
                  aria-label={t('বিভাগ', 'Group')}
                  className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-xs font-medium"
                >
                  <option value="all">{t('সব বিভাগ', 'All Groups')}</option>
                  <option value="general">{t('সাধারণ (৬–৮)', 'General (6–8)')}</option>
                  <option value="science">{t('বিজ্ঞান', 'Science')}</option>
                  <option value="humanities">{t('মানবিক', 'Humanities')}</option>
                  <option value="business-studies">{t('ব্যবসায়', 'Business')}</option>
                </select>
              </div>
            )}

            {/* Subject Quick-Pick Chips */}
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

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <select
                value={selectedSubject}
                onChange={(e) => {
                  setSelectedSubject(e.target.value);
                  setSelectedChapter('all');
                }}
                aria-label={t('বিষয়', 'Subject')}
                className="px-3 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
              >
                <option value="all">{t('সকল বিষয় (মিশ্র)', 'All Subjects (Mixed)')}</option>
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
                {scopedChapters.map((c) => (
                  <option key={c.id} value={c.id}>
                    {lang === 'bn' ? c.titleBn : c.titleEn}
                  </option>
                ))}
              </select>

              <select
                value={difficultyFilter}
                onChange={(e) => setDifficultyFilter(e.target.value as DifficultyLevel | 'all')}
                aria-label={t('কঠিন্য স্তর', 'Difficulty')}
                className="px-3 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
              >
                <option value="all">{t('সকল কঠিন্য স্তর', 'All Difficulties')}</option>
                <option value="easy">{t('সহজ (Easy)', 'Easy')}</option>
                <option value="medium">{t('মধ্যম (Medium)', 'Medium')}</option>
                <option value="hard">{t('উচ্চতর / বহুপদী (Hard)', 'Hard')}</option>
              </select>

              <button
                type="button"
                onClick={() => setTimerEnabled((prev) => !prev)}
                className={`inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border text-sm font-medium ${
                  timerEnabled
                    ? 'border-[#203A32] bg-[#203A32]/10 text-[#203A32] dark:border-[#D8B878] dark:bg-[#D8B878]/15 dark:text-[#D8B878]'
                    : 'border-[#202824]/15 dark:border-white/15'
                }`}
              >
                <Timer className="w-4 h-4" aria-hidden="true" />
                <span>{timerEnabled ? t('২০ সে. টাইমার: চালু', '20s Timer: ON') : t('টাইমার: বন্ধ', 'Timer: OFF')}</span>
              </button>
            </div>

            <div className="rounded-lg border border-[#202824]/10 dark:border-white/10 bg-[#F7F5F0]/70 dark:bg-[#101714]/70 p-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-[#202824]/75 dark:text-[#F2EFE9]/75">
                  {t('প্রশ্ন সংখ্যা:', 'Question Count:')}
                </span>
                <div className="inline-flex items-center rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#FFFFFF] dark:bg-[#17211D]">
                  <button
                    type="button"
                    onClick={() => setQuestionCount((c) => Math.max(5, c - 5))}
                    className="px-2.5 py-1.5 text-xs font-bold hover:bg-[#202824]/5 dark:hover:bg-white/10"
                    aria-label={t('কমান', 'Decrease')}
                  >
                    −
                  </button>
                  <input
                    type="number"
                    min={1}
                    max={Math.max(100, matchedPool.length)}
                    value={questionCount}
                    onChange={(e) => {
                      const v = parseInt(e.target.value, 10);
                      if (!Number.isNaN(v)) setQuestionCount(Math.max(1, Math.min(200, v)));
                    }}
                    aria-label={t('প্রশ্ন সংখ্যা ইনপুট', 'Custom question count')}
                    className="w-14 text-center font-mono text-xs font-bold bg-transparent py-1.5 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setQuestionCount((c) => Math.min(Math.max(100, matchedPool.length), c + 5))
                    }
                    className="px-2.5 py-1.5 text-xs font-bold hover:bg-[#202824]/5 dark:hover:bg-white/10"
                    aria-label={t('বাড়ান', 'Increase')}
                  >
                    +
                  </button>
                </div>
                {[5, 10, 15, 20, 25, 30, 50].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setQuestionCount(preset)}
                    className={`px-2.5 py-1 rounded text-xs font-mono border transition-colors ${
                      questionCount === preset
                        ? 'bg-[#203A32] text-white border-[#203A32] dark:bg-[#D8B878] dark:text-[#101714] dark:border-[#D8B878]'
                        : 'bg-[#FFFFFF] dark:bg-[#17211D] border-[#202824]/10 dark:border-white/10'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
              <span className="font-mono text-xs font-semibold text-[#315B4D] dark:text-[#D8B878]">
                {t(`প্রশ্নব্যাংক পুল: ${matchedPool.length}টি MCQ`, `Bank Pool: ${matchedPool.length} MCQs`)}
              </span>
            </div>

            <div className="space-y-2">
              <label htmlFor="rapid-ai-topic" className="block text-xs font-medium text-[#202824]/70 dark:text-[#F2EFE9]/70">
                {t('ঐচ্ছিক টপিক (AI র‍্যাপিড সেটের জন্য)', 'Optional specific topic (for AI Unlimited Rapid Set)')}
              </label>
              <input
                id="rapid-ai-topic"
                type="text"
                value={aiTopic}
                onChange={(e) => setAiTopic(e.target.value)}
                placeholder={t('যেমন: লজিক গেইট, তাপগতিবিদ্যা, জৈব রসায়ন, হিসাব সমীকরণ...', 'e.g., Logic Gates, Thermodynamics, Organic Chemistry...')}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
              />
            </div>

            {errorMsg && (
              <p className="text-xs text-red-700 dark:text-red-300 bg-red-500/10 border border-red-500/20 rounded-lg p-3">
                {errorMsg}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={loading || generatingAi}
                onClick={startBankRapid}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-sm font-semibold min-h-[42px] disabled:opacity-50"
              >
                <Zap className="w-4 h-4" aria-hidden="true" />
                <span>{t('প্রশ্নব্যাংক র‍্যাপিড শুরু করুন', 'Start Bank Rapid Drill')}</span>
              </button>

              <button
                type="button"
                disabled={generatingAi}
                onClick={startAiRapid}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[#203A32]/30 dark:border-[#D8B878]/40 text-[#203A32] dark:text-[#D8B878] text-sm font-semibold min-h-[42px] hover:bg-[#203A32]/5 dark:hover:bg-[#D8B878]/10 disabled:opacity-50"
              >
                {generatingAi ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                )}
                <span>
                  {generatingAi
                    ? t('AI প্রশ্ন তৈরি হচ্ছে...', 'Generating AI Questions...')
                    : t('AI দিয়ে নতুন র‍্যাপিড সেট তৈরি করুন', 'Generate Unlimited AI Rapid Set')}
                </span>
              </button>
            </div>
          </section>
        ) : activeQuestion ? (
          <section className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-5">
            {/* Live HUD */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#202824]/10 dark:border-white/10 pb-3">
              <div className="flex items-center gap-3 text-xs font-mono tabular-nums">
                <span>
                  {idx + 1} / {deck.length}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-[#315B4D] dark:text-[#D8B878] font-semibold">
                  <Flame className="w-3.5 h-3.5" aria-hidden="true" />
                  {t('কম্বো', 'Combo')} x{combo}
                </span>
                <span aria-hidden="true">·</span>
                <span>+{earnedXp} XP</span>
              </div>

              <div className="flex items-center gap-2">
                {timerEnabled && (
                  <span
                    className={`font-mono text-sm font-bold tabular-nums px-2.5 py-1 rounded-md border ${
                      secondsLeft <= 5
                        ? 'border-red-600/40 text-red-700 dark:text-red-400'
                        : 'border-[#202824]/15 dark:border-white/15'
                    }`}
                  >
                    {secondsLeft}s
                  </span>
                )}
                {!activeQuestion.id.startsWith('ai-rapid-') && (
                  <button
                    type="button"
                    onClick={() => handleBookmark(activeQuestion)}
                    aria-label={t('বুকমার্ক', 'Bookmark')}
                    className={`p-2 rounded-lg border ${
                      bookmarkedIds.has(activeQuestion.id)
                        ? 'border-[#203A32] bg-[#203A32] text-white dark:border-[#D8B878] dark:bg-[#D8B878] dark:text-[#101714]'
                        : 'border-[#202824]/15 dark:border-white/15'
                    }`}
                  >
                    <BookmarkIcon className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            <h2 className="font-display text-base sm:text-lg font-semibold leading-relaxed">
              {activeQuestion.questionText}
            </h2>

            <div className="space-y-2.5">
              {activeQuestion.options.map((opt, optIdx) => {
                const answered = selectedOpt !== null;
                const isSelected = selectedOpt === optIdx;
                const isCorrect = optIdx === activeQuestion.correctIndex;
                let style =
                  'border-[#202824]/15 dark:border-white/15 hover:border-[#203A32]/50 dark:hover:border-[#D8B878]/50';
                if (answered) {
                  if (isCorrect) style = 'border-emerald-700 bg-emerald-700/10';
                  else if (isSelected) style = 'border-red-700 bg-red-700/10';
                }

                return (
                  <button
                    key={optIdx}
                    type="button"
                    disabled={answered}
                    onClick={() => handleChooseOption(optIdx)}
                    className={`w-full text-left p-3.5 rounded-lg border transition-colors flex items-center justify-between gap-3 min-h-[48px] text-sm ${style}`}
                  >
                    <span>
                      <span className="font-mono font-semibold mr-2">
                        {['ক.', 'খ.', 'গ.', 'ঘ.'][optIdx]}
                      </span>
                      {opt}
                    </span>
                    {answered && isCorrect && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                    )}
                    {answered && isSelected && !isCorrect && (
                      <XCircle className="w-4 h-4 text-red-700 dark:text-red-400 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {selectedOpt !== null && (
              <div className="rounded-lg border border-[#202824]/10 dark:border-white/10 bg-[#F7F5F0] dark:bg-[#101714] p-4 space-y-3">
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-[#315B4D] dark:text-[#D8B878]">
                    {selectedOpt === -1
                      ? t('সময় শেষ! সঠিক উত্তর ও ব্যাখ্যা:', "Time's up! Answer & Explanation:")
                      : t('ব্যাখ্যা', 'Explanation')}
                  </p>
                  <p className="text-sm leading-relaxed">{activeQuestion.explanation}</p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#202824]/10 dark:border-white/10">
                  <button
                    type="button"
                    onClick={() =>
                      setAskAiPayload({
                        questionText: activeQuestion.questionText,
                        options: activeQuestion.options,
                        correctAnswer: activeQuestion.options[activeQuestion.correctIndex],
                        selectedAnswer:
                          selectedOpt >= 0 ? activeQuestion.options[selectedOpt] : undefined,
                        subject:
                          subjects.find((s) => s.id === activeQuestion.subjectId)?.nameEn ||
                          'HSC',
                        contextType: 'mcq',
                      })
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline"
                  >
                    <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t('AI দিয়ে বিস্তারিত বুঝুন', 'Explain Step-by-Step with AI')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleNext}
                    className="px-4 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold min-h-[38px]"
                  >
                    {idx < deck.length - 1
                      ? t('পরবর্তী প্রশ্ন', 'Next Question')
                      : t('ফলাফল দেখুন', 'Finish Drill')}
                  </button>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pt-2 text-xs text-[#202824]/60 dark:text-[#F2EFE9]/60">
              <button
                type="button"
                onClick={() => setDeck([])}
                className="inline-flex items-center gap-1 hover:underline"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t('সেট পরিবর্তন করুন', 'Change Settings')}</span>
              </button>
              <Link to="/leaderboard" className="hover:underline">
                {t('লিডারবোর্ড দেখুন', 'View Leaderboard')}
              </Link>
            </div>
          </section>
        ) : null}
      </div>

      <AskAiModal payload={askAiPayload} onClose={() => setAskAiPayload(null)} />
    </StudentLayout>
  );
}
