import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  FileText,
  Flag,
  Landmark,
  Layers,
  Search,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { StudentLayout } from '../../components/StudentLayout';
import { AskAiContextPayload, AskAiModal } from '../../components/AskAiModal';
import { FormattedMathText } from '../../components/FormattedMathText';
import { ReportIssueModal } from '../../components/ReportIssueModal';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import {
  fetchBoardQuestions,
  fetchBooks,
  fetchChapters,
  fetchClasses,
  fetchLessons,
  fetchOrInitDailyTask,
  fetchSubjects,
  fetchTopics,
  updateDailyTaskLog,
} from '../../services/firestoreService';
import { ALL_CLASS_OPTIONS } from '../../data/schoolCurriculumPack';
import { loadOfflineStudyPack } from '../../services/offlineSyncService';
import {
  academicYearToClassId,
  formatBoardReferenceBadge,
  getExtrasState,
  isHscClass,
  isJuniorClass,
  matchesStudentClassAndGroup,
  saveExtrasState,
  toBengaliDigits,
} from '../../services/studyExtrasService';
import {
  AcademicClass,
  BoardQuestion,
  Book,
  Chapter,
  EducationBoard,
  HscGroupId,
  Lesson,
  Subject,
  Topic,
} from '../../types';

const TEN_YEAR_ARCHIVE = ['2024', '2023', '2022', '2021', '2020', '2019', '2018', '2017', '2016', '2015'];

export function SubjectsPage() {
  const { t, lang } = useLanguage();
  const { profile } = useAuth();
  const { id: subjectId } = useParams();

  const [loading, setLoading] = useState(true);
  const [classes, setClasses] = useState<AcademicClass[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [chapterTopics, setChapterTopics] = useState<Topic[]>([]);
  const [selectedBookId, setSelectedBookId] = useState<string>('all');
  const [expandedUnitsChapterId, setExpandedUnitsChapterId] = useState<string | null>(null);
  const [selectedClass, setSelectedClass] = useState<string>('all');
  const [selectedGroup, setSelectedGroup] = useState<HscGroupId | 'all'>('all');
  const [showAllYears, setShowAllYears] = useState(false);
  const initializedFromProfileRef = useRef(false);

  useEffect(() => {
    if (!initializedFromProfileRef.current && profile) {
      initializedFromProfileRef.current = true;
      const clsId = profile.classId || academicYearToClassId(profile.academicYear);
      setSelectedClass(clsId);
      setSelectedGroup(isJuniorClass(clsId) ? 'general' : profile.groupId || 'all');
    }
  }, [profile]);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setSelectedBookId('all');
      try {
        const [cls, subjs, bkList] = await Promise.all([
          fetchClasses(false),
          fetchSubjects(false),
          fetchBooks(subjectId ? { subjectId } : undefined),
        ]);
        if (!active) return;
        const pack = subjs.length === 0 ? loadOfflineStudyPack(profile?.classId || 'hsc-1st') : null;
        setClasses(cls);
        setSubjects(subjs.length > 0 ? subjs : pack?.subjects || []);
        setBooks(bkList);
        if (subjectId) {
          const [chs, allTops] = await Promise.all([
            fetchChapters(subjectId, false),
            fetchTopics(undefined, false),
          ]);
          if (active) {
            const resolvedChs =
              chs.length > 0
                ? chs
                : (pack?.chapters || []).filter((c) => c.subjectId === subjectId);
            setChapters(resolvedChs);
            const chIds = new Set(resolvedChs.map((c) => c.id));
            setChapterTopics(allTops.filter((tp) => chIds.has(tp.chapterId)));
          }
        }
      } catch (err) {
        console.error(err);
        if (active) {
          const pack = loadOfflineStudyPack(profile?.classId || 'hsc-1st');
          if (pack) {
            setSubjects(pack.subjects);
            if (subjectId) {
              setChapters(pack.chapters.filter((c) => c.subjectId === subjectId));
            }
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [subjectId, profile?.classId]);

  const lockedClassId = profile
    ? profile.classId || academicYearToClassId(profile.academicYear)
    : 'all';
  const lockedGroupId: HscGroupId | 'all' = profile
    ? isJuniorClass(lockedClassId)
      ? 'general'
      : profile.groupId || 'science'
    : 'all';
  const effectiveClass = profile ? lockedClassId : selectedClass;
  const effectiveGroup: HscGroupId | 'all' = profile ? lockedGroupId : selectedGroup;

  if (subjectId) {
    const activeSubject = subjects.find((s) => s.id === subjectId);
    const isAllowedSubject =
      !profile ||
      !activeSubject ||
      matchesStudentClassAndGroup(activeSubject, lockedClassId, lockedGroupId, false);

    if (!loading && activeSubject && !isAllowedSubject) {
      return (
        <StudentLayout
          title={t('বিষয় বিবরণ', 'Subject Details')}
          subtitle={t('শ্রেণি ও বিভাগ সীমাবদ্ধতা', 'Class & Group Scope')}
        >
          <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-8 text-center space-y-3">
            <BookOpen className="w-8 h-8 mx-auto text-[#203A32] dark:text-[#D8B878]" aria-hidden="true" />
            <h2 className="font-display text-lg font-semibold">
              {t(
                'এই বিষয়টি আপনার নির্বাচিত শ্রেণি বা বিভাগের অন্তর্ভুক্ত নয়',
                'This subject belongs to a different class or academic group'
              )}
            </h2>
            <p className="text-sm text-[#202824]/70 dark:text-[#F2EFE9]/70 max-w-md mx-auto">
              {t(
                `আপনার প্রোফাইল বর্তমানে ${profile?.academicYear || lockedClassId} (${lockedGroupId}) হিসেবে নির্ধারিত।`,
                `Your active student profile is set to ${profile?.academicYear || lockedClassId} (${lockedGroupId}).`
              )}
            </p>
            <div className="flex flex-wrap justify-center gap-2 pt-1">
              <Link
                to="/subjects"
                className="px-4 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold"
              >
                {t('আমার শ্রেণির বিষয় দেখুন', 'View My Class Subjects')}
              </Link>
              <Link
                to="/profile"
                className="px-4 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 text-xs font-semibold"
              >
                {t('প্রোফাইল দেখুন', 'View Profile')}
              </Link>
            </div>
          </div>
        </StudentLayout>
      );
    }

    const isClass10Subject = activeSubject?.classId === 'class-10' || subjectId.startsWith('c10-');
    const subjectBooks = books.filter((b) => b.subjectId === subjectId);
    const visibleChapters =
      selectedBookId === 'all'
        ? chapters
        : chapters.filter((ch) => !ch.bookId || ch.bookId === selectedBookId);

    return (
      <StudentLayout
        title={
          activeSubject
            ? lang === 'bn'
              ? activeSubject.nameBn
              : activeSubject.nameEn
            : t('বিষয় বিবরণ', 'Subject Details')
        }
        subtitle={
          activeSubject
            ? `${t('বিষয় কোড', 'Code')}: ${activeSubject.code} · ${activeSubject.paper || 'Single'}`
            : undefined
        }
      >
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              to="/subjects"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#203A32] dark:text-[#D8B878] hover:underline"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>{t('সব বিষয়ে ফিরুন', 'Back to Subjects')}</span>
            </Link>
            <div className="flex flex-wrap items-center gap-2">
              {subjectId === 'c10-english' && (
                <Link
                  to="/english-ssc"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#D8B878] text-[#101714] text-xs font-bold min-h-[38px]"
                >
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t('SSC English Studio (Paper 1 & 2)', 'SSC English Studio (Paper 1 & 2)')}</span>
                </Link>
              )}
              <Link
                to={`/practice?subject=${subjectId}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold min-h-[38px]"
              >
                <CheckSquare className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t('MCQ অনুশীলন', 'Practice MCQ')}</span>
              </Link>
              <Link
                to={`/cq?subject=${subjectId}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 text-xs font-semibold min-h-[38px]"
              >
                <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t('CQ অনুশীলন', 'Practice CQ')}</span>
              </Link>
              {isClass10Subject && (
                <>
                  <Link
                    to={`/custom-exam?subject=${subjectId}&mode=full_book`}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#203A32]/25 dark:border-[#D8B878]/35 text-xs font-semibold min-h-[38px]"
                  >
                    <span>{t('ফুল বুক টেস্ট', 'Full Book Test')}</span>
                  </Link>
                  <Link
                    to={`/custom-exam?subject=${subjectId}&mode=revision`}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 text-xs font-semibold min-h-[38px]"
                  >
                    <span>{t('রিভিশন টেস্ট', 'Revision Test')}</span>
                  </Link>
                  <Link
                    to={`/exams?subject=${subjectId}`}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 text-xs font-semibold min-h-[38px]"
                  >
                    <span>{t('মডেল টেস্ট', 'Model Test')}</span>
                  </Link>
                  <Link
                    to={`/board-questions?subject=${subjectId}`}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 text-xs font-semibold min-h-[38px]"
                  >
                    <span>{t('বোর্ড প্রশ্ন', 'Board Questions')}</span>
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* NCTB Books Selector for multi-book / Class 10 subjects */}
          {subjectBooks.length > 0 && (
            <section className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold text-[#315B4D] dark:text-[#D8B878] flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t('NCTB পাঠ্যবই ও খণ্ড তালিকা', 'NCTB Prescribed Books')}</span>
                </p>
                <span className="text-xs font-mono text-[#202824]/60 dark:text-[#F2EFE9]/60">
                  {t(`${subjectBooks.length}টি বই`, `${subjectBooks.length} book(s)`)}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedBookId('all')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    selectedBookId === 'all'
                      ? 'bg-[#203A32] text-white border-[#203A32] dark:bg-[#D8B878] dark:text-[#101714] dark:border-[#D8B878]'
                      : 'bg-[#F7F5F0] dark:bg-[#101714] border-[#202824]/10 dark:border-white/10'
                  }`}
                >
                  {t('সব বই ও অধ্যায়', 'All Books')}
                </button>
                {subjectBooks.map((bk) => (
                  <button
                    key={bk.id}
                    type="button"
                    onClick={() => setSelectedBookId(bk.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors text-left ${
                      selectedBookId === bk.id
                        ? 'bg-[#203A32] text-white border-[#203A32] dark:bg-[#D8B878] dark:text-[#101714] dark:border-[#D8B878]'
                        : 'bg-[#F7F5F0] dark:bg-[#101714] border-[#202824]/10 dark:border-white/10'
                    }`}
                  >
                    {lang === 'bn' ? bk.titleBn : bk.titleEn}
                    {bk.paper ? ` (${bk.paper})` : ''}
                  </button>
                ))}
              </div>
            </section>
          )}

          {(() => {
            const keyStr = `${subjectId} ${activeSubject?.nameEn || ''} ${activeSubject?.nameBn || ''}`.toLowerCase();
            const isStem =
              keyStr.includes('physics') ||
              keyStr.includes('math') ||
              keyStr.includes('chemistry') ||
              keyStr.includes('biology') ||
              keyStr.includes('science') ||
              keyStr.includes('পদার্থ') ||
              keyStr.includes('গণিত') ||
              keyStr.includes('রসায়ন') ||
              keyStr.includes('জীব');
            const isIct = keyStr.includes('ict') || keyStr.includes('তথ্য');
            const isBusiness =
              keyStr.includes('account') ||
              keyStr.includes('finance') ||
              keyStr.includes('business') ||
              keyStr.includes('production') ||
              keyStr.includes('economics') ||
              keyStr.includes('হিসাব') ||
              keyStr.includes('ফিন্যান্স') ||
              keyStr.includes('ব্যবসায়') ||
              keyStr.includes('অর্থনীতি');

            const tools = isStem
              ? [
                  { to: '/library', label: t('সূত্র ও ডাইজেস্ট লাইব্রেরি', 'Formula & Digest Library') },
                  { to: '/toolkit', label: t('STEM সলভার ও ইন্টারেক্টিভ ডায়াগ্রাম', 'STEM Solvers & Diagrams') },
                  { to: '/ai-assistant', label: t('ধাপে ধাপে AI সমাধান', 'AI Step-by-Step Solver') },
                ]
              : isIct
              ? [
                  { to: '/toolkit', label: t('সংখ্যা পদ্ধতি রূপান্তরক (BIN/OCT/HEX)', 'ICT Number System Converter') },
                  { to: '/library', label: t('অধ্যায় নোট ও ফ্লোচার্ট গাইড', 'ICT Notes & Guides') },
                  { to: '/ai-assistant', label: t('লজিক গেট ও কোড AI টিউটর', 'AI Logic & Code Tutor') },
                ]
              : isBusiness
              ? [
                  { to: '/toolkit', label: t('হিসাববিজ্ঞান ও TVM ক্যালকুলেটর', 'Accounting & Finance Calculator') },
                  { to: '/library', label: t('রিভিশন শিট ও সংজ্ঞা লাইব্রেরি', 'Revision Sheets & Notes') },
                  { to: '/ai-assistant', label: t('জাবেদা ও অঙ্ক AI টিউটর', 'AI Commerce Tutor') },
                ]
              : [
                  { to: '/toolkit', label: t('দ্বিভাষিক শব্দকোষ ও গ্রামার টুলস', 'Glossary & Language Reference') },
                  { to: '/board-questions', label: t('বোর্ড প্রশ্ন ও CQ রুব্রিক', 'Board Bank & CQ Rubric') },
                  { to: '/ai-assistant', label: t('রচনা, ব্যাখ্যা ও সারমর্ম AI টিউটর', 'AI Writing & Study Tutor') },
                ];

            return (
              <section className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#315B4D] dark:text-[#D8B878]">
                  <Wrench className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{t('এই বিষয়ের সহায়ক টুলস:', 'Recommended Subject Tools:')}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {tools.map((item) => (
                    <Link
                      key={item.label}
                      to={item.to}
                      className="px-3 py-1.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] hover:border-[#203A32]/40 dark:hover:border-[#D8B878]/50 text-xs font-semibold transition-colors"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </section>
            );
          })()}

          {loading ? (
            <div className="space-y-3">
              <div className="h-20 rounded-xl bg-[#FFFFFF] dark:bg-[#17211D] animate-pulse" />
              <div className="h-20 rounded-xl bg-[#FFFFFF] dark:bg-[#17211D] animate-pulse" />
            </div>
          ) : visibleChapters.length === 0 ? (
            <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-8 text-center space-y-3">
              <p className="font-display font-semibold">
                {t('এই বিষয়ের অধ্যায়সমূহ শীঘ্রই যুক্ত হচ্ছে', 'Chapters for this subject are being updated')}
              </p>
              <p className="text-sm text-[#202824]/70 dark:text-[#F2EFE9]/70">
                {t(
                  'আপনি এখনই MCQ প্র্যাকটিস, কাস্টম AI পরীক্ষা বা AI টিউটর ব্যবহার করে প্রস্তুতি নিতে পারেন।',
                  'You can practice MCQs, launch a Custom AI Mock Exam, or ask the AI Tutor right away.'
                )}
              </p>
              <div className="flex flex-wrap justify-center gap-2 pt-1">
                <Link
                  to={`/practice?subject=${subjectId}`}
                  className="px-4 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold"
                >
                  {t('MCQ অনুশীলন শুরু করুন', 'Start MCQ Practice')}
                </Link>
                <Link
                  to="/custom-exam?mode=ai"
                  className="px-4 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 text-xs font-semibold"
                >
                  {t('AI মক পরীক্ষা তৈরি করুন', 'Create AI Mock Exam')}
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {visibleChapters.map((ch) => {
                const chUnits = chapterTopics.filter((tp) => tp.chapterId === ch.id);
                const unitsOpen = expandedUnitsChapterId === ch.id;
                return (
                  <div
                    key={ch.id}
                    className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 hover:border-[#203A32]/35 dark:hover:border-[#D8B878]/45 transition-colors space-y-3.5"
                  >
                    <Link
                      to={`/chapters/${ch.id}`}
                      className="flex items-center justify-between gap-4 group"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-mono text-[#315B4D] dark:text-[#D8B878]">
                            {t(`অধ্যায় ${ch.order}`, `Chapter ${ch.order}`)}
                          </span>
                          {chUnits.length > 0 && (
                            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#F7F5F0] dark:bg-[#101714] text-[#202824]/70 dark:text-[#F2EFE9]/70">
                              {t(`${chUnits.length}টি ইউনিট`, `${chUnits.length} Units`)}
                            </span>
                          )}
                        </div>
                        <h3 className="font-display text-base font-semibold group-hover:text-[#203A32] dark:group-hover:text-[#D8B878] transition-colors">
                          {lang === 'bn' ? ch.titleBn : ch.titleEn}
                        </h3>
                        {(ch.summaryBn || ch.summaryEn) && (
                          <p className="text-sm text-[#202824]/70 dark:text-[#F2EFE9]/70">
                            {lang === 'bn' ? ch.summaryBn : ch.summaryEn}
                          </p>
                        )}
                      </div>
                      <ArrowRight className="w-4 h-4 shrink-0 text-[#203A32] dark:text-[#D8B878]" aria-hidden="true" />
                    </Link>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#202824]/10 dark:border-white/10">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Link
                          to={`/practice?subject=${subjectId}&chapter=${ch.id}`}
                          className="px-2.5 py-1 rounded-md bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-[11px] font-semibold"
                        >
                          {t('প্র্যাকটিস (MCQ)', 'Practice')}
                        </Link>
                        <Link
                          to={`/custom-exam?subject=${subjectId}&chapter=${ch.id}&mode=chapter_test`}
                          className="px-2.5 py-1 rounded-md border border-[#203A32]/25 dark:border-[#D8B878]/35 text-[11px] font-semibold text-[#203A32] dark:text-[#D8B878]"
                        >
                          {t('অধ্যায়ভিত্তিক MCQ টেস্ট', 'Chapter MCQ Test')}
                        </Link>
                        <Link
                          to={`/cq?subject=${subjectId}&chapter=${ch.id}`}
                          className="px-2.5 py-1 rounded-md border border-[#202824]/15 dark:border-white/15 text-[11px] font-semibold"
                        >
                          {t('CQ টেস্ট', 'CQ Test')}
                        </Link>
                        <Link
                          to={`/board-questions?subject=${subjectId}&chapter=${ch.id}`}
                          className="px-2.5 py-1 rounded-md border border-[#202824]/15 dark:border-white/15 text-[11px] font-semibold"
                        >
                          {t('বোর্ড প্রশ্ন', 'Board Qs')}
                        </Link>
                      </div>

                      {chUnits.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setExpandedUnitsChapterId(unitsOpen ? null : ch.id)}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#315B4D] dark:text-[#D8B878] hover:underline"
                        >
                          <Layers className="w-3 h-3" aria-hidden="true" />
                          <span>{unitsOpen ? t('ইউনিট লুকান', 'Hide Units') : t('ইউনিট ও টপিক দেখুন', 'View Units & Topics')}</span>
                          {unitsOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                        </button>
                      )}
                    </div>

                    {unitsOpen && chUnits.length > 0 && (
                      <div className="pt-2 grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {chUnits.map((unit) => (
                          <div
                            key={unit.id}
                            className="p-2.5 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] border border-[#202824]/10 dark:border-white/10 text-xs"
                          >
                            <p className="font-mono text-[10px] font-semibold text-[#315B4D] dark:text-[#D8B878]">
                              {unit.unitLabel || `Unit ${unit.order}`}
                            </p>
                            <p className="font-medium mt-0.5">{lang === 'bn' ? unit.titleBn : unit.titleEn}</p>
                          </div>
                        ))}
                      </div>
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

  const filtered = subjects.filter((s) =>
    matchesStudentClassAndGroup(
      s,
      effectiveClass,
      effectiveGroup,
      profile ? false : showAllYears
    )
  );

  const isClass10Active = effectiveClass === 'class-10';
  const groupTabOptions = isClass10Active
    ? ([
        { id: 'all', label: t('সকল বিভাগ প্রিভিউ', 'All Groups') },
        { id: 'science', label: t('বিজ্ঞান (Science)', 'Science') },
        { id: 'humanities', label: t('মানবিক (Humanities)', 'Humanities') },
        { id: 'business-studies', label: t('ব্যবসায় শিক্ষা (Commerce)', 'Business Studies') },
      ] as const)
    : ([
        { id: 'all', label: t('সব বিভাগ', 'All') },
        { id: 'general', label: t('সাধারণ (৬–৮)', 'General (6–8)') },
        { id: 'science', label: t('বিজ্ঞান', 'Science') },
        { id: 'humanities', label: t('মানবিক', 'Humanities') },
        { id: 'business-studies', label: t('ব্যবসায়', 'Business') },
      ] as const);

  return (
    <StudentLayout
      title={t('বিষয় ও পাঠ্যক্রম', 'Subjects & Curriculum')}
      subtitle={t(
        'আপনার শ্রেণি (৬ষ্ঠ–১২শ) ও বিভাগ অনুযায়ী সাজানো NCTB পাঠ্যক্রম',
        'NCTB Class 6–12 curriculum tailored to your class & academic group'
      )}
    >
      <div className="space-y-6">
        {profile ? (
          <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs sm:text-sm">
              <span className="text-[#202824]/65 dark:text-[#F2EFE9]/65 mr-1.5">
                {t('নির্বাচিত শ্রেণি ও বিভাগ:', 'Active Class & Group:')}
              </span>
              <span className="font-semibold text-[#203A32] dark:text-[#D8B878]">
                {profile.academicYear}
                {!isJuniorClass(lockedClassId) ? ` · ${lockedGroupId}` : ''}
              </span>
              <span className="text-xs text-[#202824]/60 dark:text-[#F2EFE9]/60 ml-2">
                ({t(`${filtered.length}টি বিষয়`, `${filtered.length} subjects`)})
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {isClass10Active && (
                <Link
                  to="/english-ssc"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#D8B878] text-[#101714] text-xs font-bold"
                >
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t('SSC English Studio', 'SSC English Studio')}</span>
                </Link>
              )}
              <Link
                to="/profile"
                className="text-xs font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline"
              >
                {t('প্রোফাইল থেকে শ্রেণি/বিভাগ পরিবর্তন', 'Update Class/Group in Profile')}
              </Link>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            <select
              aria-label={t('শ্রেণি নির্বাচন', 'Filter by class')}
              value={showAllYears ? 'all' : selectedClass}
              onChange={(e) => {
                const nextCls = e.target.value;
                setShowAllYears(nextCls === 'all');
                setSelectedClass(nextCls);
                if (isJuniorClass(nextCls)) {
                  setSelectedGroup('general');
                } else if (selectedGroup === 'general') {
                  setSelectedGroup('all');
                }
              }}
              className="px-3.5 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#FFFFFF] dark:bg-[#17211D] text-sm min-h-[40px]"
            >
              <option value="all">{t('সকল শ্রেণি (৬ষ্ঠ–১২শ)', 'All Classes (6–12)')}</option>
              {(classes.length >= ALL_CLASS_OPTIONS.length ? classes : ALL_CLASS_OPTIONS).map((c) => (
                <option key={c.id} value={c.id}>
                  {lang === 'bn' ? c.nameBn : c.nameEn}
                </option>
              ))}
            </select>

            <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#FFFFFF] dark:bg-[#17211D] border border-[#202824]/10 dark:border-white/10">
              {groupTabOptions.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setSelectedGroup(g.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                    selectedGroup === g.id
                      ? 'bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714]'
                      : 'text-[#202824]/70 dark:text-[#F2EFE9]/70'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {isClass10Active && (
          <div className="rounded-xl border border-[#203A32]/20 dark:border-[#D8B878]/30 bg-gradient-to-r from-[#203A32]/5 via-transparent to-[#D8B878]/10 dark:from-[#D8B878]/10 dark:to-[#203A32]/20 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#315B4D] dark:text-[#D8B878]">
                {t('Class 10 SSC আপগ্রেড — NCTB পূর্ণাঙ্গ সিলেবাস', 'Class 10 SSC Upgrade — Full NCTB Curriculum')}
              </p>
              <p className="text-xs text-[#202824]/80 dark:text-[#F2EFE9]/80">
                {t(
                  'সব আবশ্যিক + আপনার বিভাগের বিষয়সমূহ · প্রতি অধ্যায়ে ১০৫+ MCQ ও ১২+ CQ, SSC English (Paper 1 & 2) ও ১০ বছরের বোর্ড আর্কাইভ।',
                  'Strict group isolation (Science / Humanities / Business Studies) · 105+ MCQs & 12+ CQs per chapter, SSC English Studio & 10-year Board Archive.'
                )}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                to="/english-ssc"
                className="px-3 py-1.5 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold"
              >
                {t('SSC English Studio', 'SSC English Studio')}
              </Link>
              <Link
                to="/board-questions"
                className="px-3 py-1.5 rounded-lg border border-[#202824]/15 dark:border-white/15 text-xs font-semibold"
              >
                {t('বোর্ড প্রশ্ন (১০ বছর)', '10-Yr Board Archive')}
              </Link>
            </div>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((k) => (
              <div key={k} className="h-32 rounded-xl bg-[#FFFFFF] dark:bg-[#17211D] animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-8 text-center space-y-3">
            <BookOpen className="w-8 h-8 mx-auto text-[#203A32] dark:text-[#D8B878]" aria-hidden="true" />
            <h2 className="font-display text-lg font-semibold">
              {t('এই ফিল্টারে কোনো বিষয় পাওয়া যায়নি', 'No Subjects Match This Filter')}
            </h2>
            <p className="text-sm text-[#202824]/70 dark:text-[#F2EFE9]/70 max-w-md mx-auto">
              {profile
                ? t(
                    'আপনার শ্রেণির জন্য নতুন বিষয়বস্তু যুক্ত হচ্ছে।',
                    'Subjects for your registered class are loading or being updated.'
                  )
                : t(
                    'শ্রেণি বা বিভাগ ফিল্টার পরিবর্তন করে সব বিষয় দেখতে পারেন অথবা AI টিউটরের সাহায্য নিতে পারেন।',
                    'Switch the class or group filter to browse all subjects, or start a custom AI session.'
                  )}
            </p>
            {!profile && (
              <button
                type="button"
                onClick={() => {
                  setSelectedClass('all');
                  setSelectedGroup('all');
                  setShowAllYears(true);
                }}
                className="inline-flex items-center px-4 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold"
              >
                {t('সকল বিষয় দেখুন', 'Show All Subjects')}
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((subj) => {
              const subjBooks = books.filter((b) => b.subjectId === subj.id);
              const isEnglishSsc = subj.id === 'c10-english';
              return (
                <div
                  key={subj.id}
                  className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 hover:border-[#203A32]/40 dark:hover:border-[#D8B878]/50 transition-colors flex flex-col justify-between gap-4"
                >
                  <Link to={`/subjects/${subj.id}`} className="space-y-2 block">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs text-[#315B4D] dark:text-[#D8B878]">
                        {t(`কোড ${subj.code}`, `Code ${subj.code}`)} ·{' '}
                        {subj.isCompulsory
                          ? t('আবশ্যিক', 'Compulsory')
                          : subj.isOptional
                          ? t('ঐচ্ছিক', 'Optional')
                          : t('বিভাগীয়', 'Group')}
                      </p>
                      {subjBooks.length > 0 && (
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#F7F5F0] dark:bg-[#101714] text-[#202824]/70 dark:text-[#F2EFE9]/70">
                          {t(`${subjBooks.length} বই`, `${subjBooks.length} book${subjBooks.length > 1 ? 's' : ''}`)}
                        </span>
                      )}
                    </div>
                    <h3 className="font-display text-base font-semibold">
                      {lang === 'bn' ? subj.nameBn : subj.nameEn}
                    </h3>
                  </Link>
                  <div className="flex items-center justify-between pt-3 border-t border-[#202824]/10 dark:border-white/10 text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65 gap-2">
                    <span>{t(`${subj.chapterCount} অধ্যায়`, `${subj.chapterCount} chapters`)}</span>
                    <div className="flex items-center gap-2">
                      {isEnglishSsc && (
                        <Link
                          to="/english-ssc"
                          className="font-bold text-[#315B4D] dark:text-[#D8B878] hover:underline"
                        >
                          {t('SSC English', 'SSC English')}
                        </Link>
                      )}
                      <Link
                        to={`/subjects/${subj.id}`}
                        className="font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline"
                      >
                        {t('অধ্যায় দেখুন', 'Open')}
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </StudentLayout>
  );
}

export function ChaptersPage() {
  const { t, lang } = useLanguage();
  const { firebaseUser, profile } = useAuth();
  const { id: chapterId } = useParams();
  const [chapter, setChapter] = useState<Chapter | null>(null);
  const [chapterSubject, setChapterSubject] = useState<Subject | null>(null);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>([]);
  const [chapterDone, setChapterDone] = useState(false);
  const [expandedLessonId, setExpandedLessonId] = useState<string | null>(null);
  const [askAiPayload, setAskAiPayload] = useState<AskAiContextPayload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!chapterId) return;
    let active = true;
    const extras = getExtrasState(firebaseUser?.uid);
    setChapterDone(extras.completedChapterIds.includes(chapterId));

    async function load() {
      setLoading(true);
      try {
        const [allChapters, allSubjs, topicList, lessonList] = await Promise.all([
          fetchChapters(undefined, false),
          fetchSubjects(false),
          fetchTopics(chapterId, false),
          fetchLessons(chapterId, false),
        ]);
        if (!active) return;
        const offlinePack =
          allChapters.length === 0 || lessonList.length === 0
            ? loadOfflineStudyPack(profile?.classId || 'hsc-1st') || loadOfflineStudyPack('class-10')
            : null;
        const foundCh =
          allChapters.find((c) => c.id === chapterId) ||
          offlinePack?.chapters.find((c) => c.id === chapterId) ||
          null;
        const resolvedSubj = foundCh
          ? allSubjs.find((s) => s.id === foundCh.subjectId) ||
            offlinePack?.subjects.find((s) => s.id === foundCh.subjectId) ||
            null
          : null;
        const resolvedLessons =
          lessonList.length > 0
            ? lessonList
            : (offlinePack?.lessons || []).filter((l) => l.chapterId === chapterId);
        setChapter(foundCh);
        setChapterSubject(resolvedSubj);
        setTopics(topicList);
        setLessons(resolvedLessons);
        if (resolvedLessons.length > 0) {
          setExpandedLessonId(resolvedLessons[0].id);
        }
        if (firebaseUser) {
          const task = await fetchOrInitDailyTask(firebaseUser.uid);
          if (active) setCompletedLessonIds(task.completedLessonIds || []);
        }
      } catch (err) {
        console.error(err);
        if (active) {
          const offlinePack = loadOfflineStudyPack(profile?.classId || 'hsc-1st') || loadOfflineStudyPack('class-10');
          if (offlinePack) {
            const foundCh = offlinePack.chapters.find((c) => c.id === chapterId) || null;
            setChapter(foundCh);
            setChapterSubject(
              foundCh ? offlinePack.subjects.find((s) => s.id === foundCh.subjectId) || null : null
            );
            setLessons(offlinePack.lessons.filter((l) => l.chapterId === chapterId));
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [chapterId, firebaseUser, profile?.classId]);

  const handleToggleChapterDone = () => {
    if (!chapterId) return;
    const extras = getExtrasState(firebaseUser?.uid);
    const exists = extras.completedChapterIds.includes(chapterId);
    const nextIds = exists
      ? extras.completedChapterIds.filter((id) => id !== chapterId)
      : [...extras.completedChapterIds, chapterId];
    saveExtrasState(firebaseUser?.uid, {
      ...extras,
      completedChapterIds: nextIds,
      studyCoins: exists ? extras.studyCoins : extras.studyCoins + 10,
      skillPoints: exists ? extras.skillPoints : extras.skillPoints + 20,
    });
    setChapterDone(!exists);
  };

  const handleToggleLessonComplete = async (lessonId: string) => {
    if (!firebaseUser) return;
    const isCompleted = completedLessonIds.includes(lessonId);
    const nextIds = isCompleted
      ? completedLessonIds.filter((id) => id !== lessonId)
      : [...completedLessonIds, lessonId];
    setCompletedLessonIds(nextIds);
    try {
      await updateDailyTaskLog(firebaseUser.uid, {
        completedLessonIds: nextIds,
        lessonDone: nextIds.length,
      });
    } catch (err) {
      console.error('Failed to sync lesson completion:', err);
    }
  };

  const lockedClassId = profile
    ? profile.classId || academicYearToClassId(profile.academicYear)
    : 'all';
  const lockedGroupId: HscGroupId | 'all' = profile
    ? isJuniorClass(lockedClassId)
      ? 'general'
      : profile.groupId || 'science'
    : 'all';
  const isChapterAllowed =
    !profile ||
    !chapterSubject ||
    matchesStudentClassAndGroup(chapterSubject, lockedClassId, lockedGroupId, false);

  if (!loading && chapterSubject && !isChapterAllowed) {
    return (
      <StudentLayout
        title={t('অধ্যায় বিবরণ', 'Chapter Overview')}
        subtitle={t('শ্রেণি ও বিভাগ সীমাবদ্ধতা', 'Class & Group Scope')}
      >
        <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-8 text-center space-y-3">
          <BookOpen className="w-8 h-8 mx-auto text-[#203A32] dark:text-[#D8B878]" aria-hidden="true" />
          <h2 className="font-display text-lg font-semibold">
            {t(
              'এই অধ্যায়টি আপনার নির্বাচিত শ্রেণি বা বিভাগের নয়',
              'This chapter belongs to another class or academic group'
            )}
          </h2>
          <Link
            to="/subjects"
            className="inline-flex items-center px-4 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold"
          >
            {t('আমার শ্রেণির বিষয়ে ফিরুন', 'Return to My Class Subjects')}
          </Link>
        </div>
      </StudentLayout>
    );
  }

  return (
    <StudentLayout
      title={
        chapter
          ? lang === 'bn'
            ? chapter.titleBn
            : chapter.titleEn
          : t('অধ্যায় বিবরণ', 'Chapter Overview')
      }
    >
      <div className="space-y-6">
        {chapter && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              to={`/subjects/${chapter.subjectId}`}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#203A32] dark:text-[#D8B878] hover:underline"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>{t('বিষয়ে ফিরুন', 'Back to Subject')}</span>
            </Link>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleToggleChapterDone}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-semibold min-h-[38px] transition-colors ${
                  chapterDone
                    ? 'bg-emerald-700 text-white border-emerald-700'
                    : 'border-[#202824]/15 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/5'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{chapterDone ? t('অধ্যায় সম্পন্ন', 'Chapter Completed') : t('অধ্যায় সম্পন্ন করুন', 'Mark Chapter Done')}</span>
              </button>
              <Link
                to={`/practice?subject=${chapter.subjectId}&chapter=${chapter.id}`}
                className="px-4 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold min-h-[38px] inline-flex items-center"
              >
                {t('এই অধ্যায়ের MCQ অনুশীলন', 'Practice Chapter MCQs')}
              </Link>
              <Link
                to={`/cq?subject=${chapter.subjectId}&chapter=${chapter.id}`}
                className="px-4 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 text-xs font-semibold min-h-[38px] inline-flex items-center"
              >
                {t('CQ অনুশীলন', 'Practice CQ')}
              </Link>
            </div>
          </div>
        )}

        {/* Structured Chapter Lessons */}
        <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-base font-semibold">
              {t('অধ্যায়ভিত্তিক লেসন ও মূল ধারণা', 'Structured Chapter Lessons')}
            </h2>
            <span className="text-xs font-mono text-[#315B4D] dark:text-[#D8B878]">
              {t(`${lessons.length}টি লেসন`, `${lessons.length} lessons`)}
            </span>
          </div>

          {loading ? (
            <div className="h-24 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] animate-pulse" />
          ) : lessons.length === 0 ? (
            <p className="text-sm text-[#202824]/70 dark:text-[#F2EFE9]/70">
              {t(
                'এই অধ্যায়ে এখনো স্ট্রাকচার্ড লেসন যুক্ত করা হয়নি। নিচে টপিক ও MCQ/CQ অনুশীলন ব্যবহার করুন।',
                'No structured lessons added for this chapter yet. Practice MCQs/CQs or explore topics below.'
              )}
            </p>
          ) : (
            <div className="space-y-3">
              {lessons.map((lesson) => {
                const isExpanded = expandedLessonId === lesson.id;
                const isDone = completedLessonIds.includes(lesson.id);
                return (
                  <article
                    key={lesson.id}
                    className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#F7F5F0]/60 dark:bg-[#101714]/60 overflow-hidden"
                  >
                    <div className="p-4 flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setExpandedLessonId(isExpanded ? null : lesson.id)}
                        className="text-left flex-1 min-w-[200px]"
                      >
                        <p className="text-xs font-mono text-[#315B4D] dark:text-[#D8B878]">
                          {t(`লেসন ${lesson.order}`, `Lesson ${lesson.order}`)}
                        </p>
                        <h3 className="font-display text-base font-semibold text-[#202824] dark:text-white">
                          {lang === 'bn' ? lesson.titleBn : lesson.titleEn}
                        </h3>
                      </button>

                      <div className="flex items-center gap-2 shrink-0">
                        {firebaseUser && (
                          <button
                            type="button"
                            onClick={() => void handleToggleLessonComplete(lesson.id)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold min-h-[36px] border transition-colors ${
                              isDone
                                ? 'bg-emerald-700 text-white border-emerald-700'
                                : 'border-[#202824]/15 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/5'
                            }`}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{isDone ? t('সম্পন্ন', 'Completed') : t('সম্পন্ন চিহ্নিত করুন', 'Mark Complete')}</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setExpandedLessonId(isExpanded ? null : lesson.id)}
                          className="px-3 py-1.5 rounded-lg bg-[#203A32] dark:bg-[#D8B878] text-white dark:text-[#101714] text-xs font-semibold min-h-[36px]"
                        >
                          {isExpanded ? t('সংক্ষিপ্ত করুন', 'Hide') : t('পড়ুন', 'Read')}
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="px-4 pb-5 pt-2 border-t border-[#202824]/10 dark:border-white/10 space-y-4">
                        <FormattedMathText
                          text={lesson.contentMarkdown}
                          enableSpeech
                          className="text-[#202824]/90 dark:text-[#F2EFE9]/90"
                        />

                        {lesson.keyPoints.length > 0 && (
                          <div className="rounded-lg bg-[#FFFFFF] dark:bg-[#17211D] border border-[#203A32]/15 dark:border-[#D8B878]/25 p-4 space-y-2">
                            <p className="text-xs font-semibold uppercase tracking-wider text-[#315B4D] dark:text-[#D8B878]">
                              {t('মনে রাখার মূল পয়েন্ট', 'Key Takeaways')}
                            </p>
                            <ul className="space-y-1.5 list-disc list-inside text-sm">
                              {lesson.keyPoints.map((kp, idx) => (
                                <li key={idx}>{kp}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() =>
                              setAskAiPayload({
                                questionText: `${lesson.titleBn}\n\n${lesson.contentMarkdown.slice(0, 1200)}`,
                                subject: chapter ? chapter.titleEn : lesson.subjectId,
                                contextType: 'lesson',
                              })
                            }
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline"
                          >
                            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{t('এই লেসন নিয়ে AI-কে জিজ্ঞাসা করুন', 'Ask AI about this lesson')}</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-4">
          <h2 className="font-display text-base font-semibold">
            {t('অধ্যায়ের টপিকসমূহ', 'Chapter Topics')}
          </h2>
          {loading ? (
            <p className="text-sm text-[#202824]/60 dark:text-[#F2EFE9]/60">
              {t('লোড হচ্ছে...', 'Loading...')}
            </p>
          ) : topics.length === 0 ? (
            <p className="text-sm text-[#202824]/70 dark:text-[#F2EFE9]/70">
              {t(
                'এই অধ্যায়ে এখনো আলাদা টপিক যুক্ত করা হয়নি। সরাসরি MCQ বা CQ অনুশীলন শুরু করতে পারেন।',
                'No individual topics listed yet. You can start MCQ or CQ practice directly.'
              )}
            </p>
          ) : (
            <ol className="space-y-2 list-decimal list-inside text-sm">
              {topics.map((tp) => (
                <li key={tp.id} className="py-1.5 border-b last:border-b-0 border-[#202824]/10 dark:border-white/10">
                  {lang === 'bn' ? tp.titleBn : tp.titleEn}
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
      <AskAiModal payload={askAiPayload} onClose={() => setAskAiPayload(null)} />
    </StudentLayout>
  );
}

export function BoardQuestionsPage() {
  const { t, lang } = useLanguage();
  const { firebaseUser, profile } = useAuth();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [questions, setQuestions] = useState<BoardQuestion[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [subjectChapters, setSubjectChapters] = useState<Chapter[]>([]);
  const [chapterUnits, setChapterUnits] = useState<Topic[]>([]);
  const [boardFilter, setBoardFilter] = useState<string>(searchParams.get('board') || 'all');
  const [yearFilter, setYearFilter] = useState<string>(searchParams.get('year') || 'all');
  const [classFilter, setClassFilter] = useState<string>('all');
  const [groupFilter, setGroupFilter] = useState<string>('all');
  const [paperFilter, setPaperFilter] = useState<'all' | '1st Paper' | '2nd Paper'>(() => {
    const raw = searchParams.get('paper');
    return raw === '1st Paper' || raw === '2nd Paper' ? raw : 'all';
  });
  const [subjectFilter, setSubjectFilter] = useState<string>(searchParams.get('subject') || 'all');
  const [chapterFilter, setChapterFilter] = useState<string>(searchParams.get('chapter') || 'all');
  const [unitFilter, setUnitFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | 'mcq' | 'cq'>('all');
  const [verifiedOnly, setVerifiedOnly] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState<number>(40);
  const [bookmarkedBoardIds, setBookmarkedBoardIds] = useState<string[]>(() =>
    getExtrasState(firebaseUser?.uid).bookmarkedBoardIds
  );
  const [askAiPayload, setAskAiPayload] = useState<AskAiContextPayload | null>(null);
  const [reportTarget, setReportTarget] = useState<BoardQuestion | null>(null);
  const initializedFromProfileRef = useRef(false);

  const boards: EducationBoard[] = [
    'Dhaka', 'Rajshahi', 'Cumilla', 'Jashore', 'Chattogram',
    'Barishal', 'Sylhet', 'Dinajpur', 'Mymensingh', 'Madrasah', 'Technical',
  ];

  useEffect(() => {
    setBookmarkedBoardIds(getExtrasState(firebaseUser?.uid).bookmarkedBoardIds);
  }, [firebaseUser?.uid]);

  useEffect(() => {
    if (!initializedFromProfileRef.current && profile) {
      initializedFromProfileRef.current = true;
      const clsId = profile.classId || academicYearToClassId(profile.academicYear);
      setClassFilter(clsId);
      setGroupFilter(isJuniorClass(clsId) ? 'general' : profile.groupId || 'all');
    }
  }, [profile]);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const [bq, subjs] = await Promise.all([
          fetchBoardQuestions(false),
          fetchSubjects(false),
        ]);
        if (!active) return;
        setQuestions(bq);
        setSubjects(subjs);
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
  }, []);

  const subjectMap = useMemo(() => {
    const map = new Map<string, Subject>();
    subjects.forEach((s) => map.set(s.id, s));
    return map;
  }, [subjects]);

  const lockedClassId = profile
    ? profile.classId || academicYearToClassId(profile.academicYear)
    : classFilter;
  const lockedGroupId: HscGroupId | 'all' = profile
    ? isJuniorClass(lockedClassId)
      ? 'general'
      : profile.groupId || 'science'
    : (groupFilter as HscGroupId | 'all');

  const activeClassFilter = profile ? lockedClassId : classFilter;
  const activeGroupFilter = profile ? lockedGroupId : groupFilter;

  useEffect(() => {
    if (subjectFilter === 'all') {
      setSubjectChapters([]);
      setChapterFilter('all');
      setUnitFilter('all');
      return;
    }
    let active = true;
    fetchChapters(subjectFilter, false)
      .then((chList) => {
        if (active) {
          setSubjectChapters(chList);
          if (chapterFilter !== 'all' && !chList.some((c) => c.id === chapterFilter)) {
            setChapterFilter('all');
          }
        }
      })
      .catch(() => {
        if (active) setSubjectChapters([]);
      });
    return () => {
      active = false;
    };
  }, [subjectFilter, chapterFilter]);

  useEffect(() => {
    setUnitFilter('all');
    if (chapterFilter === 'all') {
      setChapterUnits([]);
      return;
    }
    let active = true;
    fetchTopics(chapterFilter, false)
      .then((tps) => {
        if (active) setChapterUnits(tps);
      })
      .catch(() => {
        if (active) setChapterUnits([]);
      });
    return () => {
      active = false;
    };
  }, [chapterFilter]);

  const visibleSubjects = useMemo(
    () =>
      subjects.filter((s) => {
        if (
          !matchesStudentClassAndGroup(
            s,
            activeClassFilter,
            activeGroupFilter === 'all' ? 'all' : (activeGroupFilter as HscGroupId),
            !profile && activeClassFilter === 'all',
            isHscClass(activeClassFilter)
          )
        ) {
          return false;
        }
        if (paperFilter !== 'all' && s.paper !== paperFilter) {
          return false;
        }
        return true;
      }),
    [subjects, activeClassFilter, activeGroupFilter, profile, paperFilter]
  );

  const visibleSubjectIdSet = useMemo(
    () => new Set(visibleSubjects.map((s) => s.id)),
    [visibleSubjects]
  );

  useEffect(() => {
    if (subjectFilter !== 'all' && visibleSubjects.length > 0 && !visibleSubjectIdSet.has(subjectFilter)) {
      setSubjectFilter('all');
    }
  }, [subjectFilter, visibleSubjectIdSet, visibleSubjects.length]);

  const years = useMemo(() => {
    const dynamic = Array.from(new Set(questions.map((q) => String(q.year))));
    return Array.from(new Set([...TEN_YEAR_ARCHIVE, ...dynamic])).sort((a, b) => Number(b) - Number(a));
  }, [questions]);

  const filtered = questions.filter((q) => {
    if (verifiedOnly && q.verificationStatus !== 'verified') return false;
    if (boardFilter !== 'all' && q.board !== boardFilter) return false;
    if (yearFilter !== 'all' && String(q.year) !== yearFilter) return false;
    if (activeGroupFilter !== 'all') {
      const subj = subjectMap.get(q.subjectId);
      const groupMatch =
        q.groupId === activeGroupFilter ||
        (subj ? subj.groupIds.includes(activeGroupFilter as HscGroupId) : false);
      if (!groupMatch) return false;
    }
    if (activeClassFilter !== 'all' || profile || paperFilter !== 'all') {
      if (!visibleSubjectIdSet.has(q.subjectId)) return false;
    }
    if (subjectFilter !== 'all' && q.subjectId !== subjectFilter) return false;
    if (chapterFilter !== 'all' && q.chapterId !== chapterFilter) return false;
    if (unitFilter !== 'all') {
      const selectedUnit = chapterUnits.find((u) => u.id === unitFilter);
      const matchesTopicId = q.topicId === unitFilter;
      const matchesUnitLabel = Boolean(selectedUnit?.unitLabel && q.unitLabel === selectedUnit.unitLabel);
      if (!matchesTopicId && !matchesUnitLabel) return false;
    }
    if (typeFilter !== 'all' && q.questionType !== typeFilter) return false;
    const kw = searchQuery.trim().toLowerCase();
    if (kw) {
      const hay = `${q.content} ${q.source} ${q.board} ${q.year}`.toLowerCase();
      if (!hay.includes(kw)) return false;
    }
    return true;
  });

  useEffect(() => {
    setVisibleCount(40);
  }, [
    boardFilter,
    yearFilter,
    activeClassFilter,
    activeGroupFilter,
    paperFilter,
    subjectFilter,
    chapterFilter,
    unitFilter,
    typeFilter,
    verifiedOnly,
    searchQuery,
  ]);

  const practiceLinkParams = useMemo(() => {
    const p = new URLSearchParams();
    if (subjectFilter !== 'all') p.set('subject', subjectFilter);
    if (chapterFilter !== 'all') p.set('chapter', chapterFilter);
    if (boardFilter !== 'all') p.set('board', boardFilter);
    if (yearFilter !== 'all') p.set('year', yearFilter);
    if (paperFilter !== 'all') p.set('paper', paperFilter);
    return p.toString();
  }, [subjectFilter, chapterFilter, boardFilter, yearFilter, paperFilter]);

  const handleToggleBoardBookmark = (qId: string) => {
    const extras = getExtrasState(firebaseUser?.uid);
    const exists = extras.bookmarkedBoardIds.includes(qId);
    const nextIds = exists
      ? extras.bookmarkedBoardIds.filter((id) => id !== qId)
      : [...extras.bookmarkedBoardIds, qId];
    saveExtrasState(firebaseUser?.uid, { ...extras, bookmarkedBoardIds: nextIds });
    setBookmarkedBoardIds(nextIds);
  };

  return (
    <StudentLayout
      title={t('১০ বছরের বোর্ড প্রশ্ন আর্কাইভ (২০১৫–২০২৪)', '10-Year Board Question Archive (2015–2024)')}
      subtitle={t(
        'আপনার শ্রেণি ও বিভাগ অনুযায়ী বিষয় নির্বাচন করে MCQ ও CQ বোর্ড প্রশ্ন আলাদাভাবে অনুশীলন করুন',
        'Select a subject in your class & group, then switch cleanly between MCQ and CQ board questions'
      )}
    >
      <div className="space-y-5">
        {profile && (
          <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs sm:text-sm">
              <span className="text-[#202824]/65 dark:text-[#F2EFE9]/65 mr-1.5">
                {t('শ্রেণি ও বিভাগ:', 'Class & Group:')}
              </span>
              <span className="font-semibold text-[#203A32] dark:text-[#D8B878]">
                {profile.academicYear}
                {isHscClass(lockedClassId)
                  ? t(' · ১ম ও ২য় পত্র সম্মিলিত', ' · 1st & 2nd Paper Combined')
                  : ''}
                {!isJuniorClass(lockedClassId) ? ` · ${lockedGroupId}` : ''}
              </span>
            </div>
            <Link
              to="/profile"
              className="text-xs font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline"
            >
              {t('প্রোফাইল দেখুন', 'Profile Settings')}
            </Link>
          </div>
        )}

        {isHscClass(activeClassFilter) && (
          <div className="rounded-xl border border-[#203A32]/20 dark:border-[#D8B878]/30 bg-[#203A32]/5 dark:bg-[#D8B878]/10 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm">
              <span className="font-bold text-[#203A32] dark:text-[#D8B878]">
                {t('HSC ১০ বছরের বোর্ড কভারেজ (২০১৫–২০২৪)', 'HSC 10-Year Archive (2015–2024)')}
              </span>
              <span className="font-mono text-xs px-2 py-0.5 rounded bg-[#FFFFFF] dark:bg-[#17211D] border border-[#202824]/10 dark:border-white/10">
                {t(`${toBengaliDigits(visibleSubjects.length)}টি বই/পত্র`, `${visibleSubjects.length} books/papers`)}
              </span>
              <span className="font-mono text-xs px-2 py-0.5 rounded bg-[#FFFFFF] dark:bg-[#17211D] border border-[#202824]/10 dark:border-white/10">
                {t(`${toBengaliDigits(filtered.length)}টি বোর্ড প্রশ্ন`, `${filtered.length} board items`)}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                to={practiceLinkParams ? `/practice?source=board&${practiceLinkParams}` : '/practice?source=board'}
                className="px-3 py-1.5 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold"
              >
                {t('Board MCQ প্র্যাকটিস', 'Practice Board MCQs')}
              </Link>
              <Link
                to={practiceLinkParams ? `/cq?source=board&${practiceLinkParams}` : '/cq?source=board'}
                className="px-3 py-1.5 rounded-lg border border-[#203A32]/30 dark:border-[#D8B878]/40 bg-[#FFFFFF] dark:bg-[#17211D] text-xs font-semibold text-[#203A32] dark:text-[#D8B878]"
              >
                {t('Board CQ প্র্যাকটিস', 'Practice Board CQs')}
              </Link>
            </div>
          </div>
        )}

        {isJuniorClass(activeClassFilter) && (
          <div className="rounded-xl border border-[#203A32]/20 dark:border-[#D8B878]/30 bg-[#203A32]/5 dark:bg-[#D8B878]/10 p-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs sm:text-sm text-[#202824]/85 dark:text-[#F2EFE9]/85">
              {t(
                'বাংলাদেশ শিক্ষা বোর্ডের পাবলিক SSC ও HSC বোর্ড পরীক্ষা ৯ম–১২শ শ্রেণির জন্য। আপনার শ্রেণির (৬ষ্ঠ–৮ম) অধ্যায়ভিত্তিক MCQ ও CQ নিচের বাটন থেকে অনুশীলন করুন।',
                'Public NCTB Board Exams begin at SSC (Class 9–10) and HSC (Class 11–12). Practice your Class 6–8 chapter MCQs and CQs below.'
              )}
            </p>
            <div className="flex flex-wrap gap-2">
              <Link
                to="/practice"
                className="px-3 py-1.5 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold"
              >
                {t('MCQ অনুশীলন', 'Practice MCQs')}
              </Link>
              <Link
                to="/cq"
                className="px-3 py-1.5 rounded-lg border border-[#202824]/15 dark:border-white/15 text-xs font-semibold"
              >
                {t('CQ অনুশীলন', 'Practice CQs')}
              </Link>
            </div>
          </div>
        )}

        {/* Subject-First Picker Grid */}
        {visibleSubjects.length > 0 && (
          <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[#315B4D] dark:text-[#D8B878]">
                {t('১ম ধাপ: বিষয় নির্বাচন করুন', 'Step 1: Choose Subject')}
              </p>
              <span className="text-xs font-mono text-[#202824]/60 dark:text-[#F2EFE9]/60">
                {t(`${visibleSubjects.length}টি বিষয়`, `${visibleSubjects.length} subjects`)}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSubjectFilter('all')}
                className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                  subjectFilter === 'all'
                    ? 'bg-[#203A32] text-white border-[#203A32] dark:bg-[#D8B878] dark:text-[#101714] dark:border-[#D8B878]'
                    : 'bg-[#F7F5F0] dark:bg-[#101714] border-[#202824]/10 dark:border-white/10 hover:border-[#203A32]/40'
                }`}
              >
                {t('আমার সব বিষয়', 'All My Subjects')}
              </button>
              {visibleSubjects.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSubjectFilter(s.id)}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-colors text-left ${
                    subjectFilter === s.id
                      ? 'bg-[#203A32] text-white border-[#203A32] dark:bg-[#D8B878] dark:text-[#101714] dark:border-[#D8B878]'
                      : 'bg-[#F7F5F0] dark:bg-[#101714] border-[#202824]/10 dark:border-white/10 hover:border-[#203A32]/40'
                  }`}
                >
                  {lang === 'bn' ? s.nameBn : s.nameEn}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className={`grid grid-cols-1 sm:grid-cols-2 ${profile ? 'lg:grid-cols-4' : 'lg:grid-cols-6'} gap-3`}>
          {!profile && (
            <>
              <select
                value={classFilter}
                onChange={(e) => {
                  setClassFilter(e.target.value);
                  setSubjectFilter('all');
                }}
                aria-label={t('শ্রেণি নির্বাচন', 'Class Level')}
                className="px-3 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#FFFFFF] dark:bg-[#17211D] text-sm"
              >
                <option value="all">{t('সকল বোর্ড শ্রেণি (SSC ও HSC)', 'All Board Classes (SSC & HSC)')}</option>
                {ALL_CLASS_OPTIONS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {lang === 'bn' ? c.nameBn : c.nameEn}
                  </option>
                ))}
              </select>

              <select
                value={groupFilter}
                onChange={(e) => {
                  setGroupFilter(e.target.value);
                  setSubjectFilter('all');
                }}
                aria-label={t('বিভাগ', 'Group')}
                className="px-3 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#FFFFFF] dark:bg-[#17211D] text-sm"
              >
                <option value="all">{t('সকল বিভাগ', 'All Groups')}</option>
                <option value="general">{t('সাধারণ (৬ষ্ঠ–৮ম)', 'General (6–8)')}</option>
                <option value="science">{t('বিজ্ঞান', 'Science')}</option>
                <option value="humanities">{t('মানবিক', 'Humanities')}</option>
                <option value="business-studies">{t('ব্যবসায় শিক্ষা', 'Business Studies')}</option>
              </select>
            </>
          )}

          <select
            value={paperFilter}
            onChange={(e) => {
              setPaperFilter(e.target.value as 'all' | '1st Paper' | '2nd Paper');
              setSubjectFilter('all');
            }}
            aria-label={t('পত্র', 'Paper')}
            className="px-3 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#FFFFFF] dark:bg-[#17211D] text-sm"
          >
            <option value="all">{t('সকল পত্র (১ম/২য়/একক)', 'All Papers')}</option>
            <option value="1st Paper">{t('১ম পত্র (1st Paper)', '1st Paper')}</option>
            <option value="2nd Paper">{t('২য় পত্র (2nd Paper)', '2nd Paper')}</option>
          </select>

          <select
            value={boardFilter}
            onChange={(e) => setBoardFilter(e.target.value)}
            aria-label={t('বোর্ড', 'Board')}
            className="px-3 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#FFFFFF] dark:bg-[#17211D] text-sm"
          >
            <option value="all">{t('সকল বোর্ড', 'All Boards')}</option>
            {boards.map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>

          <select
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            aria-label={t('সাল', 'Year')}
            className="px-3 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#FFFFFF] dark:bg-[#17211D] text-sm"
          >
            <option value="all">{t('সকল সাল (২০১৫–২০২৪)', 'All Years (2015–2024)')}</option>
            {years.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>

          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            aria-label={t('বিষয়', 'Subject')}
            className="px-3 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#FFFFFF] dark:bg-[#17211D] text-sm"
          >
            <option value="all">{t('আমার সব বিষয়', 'All My Subjects')}</option>
            {visibleSubjects.map((s) => (
              <option key={s.id} value={s.id}>
                {lang === 'bn' ? s.nameBn : s.nameEn}
              </option>
            ))}
          </select>
        </div>

        {subjectFilter !== 'all' && subjectChapters.length > 0 && (
          <div className="flex flex-wrap items-center gap-3">
            <label htmlFor="board-chapter-select" className="text-xs font-semibold text-[#315B4D] dark:text-[#D8B878]">
              {t('অধ্যায় অনুযায়ী ফিল্টার:', 'Filter by Chapter:')}
            </label>
            <select
              id="board-chapter-select"
              value={chapterFilter}
              onChange={(e) => setChapterFilter(e.target.value)}
              className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#FFFFFF] dark:bg-[#17211D] text-sm min-w-[220px]"
            >
              <option value="all">{t('সকল অধ্যায়', 'All Chapters')}</option>
              {subjectChapters.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.order}. {lang === 'bn' ? c.titleBn : c.titleEn}
                </option>
              ))}
            </select>

            {chapterUnits.length > 0 && (
              <select
                aria-label={t('ইউনিট / টপিক', 'Unit / Topic')}
                value={unitFilter}
                onChange={(e) => setUnitFilter(e.target.value)}
                className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#FFFFFF] dark:bg-[#17211D] text-sm min-w-[200px]"
              >
                <option value="all">{t('সকল ইউনিট', 'All Units')}</option>
                {chapterUnits.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.unitLabel || `Unit ${u.order}`}: {lang === 'bn' ? u.titleBn : u.titleEn}
                  </option>
                ))}
              </select>
            )}
          </div>
        )}

        {/* 10-Year Quick Chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setYearFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border transition-colors whitespace-nowrap ${
              yearFilter === 'all'
                ? 'bg-[#203A32] text-white border-[#203A32] dark:bg-[#D8B878] dark:text-[#101714] dark:border-[#D8B878]'
                : 'bg-[#FFFFFF] dark:bg-[#17211D] border-[#202824]/10 dark:border-white/10'
            }`}
          >
            {t('সব সাল', 'All')}
          </button>
          {years.map((y) => (
            <button
              key={y}
              type="button"
              onClick={() => setYearFilter(y)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-semibold border transition-colors whitespace-nowrap ${
                yearFilter === y
                  ? 'bg-[#203A32] text-white border-[#203A32] dark:bg-[#D8B878] dark:text-[#101714] dark:border-[#D8B878]'
                  : 'bg-[#FFFFFF] dark:bg-[#17211D] border-[#202824]/10 dark:border-white/10 text-[#202824]/75 dark:text-[#F2EFE9]/75'
              }`}
            >
              {y}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#FFFFFF] dark:bg-[#17211D] border border-[#202824]/10 dark:border-white/10">
              {(
                [
                  { id: 'all', label: t('MCQ + CQ সব', 'All (MCQ + CQ)') },
                  { id: 'mcq', label: t('MCQ (বহুনির্বাচনি)', 'MCQ Only') },
                  { id: 'cq', label: t('CQ (সৃজনশীল)', 'CQ Only') },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setTypeFilter(tab.id)}
                  className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                    typeFilter === tab.id
                      ? 'bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714]'
                      : 'text-[#202824]/70 dark:text-[#F2EFE9]/70'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setVerifiedOnly((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-semibold transition-colors ${
                verifiedOnly
                  ? 'border-emerald-700 bg-emerald-700/10 text-emerald-800 dark:text-emerald-300'
                  : 'border-[#202824]/15 dark:border-white/15 bg-[#FFFFFF] dark:bg-[#17211D] text-[#202824]/70 dark:text-[#F2EFE9]/70'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t('শুধু যাচাইকৃত বোর্ড প্রশ্ন', 'Verified Board Questions Only')}</span>
            </button>
          </div>

          <div className="flex items-center gap-3 flex-1 min-w-[220px] max-w-md justify-end">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#202824]/45 dark:text-[#F2EFE9]/45" aria-hidden="true" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('প্রশ্ন, বোর্ড বা সাল খুঁজুন...', 'Search board questions or years...')}
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#FFFFFF] dark:bg-[#17211D] text-sm"
              />
            </div>
            <span className="font-mono text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65 whitespace-nowrap">
              {t(`${filtered.length}টি`, `${filtered.length} found`)}
            </span>
          </div>
        </div>

        {loading ? (
          <div className="h-32 rounded-xl bg-[#FFFFFF] dark:bg-[#17211D] animate-pulse" />
        ) : filtered.length === 0 ? (
          <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-8 text-center space-y-3">
            <Landmark className="w-8 h-8 mx-auto text-[#203A32] dark:text-[#D8B878]" aria-hidden="true" />
            <h2 className="font-display text-base font-semibold">
              {subjectFilter !== 'all' &&
              boardFilter === 'all' &&
              yearFilter === 'all' &&
              typeFilter === 'all' &&
              !searchQuery.trim()
                ? t(
                    'Pending — এই বিষয়ের বোর্ড প্রশ্ন ব্যাংক যুক্ত হচ্ছে',
                    'Pending — Board Archive for This Subject Is Being Added'
                  )
                : t('এই ফিল্টারে কোনো বোর্ড প্রশ্ন পাওয়া যায়নি', 'No Board Questions Match This Filter')}
            </h2>
            <p className="text-sm text-[#202824]/70 dark:text-[#F2EFE9]/70 max-w-lg mx-auto">
              {subjectFilter !== 'all' &&
              boardFilter === 'all' &&
              yearFilter === 'all' &&
              typeFilter === 'all' &&
              !searchQuery.trim()
                ? t(
                    'অ্যাডমিন প্যানেল থেকে নতুন বিষয়ের বোর্ড প্রশ্ন ধীরে ধীরে যুক্ত করা হচ্ছে। ইতিমধ্যে আপনি সব বিষয়ের বোর্ড প্রশ্ন দেখতে পারেন অথবা AI টিউটরে বোর্ড প্রশ্ন সমাধান করতে পারেন।',
                    'Curated past board questions for this subject are pending from the academic Admin Panel. Reset to view all subjects or practice with the AI Tutor.'
                  )
                : t(
                    'বোর্ড, সাল বা প্রশ্নের ধরন (MCQ/CQ) পরিবর্তন করুন অথবা সব সাল দেখুন।',
                    'Reset board, year, or MCQ/CQ filters to explore questions for your class.'
                  )}
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setBoardFilter('all');
                  setYearFilter('all');
                  setPaperFilter('all');
                  setChapterFilter('all');
                  if (!profile) {
                    setClassFilter('all');
                    setGroupFilter('all');
                  }
                  setSubjectFilter('all');
                  setTypeFilter('all');
                  setSearchQuery('');
                }}
                className="inline-flex items-center px-4 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold"
              >
                {t('সব ফিল্টার রিসেট করুন', 'Reset Filters')}
              </button>
              <Link
                to="/practice"
                className="inline-flex items-center px-4 py-2 rounded-lg border border-[#202824]/20 dark:border-white/20 text-xs font-semibold"
              >
                {t('MCQ প্র্যাকটিস দেখুন', 'Open MCQ Practice')}
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="rounded-xl border border-[#203A32]/20 dark:border-[#D8B878]/25 bg-[#FFFFFF] dark:bg-[#17211D] p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <p className="text-xs sm:text-sm text-[#202824]/85 dark:text-[#F2EFE9]/85 font-medium">
                  {t(
                    `এই ফিল্টারে ${filtered.length}টি যাচাইকৃত বোর্ড প্রশ্ন পাওয়া গেছে। নির্দিষ্ট সাল, বোর্ড, অধ্যায় বা ১০ বছরের সম্মিলিত প্র্যাকটিস শুরু করুন।`,
                    `${filtered.length} board questions matched. Practice by Single Year, Single Board, Chapter, or 10-Year Combined.`
                  )}
                </p>
                <p className="text-[11px] text-[#202824]/60 dark:text-[#F2EFE9]/60">
                  {t(
                    'শুধু প্রকৃত যাচাইকৃত বোর্ড প্রশ্নই বোর্ড আর্কাইভে প্রদর্শিত হয়; অনুশীলন প্রশ্নকে বোর্ড প্রশ্ন হিসেবে দেখানো হয় না।',
                    'Only verified past board items are listed as Board Questions; NCTB practice questions are strictly labeled as Practice.'
                  )}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  to={practiceLinkParams ? `/practice?source=board&${practiceLinkParams}` : '/practice?source=board'}
                  className="px-3.5 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold"
                >
                  {yearFilter !== 'all'
                    ? t(`${toBengaliDigits(yearFilter)} সালের Board MCQ`, `Practice ${yearFilter} MCQs`)
                    : boardFilter !== 'all'
                    ? t(`${boardFilter} বোর্ড MCQ`, `Practice ${boardFilter} MCQs`)
                    : t('১০ বছরের Board MCQ প্র্যাকটিস', '10-Year Board MCQ Practice')}
                </Link>
                <Link
                  to={practiceLinkParams ? `/cq?source=board&${practiceLinkParams}` : '/cq?source=board'}
                  className="px-3.5 py-2 rounded-lg border border-[#203A32]/30 dark:border-[#D8B878]/40 text-xs font-semibold text-[#203A32] dark:text-[#D8B878]"
                >
                  {t('১০ বছরের Board CQ প্র্যাকটিস', '10-Year Board CQ Practice')}
                </Link>
                <Link
                  to={
                    practiceLinkParams
                      ? `/custom-exam?mode=board_10yr&${practiceLinkParams}`
                      : '/custom-exam?mode=board_10yr'
                  }
                  className="px-3.5 py-2 rounded-lg border border-[#202824]/20 dark:border-white/20 text-xs font-semibold"
                >
                  {t('বোর্ড টাইমড মক টেস্ট', 'Timed Board Mock Test')}
                </Link>
                {(boardFilter !== 'all' || yearFilter !== 'all') && (
                  <button
                    type="button"
                    onClick={() => {
                      setBoardFilter('all');
                      setYearFilter('all');
                    }}
                    className="px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 text-xs font-semibold"
                  >
                    {t('সব বোর্ড ও ১০ বছর দেখুন', 'All Boards & 10 Years')}
                  </button>
                )}
              </div>
            </div>

            {filtered.slice(0, visibleCount).map((q) => {
              const subj = subjectMap.get(q.subjectId);
              const isSaved = bookmarkedBoardIds.includes(q.id);
              const refBadge = formatBoardReferenceBadge(q.source, lang, subj?.paper, q.board, q.year);
              return (
                <article
                  key={q.id}
                  className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#315B4D] dark:text-[#D8B878]">
                    <div className="flex flex-wrap items-center gap-2 font-semibold">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md border text-[11px] font-semibold ${
                          refBadge.hasExactBoardYear
                            ? 'bg-[#203A32]/10 border-[#203A32]/25 text-[#203A32] dark:bg-[#D8B878]/15 dark:border-[#D8B878]/30 dark:text-[#D8B878]'
                            : 'bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-900/20 dark:border-amber-700/40 dark:text-amber-200'
                        }`}
                      >
                        <Landmark className="w-3 h-3" aria-hidden="true" />
                        <span>{refBadge.text}</span>
                      </span>
                      <span>{subj ? (lang === 'bn' ? subj.nameBn : subj.nameEn) : q.subjectId}</span>
                      <span aria-hidden="true">·</span>
                      <span>{q.questionType.toUpperCase()}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleBoardBookmark(q.id)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-xs font-semibold transition-colors ${
                        isSaved
                          ? 'bg-[#203A32] text-white border-[#203A32] dark:bg-[#D8B878] dark:text-[#101714]'
                          : 'border-[#202824]/15 dark:border-white/15'
                      }`}
                    >
                      <Bookmark className="w-3 h-3" aria-hidden="true" />
                      <span>{isSaved ? t('সংরক্ষিত', 'Saved') : t('সেভ', 'Save')}</span>
                    </button>
                  </div>
                  <FormattedMathText text={q.content} className="text-sm text-[#202824] dark:text-[#F2EFE9]" />
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#202824]/10 dark:border-white/10">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65">
                      <span>{t('উৎস', 'Source')}: {q.source}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={`font-semibold ${
                          q.verificationStatus === 'verified'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-amber-700 dark:text-amber-300'
                        }`}
                      >
                        {q.verificationStatus === 'verified'
                          ? t('যাচাইকৃত বোর্ড প্রশ্ন', 'Verified Board Archive')
                          : t('অনুশীলনী / পর্যালোচনাধীন', 'Practice / Pending Review')}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setReportTarget(q)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#202824]/65 dark:text-[#F2EFE9]/65 hover:text-amber-700 dark:hover:text-amber-300"
                      >
                        <Flag className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t('রিপোর্ট', 'Report')}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setAskAiPayload({
                            questionText: q.content,
                            subject: subj ? subj.nameEn : q.subjectId,
                            contextType: 'board',
                          })
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline"
                      >
                        <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t('AI দিয়ে সমাধান দেখুন', 'Solve with AI')}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}

            {visibleCount < filtered.length && (
              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={() => setVisibleCount((c) => c + 40)}
                  className="px-5 py-2.5 rounded-lg border border-[#203A32]/30 dark:border-[#D8B878]/40 bg-[#FFFFFF] dark:bg-[#17211D] text-xs sm:text-sm font-semibold text-[#203A32] dark:text-[#D8B878]"
                >
                  {t(
                    `আরো দেখুন (${Math.min(40, filtered.length - visibleCount)}টি · মোট বাকি ${filtered.length - visibleCount}টি)`,
                    `Show More (+${Math.min(40, filtered.length - visibleCount)} of ${filtered.length - visibleCount} remaining)`
                  )}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
      <AskAiModal payload={askAiPayload} onClose={() => setAskAiPayload(null)} />
      <ReportIssueModal
        isOpen={Boolean(reportTarget)}
        onClose={() => setReportTarget(null)}
        targetType="board"
        targetId={reportTarget?.id || ''}
        targetTitle={reportTarget ? `${reportTarget.board} ${reportTarget.year}` : ''}
      />
    </StudentLayout>
  );
}
