import React, { useState } from 'react';
import {
  CalendarCheck,
  Eye,
  Flame,
  Search,
  ShieldCheck,
  Target,
  Trophy,
} from 'lucide-react';
import { StudentLayout } from '../../components/StudentLayout';
import { useLanguage } from '../../context/LanguageContext';
import { fetchParentSnapshot, lookupParentLink } from '../../services/firestoreService';
import { ParentLinkRecord, ParentSnapshot } from '../../types';

export function ParentPortalPage() {
  const { t } = useLanguage();
  const [linkCode, setLinkCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [linkInfo, setLinkInfo] = useState<ParentLinkRecord | null>(null);
  const [snapshot, setSnapshot] = useState<ParentSnapshot | null>(null);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = linkCode.trim().toUpperCase();
    if (!cleaned) return;
    setLoading(true);
    setErrorMsg(null);
    setLinkInfo(null);
    setSnapshot(null);
    try {
      const link = await lookupParentLink(cleaned);
      if (!link) {
        setErrorMsg(
          t(
            'এই অভিভাবক কোডটি পাওয়া যায়নি। শিক্ষার্থীর প্রোফাইল থেকে সঠিক কোড ও স্ন্যাপশট সিঙ্ক করুন।',
            'Parent link code not found. Ask the student to sync their Parent Snapshot in Profile.'
          )
        );
        return;
      }
      setLinkInfo(link);
      const snap = await fetchParentSnapshot(link.studentUid);
      if (!snap) {
        setErrorMsg(
          t(
            'শিক্ষার্থীর স্ন্যাপশট এখনো সিঙ্ক করা হয়নি।',
            'Link found, but the student has not synced a progress snapshot yet.'
          )
        );
        return;
      }
      setSnapshot(snap);
    } catch (err) {
      console.error(err);
      setErrorMsg(t('তথ্য অনুসন্ধান করতে সমস্যা হয়েছে।', 'Could not retrieve parent progress snapshot.'));
    } finally {
      setLoading(false);
    }
  };

  const accuracy =
    snapshot && snapshot.totalSolved > 0
      ? Math.round((snapshot.totalCorrect / snapshot.totalSolved) * 100)
      : 0;

  return (
    <StudentLayout
      title={t('অভিভাবক পর্যবেক্ষণ পোর্টাল (Read-Only)', 'Parent / Guardian Portal (Read-Only)')}
      subtitle={t(
        'শিক্ষার্থীর প্রোফাইল কোড দিয়ে পড়াশোনার স্ট্রিক, উপস্থিতি ও অগ্রগতি নিরাপদভাবে দেখুন',
        'View your child’s streak, XP, attendance, and recent exam scores safely in read-only mode'
      )}
    >
      <div className="max-w-2xl space-y-6">
        <div className="rounded-xl border border-[#203A32]/15 dark:border-[#D8B878]/25 bg-[#203A32]/5 dark:bg-[#D8B878]/10 px-4 py-3 flex items-start gap-2.5 text-xs">
          <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-[#203A32] dark:text-[#D8B878]" />
          <span>
            {t(
              'নিরাপত্তা মোড: অভিভাবক পোর্টাল সম্পূর্ণ Read-Only। এখান থেকে শিক্ষার্থীর কোনো তথ্য, উত্তর বা সেটিংস পরিবর্তন করা যায় না।',
              'Read-Only Safety Mode: Guardians can view verified academic summaries here without editing student records.'
            )}
          </span>
        </div>

        <form
          onSubmit={handleLookup}
          className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-3"
        >
          <label className="block text-xs font-semibold">
            {t('শিক্ষার্থীর প্যারেন্ট লিংক কোড লিখুন', 'Enter Student Parent Link Code')}
          </label>
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              required
              value={linkCode}
              onChange={(e) => setLinkCode(e.target.value)}
              placeholder="PRT-XXXXXX"
              className="flex-1 min-w-[200px] px-3.5 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] font-mono text-sm uppercase"
            />
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold disabled:opacity-50"
            >
              <Search className="w-4 h-4" aria-hidden="true" />
              <span>{loading ? t('খুঁজছে...', 'Checking...') : t('অগ্রগতি দেখুন', 'View Progress')}</span>
            </button>
          </div>
          {errorMsg && <p className="text-xs text-red-600 dark:text-red-400">{errorMsg}</p>}
        </form>

        {linkInfo && snapshot && (
          <section className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#202824]/10 dark:border-white/10 pb-3">
              <div>
                <p className="text-xs text-[#315B4D] dark:text-[#D8B878] font-medium inline-flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t('শুধুমাত্র দেখার জন্য (Read-Only)', 'Read-Only Guardian Snapshot')}</span>
                </p>
                <h2 className="font-display text-xl font-bold mt-0.5">{snapshot.displayName}</h2>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#F7F5F0] dark:bg-[#101714] border border-[#202824]/10 dark:border-white/10 font-mono text-xs font-semibold">
                {snapshot.academicYear} · {snapshot.groupId}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-4 rounded-xl bg-[#F7F5F0] dark:bg-[#101714] space-y-1">
                <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65 flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5 text-amber-500" />
                  <span>{t('স্ট্রিক', 'Streak')}</span>
                </p>
                <p className="font-mono text-xl font-bold tabular-nums">{snapshot.streakDays}d</p>
              </div>
              <div className="p-4 rounded-xl bg-[#F7F5F0] dark:bg-[#101714] space-y-1">
                <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65 flex items-center gap-1">
                  <Trophy className="w-3.5 h-3.5 text-[#203A32] dark:text-[#D8B878]" />
                  <span>{t('মোট XP', 'Total XP')}</span>
                </p>
                <p className="font-mono text-xl font-bold tabular-nums">{snapshot.xp}</p>
              </div>
              <div className="p-4 rounded-xl bg-[#F7F5F0] dark:bg-[#101714] space-y-1">
                <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65 flex items-center gap-1">
                  <Target className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{t('নির্ভুলতা', 'Accuracy')}</span>
                </p>
                <p className="font-mono text-xl font-bold tabular-nums">
                  {snapshot.totalSolved > 0 ? `${accuracy}%` : '—'}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#F7F5F0] dark:bg-[#101714] space-y-1">
                <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65 flex items-center gap-1">
                  <CalendarCheck className="w-3.5 h-3.5 text-[#315B4D] dark:text-[#D8B878]" />
                  <span>{t('উপস্থিতি', 'Attendance')}</span>
                </p>
                <p className="font-mono text-xl font-bold tabular-nums">
                  {snapshot.attendanceDays} {t('দিন', 'days')}
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-[#202824]/10 dark:border-white/10 space-y-1.5">
              <p className="text-xs font-semibold text-[#315B4D] dark:text-[#D8B878]">
                {t('সাম্প্রতিক ফলাফল ও অনুশীলনের সারসংক্ষেপ', 'Recent Exam & Practice Summary')}
              </p>
              <p className="text-sm leading-relaxed">{snapshot.recentScoresSummary}</p>
              <p className="text-[11px] font-mono text-[#202824]/55 dark:text-[#F2EFE9]/55 pt-1">
                {t('সর্বশেষ হালনাগাদ:', 'Last synced:')} {snapshot.updatedAt ? new Date(snapshot.updatedAt).toLocaleString() : '—'}
              </p>
            </div>
          </section>
        )}
      </div>
    </StudentLayout>
  );
}
