import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, Building2, Flame, Search, Trophy, Zap } from 'lucide-react';
import { StudentLayout } from '../../components/StudentLayout';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import {
  fetchLeaderboard,
  fetchMyLeaderboardProfile,
  getCurrentIsoWeekKey,
} from '../../services/firestoreService';
import { ALL_CLASS_OPTIONS } from '../../data/schoolCurriculumPack';
import { academicYearToClassId, isJuniorClass } from '../../services/studyExtrasService';
import { computeStudentBadges } from '../../utils/badges';
import { HscGroupId, LeaderboardProfile } from '../../types';

interface LeagueMeta {
  id: 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond' | 'legend';
  bn: string;
  en: string;
  minXp: number;
  nextXp: number | null;
  badgeCls: string;
}

const LEAGUES: LeagueMeta[] = [
  { id: 'bronze', bn: 'ব্রোঞ্জ লিগ', en: 'Bronze', minXp: 0, nextXp: 300, badgeCls: 'border-amber-700/30 bg-amber-700/10 text-amber-800 dark:text-amber-300' },
  { id: 'silver', bn: 'সিলভার লিগ', en: 'Silver', minXp: 300, nextXp: 1000, badgeCls: 'border-slate-500/30 bg-slate-500/10 text-slate-700 dark:text-slate-300' },
  { id: 'gold', bn: 'গোল্ড লিগ', en: 'Gold', minXp: 1000, nextXp: 2500, badgeCls: 'border-yellow-600/35 bg-yellow-500/15 text-yellow-800 dark:text-yellow-300' },
  { id: 'platinum', bn: 'প্ল্যাটিনাম লিগ', en: 'Platinum', minXp: 2500, nextXp: 5000, badgeCls: 'border-teal-600/35 bg-teal-600/10 text-teal-800 dark:text-teal-300' },
  { id: 'diamond', bn: 'ডায়মন্ড লিগ', en: 'Diamond', minXp: 5000, nextXp: 10000, badgeCls: 'border-sky-600/35 bg-sky-600/10 text-sky-800 dark:text-sky-300' },
  { id: 'legend', bn: 'লিজেন্ড লিগ', en: 'Legend', minXp: 10000, nextXp: null, badgeCls: 'border-[#203A32]/40 bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714]' },
];

function getLeagueForXp(xp: number): LeagueMeta {
  let active = LEAGUES[0];
  for (const league of LEAGUES) {
    if (xp >= league.minXp) active = league;
  }
  return active;
}

export function LeaderboardPage() {
  const { t, lang } = useLanguage();
  const { firebaseUser, profile } = useAuth();

  const [entries, setEntries] = useState<LeaderboardProfile[]>([]);
  const [myProfile, setMyProfile] = useState<LeaderboardProfile | null>(null);
  const [tab, setTab] = useState<'weekly' | 'monthly' | 'all_time'>('weekly');
  const [classFilter, setClassFilter] = useState<string>('all');
  const [groupFilter, setGroupFilter] = useState<HscGroupId | 'all'>('all');
  const [collegeFilter, setCollegeFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const studentClassId = profile ? profile.classId || academicYearToClassId(profile.academicYear) : 'all';
  const studentGroupId: HscGroupId | 'all' = profile
    ? isJuniorClass(studentClassId)
      ? 'general'
      : profile.groupId || 'all'
    : 'all';

  useEffect(() => {
    if (profile && studentClassId !== 'all') {
      setClassFilter(studentClassId);
      setGroupFilter(studentGroupId);
    }
  }, [profile, studentClassId, studentGroupId]);
  const [serverRankInfo, setServerRankInfo] = useState<{
    userRank: number;
    percentile: number;
    tier: string;
  } | null>(null);

  const currentWeek = getCurrentIsoWeekKey();
  const currentMonthPrefix = new Date().toISOString().slice(0, 7);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        if (firebaseUser) {
          const [list, mine] = await Promise.all([
            fetchLeaderboard(80),
            fetchMyLeaderboardProfile(firebaseUser.uid),
          ]);
          if (!active) return;
          setEntries(list);
          setMyProfile(mine);

          if (mine) {
            const acc = mine.totalSolved > 0 ? Math.round((mine.totalCorrect / mine.totalSolved) * 100) : 0;
            const cohortScores = list.map((e) => e.xp);
            fetch('/api/rankings', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                score: mine.xp,
                durationSeconds: 180,
                accuracyPct: acc,
                cohortScores,
              }),
            })
              .then((r) => (r.ok ? r.json() : null))
              .then((data) => {
                if (active && data && typeof data.userRank === 'number') {
                  setServerRankInfo(data);
                }
              })
              .catch(() => {});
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
  }, [firebaseUser]);

  const filtered = entries
    .filter((e) => {
      if (classFilter === 'all') return true;
      const eClass = e.classId || academicYearToClassId(e.academicYear);
      return eClass === classFilter;
    })
    .filter((e) => (groupFilter === 'all' ? true : e.groupId === groupFilter))
    .filter((e) => {
      if (!collegeFilter.trim()) return true;
      const q = collegeFilter.trim().toLowerCase();
      return (
        (e.collegeName || '').toLowerCase().includes(q) ||
        e.displayName.toLowerCase().includes(q)
      );
    })
    .map((e) => {
      const weeklyVal = e.weekKey === currentWeek ? e.weeklyXp : 0;
      const activeThisMonthDays = (e.activeDates || []).filter((d) =>
        d.startsWith(currentMonthPrefix)
      ).length;
      const monthlyScore =
        weeklyVal + activeThisMonthDays * 25 + Math.round((e.totalCorrect || 0) * 2);
      return {
        ...e,
        effectiveWeeklyXp: weeklyVal,
        effectiveMonthlyScore: e.xp > 0 ? Math.min(e.xp, monthlyScore) : 0,
      };
    })
    .sort((a, b) =>
      tab === 'weekly'
        ? b.effectiveWeeklyXp - a.effectiveWeeklyXp
        : tab === 'monthly'
        ? b.effectiveMonthlyScore - a.effectiveMonthlyScore
        : b.xp - a.xp
    );

  const myRank = firebaseUser
    ? filtered.findIndex((e) => e.uid === firebaseUser.uid) + 1
    : 0;

  const institutionStandings = useMemo(() => {
    const map = new Map<string, { name: string; totalXp: number; studentCount: number }>();
    for (const item of entries) {
      const inst = (item.collegeName || '').trim();
      if (!inst) continue;
      const prev = map.get(inst) || { name: inst, totalXp: 0, studentCount: 0 };
      prev.totalXp += item.xp || 0;
      prev.studentCount += 1;
      map.set(inst, prev);
    }
    return Array.from(map.values())
      .sort((a, b) => b.totalXp - a.totalXp)
      .slice(0, 6);
  }, [entries]);

  return (
    <StudentLayout
      title={t('লিডারবোর্ড ও দৈনিক স্ট্রিক', 'Leaderboard & Daily Streaks')}
      subtitle={t('ক্লাস ৬–১২ অনুশীলন, র‍্যাপিড ড্রিল এবং মডেল টেস্টের মাধ্যমে অর্জিত XP র‍্যাংকিং', 'Class 6–12 XP rankings earned from free practice, battles, and model tests')}
    >
      {!firebaseUser ? (
        <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-8 text-center space-y-3">
          <Trophy className="w-8 h-8 mx-auto text-[#203A32] dark:text-[#D8B878]" aria-hidden="true" />
          <h2 className="font-display text-lg font-semibold">
            {t('লিডারবোর্ড দেখতে সাইন ইন করুন', 'Sign in to view the student leaderboard')}
          </h2>
          <p className="text-sm text-[#202824]/70 dark:text-[#F2EFE9]/70 max-w-md mx-auto">
            {t(
              'আপনার দৈনিক স্ট্রিক, XP এবং অবস্থান দেখতে বিনামূল্যে সাইন ইন করুন।',
              'Sign in free to track your daily streak, XP, and Class 6–12 rank.'
            )}
          </p>
          <Link
            to="/login"
            className="inline-flex items-center px-5 py-2.5 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-sm font-semibold"
          >
            {t('লগইন করুন', 'Sign In')}
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Current Student Stats Summary */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 space-y-1.5">
              <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65">{t('আপনার অবস্থান', 'Your Rank')}</p>
              <p className="font-mono text-2xl font-bold tabular-nums">
                {myRank > 0 ? `#${myRank}` : serverRankInfo ? `#${serverRankInfo.userRank}` : '—'}
              </p>
              {serverRankInfo && (
                <p className="text-[11px] font-mono text-[#315B4D] dark:text-[#D8B878]">
                  Top {100 - serverRankInfo.percentile}% · {serverRankInfo.tier}
                </p>
              )}
            </div>
            <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 space-y-1.5">
              <div className="flex items-center justify-between text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65">
                <span>{t('সাপ্তাহিক XP', 'Weekly XP')}</span>
                <Zap className="w-4 h-4 text-[#203A32] dark:text-[#D8B878]" aria-hidden="true" />
              </div>
              <p className="font-mono text-2xl font-bold tabular-nums">
                {myProfile && myProfile.weekKey === currentWeek ? myProfile.weeklyXp : 0}
              </p>
            </div>
            <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 space-y-1.5">
              <div className="flex items-center justify-between text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65">
                <span>{t('দৈনিক স্ট্রিক', 'Daily Streak')}</span>
                <Flame className="w-4 h-4 text-[#D8B878]" aria-hidden="true" />
              </div>
              <p className="font-mono text-2xl font-bold tabular-nums">
                {myProfile?.streakDays ?? 0} {t('দিন', 'd')}
              </p>
            </div>
            <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 space-y-1.5">
              <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65">{t('মোট সমাধান', 'Total Solved')}</p>
              <p className="font-mono text-2xl font-bold tabular-nums">
                {myProfile?.totalSolved ?? 0}
              </p>
            </div>
          </div>

          {/* League Tier Progress Strip */}
          {(() => {
            const myXp = myProfile?.xp ?? 0;
            const myLeague = getLeagueForXp(myXp);
            const nextMin = myLeague.nextXp ?? myLeague.minXp + 5000;
            const span = Math.max(1, nextMin - myLeague.minXp);
            const pct = myLeague.nextXp === null ? 100 : Math.min(100, Math.round(((myXp - myLeague.minXp) / span) * 100));
            return (
              <section className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className={`px-2.5 py-1 rounded-md border text-xs font-semibold ${myLeague.badgeCls}`}>
                      {t(myLeague.bn, myLeague.en)}
                    </span>
                    <span className="font-mono text-xs font-semibold text-[#202824]/75 dark:text-[#F2EFE9]/75 tabular-nums">
                      {myXp} XP
                    </span>
                  </div>
                  <span className="font-mono text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65 tabular-nums">
                    {myLeague.nextXp !== null
                      ? t(`পরবর্তী লিগ: ${myLeague.nextXp} XP (${Math.max(0, myLeague.nextXp - myXp)} XP বাকি)`, `Next League: ${myLeague.nextXp} XP (${Math.max(0, myLeague.nextXp - myXp)} XP left)`)
                      : t('সর্বোচ্চ লিগ অর্জিত!', 'Top League Achieved!')}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[#F7F5F0] dark:bg-[#101714] overflow-hidden">
                  <div className="h-full bg-[#203A32] dark:bg-[#D8B878]" style={{ width: `${pct}%` }} />
                </div>
              </section>
            );
          })()}

          {/* Filter & Tab Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#FFFFFF] dark:bg-[#17211D] border border-[#202824]/10 dark:border-white/10">
              <button
                type="button"
                onClick={() => setTab('weekly')}
                className={`px-3.5 py-1.5 rounded-md text-xs sm:text-sm font-medium ${
                  tab === 'weekly'
                    ? 'bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714]'
                    : 'text-[#202824]/70 dark:text-[#F2EFE9]/70'
                }`}
              >
                {t('সাপ্তাহিক', 'Weekly')}
              </button>
              <button
                type="button"
                onClick={() => setTab('monthly')}
                className={`px-3.5 py-1.5 rounded-md text-xs sm:text-sm font-medium ${
                  tab === 'monthly'
                    ? 'bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714]'
                    : 'text-[#202824]/70 dark:text-[#F2EFE9]/70'
                }`}
              >
                {t('মাসিক সক্রিয়তা', 'Monthly')}
              </button>
              <button
                type="button"
                onClick={() => setTab('all_time')}
                className={`px-3.5 py-1.5 rounded-md text-xs sm:text-sm font-medium ${
                  tab === 'all_time'
                    ? 'bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714]'
                    : 'text-[#202824]/70 dark:text-[#F2EFE9]/70'
                }`}
              >
                {t('সর্বকালের', 'All-Time')}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#202824]/50 dark:text-[#F2EFE9]/50" aria-hidden="true" />
                <input
                  type="search"
                  value={collegeFilter}
                  onChange={(e) => setCollegeFilter(e.target.value)}
                  placeholder={t('স্কুল/কলেজ বা নাম খুঁজুন...', 'Filter institution or name...')}
                  className="pl-8 pr-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#FFFFFF] dark:bg-[#17211D] text-xs sm:text-sm min-w-[180px]"
                />
              </div>
              {profile ? (
                <span className="px-3 py-2 rounded-lg border border-[#203A32]/20 dark:border-[#D8B878]/30 bg-[#FFFFFF] dark:bg-[#17211D] text-xs font-semibold text-[#203A32] dark:text-[#D8B878]">
                  {profile.academicYear}
                </span>
              ) : (
                <select
                  value={classFilter}
                  onChange={(e) => setClassFilter(e.target.value)}
                  aria-label={t('শ্রেণি', 'Class')}
                  className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#FFFFFF] dark:bg-[#17211D] text-xs sm:text-sm"
                >
                  <option value="all">{t('সকল শ্রেণি', 'All Classes')}</option>
                  {ALL_CLASS_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {lang === 'bn' ? opt.nameBn : opt.nameEn}
                    </option>
                  ))}
                </select>
              )}
              {!isJuniorClass(profile ? studentClassId : classFilter) && (
                <select
                  value={groupFilter}
                  onChange={(e) => setGroupFilter(e.target.value as HscGroupId | 'all')}
                  aria-label={t('বিভাগ', 'Group')}
                  className="px-3.5 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#FFFFFF] dark:bg-[#17211D] text-xs sm:text-sm"
                >
                  <option value="all">{t('সকল বিভাগ', 'All Groups')}</option>
                  <option value="science">{t('বিজ্ঞান', 'Science')}</option>
                  <option value="humanities">{t('মানবিক', 'Humanities')}</option>
                  <option value="business-studies">{t('ব্যবসায় শিক্ষা', 'Business Studies')}</option>
                </select>
              )}
            </div>
          </div>

          {/* Rankings List */}
          <section className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] overflow-hidden">
            {loading ? (
              <div className="p-6 space-y-3">
                <div className="h-12 rounded-lg bg-[#202824]/5 dark:bg-white/5 animate-pulse" />
                <div className="h-12 rounded-lg bg-[#202824]/5 dark:bg-white/5 animate-pulse" />
              </div>
            ) : filtered.length === 0 ? (
              <div className="p-8 text-center space-y-3">
                <p className="text-sm text-[#202824]/70 dark:text-[#F2EFE9]/70">
                  {t(
                    'প্রথম শিক্ষার্থী হিসেবে দ্রুত প্র্যাকটিস বা কাস্টম পরীক্ষা সম্পন্ন করে লিডারবোর্ডে যুক্ত হোন!',
                    'Complete a Rapid Practice or Custom Mock Exam to claim the #1 spot!'
                  )}
                </p>
                <Link
                  to="/rapid-practice"
                  className="inline-flex items-center px-4 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold"
                >
                  {t('দ্রুত প্র্যাকটিস শুরু করুন', 'Start Rapid Practice')}
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-[#202824]/10 dark:divide-white/10">
                {filtered.map((item, idx) => {
                  const isMe = item.uid === firebaseUser.uid;
                  const displayXp =
                    tab === 'weekly'
                      ? item.effectiveWeeklyXp
                      : tab === 'monthly'
                      ? item.effectiveMonthlyScore
                      : item.xp;
                  const acc =
                    item.totalSolved > 0
                      ? Math.round((item.totalCorrect / item.totalSolved) * 100)
                      : 0;
                  const earnedBadgeCount = computeStudentBadges({ lb: item }).filter((b) => b.earned).length;
                  const rowLeague = getLeagueForXp(item.xp || 0);
                  return (
                    <div
                      key={item.uid}
                      className={`px-5 py-3.5 flex items-center justify-between gap-4 ${
                        isMe ? 'bg-[#203A32]/5 dark:bg-[#D8B878]/10' : ''
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span
                          className={`w-8 text-center font-mono text-sm font-bold tabular-nums shrink-0 ${
                            idx < 3 ? 'text-[#203A32] dark:text-[#D8B878]' : 'text-[#202824]/60 dark:text-[#F2EFE9]/60'
                          }`}
                        >
                          #{idx + 1}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold truncate flex items-center gap-2">
                            <span className="truncate">
                              {item.displayName} {isMe ? t('(আপনি)', '(You)') : ''}
                            </span>
                            <span className={`px-1.5 py-0.5 rounded border text-[10px] font-mono shrink-0 ${rowLeague.badgeCls}`}>
                              {t(rowLeague.bn, rowLeague.en)}
                            </span>
                            {earnedBadgeCount > 0 && (
                              <span className="inline-flex items-center gap-0.5 text-[11px] font-mono text-[#203A32] dark:text-[#D8B878] shrink-0">
                                <Award className="w-3 h-3" aria-hidden="true" />
                                {earnedBadgeCount}
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-[#202824]/60 dark:text-[#F2EFE9]/60 truncate">
                            {item.collegeName || item.academicYear || 'RH Learn'} · {item.streakDays}d {t('স্ট্রিক', 'streak')} ·{' '}
                            {acc}% {t('সঠিকতা', 'accuracy')}
                          </p>
                        </div>
                      </div>
                      <div className="font-mono text-sm font-semibold tabular-nums shrink-0 text-[#203A32] dark:text-[#D8B878]">
                        {displayXp} XP
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Inter-Institution Standing */}
          {institutionStandings.length > 0 && (
            <section className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 space-y-3">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#203A32] dark:text-[#D8B878]" />
                <h2 className="font-display text-base font-bold">
                  {t('শিক্ষাপ্রতিষ্ঠানভিত্তিক অবস্থান', 'Inter-Institution Standing')}
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {institutionStandings.map((inst, i) => (
                  <div
                    key={inst.name}
                    className="p-3.5 rounded-lg border border-[#202824]/10 dark:border-white/10 bg-[#F7F5F0]/60 dark:bg-[#101714]/60 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate">#{i + 1} {inst.name}</p>
                      <p className="text-[11px] opacity-65 font-mono">{inst.studentCount} {t('শিক্ষার্থী', 'students')}</p>
                    </div>
                    <span className="font-mono text-xs font-bold text-[#203A32] dark:text-[#D8B878] shrink-0">
                      {inst.totalXp} XP
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </StudentLayout>
  );
}
