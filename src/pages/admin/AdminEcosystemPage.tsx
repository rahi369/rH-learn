import React, { useEffect, useState } from 'react';
import {
  BookMarked,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  Flag,
  HelpCircle,
  LifeBuoy,
  MessageSquare,
  Plus,
  Save,
  ShieldAlert,
  Trash2,
  Users,
  Video,
  XCircle,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import {
  deleteCommunityPost,
  deleteDoubtPost,
  deleteLesson,
  deleteLibraryResource,
  deleteVideoLesson,
  fetchAllReportsAdmin,
  fetchAppSettings,
  fetchChapters,
  fetchCommunityPosts,
  fetchDoubts,
  fetchLessons,
  fetchLibraryResources,
  fetchSecurityLogs,
  fetchStudyGroups,
  fetchSubjects,
  fetchSupportTickets,
  fetchVideoLessons,
  replySupportTicket,
  saveAppSettings,
  setCommunityPostHidden,
  setStudyGroupHidden,
  updateDoubtStatusOrVisibility,
  updateReportStatusAdmin,
  upsertLesson,
  upsertLibraryResource,
  upsertVideoLesson,
} from '../../services/firestoreService';
import {
  AdminRoleType,
  Chapter,
  CommunityPost,
  ContentReport,
  DoubtPost,
  Lesson,
  LibraryResource,
  LibraryResourceType,
  SecurityLog,
  StudyGroupRoom,
  Subject,
  SupportTicket,
  VideoLesson,
} from '../../types';

interface AdminActor {
  uid: string;
  email: string;
  canEditContent: boolean;
  isSuperAdmin: boolean;
}

export function AdminEcosystemSection({ actor }: { actor: AdminActor }) {
  const { t } = useLanguage();
  const [tab, setTab] = useState<'lessons' | 'videos' | 'library'>('lessons');
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [videos, setVideos] = useState<VideoLesson[]>([]);
  const [resources, setResources] = useState<LibraryResource[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Shared selectors
  const [subjectId, setSubjectId] = useState('');
  const [chapterId, setChapterId] = useState('');
  const [order, setOrder] = useState(1);
  const [titleBn, setTitleBn] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [isPublished, setIsPublished] = useState(true);

  // Lesson fields
  const [editLessonId, setEditLessonId] = useState('');
  const [contentMarkdown, setContentMarkdown] = useState('');
  const [keyPointsRaw, setKeyPointsRaw] = useState('');

  // Video fields
  const [editVideoId, setEditVideoId] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [durationLabel, setDurationLabel] = useState('15:00');
  const [instructorName, setInstructorName] = useState('');

  // Library fields
  const [editResourceId, setEditResourceId] = useState('');
  const [resourceType, setResourceType] = useState<LibraryResourceType>('note');
  const [summary, setSummary] = useState('');
  const [contentOrUrl, setContentOrUrl] = useState('');

  const load = async () => {
    const [subjs, chs, les, vids, res] = await Promise.all([
      fetchSubjects(true),
      fetchChapters(undefined, true),
      fetchLessons(undefined, true),
      fetchVideoLessons(undefined, true),
      fetchLibraryResources(undefined, true),
    ]);
    setSubjects(subjs);
    setChapters(chs);
    setLessons(les);
    setVideos(vids);
    setResources(res);
    if (!subjectId && subjs.length > 0) setSubjectId(subjs[0].id);
    if (!chapterId && chs.length > 0) setChapterId(chs[0].id);
  };

  useEffect(() => {
    void load();
  }, []);

  const filteredChapters = chapters.filter((c) => !subjectId || c.subjectId === subjectId);

  const handleSaveLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actor.canEditContent || !subjectId || !chapterId || !titleBn.trim() || !contentMarkdown.trim()) {
      setFeedback(t('বিষয়, অধ্যায়, শিরোনাম এবং পাঠের বিষয়বস্তু আবশ্যক।', 'Subject, chapter, title, and lesson content are required.'));
      return;
    }
    const keyPoints = keyPointsRaw
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    await upsertLesson(
      {
        id: editLessonId,
        subjectId,
        chapterId,
        topicId: '',
        order,
        titleBn: titleBn.trim(),
        titleEn: titleEn.trim() || titleBn.trim(),
        contentMarkdown: contentMarkdown.trim(),
        keyPoints,
        isPublished,
      },
      !editLessonId,
      actor
    );
    setEditLessonId('');
    setTitleBn('');
    setTitleEn('');
    setContentMarkdown('');
    setKeyPointsRaw('');
    setFeedback(t('লেসন সংরক্ষিত হয়েছে।', 'Lesson saved.'));
    void load();
  };

  const handleSaveVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actor.canEditContent || !subjectId || !chapterId || !titleBn.trim() || !videoUrl.trim()) {
      setFeedback(t('বিষয়, অধ্যায়, শিরোনাম ও ভিডিও URL আবশ্যক।', 'Subject, chapter, title, and video URL are required.'));
      return;
    }
    await upsertVideoLesson(
      {
        id: editVideoId,
        subjectId,
        chapterId,
        topicId: '',
        order,
        titleBn: titleBn.trim(),
        titleEn: titleEn.trim() || titleBn.trim(),
        videoUrl: videoUrl.trim(),
        durationLabel: durationLabel.trim() || '12:00',
        instructorName: instructorName.trim() || 'RH Learn Mentor',
        isPublished,
      },
      !editVideoId,
      actor
    );
    setEditVideoId('');
    setTitleBn('');
    setTitleEn('');
    setVideoUrl('');
    setFeedback(t('ভিডিও লেসন সংরক্ষিত হয়েছে।', 'Video lesson saved.'));
    void load();
  };

  const handleSaveResource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actor.canEditContent || !subjectId || !titleBn.trim() || !contentOrUrl.trim()) {
      setFeedback(t('বিষয়, শিরোনাম ও নোট/লিংক আবশ্যক।', 'Subject, title, and note/URL are required.'));
      return;
    }
    await upsertLibraryResource(
      {
        id: editResourceId,
        subjectId,
        chapterId: chapterId || '',
        resourceType,
        titleBn: titleBn.trim(),
        titleEn: titleEn.trim() || titleBn.trim(),
        summary: summary.trim(),
        contentOrUrl: contentOrUrl.trim(),
        isPublished,
      },
      !editResourceId,
      actor
    );
    setEditResourceId('');
    setTitleBn('');
    setTitleEn('');
    setSummary('');
    setContentOrUrl('');
    setFeedback(t('লাইব্রেরি রিসোর্স সংরক্ষিত হয়েছে।', 'Library resource saved.'));
    void load();
  };

  return (
    <div className="space-y-6">
      <div className="inline-flex flex-wrap gap-1 p-1 rounded-lg bg-[#FFFFFF] dark:bg-[#17211D] border border-[#202824]/10 dark:border-white/10">
        {[
          { key: 'lessons' as const, label: t(`পাঠ / লেসন (${lessons.length})`, `Lessons (${lessons.length})`), icon: BookOpen },
          { key: 'videos' as const, label: t(`ভিডিও লেসন (${videos.length})`, `Video Lessons (${videos.length})`), icon: Video },
          { key: 'library' as const, label: t(`ডিজিটাল লাইব্রেরি (${resources.length})`, `Library (${resources.length})`), icon: BookMarked },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                setTab(item.key);
                setFeedback(null);
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs sm:text-sm font-medium ${
                tab === item.key
                  ? 'bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714]'
                  : 'text-[#202824]/75 dark:text-[#F2EFE9]/75'
              }`}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {actor.canEditContent && (
        <form
          onSubmit={
            tab === 'lessons'
              ? handleSaveLesson
              : tab === 'videos'
              ? handleSaveVideo
              : handleSaveResource
          }
          className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 space-y-4"
        >
          <h2 className="font-display text-base font-semibold">
            {tab === 'lessons'
              ? t('অধ্যায়ভিত্তিক লেসন যোগ / সম্পাদনা', 'Add / Edit Chapter Lesson')
              : tab === 'videos'
              ? t('যাচাইকৃত ভিডিও লেসন যুক্ত করুন', 'Add Verified Video Lesson')
              : t('ডিজিটাল লাইব্রেরি রিসোর্স যুক্ত করুন', 'Add Digital Library Resource')}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value)}
              className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nameBn}
                </option>
              ))}
            </select>
            <select
              value={chapterId}
              onChange={(e) => setChapterId(e.target.value)}
              className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
            >
              {filteredChapters.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.titleBn}
                </option>
              ))}
            </select>
            {tab === 'library' ? (
              <select
                value={resourceType}
                onChange={(e) => setResourceType(e.target.value as LibraryResourceType)}
                className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
              >
                <option value="note">{t('অধ্যায় নোট', 'Chapter Note')}</option>
                <option value="formula_sheet">{t('সূত্র ভান্ডার', 'Formula Sheet')}</option>
                <option value="revision_sheet">{t('রিভিশন শিট', 'Revision Sheet')}</option>
                <option value="syllabus">{t('NCTB সিলেবাস', 'NCTB Syllabus')}</option>
                <option value="pdf_link">{t('PDF লিংক', 'External PDF Link')}</option>
              </select>
            ) : (
              <input
                type="number"
                min={1}
                max={200}
                value={order}
                onChange={(e) => setOrder(Number(e.target.value))}
                placeholder="Order"
                className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm font-mono"
              />
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              placeholder={t('শিরোনাম (বাংলা)', 'Title (Bengali)')}
              value={titleBn}
              onChange={(e) => setTitleBn(e.target.value)}
              className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
            />
            <input
              type="text"
              placeholder="Title (English)"
              value={titleEn}
              onChange={(e) => setTitleEn(e.target.value)}
              className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
            />
          </div>

          {tab === 'lessons' && (
            <>
              <textarea
                rows={4}
                value={contentMarkdown}
                onChange={(e) => setContentMarkdown(e.target.value)}
                placeholder={t('পাঠের মূল ব্যাখ্যা লিখুন...', 'Lesson explanation text...')}
                className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
              />
              <textarea
                rows={2}
                value={keyPointsRaw}
                onChange={(e) => setKeyPointsRaw(e.target.value)}
                placeholder={t('মূল পয়েন্টসমূহ (প্রতি লাইনে একটি)', 'Key takeaways (one per line)')}
                className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-xs"
              />
            </>
          )}

          {tab === 'videos' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="url"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=... or MP4 URL"
                className="sm:col-span-2 px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={durationLabel}
                  onChange={(e) => setDurationLabel(e.target.value)}
                  placeholder="15:00"
                  className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm font-mono"
                />
                <input
                  type="text"
                  value={instructorName}
                  onChange={(e) => setInstructorName(e.target.value)}
                  placeholder={t('শিক্ষক', 'Instructor')}
                  className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
                />
              </div>
            </div>
          )}

          {tab === 'library' && (
            <>
              <input
                type="text"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder={t('সংক্ষিপ্ত বিবরণ', 'Short summary')}
                className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
              />
              <textarea
                rows={4}
                value={contentOrUrl}
                onChange={(e) => setContentOrUrl(e.target.value)}
                placeholder={t('নোটের বিস্তারিত টেক্সট অথবা যাচাইকৃত PDF URL লিখুন...', 'Full note text or verified PDF URL...')}
                className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
              />
            </>
          )}

          <div className="flex items-center justify-between">
            <label className="inline-flex items-center gap-2 text-xs">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
              />
              <span>{t('প্রকাশিত (Published)', 'Published')}</span>
            </label>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t('সংরক্ষণ করুন', 'Save Item')}</span>
            </button>
          </div>
          {feedback && <p className="text-xs text-[#203A32] dark:text-[#D8B878]">{feedback}</p>}
        </form>
      )}

      <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] divide-y divide-[#202824]/10 dark:divide-white/10">
        {tab === 'lessons' &&
          lessons.map((item) => (
            <div key={item.id} className="p-4 flex items-center justify-between gap-4 text-sm">
              <div className="min-w-0">
                <p className="font-semibold truncate">{item.titleBn}</p>
                <p className="text-xs text-[#202824]/60 dark:text-[#F2EFE9]/60">
                  {item.subjectId} · {item.chapterId} · {item.isPublished ? 'Published' : 'Draft'}
                </p>
              </div>
              {actor.canEditContent && (
                <button
                  type="button"
                  onClick={async () => {
                    await deleteLesson(item.id, actor);
                    void load();
                  }}
                  className="text-red-700 dark:text-red-400 shrink-0"
                  aria-label="Delete lesson"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}

        {tab === 'videos' &&
          (videos.length === 0 ? (
            <p className="p-6 text-sm text-[#202824]/65 dark:text-[#F2EFE9]/65">
              {t('এখনো কোনো ভিডিও লেসন যোগ করা হয়নি। উপরে যাচাইকৃত YouTube বা MP4 লিংক যোগ করুন।', 'No video lessons added yet. Add verified YouTube or MP4 URLs above.')}
            </p>
          ) : (
            videos.map((v) => (
              <div key={v.id} className="p-4 flex items-center justify-between gap-4 text-sm">
                <div className="min-w-0">
                  <p className="font-semibold truncate">{v.titleBn}</p>
                  <p className="text-xs text-[#202824]/60 dark:text-[#F2EFE9]/60 truncate">
                    {v.instructorName} · {v.durationLabel} · {v.videoUrl}
                  </p>
                </div>
                {actor.canEditContent && (
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteVideoLesson(v.id, actor);
                      void load();
                    }}
                    className="text-red-700 dark:text-red-400 shrink-0"
                    aria-label="Delete video"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))
          ))}

        {tab === 'library' &&
          resources.map((r) => (
            <div key={r.id} className="p-4 flex items-center justify-between gap-4 text-sm">
              <div className="min-w-0">
                <p className="font-semibold truncate">{r.titleBn}</p>
                <p className="text-xs text-[#202824]/60 dark:text-[#F2EFE9]/60">
                  {r.resourceType} · {r.subjectId} · {r.isPublished ? 'Published' : 'Draft'}
                </p>
              </div>
              {actor.canEditContent && (
                <button
                  type="button"
                  onClick={async () => {
                    await deleteLibraryResource(r.id, actor);
                    void load();
                  }}
                  className="text-red-700 dark:text-red-400 shrink-0"
                  aria-label="Delete resource"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
      </div>
    </div>
  );
}

export function AdminModerationSection({ actor }: { actor: AdminActor }) {
  const { t } = useLanguage();
  const [tab, setTab] = useState<'reports' | 'doubts' | 'community' | 'groups'>('reports');
  const [reports, setReports] = useState<ContentReport[]>([]);
  const [doubts, setDoubts] = useState<DoubtPost[]>([]);
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [studyGroups, setStudyGroups] = useState<StudyGroupRoom[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const [repList, doubtList, postList, sgList] = await Promise.all([
        fetchAllReportsAdmin().catch(() => []),
        fetchDoubts(undefined, true).catch(() => []),
        fetchCommunityPosts(true).catch(() => []),
        fetchStudyGroups(true).catch(() => []),
      ]);
      setReports(repList);
      setDoubts(doubtList);
      setPosts(postList);
      setStudyGroups(sgList);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  return (
    <div className="space-y-6">
      <div className="inline-flex flex-wrap gap-1 p-1 rounded-lg bg-[#FFFFFF] dark:bg-[#17211D] border border-[#202824]/10 dark:border-white/10">
        {[
          {
            key: 'reports' as const,
            label: t(
              `রিপোর্টকৃত প্রশ্ন (${reports.filter((r) => r.status === 'open').length} খোলা)`,
              `Reports (${reports.filter((r) => r.status === 'open').length} open)`
            ),
            icon: Flag,
          },
          { key: 'doubts' as const, label: t(`সন্দেহ পোস্ট (${doubts.length})`, `Doubts (${doubts.length})`), icon: HelpCircle },
          { key: 'community' as const, label: t(`কমিউনিটি পোস্ট (${posts.length})`, `Community (${posts.length})`), icon: MessageSquare },
          { key: 'groups' as const, label: t(`স্টাডি গ্রুপ (${studyGroups.length})`, `Study Groups (${studyGroups.length})`), icon: Users },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs sm:text-sm font-medium ${
                tab === item.key
                  ? 'bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714]'
                  : 'text-[#202824]/75 dark:text-[#F2EFE9]/75'
              }`}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="h-32 rounded-xl bg-[#FFFFFF] dark:bg-[#17211D] animate-pulse" />
      ) : tab === 'reports' ? (
        <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] divide-y divide-[#202824]/10 dark:divide-white/10">
          {reports.length === 0 ? (
            <p className="p-6 text-sm text-[#202824]/65 dark:text-[#F2EFE9]/65">
              {t('কোনো রিপোর্ট নেই।', 'No content reports submitted yet.')}
            </p>
          ) : (
            reports.map((rep) => (
              <div key={rep.id} className="p-4 flex flex-wrap items-start justify-between gap-4 text-sm">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs font-mono">
                    <span className="px-2 py-0.5 rounded bg-[#203A32]/10 text-[#203A32] dark:bg-[#D8B878]/15 dark:text-[#D8B878] uppercase">
                      {rep.targetType}
                    </span>
                    <span className="text-[#202824]/60 dark:text-[#F2EFE9]/60">
                      ID: {rep.targetId} · {rep.status}
                    </span>
                  </div>
                  <p className="font-semibold">{rep.reason}</p>
                  {rep.details && (
                    <p className="text-xs text-[#202824]/70 dark:text-[#F2EFE9]/70">{rep.details}</p>
                  )}
                </div>
                {actor.canEditContent && rep.status === 'open' && (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={async () => {
                        await updateReportStatusAdmin(rep.id, 'resolved', actor);
                        void load();
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 text-xs font-semibold"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t('সমাধান', 'Resolve')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await updateReportStatusAdmin(rep.id, 'dismissed', actor);
                        void load();
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#202824]/15 dark:border-white/15 text-xs font-semibold"
                    >
                      <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t('বাতিল', 'Dismiss')}</span>
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      ) : tab === 'doubts' ? (
        <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] divide-y divide-[#202824]/10 dark:divide-white/10">
          {doubts.length === 0 ? (
            <p className="p-6 text-sm text-[#202824]/65 dark:text-[#F2EFE9]/65">
              {t('কোনো সন্দেহ পোস্ট নেই।', 'No doubt posts yet.')}
            </p>
          ) : (
            doubts.map((d) => (
              <div key={d.id} className="p-4 flex flex-wrap items-start justify-between gap-4 text-sm">
                <div className="space-y-1 min-w-0 flex-1">
                  <p className="font-semibold truncate">{d.title}</p>
                  <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65">
                    {d.authorName} · {d.visibility} · {d.status} · {d.isHidden ? 'Hidden' : 'Visible'}
                  </p>
                </div>
                {actor.canEditContent && (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={async () => {
                        await updateDoubtStatusOrVisibility(d.id, { isHidden: !d.isHidden });
                        void load();
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#202824]/15 dark:border-white/15 text-xs font-medium"
                    >
                      {d.isHidden ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      <span>{d.isHidden ? t('প্রকাশ করুন', 'Show') : t('লুকান', 'Hide')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteDoubtPost(d.id);
                        void load();
                      }}
                      className="text-red-700 dark:text-red-400 p-1.5"
                      aria-label="Delete doubt"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      ) : tab === 'community' ? (
        <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] divide-y divide-[#202824]/10 dark:divide-white/10">
          {posts.length === 0 ? (
            <p className="p-6 text-sm text-[#202824]/65 dark:text-[#F2EFE9]/65">
              {t('কোনো কমিউনিটি পোস্ট নেই।', 'No community posts yet.')}
            </p>
          ) : (
            posts.map((p) => (
              <div key={p.id} className="p-4 flex flex-wrap items-start justify-between gap-4 text-sm">
                <div className="space-y-1 min-w-0 flex-1">
                  <p className="font-semibold truncate">{p.title}</p>
                  <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65">
                    {p.authorName} · {p.groupTag} · {p.isHidden ? 'Hidden' : 'Visible'}
                  </p>
                </div>
                {actor.canEditContent && (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={async () => {
                        await setCommunityPostHidden(p.id, !p.isHidden);
                        void load();
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#202824]/15 dark:border-white/15 text-xs font-medium"
                    >
                      {p.isHidden ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      <span>{p.isHidden ? t('প্রকাশ করুন', 'Show') : t('লুকান', 'Hide')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteCommunityPost(p.id);
                        void load();
                      }}
                      className="text-red-700 dark:text-red-400 p-1.5"
                      aria-label="Delete community post"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] divide-y divide-[#202824]/10 dark:divide-white/10">
          {studyGroups.length === 0 ? (
            <p className="p-6 text-sm text-[#202824]/65 dark:text-[#F2EFE9]/65">
              {t('কোনো স্টাডি গ্রুপ নেই।', 'No study groups created yet.')}
            </p>
          ) : (
            studyGroups.map((g) => (
              <div key={g.id} className="p-4 flex flex-wrap items-start justify-between gap-4 text-sm">
                <div className="space-y-1 min-w-0 flex-1">
                  <p className="font-semibold truncate">{g.name}</p>
                  <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65">
                    {g.creatorName} · {g.classId} · {g.groupId} · {g.memberIds.length} members ·{' '}
                    {g.isHidden ? 'Hidden' : 'Visible'}
                  </p>
                </div>
                {actor.canEditContent && (
                  <button
                    type="button"
                    onClick={async () => {
                      await setStudyGroupHidden(g.id, !g.isHidden);
                      void load();
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#202824]/15 dark:border-white/15 text-xs font-medium shrink-0"
                  >
                    {g.isHidden ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    <span>{g.isHidden ? t('প্রকাশ করুন', 'Show') : t('লুকান', 'Hide')}</span>
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export function AdminPlatformSettingsSection({
  actor,
  role,
}: {
  actor: AdminActor;
  role: AdminRoleType;
}) {
  const { t } = useLanguage();
  const [featuredBannerBn, setFeaturedBannerBn] = useState('');
  const [featuredBannerEn, setFeaturedBannerEn] = useState('');
  const [maintenanceNotice, setMaintenanceNotice] = useState('');
  const [allowCommunityPosting, setAllowCommunityPosting] = useState(true);
  const [allowPublicDoubts, setAllowPublicDoubts] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    void fetchAppSettings().then((s) => {
      setFeaturedBannerBn(s.featuredBannerBn || '');
      setFeaturedBannerEn(s.featuredBannerEn || '');
      setMaintenanceNotice(s.maintenanceNotice || '');
      setAllowCommunityPosting(s.allowCommunityPosting ?? true);
      setAllowPublicDoubts(s.allowPublicDoubts ?? true);
    });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actor.isSuperAdmin || saving) return;
    setSaving(true);
    setFeedback(null);
    try {
      await saveAppSettings(
        {
          featuredBannerBn,
          featuredBannerEn,
          maintenanceNotice,
          allowCommunityPosting,
          allowPublicDoubts,
        },
        actor
      );
      setFeedback(t('প্ল্যাটফর্ম সেটিংস সংরক্ষিত হয়েছে।', 'Platform settings updated.'));
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : t('সংরক্ষণ ব্যর্থ হয়েছে।', 'Failed to update settings.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-2">
        <h2 className="font-display text-base font-semibold">
          {t('প্ল্যাটফর্ম ও নিরাপত্তা তথ্য', 'Platform & Security Settings')}
        </h2>
        <p className="text-sm text-[#202824]/75 dark:text-[#F2EFE9]/75">
          {t(`আপনার বর্তমান অ্যাডমিন রোল: ${role}`, `Current verified admin role: ${role}`)}
        </p>
        <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65 leading-relaxed">
          {t(
            'সকল অ্যাডমিন রোল Firestore Security Rules দ্বারা যাচাইকৃত। সুপার অ্যাডমিন ব্যতীত কেউ গ্লোবাল প্ল্যাটফর্ম সেটিংস বা রোল পরিবর্তন করতে পারবে না।',
            'All admin roles are strictly enforced by Firestore Security Rules. Only Super Admins can change global settings or assign roles.'
          )}
        </p>
      </div>

      {actor.isSuperAdmin && (
        <form
          onSubmit={handleSave}
          className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-4"
        >
          <h3 className="font-display text-base font-semibold">
            {t('গ্লোবাল ব্যানার ও কমিউনিটি নিয়ন্ত্রণ', 'Global Announcements & Feature Controls')}
          </h3>
          <div className="space-y-3 text-sm">
            <div>
              <label className="block text-xs font-medium mb-1">
                {t('ড্যাশবোর্ড ঘোষণা (বাংলা)', 'Featured Banner (Bengali)')}
              </label>
              <input
                type="text"
                value={featuredBannerBn}
                onChange={(e) => setFeaturedBannerBn(e.target.value)}
                placeholder={t('যেমন: আজ রাত ৮টায় পদার্থবিজ্ঞান লাইভ মক টেস্ট!', 'e.g., Physics Live Mock Test tonight at 8 PM!')}
                className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">
                {t('ড্যাশবোর্ড ঘোষণা (ইংরেজি)', 'Featured Banner (English)')}
              </label>
              <input
                type="text"
                value={featuredBannerEn}
                onChange={(e) => setFeaturedBannerEn(e.target.value)}
                placeholder="Optional English announcement banner"
                className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">
                {t('জরুরি / রক্ষণাবেক্ষণ নোটিশ (খালি রাখলে বন্ধ)', 'Maintenance / Priority Notice (leave blank to disable)')}
              </label>
              <input
                type="text"
                value={maintenanceNotice}
                onChange={(e) => setMaintenanceNotice(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714]"
              />
            </div>
            <div className="flex flex-wrap gap-5 pt-1 text-xs">
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={allowCommunityPosting}
                  onChange={(e) => setAllowCommunityPosting(e.target.checked)}
                />
                <span>{t('কমিউনিটি পোস্টিং চালু রাখুন', 'Allow Community Posting')}</span>
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={allowPublicDoubts}
                  onChange={(e) => setAllowPublicDoubts(e.target.checked)}
                />
                <span>{t('পাবলিক সন্দেহ পোস্ট চালু রাখুন', 'Allow Public Doubts')}</span>
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{saving ? t('সংরক্ষণ হচ্ছে...', 'Saving...') : t('সেটিংস সংরক্ষণ করুন', 'Save Settings')}</span>
          </button>
          {feedback && <p className="text-xs text-[#203A32] dark:text-[#D8B878]">{feedback}</p>}
        </form>
      )}
    </div>
  );
}

export function AdminSupportAndSecuritySection({
  actor,
}: {
  actor: AdminActor & { canHandleSupport?: boolean };
}) {
  const { t } = useLanguage();
  const [tab, setTab] = useState<'tickets' | 'security'>('tickets');
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [securityLogs, setSecurityLogs] = useState<SecurityLog[]>([]);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [statusDrafts, setStatusDrafts] = useState<Record<string, SupportTicket['status']>>({});
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const [tList, sLogs] = await Promise.all([
        fetchSupportTickets({ isSupportStaff: true }).catch(() => []),
        fetchSecurityLogs().catch(() => []),
      ]);
      setTickets(tList);
      setSecurityLogs(sLogs);
      const replies: Record<string, string> = {};
      const statuses: Record<string, SupportTicket['status']> = {};
      tList.forEach((tk) => {
        replies[tk.id] = tk.staffReply || '';
        statuses[tk.id] = tk.status;
      });
      setReplyDrafts(replies);
      setStatusDrafts(statuses);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const handleReplyTicket = async (tk: SupportTicket) => {
    setSavingId(tk.id);
    try {
      await replySupportTicket({
        ticketId: tk.id,
        status: statusDrafts[tk.id] || 'resolved',
        staffReply: replyDrafts[tk.id] || '',
        repliedBy: actor.email || actor.uid,
      });
      await load();
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="inline-flex flex-wrap gap-1 p-1 rounded-lg bg-[#FFFFFF] dark:bg-[#17211D] border border-[#202824]/10 dark:border-white/10">
        <button
          type="button"
          onClick={() => setTab('tickets')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs sm:text-sm font-medium ${
            tab === 'tickets'
              ? 'bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714]'
              : 'text-[#202824]/75 dark:text-[#F2EFE9]/75'
          }`}
        >
          <LifeBuoy className="w-4 h-4" aria-hidden="true" />
          <span>{t(`সাপোর্ট টিকেট (${tickets.length})`, `Support Tickets (${tickets.length})`)}</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('security')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs sm:text-sm font-medium ${
            tab === 'security'
              ? 'bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714]'
              : 'text-[#202824]/75 dark:text-[#F2EFE9]/75'
          }`}
        >
          <ShieldAlert className="w-4 h-4" aria-hidden="true" />
          <span>{t(`সিকিউরিটি লগ (${securityLogs.length})`, `Security Logs (${securityLogs.length})`)}</span>
        </button>
      </div>

      {loading ? (
        <div className="h-32 rounded-xl bg-[#FFFFFF] dark:bg-[#17211D] animate-pulse" />
      ) : tab === 'tickets' ? (
        <div className="space-y-4">
          {tickets.length === 0 ? (
            <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 text-sm text-[#202824]/65 dark:text-[#F2EFE9]/65">
              {t('কোনো সাপোর্ট টিকেট জমা পড়েনি।', 'No support tickets found.')}
            </div>
          ) : (
            tickets.map((tk) => (
              <div
                key={tk.id}
                className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold">
                    {tk.userName} ({tk.userEmail}) · {tk.category.toUpperCase()}
                  </span>
                  <span className="font-mono">{tk.status}</span>
                </div>
                <p className="text-sm font-bold">{tk.subject}</p>
                <p className="text-xs text-[#202824]/80 dark:text-[#F2EFE9]/80 whitespace-pre-line">
                  {tk.message}
                </p>
                {(actor.canHandleSupport || actor.isSuperAdmin) && (
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 pt-2 border-t border-[#202824]/10 dark:border-white/10">
                    <select
                      value={statusDrafts[tk.id] || tk.status}
                      onChange={(e) =>
                        setStatusDrafts((prev) => ({
                          ...prev,
                          [tk.id]: e.target.value as SupportTicket['status'],
                        }))
                      }
                      className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-xs"
                    >
                      <option value="open">Open</option>
                      <option value="in_progress">In Progress</option>
                      <option value="resolved">Resolved</option>
                    </select>
                    <input
                      type="text"
                      value={replyDrafts[tk.id] || ''}
                      onChange={(e) =>
                        setReplyDrafts((prev) => ({ ...prev, [tk.id]: e.target.value }))
                      }
                      placeholder={t('সাপোর্ট উত্তর লিখুন...', 'Staff reply message...')}
                      className="sm:col-span-2 px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-xs"
                    />
                    <button
                      type="button"
                      disabled={savingId === tk.id}
                      onClick={() => void handleReplyTicket(tk)}
                      className="px-3.5 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold disabled:opacity-50"
                    >
                      {savingId === tk.id ? t('সংরক্ষণ...', 'Saving...') : t('উত্তর সংরক্ষণ', 'Save Reply')}
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] divide-y divide-[#202824]/10 dark:divide-white/10">
          {securityLogs.length === 0 ? (
            <p className="p-6 text-sm text-[#202824]/65 dark:text-[#F2EFE9]/65">
              {t('কোনো সিকিউরিটি সতর্কতা নেই।', 'No security events recorded.')}
            </p>
          ) : (
            securityLogs.map((log) => (
              <div key={log.id} className="p-4 flex flex-wrap items-center justify-between gap-4 text-xs">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded font-mono uppercase font-semibold ${
                        log.severity === 'high'
                          ? 'bg-red-600/15 text-red-700 dark:text-red-300'
                          : log.severity === 'medium'
                          ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                          : 'bg-black/10 dark:bg-white/10'
                      }`}
                    >
                      {log.severity}
                    </span>
                    <span className="font-semibold">{log.eventType}</span>
                  </div>
                  <p className="text-[#202824]/75 dark:text-[#F2EFE9]/75">{log.details}</p>
                </div>
                <div className="text-right font-mono text-[#202824]/60 dark:text-[#F2EFE9]/60">
                  <p>{log.userId || 'anonymous'}</p>
                  <p>{log.createdAt ? new Date(log.createdAt).toLocaleString() : ''}</p>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
