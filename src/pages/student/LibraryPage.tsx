import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  BookMarked,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  ExternalLink,
  NotebookPen,
  Printer,
  Search,
  Trash2,
} from 'lucide-react';
import { StudentLayout } from '../../components/StudentLayout';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import {
  deletePersonalNote,
  fetchChapters,
  fetchLessons,
  fetchLibraryResources,
  fetchMcqQuestions,
  fetchPersonalNotes,
  fetchSubjects,
  savePersonalNote,
} from '../../services/firestoreService';
import {
  ALL_CLASS_OPTIONS,
  SCHOOL_CHAPTERS_PACK,
  SCHOOL_LESSONS_PACK,
  SCHOOL_MCQS_PACK,
  SCHOOL_RESOURCES_PACK,
  SCHOOL_SUBJECTS_PACK,
} from '../../data/schoolCurriculumPack';
import {
  HSC_CHAPTERS_PACK,
  HSC_LESSONS_PACK,
  HSC_MCQS_PACK,
  HSC_RESOURCES_PACK,
  HSC_SUBJECTS_PACK,
} from '../../data/hscCurriculumPack';
import { HSC2_CHAPTERS_PACK } from '../../data/hsc2/hsc2BooksAndChapters';
import { HSC2_MCQS_PACK } from '../../data/hsc2/hsc2QuestionBank';
import { HSC2_LESSONS_PACK, HSC2_RESOURCES_PACK } from '../../data/hsc2/hsc2LessonsAndResources';
import {
  enqueueOfflineAction,
  listCachedOfflineClassIds,
  loadOfflineStudyPack,
  saveOfflineStudyPack,
} from '../../services/offlineSyncService';
import {
  academicYearToClassId,
  isJuniorClass,
  matchesStudentClassAndGroup,
} from '../../services/studyExtrasService';
import {
  LibraryResource,
  LibraryResourceType,
  PersonalNoteItem,
  Subject,
} from '../../types';

const LIB_RECENT_KEY = 'rh_recent_library_v1';
const LIB_BOOKMARK_KEY = 'rh_library_bookmarks_v1';
const LIB_DONE_KEY = 'rh_library_done_v1';

function readStringArray(key: string): string[] {
  try {
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

const RESOURCE_TABS: Array<{ id: LibraryResourceType | 'all'; bn: string; en: string }> = [
  { id: 'all', bn: 'সব উপকরণ', en: 'All' },
  { id: 'formula_sheet', bn: 'সূত্র শিট', en: 'Formula Sheets' },
  { id: 'revision_sheet', bn: 'রিভিশন শিট', en: 'Revision Sheets' },
  { id: 'note', bn: 'অধ্যায় নোট', en: 'Notes' },
  { id: 'syllabus', bn: 'সিলেবাস ও মানবণ্টন', en: 'Syllabus' },
  { id: 'pdf_link', bn: 'PDF লিংক', en: 'PDF Links' },
];

export function LibraryPage() {
  const { t, lang } = useLanguage();
  const { firebaseUser, profile } = useAuth();
  const [sectionTab, setSectionTab] = useState<'library' | 'notes' | 'offline'>('library');
  const [loading, setLoading] = useState(true);
  const [resources, setResources] = useState<LibraryResource[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [classFilter, setClassFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<LibraryResourceType | 'all'>('all');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [savedOnly, setSavedOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selected, setSelected] = useState<LibraryResource | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [recentIds, setRecentIds] = useState<string[]>(() => readStringArray(LIB_RECENT_KEY));
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() => readStringArray(LIB_BOOKMARK_KEY));
  const [doneIds, setDoneIds] = useState<string[]>(() => readStringArray(LIB_DONE_KEY));

  // Personal Notes & Mistake Notebook
  const [notes, setNotes] = useState<PersonalNoteItem[]>([]);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteType, setNoteType] = useState<'note' | 'mistake'>('note');
  const [noteSubjectId, setNoteSubjectId] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [savingNote, setSavingNote] = useState(false);
  const [noteStatus, setNoteStatus] = useState<string | null>(null);

  // Offline Packs
  const [cachedClassIds, setCachedClassIds] = useState<string[]>(() => listCachedOfflineClassIds());
  const [downloadingClassId, setDownloadingClassId] = useState<string | null>(null);
  const [packMsg, setPackMsg] = useState<string | null>(null);

  const studentClassId = profile?.classId || academicYearToClassId(profile?.academicYear);
  const studentGroupId = isJuniorClass(studentClassId)
    ? 'general'
    : profile?.groupId || 'science';

  useEffect(() => {
    if (profile && studentClassId && studentClassId !== 'all') {
      setClassFilter(studentClassId);
    }
  }, [profile, studentClassId]);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const [resList, subList] = await Promise.all([
          fetchLibraryResources(undefined, false),
          fetchSubjects(false),
        ]);
        if (!active) return;
        const resolvedRes =
          resList.length > 0
            ? resList
            : ([...SCHOOL_RESOURCES_PACK, ...HSC_RESOURCES_PACK, ...HSC2_RESOURCES_PACK] as LibraryResource[]);
        const resolvedSubs =
          subList.length > 0
            ? subList
            : ([...SCHOOL_SUBJECTS_PACK, ...HSC_SUBJECTS_PACK] as Subject[]);
        setResources(resolvedRes);
        setSubjects(resolvedSubs);

        if (firebaseUser) {
          const personalList = await fetchPersonalNotes(firebaseUser.uid).catch(() => []);
          if (active) setNotes(personalList);
        }
      } catch {
        const cached = loadOfflineStudyPack(
          studentClassId && studentClassId !== 'all' ? studentClassId : 'hsc-1st'
        );
        if (!active) return;
        if (cached) {
          setResources(cached.resources);
          setSubjects(cached.subjects);
        } else {
          const fallbackRes = [...SCHOOL_RESOURCES_PACK, ...HSC_RESOURCES_PACK, ...HSC2_RESOURCES_PACK] as LibraryResource[];
          const fallbackSub = [...SCHOOL_SUBJECTS_PACK, ...HSC_SUBJECTS_PACK] as Subject[];
          setResources(fallbackRes);
          setSubjects(fallbackSub);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [firebaseUser, studentClassId]);

  const effectiveClassFilter = profile ? studentClassId : classFilter;
  const visibleSubjects = useMemo(() => {
    return subjects.filter((s) =>
      matchesStudentClassAndGroup(
        s,
        effectiveClassFilter,
        profile ? studentGroupId : 'all',
        !profile && effectiveClassFilter === 'all'
      )
    );
  }, [subjects, profile, effectiveClassFilter, studentGroupId]);

  const visibleSubjectIdSet = useMemo(
    () => new Set(visibleSubjects.map((s) => s.id)),
    [visibleSubjects]
  );

  useEffect(() => {
    if (subjectFilter !== 'all' && visibleSubjects.length > 0 && !visibleSubjectIdSet.has(subjectFilter)) {
      setSubjectFilter('all');
    }
  }, [subjectFilter, visibleSubjects.length, visibleSubjectIdSet]);

  const filtered = useMemo(() => {
    return resources.filter((r) => {
      if (profile || effectiveClassFilter !== 'all') {
        if (!visibleSubjectIdSet.has(r.subjectId)) return false;
      }
      if (typeFilter !== 'all' && r.resourceType !== typeFilter) return false;
      if (subjectFilter !== 'all' && r.subjectId !== subjectFilter) return false;
      if (savedOnly && !bookmarkedIds.includes(r.id)) return false;
      const kw = searchQuery.trim().toLowerCase();
      if (kw && !`${r.titleBn} ${r.titleEn} ${r.summary} ${r.contentOrUrl}`.toLowerCase().includes(kw)) {
        return false;
      }
      return true;
    });
  }, [
    resources,
    profile,
    effectiveClassFilter,
    visibleSubjectIdSet,
    typeFilter,
    subjectFilter,
    savedOnly,
    bookmarkedIds,
    searchQuery,
  ]);

  useEffect(() => {
    if (filtered.length === 0) {
      setSelected(null);
    } else if (!selected || !filtered.some((item) => item.id === selected.id)) {
      setSelected(filtered[0]);
    }
  }, [filtered, selected]);

  const recentResources = useMemo(() => {
    return recentIds
      .map((id) => resources.find((r) => r.id === id))
      .filter((r): r is LibraryResource => Boolean(r && (!profile || visibleSubjectIdSet.has(r.subjectId))))
      .slice(0, 4);
  }, [recentIds, resources, profile, visibleSubjectIdSet]);

  const selectResource = (res: LibraryResource) => {
    setSelected(res);
    setRecentIds((prev) => {
      const next = [res.id, ...prev.filter((id) => id !== res.id)].slice(0, 8);
      try {
        window.localStorage.setItem(LIB_RECENT_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const toggleResourceBookmark = (id: string) => {
    setBookmarkedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev];
      try {
        window.localStorage.setItem(LIB_BOOKMARK_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const toggleResourceDone = (id: string) => {
    setDoneIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev];
      try {
        window.localStorage.setItem(LIB_DONE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleCopy = async (res: LibraryResource) => {
    try {
      await navigator.clipboard.writeText(res.contentOrUrl);
      setCopiedId(res.id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleSaveNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !noteTitle.trim() || !noteContent.trim()) return;
    setSavingNote(true);
    setNoteStatus(null);
    const activeClass = studentClassId === 'all' ? 'hsc-1st' : studentClassId;

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      enqueueOfflineAction('note_create', {
        classId: activeClass,
        subjectId: noteSubjectId,
        noteType,
        title: noteTitle.trim(),
        content: noteContent.trim(),
      });
      const localItem: PersonalNoteItem = {
        id: `local-${Date.now()}`,
        userId: firebaseUser.uid,
        classId: activeClass,
        subjectId: noteSubjectId,
        noteType,
        title: noteTitle.trim(),
        content: noteContent.trim(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setNotes((prev) => [localItem, ...prev]);
      setNoteTitle('');
      setNoteContent('');
      setNoteStatus(t('অফলাইনে সংরক্ষিত হয়েছে — অনলাইনে এলে সিঙ্ক হবে।', 'Saved offline — will sync automatically when back online.'));
      setSavingNote(false);
      return;
    }

    try {
      await savePersonalNote({
        userId: firebaseUser.uid,
        classId: activeClass,
        subjectId: noteSubjectId,
        noteType,
        title: noteTitle.trim(),
        content: noteContent.trim(),
      });
      const updated = await fetchPersonalNotes(firebaseUser.uid);
      setNotes(updated);
      setNoteTitle('');
      setNoteContent('');
      setNoteStatus(t('নোট সফলভাবে সংরক্ষিত হয়েছে।', 'Note saved to your notebook.'));
    } catch {
      setNoteStatus(t('নোট সংরক্ষণে সমস্যা হয়েছে।', 'Failed to save note.'));
    } finally {
      setSavingNote(false);
    }
  };

  const handleDeleteNote = async (id: string) => {
    if (id.startsWith('local-')) {
      setNotes((prev) => prev.filter((n) => n.id !== id));
      return;
    }
    await deletePersonalNote(id).catch(() => {});
    setNotes((prev) => prev.filter((n) => n.id !== id));
  };

  const handleDownloadOfflinePack = async (targetClassId: string) => {
    setDownloadingClassId(targetClassId);
    setPackMsg(null);
    try {
      const [allSubs, allChs, allLessons, allRes, allMcqs] = await Promise.all([
        fetchSubjects(false).catch(() => [...SCHOOL_SUBJECTS_PACK, ...HSC_SUBJECTS_PACK] as Subject[]),
        fetchChapters(undefined, false).catch(() => [...SCHOOL_CHAPTERS_PACK, ...HSC_CHAPTERS_PACK, ...HSC2_CHAPTERS_PACK]),
        fetchLessons(undefined, false).catch(() => [...SCHOOL_LESSONS_PACK, ...HSC_LESSONS_PACK, ...HSC2_LESSONS_PACK]),
        fetchLibraryResources(undefined, false).catch(() => [...SCHOOL_RESOURCES_PACK, ...HSC_RESOURCES_PACK, ...HSC2_RESOURCES_PACK]),
        fetchMcqQuestions({ includeDrafts: false }).catch(() => [...SCHOOL_MCQS_PACK, ...HSC_MCQS_PACK, ...HSC2_MCQS_PACK]),
      ]);

      const resolvedGroup =
        profile && targetClassId === studentClassId
          ? studentGroupId
          : isJuniorClass(targetClassId)
          ? 'general'
          : 'all';
      const classSubs = (allSubs.length > 0 ? allSubs : [...SCHOOL_SUBJECTS_PACK, ...HSC_SUBJECTS_PACK] as Subject[])
        .filter((s) => matchesStudentClassAndGroup(s, targetClassId, resolvedGroup, false));
      const subIdSet = new Set(classSubs.map((s) => s.id));
      const classChs = (allChs.length > 0 ? allChs : [...SCHOOL_CHAPTERS_PACK, ...HSC_CHAPTERS_PACK, ...HSC2_CHAPTERS_PACK])
        .filter((c) => subIdSet.has(c.subjectId));
      const classLessons = (allLessons.length > 0 ? allLessons : [...SCHOOL_LESSONS_PACK, ...HSC_LESSONS_PACK, ...HSC2_LESSONS_PACK])
        .filter((l) => subIdSet.has(l.subjectId));
      const classRes = (allRes.length > 0 ? allRes : [...SCHOOL_RESOURCES_PACK, ...HSC_RESOURCES_PACK, ...HSC2_RESOURCES_PACK])
        .filter((r) => subIdSet.has(r.subjectId));
      const classMcqs = (allMcqs.length > 0 ? allMcqs : [...SCHOOL_MCQS_PACK, ...HSC_MCQS_PACK, ...HSC2_MCQS_PACK])
        .filter((m) => subIdSet.has(m.subjectId));

      saveOfflineStudyPack({
        classId: targetClassId,
        cachedAtIso: new Date().toISOString(),
        subjects: classSubs,
        chapters: classChs as any,
        lessons: classLessons as any,
        resources: classRes as any,
        mcqs: classMcqs as any,
      });
      setCachedClassIds(listCachedOfflineClassIds());
      setPackMsg(
        t(
          `${targetClassId} স্টাডি প্যাক (${classSubs.length} বিষয়, ${classMcqs.length} MCQ, ${classLessons.length} লেসন) অফলাইনে সংরক্ষিত হয়েছে!`,
          `Saved ${targetClassId} offline pack (${classSubs.length} subjects, ${classMcqs.length} MCQs, ${classLessons.length} lessons)!`
        )
      );
    } catch {
      setPackMsg(t('অফলাইন প্যাক ডাউনলোড করা যায়নি।', 'Could not save offline pack.'));
    } finally {
      setDownloadingClassId(null);
    }
  };

  return (
    <StudentLayout
      title={t('ডিজিটাল লাইব্রেরি, নোটবুক ও অফলাইন প্যাক', 'Digital Library, Mistake Notebook & Offline Packs')}
      subtitle={t(
        'ক্লাস ৬–১২ সূত্র শিট, ব্যক্তিগত মিসটেক নোটবুক এবং অফলাইন পড়াশোনা প্যাক সম্পূর্ণ বিনামূল্যে',
        'Class 6–12 formula sheets, personal mistake notebook, and downloadable offline study packs'
      )}
    >
      <div className="space-y-6">
        <div className="rounded-xl border border-[#203A32]/20 dark:border-[#D8B878]/30 bg-[#203A32]/5 dark:bg-[#D8B878]/10 px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-xs sm:text-sm font-semibold text-[#202824] dark:text-[#F2EFE9]">
              {t(
                'NCTB প্রদত্ত বিনামূল্যের পাঠ্যবই (PDF) — ক্লাস ৬–১২',
                'Official Free NCTB Textbooks (PDF) — Class 6–12'
              )}
            </p>
            <p className="text-xs text-[#202824]/70 dark:text-[#F2EFE9]/70">
              {t(
                'বিজ্ঞান, মানবিক, ব্যবসায় শিক্ষা, মাদ্রাসা (দাখিল/আলিম) ও কারিগরি (ভোকেশনাল) বোর্ডের সব অফিসিয়াল PDF লিংক',
                'Science, Humanities, Business Studies, Madrasah & Technical stream official textbook PDFs'
              )}
            </p>
          </div>
          <Link
            to="/nctb-books"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold"
          >
            <BookMarked className="w-3.5 h-3.5" />
            <span>{t('NCTB বই খুলুন', 'Open NCTB Books')}</span>
          </Link>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSectionTab('library')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold border ${
              sectionTab === 'library'
                ? 'bg-[#203A32] text-white border-[#203A32] dark:bg-[#D8B878] dark:text-[#101714]'
                : 'bg-[#FFFFFF] dark:bg-[#17211D] border-[#202824]/15 dark:border-white/15'
            }`}
          >
            <BookMarked className="w-4 h-4" />
            <span>{t('সূত্র ও রিসোর্স লাইব্রেরি', 'Resource Library')}</span>
          </button>
          <button
            type="button"
            onClick={() => setSectionTab('notes')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold border ${
              sectionTab === 'notes'
                ? 'bg-[#203A32] text-white border-[#203A32] dark:bg-[#D8B878] dark:text-[#101714]'
                : 'bg-[#FFFFFF] dark:bg-[#17211D] border-[#202824]/15 dark:border-white/15'
            }`}
          >
            <NotebookPen className="w-4 h-4" />
            <span>{t(`ব্যক্তিগত ও মিসটেক নোট (${notes.length})`, `Personal & Mistake Notes (${notes.length})`)}</span>
          </button>
          <button
            type="button"
            onClick={() => setSectionTab('offline')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold border ${
              sectionTab === 'offline'
                ? 'bg-[#203A32] text-white border-[#203A32] dark:bg-[#D8B878] dark:text-[#101714]'
                : 'bg-[#FFFFFF] dark:bg-[#17211D] border-[#202824]/15 dark:border-white/15'
            }`}
          >
            <Download className="w-4 h-4" />
            <span>{t(`অফলাইন স্টাডি প্যাক (${cachedClassIds.length})`, `Offline Study Packs (${cachedClassIds.length})`)}</span>
          </button>
        </div>

        {sectionTab === 'library' && (
          <>
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {RESOURCE_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setTypeFilter(tab.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                      typeFilter === tab.id
                        ? 'bg-[#203A32] text-white border-[#203A32] dark:bg-[#D8B878] dark:text-[#101714] dark:border-[#D8B878]'
                        : 'bg-[#FFFFFF] dark:bg-[#17211D] border-[#202824]/10 dark:border-white/10 text-[#202824]/75 dark:text-[#F2EFE9]/75'
                    }`}
                  >
                    {t(tab.bn, tab.en)}
                  </button>
                ))}
              </div>

              {recentResources.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#202824]/65 dark:text-[#F2EFE9]/65">
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    {t('সম্প্রতি পঠিত:', 'Recently opened:')}
                  </span>
                  {recentResources.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectResource(item)}
                      className="px-2.5 py-1 rounded-md border border-[#202824]/15 dark:border-white/15 bg-[#FFFFFF] dark:bg-[#17211D] text-xs hover:border-[#203A32]"
                    >
                      {lang === 'bn' ? item.titleBn : item.titleEn}
                    </button>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3">
                {profile ? (
                  <span className="px-3.5 py-2 rounded-lg border border-[#203A32]/20 dark:border-[#D8B878]/30 bg-[#FFFFFF] dark:bg-[#17211D] text-xs font-semibold text-[#203A32] dark:text-[#D8B878]">
                    {profile.academicYear}
                  </span>
                ) : (
                  <select
                    value={classFilter}
                    onChange={(e) => {
                      setClassFilter(e.target.value);
                      setSubjectFilter('all');
                    }}
                    aria-label={t('শ্রেণি', 'Class')}
                    className="px-3.5 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#FFFFFF] dark:bg-[#17211D] text-sm"
                  >
                    <option value="all">{t('সকল শ্রেণি (৬ষ্ঠ–১২শ)', 'All Classes (6–12)')}</option>
                    {ALL_CLASS_OPTIONS.map((c) => (
                      <option key={c.id} value={c.id}>
                        {lang === 'bn' ? c.nameBn : c.nameEn}
                      </option>
                    ))}
                  </select>
                )}

                <select
                  value={subjectFilter}
                  onChange={(e) => setSubjectFilter(e.target.value)}
                  aria-label={t('বিষয়', 'Subject')}
                  className="px-3.5 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#FFFFFF] dark:bg-[#17211D] text-sm"
                >
                  <option value="all">{t('সকল বিষয়', 'All Subjects')}</option>
                  {visibleSubjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {lang === 'bn' ? s.nameBn : s.nameEn}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => setSavedOnly((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-semibold ${
                    savedOnly
                      ? 'bg-[#203A32] text-white border-[#203A32] dark:bg-[#D8B878] dark:text-[#101714]'
                      : 'bg-[#FFFFFF] dark:bg-[#17211D] border-[#202824]/15 dark:border-white/15'
                  }`}
                >
                  <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t(`সংরক্ষিত (${bookmarkedIds.length})`, `Saved (${bookmarkedIds.length})`)}</span>
                </button>

                <div className="relative flex-1 min-w-[220px]">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#202824]/45 dark:text-[#F2EFE9]/45" aria-hidden="true" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t('সূত্র বা নোট খুঁজুন...', 'Search formulas, notes, or syllabus...')}
                    className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#FFFFFF] dark:bg-[#17211D] text-sm"
                  />
                </div>
              </div>
            </div>

            {loading ? (
              <div className="h-44 rounded-xl bg-[#FFFFFF] dark:bg-[#17211D] animate-pulse" />
            ) : filtered.length === 0 ? (
              <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-8 text-center space-y-2">
                <BookMarked className="w-8 h-8 mx-auto text-[#203A32] dark:text-[#D8B878]" />
                <p className="text-sm font-semibold">{t('কোনো রিসোর্স পাওয়া যায়নি', 'No matching resources found')}</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 space-y-3">
                  {filtered.map((res) => {
                    const sub = subjects.find((s) => s.id === res.subjectId);
                    const isSelected = selected?.id === res.id;
                    const isDone = doneIds.includes(res.id);
                    const isSaved = bookmarkedIds.includes(res.id);
                    return (
                      <button
                        key={res.id}
                        type="button"
                        onClick={() => selectResource(res)}
                        className={`w-full text-left p-4 rounded-xl border transition-colors space-y-1.5 ${
                          isSelected
                            ? 'border-[#203A32] dark:border-[#D8B878] bg-[#FFFFFF] dark:bg-[#17211D]'
                            : 'border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] hover:border-[#203A32]/40'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs text-[#315B4D] dark:text-[#D8B878] truncate">
                            {sub ? (lang === 'bn' ? sub.nameBn : sub.nameEn) : res.subjectId} · {res.resourceType.replace('_', ' ')}
                          </p>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {isSaved && <Bookmark className="w-3.5 h-3.5 text-[#D8B878]" aria-hidden="true" />}
                            {isDone && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />}
                          </div>
                        </div>
                        <h3 className="font-display text-sm sm:text-base font-semibold">
                          {lang === 'bn' ? res.titleBn : res.titleEn}
                        </h3>
                        {res.summary && (
                          <p className="text-xs text-[#202824]/70 dark:text-[#F2EFE9]/70 line-clamp-2">
                            {res.summary}
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="lg:col-span-7">
                  {selected && (
                    <article className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-4">
                      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#202824]/10 dark:border-white/10 pb-3">
                        <div>
                          <p className="text-xs text-[#315B4D] dark:text-[#D8B878] uppercase tracking-wider">
                            {selected.resourceType.replace('_', ' ')}
                          </p>
                          <h2 className="font-display text-xl font-bold">
                            {lang === 'bn' ? selected.titleBn : selected.titleEn}
                          </h2>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => toggleResourceBookmark(selected.id)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold ${
                              bookmarkedIds.includes(selected.id)
                                ? 'bg-[#203A32] text-white border-[#203A32] dark:bg-[#D8B878] dark:text-[#101714]'
                                : 'border-[#202824]/15 dark:border-white/15'
                            }`}
                          >
                            <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{bookmarkedIds.includes(selected.id) ? t('সংরক্ষিত', 'Saved') : t('বুকমার্ক', 'Save')}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleResourceDone(selected.id)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold ${
                              doneIds.includes(selected.id)
                                ? 'bg-emerald-700 text-white border-emerald-700'
                                : 'border-[#202824]/15 dark:border-white/15'
                            }`}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{doneIds.includes(selected.id) ? t('পড়া শেষ', 'Read') : t('সম্পন্ন চিহ্নিত', 'Mark Read')}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleCopy(selected)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#202824]/15 dark:border-white/15 text-xs font-semibold"
                          >
                            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{copiedId === selected.id ? t('কপি হয়েছে', 'Copied') : t('কপি', 'Copy')}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => window.print()}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold"
                          >
                            <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{t('প্রিন্ট / PDF', 'Print / PDF')}</span>
                          </button>
                        </div>
                      </div>

                      {selected.resourceType === 'pdf_link' ? (
                        <div className="p-6 rounded-xl bg-[#F7F5F0] dark:bg-[#101714] text-center space-y-3">
                          <p className="text-sm">{selected.summary}</p>
                          <a
                            href={selected.contentOrUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold"
                          >
                            <ExternalLink className="w-4 h-4" />
                            <span>{t('রিসোর্স ওপেন করুন', 'Open Resource Link')}</span>
                          </a>
                        </div>
                      ) : (
                        <div className="text-sm leading-relaxed whitespace-pre-line font-sans">
                          {selected.contentOrUrl}
                        </div>
                      )}
                    </article>
                  )}
                </div>
              </div>
            )}
          </>
        )}

        {sectionTab === 'notes' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleSaveNote}
              className="lg:col-span-5 rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 space-y-4 h-fit"
            >
              <h2 className="font-display text-base font-bold">
                {t('নতুন নোট বা ভুল-সংশোধন লিখুন', 'Add Study Note or Mistake Entry')}
              </h2>
              {!firebaseUser ? (
                <p className="text-xs text-[#202824]/70 dark:text-[#F2EFE9]/70">
                  {t('ব্যক্তিগত নোটবুক সংরক্ষণ করতে সাইন ইন করুন।', 'Sign in to save personal notes across devices.')}
                </p>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={noteType}
                      onChange={(e) => setNoteType(e.target.value as 'note' | 'mistake')}
                      className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-xs font-semibold"
                    >
                      <option value="note">{t('অধ্যায় নোট', 'Study Note')}</option>
                      <option value="mistake">{t('মিসটেক নোটবুক', 'Mistake Entry')}</option>
                    </select>
                    <select
                      value={noteSubjectId}
                      onChange={(e) => setNoteSubjectId(e.target.value)}
                      className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-xs"
                    >
                      <option value="">{t('সাধারণ বিষয়', 'General Subject')}</option>
                      {visibleSubjects.map((s) => (
                        <option key={s.id} value={s.id}>{lang === 'bn' ? s.nameBn : s.nameEn}</option>
                      ))}
                    </select>
                  </div>
                  <input
                    type="text"
                    required
                    value={noteTitle}
                    onChange={(e) => setNoteTitle(e.target.value)}
                    placeholder={t('শিরোনাম...', 'Note title or topic...')}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
                  />
                  <textarea
                    rows={5}
                    required
                    value={noteContent}
                    onChange={(e) => setNoteContent(e.target.value)}
                    placeholder={t('মূল পয়েন্ট বা কোন জায়গায় ভুল হয়েছিল তা লিখুন...', 'Write key points or mistake correction notes...')}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
                  />
                  {noteStatus && <p className="text-xs font-semibold text-[#203A32] dark:text-[#D8B878]">{noteStatus}</p>}
                  <button
                    type="submit"
                    disabled={savingNote}
                    className="w-full py-2.5 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold disabled:opacity-50"
                  >
                    {savingNote ? t('সংরক্ষণ হচ্ছে...', 'Saving...') : t('নোটবুকে সেভ করুন', 'Save to Notebook')}
                  </button>
                </>
              )}
            </form>

            <div className="lg:col-span-7 space-y-3">
              {notes.length === 0 ? (
                <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-8 text-center text-sm opacity-75">
                  {t('আপনার ব্যক্তিগত নোটবুক এখনো ফাঁকা।', 'Your personal & mistake notebook is empty.')}
                </div>
              ) : (
                notes.map((n) => (
                  <article
                    key={n.id}
                    className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono font-semibold text-[#315B4D] dark:text-[#D8B878]">
                        {n.noteType === 'mistake' ? t('মিসটেক নোট', 'Mistake Log') : t('স্টাডি নোট', 'Study Note')}
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleDeleteNote(n.id)}
                        className="text-red-600 hover:opacity-80"
                        aria-label={t('মুছুন', 'Delete')}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <h3 className="font-display text-base font-bold">{n.title}</h3>
                    <p className="text-sm whitespace-pre-line leading-relaxed">{n.content}</p>
                  </article>
                ))
              )}
            </div>
          </div>
        )}

        {sectionTab === 'offline' && (
          <section className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-5">
            <div className="space-y-1">
              <h2 className="font-display text-lg font-bold">
                {profile
                  ? t(`${profile.academicYear} অফলাইন স্টাডি প্যাক`, `${profile.academicYear} Offline Study Pack`)
                  : t('অফলাইন স্টাডি প্যাক ডাউনলোডার (ক্লাস ৬–১২)', 'Offline Study Pack Downloader (Class 6–12)')}
              </h2>
              <p className="text-xs text-[#202824]/70 dark:text-[#F2EFE9]/70">
                {t(
                  'ইন্টারনেট না থাকলেও অধ্যায়, লেসন, সূত্র এবং MCQ প্র্যাকটিস করতে আপনার শ্রেণির অফলাইন প্যাক ডিভাইসে সেভ করুন।',
                  'Cache your class subjects, lessons, formula sheets, and MCQs locally so you can study smoothly without internet.'
                )}
              </p>
            </div>

            {packMsg && (
              <p role="status" className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                {packMsg}
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {ALL_CLASS_OPTIONS.filter((cls) => !profile || studentClassId === 'all' || cls.id === studentClassId).map((cls) => {
                const isCached = cachedClassIds.includes(cls.id);
                const cachedData = isCached ? loadOfflineStudyPack(cls.id) : null;
                return (
                  <div
                    key={cls.id}
                    className="p-4 rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#F7F5F0]/60 dark:bg-[#101714]/60 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display text-sm font-bold">
                          {lang === 'bn' ? cls.nameBn : cls.nameEn}
                        </h3>
                        {isCached && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        )}
                      </div>
                      {cachedData && (
                        <p className="text-[11px] font-mono opacity-75">
                          {cachedData.subjects.length} {t('বিষয়', 'Subj')} · {cachedData.mcqs.length} MCQ · {cachedData.lessons.length} {t('লেসন', 'Lessons')}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      disabled={downloadingClassId === cls.id}
                      onClick={() => void handleDownloadOfflinePack(cls.id)}
                      className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold disabled:opacity-50"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>
                        {downloadingClassId === cls.id
                          ? t('ডাউনলোড হচ্ছে...', 'Caching...')
                          : isCached
                          ? t('প্যাক আপডেট করুন', 'Refresh Offline Pack')
                          : t('অফলাইন সেভ করুন', 'Download Offline Pack')}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </StudentLayout>
  );
}
