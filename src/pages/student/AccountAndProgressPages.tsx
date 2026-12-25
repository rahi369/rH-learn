import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Bell,
  BellRing,
  Bookmark as BookmarkIcon,
  Check,
  CheckCheck,
  Copy,
  Flame,
  Gift,
  Globe,
  KeyRound,
  Lock,
  MailCheck,
  Moon,
  RefreshCw,
  Send,
  Settings,
  ShieldCheck,
  Sparkles,
  Sun,
  Trash2,
  Trophy,
  User,
  Users,
  WifiOff,
  Zap,
} from 'lucide-react';
import { StudentLayout } from '../../components/StudentLayout';
import { AskAiContextPayload, AskAiModal } from '../../components/AskAiModal';
import { PWAInstallButton } from '../../components/PwaControls';
import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import {
  claimReferralRecord,
  fetchAttendanceLogs,
  fetchChapters,
  fetchCustomExamResults,
  fetchMcqQuestions,
  fetchMyLeaderboardProfile,
  fetchMyReferrals,
  fetchMyClassChangeRequests,
  fetchOrInitDailyTask,
  fetchPracticeSessions,
  fetchSubjectProgress,
  fetchSubjects,
  fetchUserBookmarks,
  fetchUserExamAttempts,
  fetchUserNotifications,
  generateOrSyncParentLink,
  logSecurityEvent,
  markAllNotificationsRead,
  markNotificationRead,
  submitClassChangeRequest,
  SubjectProgressRecord,
  toggleBookmark,
} from '../../services/firestoreService';
import { ALL_CLASS_OPTIONS, SCHOOL_SUBJECTS_PACK } from '../../data/schoolCurriculumPack';
import { getOfflineQueue } from '../../services/offlineSyncService';
import {
  academicYearToClassId,
  classIdToAcademicYear,
  getExtrasState,
  isJuniorClass,
  matchesStudentClassAndGroup,
  REWARD_CATALOG,
} from '../../services/studyExtrasService';
import { requestBrowserStudyReminder } from '../../services/streakNotificationService';
import { computeStudentBadges, getStudentLevelInfo } from '../../utils/badges';
import {
  AcademicClassId,
  AcademicYear,
  Bookmark,
  Chapter,
  ClassChangeRequest,
  CustomExamRecord,
  DailyTaskLog,
  EducationBoard,
  ExamAttempt,
  HscGroupId,
  LeaderboardProfile,
  McqQuestion,
  PracticeSession,
  Subject,
  UserNotification,
} from '../../types';

export function ProgressPage() {
  const { t, lang } = useLanguage();
  const { firebaseUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [progress, setProgress] = useState<SubjectProgressRecord[]>([]);
  const [sessions, setSessions] = useState<PracticeSession[]>([]);
  const [customExams, setCustomExams] = useState<CustomExamRecord[]>([]);
  const [attempts, setAttempts] = useState<ExamAttempt[]>([]);
  const [lbProfile, setLbProfile] = useState<LeaderboardProfile | null>(null);
  const [dailyTask, setDailyTask] = useState<DailyTaskLog | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const [subjs, chaps] = await Promise.all([
          fetchSubjects(false),
          fetchChapters(undefined, false).catch(() => []),
        ]);
        if (!active) return;
        setSubjects(subjs);
        setChapters(chaps);
        if (firebaseUser) {
          const [prog, sess, atts, customList, lb, dTask] = await Promise.all([
            fetchSubjectProgress(firebaseUser.uid),
            fetchPracticeSessions(firebaseUser.uid),
            fetchUserExamAttempts(firebaseUser.uid),
            fetchCustomExamResults(firebaseUser.uid).catch(() => []),
            fetchMyLeaderboardProfile(firebaseUser.uid).catch(() => null),
            fetchOrInitDailyTask(firebaseUser.uid).catch(() => null),
          ]);
          if (!active) return;
          setProgress(prog);
          setSessions(sess);
          setAttempts(atts.filter((a) => a.status === 'submitted'));
          setCustomExams(customList);
          setLbProfile(lb);
          setDailyTask(dTask);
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

  const totalAttempted =
    progress.reduce((sum, p) => sum + p.totalAttempted, 0) +
    customExams.reduce((sum, c) => sum + c.correctCount + c.wrongCount, 0);
  const totalCorrect =
    progress.reduce((sum, p) => sum + p.totalCorrect, 0) +
    customExams.reduce((sum, c) => sum + c.correctCount, 0);
  const totalWrong = totalAttempted - totalCorrect;
  const accuracy = totalAttempted > 0 ? Math.round((totalCorrect / totalAttempted) * 100) : 0;

  const weakSubjects = progress
    .filter((p) => p.totalAttempted > 0 && p.totalCorrect / p.totalAttempted < 0.6)
    .map((p) => {
      const sub = subjects.find((s) => s.id === p.subjectId);
      return sub ? (lang === 'bn' ? sub.nameBn : sub.nameEn) : p.subjectId;
    });

  const strongSubjects = progress
    .filter((p) => p.totalAttempted > 0 && p.totalCorrect / p.totalAttempted >= 0.75)
    .map((p) => {
      const sub = subjects.find((s) => s.id === p.subjectId);
      return sub ? (lang === 'bn' ? sub.nameBn : sub.nameEn) : p.subjectId;
    });

  const weakChapters = (() => {
    const map = new Map<string, { subjectId: string; total: number; correct: number }>();
    for (const sess of sessions) {
      if (!sess.chapterId || sess.totalQuestions <= 0) continue;
      const cur = map.get(sess.chapterId) || { subjectId: sess.subjectId, total: 0, correct: 0 };
      cur.total += sess.totalQuestions;
      cur.correct += sess.correctCount;
      map.set(sess.chapterId, cur);
    }
    return Array.from(map.entries())
      .map(([chapterId, stat]) => {
        const acc = Math.round((stat.correct / stat.total) * 100);
        const ch = chapters.find((c) => c.id === chapterId);
        const sub = subjects.find((s) => s.id === stat.subjectId);
        return {
          chapterId,
          subjectId: stat.subjectId,
          chapterTitle: ch ? (lang === 'bn' ? ch.titleBn : ch.titleEn) : chapterId,
          subjectTitle: sub ? (lang === 'bn' ? sub.nameBn : sub.nameEn) : stat.subjectId,
          acc,
          total: stat.total,
        };
      })
      .filter((item) => item.acc < 60)
      .sort((a, b) => a.acc - b.acc)
      .slice(0, 6);
  })();

  const levelInfo = getStudentLevelInfo(lbProfile?.xp ?? 0);
  const badges = computeStudentBadges({
    lb: lbProfile,
    dailyTask,
    examCount: attempts.length + customExams.length,
  });
  const earnedCount = badges.filter((b) => b.earned).length;

  const chartBars = progress.slice(0, 8).map((p) => {
    const sub = subjects.find((s) => s.id === p.subjectId);
    const pct = p.totalAttempted > 0 ? Math.round((p.totalCorrect / p.totalAttempted) * 100) : 0;
    const label = sub ? (lang === 'bn' ? sub.nameBn : sub.nameEn) : p.subjectId;
    return {
      id: p.id,
      label: label.length > 10 ? `${label.slice(0, 9)}…` : label,
      pct,
    };
  });

  return (
    <StudentLayout
      title={t('অগ্রগতি রিপোর্ট', 'Progress Report')}
      subtitle={t('আপনার প্রকৃত অনুশীলন ও পরীক্ষার তথ্যের ভিত্তিতে বিশ্লেষণ', 'Analytics computed directly from your Firestore study records')}
    >
      {loading ? (
        <div className="h-40 rounded-xl bg-[#FFFFFF] dark:bg-[#17211D] animate-pulse" />
      ) : !firebaseUser ? (
        <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-8 text-center space-y-3">
          <BarChart3 className="w-8 h-8 mx-auto text-[#203A32] dark:text-[#D8B878]" />
          <p className="text-sm">{t('অগ্রগতি দেখতে সাইন ইন করুন।', 'Sign in to view your progress report.')}</p>
          <Link to="/login" className="inline-flex px-4 py-2 rounded-lg bg-[#203A32] text-white text-xs font-semibold">
            {t('সাইন ইন', 'Sign In')}
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: t('মোট অনুশীলিত প্রশ্ন', 'Total Practiced'), val: totalAttempted },
              { label: t('সঠিক উত্তর', 'Correct Answers'), val: totalCorrect },
              { label: t('ভুল উত্তর', 'Incorrect Answers'), val: totalWrong },
              { label: t('সঠিকতার হার', 'Accuracy'), val: totalAttempted > 0 ? `${accuracy}%` : '—' },
            ].map((item) => (
              <div key={item.label} className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 space-y-1.5">
                <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65">{item.label}</p>
                <p className="font-mono text-2xl font-semibold tabular-nums">{item.val}</p>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-2 flex-1">
              <div className="flex items-center justify-between text-sm">
                <span className="font-display font-bold flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-[#203A32] dark:text-[#D8B878]" aria-hidden="true" />
                  {t(`লেভেল ${levelInfo.level} · ${levelInfo.safeXp} XP`, `Level ${levelInfo.level} · ${levelInfo.safeXp} XP`)}
                </span>
                <span className="font-mono text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65 tabular-nums">
                  {t(`পরবর্তী লেভেল: ${levelInfo.nextLevelAt} XP`, `Next level: ${levelInfo.nextLevelAt} XP`)}
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-[#F7F5F0] dark:bg-[#101714] overflow-hidden">
                <div className="h-full bg-[#203A32] dark:bg-[#D8B878]" style={{ width: `${levelInfo.pct}%` }} />
              </div>
            </div>
            <Link
              to="/tasks"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#203A32]/20 dark:border-[#D8B878]/30 text-xs font-semibold text-[#203A32] dark:text-[#D8B878] shrink-0"
            >
              <span>
                {t(`অর্জিত ব্যাজ (${earnedCount}/${badges.length})`, `Badges (${earnedCount}/${badges.length})`)}
              </span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-4">
            <h2 className="font-display text-base font-semibold">
              {t('বিষয়ভিত্তিক পারফরম্যান্স', 'Subject-wise Performance')}
            </h2>
            {progress.length === 0 ? (
              <p className="text-sm text-[#202824]/70 dark:text-[#F2EFE9]/70">
                {t('এখনো কোনো বিষয়ভিত্তিক অনুশীলনের রেকর্ড নেই।', 'No subject practice records yet.')}
              </p>
            ) : (
              <div className="space-y-6">
                {chartBars.length > 0 && (
                  <div className="overflow-x-auto pb-1">
                    <svg
                      viewBox={`0 0 ${Math.max(320, chartBars.length * 72)} 155`}
                      className="w-full min-w-[320px] h-40"
                      role="img"
                      aria-label={t('বিষয়ভিত্তিক সঠিকতা চার্ট', 'Subject accuracy bar chart')}
                    >
                      {chartBars.map((bar, i) => {
                        const x = i * 72 + 16;
                        const barH = Math.max(4, Math.round((bar.pct / 100) * 95));
                        const y = 112 - barH;
                        const fill =
                          bar.pct >= 75 ? '#10b981' : bar.pct >= 60 ? '#D8B878' : '#f59e0b';
                        return (
                          <g key={bar.id}>
                            <rect
                              x={x}
                              y={y}
                              width={38}
                              height={barH}
                              rx={6}
                              fill={fill}
                            />
                            <text
                              x={x + 19}
                              y={y - 5}
                              textAnchor="middle"
                              className="fill-current text-[10px] font-mono font-semibold"
                            >
                              {bar.pct}%
                            </text>
                            <text
                              x={x + 19}
                              y={132}
                              textAnchor="middle"
                              className="fill-current opacity-70 text-[10px]"
                            >
                              {bar.label}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  </div>
                )}

                <div className="space-y-4">
                  {progress.map((p) => {
                    const sub = subjects.find((s) => s.id === p.subjectId);
                    const pct = p.totalAttempted > 0 ? Math.round((p.totalCorrect / p.totalAttempted) * 100) : 0;
                    return (
                      <div key={p.id} className="space-y-1.5">
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-medium">
                            {sub ? (lang === 'bn' ? sub.nameBn : sub.nameEn) : p.subjectId}
                          </span>
                          <span className="font-mono text-xs tabular-nums">
                            {p.totalCorrect}/{p.totalAttempted} ({pct}%)
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-[#F7F5F0] dark:bg-[#101714] overflow-hidden">
                          <div
                            className={`h-full ${
                              pct >= 75
                                ? 'bg-emerald-600'
                                : pct >= 60
                                ? 'bg-[#203A32] dark:bg-[#D8B878]'
                                : 'bg-amber-500'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-2">
              <h3 className="font-display text-base font-semibold">
                {t('শক্তিশালী বিষয় (৭৫%+)', 'Strong Subjects (≥ 75%)')}
              </h3>
              {strongSubjects.length === 0 ? (
                <p className="text-sm text-[#202824]/70 dark:text-[#F2EFE9]/70">
                  {t('এখনো কোনো বিষয়ে ৭৫%+ নির্ভুলতা হয়নি।', 'Keep practicing to unlock ≥ 75% mastery.')}
                </p>
              ) : (
                <ul className="list-disc list-inside text-sm space-y-1 text-emerald-700 dark:text-emerald-300">
                  {strongSubjects.map((name) => (
                    <li key={name}>{name}</li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-2">
              <h3 className="font-display text-base font-semibold">
                {t('দুর্বল বিষয় (৬০%-এর নিচে)', 'Weak Subjects (< 60%)')}
              </h3>
              {weakSubjects.length === 0 ? (
                <p className="text-sm text-[#202824]/70 dark:text-[#F2EFE9]/70">
                  {t('বর্তমানে কোনো দুর্বল বিষয় চিহ্নিত হয়নি।', 'No weak subjects flagged yet.')}
                </p>
              ) : (
                <ul className="list-disc list-inside text-sm space-y-1">
                  {weakSubjects.map((name) => (
                    <li key={name}>{name}</li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-2">
              <h3 className="font-display text-base font-semibold">
                {t('দুর্বল অধ্যায় শনাক্তকরণ (৬০%-এর নিচে)', 'Weak Chapters Detected (< 60%)')}
              </h3>
              {weakChapters.length === 0 ? (
                <p className="text-sm text-[#202824]/70 dark:text-[#F2EFE9]/70 font-mono tabular-nums">
                  {t(
                    `অনুশীলন: ${sessions.length} · কাস্টম/ব্যাটল: ${customExams.length} · মডেল টেস্ট: ${attempts.length}`,
                    `Sessions: ${sessions.length} · Custom/Battle: ${customExams.length} · Model tests: ${attempts.length}`
                  )}
                </p>
              ) : (
                <ul className="space-y-2 text-xs">
                  {weakChapters.map((wc) => (
                    <li key={wc.chapterId} className="flex items-center justify-between gap-2">
                      <Link
                        to={`/practice?subject=${wc.subjectId}&chapter=${wc.chapterId}`}
                        className="font-medium text-[#203A32] dark:text-[#D8B878] hover:underline truncate"
                      >
                        {wc.chapterTitle} ({wc.subjectTitle})
                      </Link>
                      <span className="font-mono text-amber-700 dark:text-amber-300 shrink-0 tabular-nums">
                        {wc.acc}%
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Mistake Pattern Analytics & Spaced Revision Queue */}
          {(() => {
            const totalWrongIds = Array.from(new Set(progress.flatMap((p) => p.wrongQuestionIds))).length;
            const extras = getExtrasState(firebaseUser.uid);
            const dueCardsCount = Object.values(extras.sm2Cards).filter(
              (r) => new Date(r.nextReviewIso).getTime() <= Date.now()
            ).length;
            const lowestAccuracyList = progress
              .filter((p) => p.totalAttempted > 0)
              .map((p) => {
                const sub = subjects.find((s) => s.id === p.subjectId);
                const acc = Math.round((p.totalCorrect / p.totalAttempted) * 100);
                const wrongCount = Math.max(0, p.totalAttempted - p.totalCorrect);
                return {
                  id: p.id,
                  subjectId: p.subjectId,
                  name: sub ? (lang === 'bn' ? sub.nameBn : sub.nameEn) : p.subjectId,
                  acc,
                  wrongCount,
                  attempted: p.totalAttempted,
                };
              })
              .sort((a, b) => a.acc - b.acc)
              .slice(0, 4);
            const errorRatePct = totalAttempted > 0 ? Math.round((totalWrong / totalAttempted) * 100) : 0;

            return (
              <section className="rounded-xl border border-amber-500/25 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-1">
                    <h3 className="font-display text-base font-bold flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                      <span>{t('ভুলের ধরন ও স্পেসড রিভিশন কিউ', 'Mistake Pattern & Spaced Revision Queue')}</span>
                    </h3>
                    <p className="text-xs text-[#202824]/70 dark:text-[#F2EFE9]/70">
                      {t(
                        `মোট ${totalWrongIds}টি ভুল প্রশ্ন রিভিউ কিউতে · ${dueCardsCount}টি SM-2 ফ্ল্যাশকার্ড ডিউ · গড় ভুল ${errorRatePct}%`,
                        `${totalWrongIds} wrong MCQs queued · ${dueCardsCount} SM-2 flashcards due · Error ratio ${errorRatePct}%`
                      )}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Link
                      to="/practice?mode=wrong_review"
                      className="px-3.5 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold"
                    >
                      {t('ভুল প্রশ্ন রিভিশন', 'Retry Wrong Questions')}
                    </Link>
                    <Link
                      to="/flashcards"
                      className="px-3.5 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 text-xs font-semibold"
                    >
                      {t('SM-2 ফ্ল্যাশকার্ড', 'SM-2 Review')}
                    </Link>
                    <Link
                      to="/library"
                      className="px-3.5 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 text-xs font-semibold"
                    >
                      {t('ভুলের খাতা খুলুন', 'Open Mistake Notebook')}
                    </Link>
                  </div>
                </div>

                {lowestAccuracyList.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {lowestAccuracyList.map((item) => (
                      <div
                        key={item.id}
                        className="p-3.5 rounded-lg border border-[#202824]/10 dark:border-white/10 bg-[#F7F5F0]/70 dark:bg-[#101714]/70 space-y-2"
                      >
                        <div className="space-y-1">
                          <p className="text-xs font-semibold truncate">{item.name}</p>
                          <p className="font-mono text-xs text-amber-700 dark:text-amber-300 tabular-nums">
                            {t(`সঠিকতা ${item.acc}% · ভুল ${item.wrongCount}/${item.attempted}`, `${item.acc}% accuracy · ${item.wrongCount}/${item.attempted} wrong`)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 pt-1 border-t border-[#202824]/10 dark:border-white/10">
                          <Link
                            to={`/practice?subject=${item.subjectId}`}
                            className="text-[11px] font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline"
                          >
                            {t('চর্চা', 'Practice')}
                          </Link>
                          <span className="text-[10px] opacity-40">·</span>
                          <Link
                            to={`/custom-exam?subject=${item.subjectId}&mode=revision`}
                            className="text-[11px] font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline"
                          >
                            {t('রিভিশন টেস্ট', 'Revision Test')}
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            );
          })()}
        </div>
      )}
    </StudentLayout>
  );
}

export function BookmarksPage() {
  const { t, lang } = useLanguage();
  const { firebaseUser, profile } = useAuth();
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [questions, setQuestions] = useState<McqQuestion[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [wrongIds, setWrongIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [askAiPayload, setAskAiPayload] = useState<AskAiContextPayload | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const [allQs, subjs] = await Promise.all([
          fetchMcqQuestions(),
          fetchSubjects(false),
        ]);
        if (!active) return;
        setQuestions(allQs);
        setSubjects(subjs);
        if (firebaseUser) {
          const [bms, prog] = await Promise.all([
            fetchUserBookmarks(firebaseUser.uid),
            fetchSubjectProgress(firebaseUser.uid),
          ]);
          if (!active) return;
          setBookmarks(bms);
          setWrongIds(Array.from(new Set(prog.flatMap((p) => p.wrongQuestionIds))));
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

  const studentClassId = academicYearToClassId(profile?.classId || profile?.academicYear);
  const studentGroupId = profile
    ? isJuniorClass(studentClassId)
      ? 'general'
      : profile.groupId || 'science'
    : 'all';
  const allowedSubjectIdSet = new Set(
    subjects
      .filter((s) =>
        matchesStudentClassAndGroup(s, studentClassId, studentGroupId, !profile || studentClassId === 'all')
      )
      .map((s) => s.id)
  );

  const visibleBookmarks = profile
    ? bookmarks.filter((bm) => allowedSubjectIdSet.size === 0 || allowedSubjectIdSet.has(bm.subjectId))
    : bookmarks;
  const visibleWrongIds = profile
    ? wrongIds.filter((qid) => {
        const q = questions.find((item) => item.id === qid);
        return !q || allowedSubjectIdSet.size === 0 || allowedSubjectIdSet.has(q.subjectId);
      })
    : wrongIds;

  const handleRemoveBookmark = async (bm: Bookmark) => {
    if (!firebaseUser) return;
    await toggleBookmark({
      userId: firebaseUser.uid,
      questionId: bm.questionId,
      questionType: bm.questionType,
      subjectId: bm.subjectId,
      chapterId: bm.chapterId,
    });
    setBookmarks((prev) => prev.filter((item) => item.id !== bm.id));
  };

  return (
    <StudentLayout
      title={t('বুকমার্ক ও ভুল প্রশ্ন', 'Bookmarks & Wrong Answers')}
      subtitle={t('সংরক্ষিত প্রশ্ন এবং ভুল উত্তরের তালিকা', 'Saved questions and incorrect items for targeted retry')}
    >
      {loading ? (
        <div className="h-36 rounded-xl bg-[#FFFFFF] dark:bg-[#17211D] animate-pulse" />
      ) : (
        <div className="space-y-6">
          <section className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-4">
            <h2 className="font-display text-base font-semibold">
              {t(`সংরক্ষিত বুকমার্ক (${visibleBookmarks.length})`, `Saved Bookmarks (${visibleBookmarks.length})`)}
            </h2>
            {visibleBookmarks.length === 0 ? (
              <p className="text-sm text-[#202824]/70 dark:text-[#F2EFE9]/70">
                {t('কোনো প্রশ্ন বুকমার্ক করা হয়নি।', 'No saved bookmarks yet.')}
              </p>
            ) : (
              <div className="space-y-3">
                {visibleBookmarks.map((bm) => {
                  const q = questions.find((item) => item.id === bm.questionId);
                  const sub = subjects.find((s) => s.id === bm.subjectId);
                  return (
                    <div
                      key={bm.id}
                      className="p-4 rounded-lg border border-[#202824]/10 dark:border-white/10 flex items-start justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <p className="text-xs text-[#315B4D] dark:text-[#D8B878]">
                          {bm.questionType.toUpperCase()}
                          {sub ? ` · ${lang === 'bn' ? sub.nameBn : sub.nameEn}` : ''}
                        </p>
                        <p className="text-sm font-medium">
                          {q ? q.questionText : bm.questionId}
                        </p>
                        {q && (
                          <p className="text-xs text-[#202824]/70 dark:text-[#F2EFE9]/70">
                            {t('সঠিক উত্তর', 'Answer')}: {q.options[q.correctIndex]}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveBookmark(bm)}
                        aria-label={t('বুকমার্ক সরান', 'Remove bookmark')}
                        className="p-2 rounded-lg text-red-700 dark:text-red-400 hover:bg-red-500/10 shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <section className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-base font-semibold">
                {t(`ভুল উত্তর দেওয়া প্রশ্ন (${visibleWrongIds.length})`, `Wrong Answer Review Queue (${visibleWrongIds.length})`)}
              </h2>
              {visibleWrongIds.length > 0 && (
                <Link
                  to="/practice?mode=wrong_review"
                  className="px-3.5 py-1.5 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold"
                >
                  {t('ভুল প্রশ্নগুলো পুনরায় প্র্যাকটিস করুন', 'Start Wrong-Answer Drill')}
                </Link>
              )}
            </div>
            {visibleWrongIds.length === 0 ? (
              <p className="text-sm text-[#202824]/70 dark:text-[#F2EFE9]/70">
                {t('ভুল উত্তরের তালিকায় কোনো প্রশ্ন নেই।', 'No wrong answers queued.')}
              </p>
            ) : (
              <ul className="space-y-2">
                {visibleWrongIds.map((qid) => {
                  const q = questions.find((item) => item.id === qid);
                  return (
                    <li
                      key={qid}
                      className="p-3.5 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] text-sm flex flex-wrap items-center justify-between gap-2"
                    >
                      <span>{q ? q.questionText : qid}</span>
                      {q && (
                        <button
                          type="button"
                          onClick={() =>
                            setAskAiPayload({
                              questionText: q.questionText,
                              options: q.options,
                              correctAnswer: q.options[q.correctIndex],
                              contextType: 'mcq',
                            })
                          }
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline shrink-0"
                        >
                          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t('AI দিয়ে বুঝুন', 'Ask AI')}</span>
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      )}
      <AskAiModal payload={askAiPayload} onClose={() => setAskAiPayload(null)} />
    </StudentLayout>
  );
}

export function NotificationsPage() {
  const { t } = useLanguage();
  const { firebaseUser } = useAuth();
  const [items, setItems] = useState<UserNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'streak' | 'notices'>('all');
  const [browserAlertMsg, setBrowserAlertMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        if (firebaseUser) {
          const list = await fetchUserNotifications(firebaseUser.uid);
          if (active) setItems(list);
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

  const handleMarkRead = async (id: string) => {
    await markNotificationRead(id);
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  };

  const handleMarkAllRead = async () => {
    if (!firebaseUser) return;
    const unreadIds = items.filter((n) => !n.isRead).map((n) => n.id);
    if (unreadIds.length === 0) return;
    await markAllNotificationsRead(firebaseUser.uid, unreadIds);
    setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const handleEnableBrowserAlerts = async () => {
    const res = await requestBrowserStudyReminder(
      t('RH Learn দৈনিক রিমাইন্ডার চালু হয়েছে!', 'RH Learn Study Reminders Enabled!'),
      t('প্রতিদিন চর্চা ধরে রাখতে সময়মতো সতর্কবার্তা পাবেন।', 'We will gently nudge you to protect your daily streak.')
    );
    if (res === 'granted') {
      setBrowserAlertMsg(t('ব্রাউজার রিমাইন্ডার সক্রিয় হয়েছে।', 'Browser reminders enabled.'));
    } else if (res === 'denied') {
      setBrowserAlertMsg(t('ব্রাউজার সেটিংস থেকে নোটিফিকেশন অনুমতি ব্লক করা আছে।', 'Browser notifications are blocked in site permissions.'));
    } else {
      setBrowserAlertMsg(t('এই ব্রাউজারে পুশ নোটিফিকেশন সমর্থিত নয়।', 'Browser notifications are not supported here.'));
    }
  };

  const streakTypes = new Set(['streak_missed', 'streak_milestone', 'daily_challenge', 'study_reminder']);
  const filteredItems = items.filter((n) => {
    if (filter === 'streak') return streakTypes.has(n.type);
    if (filter === 'notices') return !streakTypes.has(n.type);
    return true;
  });

  const unreadCount = items.filter((n) => !n.isRead).length;

  return (
    <StudentLayout
      title={t('নোটিফিকেশন ও স্ট্রিক কেন্দ্র', 'Notifications & Streak Alerts')}
      subtitle={t(
        'স্ট্রিক মাইলফলক, মিস-ডে সতর্কবার্তা, কৌতূহলী চ্যালেঞ্জ ও জরুরি নোটিশ',
        'Streak milestones, missed-day nudges, daily challenges, and academic notices'
      )}
    >
      <div className="space-y-5">
        <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'all', label: t(`সব (${items.length})`, `All (${items.length})`) },
                { id: 'streak', label: t('স্ট্রিক ও কৌতূহল', 'Streak & Prompts') },
                { id: 'notices', label: t('নোটিশ ও পরীক্ষা', 'Notices & Exams') },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  filter === tab.id
                    ? 'bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714]'
                    : 'bg-[#F7F5F0] dark:bg-[#101714] text-[#202824]/80 dark:text-[#F2EFE9]/80'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleEnableBrowserAlerts}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#202824]/15 dark:border-white/15 text-xs font-semibold hover:bg-black/5 dark:hover:bg-white/5"
            >
              <BellRing className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t('ব্রাউজার রিমাইন্ডার চালু করুন', 'Enable Browser Alerts')}</span>
            </button>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold"
              >
                <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t('সব পঠিত করুন', 'Mark All Read')}</span>
              </button>
            )}
          </div>
        </div>

        {browserAlertMsg && (
          <p className="text-xs font-medium text-[#203A32] dark:text-[#D8B878] px-1">
            {browserAlertMsg}
          </p>
        )}

        {loading ? (
          <div className="h-32 rounded-xl bg-[#FFFFFF] dark:bg-[#17211D] animate-pulse" />
        ) : filteredItems.length === 0 ? (
          <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-8 text-center space-y-2">
            <Bell className="w-8 h-8 mx-auto text-[#203A32] dark:text-[#D8B878]" />
            <p className="text-sm text-[#202824]/70 dark:text-[#F2EFE9]/70">
              {t('এই বিভাগে কোনো নোটিফিকেশন নেই।', 'No notifications in this category yet.')}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredItems.map((n) => {
              const isMissed = n.type === 'streak_missed';
              const isMilestone = n.type === 'streak_milestone';
              const isDaily = n.type === 'daily_challenge';

              return (
                <div
                  key={n.id}
                  className={`rounded-xl border p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 ${
                    n.isRead
                      ? 'border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF]/65 dark:bg-[#17211D]/65'
                      : isMissed
                      ? 'border-amber-500/45 bg-amber-500/8 dark:bg-amber-500/10'
                      : isMilestone
                      ? 'border-emerald-600/40 bg-emerald-600/8 dark:bg-emerald-500/10'
                      : 'border-[#203A32]/30 dark:border-[#D8B878]/40 bg-[#FFFFFF] dark:bg-[#17211D]'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="mt-0.5 shrink-0">
                      {isMissed || isMilestone ? (
                        <Flame
                          className={`w-5 h-5 ${
                            isMissed ? 'text-amber-500' : 'text-emerald-600 dark:text-emerald-400'
                          }`}
                          aria-hidden="true"
                        />
                      ) : isDaily ? (
                        <Zap className="w-5 h-5 text-[#203A32] dark:text-[#D8B878]" aria-hidden="true" />
                      ) : (
                        <Bell className="w-5 h-5 text-[#203A32] dark:text-[#D8B878]" aria-hidden="true" />
                      )}
                    </div>
                    <div className="space-y-1.5 min-w-0">
                      <p className="text-sm font-semibold">{n.title}</p>
                      <p className="text-sm text-[#202824]/75 dark:text-[#F2EFE9]/75 leading-relaxed">
                        {n.message}
                      </p>
                      {n.linkTo && (
                        <Link
                          to={n.linkTo}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline pt-1"
                        >
                          <span>{t('এখনই শুরু করুন', 'Open Now')}</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </Link>
                      )}
                    </div>
                  </div>

                  {!n.isRead && (
                    <button
                      type="button"
                      onClick={() => handleMarkRead(n.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#202824]/15 dark:border-white/15 text-xs font-medium shrink-0 self-start"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{t('পঠিত', 'Mark Read')}</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </StudentLayout>
  );
}

export function ProfilePage() {
  const { t, lang } = useLanguage();
  const {
    firebaseUser,
    profile,
    saveUserProfile,
    isEmailVerified,
    resendVerificationEmail,
    refreshUserStatus,
  } = useAuth();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [fullName, setFullName] = useState('');
  const [collegeName, setCollegeName] = useState('');
  const [educationBoard, setEducationBoard] = useState<EducationBoard>('Dhaka');
  const [classId, setClassId] = useState<AcademicClassId>('hsc-1st');
  const [academicYear, setAcademicYear] = useState<AcademicYear>('HSC 1st Year');
  const [sessionYear, setSessionYear] = useState('2025-26');
  const [groupId, setGroupId] = useState<HscGroupId>('science');
  const [selectedSubjectIds, setSelectedSubjectIds] = useState<string[]>([]);
  const [dailyTargetMinutes, setDailyTargetMinutes] = useState(30);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [verifyMsg, setVerifyMsg] = useState<string | null>(null);

  const [parentCodeInput, setParentCodeInput] = useState('');
  const [parentSyncMsg, setParentSyncMsg] = useState<string | null>(null);
  const [syncingParent, setSyncingParent] = useState(false);

  const [referralCount, setReferralCount] = useState(0);
  const [claimCode, setClaimCode] = useState('');
  const [referralMsg, setReferralMsg] = useState<string | null>(null);
  const [claimingReferral, setClaimingReferral] = useState(false);

  const [classChangeRequests, setClassChangeRequests] = useState<ClassChangeRequest[]>([]);
  const [showChangeForm, setShowChangeForm] = useState(false);
  const [reqClassId, setReqClassId] = useState<AcademicClassId>('hsc-1st');
  const [reqGroupId, setReqGroupId] = useState<HscGroupId>('science');
  const [reqReason, setReqReason] = useState('');
  const [reqSubmitting, setReqSubmitting] = useState(false);
  const [reqFeedback, setReqFeedback] = useState<string | null>(null);

  const isClassLocked = profile ? profile.classLocked !== false : true;

  const boards: EducationBoard[] = [
    'Dhaka', 'Rajshahi', 'Cumilla', 'Jashore', 'Chattogram',
    'Barishal', 'Sylhet', 'Dinajpur', 'Mymensingh', 'Madrasah', 'Technical',
  ];

  useEffect(() => {
    fetchSubjects(false)
      .then((dbSubjs) => {
        const map = new Map<string, Subject>();
        SCHOOL_SUBJECTS_PACK.forEach((s) => map.set(s.id, { ...s, createdAt: '', updatedAt: '' }));
        dbSubjs.forEach((s) => map.set(s.id, s));
        setSubjects(Array.from(map.values()));
      })
      .catch(console.error);
  }, []);

  useEffect(() => {
    if (profile) {
      const rawClass = profile.classId || academicYearToClassId(profile.academicYear);
      const resolvedClass: AcademicClassId = rawClass === 'all' ? 'hsc-1st' : rawClass;
      setFullName(profile.fullName || '');
      setCollegeName(profile.collegeName || '');
      setEducationBoard(profile.educationBoard || 'Dhaka');
      setClassId(resolvedClass);
      setAcademicYear(profile.academicYear || classIdToAcademicYear(resolvedClass));
      setSessionYear(profile.sessionYear || '2025-26');
      setGroupId(isJuniorClass(resolvedClass) ? 'general' : profile.groupId || 'science');
      setSelectedSubjectIds(profile.selectedSubjectIds || []);
      setDailyTargetMinutes(profile.dailyTargetMinutes || 30);
      setParentCodeInput(
        profile.parentLinkCode || `PRT-${(profile.uid || '').slice(0, 6).toUpperCase()}`
      );
    }
  }, [profile]);

  useEffect(() => {
    if (!firebaseUser) return;
    void fetchMyReferrals(firebaseUser.uid)
      .then((list) => setReferralCount(list.length))
      .catch(() => {});
    void fetchMyClassChangeRequests(firebaseUser.uid)
      .then(setClassChangeRequests)
      .catch(() => {});
  }, [firebaseUser]);

  const handleClassChange = (nextClass: AcademicClassId) => {
    setClassId(nextClass);
    setAcademicYear(classIdToAcademicYear(nextClass));
    if (isJuniorClass(nextClass)) {
      setGroupId('general');
    } else if (groupId === 'general') {
      setGroupId('science');
    }
  };

  const visibleSubjects = subjects.filter((s) =>
    matchesStudentClassAndGroup(s, classId, groupId)
  );
  const displaySubjects = visibleSubjects.length > 0 ? visibleSubjects : subjects;

  const toggleSubject = (id: string) => {
    setSelectedSubjectIds((prev) =>
      prev.includes(id)
        ? prev.filter((s) => s !== id)
        : prev.length < 15
        ? [...prev, id]
        : prev
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      setMessage(t('পূর্ণ নাম কমপক্ষে ২ অক্ষরের হতে হবে।', 'Full name must be at least 2 characters.'));
      return;
    }
    setSaving(true);
    setMessage(null);
    try {
      const safeGroup: HscGroupId = isJuniorClass(classId) ? 'general' : groupId;
      const validIds = new Set(
        subjects
          .filter((s) => matchesStudentClassAndGroup(s, classId, safeGroup))
          .map((s) => s.id)
      );
      const cleanedSubjectIds =
        validIds.size > 0
          ? selectedSubjectIds.filter((id) => validIds.has(id))
          : selectedSubjectIds;
      setSelectedSubjectIds(cleanedSubjectIds);
      await saveUserProfile({
        fullName,
        collegeName,
        educationBoard,
        classId,
        academicYear: classIdToAcademicYear(classId),
        sessionYear: sessionYear.trim(),
        groupId: safeGroup,
        selectedSubjectIds: cleanedSubjectIds,
        dailyTargetMinutes,
        parentLinkCode: parentCodeInput.trim().toUpperCase(),
      });
      setMessage(t('প্রোফাইল সফলভাবে হালনাগাদ হয়েছে।', 'Profile updated successfully.'));
    } catch (err) {
      console.error(err);
      setMessage(t('প্রোফাইল সংরক্ষণে সমস্যা হয়েছে।', 'Could not update profile.'));
    } finally {
      setSaving(false);
    }
  };

  const handleSyncParentSnapshot = async () => {
    if (!firebaseUser) return;
    setSyncingParent(true);
    setParentSyncMsg(null);
    try {
      const code = (parentCodeInput || `PRT-${firebaseUser.uid.slice(0, 6)}`)
        .trim()
        .toUpperCase();
      const [lbProf, attendanceList, customList] = await Promise.all([
        fetchMyLeaderboardProfile(firebaseUser.uid).catch(() => null),
        fetchAttendanceLogs(firebaseUser.uid).catch(() => []),
        fetchCustomExamResults(firebaseUser.uid).catch(() => []),
      ]);
      const recentSummary =
        customList.length > 0
          ? customList
              .slice(0, 3)
              .map((c) => `${c.title}: ${c.score}/${c.totalQuestions}`)
              .join(' | ')
          : t('নিয়মিত অধ্যায়ভিত্তিক অনুশীলন চলছে।', 'Active in daily chapter practice.');

      await generateOrSyncParentLink({
        studentUid: firebaseUser.uid,
        studentName: fullName || profile?.fullName || firebaseUser.email || 'Student',
        linkCode: code,
        classId,
        groupId: isJuniorClass(classId) ? 'general' : groupId,
        academicYear: classIdToAcademicYear(classId),
        streakDays: lbProf?.streakDays ?? 0,
        xp: lbProf?.xp ?? 0,
        totalSolved: lbProf?.totalSolved ?? 0,
        totalCorrect: lbProf?.totalCorrect ?? 0,
        attendanceDays: attendanceList.length,
        recentScoresSummary: recentSummary,
      });
      setParentCodeInput(code);
      setParentSyncMsg(
        t(
          `অভিভাবক স্ন্যাপশট আপডেট হয়েছে! কোড: ${code}`,
          `Parent snapshot synced! Share code: ${code}`
        )
      );
    } catch (err) {
      console.error(err);
      setParentSyncMsg(t('স্ন্যাপশট সিঙ্ক করতে সমস্যা হয়েছে।', 'Could not sync parent snapshot.'));
    } finally {
      setSyncingParent(false);
    }
  };

  const handleClaimReferral = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !claimCode.trim()) return;
    setClaimingReferral(true);
    setReferralMsg(null);
    try {
      let deviceHash = localStorage.getItem('rh_device_hash');
      if (!deviceHash) {
        deviceHash = `${navigator.userAgent.length}-${screen.width}x${screen.height}-${Math.random().toString(36).slice(2, 10)}`;
        localStorage.setItem('rh_device_hash', deviceHash);
      }
      const token = await firebaseUser.getIdToken();
      const resp = await fetch('/api/referral/claim', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          referrerCode: claimCode.trim().toUpperCase(),
          deviceHash,
          myReferralCode: profile?.referralCode,
        }),
      });
      const data = (await resp.json()) as {
        status?: string;
        error?: string;
        referrerCode?: string;
        securityEvent?: { eventType: string; severity: 'low' | 'medium' | 'high'; details: string };
      };
      if (resp.status === 403 || resp.status === 429) {
        await logSecurityEvent(
          data.securityEvent
            ? { userId: firebaseUser.uid, ...data.securityEvent }
            : {
                userId: firebaseUser.uid,
                eventType: 'referral_claim_blocked',
                severity: 'medium',
                details: data.error || `HTTP ${resp.status} during referral claim`,
              }
        );
        setReferralMsg(data.error || t('রেফারেল যাচাই করা যায়নি।', 'Referral claim rejected.'));
        return;
      }
      if (!resp.ok || data.status !== 'verified') {
        setReferralMsg(data.error || t('সঠিক রেফারেল কোড দিন।', 'Invalid referral code.'));
        return;
      }
      await claimReferralRecord({
        referrerCode: data.referrerCode || claimCode.trim().toUpperCase(),
        referrerUid: data.referrerCode || claimCode.trim().toUpperCase(),
        referredUid: firebaseUser.uid,
        deviceHash,
      });
      setClaimCode('');
      setReferralMsg(
        t(
          'রেফারেল সফলভাবে যাচাই ও সংরক্ষিত হয়েছে!',
          'Referral verified and recorded!'
        )
      );
    } catch (err) {
      console.error(err);
      setReferralMsg(t('রেফারেল প্রক্রিয়ায় ত্রুটি হয়েছে।', 'Failed to verify referral code.'));
    } finally {
      setClaimingReferral(false);
    }
  };

  const copyText = (text: string, label: string) => {
    void navigator.clipboard?.writeText(text).catch(() => {});
    setMessage(label);
  };

  const myReferralCode =
    profile?.referralCode || `RH${(firebaseUser?.uid || '').slice(0, 6).toUpperCase()}`;

  return (
    <StudentLayout title={t('শিক্ষার্থী প্রোফাইল (Class 6–12)', 'Student Profile (Class 6–12)')}>
      {!firebaseUser ? (
        <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-8 text-center space-y-3">
          <User className="w-8 h-8 mx-auto text-[#203A32] dark:text-[#D8B878]" />
          <p className="text-sm">{t('প্রোফাইল দেখতে সাইন ইন করুন।', 'Sign in to manage your profile.')}</p>
          <Link to="/login" className="inline-flex px-4 py-2 rounded-lg bg-[#203A32] text-white text-xs font-semibold">
            {t('সাইন ইন', 'Sign In')}
          </Link>
        </div>
      ) : (
        <div className="space-y-6 max-w-2xl">
          <form
            onSubmit={handleSave}
            className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-5"
          >
            <div className="rounded-lg border border-[#202824]/10 dark:border-white/10 bg-[#F7F5F0] dark:bg-[#101714] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-medium text-[#202824]/60 dark:text-[#F2EFE9]/60">
                    {t('শিক্ষার্থী আইডি (Student ID)', 'Student ID')}
                  </p>
                  <p className="font-mono text-sm font-semibold tabular-nums text-[#203A32] dark:text-[#D8B878]">
                    RH-{firebaseUser.uid.slice(0, 8).toUpperCase()}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[11px] font-medium text-[#202824]/60 dark:text-[#F2EFE9]/60">
                    {t('ইমেইল যাচাই অবস্থা', 'Verification Status')}
                  </p>
                  <p className="text-xs font-semibold">
                    {isEmailVerified
                      ? t('যাচাইকৃত', 'Verified')
                      : t('অপেক্ষমাণ', 'Pending verification')}
                  </p>
                </div>
              </div>
              {(() => {
                const extras = getExtrasState(firebaseUser.uid);
                const equipped = REWARD_CATALOG.find((r) => r.id === extras.equippedTitleId);
                return (
                  <div className="pt-2.5 border-t border-[#202824]/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap items-center gap-3 font-mono tabular-nums">
                      <span>{extras.studyCoins} {t('কয়েন', 'Coins')}</span>
                      <span>·</span>
                      <span>{extras.skillPoints} {t('স্কিল পয়েন্ট', 'Skill Pts')}</span>
                      <span>·</span>
                      <span>{extras.streakShields} {t('স্ট্রিক শিল্ড', 'Shields')}</span>
                    </div>
                    <Link
                      to="/tasks"
                      className="font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline"
                    >
                      {equipped
                        ? t(equipped.titleBn, equipped.titleEn)
                        : t('রিওয়ার্ড ও উপাধি দেখুন', 'Open Reward Vault')}
                    </Link>
                  </div>
                );
              })()}
            </div>

            {!isEmailVerified && (
              <div className="rounded-lg border border-amber-500/35 bg-amber-500/10 p-3.5 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-[#202824]/85 dark:text-[#F2EFE9]/85">
                  {t(
                    'আপনার ইমেইল যাচাই এখনো সম্পন্ন হয়নি। ইনবক্স বা স্প্যাম চেক করুন।',
                    'Email verification is pending. Check your inbox or spam folder.'
                  )}
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await resendVerificationEmail();
                        setVerifyMsg(t('ভেরিফিকেশন ইমেইল পাঠানো হয়েছে।', 'Verification email sent.'));
                      } catch {
                        setVerifyMsg(t('কিছুক্ষণ পর আবার চেষ্টা করুন।', 'Please wait a moment before retrying.'));
                      }
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold"
                  >
                    <MailCheck className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t('পুনরায় ইমেইল পাঠান', 'Resend Email')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => refreshUserStatus()}
                    className="px-3 py-1.5 rounded-lg border border-[#202824]/15 dark:border-white/15 text-xs font-semibold"
                  >
                    {t('স্ট্যাটাস রিফ্রেশ', 'Refresh Status')}
                  </button>
                </div>
                {verifyMsg && <p className="w-full text-xs font-medium">{verifyMsg}</p>}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1.5">{t('পূর্ণ নাম', 'Full Name')}</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={t('যেমন: আপনার পূর্ণ নাম', 'e.g., Md Humaun Husen Rahi')}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5">{t('ইমেইল', 'Email')}</label>
                <input
                  type="email"
                  disabled
                  value={firebaseUser.email || ''}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0]/60 dark:bg-[#101714]/60 text-sm opacity-70"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5">{t('স্কুল / কলেজের নাম', 'School / College Name')}</label>
                <input
                  type="text"
                  value={collegeName}
                  onChange={(e) => setCollegeName(e.target.value)}
                  placeholder={t('যেমন: বালাগঞ্জ সরকারি কলেজ / পাইলট স্কুল', 'e.g., Dhaka College / Govt Pilot High School')}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5">{t('শিক্ষা বোর্ড', 'Education Board')}</label>
                <select
                  value={educationBoard}
                  onChange={(e) => setEducationBoard(e.target.value as EducationBoard)}
                  className="w-full px-3 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
                >
                  {boards.map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="flex items-center justify-between text-xs font-medium mb-1.5">
                  <span>{t('শ্রেণি', 'Class')}</span>
                  {isClassLocked && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                      <Lock className="w-3 h-3" aria-hidden="true" />
                      {t('লকড', 'Locked')}
                    </span>
                  )}
                </label>
                <select
                  value={classId}
                  disabled={isClassLocked}
                  onChange={(e) => handleClassChange(e.target.value as AcademicClassId)}
                  className="w-full px-3 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm disabled:opacity-65"
                >
                  {ALL_CLASS_OPTIONS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {lang === 'bn' ? c.nameBn : c.nameEn}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5">{t('বিভাগ', 'Group')}</label>
                <select
                  value={isJuniorClass(classId) ? 'general' : groupId}
                  disabled={isClassLocked || isJuniorClass(classId)}
                  onChange={(e) => setGroupId(e.target.value as HscGroupId)}
                  className="w-full px-3 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm disabled:opacity-65"
                >
                  {isJuniorClass(classId) ? (
                    <option value="general">{t('সাধারণ', 'General')}</option>
                  ) : (
                    <>
                      <option value="science">{t('বিজ্ঞান', 'Science')}</option>
                      <option value="humanities">{t('মানবিক', 'Humanities')}</option>
                      <option value="business-studies">{t('ব্যবসায় শিক্ষা', 'Business Studies')}</option>
                    </>
                  )}
                </select>
              </div>
              {isClassLocked && (
                <div className="sm:col-span-2 rounded-lg border border-amber-500/25 bg-amber-500/10 p-3 space-y-2.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[#202824]/85 dark:text-[#F2EFE9]/85">
                      <Lock className="w-3.5 h-3.5 text-amber-700 dark:text-amber-300 shrink-0" aria-hidden="true" />
                      {t('শ্রেণি বদলাতে অ্যাডমিনের অনুমোদন লাগবে।', 'Class change requires admin approval.')}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setReqClassId(classId);
                        setReqGroupId(isJuniorClass(classId) ? 'general' : groupId);
                        setReqFeedback(null);
                        setShowChangeForm((prev) => !prev);
                      }}
                      className="font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline"
                    >
                      {showChangeForm ? t('বন্ধ করুন', 'Close') : t('পরিবর্তনের আবেদন', 'Request Change')}
                    </button>
                  </div>

                  {showChangeForm && (
                    <div className="pt-2 border-t border-amber-500/20 space-y-2.5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <select
                          value={reqClassId}
                          onChange={(e) => {
                            const next = e.target.value as AcademicClassId;
                            setReqClassId(next);
                            setReqGroupId(isJuniorClass(next) ? 'general' : reqGroupId === 'general' ? 'science' : reqGroupId);
                          }}
                          className="px-2.5 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-white dark:bg-[#17211D] text-xs"
                        >
                          {ALL_CLASS_OPTIONS.map((c) => (
                            <option key={c.id} value={c.id}>
                              {lang === 'bn' ? c.nameBn : c.nameEn}
                            </option>
                          ))}
                        </select>
                        <select
                          value={isJuniorClass(reqClassId) ? 'general' : reqGroupId}
                          disabled={isJuniorClass(reqClassId)}
                          onChange={(e) => setReqGroupId(e.target.value as HscGroupId)}
                          className="px-2.5 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-white dark:bg-[#17211D] text-xs disabled:opacity-65"
                        >
                          {isJuniorClass(reqClassId) ? (
                            <option value="general">{t('সাধারণ', 'General')}</option>
                          ) : (
                            <>
                              <option value="science">{t('বিজ্ঞান', 'Science')}</option>
                              <option value="humanities">{t('মানবিক', 'Humanities')}</option>
                              <option value="business-studies">{t('ব্যবসায় শিক্ষা', 'Business Studies')}</option>
                            </>
                          )}
                        </select>
                      </div>
                      <input
                        type="text"
                        value={reqReason}
                        onChange={(e) => setReqReason(e.target.value)}
                        placeholder={t('কারণ (সংক্ষেপে)', 'Short reason')}
                        className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-white dark:bg-[#17211D] text-xs"
                      />
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={reqSubmitting || reqReason.trim().length < 3}
                          onClick={async () => {
                            if (!firebaseUser) return;
                            const nextGroup: HscGroupId = isJuniorClass(reqClassId)
                              ? 'general'
                              : reqGroupId === 'general'
                              ? 'science'
                              : reqGroupId;
                            if (reqClassId === classId && nextGroup === (isJuniorClass(classId) ? 'general' : groupId)) {
                              setReqFeedback(t('ভিন্ন শ্রেণি বা বিভাগ নির্বাচন করুন।', 'Pick a different class or group.'));
                              return;
                            }
                            setReqSubmitting(true);
                            setReqFeedback(null);
                            try {
                              const created = await submitClassChangeRequest({
                                userId: firebaseUser.uid,
                                studentName: fullName || profile?.fullName || 'Student',
                                studentEmail: firebaseUser.email || '',
                                currentClassId: classId,
                                currentGroupId: isJuniorClass(classId) ? 'general' : groupId,
                                requestedClassId: reqClassId,
                                requestedGroupId: nextGroup,
                                reason: reqReason.trim(),
                              });
                              setClassChangeRequests((prev) => [created, ...prev]);
                              setReqReason('');
                              setShowChangeForm(false);
                              setReqFeedback(t('আবেদন পাঠানো হয়েছে।', 'Request sent to admin.'));
                            } catch (err) {
                              console.error(err);
                              setReqFeedback(t('আবেদন পাঠানো যায়নি।', 'Failed to send request.'));
                            } finally {
                              setReqSubmitting(false);
                            }
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] font-semibold text-xs disabled:opacity-50"
                        >
                          <Send className="w-3 h-3" aria-hidden="true" />
                          <span>{reqSubmitting ? t('পাঠানো হচ্ছে...', 'Sending...') : t('আবেদন পাঠান', 'Submit Request')}</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {reqFeedback && (
                    <p className="font-medium text-[#203A32] dark:text-[#D8B878]">{reqFeedback}</p>
                  )}

                  {classChangeRequests.length > 0 && (
                    <div className="pt-2 border-t border-amber-500/20 space-y-1.5">
                      {classChangeRequests.slice(0, 3).map((req) => (
                        <div key={req.id} className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                          <span>
                            {req.currentClassId} → <strong>{req.requestedClassId}</strong> ({req.requestedGroupId})
                          </span>
                          <span
                            className={`font-semibold ${
                              req.status === 'approved'
                                ? 'text-emerald-700 dark:text-emerald-300'
                                : req.status === 'rejected'
                                ? 'text-red-700 dark:text-red-300'
                                : 'text-amber-700 dark:text-amber-300'
                            }`}
                          >
                            {req.status === 'approved'
                              ? t('অনুমোদিত', 'Approved')
                              : req.status === 'rejected'
                              ? t('প্রত্যাখ্যাত', 'Rejected')
                              : t('অপেক্ষমাণ', 'Pending')}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
              <div>
                <label className="block text-xs font-medium mb-1.5">{t('সেশন / শিক্ষাবর্ষ', 'Academic Session')}</label>
                <input
                  type="text"
                  value={sessionYear}
                  onChange={(e) => setSessionYear(e.target.value)}
                  placeholder="2025-26"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5">{t('দৈনিক পড়াশোনার লক্ষ্য (মিনিট)', 'Daily Target (minutes)')}</label>
                <input
                  type="number"
                  min={5}
                  max={600}
                  value={dailyTargetMinutes}
                  onChange={(e) => setDailyTargetMinutes(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm font-mono tabular-nums"
                />
              </div>
            </div>

            {displaySubjects.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-medium">
                  {t(`নির্বাচিত বিষয়সমূহ (${academicYear})`, `Selected Subjects (${academicYear})`)}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {displaySubjects.map((sub) => (
                    <label
                      key={sub.id}
                      className="flex items-center gap-2.5 p-2.5 rounded-lg border border-[#202824]/10 dark:border-white/10 text-sm cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedSubjectIds.includes(sub.id)}
                        onChange={() => toggleSubject(sub.id)}
                      />
                      <span className="truncate">{lang === 'bn' ? sub.nameBn : sub.nameEn}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {message && <p className="text-sm text-[#203A32] dark:text-[#D8B878]">{message}</p>}

            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-sm font-semibold min-h-[42px] disabled:opacity-50"
            >
              {saving ? t('সংরক্ষণ হচ্ছে...', 'Saving...') : t('প্রোফাইল সংরক্ষণ করুন', 'Save Profile')}
            </button>
          </form>

          {/* Parent Read-Only Link Code & Sync */}
          <section className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold flex items-center gap-2">
                <Users className="w-4 h-4 text-[#203A32] dark:text-[#D8B878]" aria-hidden="true" />
                <span>{t('অভিভাবক পর্যবেক্ষণ কোড (Parent Link)', 'Guardian / Parent Link Code')}</span>
              </h2>
              <Link to="/parent" className="text-xs font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline">
                {t('অভিভাবক পোর্টাল দেখুন', 'Open Parent Portal')}
              </Link>
            </div>
            <p className="text-xs text-[#202824]/70 dark:text-[#F2EFE9]/70">
              {t(
                'অভিভাবক এই কোড ব্যবহার করে শুধুমাত্র পড়ার মোডে (Read-only) আপনার অগ্রগতি, স্ট্রিক ও উপস্থিতি দেখতে পারবেন।',
                'Parents can enter this code in the read-only Parent Portal to view your streak, XP, attendance, and recent scores.'
              )}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                readOnly
                value={parentCodeInput}
                aria-label={t('অভিভাবক কোড', 'Parent Link Code')}
                className="px-3.5 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] font-mono text-sm font-bold"
              />
              <button
                type="button"
                onClick={() => copyText(parentCodeInput, t('অভিভাবক কোড কপি হয়েছে!', 'Parent link code copied!'))}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 text-xs font-semibold"
              >
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t('কপি', 'Copy')}</span>
              </button>
              <button
                type="button"
                disabled={syncingParent}
                onClick={() => void handleSyncParentSnapshot()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold disabled:opacity-50"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{syncingParent ? t('সিঙ্ক হচ্ছে...', 'Syncing...') : t('স্ন্যাপশট সিঙ্ক করুন', 'Sync Parent Snapshot')}</span>
              </button>
            </div>
            {parentSyncMsg && (
              <p className="text-xs font-medium text-[#203A32] dark:text-[#D8B878]">{parentSyncMsg}</p>
            )}
          </section>

          {/* Referral Hub */}
          <section className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold flex items-center gap-2">
                <Gift className="w-4 h-4 text-[#203A32] dark:text-[#D8B878]" aria-hidden="true" />
                <span>{t('সহপাঠী রেফারেল হাব', 'Peer Referral Hub')}</span>
              </h2>
              <span className="font-mono text-xs font-semibold text-[#315B4D] dark:text-[#D8B878] tabular-nums">
                {referralCount} {t('জন আমন্ত্রিত', 'Verified Referrals')}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-[#202824]/70 dark:text-[#F2EFE9]/70">{t('আপনার কোড:', 'Your Code:')}</span>
              <code className="px-3 py-1.5 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] border border-[#202824]/10 dark:border-white/10 font-mono text-xs font-bold">
                {myReferralCode}
              </code>
              <button
                type="button"
                onClick={() => copyText(myReferralCode, t('রেফারেল কোড কপি হয়েছে!', 'Referral code copied!'))}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#202824]/15 dark:border-white/15 text-xs font-semibold"
              >
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t('কপি', 'Copy')}</span>
              </button>
            </div>
            <form onSubmit={handleClaimReferral} className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={claimCode}
                onChange={(e) => setClaimCode(e.target.value)}
                placeholder={t('বন্ধুর রেফারেল কোড লিখুন (যেমন: RHAB12CD)', 'Enter a friend’s referral code...')}
                className="flex-1 min-w-[200px] px-3.5 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-xs font-mono"
              />
              <button
                type="submit"
                disabled={claimingReferral || !claimCode.trim()}
                className="px-4 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold disabled:opacity-50"
              >
                {claimingReferral ? t('যাচাই হচ্ছে...', 'Verifying...') : t('কোড ব্যবহার করুন', 'Claim Referral')}
              </button>
            </form>
            {referralMsg && (
              <p className="text-xs font-medium text-[#203A32] dark:text-[#D8B878]">{referralMsg}</p>
            )}
          </section>
        </div>
      )}
    </StudentLayout>
  );
}

export function SettingsPage() {
  const { lang, setLang, t } = useLanguage();
  const { theme, setTheme } = useTheme();
  const { firebaseUser, profile, saveUserProfile, flushPendingOfflineSync, changePassword } = useAuth();
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [pwSaving, setPwSaving] = useState(false);
  const [pwFeedback, setPwFeedback] = useState<string | null>(null);

  const [lowDataMode, setLowDataMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('rh_low_data_mode') === '1' || Boolean(profile?.lowDataMode);
    } catch {
      return Boolean(profile?.lowDataMode);
    }
  });
  const [queueCount, setQueueCount] = useState(() => getOfflineQueue().length);
  const [syncMsg, setSyncMsg] = useState<string | null>(null);
  const [syncingQueue, setSyncingQueue] = useState(false);

  const isPasswordAccount = Boolean(
    firebaseUser?.providerData?.some((p) => p.providerId === 'password')
  );

  const handleToggleLowData = async () => {
    const next = !lowDataMode;
    setLowDataMode(next);
    try {
      localStorage.setItem('rh_low_data_mode', next ? '1' : '0');
    } catch {
      // Ignore storage restrictions
    }
    if (firebaseUser) {
      await saveUserProfile({ lowDataMode: next }).catch(() => {});
    }
  };

  const handleFlushQueue = async () => {
    setSyncingQueue(true);
    setSyncMsg(null);
    try {
      const synced = await flushPendingOfflineSync();
      setQueueCount(getOfflineQueue().length);
      setSyncMsg(
        synced > 0
          ? t(`${synced}টি অফলাইন কার্যক্রম সফলভাবে সিঙ্ক হয়েছে!`, `Synced ${synced} pending offline actions!`)
          : t('সিঙ্ক করার মতো কোনো পেন্ডিং তথ্য নেই।', 'No pending offline actions to sync.')
      );
    } catch {
      setSyncMsg(t('অফলাইন সিঙ্ক করতে সমস্যা হয়েছে।', 'Offline sync failed. Try again when online.'));
    } finally {
      setSyncingQueue(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwFeedback(null);
    if (newPw.length < 6) {
      setPwFeedback(t('নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।', 'New password must be at least 6 characters.'));
      return;
    }
    if (newPw !== confirmPw) {
      setPwFeedback(t('নতুন পাসওয়ার্ড দুটি মেলেনি।', 'New passwords do not match.'));
      return;
    }
    setPwSaving(true);
    try {
      await changePassword(currentPw, newPw);
      setCurrentPw('');
      setNewPw('');
      setConfirmPw('');
      setPwFeedback(t('পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে।', 'Password updated successfully.'));
    } catch {
      setPwFeedback(
        t(
          'বর্তমান পাসওয়ার্ড ভুল অথবা নিরাপত্তা যাচাই ব্যর্থ হয়েছে। আবার চেষ্টা করুন।',
          'Current password is incorrect or re-authentication failed. Please try again.'
        )
      );
    } finally {
      setPwSaving(false);
    }
  };

  return (
    <StudentLayout
      title={t('সেটিংস ও নিরাপত্তা', 'Settings & Security')}
      subtitle={t('ভাষা, থিম, লো-ডাটা মোড, অফলাইন সিঙ্ক এবং পাসওয়ার্ড পরিচালনা করুন', 'Customize language, theme, low-data mode, offline queue, and security')}
    >
      <div className="max-w-2xl space-y-6">
        <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <Globe className="w-5 h-5 text-[#203A32] dark:text-[#D8B878]" aria-hidden="true" />
            <h2 className="font-display text-base font-semibold">
              {t('ভাষা নির্বাচন (Language)', 'Language Preference')}
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setLang('bn')}
              className={`py-2.5 px-4 rounded-lg border text-sm font-medium transition-colors min-h-[44px] ${
                lang === 'bn'
                  ? 'border-[#203A32] bg-[#203A32] text-white dark:border-[#D8B878] dark:bg-[#D8B878] dark:text-[#101714]'
                  : 'border-[#202824]/15 dark:border-white/15 hover:bg-[#F7F5F0] dark:hover:bg-white/5'
              }`}
            >
              বাংলা (প্রাথমিক)
            </button>
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`py-2.5 px-4 rounded-lg border text-sm font-medium transition-colors min-h-[44px] ${
                lang === 'en'
                  ? 'border-[#203A32] bg-[#203A32] text-white dark:border-[#D8B878] dark:bg-[#D8B878] dark:text-[#101714]'
                  : 'border-[#202824]/15 dark:border-white/15 hover:bg-[#F7F5F0] dark:hover:bg-white/5'
              }`}
            >
              English (Secondary)
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <Settings className="w-5 h-5 text-[#203A32] dark:text-[#D8B878]" aria-hidden="true" />
            <h2 className="font-display text-base font-semibold">
              {t('থিম নির্বাচন (Theme)', 'Appearance Theme')}
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg border text-sm font-medium transition-colors min-h-[44px] ${
                theme === 'light'
                  ? 'border-[#203A32] bg-[#203A32] text-white'
                  : 'border-[#202824]/15 dark:border-white/15 hover:bg-[#F7F5F0] dark:hover:bg-white/5'
              }`}
            >
              <Sun className="w-4 h-4" aria-hidden="true" />
              <span>{t('লাইট থিম', 'Light Theme')}</span>
            </button>
            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg border text-sm font-medium transition-colors min-h-[44px] ${
                theme === 'dark'
                  ? 'border-[#D8B878] bg-[#D8B878] text-[#101714]'
                  : 'border-[#202824]/15 dark:border-white/15 hover:bg-[#F7F5F0] dark:hover:bg-white/5'
              }`}
            >
              <Moon className="w-4 h-4" aria-hidden="true" />
              <span>{t('ডার্ক থিম', 'Dark Theme')}</span>
            </button>
          </div>
        </div>

        {/* Low Data Mode & Offline Queue */}
        <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <h2 className="font-display text-base font-semibold flex items-center gap-2">
                <WifiOff className="w-4 h-4 text-[#203A32] dark:text-[#D8B878]" aria-hidden="true" />
                <span>{t('লো-ডাটা মোড ও অফলাইন সিঙ্ক', 'Low Data Mode & Offline Sync Queue')}</span>
              </h2>
              <p className="text-xs text-[#202824]/70 dark:text-[#F2EFE9]/70">
                {t(
                  'লো-ডাটা মোড চালু থাকলে ভিডিও লেসন স্বয়ংক্রিয়ভাবে প্লে হবে না এবং অফলাইন নোট ও উপস্থিতি সিঙ্ক হবে।',
                  'Pause automatic video embeds to save mobile data and sync queued offline actions.'
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={() => void handleToggleLowData()}
              className={`px-4 py-2 rounded-lg text-xs font-semibold ${
                lowDataMode
                  ? 'bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714]'
                  : 'border border-[#202824]/15 dark:border-white/15'
              }`}
            >
              {lowDataMode ? t('লো-ডাটা চালু আছে', 'Low Data: ON') : t('লো-ডাটা বন্ধ', 'Low Data: OFF')}
            </button>
          </div>

          <div className="pt-3 border-t border-[#202824]/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-mono tabular-nums">
              {t(`সিঙ্কের অপেক্ষায়: ${queueCount}টি কার্যক্রম`, `Pending offline queue: ${queueCount} action(s)`)}
            </span>
            <button
              type="button"
              disabled={syncingQueue}
              onClick={() => void handleFlushQueue()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#203A32]/30 dark:border-[#D8B878]/40 text-xs font-semibold text-[#203A32] dark:text-[#D8B878] disabled:opacity-50"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{syncingQueue ? t('সিঙ্ক হচ্ছে...', 'Syncing...') : t('এখনই সিঙ্ক করুন', 'Sync Pending Queue')}</span>
            </button>
          </div>
          {syncMsg && <p className="text-xs font-medium text-[#203A32] dark:text-[#D8B878]">{syncMsg}</p>}
        </div>

        <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-3">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-[#203A32] dark:text-[#D8B878]" aria-hidden="true" />
            <h2 className="font-display text-base font-semibold">
              {t('অফলাইন PWA অ্যাপ ও অ্যাকাউন্ট নিরাপত্তা', 'PWA App & Account Security')}
            </h2>
          </div>
          <p className="text-xs text-[#202824]/70 dark:text-[#F2EFE9]/70 leading-relaxed">
            {t(
              'অ্যান্ড্রয়েড, আইফোন বা ডেস্কটপে RH Learn ইনস্টল করলে দ্রুত লোড হবে এবং সংরক্ষিত পেজ অফলাইনেও খুলবে।',
              'Install RH Learn on Android, iPhone, or desktop for instant launch and offline cached viewing.'
            )}
          </p>
          <PWAInstallButton />

          {firebaseUser && (
            <div className="pt-4 border-t border-[#202824]/10 dark:border-white/10 space-y-3">
              <div className="flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-[#203A32] dark:text-[#D8B878]" aria-hidden="true" />
                <h3 className="text-sm font-semibold">{t('পাসওয়ার্ড পরিবর্তন', 'Change Password')}</h3>
              </div>
              {isPasswordAccount ? (
                <form onSubmit={handlePasswordChange} className="space-y-3">
                  <input
                    type="password"
                    required
                    value={currentPw}
                    onChange={(e) => setCurrentPw(e.target.value)}
                    placeholder={t('বর্তমান পাসওয়ার্ড', 'Current password')}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={newPw}
                      onChange={(e) => setNewPw(e.target.value)}
                      placeholder={t('নতুন পাসওয়ার্ড (৬+ অক্ষর)', 'New password (6+ chars)')}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
                    />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={confirmPw}
                      onChange={(e) => setConfirmPw(e.target.value)}
                      placeholder={t('নতুন পাসওয়ার্ড নিশ্চিত করুন', 'Confirm new password')}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
                    />
                  </div>
                  {pwFeedback && <p className="text-xs font-medium text-[#203A32] dark:text-[#D8B878]">{pwFeedback}</p>}
                  <button
                    type="submit"
                    disabled={pwSaving}
                    className="px-4 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold min-h-[40px] disabled:opacity-50"
                  >
                    {pwSaving ? t('আপডেট হচ্ছে...', 'Updating...') : t('পাসওয়ার্ড আপডেট করুন', 'Update Password')}
                  </button>
                </form>
              ) : (
                <p className="text-xs text-[#202824]/70 dark:text-[#F2EFE9]/70">
                  {t(
                    'আপনি Google অ্যাকাউন্ট দিয়ে সাইন ইন করেছেন। Google অ্যাকাউন্ট থেকেই পাসওয়ার্ড ও নিরাপত্তা পরিচালিত হয়।',
                    'You signed in with Google. Password and security are managed through your Google account.'
                  )}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </StudentLayout>
  );
}
