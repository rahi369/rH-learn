import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  EyeOff,
  Flag,
  HelpCircle,
  Image as ImageIcon,
  Lock,
  MessageSquare,
  Plus,
  Search,
  Send,
  ThumbsUp,
  Trash2,
} from 'lucide-react';
import { StudentLayout } from '../../components/StudentLayout';
import { ReportIssueModal } from '../../components/ReportIssueModal';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import {
  addDoubtReply,
  createDoubtPost,
  deleteDoubtPost,
  fetchAppSettings,
  fetchDoubtReplies,
  fetchDoubts,
  fetchSubjects,
  incrementDoubtHelpful,
  markDoubtReplyAccepted,
  updateDoubtStatusOrVisibility,
} from '../../services/firestoreService';
import { DoubtPost, DoubtReply, Subject } from '../../types';

async function compressDoubtImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image'));
      img.onload = () => {
        const maxDim = 960;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas unsupported'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.72));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function DoubtsPage() {
  const { t, lang } = useLanguage();
  const { firebaseUser, profile, adminRole } = useAuth();

  const [loading, setLoading] = useState(true);
  const [doubts, setDoubts] = useState<DoubtPost[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [allowPublicDoubts, setAllowPublicDoubts] = useState(true);

  const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'solved' | 'mine'>('all');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [showAskForm, setShowAskForm] = useState(false);
  const [title, setTitle] = useState('');
  const [subjectId, setSubjectId] = useState('ict-hsc');
  const [description, setDescription] = useState('');
  const [visibility, setVisibility] = useState<'public' | 'private'>('public');
  const [imageUrl, setImageUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formMsg, setFormMsg] = useState<string | null>(null);

  const [selectedDoubt, setSelectedDoubt] = useState<DoubtPost | null>(null);
  const [replies, setReplies] = useState<DoubtReply[]>([]);
  const [replyText, setReplyText] = useState('');
  const [replyLoading, setReplyLoading] = useState(false);
  const [reportDoubt, setReportDoubt] = useState<DoubtPost | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [subjs, settings, doubtList] = await Promise.all([
        fetchSubjects(false),
        fetchAppSettings(),
        fetchDoubts(firebaseUser?.uid, false),
      ]);
      setSubjects(subjs);
      if (subjs.length > 0 && !subjs.some((s) => s.id === subjectId)) {
        setSubjectId(subjs[0].id);
      }
      setAllowPublicDoubts(settings.allowPublicDoubts);
      if (!settings.allowPublicDoubts) setVisibility('private');
      setDoubts(doubtList);
    } catch (err) {
      console.error('Failed to load doubts:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, [firebaseUser?.uid]);

  const openDoubtDetail = async (d: DoubtPost) => {
    setSelectedDoubt(d);
    setReplyLoading(true);
    try {
      const list = await fetchDoubtReplies(d.id);
      setReplies(list);
    } catch (err) {
      console.error(err);
      setReplies([]);
    } finally {
      setReplyLoading(false);
    }
  };

  const handleImagePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressDoubtImage(file);
      if (compressed.length > 260000) {
        setFormMsg(t('ছবিটি অনেক বড়, অনুগ্রহ করে ছোট ছবি দিন।', 'Image too large after compression.'));
        return;
      }
      setImageUrl(compressed);
      setFormMsg(null);
    } catch {
      setFormMsg(t('ছবি প্রসেস করা যায়নি।', 'Failed to process image.'));
    }
  };

  const handleCreateDoubt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    if (title.trim().length < 3 || description.trim().length < 5) {
      setFormMsg(t('শিরোনাম ও বিবরণ স্পষ্টভাবে লিখুন।', 'Please provide a clear title and description.'));
      return;
    }
    setSubmitting(true);
    setFormMsg(null);
    try {
      const effectiveVis = allowPublicDoubts ? visibility : 'private';
      await createDoubtPost({
        userId: firebaseUser.uid,
        authorName: profile?.fullName || firebaseUser.email || 'Student',
        subjectId,
        title: title.trim(),
        description: description.trim(),
        imageUrl: imageUrl || undefined,
        visibility: effectiveVis,
      });
      setTitle('');
      setDescription('');
      setImageUrl('');
      setShowAskForm(false);
      await loadData();
    } catch (err) {
      console.error(err);
      setFormMsg(t('সন্দেহ পোস্ট করতে সমস্যা হয়েছে।', 'Could not post your doubt.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !selectedDoubt || !replyText.trim()) return;
    setReplyLoading(true);
    try {
      await addDoubtReply({
        doubtId: selectedDoubt.id,
        doubtVisibility: selectedDoubt.visibility,
        currentReplyCount: selectedDoubt.replyCount,
        userId: firebaseUser.uid,
        authorName: profile?.fullName || firebaseUser.email || 'Student',
        authorRole: adminRole === 'teacher' ? 'teacher' : adminRole ? 'admin' : 'student',
        body: replyText.trim(),
      });
      setReplyText('');
      const updatedReplies = await fetchDoubtReplies(selectedDoubt.id);
      setReplies(updatedReplies);
      setDoubts((prev) =>
        prev.map((d) =>
          d.id === selectedDoubt.id ? { ...d, replyCount: d.replyCount + 1 } : d
        )
      );
      setSelectedDoubt((prev) => (prev ? { ...prev, replyCount: prev.replyCount + 1 } : null));
    } catch (err) {
      console.error(err);
    } finally {
      setReplyLoading(false);
    }
  };

  const handleAcceptReply = async (replyId: string) => {
    if (!selectedDoubt) return;
    try {
      await markDoubtReplyAccepted(replyId, selectedDoubt.id);
      setReplies((prev) => prev.map((r) => (r.id === replyId ? { ...r, isAccepted: true } : r)));
      setSelectedDoubt((prev) => (prev ? { ...prev, status: 'solved' } : null));
      setDoubts((prev) =>
        prev.map((d) => (d.id === selectedDoubt.id ? { ...d, status: 'solved' } : d))
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleSolved = async (d: DoubtPost) => {
    const nextStatus = d.status === 'solved' ? 'open' : 'solved';
    await updateDoubtStatusOrVisibility(d.id, { status: nextStatus });
    setDoubts((prev) => prev.map((item) => (item.id === d.id ? { ...item, status: nextStatus } : item)));
    if (selectedDoubt?.id === d.id) {
      setSelectedDoubt({ ...d, status: nextStatus });
    }
  };

  const handleDelete = async (doubtId: string) => {
    await deleteDoubtPost(doubtId);
    setDoubts((prev) => prev.filter((d) => d.id !== doubtId));
    if (selectedDoubt?.id === doubtId) setSelectedDoubt(null);
  };

  const filtered = doubts.filter((d) => {
    if (statusFilter === 'open' && d.status !== 'open') return false;
    if (statusFilter === 'solved' && d.status !== 'solved') return false;
    if (statusFilter === 'mine' && d.userId !== firebaseUser?.uid) return false;
    if (subjectFilter !== 'all' && d.subjectId !== subjectFilter) return false;
    const kw = searchQuery.trim().toLowerCase();
    if (kw && !`${d.title} ${d.description} ${d.authorName}`.toLowerCase().includes(kw)) {
      return false;
    }
    return true;
  });

  return (
    <StudentLayout
      title={t('সন্দেহ সমাধান কেন্দ্র (Doubt Solver)', 'Doubt Solving Hub')}
      subtitle={t(
        'HSC বিষয়ভিত্তিক প্রশ্ন পোস্ট করুন, সহপাঠী ও মেন্টরদের সাথে সমাধান খুঁজুন',
        'Ask subject doubts publicly or privately and review peer and mentor solutions'
      )}
    >
      <div className="space-y-6">
        <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', bn: 'সব সন্দেহ', en: 'All' },
                { id: 'open', bn: 'সমাধান বাকি', en: 'Open' },
                { id: 'solved', bn: 'সমাধানকৃত', en: 'Solved' },
                ...(firebaseUser ? [{ id: 'mine', bn: 'আমার প্রশ্ন', en: 'My Doubts' }] : []),
              ] as Array<{ id: 'all' | 'mine' | 'open' | 'solved'; bn: string; en: string }>
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  statusFilter === tab.id
                    ? 'bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714]'
                    : 'bg-[#F7F5F0] dark:bg-[#101714] text-[#202824]/75 dark:text-[#F2EFE9]/75'
                }`}
              >
                {t(tab.bn, tab.en)}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              aria-label={t('বিষয়', 'Subject')}
              className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-xs"
            >
              <option value="all">{t('সকল বিষয়', 'All Subjects')}</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {lang === 'bn' ? s.nameBn : s.nameEn}
                </option>
              ))}
            </select>

            {firebaseUser ? (
              <button
                type="button"
                onClick={() => setShowAskForm((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold min-h-[38px]"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>{t('নতুন প্রশ্ন করুন', 'Ask Doubt')}</span>
              </button>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center px-4 py-2 rounded-lg bg-[#203A32] text-white text-xs font-semibold"
              >
                {t('প্রশ্ন করতে সাইন ইন করুন', 'Sign in to Ask')}
              </Link>
            )}
          </div>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#202824]/45 dark:text-[#F2EFE9]/45" aria-hidden="true" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('সমস্যা বা শিরোনাম খুঁজুন...', 'Search doubts by keyword...')}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#202824]/15 dark:border-white/15 bg-[#FFFFFF] dark:bg-[#17211D] text-sm"
          />
        </div>

        {showAskForm && firebaseUser && (
          <form
            onSubmit={handleCreateDoubt}
            className="rounded-xl border border-[#203A32]/25 dark:border-[#D8B878]/30 bg-[#FFFFFF] dark:bg-[#17211D] p-5 space-y-4"
          >
            <h2 className="font-display text-base font-bold">
              {t('নতুন একাডেমিক প্রশ্ন পোস্ট করুন', 'Post an Academic Doubt')}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">{t('বিষয়', 'Subject')}</label>
                <select
                  value={subjectId}
                  onChange={(e) => setSubjectId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {lang === 'bn' ? s.nameBn : s.nameEn}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">{t('দৃশ্যমানতা', 'Visibility')}</label>
                <select
                  value={visibility}
                  onChange={(e) => setVisibility(e.target.value as 'public' | 'private')}
                  disabled={!allowPublicDoubts}
                  className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
                >
                  {allowPublicDoubts && (
                    <option value="public">{t('পাবলিক (সবাই উত্তর দিতে পারবে)', 'Public (Community & Mentors)')}</option>
                  )}
                  <option value="private">{t('প্রাইভেট (শুধু আপনি ও মেন্টর)', 'Private (Only you & mentors)')}</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">{t('সংক্ষিপ্ত শিরোনাম', 'Doubt Title')}</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t('যেমন: নদী-নৌকা লব্ধির কোণ নির্ণয়...', 'e.g., How to find resultant angle in river-boat problem?')}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">{t('বিস্তারিত বিবরণ', 'Question Details')}</label>
              <textarea
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={t('প্রশ্নটি লিখুন এবং কোথায় আটকে গেছেন তা উল্লেখ করুন...', 'Write the full problem and where you got stuck...')}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 text-xs font-medium cursor-pointer hover:bg-[#F7F5F0] dark:hover:bg-white/5">
                <ImageIcon className="w-4 h-4" aria-hidden="true" />
                <span>{imageUrl ? t('ছবি যুক্ত হয়েছে (পরিবর্তন)', 'Image Attached (Change)') : t('প্রশ্নের ছবি যুক্ত করুন', 'Attach Image (Optional)')}</span>
                <input type="file" accept="image/*" onChange={handleImagePick} className="hidden" />
              </label>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowAskForm(false)}
                  className="px-4 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 text-xs font-semibold"
                >
                  {t('বাতিল', 'Cancel')}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold disabled:opacity-50"
                >
                  {submitting ? t('পোস্ট হচ্ছে...', 'Posting...') : t('পোস্ট করুন', 'Submit Doubt')}
                </button>
              </div>
            </div>

            {formMsg && <p className="text-xs text-red-600 dark:text-red-400">{formMsg}</p>}
          </form>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 space-y-3">
            {loading ? (
              <div className="h-32 rounded-xl bg-[#FFFFFF] dark:bg-[#17211D] animate-pulse" />
            ) : filtered.length === 0 ? (
              <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-8 text-center space-y-2">
                <HelpCircle className="w-8 h-8 mx-auto text-[#203A32] dark:text-[#D8B878]" />
                <p className="text-sm font-semibold">{t('কোনো প্রশ্ন পাওয়া যায়নি', 'No doubts found')}</p>
                <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65">
                  {t('নতুন প্রশ্ন পোস্ট করে আলোচনা শুরু করুন।', 'Post a question to get help from peers and mentors.')}
                </p>
              </div>
            ) : (
              filtered.map((d) => {
                const sub = subjects.find((s) => s.id === d.subjectId);
                const isSelected = selectedDoubt?.id === d.id;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => void openDoubtDetail(d)}
                    className={`w-full text-left rounded-xl border p-4 space-y-2 transition-colors ${
                      isSelected
                        ? 'border-[#203A32] dark:border-[#D8B878] bg-[#FFFFFF] dark:bg-[#17211D] ring-1 ring-[#203A32]/20'
                        : 'border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] hover:border-[#203A32]/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs text-[#315B4D] dark:text-[#D8B878]">
                      <span>
                        {sub ? (lang === 'bn' ? sub.nameBn : sub.nameEn) : d.subjectId} ·{' '}
                        {d.visibility === 'private' ? t('প্রাইভেট', 'Private') : t('পাবলিক', 'Public')}
                      </span>
                      <span
                        className={`font-semibold ${
                          d.status === 'solved'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-amber-700 dark:text-amber-300'
                        }`}
                      >
                        {d.status === 'solved' ? t('সমাধানকৃত', 'Solved') : t('চলমান', 'Open')}
                      </span>
                    </div>
                    <h3 className="font-display text-sm sm:text-base font-semibold">{d.title}</h3>
                    <p className="text-xs text-[#202824]/70 dark:text-[#F2EFE9]/70 line-clamp-2">
                      {d.description}
                    </p>
                    <div className="flex items-center gap-3 text-xs text-[#202824]/60 dark:text-[#F2EFE9]/60 pt-1">
                      <span>{d.authorName}</span>
                      <span aria-hidden="true">·</span>
                      <span>{d.replyCount} {t('উত্তর', 'replies')}</span>
                      <span aria-hidden="true">·</span>
                      <span>{d.helpfulCount} {t('সহায়ক', 'helpful')}</span>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          <div className="lg:col-span-6">
            {!selectedDoubt ? (
              <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-8 text-center text-sm text-[#202824]/65 dark:text-[#F2EFE9]/65">
                {t('বিস্তারিত ও উত্তর দেখতে বাম পাশ থেকে একটি প্রশ্ন নির্বাচন করুন।', 'Select a doubt on the left to view answers and reply.')}
              </div>
            ) : (
              <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#202824]/10 dark:border-white/10 pb-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs text-[#315B4D] dark:text-[#D8B878]">
                      {selectedDoubt.visibility === 'private' && <Lock className="w-3.5 h-3.5" />}
                      <span>{selectedDoubt.authorName}</span>
                      <span>·</span>
                      <span>{selectedDoubt.status === 'solved' ? t('সমাধানকৃত', 'Solved') : t('চলমান', 'Open')}</span>
                    </div>
                    <h2 className="font-display text-lg font-bold">{selectedDoubt.title}</h2>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void incrementDoubtHelpful(selectedDoubt.id, selectedDoubt.helpfulCount).then(() => {
                        setSelectedDoubt((prev) => prev ? { ...prev, helpfulCount: prev.helpfulCount + 1 } : null);
                        setDoubts((prev) => prev.map((d) => d.id === selectedDoubt.id ? { ...d, helpfulCount: d.helpfulCount + 1 } : d));
                      })}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#202824]/15 dark:border-white/15 text-xs font-medium"
                    >
                      <ThumbsUp className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{selectedDoubt.helpfulCount}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setReportDoubt(selectedDoubt)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#202824]/15 dark:border-white/15 text-xs font-medium"
                      aria-label={t('রিপোর্ট', 'Report')}
                    >
                      <Flag className="w-3.5 h-3.5" />
                    </button>

                    {(firebaseUser?.uid === selectedDoubt.userId || adminRole) && (
                      <>
                        <button
                          type="button"
                          onClick={() => void handleToggleSolved(selectedDoubt)}
                          className="px-2.5 py-1.5 rounded-lg border border-emerald-600/30 text-emerald-700 dark:text-emerald-300 text-xs font-semibold"
                        >
                          {selectedDoubt.status === 'solved' ? t('পুনরায় খুলুন', 'Reopen') : t('সমাধান হয়েছে', 'Mark Solved')}
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(selectedDoubt.id)}
                          className="p-1.5 rounded-lg text-red-600 hover:bg-red-500/10"
                          aria-label={t('মুছুন', 'Delete')}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>

                <p className="text-sm leading-relaxed whitespace-pre-line">{selectedDoubt.description}</p>

                {selectedDoubt.imageUrl && (
                  <img
                    src={selectedDoubt.imageUrl}
                    alt={selectedDoubt.title}
                    className="max-h-72 rounded-xl border border-[#202824]/10 dark:border-white/10 object-contain"
                  />
                )}

                <div className="pt-3 border-t border-[#202824]/10 dark:border-white/10 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#315B4D] dark:text-[#D8B878]">
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>{t(`উত্তরসমূহ (${replies.length})`, `Replies (${replies.length})`)}</span>
                  </div>

                  {replyLoading ? (
                    <p className="text-xs opacity-60">{t('লোড হচ্ছে...', 'Loading...')}</p>
                  ) : replies.length === 0 ? (
                    <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65">
                      {t('এখনো কেউ উত্তর দেয়নি। প্রথম উত্তরটি লিখুন!', 'No replies yet. Be the first to help!')}
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {replies.map((r) => (
                        <div
                          key={r.id}
                          className={`p-3.5 rounded-lg border text-sm space-y-1.5 ${
                            r.isAccepted
                              ? 'border-emerald-600/40 bg-emerald-600/8'
                              : 'border-[#202824]/10 dark:border-white/10 bg-[#F7F5F0] dark:bg-[#101714]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-semibold">
                              {r.authorName} ·{' '}
                              {r.authorRole === 'teacher'
                                ? t('শিক্ষক', 'Teacher')
                                : r.authorRole === 'admin' || r.authorRole === 'mentor'
                                ? t('মেন্টর', 'Mentor')
                                : t('শিক্ষার্থী', 'Student')}
                            </span>
                            {r.isAccepted ? (
                              <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                {t('গৃহীত উত্তর', 'Accepted')}
                              </span>
                            ) : (
                              (firebaseUser?.uid === selectedDoubt.userId || adminRole) && (
                                <button
                                  type="button"
                                  onClick={() => void handleAcceptReply(r.id)}
                                  className="text-xs font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline"
                                >
                                  {t('সঠিক উত্তর হিসেবে গ্রহণ করুন', 'Accept Answer')}
                                </button>
                              )
                            )}
                          </div>
                          <p className="whitespace-pre-line leading-relaxed">{r.body}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {firebaseUser && (
                    <form onSubmit={handleSendReply} className="flex items-end gap-2 pt-2">
                      <textarea
                        rows={2}
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder={t('আপনার ব্যাখ্যা বা সমাধান লিখুন...', 'Write your explanation or answer...')}
                        className="flex-1 px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm resize-none"
                      />
                      <button
                        type="submit"
                        disabled={!replyText.trim() || replyLoading}
                        className="inline-flex items-center gap-1.5 px-4 h-10 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold disabled:opacity-50 shrink-0"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>{t('উত্তর দিন', 'Reply')}</span>
                      </button>
                    </form>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <ReportIssueModal
        isOpen={Boolean(reportDoubt)}
        onClose={() => setReportDoubt(null)}
        targetType="doubt"
        targetId={reportDoubt?.id || ''}
        targetTitle={reportDoubt?.title}
      />
    </StudentLayout>
  );
}
