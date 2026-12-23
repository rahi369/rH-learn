import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookMarked,
  BookOpen,
  CalendarDays,
  Check,
  CheckSquare,
  Clock,
  Download,
  Flame,
  GraduationCap,
  HelpCircle,
  Landmark,
  Layers,
  LifeBuoy,
  Megaphone,
  SlidersHorizontal,
  Sparkles,
  Swords,
  Target,
  TrendingUp,
  Trophy,
  UserCheck,
  Users,
  Video,
  Zap,
} from 'lucide-react';
import { StudentLayout } from '../../components/StudentLayout';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import {
  checkInDailyAttendance,
  fetchAppSettings,
  fetchAttendanceLogs,
  fetchCustomExamResults,
  fetchExams,
  fetchMyLeaderboardProfile,
  fetchNotices,
  fetchOrInitDailyTask,
  fetchPracticeSessions,
  fetchSubjectProgress,
  fetchSubjects,
  fetchUserExamAttempts,
  generateOrSyncParentLink,
  SubjectProgressRecord,
} from '../../services/firestoreService';
import {
  getLast7DaysActivity,
  getMissedDaysCount,
  getTodayUtcIso,
  syncDailyStreakAndNotifications,
} from '../../services/streakNotificationService';
import {
  academicYearToClassId,
  classIdToAcademicYear,
  getExtrasState,
  matchesStudentClassAndGroup,
} from '../../services/studyExtrasService';
import {
  enqueueOfflineAction,
  listCachedOfflineClassIds,
} from '../../services/offlineSyncService';
import { ALL_CLASS_OPTIONS } from '../../data/schoolCurriculumPack';
import { getStudentLevelInfo } from '../../utils/badges';
import {
  AppSettings,
  AttendanceLog,
  CustomExamRecord,
  DailyTaskLog,
  Exam,
  ExamAttempt,
  LeaderboardProfile,
  Notice,
  PracticeSession,
  Subject,
} from '../../types';

export function DashboardPage() {
  const { t, lang } = useLanguage();
  const { firebaseUser, profile, authReady } = useAuth();
  const [loading, setLoading] = useState(true);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [sessions, setSessions] = useState<PracticeSession[]>([]);
  const [customExams, setCustomExams] = useState<CustomExamRecord[]>([]);
  const [attempts, setAttempts] = useState<ExamAttempt[]>([]);
  const [progress, setProgress] = useState<SubjectProgressRecord[]>([]);
  const [lbProfile, setLbProfile] = useState<LeaderboardProfile | null>(null);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [upcomingExams, setUpcomingExams] = useState<Exam[]>([]);
  const [appSettings, setAppSettings] = useState<AppSettings | null>(null);
  const [dailyTask, setDailyTask] = useState<DailyTaskLog | null>(null);
  const [attendanceLogs, setAttendanceLogs] = useState<AttendanceLog[]>([]);
  const [checkingIn, setCheckingIn] = useState(false);
  const [checkInStatus, setCheckInStatus] = useState<string | null>(null);

  const studentClassId = academicYearToClassId(profile?.classId || profile?.academicYear);
  const studentClassMeta = ALL_CLASS_OPTIONS.find((c) => c.id === studentClassId);
  const cachedClassIds = useMemo(() => listCachedOfflineClassIds(), []);

  useEffect(() => {
    if (!authReady) return;
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const [subjList, noticeList, globalSettings, examList] = await Promise.all([
          fetchSubjects(false),
          fetchNotices(false),
          fetchAppSettings().catch(() => null),
          fetchExams(false).catch(() => []),
        ]);
        if (!active) return;
        setSubjects(subjList);
        setNotices(noticeList.slice(0, 4));
        setAppSettings(globalSettings);
        setUpcomingExams(examList);

        if (firebaseUser) {
          const [sess, exAttempts, prog, lb, customHist, dTask, attLogs] = await Promise.all([
            fetchPracticeSessions(firebaseUser.uid),
            fetchUserExamAttempts(firebaseUser.uid),
            fetchSubjectProgress(firebaseUser.uid),
            fetchMyLeaderboardProfile(firebaseUser.uid).catch(() => null),
            fetchCustomExamResults(firebaseUser.uid).catch(() => []),
            fetchOrInitDailyTask(firebaseUser.uid).catch(() => null),
            fetchAttendanceLogs(firebaseUser.uid).catch(() => []),
          ]);
          if (!active) return;
          setSessions(sess);
          const submitted = exAttempts.filter((a) => a.status === 'submitted');
          setAttempts(submitted);
          setProgress(prog);
          setLbProfile(lb);
          setCustomExams(customHist);
          setDailyTask(dTask);
          setAttendanceLogs(attLogs);
          void syncDailyStreakAndNotifications(firebaseUser.uid, profile?.fullName);

          if (profile?.parentLinkCode && profile.accountRole !== 'parent') {
            const solvedCount = lb?.totalSolved ?? prog.reduce((a, p) => a + p.totalAttempted, 0);
            const correctCount = lb?.totalCorrect ?? prog.reduce((a, p) => a + p.totalCorrect, 0);
            const effectiveClass =
              studentClassId === 'all' ? 'hsc-1st' : studentClassId;
            const summaryLine =
              customHist[0]
                ? `${customHist[0].title}: ${customHist[0].correctCount}/${customHist[0].totalQuestions}`
                : submitted[0]
                ? `Model Test Score: ${submitted[0].score ?? 0}`
                : 'Active daily practice';
            void generateOrSyncParentLink({
              studentUid: firebaseUser.uid,
              studentName: profile.fullName,
              linkCode: profile.parentLinkCode,
              classId: effectiveClass,
              groupId: profile.groupId || 'general',
              academicYear: profile.academicYear || classIdToAcademicYear(effectiveClass),
              streakDays: lb?.streakDays ?? 0,
              xp: lb?.xp ?? 0,
              totalSolved: solvedCount,
              totalCorrect: correctCount,
              attendanceDays: attLogs.length,
              recentScoresSummary: summaryLine,
            });
          }
        }
      } catch (err) {
        console.error('Dashboard load error:', err);
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [authReady, firebaseUser, profile?.accountRole, profile?.academicYear, profile?.fullName, profile?.groupId, profile?.parentLinkCode, studentClassId]);

  const totalAttempted =
    progress.reduce((acc, p) => acc + p.totalAttempted, 0) +
    customExams.reduce((acc, c) => acc + c.correctCount + c.wrongCount, 0);
  const totalCorrect =
    progress.reduce((acc, p) => acc + p.totalCorrect, 0) +
    customExams.reduce((acc, c) => acc + c.correctCount, 0);
  const accuracyPct = totalAttempted > 0 ? Math.round((totalCorrect / totalAttempted) * 100) : 0;

  const [showAllClassSubjects, setShowAllClassSubjects] = useState(false);

  const classAndGroupSubjects = subjects.filter((s) =>
    matchesStudentClassAndGroup(
      s,
      studentClassId,
      profile?.groupId || 'all',
      studentClassId === 'all'
    )
  );
  const baseClassSubjects =
    profile?.selectedSubjectIds && profile.selectedSubjectIds.length > 0
      ? classAndGroupSubjects.filter((s) => profile.selectedSubjectIds.includes(s.id))
      : classAndGroupSubjects;
  const effectiveClassSubjects =
    baseClassSubjects.length > 0 ? baseClassSubjects : classAndGroupSubjects;
  const displaySubjects = showAllClassSubjects
    ? effectiveClassSubjects
    : effectiveClassSubjects.slice(0, 8);

  const visibleExamSubjectIds = new Set(classAndGroupSubjects.map((s) => s.id));
  const filteredUpcomingExams = upcomingExams
    .filter((ex) => visibleExamSubjectIds.has(ex.subjectId))
    .slice(0, 3);

  const lastSession = sessions[0];
  const lastSubject = lastSession
    ? subjects.find((s) => s.id === lastSession.subjectId)
    : undefined;

  const weekActivity = getLast7DaysActivity(lbProfile?.activeDates || []);
  const todayIso = getTodayUtcIso();
  const practicedToday = lbProfile?.lastPracticeDate === todayIso;
  const checkedInToday = attendanceLogs.some((a) => a.dateKey === todayIso);
  const missedDays = getMissedDaysCount(lbProfile?.lastPracticeDate);
  const levelInfo = getStudentLevelInfo(lbProfile?.xp ?? 0);

  const extras = getExtrasState(firebaseUser?.uid);
  const daysToTargetExam = useMemo(() => {
    const targetMs = new Date(extras.targetExamDate).getTime();
    if (Number.isNaN(targetMs)) return null;
    const diff = Math.ceil((targetMs - Date.now()) / 86_400_000);
    return Math.max(0, diff);
  }, [extras.targetExamDate]);

  const weakSubjectStats = useMemo(() => {
    return progress
      .filter((p) => p.totalAttempted >= 3)
      .map((p) => {
        const sub = subjects.find((s) => s.id === p.subjectId);
        const acc = Math.round((p.totalCorrect / p.totalAttempted) * 100);
        return {
          subjectId: p.subjectId,
          title: sub ? (lang === 'bn' ? sub.nameBn : sub.nameEn) : p.subjectId,
          acc,
          wrongCount: p.wrongQuestionIds.length,
        };
      })
      .filter((item) => item.acc < 70 || item.wrongCount > 0)
      .sort((a, b) => a.acc - b.acc)
      .slice(0, 3);
  }, [progress, subjects, lang]);

  const totalWrongQueued = useMemo(
    () => Array.from(new Set(progress.flatMap((p) => p.wrongQuestionIds))).length,
    [progress]
  );

  const dueSpacedFlashcardsCount = useMemo(() => {
    const now = Date.now();
    return Object.values(extras.sm2Cards).filter((r) => new Date(r.nextReviewIso).getTime() <= now).length;
  }, [extras.sm2Cards]);

  const handleDailyCheckIn = async () => {
    if (!firebaseUser || checkedInToday || checkingIn) return;
    setCheckingIn(true);
    setCheckInStatus(null);
    const effectiveClass = studentClassId === 'all' ? 'hsc-1st' : studentClassId;
    try {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        enqueueOfflineAction('attendance_checkin', {
          userId: firebaseUser.uid,
          classId: effectiveClass,
          minutesLogged: 15,
          checkInNote: 'Offline daily check-in',
        });
        setCheckInStatus(
          t('অফলাইন চেক-ইন কিউয়ে সংরক্ষিত হয়েছে — অনলাইনে এলে সিঙ্ক হবে।', 'Saved offline — will sync automatically when online.')
        );
      } else {
        const ok = await checkInDailyAttendance({
          userId: firebaseUser.uid,
          classId: effectiveClass,
          minutesLogged: 15,
          checkInNote: 'Dashboard daily attendance check-in',
        });
        if (ok) {
          const fresh = await fetchAttendanceLogs(firebaseUser.uid).catch(() => []);
          setAttendanceLogs(fresh);
          setCheckInStatus(t('আজকের উপস্থিতি সফলভাবে লগ হয়েছে!', 'Today’s study attendance logged!'));
        } else {
          setCheckInStatus(t('আজকের উপস্থিতি ইতিমধ্যে লগ করা আছে।', 'Already checked in today.'));
        }
      }
    } finally {
      setCheckingIn(false);
    }
  };

  const bannerText =
    appSettings?.maintenanceNotice?.trim() ||
    (lang === 'bn' ? appSettings?.featuredBannerBn : appSettings?.featuredBannerEn) ||
    appSettings?.featuredBannerBn ||
    appSettings?.featuredBannerEn ||
    '';

  const groupLabelBn =
    profile?.groupId === 'humanities'
      ? 'মানবিক'
      : profile?.groupId === 'business-studies'
      ? 'ব্যবসায় শিক্ষা'
      : profile?.groupId === 'general'
      ? 'সাধারণ (৬ষ্ঠ–৮ম)'
      : 'বিজ্ঞান';

  const quickStudyModes = [
    {
      to: '/rapid-practice',
      title: t('দ্রুত প্র্যাকটিস', 'Rapid Practice'),
      desc: t('টাইমার, কম্বো ও তাৎক্ষণিক ব্যাখ্যাসহ ফাস্ট ড্রিল', 'Fast-paced timed MCQ stream with combo XP'),
      icon: Zap,
    },
    {
      to: '/battle',
      title: t('ব্যাটল রয়্যাল ও ১v১', 'Battle Royale & 1v1'),
      desc: t('Class 6–12 সকল বিষয়ে বন্ধুদের সাথে রিয়েল-টাইম লাইভ ডুয়েল', 'Live multiplayer quiz duels across Class 6–12'),
      icon: Swords,
    },
    {
      to: '/custom-exam',
      title: t('নিজে পরীক্ষা তৈরি', 'Custom Mock Exam'),
      desc: t('যেকোনো অধ্যায় ও AI প্রশ্নে ফ্রি মডেল টেস্ট', 'Unlimited self-configured & AI mock exams'),
      icon: SlidersHorizontal,
    },
    {
      to: '/flashcards',
      title: t('ফ্ল্যাশকার্ড ও সূত্র ভল্ট', 'Flashcards & Formulas'),
      desc: t('সূত্র, সংজ্ঞা ও SM-2 স্মার্ট রিভিশন', 'High-yield formula deck & SM-2 spaced review'),
      icon: Layers,
    },
    {
      to: '/ai-assistant',
      title: t('AI টিউটর ও নোট মেকার', 'AI Tutor & Note Maker'),
      desc: t('লাইভ স্ট্রিমিং সমাধান, ছবি সলভার ও দুর্বলতা বিশ্লেষণ', 'Live streaming AI tutor, photo solver & note maker'),
      icon: Sparkles,
    },
    {
      to: '/board-questions',
      title: t('বোর্ড প্রশ্ন আর্কাইভ', 'Board Question Bank'),
      desc: t('SSC ও HSC সকল বোর্ডের বিগত প্রশ্ন ও সমাধান', 'Past SSC & HSC education board questions archive'),
      icon: Landmark,
    },
    {
      to: '/library',
      title: t('আমার বই ও ডিজিটাল লাইব্রেরি', 'My Books & Digital Library'),
      desc: t('NCTB পাঠ্যবই, সূত্রের শিট, নোট ও অফলাইন প্যাক', 'NCTB textbooks, formula sheets, notes & offline packs'),
      icon: BookMarked,
    },
    {
      to: '/exams',
      title: t('মডেল টেস্ট ও র‍্যাংকিং', 'Model Tests & Rankings'),
      desc: t('পূর্ণাঙ্গ সময়সীমাবদ্ধ পরীক্ষা ও মেধাতালিকা', 'Timed syllabus model exams with leaderboard rank'),
      icon: Award,
    },
  ];

  const ecosystemLinks = [
    { to: '/study-planner', label: t('স্টাডি প্ল্যানার ও রুটিন', 'Study Planner'), icon: CalendarDays },
    { to: '/ai-assistant?tab=weakness', label: t('দুর্বলতা বিশ্লেষণ (AI)', 'Weakness Analyzer'), icon: TrendingUp },
    { to: '/videos', label: t('ভিডিও ও অডিও লেসন', 'Video Lessons'), icon: Video },
    { to: '/library', label: t('ডিজিটাল লাইব্রেরি', 'Digital Library'), icon: BookMarked },
    { to: '/doubts', label: t('সন্দেহ সমাধান', 'Doubt Solver'), icon: HelpCircle },
    { to: '/community', label: t('স্টাডি গ্রুপ ও কমিউনিটি', 'Community & Groups'), icon: Users },
    { to: '/tasks', label: t('টাস্ক, ব্যাজ ও সার্টিফিকেট', 'Tasks & Badges'), icon: Target },
    { to: '/support', label: t('সাপোর্ট ও হেল্পডেস্ক', 'Help & Support'), icon: LifeBuoy },
  ];

  return (
    <StudentLayout
      title={t('শিক্ষার্থী ড্যাশবোর্ড', 'Student Dashboard')}
      subtitle={
        profile
          ? `${studentClassMeta ? (lang === 'bn' ? studentClassMeta.nameBn : studentClassMeta.nameEn) : profile.academicYear || 'Class 6–12'} · ${profile.educationBoard || 'Bangladesh'}`
          : t('Class 6–12 বিনামূল্যের অনুশীলন, র‍্যাপিড ড্রিল ও অগ্রগতি', 'Free Class 6–12 NCTB practice, AI tutor, and progress')
      }
    >
      <div className="space-y-6">
        {bannerText && (
          <section className="rounded-xl border border-[#D8B878]/60 bg-[#D8B878]/15 dark:bg-[#D8B878]/10 px-4 py-3 flex items-center gap-3 text-xs sm:text-sm">
            <Megaphone className="w-4 h-4 text-[#203A32] dark:text-[#D8B878] shrink-0" aria-hidden="true" />
            <p className="font-medium leading-relaxed">{bannerText}</p>
          </section>
        )}

        {firebaseUser && profile && !profile.collegeName?.trim() && (
          <section className="rounded-xl border border-[#203A32]/20 dark:border-[#D8B878]/30 bg-[#FFFFFF] dark:bg-[#17211D] px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
            <p className="text-[#202824]/85 dark:text-[#F2EFE9]/85">
              {t(
                'সঠিক শ্রেণি (৬ষ্ঠ–১২শ), বিভাগ, শিক্ষা বোর্ড ও স্কুল/কলেজের নাম সেট করতে আপনার প্রোফাইল সম্পূর্ণ করুন।',
                'Complete your profile with your exact Class (6–12), Group, Board, and School/College name for tailored content.'
              )}
            </p>
            <Link
              to="/profile"
              className="px-3.5 py-1.5 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold shrink-0"
            >
              {t('প্রোফাইল সম্পূর্ণ করুন', 'Complete Profile')}
            </Link>
          </section>
        )}

        {/* Role Portal Shortcuts for Teacher / Parent Accounts */}
        {(profile?.accountRole === 'teacher' || profile?.accountRole === 'parent') && (
          <section className="rounded-xl border border-[#203A32]/25 dark:border-[#D8B878]/35 bg-[#203A32]/5 dark:bg-[#D8B878]/10 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-sm">
              <GraduationCap className="w-5 h-5 text-[#203A32] dark:text-[#D8B878]" aria-hidden="true" />
              <span className="font-semibold">
                {profile.accountRole === 'teacher'
                  ? t('শিক্ষক পোর্টাল সক্রিয়: অ্যাসাইনমেন্ট তৈরি ও মূল্যায়ন করুন', 'Teacher Portal Active: Create & grade student assignments')
                  : t('অভিভাবক পোর্টাল সক্রিয়: সন্তানের রিড-অনলি রিপোর্ট দেখুন', 'Parent Portal Active: View read-only student progress')}
              </span>
            </div>
            <Link
              to={profile.accountRole === 'teacher' ? '/teacher' : '/parent'}
              className="px-4 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold"
            >
              {profile.accountRole === 'teacher' ? t('টিচার পোর্টাল খুলুন', 'Open Teacher Portal') : t('প্যারেন্ট পোর্টাল খুলুন', 'Open Parent Portal')}
            </Link>
          </section>
        )}

        {/* Welcome Banner */}
        <section className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <h2 className="font-display text-xl font-bold">
              {profile
                ? t(`স্বাগতম, ${profile.fullName}`, `Welcome back, ${profile.fullName}`)
                : t('RH Learn-এ স্বাগতম', 'Welcome to RH Learn')}
            </h2>
            <p className="text-sm text-[#202824]/70 dark:text-[#F2EFE9]/70">
              {firebaseUser
                ? t(
                    `শ্রেণি: ${studentClassMeta?.nameBn || profile?.academicYear || 'HSC'} · বিভাগ: ${groupLabelBn} · সকল প্র্যাকটিস, ব্যাটল ও AI টিউটর ১০০% ফ্রি`,
                    `Class: ${studentClassMeta?.nameEn || profile?.academicYear || 'Class 6–12'} · Group: ${profile?.groupId || 'general'} · All practice & AI tools 100% free`
                  )
                : t(
                    'Class 6–12 NCTB প্র্যাকটিস, দৈনিক স্ট্রিক ও পরীক্ষার ফলাফল সংরক্ষণ করতে ফ্রি সাইন ইন করুন।',
                    'Sign in free to save your Class 6–12 daily streak, XP, mock exam results, and progress.'
                  )}
            </p>
            {firebaseUser && (
              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                {daysToTargetExam !== null && (
                  <span className="px-2.5 py-1 rounded-md bg-[#F7F5F0] dark:bg-[#101714] border border-[#202824]/10 dark:border-white/10 font-mono">
                    {t(`লক্ষ্য পরীক্ষা: ${daysToTargetExam} দিন বাকি`, `Exam Countdown: ${daysToTargetExam}d left`)}
                  </span>
                )}
                {profile?.parentLinkCode && (
                  <span className="px-2.5 py-1 rounded-md bg-[#F7F5F0] dark:bg-[#101714] border border-[#202824]/10 dark:border-white/10 font-mono">
                    {t('প্যারেন্ট কোড', 'Parent Code')}: {profile.parentLinkCode}
                  </span>
                )}
                <Link
                  to="/library"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#F7F5F0] dark:bg-[#101714] border border-[#202824]/10 dark:border-white/10 hover:border-[#203A32]/40"
                >
                  <Download className="w-3 h-3 text-[#203A32] dark:text-[#D8B878]" aria-hidden="true" />
                  <span>
                    {t(`অফলাইন প্যাক: ${cachedClassIds.length}টি শ্রেণি`, `Offline Packs: ${cachedClassIds.length} cached`)}
                  </span>
                </Link>
              </div>
            )}
          </div>

          {firebaseUser ? (
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                disabled={checkedInToday || checkingIn}
                onClick={handleDailyCheckIn}
                className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-lg border text-xs font-semibold whitespace-nowrap min-h-[42px] ${
                  checkedInToday
                    ? 'border-emerald-700/35 bg-emerald-700/10 text-emerald-800 dark:text-emerald-300'
                    : 'border-[#203A32]/25 dark:border-[#D8B878]/40 text-[#203A32] dark:text-[#D8B878]'
                }`}
              >
                <UserCheck className="w-4 h-4" aria-hidden="true" />
                <span>
                  {checkedInToday
                    ? t(`উপস্থিতি লগড (${attendanceLogs.length} দিন)`, `Checked In (${attendanceLogs.length}d)`)
                    : t('দৈনিক চেক-ইন', 'Daily Check-In')}
                </span>
              </button>
              <Link
                to="/toolkit"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#203A32]/25 dark:border-[#D8B878]/40 text-[#203A32] dark:text-[#D8B878] text-sm font-semibold whitespace-nowrap min-h-[42px]"
              >
                <span>{t('স্টাডি টুলকিট', 'Toolkit')}</span>
              </Link>
              <Link
                to="/rapid-practice"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-sm font-semibold whitespace-nowrap shrink-0 min-h-[42px]"
              >
                <Zap className="w-4 h-4" aria-hidden="true" />
                <span>{t('দ্রুত প্র্যাকটিস', 'Rapid Drill')}</span>
              </Link>
            </div>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-sm font-semibold whitespace-nowrap shrink-0 min-h-[42px]"
            >
              {t('সাইন ইন করুন', 'Sign In')}
            </Link>
          )}
        </section>

        {checkInStatus && (
          <div role="status" className="rounded-lg border border-emerald-700/25 bg-emerald-700/10 px-4 py-2.5 text-xs font-medium text-emerald-800 dark:text-emerald-200">
            {checkInStatus}
          </div>
        )}

        {/* Real Metric Cards including Streak & XP */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: t('দৈনিক স্ট্রিক', 'Daily Streak'),
              value: loading ? '…' : `${lbProfile?.streakDays ?? 0} ${t('দিন', 'd')}`,
              icon: Flame,
            },
            {
              label: t('মোট XP', 'Total XP'),
              value: loading ? '…' : String(lbProfile?.xp ?? 0),
              icon: Trophy,
            },
            {
              label: t('সঠিকতার হার', 'Accuracy'),
              value: loading ? '…' : totalAttempted > 0 ? `${accuracyPct}%` : '—',
              icon: Target,
            },
            {
              label: t('সম্পন্ন পরীক্ষা', 'Exams Taken'),
              value: loading ? '…' : String(attempts.length + customExams.length),
              icon: Award,
            },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 space-y-2"
              >
                <div className="flex items-center justify-between text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65">
                  <span>{stat.label}</span>
                  <Icon className="w-4 h-4 text-[#203A32] dark:text-[#D8B878]" aria-hidden="true" />
                </div>
                <p className="font-mono text-2xl font-semibold tabular-nums">{stat.value}</p>
              </div>
            );
          })}
        </div>

        {/* Class 10 SSC Complete Suite Banner */}
        {studentClassId === 'class-10' && (
          <section className="rounded-xl border border-[#203A32]/25 dark:border-[#D8B878]/35 bg-[#FFFFFF] dark:bg-[#17211D] p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-0.5">
                <h3 className="font-display text-base font-bold">
                  {t('Class 10 SSC সম্পূর্ণ প্রস্তুতি হাব', 'Class 10 SSC Preparation Hub')}
                </h3>
                <p className="text-xs text-[#202824]/70 dark:text-[#F2EFE9]/70">
                  {t(
                    'বোর্ড স্ট্যান্ডার্ড English Paper 1 & 2, ১০ বছরের যাচাইকৃত বোর্ড প্রশ্ন, এবং অধ্যায়-ইউনিটভিত্তিক পূর্ণাঙ্গ অনুশীলন।',
                    'Dedicated SSC English Paper 1 & 2 studio, verified 10-year Board archive, and chapter-unit practice.'
                  )}
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-md bg-[#203A32]/10 dark:bg-[#D8B878]/15 text-[11px] font-mono font-semibold text-[#203A32] dark:text-[#D8B878]">
                SSC NCTB
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Link
                to="/english-ssc"
                className="p-3.5 rounded-lg border border-[#203A32]/20 dark:border-[#D8B878]/30 bg-[#F7F5F0]/70 dark:bg-[#101714]/70 hover:border-[#203A32] dark:hover:border-[#D8B878] transition-colors flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold truncate">{t('SSC English Studio (১ম ও ২য় পত্র)', 'SSC English Studio')}</p>
                  <p className="text-[11px] text-[#202824]/65 dark:text-[#F2EFE9]/65 truncate">
                    {t('Passage, Grammar, Writing + Test', 'Passages, Grammar & Writing')}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#203A32] dark:text-[#D8B878] shrink-0" aria-hidden="true" />
              </Link>
              <Link
                to="/board-questions"
                className="p-3.5 rounded-lg border border-[#202824]/10 dark:border-white/10 bg-[#F7F5F0]/70 dark:bg-[#101714]/70 hover:border-[#203A32] dark:hover:border-[#D8B878] transition-colors flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold truncate">{t('১০ বছরের যাচাইকৃত বোর্ড প্রশ্ন', 'Verified 10-Yr Board Archive')}</p>
                  <p className="text-[11px] text-[#202824]/65 dark:text-[#F2EFE9]/65 truncate">
                    {t('বোর্ড, সাল ও অধ্যায় ফিল্টার', 'Filter by Board, Year & Chapter')}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#203A32] dark:text-[#D8B878] shrink-0" aria-hidden="true" />
              </Link>
              <Link
                to="/exams?category=ssc_model"
                className="p-3.5 rounded-lg border border-[#202824]/10 dark:border-white/10 bg-[#F7F5F0]/70 dark:bg-[#101714]/70 hover:border-[#203A32] dark:hover:border-[#D8B878] transition-colors flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold truncate">{t('SSC মডেল ও রিভিশন টেস্ট', 'SSC Model & Revision Tests')}</p>
                  <p className="text-[11px] text-[#202824]/65 dark:text-[#F2EFE9]/65 truncate">
                    {t('প্রি-টেস্ট, টেস্ট ও পূর্ণ সিলেবাস', 'Pre-Test, Test Exam & Full Book')}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#203A32] dark:text-[#D8B878] shrink-0" aria-hidden="true" />
              </Link>
            </div>
          </section>
        )}

        {/* Class 12 / HSC 2nd Year Complete Preparation Hub */}
        {studentClassId === 'hsc-2nd' && (
          <section className="rounded-xl border border-[#203A32]/25 dark:border-[#D8B878]/35 bg-[#FFFFFF] dark:bg-[#17211D] p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-0.5">
                <h3 className="font-display text-base font-bold">
                  {t('Class 12 (HSC ২য় বর্ষ) পূর্ণাঙ্গ প্রস্তুতি হাব', 'Class 12 (HSC 2nd Year) Preparation Hub')}
                </h3>
                <p className="text-xs text-[#202824]/70 dark:text-[#F2EFE9]/70">
                  {t(
                    'বিজ্ঞান, মানবিক ও ব্যবসায় শিক্ষার ১৯টি বই, HSC English ১ম ও ২য় পত্র, বোর্ড প্রশ্ন ও বিশ্ববিদ্যালয় ভর্তি প্রস্তুতি।',
                    'All 19 NCTB HSC 2nd Year books, English Paper 1 & 2 studio, Board bank & University Admission prep.'
                  )}
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-md bg-[#203A32]/10 dark:bg-[#D8B878]/15 text-[11px] font-mono font-semibold text-[#203A32] dark:text-[#D8B878]">
                HSC 2ND YEAR
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <Link
                to="/english-hsc"
                className="p-3.5 rounded-lg border border-[#203A32]/20 dark:border-[#D8B878]/30 bg-[#F7F5F0]/70 dark:bg-[#101714]/70 hover:border-[#203A32] dark:hover:border-[#D8B878] transition-colors flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold truncate">{t('HSC English Studio', 'HSC English Studio')}</p>
                  <p className="text-[11px] text-[#202824]/65 dark:text-[#F2EFE9]/65 truncate">
                    {t('প্যাসেজ, ফ্লো-চার্ট, মডিফায়ার', 'Flow-chart, Modifiers & Test')}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#203A32] dark:text-[#D8B878] shrink-0" aria-hidden="true" />
              </Link>
              <Link
                to="/admission"
                className="p-3.5 rounded-lg border border-[#203A32]/20 dark:border-[#D8B878]/30 bg-[#F7F5F0]/70 dark:bg-[#101714]/70 hover:border-[#203A32] dark:hover:border-[#D8B878] transition-colors flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold truncate">{t('বিশ্ববিদ্যালয় ভর্তি প্রস্তুতি', 'Admission Prep Hub')}</p>
                  <p className="text-[11px] text-[#202824]/65 dark:text-[#F2EFE9]/65 truncate">
                    {t('Engineering, Public & GST', 'Engineering, Public & GST')}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#203A32] dark:text-[#D8B878] shrink-0" aria-hidden="true" />
              </Link>
              <Link
                to="/board-questions"
                className="p-3.5 rounded-lg border border-[#202824]/10 dark:border-white/10 bg-[#F7F5F0]/70 dark:bg-[#101714]/70 hover:border-[#203A32] dark:hover:border-[#D8B878] transition-colors flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold truncate">{t('HSC বোর্ড প্রশ্ন ব্যাংক', 'HSC Board Archive')}</p>
                  <p className="text-[11px] text-[#202824]/65 dark:text-[#F2EFE9]/65 truncate">
                    {t('বোর্ড, সাল ও বিষয় ফিল্টার', 'Filter by Board, Year & Subject')}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#203A32] dark:text-[#D8B878] shrink-0" aria-hidden="true" />
              </Link>
              <Link
                to="/exams"
                className="p-3.5 rounded-lg border border-[#202824]/10 dark:border-white/10 bg-[#F7F5F0]/70 dark:bg-[#101714]/70 hover:border-[#203A32] dark:hover:border-[#D8B878] transition-colors flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold truncate">{t('HSC মডেল ও টেস্ট পরীক্ষা', 'HSC Model Tests')}</p>
                  <p className="text-[11px] text-[#202824]/65 dark:text-[#F2EFE9]/65 truncate">
                    {t('প্রি-টেস্ট, টেস্ট ও পূর্ণ সিলেবাস', 'Pre-Test, Test & Full Syllabus')}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#203A32] dark:text-[#D8B878] shrink-0" aria-hidden="true" />
              </Link>
            </div>
          </section>
        )}

        {/* Weak-Topic & Spaced Revision Queue */}
        {firebaseUser && (weakSubjectStats.length > 0 || totalWrongQueued > 0 || dueSpacedFlashcardsCount > 0) && (
          <section className="rounded-xl border border-amber-500/25 bg-[#FFFFFF] dark:bg-[#17211D] p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-sm sm:text-base font-bold">
                  {t('স্মার্ট রিভিশন ও দুর্বল টপিক কিউ', 'Weak-Topic & Spaced Revision Queue')}
                </h3>
                <p className="text-xs text-[#202824]/70 dark:text-[#F2EFE9]/70 font-mono tabular-nums">
                  {t(
                    `ভুল প্রশ্ন বাকি: ${totalWrongQueued}টি · ফ্ল্যাশকার্ড ডিউ: ${dueSpacedFlashcardsCount}টি`,
                    `Wrong queue: ${totalWrongQueued} · Due flashcards: ${dueSpacedFlashcardsCount}`
                  )}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {totalWrongQueued > 0 && (
                  <Link
                    to="/practice?mode=wrong_review"
                    className="px-3 py-1.5 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold"
                  >
                    {t('ভুল প্রশ্ন অনুশীলন', 'Retry Wrong MCQs')}
                  </Link>
                )}
                <Link
                  to="/flashcards"
                  className="px-3 py-1.5 rounded-lg border border-[#202824]/15 dark:border-white/15 text-xs font-semibold"
                >
                  {t('SM-2 ফ্ল্যাশকার্ড', 'SM-2 Flashcards')}
                </Link>
              </div>
            </div>
            {weakSubjectStats.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {weakSubjectStats.map((ws) => (
                  <Link
                    key={ws.subjectId}
                    to={`/practice?subject=${ws.subjectId}`}
                    className="p-3 rounded-lg border border-[#202824]/10 dark:border-white/10 bg-[#F7F5F0]/70 dark:bg-[#101714]/70 hover:border-[#203A32]/40 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate">{ws.title}</p>
                      <p className="text-[11px] font-mono text-amber-700 dark:text-amber-300 tabular-nums">
                        {ws.acc}% {t('সঠিকতা', 'acc')} · {ws.wrongCount} {t('ভুল', 'wrong')}
                      </p>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-[#203A32] dark:text-[#D8B878] shrink-0" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            )}
          </section>
        )}

        {/* 7-Day Streak Tracker & Curious Nudge */}
        {firebaseUser && (
          <section className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Flame className="w-5 h-5 text-amber-500 shrink-0" aria-hidden="true" />
                <div>
                  <h3 className="font-display text-base font-bold">
                    {t('৭ দিনের ধারাবাহিকতা ক্যালেন্ডার', '7-Day Practice Streak')}
                  </h3>
                  <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65 font-mono tabular-nums">
                    {t(
                      `বর্তমান স্ট্রিক: ${lbProfile?.streakDays ?? 0} দিন · সর্বোচ্চ স্ট্রিক: ${lbProfile?.bestStreakDays ?? lbProfile?.streakDays ?? 0} দিন`,
                      `Current: ${lbProfile?.streakDays ?? 0}d · Best: ${lbProfile?.bestStreakDays ?? lbProfile?.streakDays ?? 0}d`
                    )}
                  </p>
                </div>
              </div>
              <Link
                to="/notifications"
                className="text-xs font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline"
              >
                {t('নোটিফিকেশন কেন্দ্র', 'Notification Center')}
              </Link>
            </div>

            <div className="grid grid-cols-7 gap-2">
              {weekActivity.map((day) => (
                <div
                  key={day.isoDate}
                  className={`p-2.5 rounded-lg border text-center space-y-1.5 ${
                    day.practiced
                      ? 'border-emerald-600/35 bg-emerald-600/10 dark:border-emerald-500/40'
                      : day.isToday
                      ? 'border-[#D8B878] bg-[#D8B878]/10'
                      : 'border-[#202824]/10 dark:border-white/10 bg-[#F7F5F0]/60 dark:bg-[#101714]/60'
                  }`}
                >
                  <p className="text-[11px] font-medium text-[#202824]/70 dark:text-[#F2EFE9]/70">
                    {lang === 'bn' ? day.shortDayBn : day.shortDayEn}
                  </p>
                  <div className="w-7 h-7 mx-auto rounded-full flex items-center justify-center">
                    {day.practiced ? (
                      <Check className="w-4 h-4 text-emerald-700 dark:text-emerald-300" aria-hidden="true" />
                    ) : (
                      <span className="font-mono text-xs tabular-nums text-[#202824]/60 dark:text-[#F2EFE9]/60">
                        {day.dayNumber}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="p-3.5 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] border border-[#202824]/10 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs sm:text-sm leading-relaxed">
                {practicedToday
                  ? t(
                      'অসাধারণ! আজকের দৈনিক চর্চা সম্পন্ন হয়েছে — এখন চাইলে ব্যাটল রয়্যালে বন্ধুদের সাথে জিততে পারো!',
                      'Great job! Today’s practice is logged — challenge friends in Battle Royale anytime!'
                    )
                  : missedDays > 0
                  ? t(
                      `গত ${missedDays} দিন চর্চা মিস হয়েছে! ২ মিনিটের র‍্যাপিড ড্রিলে আবার স্ট্রিক জ্বালিয়ে তোলো।`,
                      `You missed ${missedDays} day(s)! Jump into a 2-minute Rapid Drill to restart your streak.`
                    )
                  : t(
                      'আজকের ১ম অনুশীলন এখনো বাকি — মাত্র ৫টি MCQ বা ১টি ব্যাটল ডুয়েল দিয়ে আজকের দিনটি জয় করো!',
                      'Today’s first practice is waiting — complete 5 MCQs or a quick Battle Duel!'
                    )}
              </p>
              <div className="flex items-center gap-2 shrink-0">
                <Link
                  to="/rapid-practice"
                  className="px-3 py-1.5 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold whitespace-nowrap"
                >
                  {t('র‍্যাপিড ড্রিল', 'Rapid Drill')}
                </Link>
                <Link
                  to="/battle"
                  className="px-3 py-1.5 rounded-lg border border-[#202824]/15 dark:border-white/15 text-xs font-semibold whitespace-nowrap"
                >
                  {t('ব্যাটল রয়্যাল', 'Battle')}
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* Daily Goal & Ecosystem Quick Access */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {firebaseUser && (
            <section className="lg:col-span-5 rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Target className="w-4 h-4 text-[#203A32] dark:text-[#D8B878]" aria-hidden="true" />
                  <h3 className="font-display text-sm font-bold">
                    {t('আজকের দৈনিক লক্ষ্য', 'Today’s Study Goal')}
                  </h3>
                </div>
                <span className="font-mono text-xs font-semibold text-[#203A32] dark:text-[#D8B878]">
                  Lv.{levelInfo.level} · {levelInfo.safeXp} XP
                </span>
              </div>
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span>{t('MCQ অনুশীলন', 'MCQ Practice')}</span>
                  <span className="font-mono tabular-nums">
                    {dailyTask?.mcqDone ?? 0}/{dailyTask?.mcqTarget ?? 20}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[#F7F5F0] dark:bg-[#101714] overflow-hidden">
                  <div
                    className="h-full bg-[#203A32] dark:bg-[#D8B878]"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.round(((dailyTask?.mcqDone ?? 0) / Math.max(1, dailyTask?.mcqTarget ?? 20)) * 100)
                      )}%`,
                    }}
                  />
                </div>
                <div className="flex items-center justify-between pt-1">
                  <span>{t('পাঠ/লেসন সম্পন্ন', 'Lessons Completed')}</span>
                  <span className="font-mono tabular-nums">
                    {dailyTask?.lessonDone ?? 0}/{dailyTask?.lessonTarget ?? 2}
                  </span>
                </div>
              </div>
              <Link
                to="/tasks"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline"
              >
                <span>{t('সব টাস্ক ও ব্যাজ দেখুন', 'Open Tasks & Badges')}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </section>
          )}

          <section
            className={`${
              firebaseUser ? 'lg:col-span-7' : 'lg:col-span-12'
            } rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 space-y-3`}
          >
            <h3 className="font-display text-sm font-bold">
              {t('লার্নিং ইকোসিস্টেম', 'Learning Ecosystem')}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {ecosystemLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="p-3 rounded-lg border border-[#202824]/10 dark:border-white/10 hover:border-[#203A32]/40 dark:hover:border-[#D8B878]/50 transition-colors flex flex-col items-start gap-2 min-h-[74px]"
                  >
                    <Icon className="w-4 h-4 text-[#203A32] dark:text-[#D8B878]" aria-hidden="true" />
                    <span className="text-xs font-semibold leading-snug">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </section>
        </div>

        {/* Free Study Modes */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickStudyModes.map((mode) => {
            const Icon = mode.icon;
            return (
              <Link
                key={mode.to}
                to={mode.to}
                className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 hover:border-[#203A32]/40 dark:hover:border-[#D8B878]/50 transition-colors space-y-2.5 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <Icon className="w-5 h-5 text-[#203A32] dark:text-[#D8B878]" aria-hidden="true" />
                  <h3 className="font-display text-sm sm:text-base font-semibold">{mode.title}</h3>
                  <p className="text-xs text-[#202824]/70 dark:text-[#F2EFE9]/70 leading-relaxed">
                    {mode.desc}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#203A32] dark:text-[#D8B878]">
                  <span>{t('শুরু করুন', 'Open')}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </Link>
            );
          })}
        </section>

        {/* Continue Learning & Quick Access Subjects */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-semibold">
                {t('আপনার শ্রেণি ও বিভাগের বিষয়সমূহ', 'Your Class & Group Subjects')}
              </h3>
              <Link
                to="/subjects"
                className="text-xs font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline"
              >
                {t('সব বিষয়', 'View all')}
              </Link>
            </div>

            {loading ? (
              <div className="space-y-2">
                <div className="h-12 rounded-lg bg-[#202824]/5 dark:bg-white/5 animate-pulse" />
                <div className="h-12 rounded-lg bg-[#202824]/5 dark:bg-white/5 animate-pulse" />
              </div>
            ) : displaySubjects.length === 0 ? (
              <p className="text-sm text-[#202824]/70 dark:text-[#F2EFE9]/70">
                {t('এখনো কোনো প্রকাশিত বিষয় পাওয়া যায়নি।', 'No published subjects available yet.')}
              </p>
            ) : (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {displaySubjects.map((subj) => (
                    <Link
                      key={subj.id}
                      to={`/subjects/${subj.id}`}
                      className="p-3.5 rounded-lg border border-[#202824]/10 dark:border-white/10 hover:border-[#203A32]/40 dark:hover:border-[#D8B878]/50 transition-colors flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate">
                          {lang === 'bn' ? subj.nameBn : subj.nameEn}
                        </p>
                        <p className="text-xs text-[#202824]/60 dark:text-[#F2EFE9]/60">
                          {t(`কোড ${subj.code} · ${subj.chapterCount} অধ্যায়`, `Code ${subj.code} · ${subj.chapterCount} chapters`)}
                        </p>
                      </div>
                      <BookOpen className="w-4 h-4 text-[#203A32] dark:text-[#D8B878] shrink-0" aria-hidden="true" />
                    </Link>
                  ))}
                </div>
                {effectiveClassSubjects.length > 8 && (
                  <button
                    type="button"
                    onClick={() => setShowAllClassSubjects((prev) => !prev)}
                    className="text-xs font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline"
                  >
                    {showAllClassSubjects
                      ? t('সংক্ষিপ্ত তালিকা দেখুন', 'Show fewer subjects')
                      : t(
                          `আরও ${effectiveClassSubjects.length - 8}টি বিষয় দেখুন (মোট ${effectiveClassSubjects.length}টি)`,
                          `Show all ${effectiveClassSubjects.length} subjects`
                        )}
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="lg:col-span-5 space-y-6">
            {/* Continue Learning */}
            <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-semibold">
                  {t('পড়া চালিয়ে যান', 'Continue Learning')}
                </h3>
                <Link
                  to="/leaderboard"
                  className="text-xs font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline"
                >
                  {t('লিডারবোর্ড', 'Leaderboard')}
                </Link>
              </div>
              {lastSession && lastSubject ? (
                <div className="space-y-3">
                  <p className="text-sm font-medium">
                    {lang === 'bn' ? lastSubject.nameBn : lastSubject.nameEn}
                  </p>
                  <p className="text-xs text-[#202824]/70 dark:text-[#F2EFE9]/70">
                    {t(
                      `সর্বশেষ অনুশীলন: ${lastSession.correctCount}/${lastSession.totalQuestions} সঠিক`,
                      `Last session: ${lastSession.correctCount}/${lastSession.totalQuestions} correct`
                    )}
                  </p>
                  <Link
                    to={`/practice?subject=${lastSubject.id}`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline"
                  >
                    <span>{t('আবার অনুশীলন করুন', 'Resume Practice')}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="text-sm text-[#202824]/70 dark:text-[#F2EFE9]/70">
                    {t(
                      'যেকোনো অধ্যায়ে দ্রুত প্র্যাকটিস বা কাস্টম পরীক্ষা শুরু করুন।',
                      'Launch a Rapid Drill or Custom Mock Exam on any chapter.'
                    )}
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <Link
                      to="/practice"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline"
                    >
                      <CheckSquare className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t('MCQ অনুশীলন', 'MCQ Practice')}</span>
                    </Link>
                    <Link
                      to="/bookmarks"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline"
                    >
                      <span>{t('ভুল প্রশ্ন রিভিশন', 'Wrong Answer Review')}</span>
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Upcoming Model Tests */}
            <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-[#203A32] dark:text-[#D8B878]" aria-hidden="true" />
                  <h3 className="font-display text-base font-semibold">
                    {t('আসন্ন মডেল টেস্ট', 'Upcoming Model Tests')}
                  </h3>
                </div>
                <Link
                  to="/exams"
                  className="text-xs font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline"
                >
                  {t('সব পরীক্ষা', 'All Exams')}
                </Link>
              </div>
              {loading ? (
                <div className="h-16 rounded-lg bg-[#202824]/5 dark:bg-white/5 animate-pulse" />
              ) : filteredUpcomingExams.length === 0 ? (
                <div className="space-y-2">
                  <p className="text-xs sm:text-sm text-[#202824]/70 dark:text-[#F2EFE9]/70">
                    {t(
                      'আপনার শ্রেণির নির্ধারিত মডেল টেস্ট যুক্ত হচ্ছে। এখনই কাস্টম মক টেস্ট দিয়ে প্রস্তুতি যাচাই করুন।',
                      'Class-specific scheduled model tests are being published. Launch an instant Custom Mock Exam anytime.'
                    )}
                  </p>
                  <Link
                    to="/custom-exam"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline"
                  >
                    <span>{t('কাস্টম মক টেস্ট শুরু করুন', 'Create Custom Mock Exam')}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              ) : (
                <ul className="space-y-2.5 divide-y divide-[#202824]/10 dark:divide-white/10">
                  {filteredUpcomingExams.map((ex) => (
                    <li key={ex.id} className="pt-2.5 first:pt-0 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{ex.title}</p>
                        <p className="text-xs font-mono text-[#202824]/60 dark:text-[#F2EFE9]/60 tabular-nums">
                          {ex.durationMinutes} min · {ex.totalMarks} {t('নম্বর', 'marks')}
                        </p>
                      </div>
                      <Link
                        to={`/exams/${ex.id}`}
                        className="px-3 py-1.5 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold whitespace-nowrap shrink-0"
                      >
                        {t('অংশ নিন', 'Start')}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Recent Notices */}
            <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-3">
              <div className="flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-[#203A32] dark:text-[#D8B878]" aria-hidden="true" />
                <h3 className="font-display text-base font-semibold">
                  {t('সাম্প্রতিক নোটিশ', 'Recent Notices')}
                </h3>
              </div>
              {notices.length === 0 ? (
                <p className="text-sm text-[#202824]/70 dark:text-[#F2EFE9]/70">
                  {t('কোনো প্রকাশিত নোটিশ নেই।', 'No published notices yet.')}
                </p>
              ) : (
                <ul className="space-y-3 divide-y divide-[#202824]/10 dark:divide-white/10">
                  {notices.map((n) => (
                    <li key={n.id} className="pt-2 first:pt-0 space-y-1">
                      <p className="text-sm font-medium">{n.title}</p>
                      <p className="text-xs text-[#202824]/70 dark:text-[#F2EFE9]/70 line-clamp-2">
                        {n.body}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        {/* Recent Custom Exams & Practice Activity */}
        {firebaseUser && (customExams.length > 0 || sessions.length > 0) && (
          <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-semibold">
                {t('সাম্প্রতিক কার্যক্রম', 'Recent Activity')}
              </h3>
              <Link
                to="/progress"
                className="text-xs font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline"
              >
                {t('বিস্তারিত রিপোর্ট', 'Full Report')}
              </Link>
            </div>
            <div className="space-y-2 text-sm">
              {customExams.slice(0, 3).map((cx) => (
                <div
                  key={cx.id}
                  className="flex items-center justify-between py-2 border-b last:border-b-0 border-[#202824]/10 dark:border-white/10"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <SlidersHorizontal className="w-4 h-4 text-[#203A32] dark:text-[#D8B878] shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      {cx.title} · {cx.sourceMode.toUpperCase()}
                    </span>
                  </div>
                  <span className="font-mono text-xs tabular-nums shrink-0">
                    {cx.correctCount}/{cx.totalQuestions} (+{cx.xpEarned} XP)
                  </span>
                </div>
              ))}
              {sessions.slice(0, 3).map((s) => {
                const sub = subjects.find((x) => x.id === s.subjectId);
                return (
                  <div
                    key={s.id}
                    className="flex items-center justify-between py-2 border-b last:border-b-0 border-[#202824]/10 dark:border-white/10"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Clock className="w-4 h-4 text-[#202824]/50 dark:text-[#F2EFE9]/50 shrink-0" aria-hidden="true" />
                      <span className="truncate">
                        {sub ? (lang === 'bn' ? sub.nameBn : sub.nameEn) : s.subjectId} ·{' '}
                        {t('MCQ অনুশীলন', 'MCQ Practice')}
                      </span>
                    </div>
                    <span className="font-mono text-xs tabular-nums shrink-0">
                      {s.correctCount}/{s.totalQuestions}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </StudentLayout>
  );
}
