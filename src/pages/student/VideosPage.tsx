import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  CheckCircle2,
  History,
  PlayCircle,
  Search,
  Video,
  Volume2,
  VolumeX,
  WifiOff,
} from 'lucide-react';
import { StudentLayout } from '../../components/StudentLayout';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import {
  fetchOrInitDailyTask,
  fetchSubjects,
  fetchVideoLessons,
  updateDailyTaskLog,
} from '../../services/firestoreService';
import { ALL_CLASS_OPTIONS } from '../../data/schoolCurriculumPack';
import {
  academicYearToClassId,
  isJuniorClass,
  matchesStudentClassAndGroup,
} from '../../services/studyExtrasService';
import { HscGroupId, Subject, VideoLesson } from '../../types';

const VIDEO_BOOKMARKS_KEY = 'rh_video_bookmarks';
const RECENT_VIDEOS_KEY = 'rh_recent_videos';
const LOW_DATA_KEY = 'rh_low_data_mode';

function parseEmbedUrl(rawUrl: string): { kind: 'youtube' | 'mp4' | 'external'; src: string } {
  const trimmed = rawUrl.trim();
  const ytMatch = trimmed.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  if (ytMatch?.[1]) {
    return {
      kind: 'youtube',
      src: `https://www.youtube-nocookie.com/embed/${ytMatch[1]}?rel=0`,
    };
  }
  if (/\.(mp4|webm|ogg)(\?|$)/i.test(trimmed)) {
    return { kind: 'mp4', src: trimmed };
  }
  return { kind: 'external', src: trimmed };
}

export function VideosPage() {
  const { t, lang } = useLanguage();
  const { firebaseUser, profile } = useAuth();

  const [loading, setLoading] = useState(true);
  const [videos, setVideos] = useState<VideoLesson[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [classFilter, setClassFilter] = useState<string>('all');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeVideo, setActiveVideo] = useState<VideoLesson | null>(null);
  const [watchedIds, setWatchedIds] = useState<string[]>([]);
  const [lowDataMode, setLowDataMode] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(LOW_DATA_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [revealedVideoIds, setRevealedVideoIds] = useState<Set<string>>(new Set());
  const [speaking, setSpeaking] = useState(false);

  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem(VIDEO_BOOKMARKS_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [recentIds, setRecentIds] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem(RECENT_VIDEOS_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (profile?.lowDataMode) setLowDataMode(true);
    const cls = profile?.classId || academicYearToClassId(profile?.academicYear);
    if (cls && cls !== 'all') setClassFilter(cls);
  }, [profile?.lowDataMode, profile?.classId, profile?.academicYear]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const [vList, sList] = await Promise.all([
          fetchVideoLessons(undefined, false),
          fetchSubjects(false),
        ]);
        if (!active) return;
        setVideos(vList);
        setSubjects(sList);
        if (vList.length > 0) setActiveVideo(vList[0]);
        if (firebaseUser) {
          const task = await fetchOrInitDailyTask(firebaseUser.uid);
          if (active) setWatchedIds(task.completedVideoIds || []);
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

  const toggleLowDataMode = () => {
    setLowDataMode((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(LOW_DATA_KEY, String(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleSpeakSummary = (v: VideoLesson) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const sub = subjects.find((s) => s.id === v.subjectId);
    const subName = sub ? (lang === 'bn' ? sub.nameBn : sub.nameEn) : v.subjectId;
    const text =
      lang === 'bn'
        ? `${v.titleBn}। বিষয়: ${subName}। শিক্ষক: ${v.instructorName || 'RH Learn'}।`
        : `${v.titleEn}. Subject: ${subName}. Instructor: ${v.instructorName || 'RH Learn'}.`;
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang === 'bn' ? 'bn-BD' : 'en-US';
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
  };

  const handleSelectVideo = (v: VideoLesson) => {
    setActiveVideo(v);
    setRecentIds((prev) => {
      const next = [v.id, ...prev.filter((id) => id !== v.id)].slice(0, 6);
      try {
        window.localStorage.setItem(RECENT_VIDEOS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const toggleVideoBookmark = (id: string) => {
    setBookmarkedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        window.localStorage.setItem(VIDEO_BOOKMARKS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleToggleWatched = async (id: string) => {
    if (!firebaseUser) return;
    const isWatched = watchedIds.includes(id);
    const next = isWatched ? watchedIds.filter((x) => x !== id) : [...watchedIds, id];
    setWatchedIds(next);
    await updateDailyTaskLog(firebaseUser.uid, { completedVideoIds: next }).catch(() => {});
  };

  const lockedClassId = profile
    ? profile.classId || academicYearToClassId(profile.academicYear)
    : classFilter;
  const lockedGroupId: HscGroupId | 'all' = profile
    ? isJuniorClass(lockedClassId)
      ? 'general'
      : profile.groupId || 'science'
    : 'all';
  const activeClassFilter = profile ? lockedClassId : classFilter;

  const visibleSubjects = useMemo(
    () =>
      subjects.filter((s) =>
        matchesStudentClassAndGroup(
          s,
          activeClassFilter,
          lockedGroupId,
          !profile && activeClassFilter === 'all'
        )
      ),
    [subjects, activeClassFilter, lockedGroupId, profile]
  );

  const visibleSubjectIdSet = useMemo(
    () => new Set(visibleSubjects.map((s) => s.id)),
    [visibleSubjects]
  );

  const filtered = videos.filter((v) => {
    if ((activeClassFilter !== 'all' || profile) && !visibleSubjectIdSet.has(v.subjectId)) {
      return false;
    }
    if (subjectFilter !== 'all' && v.subjectId !== subjectFilter) return false;
    const kw = searchQuery.trim().toLowerCase();
    if (kw && !`${v.titleBn} ${v.titleEn} ${v.instructorName}`.toLowerCase().includes(kw)) {
      return false;
    }
    return true;
  });

  const embedInfo = activeVideo ? parseEmbedUrl(activeVideo.videoUrl) : null;
  const shouldHideEmbed =
    Boolean(activeVideo) && lowDataMode && !revealedVideoIds.has(activeVideo!.id);

  return (
    <StudentLayout
      title={t('ভিডিও লেসন ও অডিও ক্লাস', 'Video & Audio Lessons')}
      subtitle={t(
        'ক্লাস ৬–১২ অধ্যায়ভিত্তিক ভিডিও ক্লাস, লো-ডেটা মোড এবং বাংলা/ইংরেজি অডিও সারসংক্ষেপ',
        'Class 6–12 video classes with Low Data Mode and Bangla/English audio summaries'
      )}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center gap-3">
          {profile ? (
            <span className="px-3.5 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#FFFFFF] dark:bg-[#17211D] text-xs font-semibold text-[#203A32] dark:text-[#D8B878]">
              {profile.academicYear}
              {!isJuniorClass(lockedClassId) ? ` · ${lockedGroupId}` : ''}
            </span>
          ) : (
            <select
              value={classFilter}
              onChange={(e) => {
                setClassFilter(e.target.value);
                setSubjectFilter('all');
              }}
              aria-label={t('শ্রেণি', 'Class')}
              className="px-3.5 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#FFFFFF] dark:bg-[#17211D] text-sm"
            >
              <option value="all">{t('সকল শ্রেণি (৬ষ্ঠ–১২শ)', 'All Classes (6–12)')}</option>
              {ALL_CLASS_OPTIONS.map((c) => (
                <option key={c.id} value={c.id}>{lang === 'bn' ? c.nameBn : c.nameEn}</option>
              ))}
            </select>
          )}

          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            aria-label={t('বিষয়', 'Subject')}
            className="px-3.5 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#FFFFFF] dark:bg-[#17211D] text-sm"
          >
            <option value="all">{t('সকল বিষয়', 'All Subjects')}</option>
            {visibleSubjects.map((s) => (
              <option key={s.id} value={s.id}>
                {lang === 'bn' ? s.nameBn : s.nameEn}
              </option>
            ))}
          </select>

          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#202824]/45 dark:text-[#F2EFE9]/45" aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('ক্লাস বা শিক্ষকের নাম খুঁজুন...', 'Search classes or instructors...')}
              className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#FFFFFF] dark:bg-[#17211D] text-sm"
            />
          </div>

          <button
            type="button"
            onClick={toggleLowDataMode}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border text-xs font-semibold ${
              lowDataMode
                ? 'bg-[#203A32] text-white border-[#203A32] dark:bg-[#D8B878] dark:text-[#101714]'
                : 'bg-[#FFFFFF] dark:bg-[#17211D] border-[#202824]/15 dark:border-white/15'
            }`}
          >
            <WifiOff className="w-3.5 h-3.5" />
            <span>{lowDataMode ? t('লো-ডেটা মোড চালু', 'Low Data: ON') : t('লো-ডেটা মোড', 'Low Data Mode')}</span>
          </button>
        </div>

        {loading ? (
          <div className="h-48 rounded-xl bg-[#FFFFFF] dark:bg-[#17211D] animate-pulse" />
        ) : videos.length === 0 ? (
          <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-8 text-center space-y-3">
            <Video className="w-9 h-9 mx-auto text-[#203A32] dark:text-[#D8B878]" aria-hidden="true" />
            <h2 className="font-display text-lg font-semibold">
              {t('এখনো কোনো ভিডিও ক্লাস যুক্ত করা হয়নি', 'No Published Video Lessons Yet')}
            </h2>
            <p className="text-sm text-[#202824]/70 dark:text-[#F2EFE9]/70 max-w-md mx-auto">
              {t(
                'আমরা যাচাইকৃত নয় এমন কোনো ভুয়া ভিডিও লিংক দেখাই না। নতুন যাচাইকৃত ভিডিও ক্লাস প্রকাশিত হলে এখানেই দেখতে পাবেন—ইতিমধ্যে লিখিত লেসন ও AI টিউটর থেকে প্রস্তুতি নিতে পারেন।',
                'We never show unverified external links. Verified video lectures will appear here once published—meanwhile explore written chapter lessons and the AI tutor.'
              )}
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-1">
              <Link
                to="/subjects"
                className="px-4 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold"
              >
                {t('লিখিত লেসন পড়ুন', 'Read Chapter Lessons')}
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-4">
              {activeVideo && embedInfo && (
                <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] overflow-hidden">
                  <div className="aspect-video bg-black">
                    {shouldHideEmbed ? (
                      <div className="w-full h-full flex flex-col items-center justify-center p-6 text-white text-center space-y-3">
                        <WifiOff className="w-8 h-8 text-[#D8B878]" />
                        <p className="text-xs opacity-85 max-w-sm">
                          {t(
                            'মোবাইল ডেটা বাঁচাতে লো-ডেটা মোড ভিডিও লোড স্থগিত রেখেছে।',
                            'Low Data Mode paused video streaming to save mobile data.'
                          )}
                        </p>
                        <button
                          type="button"
                          onClick={() => setRevealedVideoIds((prev) => new Set([...prev, activeVideo.id]))}
                          className="px-4 py-2 rounded-lg bg-[#D8B878] text-[#101714] text-xs font-semibold"
                        >
                          {t('এখনই ভিডিও লোড করুন', 'Load Video Now')}
                        </button>
                      </div>
                    ) : embedInfo.kind === 'youtube' ? (
                      <iframe
                        src={embedInfo.src}
                        title={lang === 'bn' ? activeVideo.titleBn : activeVideo.titleEn}
                        className="w-full h-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    ) : embedInfo.kind === 'mp4' ? (
                      <video src={embedInfo.src} controls className="w-full h-full" />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-6 text-white text-center space-y-3">
                        <PlayCircle className="w-10 h-10 text-[#D8B878]" />
                        <a
                          href={embedInfo.src}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-4 py-2 rounded-lg bg-[#D8B878] text-[#101714] text-xs font-semibold"
                        >
                          {t('বাইরের লিংকে ক্লাস দেখুন', 'Open External Lecture Link')}
                        </a>
                      </div>
                    )}
                  </div>
                  <div className="p-5 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-xs text-[#315B4D] dark:text-[#D8B878]">
                          {activeVideo.instructorName || 'RH Learn'} · {activeVideo.durationLabel || 'Class'}
                        </p>
                        <h2 className="font-display text-lg font-bold">
                          {lang === 'bn' ? activeVideo.titleBn : activeVideo.titleEn}
                        </h2>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleSpeakSummary(activeVideo)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#202824]/15 dark:border-white/15 text-xs font-semibold"
                        >
                          {speaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                          <span>{speaking ? t('অডিও থামান', 'Stop Audio') : t('অডিও শুনুন', 'Listen Summary')}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleVideoBookmark(activeVideo.id)}
                          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs font-semibold ${
                            bookmarkedIds.includes(activeVideo.id)
                              ? 'bg-[#203A32] text-white border-[#203A32] dark:bg-[#D8B878] dark:text-[#101714]'
                              : 'border-[#202824]/15 dark:border-white/15'
                          }`}
                        >
                          <Bookmark className="w-3.5 h-3.5" />
                          <span>{bookmarkedIds.includes(activeVideo.id) ? t('সংরক্ষিত', 'Saved') : t('সেভ', 'Save')}</span>
                        </button>
                        {firebaseUser && (
                          <button
                            type="button"
                            onClick={() => void handleToggleWatched(activeVideo.id)}
                            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs font-semibold ${
                              watchedIds.includes(activeVideo.id)
                                ? 'bg-emerald-700 text-white border-emerald-700'
                                : 'border-[#202824]/15 dark:border-white/15'
                            }`}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>{watchedIds.includes(activeVideo.id) ? t('দেখা সম্পন্ন', 'Watched') : t('দেখা চিহ্নিত', 'Mark Watched')}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {recentIds.length > 0 && (
                <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-4 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#315B4D] dark:text-[#D8B878]">
                    <History className="w-3.5 h-3.5" />
                    <span>{t('সম্প্রতি দেখা ক্লাস', 'Recently Watched')}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {recentIds
                      .map((id) => videos.find((v) => v.id === id))
                      .filter((v): v is VideoLesson => Boolean(v))
                      .slice(0, 4)
                      .map((v) => (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => handleSelectVideo(v)}
                          className="px-3 py-1.5 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] text-xs font-medium hover:border-[#203A32] border border-[#202824]/10 dark:border-white/10"
                        >
                          {lang === 'bn' ? v.titleBn : v.titleEn}
                        </button>
                      ))}
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-5 space-y-2.5">
              {filtered.map((v) => {
                const isSelected = activeVideo?.id === v.id;
                const isWatched = watchedIds.includes(v.id);
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => handleSelectVideo(v)}
                    className={`w-full text-left p-4 rounded-xl border transition-colors flex items-center justify-between gap-3 ${
                      isSelected
                        ? 'border-[#203A32] dark:border-[#D8B878] bg-[#FFFFFF] dark:bg-[#17211D]'
                        : 'border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] hover:border-[#203A32]/40'
                    }`}
                  >
                    <div className="min-w-0 space-y-1">
                      <p className="text-xs font-mono text-[#315B4D] dark:text-[#D8B878]">
                        {v.instructorName || 'RH Learn'} · {v.durationLabel || 'Class'}
                      </p>
                      <p className="text-sm font-semibold truncate">{lang === 'bn' ? v.titleBn : v.titleEn}</p>
                    </div>
                    {isWatched ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : (
                      <PlayCircle className="w-4 h-4 text-[#203A32] dark:text-[#D8B878] shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </StudentLayout>
  );
}
