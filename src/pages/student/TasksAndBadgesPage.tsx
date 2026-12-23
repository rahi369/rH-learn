import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  Circle,
  Coins,
  FileBadge2,
  Flame,
  Shield,
  Target,
  Trophy,
} from 'lucide-react';
import { StudentLayout } from '../../components/StudentLayout';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import {
  fetchCustomExamResults,
  fetchMyLeaderboardProfile,
  fetchOrInitDailyTask,
  fetchUserExamAttempts,
  updateDailyTaskLog,
} from '../../services/firestoreService';
import {
  equipRewardTitle,
  getExtrasState,
  redeemReward,
  REWARD_CATALOG,
  StudyExtrasState,
} from '../../services/studyExtrasService';
import { computeStudentBadges, getStudentLevelInfo } from '../../utils/badges';
import { DailyTaskLog, LeaderboardProfile } from '../../types';

export function TasksAndBadgesPage() {
  const { t } = useLanguage();
  const { firebaseUser } = useAuth();

  const [loading, setLoading] = useState(true);
  const [task, setTask] = useState<DailyTaskLog | null>(null);
  const [lb, setLb] = useState<LeaderboardProfile | null>(null);
  const [examCount, setExamCount] = useState(0);
  const [saving, setSaving] = useState(false);
  const [extras, setExtras] = useState<StudyExtrasState>(() => getExtrasState(firebaseUser?.uid));
  const [vaultFeedback, setVaultFeedback] = useState<string | null>(null);

  useEffect(() => {
    setExtras(getExtrasState(firebaseUser?.uid));
  }, [firebaseUser?.uid]);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        if (firebaseUser) {
          const [tLog, lbProf, atts, cust] = await Promise.all([
            fetchOrInitDailyTask(firebaseUser.uid),
            fetchMyLeaderboardProfile(firebaseUser.uid).catch(() => null),
            fetchUserExamAttempts(firebaseUser.uid).catch(() => []),
            fetchCustomExamResults(firebaseUser.uid).catch(() => []),
          ]);
          if (!active) return;
          setTask(tLog);
          setLb(lbProf);
          setExamCount(atts.filter((a) => a.status === 'submitted').length + cust.length);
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

  const handleUpdate = async (
    updates: Partial<Pick<DailyTaskLog, 'mcqTarget' | 'lessonTarget' | 'revisionDone' | 'examDone'>>
  ) => {
    if (!firebaseUser || !task) return;
    setSaving(true);
    const optimistic = { ...task, ...updates };
    setTask(optimistic);
    try {
      await updateDailyTaskLog(firebaseUser.uid, updates);
    } finally {
      setSaving(false);
    }
  };

  const levelInfo = getStudentLevelInfo(lb?.xp ?? 0);
  const badges = computeStudentBadges({ lb, dailyTask: task, examCount });
  const earnedCount = badges.filter((b) => b.earned).length;

  return (
    <StudentLayout
      title={t('দৈনিক টাস্ক, লক্ষ্য ও ব্যাজ', 'Daily Tasks, Goals & Badges')}
      subtitle={t(
        'আপনার প্রতিদিনের পড়াশোনার টার্গেট ট্র্যাক করুন এবং আসল অধ্যবসায় ব্যাজ আনলক করুন',
        'Track today’s study targets, XP level, and earned achievement badges'
      )}
    >
      {!firebaseUser ? (
        <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-8 text-center space-y-3">
          <Target className="w-8 h-8 mx-auto text-[#203A32] dark:text-[#D8B878]" />
          <p className="text-sm">{t('দৈনিক টাস্ক ও ব্যাজ সংরক্ষণ করতে সাইন ইন করুন।', 'Sign in to save daily tasks and earn badges.')}</p>
          <Link to="/login" className="inline-flex px-4 py-2 rounded-lg bg-[#203A32] text-white text-xs font-semibold">
            {t('সাইন ইন', 'Sign In')}
          </Link>
        </div>
      ) : loading || !task ? (
        <div className="h-44 rounded-xl bg-[#FFFFFF] dark:bg-[#17211D] animate-pulse" />
      ) : (
        <div className="space-y-6">
          {/* Level & XP Header */}
          <section className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Trophy className="w-6 h-6 text-[#203A32] dark:text-[#D8B878]" />
                <div>
                  <h2 className="font-display text-lg font-bold">
                    {t(`লেভেল ${levelInfo.level} · HSC স্কলার`, `Level ${levelInfo.level} · HSC Scholar`)}
                  </h2>
                  <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65 font-mono">
                    {levelInfo.safeXp} / {levelInfo.nextLevelAt} XP · {earnedCount}/{badges.length} {t('ব্যাজ অর্জিত', 'Badges Earned')}
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-amber-600 dark:text-amber-400">
                <Flame className="w-4 h-4" />
                {lb?.streakDays ?? 0}d {t('স্ট্রিক', 'Streak')}
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-[#F7F5F0] dark:bg-[#101714] overflow-hidden">
              <div className="h-full bg-[#203A32] dark:bg-[#D8B878] transition-all" style={{ width: `${levelInfo.pct}%` }} />
            </div>
          </section>

          {/* Daily Checklist & Target Controls */}
          <section className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold">
                {t(`আজকের অধ্যয়ন লক্ষ্য (${task.dateKey})`, `Today’s Study Checklist (${task.dateKey})`)}
              </h2>
              {saving && <span className="text-xs opacity-60">{t('সংরক্ষণ হচ্ছে...', 'Saving...')}</span>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#F7F5F0]/60 dark:bg-[#101714]/60 space-y-2">
                <div className="flex items-center justify-between text-sm font-semibold">
                  <span>{t('MCQ অনুশীলন', 'Daily MCQ Practice')}</span>
                  <span className="font-mono text-xs">{task.mcqDone} / {task.mcqTarget}</span>
                </div>
                <div className="h-2 rounded-full bg-[#FFFFFF] dark:bg-[#17211D] overflow-hidden">
                  <div
                    className="h-full bg-emerald-700 dark:bg-[#D8B878]"
                    style={{ width: `${Math.min(100, Math.round((task.mcqDone / Math.max(1, task.mcqTarget)) * 100))}%` }}
                  />
                </div>
                <div className="flex items-center justify-between pt-1">
                  <label className="text-xs text-[#202824]/70 dark:text-[#F2EFE9]/70 flex items-center gap-2">
                    <span>{t('লক্ষ্য:', 'Target:')}</span>
                    <select
                      value={task.mcqTarget}
                      onChange={(e) => void handleUpdate({ mcqTarget: Number(e.target.value) })}
                      className="px-2 py-1 rounded border border-[#202824]/15 dark:border-white/15 bg-[#FFFFFF] dark:bg-[#17211D] text-xs font-mono"
                    >
                      {[10, 20, 30, 50, 75].map((v) => (
                        <option key={v} value={v}>{v}</option>
                      ))}
                    </select>
                  </label>
                  <Link to="/practice" className="text-xs font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline">
                    {t('প্র্যাকটিস করুন', 'Practice')}
                  </Link>
                </div>
              </div>

              <div className="p-4 rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#F7F5F0]/60 dark:bg-[#101714]/60 space-y-2">
                <div className="flex items-center justify-between text-sm font-semibold">
                  <span>{t('অধ্যায় লেসন পাঠ', 'Chapter Lessons Read')}</span>
                  <span className="font-mono text-xs">{task.lessonDone} / {task.lessonTarget}</span>
                </div>
                <div className="h-2 rounded-full bg-[#FFFFFF] dark:bg-[#17211D] overflow-hidden">
                  <div
                    className="h-full bg-emerald-700 dark:bg-[#D8B878]"
                    style={{ width: `${Math.min(100, Math.round((task.lessonDone / Math.max(1, task.lessonTarget)) * 100))}%` }}
                  />
                </div>
                <div className="flex items-center justify-between pt-1">
                  <label className="text-xs text-[#202824]/70 dark:text-[#F2EFE9]/70 flex items-center gap-2">
                    <span>{t('লক্ষ্য:', 'Target:')}</span>
                    <select
                      value={task.lessonTarget}
                      onChange={(e) => void handleUpdate({ lessonTarget: Number(e.target.value) })}
                      className="px-2 py-1 rounded border border-[#202824]/15 dark:border-white/15 bg-[#FFFFFF] dark:bg-[#17211D] text-xs font-mono"
                    >
                      {[1, 2, 3, 5].map((v) => (
                        <option key={v} value={v}>{v}</option>
                      ))}
                    </select>
                  </label>
                  <Link to="/subjects" className="text-xs font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline">
                    {t('লেসন পড়ুন', 'Read Lessons')}
                  </Link>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => void handleUpdate({ revisionDone: !task.revisionDone })}
                className={`p-3.5 rounded-xl border text-left flex items-center justify-between gap-3 ${
                  task.revisionDone
                    ? 'border-emerald-600/40 bg-emerald-600/8'
                    : 'border-[#202824]/10 dark:border-white/10'
                }`}
              >
                <span className="text-sm font-medium">
                  {t('ভুল প্রশ্ন / ফ্ল্যাশকার্ড রিভিশন', 'Wrong-Answer / Flashcard Revision')}
                </span>
                {task.revisionDone ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                ) : (
                  <Circle className="w-5 h-5 text-[#202824]/30 dark:text-white/30 shrink-0" />
                )}
              </button>

              <button
                type="button"
                onClick={() => void handleUpdate({ examDone: !task.examDone })}
                className={`p-3.5 rounded-xl border text-left flex items-center justify-between gap-3 ${
                  task.examDone
                    ? 'border-emerald-600/40 bg-emerald-600/8'
                    : 'border-[#202824]/10 dark:border-white/10'
                }`}
              >
                <span className="text-sm font-medium">
                  {t('দৈনিক মডেল টেস্ট বা র‍্যাপিড ড্রিল', 'Timed Mock Test or Rapid Drill')}
                </span>
                {task.examDone ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                ) : (
                  <Circle className="w-5 h-5 text-[#202824]/30 dark:text-white/30 shrink-0" />
                )}
              </button>
            </div>
          </section>

          {/* Achievement Badges */}
          <section className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-[#203A32] dark:text-[#D8B878]" />
              <h2 className="font-display text-base font-bold">
                {t('অর্জিত কৃতিত্ব ব্যাজসমূহ', 'Achievement Badges')}
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {badges.map((b) => (
                <div
                  key={b.id}
                  className={`p-4 rounded-xl border space-y-2 ${
                    b.earned
                      ? 'border-[#203A32]/40 dark:border-[#D8B878]/50 bg-[#203A32]/5 dark:bg-[#D8B878]/10'
                      : 'border-[#202824]/10 dark:border-white/10 opacity-70'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <Award
                      className={`w-5 h-5 ${
                        b.earned ? 'text-[#203A32] dark:text-[#D8B878]' : 'text-[#202824]/40 dark:text-white/30'
                      }`}
                    />
                    <span className="font-mono text-xs font-semibold tabular-nums">
                      {b.progressLabel}
                    </span>
                  </div>
                  <h3 className="font-display text-sm font-bold">{t(b.titleBn, b.titleEn)}</h3>
                  <p className="text-xs text-[#202824]/70 dark:text-[#F2EFE9]/70">
                    {t(b.descBn, b.descEn)}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 100% Free Scholar Reward Vault */}
          <section className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <h2 className="font-display text-base font-bold flex items-center gap-2">
                  <Coins className="w-5 h-5 text-[#203A32] dark:text-[#D8B878]" aria-hidden="true" />
                  <span>{t('স্কলার রিওয়ার্ড ভল্ট (১০০% ফ্রি)', 'Scholar Reward Vault (100% Free)')}</span>
                </h2>
                <p className="text-xs text-[#202824]/70 dark:text-[#F2EFE9]/70">
                  {t(
                    'অনুশীলন, মডেল টেস্ট ও ফ্ল্যাশকার্ড থেকে অর্জিত স্টাডি কয়েন দিয়ে উপাধি, ব্যাজ ও স্ট্রিক শিল্ড আনলক করুন।',
                    'Unlock scholar titles, badges, and streak shields solely with earned Study Coins — zero real money.'
                  )}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs tabular-nums">
                <span className="px-3 py-1.5 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] border border-[#202824]/10 dark:border-white/10 font-semibold">
                  {extras.studyCoins} {t('কয়েন', 'Coins')}
                </span>
                <span className="px-3 py-1.5 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] border border-[#202824]/10 dark:border-white/10 font-semibold">
                  {extras.skillPoints} {t('স্কিল পয়েন্ট', 'Skill Pts')}
                </span>
                <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] border border-[#202824]/10 dark:border-white/10 font-semibold">
                  <Shield className="w-3.5 h-3.5 text-[#203A32] dark:text-[#D8B878]" aria-hidden="true" />
                  {extras.streakShields} {t('শিল্ড', 'Shields')}
                </span>
              </div>
            </div>

            {vaultFeedback && (
              <p role="status" className="text-xs font-semibold text-[#203A32] dark:text-[#D8B878]">
                {vaultFeedback}
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {REWARD_CATALOG.map((item) => {
                const isUnlocked = extras.unlockedRewardIds.includes(item.id);
                const isEquipped = extras.equippedTitleId === item.id;
                const canAfford = extras.studyCoins >= item.costCoins;

                return (
                  <div
                    key={item.id}
                    className={`p-4 rounded-xl border flex flex-col justify-between gap-4 ${
                      isUnlocked && item.category !== 'shield'
                        ? 'border-[#203A32]/40 dark:border-[#D8B878]/50 bg-[#203A32]/5 dark:bg-[#D8B878]/10'
                        : 'border-[#202824]/10 dark:border-white/10 bg-[#F7F5F0]/60 dark:bg-[#101714]/60'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs font-mono">
                        <span className="text-[#315B4D] dark:text-[#D8B878] uppercase">
                          {item.category === 'title'
                            ? t('উপাধি', 'Title')
                            : item.category === 'shield'
                            ? t('সুরক্ষা', 'Shield')
                            : t('মেডেল', 'Medal')}
                        </span>
                        <span className="font-bold">{item.costCoins} Coins</span>
                      </div>
                      <h3 className="font-display text-sm font-bold">{t(item.titleBn, item.titleEn)}</h3>
                      <p className="text-xs text-[#202824]/70 dark:text-[#F2EFE9]/70">
                        {t(item.descBn, item.descEn)}
                      </p>
                    </div>

                    {item.category === 'title' && isUnlocked ? (
                      <button
                        type="button"
                        onClick={() => {
                          const updated = equipRewardTitle(firebaseUser?.uid, isEquipped ? null : item.id);
                          setExtras(updated);
                          setVaultFeedback(
                            isEquipped
                              ? t('উপাধি খুলে রাখা হয়েছে।', 'Title unequipped.')
                              : t('নতুন স্কলার উপাধি প্রোফাইলে যুক্ত হয়েছে!', 'Scholar title equipped on your profile!')
                          );
                        }}
                        className={`w-full py-2 rounded-lg text-xs font-semibold ${
                          isEquipped
                            ? 'bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714]'
                            : 'border border-[#203A32]/30 dark:border-[#D8B878]/40 text-[#203A32] dark:text-[#D8B878]'
                        }`}
                      >
                        {isEquipped ? t('প্রোফাইলে সক্রিয় (সরান)', 'Equipped (Unequip)') : t('প্রোফাইলে ব্যবহার করুন', 'Equip Title')}
                      </button>
                    ) : isUnlocked && item.category !== 'shield' ? (
                      <span className="inline-flex items-center justify-center gap-1 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t('আনলক সম্পন্ন', 'Unlocked')}</span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => {
                          const res = redeemReward(firebaseUser?.uid, item.id);
                          setExtras(res.state);
                          if (res.ok) {
                            setVaultFeedback(
                              t(`"${item.titleBn}" সফলভাবে সংগ্রহ হয়েছে!`, `Redeemed "${item.titleEn}"!`)
                            );
                          } else {
                            setVaultFeedback(
                              t('আরও অনুশীলন করে পর্যাপ্ত স্টাডি কয়েন সংগ্রহ করুন।', 'Practice more to earn enough Study Coins.')
                            );
                          }
                        }}
                        className="w-full py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold disabled:opacity-45"
                      >
                        {canAfford
                          ? item.category === 'shield'
                            ? t('শিল্ড সংগ্রহ করুন', 'Acquire Shield')
                            : t('কয়েন দিয়ে আনলক করুন', 'Redeem with Coins')
                          : t(`আরও ${item.costCoins - extras.studyCoins} কয়েন প্রয়োজন`, `Need ${item.costCoins - extras.studyCoins} more coins`)}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Official Digital Certificate Portal CTA */}
          <section className="rounded-xl border border-[#1B3B31]/15 dark:border-[#D8B878]/25 bg-[#FFFFFF] dark:bg-[#131F1B] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <h2 className="font-display text-base font-bold flex items-center gap-2 text-[#1B3B31] dark:text-[#D8B878]">
                  <FileBadge2 className="w-5 h-5" aria-hidden="true" />
                  <span>{t('অফিশিয়াল ভেরিফায়েড ডিজিটাল সার্টিফিকেট', 'Official Verified Digital Certificates')}</span>
                </h2>
                <p className="text-xs text-[#1B2420]/75 dark:text-[#F2EFE9]/75 max-w-2xl leading-relaxed">
                  {t(
                    'যেকোনো বিষয় বা একাডেমিক ট্র্যাকের নির্ধারিত লেসন ও অনুশীলন ১০০% সম্পন্ন হলেই RH Learn-এর স্থায়ী Certificate ID সহ ডিজিটাল সার্টিফিকেট আনলক হবে।',
                    'Complete 100% of required lessons and evaluations in any subject or track to unlock permanent, publicly verifiable RH Learn certificates.'
                  )}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  to="/certificates"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#1B3B31] text-white dark:bg-[#D8B878] dark:text-[#0C1411] text-xs font-semibold min-h-[44px]"
                >
                  <FileBadge2 className="w-4 h-4" aria-hidden="true" />
                  <span>{t('সার্টিফিকেট পোর্টাল খুলুন', 'Open Certificates Portal')}</span>
                </Link>
                <Link
                  to="/verify"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#1B3B31]/20 dark:border-white/20 text-xs font-semibold min-h-[44px]"
                >
                  <span>{t('সার্টিফিকেট যাচাই', 'Verify Certificate')}</span>
                </Link>
              </div>
            </div>
          </section>
        </div>
      )}
    </StudentLayout>
  );
}
